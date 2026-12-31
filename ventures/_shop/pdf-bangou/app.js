(function () {
  "use strict";
  var C = window.GC, B = window.PdfB, K = window.PdfK, L = window.PDFLib, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var IDS = ["numOn", "fmt", "npos", "nsize", "nmargin", "start", "skip", "countSkip", "cont", "digits", "prefix", "suffix", "ncolor", "stOn", "stText", "spos", "ssize", "scolor", "sop", "sbox", "swhich", "srange", "sbold"];
  var st = C.settings("pdf-bangou-v1", IDS);
  var items = [], outs = [], busy = false;
  function readOne(file) {
    return file.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf);
      return L.PDFDocument.load(bytes, { updateMetadata: false }).then(function (doc) {
        return { name: file.name, size: file.size, bytes: bytes, n: doc.getPageCount() };
      }, function (e) {
        var m = String(e && e.message || e);
        return { name: file.name, size: file.size, bad: /encrypt/i.test(m) ? "パスワード・編集の制限がかかった PDF のため読めません（制限を外した PDF をお使いください）" : "PDF として読めませんでした（壊れているか、PDF ではないファイルです）" };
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
    var ok = items.filter(function (x) { return !x.bad; });
    $("picked").textContent = items.length ? items.length + " 個のファイル（" + ok.reduce(function (s, x) { return s + x.n; }, 0) + " ページ）" : "PDF が選ばれていません";
    $("flist").innerHTML = items.map(function (x, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.name) + '<br>' + (x.bad ? '<span class="warnc">' + esc(x.bad) + '</span>' : '<span class="note">' + x.n + ' ページ・' + K.fmtSize(x.size) + '</span>') + '</td>' +
        '<td class="nb"><button type="button" class="sub mv" data-a="up" data-i="' + i + '" aria-label="上へ"' + (i ? "" : " disabled") + '>↑</button><button type="button" class="sub mv" data-a="down" data-i="' + i + '" aria-label="下へ"' + (i < items.length - 1 ? "" : " disabled") + '>↓</button><button type="button" class="sub mv" data-a="del" data-i="' + i + '">外す</button></td></tr>';
    }).join("");
    $("ftbl").style.display = items.length ? "" : "none";
    $("numBox").style.display = $("numOn").checked ? "" : "none";
    $("stBox").style.display = $("stOn").checked ? "" : "none";
    $("srange").style.display = $("swhich").value === "range" ? "" : "none";
    $("fmtEx").textContent = "例：" + B.label($("fmt").value, 3, 12, $("prefix").value, $("suffix").value);
  }
  // 日本語などの文字は、ブラウザで絵（PNG）にして貼る（PDF に字体を入れずに済む）
  function textImage(doc, cache, text, size, rgb, bold) {
    var key = text + "|" + size + "|" + rgb.join(",") + "|" + bold;
    if (cache[key]) return Promise.resolve(cache[key]);
    var sc = 4, px = Math.max(4, size * sc), cv = document.createElement("canvas"), g = cv.getContext("2d");
    var font = (bold ? "bold " : "") + px + 'px "Hiragino Sans","Yu Gothic","Meiryo","Noto Sans JP",sans-serif';
    g.font = font; var w = Math.ceil(g.measureText(text).width) + 2, h = Math.ceil(px * 1.25);
    cv.width = w; cv.height = h; g.font = font; g.textBaseline = "middle";
    g.fillStyle = "rgb(" + rgb.map(function (v) { return Math.round(v * 255); }).join(",") + ")"; g.fillText(text, 1, h / 2);
    return doc.embedPng(cv.toDataURL("image/png")).then(function (img) { var r = { img: img, w: w / sc, h: h / sc }; cache[key] = r; return r; });
  }
  // 1つの文字（番号・スタンプ）をページに置く
  function put(doc, cache, fonts, page, text, o) {
    var rgb = B.color(o.color), box0 = page.getCropBox(), box = { x: box0.x, y: box0.y, w: box0.width, h: box0.height }, rot = page.getRotation().angle || 0;
    var angle = o.angle === "diag" ? B.diagAngle(box, ((rot % 360) + 360) % 360) : (+o.angle || 0);
    var pad = o.box ? o.size * 0.35 : 0;
    var mk = B.ascii(text) ? Promise.resolve({ vec: true, w: fonts[o.bold ? 1 : 0].widthOfTextAtSize(text, o.size), h: o.size * 0.72 }) : textImage(doc, cache, text, o.size, rgb, o.bold);
    return mk.then(function (t) {
      var p = B.place(box, rot, t.w + pad * 2, t.h + pad * 2, o.pos, o.margin, angle), r = p.rotate * Math.PI / 180;
      var ox = p.x + pad * Math.cos(r) - pad * Math.sin(r), oy = p.y + pad * Math.sin(r) + pad * Math.cos(r);
      var col = L.rgb(rgb[0], rgb[1], rgb[2]), op = o.opacity == null ? 1 : o.opacity;
      if (o.box) page.drawRectangle({ x: p.x, y: p.y, width: t.w + pad * 2, height: t.h + pad * 2, rotate: L.degrees(p.rotate), borderColor: col, borderWidth: Math.max(0.8, o.size * 0.08), borderOpacity: op });
      if (t.vec) page.drawText(text, { x: ox, y: oy, size: o.size, font: fonts[o.bold ? 1 : 0], color: col, rotate: L.degrees(p.rotate), opacity: op });
      else page.drawImage(t.img, { x: ox, y: oy, width: t.w, height: t.h, rotate: L.degrees(p.rotate), opacity: op });
    });
  }
  function opts() {
    var n = function (id, d) { var v = parseFloat(C.nfkc($(id).value)); return isFinite(v) ? v : d; };
    return {
      num: $("numOn").checked, fmt: $("fmt").value, prefix: $("prefix").value, suffix: $("suffix").value,
      nb: { pos: $("npos").value, size: Math.min(72, Math.max(5, n("nsize", 10))), margin: B.mm(Math.max(0, n("nmargin", 10))), color: $("ncolor").value, angle: 0 },
      plan: { start: n("start", 1), skip: n("skip", 0), countSkip: $("countSkip").checked, cont: $("cont").checked, digits: +$("digits").value || 0 },
      stamp: $("stOn").checked, text: C.clean($("stText").value), which: $("swhich").value, range: $("srange").value,
      sb: { pos: /^(diag|c45)$/.test($("spos").value) ? "c" : $("spos").value, angle: $("spos").value === "diag" ? "diag" : $("spos").value === "c45" ? 45 : 0, size: Math.min(200, Math.max(5, n("ssize", 24))), margin: B.mm(10), color: $("scolor").value, opacity: (+$("sop").value || 100) / 100, box: $("sbox").checked, bold: $("sbold").checked }
    };
  }
  function run() {
    if (busy) return;
    var ok = items.filter(function (x) { return !x.bad; });
    if (!ok.length) { alert("PDF を選ぶか、ここに PDF をドラッグしてください。"); return; }
    var o = opts();
    if (!o.num && !(o.stamp && o.text)) { alert("「ページ番号を入れる」か「文字・スタンプを入れる」を選び、入れる文字を書いてください。"); return; }
    st.save();
    var msgs = [], files = ok;
    if (LIMIT) {
      if (ok.length > 1) msgs.push("お試し版のため、最初のファイル（" + ok[0].name + "）だけを作りました。");
      files = [ok[0]];
      if (ok[0].n > LIMIT) msgs.push("お試し版のため、できる PDF は最初の " + LIMIT + " ページまでにしました（全部で " + ok[0].n + " ページ）。番号は全体のページ数で数えています。");
    }
    if (o.stamp && !o.text) msgs.push("スタンプの文字が空欄のため、スタンプは入れませんでした。");
    var pl = B.plan(files.map(function (x) { return x.n; }), o.plan);
    busy = true; outs = []; $("result").style.display = ""; $("list").innerHTML = ""; $("zipBtn").disabled = true; $("count").textContent = "作成中…";
    var used = {}, fi = 0;
    function one(x, marks) {
      return L.PDFDocument.load(x.bytes, { updateMetadata: false }).then(function (doc) {
        var cut = LIMIT && doc.getPageCount() > LIMIT;
        var ready = cut ? L.PDFDocument.create().then(function (d) { var ix = []; for (var i = 0; i < LIMIT; i++) ix.push(i); return d.copyPages(doc, ix).then(function (cp) { cp.forEach(function (p) { d.addPage(p); }); return d; }); }) : Promise.resolve(doc);
        return ready.then(function (d) {
          return Promise.all([d.embedFont(L.StandardFonts.Helvetica), d.embedFont(L.StandardFonts.HelveticaBold)]).then(function (fonts) {
            var pages = d.getPages(), cache = {}, chain = Promise.resolve(), sp = {};
            if (o.stamp && o.text) { var r = B.stampPages(x.n, o.which, o.range, K.parseRange); r.errors.forEach(function (e) { msgs.push(x.name + "（スタンプのページ）：" + e); }); r.pages.forEach(function (i) { sp[i] = true; }); }
            pages.forEach(function (pg, i) {
              chain = chain.then(function () {
                var c = Promise.resolve();
                if (o.stamp && o.text && sp[i]) c = c.then(function () { return put(d, cache, fonts, pg, o.text, o.sb); });
                if (o.num && marks[i]) c = c.then(function () { return put(d, cache, fonts, pg, B.label(o.fmt, marks[i].n, marks[i].N, o.prefix, o.suffix), o.nb); });
                return c;
              });
            });
            return chain.then(function () { return d.save(); }).then(function (data) { return { data: data, n: pages.length }; });
          });
        });
      });
    }
    function next() {
      if (fi >= files.length) {
        busy = false; C.showMsgs(msgs);
        $("count").textContent = outs.length + " 個の PDF（" + K.fmtSize(outs.reduce(function (s, x) { return s + x.data.length; }, 0)) + "）";
        $("zipBtn").disabled = outs.length < 2; $("zipBtn").style.display = outs.length < 2 ? "none" : "";
        return;
      }
      var x = files[fi], marks = pl[fi]; fi++;
      one(x, marks).then(function (r) {
        var name = K.outName(x.name.replace(/\.pdf$/i, "") + (C.clean($("suffixName").value) || ""), used);
        outs.push({ name: name, data: r.data });
        $("list").insertAdjacentHTML("beforeend", '<tr><td>' + esc(name) + '<br><span class="note">' + r.n + ' ページ・' + K.fmtSize(r.data.length) + '</span></td><td class="nb"><button class="dl" data-i="' + (outs.length - 1) + '" type="button">保存</button> <button class="sub op" data-i="' + (outs.length - 1) + '" type="button">開いて確かめる</button></td></tr>');
      }, function () { msgs.push(x.name + "：PDF を作れませんでした。元の PDF が特殊な形式の可能性があります"); }).then(function () { setTimeout(next, 0); });
    }
    next();
  }
  function blob(data, type) { return URL.createObjectURL(new Blob([data], { type: type || "application/pdf" })); }
  function save(data, name, type) { var a = document.createElement("a"); a.href = blob(data, type); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  // 見本：この場で作る A4 縦 5 ページ（1ページ目は表紙）と、A4 横・回転つきの 2 ページ
  function sample() {
    function one(title, n, land, rot) {
      return L.PDFDocument.create().then(function (d) {
        return d.embedFont(L.StandardFonts.Helvetica).then(function (f) {
          for (var i = 1; i <= n; i++) {
            var pg = land ? d.addPage([841.89, 595.28]) : d.addPage([595.28, 841.89]), w = pg.getWidth(), h = pg.getHeight();
            if (rot) pg.setRotation(L.degrees(rot));
            pg.drawRectangle({ x: 50, y: 60, width: w - 100, height: h - 130, borderColor: L.rgb(0.8, 0.8, 0.8), borderWidth: 1 });
            pg.drawText(i === 1 && !land ? title + " (cover)" : title, { x: 70, y: h - 110, size: 28, font: f, color: L.rgb(0.15, 0.15, 0.15) });
            for (var k = 0; k < 8; k++) pg.drawRectangle({ x: 70, y: h - 170 - k * 40, width: (w - 160) * (0.5 + 0.5 * ((k * 7 + i) % 5) / 4), height: 10, color: L.rgb(0.88, 0.9, 0.92) });
          }
          return d.save();
        });
      });
    }
    return Promise.all([one("Sample report", 5, false, 0), one("Sample drawing", 2, true, 0)]).then(function (bs) {
      return [new File([bs[0]], "見本_報告書.pdf", { type: "application/pdf" }), new File([bs[1]], "見本_図面.pdf", { type: "application/pdf" })];
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); draw();
    $("file").addEventListener("change", function (e) { addFiles(e.target.files).then(function () { e.target.value = ""; }); });
    var dz = $("drop");
    ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });
    IDS.forEach(function (id) { var e = $(id); if (e) { e.addEventListener("change", draw); e.addEventListener("input", draw); } });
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
        $("numOn").checked = true; $("fmt").value = "slash"; $("npos").value = "bc"; $("skip").value = "1"; $("countSkip").checked = false; $("cont").checked = true; $("start").value = "1"; $("digits").value = "0"; $("prefix").value = ""; $("suffix").value = ""; $("ncolor").value = "black"; $("nsize").value = "10"; $("nmargin").value = "10";
        $("stOn").checked = true; $("stText").value = "社外秘"; $("spos").value = "tr"; $("scolor").value = "red"; $("sbox").checked = true; $("sbold").checked = true; $("sop").value = "100"; $("ssize").value = "24"; $("swhich").value = "all";
        draw(); $("sampleBtn").disabled = false; run(); $("result").scrollIntoView({ behavior: "smooth" });
      });
    };
    $("runBtn").onclick = run;
    $("zipBtn").onclick = function () { if (outs.length) save(K.zip(outs.map(function (o) { return { name: o.name, data: o.data }; })), "番号付きPDF.zip", "application/zip"); };
    $("list").addEventListener("click", function (e) {
      var b = e.target.closest(".dl"), v = e.target.closest(".op");
      if (b) { var o = outs[+b.dataset.i]; save(o.data, o.name); }
      if (v) { var w = window.open(blob(outs[+v.dataset.i].data), "_blank"); if (!w) alert("新しいタブを開けませんでした。「保存」してから開いてください。"); }
    });
  });
})();
