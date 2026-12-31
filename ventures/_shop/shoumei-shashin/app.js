(function () {
  "use strict";
  var C = window.GC, P = window.Photo, $ = C.$, LIMIT = window.GC_LIMIT || 0;
  var IDS = ["size", "cw", "ch", "paper", "gap", "cut", "guide", "dpi"];
  var st = C.settings("shoumei-shashin-v1", IDS);
  var img = null, iw = 0, ih = 0, view = { zoom: 1, ox: 0, oy: 0, rot: 0, bright: 0, contrast: 0, mono: false }, outs = [];
  function size() {
    var v = $("size").value;
    if (v === "custom") { var w = parseFloat(C.nfkc($("cw").value)), h = parseFloat(C.nfkc($("ch").value)); return { id: "custom", w: w > 5 && w < 200 ? w : 30, h: h > 5 && h < 200 ? h : 40 }; }
    return P.find(P.SIZES, v) || P.SIZES[0];
  }
  // 写真の枠（W×H 画素）に、今の位置・倍率・回転で画像を描く
  function render(cv, W, H, withGuide) {
    cv.width = W; cv.height = H; var g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    if (!img) return cv;
    var k = P.cover(iw, ih, W, H) * view.zoom;
    g.save(); g.translate(W / 2 + view.ox * W, H / 2 + view.oy * H); g.rotate(view.rot * Math.PI / 180); g.scale(k, k);
    g.imageSmoothingQuality = "high"; g.drawImage(img, -iw / 2, -ih / 2); g.restore();
    if (view.bright || view.contrast || view.mono) {
      var d = g.getImageData(0, 0, W, H); P.adjust(d.data, view.bright, view.contrast);
      if (view.mono) for (var i = 0; i < d.data.length; i += 4) { var y = 0.299 * d.data[i] + 0.587 * d.data[i + 1] + 0.114 * d.data[i + 2]; d.data[i] = d.data[i + 1] = d.data[i + 2] = y; }
      g.putImageData(d, 0, 0);
    }
    if (withGuide) {
      var gd = P.guides(size()); g.strokeStyle = "rgba(220,38,38,.85)"; g.setLineDash([6, 4]); g.lineWidth = 1.5;
      [gd.top, gd.chin].forEach(function (t) { g.beginPath(); g.moveTo(0, t * H); g.lineTo(W, t * H); g.stroke(); });
      g.strokeStyle = "rgba(37,99,235,.7)"; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.setLineDash([]);
      g.fillStyle = "rgba(220,38,38,.9)"; g.font = "11px sans-serif"; g.fillText("頭の上", 4, gd.top * H - 3); g.fillText("あご", 4, gd.chin * H - 3);
    }
    return cv;
  }
  function trialMark(cv) {
    var g = cv.getContext("2d"), W = cv.width, H = cv.height, fs = Math.max(12, Math.round(W / 7));
    g.save(); g.translate(W / 2, H / 2); g.rotate(-Math.atan2(H, W)); g.font = "bold " + fs + 'px "Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif';
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "rgba(220,38,38,.55)";
    for (var j = -2; j <= 2; j++) g.fillText("お試し版", 0, j * fs * 1.8);
    g.restore(); return cv;
  }
  function preview() {
    var s = size(), W = Math.min(300, ($("pvw").clientWidth || 300)), H = Math.round(W * s.h / s.w);
    render($("pv"), W, H, $("guide").checked);
    $("pvInfo").textContent = img ? "写真の枠 " + s.w + "×" + s.h + "mm。写真をドラッグで動かし、下のつまみで大きさ・傾きを合わせてください" : "写真を選んでください";
  }
  function sync() {
    $("customBox").style.display = $("size").value === "custom" ? "" : "none";
    view.zoom = (+$("zoom").value || 100) / 100; view.rot = +$("rot").value || 0; view.bright = +$("bright").value || 0; view.contrast = +$("contrast").value || 0; view.mono = $("mono").checked;
    $("zoomV").textContent = $("zoom").value + "%"; $("rotV").textContent = view.rot + "°"; $("brightV").textContent = view.bright; $("contrastV").textContent = view.contrast;
    var s = size(), dpi = +$("dpi").value || 300, p = P.find(P.PAPERS, $("paper").value), L = P.layout(p, s.w, s.h, +$("gap").value || 0, 3);
    $("layInfo").textContent = p.name.replace(/（.*/, "") + " に " + L.n + " 枚（" + L.cols + "×" + L.rows + "）。1枚の画像は " + P.px(s.w, dpi) + "×" + P.px(s.h, dpi) + " 画素";
    preview();
  }
  function load(file) { return new Promise(function (res) {
    if (!file) return res();
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(file.name)) { alert("写真（JPEG・PNG など）を選んでください。"); return res(); }
    var done = function (b) { img = b; iw = b.width; ih = b.height; resetView(); $("picked").textContent = file.name + "（" + iw + "×" + ih + " 画素）"; sync(); res(); };
    var fail = function () { res(); alert(/heic|heif/i.test(file.name + file.type) ? "HEIC 形式の写真は、このブラウザでは読めませんでした。iPhone の「設定 → カメラ → フォーマット → 互換性優先」で撮るか、写真を JPEG で書き出してからお使いください。" : "この画像は読めませんでした。JPEG・PNG の写真をお使いください。"); };
    if (window.createImageBitmap) createImageBitmap(file, { imageOrientation: "from-image" }).then(done, function () { viaImg(file, done, fail); });
    else viaImg(file, done, fail);
  }); }
  function viaImg(file, done, fail) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { done(im); }; im.onerror = fail; im.src = u; }
  function resetView() { view.ox = 0; view.oy = 0; $("zoom").value = 100; $("rot").value = 0; $("bright").value = 0; $("contrast").value = 0; $("mono").checked = false; }
  function run() {
    if (!img) { alert("写真を選んでください（「まず見本で試す」でも試せます）。"); return; }
    st.save(); outs = [];
    var s = size(), dpi = +$("dpi").value || 300, p = P.find(P.PAPERS, $("paper").value), gap = +$("gap").value || 0;
    var one = render(document.createElement("canvas"), P.px(s.w, dpi), P.px(s.h, dpi), false);
    if (LIMIT) trialMark(one);
    var L = P.layout(p, s.w, s.h, gap, 3), sheet = document.createElement("canvas"), W = P.px(L.pw, dpi), H = P.px(L.ph, dpi);
    sheet.width = W; sheet.height = H; var g = sheet.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    L.cells.forEach(function (c) {
      var x = P.px(c.x, dpi), y = P.px(c.y, dpi);
      g.drawImage(one, x, y, one.width, one.height);
      if ($("cut").checked) { g.strokeStyle = "#bbb"; g.lineWidth = 1; g.strokeRect(x - 0.5, y - 0.5, one.width + 1, one.height + 1); }
    });
    var tag = s.w + "x" + s.h, msgs = [];
    if (!L.n) msgs.push("この用紙には、この大きさの写真が入りません。用紙を大きくしてください。");
    if (LIMIT) msgs.push("お試し版のため、写真に「お試し版」の文字が入ります。製品版では入りません。");
    C.showMsgs(msgs);
    var jobs = [{ cv: sheet, name: "証明写真_" + tag + "_" + p.id + "判_" + L.n + "枚.jpg", label: p.name.replace(/（.*/, "") + "（" + L.n + " 枚）", show: "sheetImg" }, { cv: one, name: "証明写真_" + tag + "_" + one.width + "x" + one.height + ".jpg", label: "1枚の画像（" + one.width + "×" + one.height + " 画素・Web の応募用）", show: "oneImg" }];
    if (p.id === "A4") jobs[0].name = "証明写真_" + tag + "_A4_" + L.n + "枚.jpg";
    $("result").style.display = "";
    jobs.forEach(function (j, i) {
      j.cv.toBlob(function (b0) { setDpi(b0, dpi).then(function (b) {
        outs[i] = { blob: b, name: j.name }; $(j.show).src = URL.createObjectURL(b);
        $(j.show + "L").textContent = j.label + "・" + Math.round(b.size / 1024) + " KB";
      }); }, "image/jpeg", 0.95);
    });
  }
  // JPEG の JFIF の解像度を dpi に（家庭のプリンターで「実際のサイズ」に印刷したときに mm が合うように）
  function setDpi(blob, dpi) {
    return blob.arrayBuffer().then(function (buf) {
      var u = new Uint8Array(buf);
      if (u[2] === 0xFF && u[3] === 0xE0 && u[6] === 0x4A && u[7] === 0x46 && u[8] === 0x49 && u[9] === 0x46 && u[10] === 0) { u[13] = 1; u[14] = dpi >> 8; u[15] = dpi & 255; u[16] = dpi >> 8; u[17] = dpi & 255; }
      return new Blob([u], { type: "image/jpeg" });
    });
  }
  function save(i) { var o = outs[i]; if (!o) return; var a = document.createElement("a"); a.href = URL.createObjectURL(o.blob); a.download = o.name; document.body.appendChild(a); a.click(); a.remove(); }
  // 見本：その場で描くイラスト（実在の人物ではありません）
  function sample() {
    var cv = document.createElement("canvas"); cv.width = 900; cv.height = 1200; var g = cv.getContext("2d");
    g.fillStyle = "#cfe3f3"; g.fillRect(0, 0, 900, 1200);
    g.fillStyle = "#1f2a44"; g.beginPath(); g.moveTo(130, 1200); g.quadraticCurveTo(170, 860, 450, 840); g.quadraticCurveTo(730, 860, 770, 1200); g.fill();
    g.fillStyle = "#f8fafc"; g.beginPath(); g.moveTo(390, 850); g.lineTo(450, 960); g.lineTo(510, 850); g.fill();
    g.fillStyle = "#f2c9a8"; g.fillRect(405, 700, 90, 150);
    g.beginPath(); g.ellipse(450, 560, 150, 190, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2b2118"; g.beginPath(); g.ellipse(450, 450, 160, 115, 0, Math.PI, 0); g.fill(); g.fillRect(290, 440, 26, 110); g.fillRect(584, 440, 26, 110);
    g.fillStyle = "#2b2118"; g.beginPath(); g.ellipse(395, 560, 14, 9, 0, 0, Math.PI * 2); g.ellipse(505, 560, 14, 9, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#b0705a"; g.lineWidth = 6; g.beginPath(); g.arc(450, 640, 40, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    return new Promise(function (res) { cv.toBlob(function (b) { res(new File([b], "見本_イラスト.png", { type: "image/png" })); }, "image/png"); });
  }
  document.addEventListener("DOMContentLoaded", function () {
    $("size").innerHTML = P.SIZES.map(function (s) { return '<option value="' + s.id + '">' + s.name + "</option>"; }).join("") + '<option value="custom">そのほかの大きさ（mm で指定）</option>';
    $("paper").innerHTML = P.PAPERS.map(function (s) { return '<option value="' + s.id + '">' + s.name + "</option>"; }).join("");
    st.load(); sync();
    $("file").addEventListener("change", function (e) { load(e.target.files[0]); e.target.value = ""; });
    ["size", "cw", "ch", "paper", "gap", "dpi", "guide", "zoom", "rot", "bright", "contrast", "mono", "cut"].forEach(function (id) { $(id).addEventListener("input", sync); $(id).addEventListener("change", sync); });
    var pv = $("pv"), drag = null;
    pv.addEventListener("pointerdown", function (e) { if (!img) return; drag = { x: e.clientX, y: e.clientY, ox: view.ox, oy: view.oy }; pv.setPointerCapture(e.pointerId); e.preventDefault(); });
    pv.addEventListener("pointermove", function (e) { if (!drag) return; view.ox = drag.ox + (e.clientX - drag.x) / pv.clientWidth; view.oy = drag.oy + (e.clientY - drag.y) / pv.clientHeight; preview(); });
    ["pointerup", "pointercancel"].forEach(function (ev) { pv.addEventListener(ev, function () { drag = null; }); });
    document.querySelectorAll(".nudge").forEach(function (b) { b.addEventListener("click", function () { var d = b.dataset.d; if (d === "c") { view.ox = 0; view.oy = 0; } else { view.ox += d === "l" ? -0.01 : d === "r" ? 0.01 : 0; view.oy += d === "u" ? -0.01 : d === "d" ? 0.01 : 0; } preview(); }); });
    $("sampleBtn").onclick = function () { sample().then(load).then(function () { $("zoom").value = 115; view.oy = 0.04; sync(); run(); $("result").scrollIntoView({ behavior: "smooth" }); }); };
    $("runBtn").onclick = run;
    $("saveSheet").onclick = function () { save(0); }; $("saveOne").onclick = function () { save(1); };
    window.addEventListener("resize", preview);
  });
})();
