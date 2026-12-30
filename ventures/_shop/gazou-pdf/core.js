/* 画像を PDF にまとめる：ページの大きさ・画像の置き方・縮める大きさ・並べ替え・ファイル名・ZIP（無圧縮）の計算。
   画像の読み込みと PDF の書き出し（canvas・pdf-lib）は app.js。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  var PT = 72 / 25.4;   // 1mm＝何pt
  // 用紙（縦置きの幅・高さ、mm）
  var PAPER = { a4: [210, 297], b5: [182, 257], a5: [148, 210], a3: [297, 420], letter: [215.9, 279.4], hagaki: [100, 148] };
  var QUALITY = { high: { max: 3200, q: 0.92 }, std: { max: 2200, q: 0.85 }, small: { max: 1500, q: 0.72 } };
  // 回したあとの画像の幅・高さ
  function rotated(w, h, rot) { return (rot % 180) ? [h, w] : [w, h]; }
  // 1ページの組み方。iw・ih：画像の画素数（回す前）、rot：0/90/180/270。
  // o.size：a4・b5・a5・a3・letter・hagaki・fit（画像の縦横比のまま、長い辺を A4 の長い辺 297mm に）
  // o.orient：auto（画像が横長なら横置き）・portrait・landscape。o.margin：余白（mm）
  // o.fill：contain（全体を収める）・cover（余白なく埋め、はみ出しは切る）
  // 戻り値（pt）：{ pw, ph, x, y, w, h }。x・y は PDF の座標（左下が原点）。cover のとき w・h はページより大きいことがある
  function place(iw, ih, rot, o) {
    o = o || {};
    var d = rotated(iw, ih, rot || 0), w = d[0], h = d[1], land = w > h, m = Math.max(0, +o.margin || 0), pw, ph;
    if (o.size === "fit") {
      if (land) { pw = 297; ph = 297 * h / w; } else { ph = 297; pw = 297 * w / h; }
      pw += 2 * m; ph += 2 * m;
    } else {
      var p = PAPER[o.size] || PAPER.a4, ls = o.orient === "landscape" || (o.orient !== "portrait" && land);
      pw = ls ? p[1] : p[0]; ph = ls ? p[0] : p[1];
    }
    var bw = Math.max(1, pw - 2 * m), bh = Math.max(1, ph - 2 * m);
    var sc = o.fill === "cover" ? Math.max(bw / w, bh / h) : Math.min(bw / w, bh / h);
    var dw = w * sc, dh = h * sc, x = (pw - dw) / 2, y = (ph - dh) / 2;
    return { pw: pw * PT, ph: ph * PT, x: x * PT, y: y * PT, w: dw * PT, h: dh * PT };
  }
  // PDF に入れる画像の画素数（長い辺を q.max まで縮める。大きくはしない）
  function target(iw, ih, quality) {
    var q = QUALITY[quality] || QUALITY.std, s = Math.min(1, q.max / Math.max(iw, ih, 1));
    return { w: Math.max(1, Math.round(iw * s)), h: Math.max(1, Math.round(ih * s)), q: q.q };
  }
  // 名前の順（「IMG_2.jpg」が「IMG_10.jpg」より前）
  function natCmp(a, b) {
    var x = nfkc(a).toLowerCase().match(/\d+|\D+/g) || [], y = nfkc(b).toLowerCase().match(/\d+|\D+/g) || [];
    for (var i = 0; i < Math.min(x.length, y.length); i++) {
      var p = x[i], q = y[i];
      if (/^\d/.test(p) && /^\d/.test(q)) { var d = (+p) - (+q); if (d) return d; if (p.length !== q.length) return p.length - q.length; }
      else if (p !== q) return p < q ? -1 : 1;
    }
    return x.length - y.length;
  }
  function rot(base, add) { return ((Math.round((+base || 0) / 90) * 90 + (+add || 0)) % 360 + 360) % 360; }
  function fmtSize(b) { return b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + " KB" : (b / 1048576).toFixed(b < 10485760 ? 2 : 1) + " MB"; }
  function outName(base, used) {
    base = nfkc(base || "").replace(/\.(pdf|jpe?g|png|gif|webp|bmp|heic|heif|avif)$/i, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim() || "画像";
    var n = base + ".pdf", i = 2;
    while (used[n.toLowerCase()]) { n = base + " (" + i + ").pdf"; i++; }
    used[n.toLowerCase()] = true;
    return n;
  }
  // 画像のファイルか（種類が空のときは拡張子で）
  function isImage(type, name) { return /^image\//i.test(type || "") || /\.(jpe?g|png|gif|webp|bmp|heic|heif|avif)$/i.test(name || ""); }
  var T = null;
  function crc32(u8) {
    if (!T) { T = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) x = T[(x ^ u8[i]) & 0xFF] ^ (x >>> 8);
    return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(s) { return typeof TextEncoder !== "undefined" ? new TextEncoder().encode(s) : Buffer.from(s, "utf8"); }
  function zip(files, date) {
    date = date || new Date();
    var dt = ((date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)) & 0xFFFF;
    var dd = (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xFFFF;
    var parts = [], central = [], off = 0;
    function le(n, b) { var a = []; for (var i = 0; i < b; i++) a.push((n >>> (8 * i)) & 0xFF); return a; }
    files.forEach(function (f) {
      var nm = utf8(f.name), c = crc32(f.data), sz = f.data.length;
      var h = [].concat(le(0x04034b50, 4), le(20, 2), le(0x0800, 2), le(0, 2), le(dt, 2), le(dd, 2), le(c, 4), le(sz, 4), le(sz, 4), le(nm.length, 2), le(0, 2));
      parts.push(new Uint8Array(h), nm, f.data);
      central.push(new Uint8Array([].concat(le(0x02014b50, 4), le(20, 2), le(20, 2), le(0x0800, 2), le(0, 2), le(dt, 2), le(dd, 2), le(c, 4), le(sz, 4), le(sz, 4), le(nm.length, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(off, 4))), nm);
      off += h.length + nm.length + sz;
    });
    var cs = central.reduce(function (a, p) { return a + p.length; }, 0);
    var end = new Uint8Array([].concat(le(0x06054b50, 4), le(0, 2), le(0, 2), le(files.length, 2), le(files.length, 2), le(cs, 4), le(off, 4), le(0, 2)));
    var all = parts.concat(central, [end]), len = all.reduce(function (a, p) { return a + p.length; }, 0), out = new Uint8Array(len), p = 0;
    all.forEach(function (x) { out.set(x, p); p += x.length; });
    return out;
  }
  var api = { PT: PT, PAPER: PAPER, QUALITY: QUALITY, rotated: rotated, place: place, target: target, natCmp: natCmp, rot: rot, fmtSize: fmtSize, outName: outName, isImage: isImage, crc32: crc32, zip: zip };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ImgPdf = api;
})(this);
