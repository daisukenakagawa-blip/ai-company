/* お名前シール：中身（面付け）。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  // 大きさ（mm）と初めの枚数。kind：full＝組と名前、name＝名前だけ
  var SIZES = [
    { id: "xl", name: "特大", w: 90, h: 28, n: 2, use: "かばん・お昼寝ふとんの袋・鍵盤ハーモニカ", cls: true, mark: true },
    { id: "l", name: "大", w: 62, h: 18, n: 6, use: "おどうぐ箱・ノート・教科書", cls: true, mark: true },
    { id: "m", name: "中", w: 45, h: 13, n: 12, use: "コップ・お弁当箱・はさみ・のり", cls: false, mark: true },
    { id: "s", name: "小", w: 30, h: 8, n: 18, use: "歯ブラシ・スプーン・クレヨンの箱", cls: false, mark: true },
    { id: "p", name: "細長", w: 36, h: 5, n: 24, use: "えんぴつ・クレヨン・色えんぴつ", cls: false, mark: false },
    { id: "xs", name: "極小", w: 14, h: 5, n: 60, use: "算数セットの数え棒・カード・ブロック", cls: false, mark: false }
  ];
  var MARKS = ["なし", "星", "ハート", "花", "さかな", "くるま", "葉っぱ"];
  var PW = 210, PH = 296.4, M = 8, GAP = 0;

  // 1行に1人：名前、ひらがな、組（2列目・3列目は無くてもよい）。1行目が見出しなら飛ばす
  function parseKids(text) {
    var rows = C.parseTable(text);
    if (rows.length && /^(名前|氏名|なまえ|お名前)$/.test(rows[0][0].replace(/ /g, ""))) rows = rows.slice(1);
    return rows.filter(function (r) { return r[0] || r[1]; }).map(function (r) { return { name: r[0] || r[1], kana: r[1] || "", cls: r[2] || "" }; });
  }
  // 枚数の表 → 1枚ずつの札のならび（子ども → 大きい順）
  function items(kids, counts, limit) {
    var out = [];
    kids.forEach(function (k) {
      SIZES.forEach(function (z) {
        var n = Math.max(0, Math.min(500, counts[z.id] | 0)); if (limit) n = Math.min(n, limit);
        for (var i = 0; i < n; i++) out.push({ z: z, kid: k });
      });
    });
    return out;
  }
  // 段に並べる（同じ高さの札を左から。入らなければ次の段、次のページ）。子どもが替わったら次のページ
  function layout(list) {
    var pages = [], page = null, x = 0, y = 0, h = 0, kid = null, z = null;
    function np() { page = []; pages.push(page); x = M; y = M; h = 0; }
    list.forEach(function (it) {
      if (!page || it.kid !== kid) { np(); kid = it.kid; }
      if (h && (it.z !== z || x + it.z.w > PW - M + 0.01)) { y += h + GAP; x = M; h = 0; }
      if (y + it.z.h > PH - M) np();
      page.push({ x: x, y: y, w: it.z.w, h: it.z.h, z: it.z, kid: it.kid });
      x += it.z.w; h = it.z.h; z = it.z;
    });
    return pages;
  }
  // 最後のページの残りに、あと何枚入るか（大きさごと）
  function room(pages, z) {
    if (!pages.length) return 0;
    var p = pages[pages.length - 1], b = 0; p.forEach(function (q) { b = Math.max(b, q.y + q.h); });
    return Math.max(0, Math.floor((PH - M - b) / z.h)) * Math.floor((PW - 2 * M) / z.w);
  }
  // 札の文字。style：kana＝ひらがな、kanji＝漢字、both＝大きい札だけふりがなつき
  function text(it, style, given) {
    var k = it.kid, kana = k.kana || k.name;
    // 小さい札（高さ 8mm 以下）を下の名前だけに。姓と名の間の空白で分ける（空白が無ければそのまま）
    if (given && it.h <= 8) { var g = function (s) { var i = s.indexOf(" "); return i > 0 ? s.slice(i + 1) : s; }; return { main: g(style === "kanji" ? k.name : kana), sub: "" }; }
    if (style === "kanji") return { main: k.name, sub: "" };
    if (style === "both" && it.h >= 13 && k.kana && k.kana !== k.name) return { main: k.name, sub: k.kana };
    return { main: kana, sub: "" };
  }
  // 文字の大きさ（mm）。mw＝マークの幅
  function sizes(it, t, cls) {
    var pad = Math.max(0.6, it.h * 0.1), mw = it.z.mark && it.mark ? it.h * 0.72 : 0;
    var w = it.w - pad * 2 - (mw ? mw + pad : 0);
    var lines = it.h - pad * 2, top = (cls ? 0.24 : 0) + (t.sub ? 0.24 : 0);
    return { pad: pad, mark: mw, main: C.fit(t.main, w, lines * (1 - top) * (top ? 0.9 : 0.82), it.h * 0.62), sub: t.sub ? C.fit(t.sub, w, lines * 0.22) : 0, cls: cls ? C.fit(cls, w, lines * 0.22) : 0 };
  }
  var api = { SIZES: SIZES, MARKS: MARKS, M: M, parseKids: parseKids, items: items, layout: layout, room: room, text: text, sizes: sizes };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Onamae = api;
})(this);
