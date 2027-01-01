/* 画像に文字・日付・ロゴを一括で入れる：撮影日（Exif）の読み取り・日付の書き方・文字の差し込み・位置の計算・ファイル名・ZIP（無圧縮）。
   画像の読み込みと描画（canvas）は app.js。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  // JPEG の Exif から撮影日時（DateTimeOriginal、無ければ DateTime）を読む。u8：ファイルの先頭（64KB あれば足りる）。読めなければ null
  function exifDate(u8) {
    if (!u8 || u8.length < 4 || u8[0] !== 0xFF || u8[1] !== 0xD8) return null;
    var p = 2;
    while (p + 4 <= u8.length) {
      if (u8[p] !== 0xFF) return null;
      var m = u8[p + 1], len = (u8[p + 2] << 8) | u8[p + 3];
      if (m === 0xDA || m === 0xD9) return null;
      if (m === 0xE1 && u8[p + 4] === 0x45 && u8[p + 5] === 0x78 && u8[p + 6] === 0x69 && u8[p + 7] === 0x66) return tiffDate(u8, p + 10, Math.min(u8.length, p + 2 + len));
      p += 2 + len;
    }
    return null;
  }
  function tiffDate(u8, t, end) {
    if (t + 8 > end) return null;
    var le = u8[t] === 0x49;
    function u16(o) { o += t; if (o + 2 > end) return -1; return le ? u8[o] | (u8[o + 1] << 8) : (u8[o] << 8) | u8[o + 1]; }
    function u32(o) { o += t; if (o + 4 > end) return -1; return le ? (u8[o] | (u8[o + 1] << 8) | (u8[o + 2] << 16) | (u8[o + 3] << 24)) >>> 0 : ((u8[o] << 24) | (u8[o + 1] << 16) | (u8[o + 2] << 8) | u8[o + 3]) >>> 0; }
    function ascii(o, n) { var s = ""; for (var i = 0; i < n; i++) { var c = u8[t + o + i]; if (!c) break; s += String.fromCharCode(c); } return s; }
    function scan(ifd, want) {
      var n = u16(ifd), r = {}; if (n < 0 || n > 500) return r;
      for (var i = 0; i < n; i++) {
        var e = ifd + 2 + i * 12, tag = u16(e), cnt = u32(e + 4);
        if (want.indexOf(tag) < 0) continue;
        r[tag] = tag === 0x8769 ? u32(e + 8) : (cnt > 4 ? ascii(u32(e + 8), cnt) : ascii(e + 8, cnt));
      }
      return r;
    }
    var ifd0 = u32(4); if (ifd0 < 0) return null;
    var a = scan(ifd0, [0x0132, 0x8769]), s = null;
    if (a[0x8769] > 0) { var b = scan(a[0x8769], [0x9003, 0x9004]); s = b[0x9003] || b[0x9004] || null; }
    s = s || a[0x0132] || null;
    return parseExifStr(s);
  }
  function parseExifStr(s) {
    var m = /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2})/.exec(s || "");
    if (!m || m[1] === "0000") return null;
    return { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] };
  }
  // 見本・試験用：撮影日時だけを持つ Exif（APP1）を JPEG の先頭に足す。s は "2026:12:27 10:30:00"
  function withExif(u8, s) {
    var tiff = [0x49, 0x49, 0x2A, 0, 8, 0, 0, 0,
      1, 0, 0x69, 0x87, 4, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0, 0, 0, 0,
      1, 0, 0x03, 0x90, 2, 0, 20, 0, 0, 0, 44, 0, 0, 0, 0, 0, 0, 0];
    for (var i = 0; i < 19; i++) tiff.push(s.charCodeAt(i)); tiff.push(0);
    var seg = [0xFF, 0xE1, 0, 0, 0x45, 0x78, 0x69, 0x66, 0, 0].concat(tiff), L = seg.length - 2;
    seg[2] = L >> 8; seg[3] = L & 0xFF;
    var out = new Uint8Array(u8.length + seg.length);
    out.set(u8.subarray(0, 2), 0); out.set(seg, 2); out.set(u8.subarray(2), 2 + seg.length);
    return out;
  }
  function fromDate(dt) { return { y: dt.getFullYear(), mo: dt.getMonth() + 1, d: dt.getDate(), h: dt.getHours(), mi: dt.getMinutes() }; }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  // 和暦（令和・平成）
  function wareki(d) {
    var v = d.y * 10000 + d.mo * 100 + d.d;
    if (v >= 20190501) return "令和" + (d.y - 2018 === 1 ? "元" : d.y - 2018) + "年";
    if (v >= 19890108) return "平成" + (d.y - 1988 === 1 ? "元" : d.y - 1988) + "年";
    return d.y + "年";
  }
  // 日付の書き方
  var DATE_FMT = {
    slash: function (d) { return d.y + "/" + p2(d.mo) + "/" + p2(d.d); },
    dot: function (d) { return d.y + "." + p2(d.mo) + "." + p2(d.d); },
    kanji: function (d) { return d.y + "年" + d.mo + "月" + d.d + "日"; },
    wareki: function (d) { return wareki(d) + d.mo + "月" + d.d + "日"; },
    film: function (d) { return "'" + p2(d.y % 100) + " " + p2(d.mo) + " " + p2(d.d); },
    time: function (d) { return d.y + "/" + p2(d.mo) + "/" + p2(d.d) + " " + p2(d.h) + ":" + p2(d.mi); }
  };
  // 文字の差し込み：{撮影日}{ファイル名}{番号}{番号3}（3桁）
  function fill(tpl, v) {
    return String(tpl || "").replace(/\{(撮影日|日付|ファイル名|番号)(\d?)\}/g, function (all, k, dg) {
      if (k === "撮影日" || k === "日付") return v.date || "";
      if (k === "ファイル名") return v.name || "";
      var s = String(v.no); while (dg && s.length < +dg) s = "0" + s; return s;
    });
  }
  // 位置：pos は tl tc tr ml mc mr bl bc br。W×H の画像に w×h の箱を、余白 m で置く → 左上の座標
  function place(pos, W, H, w, h, m) {
    var x = pos[1] === "l" ? m : pos[1] === "r" ? W - m - w : (W - w) / 2;
    var y = pos[0] === "t" ? m : pos[0] === "b" ? H - m - h : (H - h) / 2;
    return { x: Math.round(x), y: Math.round(y) };
  }
  // 文字の大きさ（px）：短い辺の pct%。最小 8px
  function fontPx(W, H, pct) { return Math.max(8, Math.round(Math.min(W, H) * (+pct || 4) / 100)); }
  // 縮小後の大きさ：長い辺を N px 以下に（0 は変えない）。拡大しない
  function targetDims(w, h, longMax) {
    var s = longMax > 0 ? Math.min(1, longMax / Math.max(w, h)) : 1;
    return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)), scale: s };
  }
  var EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  function outName(name, type, suffix, used) {
    var base = String(name || "画像").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]/g, "_") || "画像";
    var n = base + (suffix || "") + "." + EXT[type], i = 2;
    while (used[n.toLowerCase()]) { n = base + (suffix || "") + " (" + i + ")." + EXT[type]; i++; }
    used[n.toLowerCase()] = true;
    return n;
  }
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
  var api = { nfkc: nfkc, exifDate: exifDate, parseExifStr: parseExifStr, withExif: withExif, fromDate: fromDate, DATE_FMT: DATE_FMT, fill: fill, place: place, fontPx: fontPx, targetDims: targetDims, outName: outName, crc32: crc32, zip: zip, EXT: EXT };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Moji = api;
})(this);
