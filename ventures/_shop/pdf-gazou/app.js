(function () {
  "use strict";
  var C = window.GC, G = window.PdfG, K = window.PdfK, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^\/]*$/, "");
  var ids = ["mode", "value", "fmt", "quality", "pages"], st = C.settings("pdf-gazou-v1", ids);
  var files = [], outs = [], busy = false, lib = null;
  function pdfjs() {
    if (lib) return Promise.resolve(lib);
    return import(BASE + "pdfjs/pdf.min.js").then(function (m) { m.GlobalWorkerOptions.workerSrc = BASE + "pdfjs/pdf.worker.min.js"; lib = m; return m; });
  }
  function opt() { return { mode: $("mode").value, value: +$("value").value || 0, fmt: $("fmt").value, quality: Math.min(1, Math.max(0.3, (+$("quality").value || 90) / 100)), pages: $("pages").value }; }
  function blobOf(c, type, q) { return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, type, q); }); }
  function thumb(c) { var t = document.createElement("canvas"), s = Math.min(1, 200 / Math.max(c.width, c.height)); t.width = Math.max(1, Math.round(c.width * s)); t.height = Math.max(1, Math.round(c.height * s)); var x = t.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, t.width, t.height); return t.toDataURL("image/jpeg", 0.8); }
  function fmtSize(b) { return K.fmtSize(b); }
  function rowHtml(r, i) {
    return '<tr><td><img class="th" src="' + r.thumb + '" alt=""></td><td>' + esc(r.name) + '<br><span class="note">' + esc(r.src) + " の " + r.page + " ページ目・" + r.w + "×" + r.h + "（" + r.dpi + " dpi 相当）・" + fmtSize(r.blob.size) + "</span>" + (r.note ? '<br><span class="warnc">' + esc(r.note) + "</span>" : "") + '</td><td><button class="sub dl" data-i="' + i + '" type="button">保存</button></td></tr>';
  }
  function openPdf(lib, data) {
    return lib.getDocument({ data: data, cMapUrl: BASE + "pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: BASE + "pdfjs/standard_fonts/", wasmUrl: BASE + "pdfjs/wasm/", isEvalSupported: false, enableXfa: false }).promise;
  }
  function run() {
    if (busy) return;
    if (!files.length) { alert("PDF を選ぶか、ここに PDF をドラッグしてください。"); return; }
    var o = opt(), msgs = [], used = {}, done = 0, left = LIMIT || Infinity;
    if (o.mode !== "dpi" && !(o.value >= 16)) { alert("ピクセルの値は 16 以上で入れてください。"); return; }
    busy = true; st.save(); outs = [];
    $("result").style.display = ""; $("list").innerHTML = ""; $("count").textContent = "準備中…"; $("zipBtn").disabled = true;
    pdfjs().then(function (lib) {
      var fi = 0;
      function nextFile() {
        if (fi >= files.length || left <= 0) return Promise.resolve();
        var f = files[fi++];
        return f.arrayBuffer().then(function (buf) { return openPdf(lib, new Uint8Array(buf)); }).then(function (doc) {
          return doc.getPermissions().then(function (perms) {
            if (!G.allowed(perms)) { msgs.push("「" + f.name + "」は作成者が印刷かコピーを制限しているため、変換しませんでした。"); return doc.destroy(); }
            var n = doc.numPages, r = K.parseRange(o.pages, n); msgs = msgs.concat(r.errors.map(function (e) { return f.name + "：" + e; }));
            var list = r.pages;
            if (list.length > left) { msgs.push("お試し版のため、最初の " + LIMIT + " ページだけ変換しました（" + f.name + " は " + list.length + " ページを選択）。"); list = list.slice(0, left); }
            left -= list.length;
            var k = 0;
            function nextPage() {
              if (k >= list.length) return doc.destroy();
              var pi = list[k++];
              return doc.getPage(pi + 1).then(function (page) {
                var v1 = page.getViewport({ scale: 1 }), d = G.outDims(v1.width, v1.height, o);
                var vp = page.getViewport({ scale: d.scale }), c = document.createElement("canvas"); c.width = d.w; c.height = d.h;
                var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, d.w, d.h);
                return page.render({ canvasContext: x, viewport: vp, background: "#ffffff" }).promise.then(function () {
                  return blobOf(c, o.fmt, o.fmt === "image/png" ? undefined : o.quality).then(function (b) {
                    var rec = { name: G.pageName(f.name, pi + 1, n, o.fmt, used), src: f.name, page: pi + 1, w: d.w, h: d.h, dpi: d.dpi, blob: b, thumb: thumb(c), note: d.capped ? "大きすぎるため、このブラウザで扱える大きさまで縮めました" : "" };
                    outs.push(rec); $("list").insertAdjacentHTML("beforeend", rowHtml(rec, outs.length - 1)); done++; $("count").textContent = "変換中… " + done + " 枚";
                    c.width = c.height = 0; page.cleanup();
                  });
                });
              }).then(nextPage);
            }
            return nextPage();
          });
        }, function (e) {
          var pw = e && (e.name === "PasswordException");
          msgs.push("「" + f.name + "」" + (pw ? "は開くのにパスワードが必要なため、変換できません。" : "を PDF として読めませんでした（壊れているか、PDF ではないファイルです）。"));
        }).then(nextFile);
      }
      return nextFile();
    }).catch(function (e) { msgs.push("変換の途中で止まりました：" + (e && e.message || e)); }).then(function () {
      busy = false; C.showMsgs(msgs);
      var total = outs.reduce(function (s, r) { return s + r.blob.size; }, 0);
      $("count").textContent = outs.length ? outs.length + " 枚の画像にしました（合計 " + fmtSize(total) + "）" : "変換した画像はありません";
      $("zipBtn").disabled = !outs.length;
    });
  }
  function save(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  function saveZip() {
    if (!outs.length) return;
    Promise.all(outs.map(function (r) { return r.blob.arrayBuffer().then(function (b) { return { name: r.name, data: new Uint8Array(b) }; }); }))
      .then(function (fs) { var nm = (files.length === 1 ? String(files[0].name).replace(/\.pdf$/i, "") : "PDF") + "_画像.zip"; save(new Blob([K.zip(fs)], { type: "application/zip" }), nm); });
  }
  function setFiles(list) {
    files = Array.prototype.filter.call(list, function (f) { return /pdf/i.test(f.type) || /\.pdf$/i.test(f.name); });
    $("picked").textContent = files.length ? files.length + " 個の PDF を選びました（" + fmtSize(files.reduce(function (s, f) { return s + f.size; }, 0)) + "）" : "PDF が選ばれていません";
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    $("file").addEventListener("change", function (e) { setFiles(e.target.files); });
    var dz = $("drop");
    ["dragenter", "dragover"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("on"); }); });
    dz.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files) setFiles(e.dataTransfer.files); });
    $("sampleBtn").onclick = function () {
      files = [new File([G.samplePdf()], "見本の資料.pdf", { type: "application/pdf" })];
      $("picked").textContent = "見本の PDF（3ページ：A4 縦2・A4 横1）"; $("mode").value = "dpi"; $("value").value = "150"; $("fmt").value = "image/png"; $("pages").value = "";
      run(); $("result").scrollIntoView({ behavior: "smooth" });
    };
    $("runBtn").onclick = run; $("zipBtn").onclick = saveZip;
    $("list").addEventListener("click", function (e) { var b = e.target.closest(".dl"); if (b) { var r = outs[+b.dataset.i]; save(r.blob, r.name); } });
    document.querySelectorAll("[data-preset]").forEach(function (b) { b.onclick = function () { var p = b.dataset.preset.split("|"); $("mode").value = p[0]; $("value").value = p[1]; $("fmt").value = p[2]; }; });
  });
})();
