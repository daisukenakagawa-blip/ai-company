(function () {
  "use strict";
  var C = window.GC, K = window.ImgPdf, L = window.PDFLib, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var st = C.settings("gazou-pdf-v1", ["size", "orient", "margin", "fill", "quality", "mode"]);
  var items = [], outs = [], busy = false, seq = 0;
  function loadImg(url) {
    return new Promise(function (ok, ng) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = ng; im.src = url; });
  }
  function readOne(file) {
    var url = URL.createObjectURL(file);
    return loadImg(url).then(function (im) {
      return { id: ++seq, name: file.name, size: file.size, url: url, img: im, w: im.naturalWidth, h: im.naturalHeight, rot: 0 };
    }, function () {
      URL.revokeObjectURL(url);
      var heic = /\.(heic|heif)$/i.test(file.name) || /hei[cf]/i.test(file.type);
      return { id: ++seq, name: file.name, size: file.size, bad: heic ? "HEIC（iPhone の写真の形式）はこのブラウザでは読めません。Safari で開くか、iPhone の「設定 → カメラ → フォーマット → 互換性優先」で撮った写真・JPEG に変えた写真をお使いください" : "画像として読めませんでした（壊れているか、画像ではないファイルです）" };
    });
  }
  function addFiles(list) {
    var fs = Array.prototype.filter.call(list, function (f) { return K.isImage(f.type, f.name); });
    var skipped = list.length - fs.length;
    if (!fs.length) { if (skipped) alert("画像（JPEG・PNG など）のファイルを選んでください。"); return Promise.resolve(); }
    $("picked").textContent = "読み込み中…";
    return Promise.all(fs.map(readOne)).then(function (rs) { items = items.concat(rs); draw(); if (skipped) $("picked").textContent += "（画像でないファイル " + skipped + " 個は飛ばしました）"; });
  }
  function draw() {
    var ok = items.filter(function (x) { return !x.bad; });
    $("picked").textContent = items.length ? items.length + " 枚（" + K.fmtSize(items.reduce(function (s, x) { return s + x.size; }, 0)) + "）。上から順に1枚1ページにします" : "画像が選ばれていません";
    $("flist").innerHTML = items.map(function (x, i) {
      var mv = '<button type="button" class="sub mv" data-a="up" data-i="' + i + '" aria-label="上へ"' + (i ? "" : " disabled") + '>↑</button><button type="button" class="sub mv" data-a="down" data-i="' + i + '" aria-label="下へ"' + (i < items.length - 1 ? "" : " disabled") + '>↓</button>';
      if (x.bad) return '<tr><td>' + (i + 1) + '</td><td></td><td>' + esc(x.name) + '<br><span class="warnc">' + esc(x.bad) + '</span></td><td></td><td class="nb">' + mv + '<button type="button" class="sub mv" data-a="del" data-i="' + i + '">外す</button></td></tr>';
      return '<tr><td>' + (i + 1) + '</td><td class="th"><img src="' + x.url + '" alt="" style="transform:rotate(' + x.rot + 'deg)"></td><td>' + esc(x.name) + '<br><span class="note">' + x.w + '×' + x.h + '・' + K.fmtSize(x.size) + '</span></td>' +
        '<td><select class="rt" data-i="' + i + '" aria-label="回転">' + [0, 90, 180, 270].map(function (d) { return '<option value="' + d + '"' + (x.rot === d ? " selected" : "") + '>' + (d ? "右に " + d + "°" : "回さない") + '</option>'; }).join("") + '</select></td>' +
        '<td class="nb">' + mv + '<button type="button" class="sub mv" data-a="del" data-i="' + i + '">外す</button></td></tr>';
    }).join("");
    $("ftbl").style.display = items.length ? "" : "none";
    $("fitNote").style.display = $("size").value === "fit" ? "" : "none";
    $("orient").disabled = $("size").value === "fit";
  }
  function opts() { return { size: $("size").value, orient: $("orient").value, margin: +$("margin").value, fill: $("fill").value }; }
  // 1枚の画像を回して縮め、JPEG にする（写真の向きの情報はブラウザが反映する）
  function toJpeg(x) {
    var t = K.target(x.w, x.h, $("quality").value), d = K.rotated(t.w, t.h, x.rot), cv = document.createElement("canvas");
    cv.width = d[0]; cv.height = d[1];
    var g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, d[0], d[1]);
    g.translate(d[0] / 2, d[1] / 2); g.rotate(x.rot * Math.PI / 180); g.drawImage(x.img, -t.w / 2, -t.h / 2, t.w, t.h);
    return new Promise(function (ok, ng) { cv.toBlob(function (b) { cv.width = cv.height = 1; if (!b) return ng(new Error("jpeg")); b.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }); }, "image/jpeg", t.q); });
  }
  function addPage(doc, x) {
    return toJpeg(x).then(function (bytes) { return doc.embedJpg(bytes); }).then(function (im) {
      var p = K.place(x.w, x.h, x.rot, opts()), pg = doc.addPage([p.pw, p.ph]);
      pg.drawImage(im, { x: p.x, y: p.y, width: p.w, height: p.h });
    });
  }
  function run() {
    if (busy) return;
    var ok = items.filter(function (x) { return !x.bad; }), msgs = [];
    if (!ok.length) { alert("画像を選ぶか、ここに画像をドラッグしてください。"); return; }
    st.save();
    items.forEach(function (x) { if (x.bad) msgs.push(x.name + "：読めないため飛ばしました"); });
    var use = ok;
    if (LIMIT && ok.length > LIMIT) { use = ok.slice(0, LIMIT); msgs.push("お試し版のため、PDF にするのは先頭の " + LIMIT + " 枚までにしました（全部で " + ok.length + " 枚）。"); }
    var mode = $("mode").value, groups = mode === "each" ? use.map(function (x) { return [x]; }) : [use];
    busy = true; outs = []; $("result").style.display = ""; $("list").innerHTML = ""; $("zipBtn").disabled = true; $("count").textContent = "作成中…";
    var base = C.clean($("oname").value) || (use.length === 1 ? use[0].name : "画像まとめ"), used = {}, gi = 0, done = 0;
    function next() {
      if (gi >= groups.length) {
        busy = false; C.showMsgs(msgs);
        var t = outs.reduce(function (s, o) { return s + o.data.length; }, 0), pn = outs.reduce(function (s, o) { return s + o.n; }, 0);
        $("count").textContent = outs.length + " 個の PDF（" + pn + " ページ・" + K.fmtSize(t) + "）";
        $("zipBtn").disabled = outs.length < 2; $("zipBtn").style.display = outs.length < 2 ? "none" : "";
        return;
      }
      var g = groups[gi++];
      L.PDFDocument.create().then(function (doc) {
        doc.setTitle(mode === "each" ? g[0].name.replace(/\.[^.]+$/, "") : base); doc.setProducer("GENHAYL 画像を PDF にまとめる"); doc.setCreator("GENHAYL");
        return g.reduce(function (pr, x) { return pr.then(function () { return addPage(doc, x).then(function () { done++; $("count").textContent = "作成中… " + done + " / " + use.length + " 枚"; }, function () { msgs.push(x.name + "：PDF に入れられませんでした（画像が大きすぎる可能性があります。「画質」を「軽く」にしてお試しください）"); }); }); }, Promise.resolve())
          .then(function () { return doc.getPageCount() ? doc.save() : null; });
      }).then(function (data) {
        if (!data) return;
        var name = K.outName(mode === "each" ? g[0].name : base, used);
        outs.push({ name: name, data: data, n: g.length });
        $("list").insertAdjacentHTML("beforeend", '<tr><td>' + esc(name) + '<br><span class="note">' + g.length + ' ページ・' + K.fmtSize(data.length) + '</span></td><td><button class="dl" data-i="' + (outs.length - 1) + '" type="button">保存</button></td></tr>');
      }, function () { msgs.push("PDF を作れませんでした（" + gi + " 個目）"); })
        .then(function () { setTimeout(next, 0); });
    }
    next();
  }
  function save(data, name, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: type || "application/pdf" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  // 見本：この場で描く3枚（縦長のレシート・横長のホワイトボード・正方形の図）。名前も中身も架空
  function sample() {
    function one(name, w, h, paint) {
      var cv = document.createElement("canvas"); cv.width = w; cv.height = h; var g = cv.getContext("2d"); paint(g, w, h);
      return new Promise(function (ok) { cv.toBlob(function (b) { ok(new File([b], name, { type: "image/png" })); }, "image/png"); });
    }
    return Promise.all([
      one("IMG_0002_レシート.png", 600, 1100, function (g, w, h) { g.fillStyle = "#e7e5e4"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(60, 40, w - 120, h - 80); g.fillStyle = "#222"; g.font = "bold 44px sans-serif"; g.fillText("見本の領収書", 110, 140); g.font = "30px sans-serif"; for (var i = 0; i < 8; i++) { g.fillText("品目 " + (i + 1), 110, 240 + i * 70); g.fillText((i + 1) * 120 + " 円", 380, 240 + i * 70); } g.font = "bold 38px sans-serif"; g.fillText("合計 4,320 円", 110, 900); }),
      one("IMG_0010_ホワイトボード.png", 1200, 800, function (g, w, h) { g.fillStyle = "#f8fafc"; g.fillRect(0, 0, w, h); g.strokeStyle = "#64748b"; g.lineWidth = 12; g.strokeRect(30, 30, w - 60, h - 60); g.fillStyle = "#1d4ed8"; g.font = "bold 64px sans-serif"; g.fillText("見本の会議メモ", 90, 150); g.fillStyle = "#b91c1c"; g.font = "44px sans-serif"; ["1. 日程の確認", "2. 役割の分担", "3. 次回までの宿題"].forEach(function (s, i) { g.fillText(s, 110, 280 + i * 110); }); }),
      one("IMG_0001_図.png", 900, 900, function (g, w, h) { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#0f766e"; g.beginPath(); g.arc(w / 2, h / 2, 300, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 120px sans-serif"; g.fillText("見本", w / 2 - 120, h / 2 + 40); })
    ]);
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); draw();
    $("file").addEventListener("change", function (e) { addFiles(e.target.files).then(function () { e.target.value = ""; }); });
    var dz = $("drop");
    ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });
    ["size", "orient"].forEach(function (id) { $(id).addEventListener("change", draw); });
    $("flist").addEventListener("change", function (e) { var t = e.target, x = items[+t.dataset.i]; if (x && t.classList.contains("rt")) { x.rot = +t.value; draw(); } });
    $("flist").addEventListener("click", function (e) {
      var b = e.target.closest(".mv"); if (!b) return; var i = +b.dataset.i, a = b.dataset.a;
      if (a === "del") { if (items[i].url) URL.revokeObjectURL(items[i].url); items.splice(i, 1); }
      else { var j = a === "up" ? i - 1 : i + 1; if (j < 0 || j >= items.length) return; var t = items[i]; items[i] = items[j]; items[j] = t; }
      draw();
    });
    $("sortBtn").onclick = function () { items.sort(function (a, b) { return K.natCmp(a.name, b.name); }); draw(); };
    $("clearBtn").onclick = function () { items.forEach(function (x) { if (x.url) URL.revokeObjectURL(x.url); }); items = []; draw(); };
    $("sampleBtn").onclick = function () {
      $("sampleBtn").disabled = true;
      sample().then(function (fs) { items = []; return addFiles(fs); }).then(function () {
        items.sort(function (a, b) { return K.natCmp(a.name, b.name); });
        $("size").value = "a4"; $("orient").value = "auto"; $("margin").value = "10"; $("mode").value = "one"; $("oname").value = "見本のまとめ"; draw(); $("sampleBtn").disabled = false; run(); $("result").scrollIntoView({ behavior: "smooth" });
      });
    };
    $("runBtn").onclick = run;
    $("zipBtn").onclick = function () { if (outs.length) save(K.zip(outs.map(function (o) { return { name: o.name, data: o.data }; })), (C.clean($("oname").value) || "画像のPDF") + ".zip", "application/zip"); };
    $("list").addEventListener("click", function (e) { var b = e.target.closest(".dl"); if (b) { var o = outs[+b.dataset.i]; save(o.data, o.name); } });
  });
})();
