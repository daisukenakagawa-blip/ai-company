/* PDF を画像に変換：大きさ（dpi・長い辺）の計算・画面の上限・ファイル名・見本の PDF の作成。
   ページの描画は pdf.js（pdfjs/、Apache-2.0）を app.js から使う。ページの指定・ZIP は range.js（PdfK）。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  // 1ページの書き出しの大きさ。w,h はページの大きさ（ポイント＝1/72インチ、回転後の見た目）。
  // o.mode：dpi（o.value dpi）・long（長い辺を o.value px）・width（幅を o.value px）。
  // 画面の上限（面積 maxArea・1辺 maxSide）を超えるときは縮めて capped=true
  function outDims(w, h, o, maxArea, maxSide) {
    maxArea = maxArea || 16777216; maxSide = maxSide || 16384;
    var v = +o.value || 0, s;
    if (o.mode === "long") s = v / Math.max(w, h);
    else if (o.mode === "width") s = v / w;
    else s = (v || 150) / 72;
    if (!(s > 0)) s = 150 / 72;
    var capped = false;
    if (w * s * h * s > maxArea) { s = Math.sqrt(maxArea / (w * h)); capped = true; }
    if (Math.max(w, h) * s > maxSide) { s = maxSide / Math.max(w, h); capped = true; }
    var R = capped ? Math.floor : Math.round, W = Math.max(1, R(w * s)), H = Math.max(1, R(h * s));
    return { w: W, h: H, scale: s, dpi: Math.round(s * 72), capped: capped };
  }
  var EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  // 画像のファイル名：「元の名前_p01.png」（桁はページ数に合わせる）。ファイルが複数なら元の名前で分かれる。重なれば (2)
  function pageName(base, page, total, type, used) {
    base = String(base || "").replace(/\.pdf$/i, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim() || "PDF";
    var dg = Math.max(2, String(total).length), s = String(page); while (s.length < dg) s = "0" + s;
    var n = base + "_p" + s + "." + EXT[type], i = 2;
    while (used[n.toLowerCase()]) { n = base + "_p" + s + " (" + i + ")." + EXT[type]; i++; }
    used[n.toLowerCase()] = true;
    return n;
  }
  // PDF の権限（pdf.js の getPermissions の戻り値。null は制限なし）。印刷（4）か内容のコピー（16）が許されていなければ変換しない
  function allowed(perms) { if (!perms) return true; return perms.indexOf(4) >= 0 && perms.indexOf(16) >= 0; }
  // 見本の PDF（A4 縦2ページ＋A4 横1ページ。英数字の文字と図形だけ。架空の資料）を文字列で作る
  function samplePdf() {
    var pages = [
      { w: 595.28, h: 841.89, c: "0.06 0.46 0.43 rg 50 740 495 60 re f 1 1 1 rg BT /F1 28 Tf 70 760 Td (Sample Report 2027) Tj ET 0.2 0.2 0.2 rg BT /F1 14 Tf 60 700 Td (Page 1 - Cover) Tj ET 0.85 0.9 0.95 rg 60 300 475 350 re f 0.02 0.52 0.78 rg 100 340 60 120 re f 190 340 60 200 re f 280 340 60 160 re f 370 340 60 260 re f" },
      { w: 595.28, h: 841.89, c: "0.2 0.2 0.2 rg BT /F1 20 Tf 60 780 Td (Page 2 - Table) Tj ET 0.5 w 0.4 0.4 0.4 RG " + (function () { var s = ""; for (var i = 0; i <= 10; i++) s += "60 " + (700 - i * 40) + " m 535 " + (700 - i * 40) + " l S "; for (var j = 0; j <= 4; j++) s += (60 + j * 118.75) + " 700 m " + (60 + j * 118.75) + " 300 l S "; for (var k = 0; k < 10; k++) s += "BT /F1 12 Tf 70 " + (675 - k * 40) + " Td (Item " + (k + 1) + ") Tj ET BT /F1 12 Tf 200 " + (675 - k * 40) + " Td (" + (k * 37 % 100 + 10) + ") Tj ET "; return s; })() },
      { w: 841.89, h: 595.28, c: "0.9 0.5 0.1 rg 0 0 841.89 80 re f 0.2 0.2 0.2 rg BT /F1 22 Tf 60 530 Td (Page 3 - Landscape) Tj ET 0.8 0.2 0.2 rg 420 300 m 560 300 l 490 420 l f 0.02 0.52 0.78 rg 150 200 200 200 re f" }
    ];
    var objs = [], kids = [];
    objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    pages.forEach(function (p, i) {
      var pn = 4 + i * 2, cn = pn + 1; kids.push(pn + " 0 R");
      objs[pn] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + p.w + " " + p.h + "] /Resources << /Font << /F1 3 0 R >> >> /Contents " + cn + " 0 R >>";
      objs[cn] = "<< /Length " + p.c.length + " >>\nstream\n" + p.c + "\nendstream";
    });
    objs[2] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + pages.length + " >>";
    var out = "%PDF-1.4\n", off = [];
    for (var n = 1; n < objs.length; n++) { off[n] = out.length; out += n + " 0 obj\n" + objs[n] + "\nendobj\n"; }
    var x = out.length; out += "xref\n0 " + objs.length + "\n0000000000 65535 f \n";
    for (var m = 1; m < objs.length; m++) out += ("0000000000" + off[m]).slice(-10) + " 00000 n \n";
    out += "trailer\n<< /Size " + objs.length + " /Root 1 0 R >>\nstartxref\n" + x + "\n%%EOF\n";
    return out;
  }
  var api = { outDims: outDims, pageName: pageName, allowed: allowed, samplePdf: samplePdf, EXT: EXT };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PdfG = api;
})(this);
