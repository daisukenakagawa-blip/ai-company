(function () {
  "use strict";
  var C = window.GC, S = window.Shuku, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["mode", "value", "limit", "fmt", "quality", "suffix"], st = C.settings("gazou-shukusho-v1", ids);
  var files = [], outs = [], busy = false;
  function opt() { return { mode: $("mode").value, value: +$("value").value || 0, limitText: C.clean($("limit").value), fmt: $("fmt").value, quality: Math.min(1, Math.max(0.3, (+$("quality").value || 85) / 100)), suffix: $("suffix").value }; }
  function decode(file) {
    if (window.createImageBitmap) return createImageBitmap(file, { imageOrientation: "from-image" }).catch(function () { return viaImg(file); });
    return viaImg(file);
  }
  function viaImg(file) {
    return new Promise(function (ok, ng) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { ok(im); setTimeout(function () { URL.revokeObjectURL(u); }, 0); }; im.onerror = function () { URL.revokeObjectURL(u); ng(new Error("read")); }; im.src = u; });
  }
  function draw(src, w, h, type) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d");
    if (type === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); }   // 透明な部分は白に
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
    // 大きく縮めるときは半分ずつ縮めて、ぎざぎざを防ぐ
    var sw = src.width, sh = src.height, cur = src;
    while (sw / 2 > w * 1.05 && sh / 2 > h * 1.05) {
      var t = document.createElement("canvas"); t.width = Math.round(sw / 2); t.height = Math.round(sh / 2);
      var tx = t.getContext("2d"); tx.imageSmoothingQuality = "high"; tx.drawImage(cur, 0, 0, t.width, t.height);
      cur = t; sw = t.width; sh = t.height;
    }
    x.drawImage(cur, 0, 0, w, h);
    return c;
  }
  function blobOf(c, type, q) { return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, type, q); }); }
  function outType(file, fmt) {
    if (fmt !== "same") return fmt;
    return /png/.test(file.type) ? "image/png" : /webp/.test(file.type) ? "image/webp" : "image/jpeg";
  }
  function one(file, o, limit) {
    return decode(file).then(function (src) {
      var W = src.width, H = src.height, d = S.targetDims(W, H, o), type = outType(file, o.fmt), note = [];
      var tries = 0;
      // ファイルサイズはおおよそ面積に比例するので、次の縮め方を見積もる（0.5〜0.9 倍）
      function shrink(size) { return Math.min(0.9, Math.max(0.5, Math.sqrt(limit / size) * 0.95)); }
      function attempt(w, h) {
        var c = draw(src, w, h, type);
        if (!limit) return blobOf(c, type, o.quality).then(function (b) { return { blob: b, w: w, h: h, q: type === "image/png" ? null : o.quality }; });
        if (type === "image/png") return blobOf(c, type).then(function (b) {
          if (b.size <= limit || tries >= 20 || w <= 16) return { blob: b, w: w, h: h, q: null, ok: b.size <= limit };
          tries++; var k = shrink(b.size); return attempt(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
        });
        return S.searchQuality(function (q) { return blobOf(c, type, q); }, limit, 0.4, Math.max(0.45, o.quality)).then(function (r) {
          if (r.ok || tries >= 20 || w <= 16) return { blob: r.blob, w: w, h: h, q: r.q, ok: r.ok };
          tries++; var k = shrink(r.blob.size); return attempt(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
        });
      }
      return attempt(d.w, d.h).then(function (r) {
        if (src.close) src.close();
        if (limit && r.w < d.w) note.push("目標のサイズに収めるため、さらに " + r.w + "×" + r.h + " まで縮めました");
        if (limit && r.ok === false) note.push("目標のサイズに収まりませんでした");
        if (d.scale === 1 && o.mode !== "none" && !limit && r.blob.size >= file.size) note.push("元より小さくなりませんでした（すでに小さい画像です）");
        if (file.type === "image/gif") note.push("GIF の動きは最初の1コマだけになります");
        return { file: file, W: W, H: H, w: r.w, h: r.h, q: r.q, blob: r.blob, type: type, note: note };
      });
    });
  }
  function rowHtml(r, i) {
    var pct = Math.round(r.blob.size / r.file.size * 100);
    return "<tr><td>" + esc(r.file.name) + "<br><span class=\"note\">" + r.W + "×" + r.H + "・" + S.fmtSize(r.file.size) + "</span></td><td>" + esc(r.name) + "<br><span class=\"note\">" + r.w + "×" + r.h + "・<b>" + S.fmtSize(r.blob.size) + "</b>（" + pct + "%）" + (r.q != null ? "・画質 " + Math.round(r.q * 100) : "") + "</span>" + (r.note.length ? '<br><span class="warnc">' + esc(r.note.join("。")) + "</span>" : "") + '</td><td><button class="sub dl" data-i="' + i + '" type="button">保存</button></td></tr>';
  }
  function run() {
    if (busy) return;
    if (!files.length) { alert("画像を選ぶか、ここに画像をドラッグしてください。"); return; }
    var o = opt(), msgs = [], limit = null;
    if (o.limitText) { limit = S.parseSize(o.limitText); if (!limit) { alert("目標のファイルサイズは「500KB」「1MB」「2.5MB」のように書いてください（10KB 以上）。"); return; } }
    var list = files.slice();
    if (LIMIT && list.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 枚だけ縮めました（選んだのは " + list.length + " 枚）。"); list = list.slice(0, LIMIT); }
    busy = true; st.save(); outs = []; var used = {}, i = 0, bad = [];
    $("result").style.display = ""; $("list").innerHTML = ""; $("count").textContent = "処理中… 0 / " + list.length; $("zipBtn").disabled = true;
    function next() {
      if (i >= list.length) {
        busy = false;
        if (bad.length) msgs.push("読めなかった画像：" + bad.join("、") + "（JPEG・PNG・WebP・GIF・BMP に対応。iPhone の HEIC は、Windows の Chrome・Edge では読めません。iPhone の設定 →カメラ→フォーマット→「互換性優先」で JPEG になります）");
        C.showMsgs(msgs);
        var a = outs.reduce(function (s, r) { return s + r.file.size; }, 0), b = outs.reduce(function (s, r) { return s + r.blob.size; }, 0);
        $("count").textContent = outs.length + " 枚：" + S.fmtSize(a) + " → " + S.fmtSize(b) + (a ? "（" + Math.round(b / a * 100) + "%）" : "");
        $("zipBtn").disabled = !outs.length;
        return;
      }
      var f = list[i++];
      one(f, o, limit).then(function (r) { r.name = S.outName(f.name, r.type, o.suffix, used); outs.push(r); $("list").insertAdjacentHTML("beforeend", rowHtml(r, outs.length - 1)); }, function () { bad.push(f.name); })
        .then(function () { $("count").textContent = "処理中… " + i + " / " + list.length; setTimeout(next, 0); });
    }
    next();
  }
  function save(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  function saveZip() {
    if (!outs.length) return;
    Promise.all(outs.map(function (r) { return r.blob.arrayBuffer().then(function (b) { return { name: r.name, data: new Uint8Array(b) }; }); }))
      .then(function (fs) { save(new Blob([S.zip(fs)], { type: "application/zip" }), "縮小した画像.zip"); });
  }
  function setFiles(list) {
    files = Array.prototype.filter.call(list, function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name); });
    $("picked").textContent = files.length ? files.length + " 枚を選びました（" + S.fmtSize(files.reduce(function (s, f) { return s + f.size; }, 0)) + "）" : "画像が選ばれていません";
  }
  // 見本：写真に近い大きな画像（4000×3000）をこの場で作る
  function sample() {
    var c = document.createElement("canvas"); c.width = 4000; c.height = 3000; var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, 0, 3000); g.addColorStop(0, "#7fb3e6"); g.addColorStop(0.55, "#e9f1f8"); g.addColorStop(0.56, "#6c9a4b"); g.addColorStop(1, "#3d5f2a"); x.fillStyle = g; x.fillRect(0, 0, 4000, 3000);
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 2600; i++) { x.fillStyle = "hsla(" + (90 + rnd() * 60) + ",45%," + (20 + rnd() * 35) + "%,0.6)"; x.beginPath(); x.arc(rnd() * 4000, 1700 + rnd() * 1300, 8 + rnd() * 40, 0, 7); x.fill(); }
    for (var j = 0; j < 40; j++) { x.fillStyle = "rgba(255,255,255," + (0.3 + rnd() * 0.4) + ")"; x.beginPath(); x.ellipse(rnd() * 4000, rnd() * 1300, 150 + rnd() * 300, 50 + rnd() * 90, 0, 0, 7); x.fill(); }
    var im = x.getImageData(0, 0, 4000, 3000), d = im.data; for (var k = 0; k < d.length; k += 4) { var n = (rnd() - 0.5) * 36; d[k] += n; d[k + 1] += n; d[k + 2] += n; } x.putImageData(im, 0, 0);
    return Promise.all([blobOf(c, "image/jpeg", 0.95), blobOf(c, "image/png")]).then(function (bs) {
      return [new File([bs[0]], "見本の写真（4000×3000）.jpg", { type: "image/jpeg" }), new File([bs[1]], "見本の画像（PNG）.png", { type: "image/png" })];
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    $("file").addEventListener("change", function (e) { setFiles(e.target.files); });
    var dz = $("drop");
    ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files) setFiles(e.dataTransfer.files); });
    $("sampleBtn").onclick = function () { $("sampleBtn").disabled = true; sample().then(function (fs) { files = fs; $("picked").textContent = "見本の画像 2 枚（" + S.fmtSize(fs[0].size + fs[1].size) + "）"; $("mode").value = "long"; $("value").value = "1600"; $("limit").value = "500KB"; $("fmt").value = "image/jpeg"; $("sampleBtn").disabled = false; run(); $("result").scrollIntoView({ behavior: "smooth" }); }); };
    $("runBtn").onclick = run; $("zipBtn").onclick = saveZip;
    $("list").addEventListener("click", function (e) { var b = e.target.closest(".dl"); if (b) { var r = outs[+b.dataset.i]; save(r.blob, r.name); } });
    document.querySelectorAll("[data-preset]").forEach(function (b) { b.onclick = function () { var p = b.dataset.preset.split("|"); $("mode").value = p[0]; $("value").value = p[1]; $("limit").value = p[2]; $("fmt").value = p[3]; }; });
  });
})();
