/* 画像の一括縮小・圧縮：大きさの計算・目標のファイルサイズの読み取り・ファイル名・ZIP（無圧縮）の作成。
   画像の読み込みと書き出し（canvas）は app.js。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  // 「200KB」「1.5MB」「500k」「2m」「300」（数だけは KB）→ バイト。読めなければ null。1KB＝1024バイト（Windows のエクスプローラーと同じ数え方）
  function parseSize(s) {
    s = nfkc(s).replace(/\s|,/g, "").toUpperCase().replace(/バイト$/, "B").replace(/キロ/, "K").replace(/メガ/, "M");
    var m = s.match(/^(\d+(?:\.\d+)?)(KB|K|MB|M|B)?(以下|未満)?$/);
    if (!m) return null;
    var v = parseFloat(m[1]), u = m[2] || "KB";
    var b = u === "B" ? v : u[0] === "K" ? v * 1024 : v * 1024 * 1024;
    b = Math.floor(b);
    return b >= 10 * 1024 ? b : null;   // 10KB 未満は写真として現実的でないので受けない
  }
  function fmtSize(b) {
    if (b < 1024) return b + " B";
    if (b < 1024 * 1024) return (Math.round(b / 1024 * 10) / 10) + " KB";
    return (Math.round(b / 1024 / 1024 * 100) / 100) + " MB";
  }
  // 縮小後の大きさ。o.mode：long（長い辺を N px 以下）・width（幅を N px 以下）・height・percent・none。拡大はしない
  function targetDims(w, h, o) {
    var n = +o.value || 0, s = 1;
    if (o.mode === "long" && n > 0) s = Math.min(1, n / Math.max(w, h));
    else if (o.mode === "width" && n > 0) s = Math.min(1, n / w);
    else if (o.mode === "height" && n > 0) s = Math.min(1, n / h);
    else if (o.mode === "percent" && n > 0) s = Math.min(1, n / 100);
    return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)), scale: s };
  }
  var EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  // 保存するファイル名。重なれば (2)(3)…。Windows で使えない文字は _ に
  function outName(name, type, suffix, used) {
    var base = String(name || "画像").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]/g, "_") || "画像";
    var n = base + (suffix || "") + "." + EXT[type], i = 2;
    while (used[n.toLowerCase()]) { n = base + (suffix || "") + " (" + i + ")." + EXT[type]; i++; }
    used[n.toLowerCase()] = true;
    return n;
  }
  // 目標のファイルサイズに収める品質の探し方：品質 hi〜lo を二分探索。encode(q) は Promise<Blob>
  // 戻り値 { blob, q, ok }。lo でも大きければ ok=false（呼び出し側で画像を小さくして再挑戦する）
  function searchQuality(encode, limit, lo, hi) {
    lo = lo == null ? 0.4 : lo; hi = hi == null ? 0.92 : hi;
    return encode(hi).then(function (b) {
      if (b.size <= limit) return { blob: b, q: hi, ok: true };
      return encode(lo).then(function (bl) {
        if (bl.size > limit) return { blob: bl, q: lo, ok: false };
        var best = { blob: bl, q: lo, ok: true }, a = lo, z = hi, k = 0;
        function step() {
          if (k++ >= 6 || z - a < 0.02) return Promise.resolve(best);
          var m = (a + z) / 2;
          return encode(m).then(function (bm) { if (bm.size <= limit) { best = { blob: bm, q: m, ok: true }; a = m; } else z = m; return step(); });
        }
        return step();
      });
    });
  }
  // CRC32（ZIP 用）
  var T = null;
  function crc32(u8) {
    if (!T) { T = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) x = T[(x ^ u8[i]) & 0xFF] ^ (x >>> 8);
    return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(s) { return typeof TextEncoder !== "undefined" ? new TextEncoder().encode(s) : Buffer.from(s, "utf8"); }
  // files：[{ name, data: Uint8Array }] → ZIP（無圧縮・ファイル名は UTF-8 の印つき）の Uint8Array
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
  var api = { parseSize: parseSize, fmtSize: fmtSize, targetDims: targetDims, outName: outName, searchQuality: searchQuality, crc32: crc32, zip: zip, EXT: EXT };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Shuku = api;
})(this);
