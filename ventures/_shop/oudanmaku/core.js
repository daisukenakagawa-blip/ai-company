/* 横断幕・垂れ幕・1文字1枚：組版の計算。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var node = typeof require !== "undefined" && typeof module !== "undefined", C = node ? require("./common.js") : root.GC, T = node ? require("./tate.js") : root.Tate;
  var TW = 190, TH = 277;   // A4 1枚に印刷する範囲（mm）。まわりの余白を切り落として突き合わせる
  // 色：文字・地・縁取り
  var STYLES = { k: ["#111", "", ""], r: ["#c62828", "", ""], n: ["#1a237e", "", ""], g: ["#1b5e20", "", ""], wr: ["#fff", "#c62828", ""], wn: ["#fff", "#1a237e", ""], wk: ["#fff", "#111", ""], wg: ["#fff", "#1b5e20", ""], o: ["#fff", "", "#111"], or: ["#fff", "", "#c62828"] };
  // 入力：1行が1行（縦書きでは1列）。空の行は除き、4行まで
  function parse(text) {
    var all = String(text || "").replace(/\r\n?/g, "\n").split("\n").map(function (s) { return C.nfkc(s).replace(/\s+/g, " ").trim(); }).filter(Boolean);
    return { lines: all.slice(0, 4), cut: all.length > 4 };
  }
  // 字ごとの幅（全角＝1、半角＝0.58、空白は 0.5）
  function cw(c) { return c === " " ? 0.5 : C.em(c); }
  // 横断幕（横書き）と垂れ幕（縦書き）。W×H（mm）の中に、字を1つずつ置く。戻り値の glyphs：{c,x,y,f,w}（mm、左上）
  // sub＝2行目から小さく（6割）、spread＝1行目の字の間を広げて紙いっぱいに
  function layout(lines, W, H, vert, sub, spread) {
    var mg = Math.min(W, H) * 0.06, L = vert ? H - mg * 2 : W - mg * 2, D = vert ? W - mg * 2 : H - mg * 2, P = 1.16;
    var rows = lines.map(function (s, i) { var a = Array.from(vert ? T.vtext(s, "kanji").replace(/　/g, " ") : s); return { a: a, sc: i && sub ? 0.6 : 1, n: a.reduce(function (t, c) { return t + (vert ? (c === " " ? 0.5 : 1) : cw(c)); }, 0) }; });
    if (!rows.length) return { fs: 0, glyphs: [], mg: mg };
    var units = rows.reduce(function (t, r) { return t + r.sc * P; }, 0) - (P - 1) * rows[rows.length - 1].sc;
    var fs = D / units; rows.forEach(function (r) { if (r.n) fs = Math.min(fs, L / (r.n * r.sc * 1.02)); });
    var used = rows.reduce(function (t, r) { return t + r.sc * fs * P; }, 0) - (P - 1) * rows[rows.length - 1].sc * fs, d = mg + (D - used) / 2, out = [];
    rows.forEach(function (r, i) {
      var f = fs * r.sc, len = r.n * f * 1.02, gap = 0, k = r.a.filter(function (c) { return c !== " "; }).length;   // 空白の後には字の間を足さない（空白が二重に広がらないように）
      if (spread && i === 0 && k > 1) gap = Math.min((L - len) / (k - 1), f * 1.6);   // 字の間は字の 1.6 倍まで
      var a = mg + (L - len - gap * (k - 1)) / 2;   // 字の間は (空白でない字の数 − 1) か所
      r.a.forEach(function (c) {
        var w = (vert ? (c === " " ? 0.5 : 1) : cw(c)) * f * 1.02;
        if (c !== " ") out.push(vert ? { c: c, x: W - d - f, y: a, f: f, w: f } : { c: c, x: a, y: d, f: f, w: w });
        a += w + (c === " " ? 0 : gap);
      });
      d += f * P;
    });
    return { fs: fs, glyphs: out, mg: mg };
  }
  // 1文字1枚。空白は何も書かない紙（字の間をあける）
  function single(lines) {
    var a = []; lines.forEach(function (s) { Array.from(s).forEach(function (c) { a.push(c === " " ? "" : c); }); });
    while (a.length && !a[0]) a.shift(); while (a.length && !a[a.length - 1]) a.pop();
    return a;
  }
  function chunk(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }
  var api = { TW: TW, TH: TH, STYLES: STYLES, parse: parse, layout: layout, single: single, cw: cw, chunk: chunk };
  if (node && module.exports) module.exports = api; else root.Oudan = api;
})(this);
