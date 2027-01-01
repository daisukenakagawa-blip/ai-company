(function () {
  "use strict";
  var C = window.GC, M = window.Moji, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["text", "dateSrc", "fixedDate", "dateFmt", "pos", "size", "color", "opacity", "style", "font", "bold", "margin", "logoPos", "logoSize", "longMax", "fmt", "quality", "suffix", "startNo"];
  var st = C.settings("gazou-moji-v1", ids);
  var files = [], logo = null, outs = [], busy = false;
  function opt() {
    return {
      text: $("text").value, dateSrc: $("dateSrc").value, fixedDate: $("fixedDate").value, dateFmt: $("dateFmt").value, pos: $("pos").value,
      size: Math.min(30, Math.max(0.5, +$("size").value || 4)), color: $("color").value, opacity: Math.min(1, Math.max(0.05, (+$("opacity").value || 100) / 100)),
      style: $("style").value, font: $("font").value, bold: $("bold").checked, margin: Math.max(0, +$("margin").value || 0),
      logoPos: $("logoPos").value, logoSize: Math.min(80, Math.max(2, +$("logoSize").value || 15)),
      longMax: +$("longMax").value || 0, fmt: $("fmt").value, quality: Math.min(1, Math.max(0.3, (+$("quality").value || 92) / 100)), suffix: $("suffix").value, startNo: parseInt($("startNo").value, 10) || 1
    };
  }
  function decode(file) {
    if (window.createImageBitmap) return createImageBitmap(file, { imageOrientation: "from-image" }).catch(function () { return viaImg(file); });
    return viaImg(file);
  }
  function viaImg(file) {
    return new Promise(function (ok, ng) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { ok(im); setTimeout(function () { URL.revokeObjectURL(u); }, 0); }; im.onerror = function () { URL.revokeObjectURL(u); ng(new Error("read")); }; im.src = u; });
  }
  function dateOf(file, o) {
    if (o.dateSrc === "fixed") { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(o.fixedDate); return Promise.resolve(m ? { d: { y: +m[1], mo: +m[2], d: +m[3], h: 0, mi: 0 }, src: "指定の日付" } : { d: null, src: "" }); }
    return file.slice(0, 131072).arrayBuffer().then(function (b) {
      var d = M.exifDate(new Uint8Array(b));
      if (d) return { d: d, src: "撮影日" };
      if (o.dateSrc === "exif-only") return { d: null, src: "撮影日なし" };
      return { d: file.lastModified ? M.fromDate(new Date(file.lastModified)) : null, src: "ファイルの日付" };
    });
  }
  function fontOf(o, px) { return (o.bold ? "bold " : "") + px + "px " + (o.font === "serif" ? '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif' : '"Hiragino Sans","Yu Gothic","Meiryo","Noto Sans JP",sans-serif'); }
  // 文字の箱（複数行）を描く。x,y は箱の左上
  function drawText(x, lines, o, px, bx, by, align, bw) {
    var lh = Math.round(px * 1.25), pad = Math.round(px * 0.3);
    x.font = fontOf(o, px); x.textBaseline = "top"; x.textAlign = "left";
    if (o.style === "band") { x.fillStyle = "rgba(0,0,0,0.45)"; x.fillRect(bx - pad, by - pad, bw + pad * 2, lines.length * lh + pad * 2 - (lh - px)); }
    lines.forEach(function (ln, i) {
      var w = x.measureText(ln).width, lx = align === "l" ? bx : align === "r" ? bx + bw - w : bx + (bw - w) / 2, ly = by + i * lh;
      if (o.style === "outline") { x.lineJoin = "round"; x.lineWidth = Math.max(2, px / 7); x.strokeStyle = isLight(o.color) ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.9)"; x.strokeText(ln, lx, ly); }
      if (o.style === "shadow") { x.shadowColor = "rgba(0,0,0,0.6)"; x.shadowBlur = px / 5; x.shadowOffsetX = x.shadowOffsetY = Math.max(1, px / 14); }
      x.fillStyle = o.color; x.fillText(ln, lx, ly);
      x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetX = x.shadowOffsetY = 0;
    });
  }
  function isLight(hex) { var n = parseInt(String(hex).slice(1), 16); if (isNaN(n)) return true; return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; }
  function render(src, W, H, o, str, logoBmp) {
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
    if (o.fmt === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); }
    x.drawImage(src, 0, 0, W, H);
    var m = Math.round(Math.min(W, H) * o.margin / 100);
    if (logoBmp) {
      var lw = Math.round(W * o.logoSize / 100), lh = Math.round(lw * logoBmp.height / logoBmp.width);
      if (lh > H * 0.8) { lh = Math.round(H * 0.8); lw = Math.round(lh * logoBmp.width / logoBmp.height); }
      var lp = M.place(o.logoPos, W, H, lw, lh, m); x.globalAlpha = o.opacity; x.drawImage(logoBmp, lp.x, lp.y, lw, lh); x.globalAlpha = 1;
    }
    var lines = str.split(/\r?\n/).filter(function (s, i, a) { return s !== "" || (i > 0 && i < a.length - 1); });
    if (lines.length) {
      var px = M.fontPx(W, H, o.size); x.font = fontOf(o, px);
      var bw = Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; }));
      // 画像の幅に収まらなければ縮める
      if (bw > W - m * 2 - px * 0.6) { px = Math.max(8, Math.floor(px * (W - m * 2 - px * 0.6) / bw)); x.font = fontOf(o, px); bw = Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; })); }
      var bh = lines.length * Math.round(px * 1.25) - Math.round(px * 0.25), pad = o.style === "band" ? Math.round(px * 0.3) : 0;
      x.globalAlpha = o.opacity;
      if (o.pos === "tile") {
        // 斜めに繰り返す透かし
        x.save(); x.translate(W / 2, H / 2); x.rotate(-Math.PI / 6);
        var R = Math.sqrt(W * W + H * H), sx = bw + px * 3, sy = bh + px * 3, row = 0;
        for (var yy = -R / 2; yy < R / 2; yy += sy, row++) for (var xx = -R / 2 + (row % 2) * sx / 2; xx < R / 2; xx += sx) drawText(x, lines, o, px, xx, yy, "c", bw);
        x.restore();
      } else if (o.pos === "diag") {
        x.save(); x.translate(W / 2, H / 2); x.rotate(-Math.atan2(H, W));
        var big = Math.min(px * 3, Math.floor(px * Math.sqrt(W * W + H * H) * 0.8 / Math.max(1, bw))); x.font = fontOf(o, big);
        var bw2 = Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; })), bh2 = lines.length * Math.round(big * 1.25);
        drawText(x, lines, o, big, -bw2 / 2, -bh2 / 2, "c", bw2); x.restore();
      } else {
        var p = M.place(o.pos, W, H, bw + pad * 2, bh + pad * 2, m);
        drawText(x, lines, o, px, p.x + pad, p.y + pad, o.pos[1], bw);
      }
      x.globalAlpha = 1;
    }
    return c;
  }
  function blobOf(c, type, q) { return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, type, q); }); }
  function outType(file, fmt) { if (fmt !== "same") return fmt; return /png/.test(file.type) ? "image/png" : /webp/.test(file.type) ? "image/webp" : "image/jpeg"; }
  function one(file, o, no, logoBmp) {
    return Promise.all([decode(file), dateOf(file, o)]).then(function (a) {
      var src = a[0], dinfo = a[1], d = M.targetDims(src.width, src.height, o.longMax), type = outType(file, o.fmt);
      var date = dinfo.d ? M.DATE_FMT[o.dateFmt](dinfo.d) : "";
      var str = M.fill(o.text, { date: date, name: String(file.name || "").replace(/\.[^.]+$/, ""), no: no });
      var c = render(src, d.w, d.h, { __proto__: o, fmt: type }, str, logoBmp);
      if (src.close) src.close();
      var note = [];
      if (/\{(撮影日|日付)\}/.test(o.text)) { if (!dinfo.d) note.push("撮影日が無いため、日付は入れていません"); else if (dinfo.src !== "撮影日") note.push("日付は" + dinfo.src + "（" + date + "）"); }
      if (file.type === "image/gif") note.push("GIF の動きは最初の1コマだけになります");
      return blobOf(c, type, type === "image/png" ? undefined : o.quality).then(function (b) { return { file: file, blob: b, type: type, w: d.w, h: d.h, date: date, note: note, thumb: thumb(c) }; });
    });
  }
  function thumb(c) { var t = document.createElement("canvas"), s = Math.min(1, 480 / Math.max(c.width, c.height)); t.width = Math.round(c.width * s); t.height = Math.round(c.height * s); t.getContext("2d").drawImage(c, 0, 0, t.width, t.height); return t.toDataURL("image/jpeg", 0.8); }
  function rowHtml(r, i) {
    return '<tr><td><img class="th" src="' + r.thumb + '" alt=""></td><td>' + esc(r.name) + '<br><span class="note">' + r.w + "×" + r.h + "・" + fmtSize(r.blob.size) + (r.date ? "・日付 " + esc(r.date) : "") + "</span>" + (r.note.length ? '<br><span class="warnc">' + esc(r.note.join("。")) + "</span>" : "") + '</td><td><button class="sub dl" data-i="' + i + '" type="button">保存</button></td></tr>';
  }
  function fmtSize(b) { return b < 1048576 ? (Math.round(b / 102.4) / 10) + " KB" : (Math.round(b / 10485.76) / 100) + " MB"; }
  function loadLogo() { return logo ? decode(logo).catch(function () { return null; }) : Promise.resolve(null); }
  function run() {
    if (busy) return;
    if (!files.length) { alert("画像を選ぶか、ここに画像をドラッグしてください。"); return; }
    var o = opt(), msgs = [];
    if (!C.clean(o.text) && !logo) { alert("入れる文字を書くか、ロゴの画像を選んでください。"); return; }
    if (o.dateSrc === "fixed" && /\{(撮影日|日付)\}/.test(o.text) && !o.fixedDate) { alert("入れる日付を選んでください。"); return; }
    var list = files.slice();
    if (LIMIT && list.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 枚だけ作りました（選んだのは " + list.length + " 枚）。"); list = list.slice(0, LIMIT); }
    busy = true; st.save(); outs = []; var used = {}, i = 0, bad = [];
    $("result").style.display = ""; $("list").innerHTML = ""; $("count").textContent = "処理中… 0 / " + list.length; $("zipBtn").disabled = true;
    loadLogo().then(function (lb) {
      if (logo && !lb) msgs.push("ロゴの画像を読めませんでした（PNG・JPEG を選んでください）。");
      function next() {
        if (i >= list.length) {
          busy = false;
          if (bad.length) msgs.push("読めなかった画像：" + bad.join("、") + "（JPEG・PNG・WebP・GIF・BMP に対応。iPhone の HEIC は、Windows の Chrome・Edge では読めません）");
          C.showMsgs(msgs); $("count").textContent = outs.length + " 枚に入れました"; $("zipBtn").disabled = !outs.length; return;
        }
        var f = list[i], no = o.startNo + i; i++;
        one(f, o, no, lb).then(function (r) { r.name = M.outName(f.name, r.type, o.suffix, used); outs.push(r); $("list").insertAdjacentHTML("beforeend", rowHtml(r, outs.length - 1)); }, function () { bad.push(f.name); })
          .then(function () { $("count").textContent = "処理中… " + i + " / " + list.length; setTimeout(next, 0); });
      }
      next();
    });
  }
  function save(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  function saveZip() {
    if (!outs.length) return;
    Promise.all(outs.map(function (r) { return r.blob.arrayBuffer().then(function (b) { return { name: r.name, data: new Uint8Array(b) }; }); }))
      .then(function (fs) { save(new Blob([M.zip(fs)], { type: "application/zip" }), "文字を入れた画像.zip"); });
  }
  function isImg(f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name); }
  function setFiles(list) {
    files = Array.prototype.filter.call(list, isImg);
    $("picked").textContent = files.length ? files.length + " 枚を選びました" : "画像が選ばれていません";
  }
  // 見本：撮影日の入った写真風の画像2枚をこの場で作る（実在の写真ではない）
  function sample() {
    function photo(seed, w, h, sky) {
      var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d");
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, sky); g.addColorStop(0.58, "#eef3f7"); g.addColorStop(0.59, "#7aa35a"); g.addColorStop(1, "#44652f"); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 900; i++) { x.fillStyle = "hsla(" + (90 + rnd() * 50) + ",45%," + (22 + rnd() * 30) + "%,0.6)"; x.beginPath(); x.arc(rnd() * w, h * 0.6 + rnd() * h * 0.4, 6 + rnd() * 24, 0, 7); x.fill(); }
      x.fillStyle = "#b45309"; x.fillRect(w * 0.55, h * 0.36, w * 0.2, h * 0.24); x.fillStyle = "#7c2d12"; x.beginPath(); x.moveTo(w * 0.53, h * 0.37); x.lineTo(w * 0.65, h * 0.24); x.lineTo(w * 0.77, h * 0.37); x.fill();
      return c;
    }
    var a = photo(11, 2400, 1800, "#86b7e8"), b = photo(29, 1800, 2400, "#a5c8ef");
    return Promise.all([blobOf(a, "image/jpeg", 0.9), blobOf(b, "image/jpeg", 0.9)]).then(function (bs) { return Promise.all(bs.map(function (x) { return x.arrayBuffer(); })); }).then(function (ab) {
      return [new File([M.withExif(new Uint8Array(ab[0]), "2026:12:27 10:30:00")], "見本の写真1.jpg", { type: "image/jpeg" }),
        new File([M.withExif(new Uint8Array(ab[1]), "2027:01:02 14:05:00")], "見本の写真2.jpg", { type: "image/jpeg" })];
    });
  }
  function syncUi() { $("fixedWrap").style.display = $("dateSrc").value === "fixed" ? "" : "none"; }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); syncUi();
    $("dateSrc").addEventListener("change", syncUi);
    $("file").addEventListener("change", function (e) { setFiles(e.target.files); });
    $("logo").addEventListener("change", function (e) { logo = e.target.files[0] || null; $("logoPicked").textContent = logo ? logo.name : "ロゴは使わない"; });
    $("logoClear").onclick = function () { logo = null; $("logo").value = ""; $("logoPicked").textContent = "ロゴは使わない"; };
    var dz = $("drop");
    ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files) setFiles(e.dataTransfer.files); });
    $("sampleBtn").onclick = function () {
      $("sampleBtn").disabled = true;
      sample().then(function (fs) {
        files = fs; $("picked").textContent = "見本の写真 2 枚（撮影日入り）";
        $("text").value = "{撮影日}"; $("dateSrc").value = "exif"; $("dateFmt").value = "film"; $("pos").value = "br"; $("color").value = "#ff8c1a"; $("style").value = "shadow"; $("size").value = "5"; $("opacity").value = "100"; syncUi();
        $("sampleBtn").disabled = false; run(); $("result").scrollIntoView({ behavior: "smooth" });
      });
    };
    $("runBtn").onclick = run; $("zipBtn").onclick = saveZip;
    $("list").addEventListener("click", function (e) { var b = e.target.closest(".dl"); if (b) { var r = outs[+b.dataset.i]; save(r.blob, r.name); } });
    document.querySelectorAll("[data-preset]").forEach(function (b) {
      b.onclick = function () { var p = JSON.parse(b.dataset.preset); Object.keys(p).forEach(function (k) { var e = $(k); if (e.type === "checkbox") e.checked = p[k]; else e.value = p[k]; }); syncUi(); };
    });
  });
})();
