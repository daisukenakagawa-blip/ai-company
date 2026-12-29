(function () {
  "use strict";
  var C = window.GC, K = window.PdfK, L = window.PDFLib, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var st = C.settings("pdf-ketsugo-v1", ["mode", "val"]);
  var items = [], outs = [], busy = false, seq = 0;
  function readOne(file) {
    return file.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf);
      return L.PDFDocument.load(bytes, { updateMetadata: false }).then(function (doc) {
        return { id: ++seq, name: file.name, size: file.size, doc: doc, n: doc.getPageCount(), range: "", ex: false, rot: 0 };
      }, function (e) {
        var m = String(e && e.message || e);
        return { id: ++seq, name: file.name, size: file.size, bad: /encrypt/i.test(m) ? "パスワード・編集の制限がかかった PDF のため読めません（制限を外した PDF をお使いください）" : "PDF として読めませんでした（壊れているか、PDF ではないファイルです）" };
      });
    });
  }
  function addFiles(list) {
    var fs = Array.prototype.filter.call(list, function (f) { return /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name); });
    var skipped = list.length - fs.length;
    if (!fs.length) { if (skipped) alert("PDF のファイルを選んでください。"); return Promise.resolve(); }
    $("picked").textContent = "読み込み中…";
    return Promise.all(fs.map(readOne)).then(function (rs) { items = items.concat(rs); draw(); if (skipped) $("picked").textContent += "（PDF でないファイル " + skipped + " 個は飛ばしました）"; });
  }
  function draw() {
    var ok = items.filter(function (x) { return !x.bad; }), pages = ok.reduce(function (s, x) { return s + x.n; }, 0);
    $("picked").textContent = items.length ? items.length + " 個のファイル（" + pages + " ページ・" + K.fmtSize(items.reduce(function (s, x) { return s + x.size; }, 0)) + "）。上から順につなぎます" : "PDF が選ばれていません";
    $("flist").innerHTML = items.map(function (x, i) {
      if (x.bad) return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.name) + '<br><span class="warnc">' + esc(x.bad) + '</span></td><td colspan="3"></td><td><button type="button" class="sub mv" data-a="del" data-i="' + i + '">外す</button></td></tr>';
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.name) + '<br><span class="note">' + x.n + ' ページ・' + K.fmtSize(x.size) + '</span></td>' +
        '<td><select class="ex" data-i="' + i + '" aria-label="ページの指定の使い方"><option value="">使うページ</option><option value="1"' + (x.ex ? " selected" : "") + '>除くページ</option></select><br><input class="rg" data-i="' + i + '" value="' + esc(x.range) + '" placeholder="空欄なら全部（例 1-3, 5）" aria-label="ページ"></td>' +
        '<td><select class="rt" data-i="' + i + '" aria-label="回転">' + [0, 90, 180, 270].map(function (d) { return '<option value="' + d + '"' + (x.rot === d ? " selected" : "") + '>' + (d ? "右に " + d + "°" : "回さない") + '</option>'; }).join("") + '</select></td>' +
        '<td class="nb"><button type="button" class="sub mv" data-a="up" data-i="' + i + '" aria-label="上へ"' + (i ? "" : " disabled") + '>↑</button><button type="button" class="sub mv" data-a="down" data-i="' + i + '" aria-label="下へ"' + (i < items.length - 1 ? "" : " disabled") + '>↓</button></td>' +
        '<td><button type="button" class="sub mv" data-a="del" data-i="' + i + '">外す</button></td></tr>';
    }).join("");
    $("ftbl").style.display = items.length ? "" : "none";
    $("val").style.display = /every|ranges/.test($("mode").value) ? "" : "none";
    $("val").placeholder = $("mode").value === "every" ? "例）2" : "例）1-3 / 4-6 / 7-";
  }
  function run() {
    if (busy) return;
    var ok = items.filter(function (x) { return !x.bad; });
    if (!ok.length) { alert("PDF を選ぶか、ここに PDF をドラッグしてください。"); return; }
    st.save();
    var msgs = [], list = [];
    ok.forEach(function (x) {
      var r = K.parseRange(x.range, x.n), pg = x.ex ? K.exclude(x.n, x.range.trim() ? r.pages : []) : r.pages;
      r.errors.forEach(function (e) { msgs.push(x.name + "：" + e); });
      if (!pg.length) msgs.push(x.name + "：使うページがありません");
      pg.forEach(function (p) { list.push({ x: x, p: p }); });
    });
    var mode = $("mode").value, plan = K.splitPlan(list.length, mode, $("val").value);
    msgs = msgs.concat(plan.errors);
    var groups = plan.groups;
    if (LIMIT) {
      var left = LIMIT, cut = false;
      groups = groups.map(function (g) { if (left <= 0) { cut = true; return []; } if (g.length > left) cut = true; var h = g.slice(0, left); left -= h.length; return h; }).filter(function (g) { return g.length; });
      if (cut) msgs.push("お試し版のため、作る PDF は合計 " + LIMIT + " ページまでにしました（全部で " + list.length + " ページ）。");
    }
    if (!groups.length) { C.showMsgs(msgs.length ? msgs : ["作るページがありません"]); $("result").style.display = ""; $("list").innerHTML = ""; $("count").textContent = ""; return; }
    busy = true; outs = []; $("result").style.display = ""; $("list").innerHTML = ""; $("zipBtn").disabled = true; $("count").textContent = "作成中…";
    var base = C.clean($("oname").value) || (ok.length === 1 ? ok[0].name.replace(/\.pdf$/i, "") : "結合"), used = {}, gi = 0;
    function make(g) {
      return L.PDFDocument.create().then(function (out) {
        // 同じファイルの続くページは1回でまとめて写す
        var runs = [], cur = null;
        g.forEach(function (k) { var e = list[k]; if (cur && cur.x === e.x) cur.ps.push(e.p); else { cur = { x: e.x, ps: [e.p] }; runs.push(cur); } });
        return runs.reduce(function (pr, r) {
          return pr.then(function () { return out.copyPages(r.x.doc, r.ps).then(function (cp) { cp.forEach(function (pg) { if (r.x.rot) pg.setRotation(L.degrees(K.rot(pg.getRotation().angle, r.x.rot))); out.addPage(pg); }); }); });
        }, Promise.resolve()).then(function () { return out.save(); });
      });
    }
    function next() {
      if (gi >= groups.length) {
        busy = false; C.showMsgs(msgs);
        var t = outs.reduce(function (s, o) { return s + o.data.length; }, 0), pn = outs.reduce(function (s, o) { return s + o.n; }, 0);
        $("count").textContent = outs.length + " 個の PDF（" + pn + " ページ・" + K.fmtSize(t) + "）";
        $("zipBtn").disabled = outs.length < 2; $("zipBtn").style.display = outs.length < 2 ? "none" : "";
        return;
      }
      var g = groups[gi++];
      make(g).then(function (data) {
        var name = K.outName(groups.length === 1 && mode === "one" ? base : base + "_" + K.groupLabel(g), used);
        outs.push({ name: name, data: data, n: g.length });
        $("list").insertAdjacentHTML("beforeend", '<tr><td>' + esc(name) + '<br><span class="note">' + g.length + ' ページ・' + K.fmtSize(data.length) + '</span></td><td><button class="dl" data-i="' + (outs.length - 1) + '" type="button">保存</button></td></tr>');
        $("count").textContent = "作成中… " + gi + " / " + groups.length;
      }, function () { msgs.push("PDF を作れませんでした（" + (gi) + " 個目）。元の PDF が特殊な形式の可能性があります"); })
        .then(function () { setTimeout(next, 0); });
    }
    next();
  }
  function save(data, name, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: type || "application/pdf" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  // 見本：この場で作る2つの PDF（見積書 3 ページ・A4 横の図 2 ページ）
  function sample() {
    function one(title, n, land) {
      return L.PDFDocument.create().then(function (d) {
        return d.embedFont(L.StandardFonts.Helvetica).then(function (f) {
          for (var i = 1; i <= n; i++) {
            var pg = land ? d.addPage([841.89, 595.28]) : d.addPage([595.28, 841.89]), w = pg.getWidth(), h = pg.getHeight();
            pg.drawRectangle({ x: 30, y: 30, width: w - 60, height: h - 60, borderColor: L.rgb(0.06, 0.46, 0.43), borderWidth: 2 });
            pg.drawText(title, { x: 60, y: h - 100, size: 36, font: f, color: L.rgb(0.1, 0.1, 0.1) });
            pg.drawText("Page " + i + " / " + n, { x: 60, y: h - 150, size: 24, font: f, color: L.rgb(0.4, 0.4, 0.4) });
            pg.drawText(String(i), { x: w / 2 - 40, y: h / 2 - 60, size: 160, font: f, color: L.rgb(0.06, 0.46, 0.43) });
          }
          return d.save();
        });
      });
    }
    return Promise.all([one("Sample A (estimate)", 3, false), one("Sample B (drawing)", 2, true)]).then(function (bs) {
      return [new File([bs[0]], "見本A_見積書.pdf", { type: "application/pdf" }), new File([bs[1]], "見本B_図面.pdf", { type: "application/pdf" })];
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); draw();
    $("file").addEventListener("change", function (e) { addFiles(e.target.files).then(function () { e.target.value = ""; }); });
    var dz = $("drop");
    ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });
    $("mode").addEventListener("change", draw);
    $("flist").addEventListener("input", function (e) { var t = e.target, x = items[+t.dataset.i]; if (!x) return; if (t.classList.contains("rg")) x.range = t.value; });
    $("flist").addEventListener("change", function (e) { var t = e.target, x = items[+t.dataset.i]; if (!x) return; if (t.classList.contains("ex")) x.ex = !!t.value; if (t.classList.contains("rt")) x.rot = +t.value; });
    $("flist").addEventListener("click", function (e) {
      var b = e.target.closest(".mv"); if (!b) return; var i = +b.dataset.i, a = b.dataset.a;
      if (a === "del") items.splice(i, 1);
      else { var j = a === "up" ? i - 1 : i + 1; if (j < 0 || j >= items.length) return; var t = items[i]; items[i] = items[j]; items[j] = t; }
      draw();
    });
    $("clearBtn").onclick = function () { items = []; draw(); };
    $("sampleBtn").onclick = function () {
      $("sampleBtn").disabled = true;
      sample().then(function (fs) { items = []; return addFiles(fs); }).then(function () {
        if (items[1]) { items[1].range = "2, 1"; items[1].rot = 90; }
        $("mode").value = "one"; $("oname").value = "見本の結合"; draw(); $("sampleBtn").disabled = false; run(); $("result").scrollIntoView({ behavior: "smooth" });
      });
    };
    $("runBtn").onclick = run;
    $("zipBtn").onclick = function () { if (outs.length) save(K.zip(outs.map(function (o) { return { name: o.name, data: o.data }; })), (C.clean($("oname").value) || "PDF") + ".zip", "application/zip"); };
    $("list").addEventListener("click", function (e) { var b = e.target.closest(".dl"); if (b) { var o = outs[+b.dataset.i]; save(o.data, o.name); } });
  });
})();
