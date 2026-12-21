/* ビンゴカードの印刷：カードの作成（ブラウザと Node の両方で動く。データは送信しない） */
(function (root) {
  "use strict";
  var C = (typeof module !== "undefined" && module.exports) ? require("./common.js") : root.GC;
  // 合言葉（文字列）から決まる乱数。同じ合言葉なら同じカードを作り直せる
  function hash(s) { var h = 1779033703 ^ s.length; for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; }; }
  function rng(seed) { var a = hash(String(seed))(); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // 言葉の一覧：改行・カンマ・タブ・読点で区切る。空と重複は除く
  function words(text) {
    var seen = {}, out = [], dup = [];
    String(text || "").split(/[\n\r,，、\t]+/).forEach(function (w) { w = C.clean(w); if (!w) return; var k = C.nfkc(w).toLowerCase(); if (seen[k]) { dup.push(w); return; } seen[k] = 1; out.push(w); });
    return { list: out, dup: dup };
  }
  // 数字：1〜max を size 本の列に分け、列ごとにその範囲から選ぶ（5×5・1〜75 は B=1〜15 … O=61〜75）
  function bands(size, max) { var o = []; for (var c = 0; c < size; c++) { var lo = Math.floor(c * max / size) + 1, hi = Math.floor((c + 1) * max / size); var b = []; for (var n = lo; n <= hi; n++) b.push(n); o.push(b); } return o; }
  // opt: {mode:"num"|"word", size, max, words:[...], free:bool, count, seed}
  function check(opt) {
    var cells = opt.size * opt.size, need = cells - (opt.free && opt.size % 2 ? 1 : 0);
    if (opt.mode === "word") { if (opt.words.length < need) return "言葉が " + opt.words.length + " 個です。" + opt.size + "×" + opt.size + (opt.free && opt.size % 2 ? "（真ん中は FREE）" : "") + " には " + need + " 個以上が必要です"; return ""; }
    var bs = bands(opt.size, opt.max), per = Math.ceil(need / opt.size);
    if (bs.some(function (b) { return b.length < opt.size; })) return "数字の範囲が狭すぎます。" + opt.size + "×" + opt.size + " には 1〜" + (opt.size * opt.size) + " 以上にしてください";
    return per ? "" : "";
  }
  function makeCard(opt, r) {
    var s = opt.size, mid = opt.free && s % 2 ? (s * s - 1) / 2 : -1, grid = new Array(s * s);
    if (opt.mode === "word") {
      var pick = shuffle(opt.words, r), k = 0;
      for (var i = 0; i < s * s; i++) grid[i] = i === mid ? null : pick[k++];
    } else {
      var bs = bands(s, opt.max);
      for (var c = 0; c < s; c++) { var col = shuffle(bs[c], r).slice(0, s).sort(function (a, b) { return a - b; }); col = shuffle(col, r); for (var row = 0; row < s; row++) grid[row * s + c] = row * s + c === mid ? null : col[row]; }
    }
    return grid;
  }
  function make(opt) {
    var r = rng(opt.seed || "bingo"), seen = {}, cards = [], tries = 0;
    while (cards.length < opt.count && tries < opt.count * 60) {
      tries++; var g = makeCard(opt, r), key = g.join("|");
      if (seen[key]) continue; seen[key] = 1; cards.push(g);
    }
    return cards;
  }
  // 読み上げる順番（くじの代わり）
  function callOrder(opt) {
    var all = opt.mode === "word" ? opt.words.slice() : (function () { var a = []; for (var n = 1; n <= opt.max; n++) a.push(n); return a; })();
    return shuffle(all, rng((opt.seed || "bingo") + "#call"));
  }
  function letters(size) { return size === 5 ? ["B", "I", "N", "G", "O"] : null; }
  function chunk(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o.length ? o : [[]]; }
  var api = { rng: rng, shuffle: shuffle, words: words, bands: bands, check: check, make: make, makeCard: makeCard, callOrder: callOrder, letters: letters, chunk: chunk };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Bingo = api;
})(this);
