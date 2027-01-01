/* 自動コピー（元は ventures/_shop/pdf-ketsugo/core.js。pdf-bangou の range.js の写し）。ページの指定の読み取り・ファイル名・ZIP */
/* PDF の結合・分割：ページの指定の読み取り・分け方の計算・ファイル名・ZIP（無圧縮）の作成。
   PDF の読み込みと書き出し（pdf-lib）は app.js。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  // 「1-3, 5, 8-」「-4」「10-1」（逆順）「最後」「奇数」「偶数」「全部」→ 0 から数えたページの並び。n はページ数
  // 戻り値 { pages:[…], errors:[…] }。範囲の外のページは errors に書いて飛ばす
  function parseRange(text, n) {
    var s = nfkc(text).replace(/ページ目?|頁|枚目|p\.?|P\.?/g, "").replace(/[〜～~―ー−–—]/g, "-").replace(/[、，;；\/]/g, ",").replace(/\s+/g, "");
    s = s.replace(/最後|末尾|おわり|終わり|last|end/gi, String(n));
    var pages = [], errors = [];
    if (s === "" || /^(全部|全て|すべて|全ページ|all)$/i.test(s)) { for (var i = 0; i < n; i++) pages.push(i); return { pages: pages, errors: errors }; }
    s.split(",").forEach(function (t) {
      if (!t) return;
      if (/^(奇数|odd)$/i.test(t)) { for (var a = 0; a < n; a += 2) pages.push(a); return; }
      if (/^(偶数|even)$/i.test(t)) { for (var b = 1; b < n; b += 2) pages.push(b); return; }
      var m = t.match(/^(\d*)-(\d*)$/), x, y;
      if (m) { x = m[1] === "" ? 1 : +m[1]; y = m[2] === "" ? n : +m[2]; }
      else if (/^\d+$/.test(t)) { x = y = +t; }
      else { errors.push("「" + t + "」は読めませんでした（例：1-3, 5, 8-）"); return; }
      if (x < 1 || y < 1) { errors.push("「" + t + "」：ページは1から数えます"); return; }
      var lo = Math.min(x, y), hi = Math.max(x, y);
      if (lo > n) { errors.push("「" + t + "」：このファイルは " + n + " ページまでです"); return; }
      if (hi > n) { errors.push("「" + t + "」：" + n + " ページまでで止めました"); }
      hi = Math.min(hi, n);
      if (x <= y) for (var k = lo; k <= hi; k++) pages.push(k - 1);
      else for (var j = hi; j >= lo; j--) pages.push(j - 1);
    });
    return { pages: pages, errors: errors };
  }
  // 「使う」ページの並びから、「除く」ページを取り除いた並び（順は元のまま）
  function exclude(n, drop) {
    var d = {}; drop.forEach(function (p) { d[p] = true; });
    var out = []; for (var i = 0; i < n; i++) if (!d[i]) out.push(i);
    return out;
  }
  // 分け方。total はつないだ後のページ数。mode：one（1つに）／each（1ページずつ）／every（N ページずつ）／ranges（「1-3 / 4-6 / 7-」）
  // 戻り値 { groups:[[0,1,2],…], errors:[…] }
  function splitPlan(total, mode, value) {
    var g = [], errors = [], i;
    if (mode === "each") { for (i = 0; i < total; i++) g.push([i]); }
    else if (mode === "every") {
      var k = Math.floor(+nfkc(value) || 0);
      if (k < 1) { errors.push("何ページずつに分けるかを 1 以上の数で書いてください"); k = total || 1; }
      for (i = 0; i < total; i += k) { var a = []; for (var j = i; j < Math.min(total, i + k); j++) a.push(j); g.push(a); }
    } else if (mode === "ranges") {
      var parts = nfkc(value).split(/[\n\/｜|]+|[;；]/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (!parts.length) errors.push("分けるページを「1-3 / 4-6 / 7-」のように書いてください");
      parts.forEach(function (p) { var r = parseRange(p, total); errors = errors.concat(r.errors); if (r.pages.length) g.push(r.pages); });
    } else { var all = []; for (i = 0; i < total; i++) all.push(i); if (total) g.push(all); }
    return { groups: g, errors: errors };
  }
  // 回転：元の角度＋足す角度を 0・90・180・270 に
  function rot(base, add) { var r = ((Math.round((+base || 0) / 90) * 90 + (+add || 0)) % 360 + 360) % 360; return r; }
  function fmtSize(b) { return b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + " KB" : (b / 1048576).toFixed(b < 10485760 ? 2 : 1) + " MB"; }
  // 保存するファイル名。重なれば (2)(3)…。Windows で使えない文字は _ に
  function outName(base, used) {
    base = nfkc(base || "").replace(/\.pdf$/i, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim() || "PDF";
    var n = base + ".pdf", i = 2;
    while (used[n.toLowerCase()]) { n = base + " (" + i + ").pdf"; i++; }
    used[n.toLowerCase()] = true;
    return n;
  }
  // 分けたファイルの名前：「元の名前_1-3」のように、つないだ後のページ番号を付ける
  function groupLabel(g) {
    if (g.length === 1) return String(g[0] + 1);
    var asc = true; for (var i = 1; i < g.length; i++) if (g[i] !== g[i - 1] + 1) asc = false;
    return asc ? (g[0] + 1) + "-" + (g[g.length - 1] + 1) : (g[0] + 1) + "ほか" + g.length + "ページ";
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
  var api = { parseRange: parseRange, exclude: exclude, splitPlan: splitPlan, rot: rot, fmtSize: fmtSize, outName: outName, groupLabel: groupLabel, crc32: crc32, zip: zip };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PdfK = api;
})(this);
