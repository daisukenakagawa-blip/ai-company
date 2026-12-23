/* ポチ袋の名入れ印刷：展開図の寸法と文字の配置の計算。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var T = (typeof module !== "undefined" && module.exports) ? require("./tate.js") : root.Tate;
  // 仕上がりの大きさ（mm）。std＝千円札を三つ折り（50×76）、wide＝お札を二つ折り（75×76）
  var SIZES = {
    std: { label: "標準（仕上がり 幅64×高さ100mm・お札を三つ折り）", W: 64, H: 100 },
    wide: { label: "大きめ（仕上がり 幅86×高さ100mm・お札を二つ折り）", W: 86, H: 100 }
  };
  var TAB = 10, TOP = 24, BOT = 16, PAGE_W = 210, PAGE_H = 297;
  var OMOTE = ["お年玉", "おとしだま", "御年玉", "お祝い", "御祝", "おこづかい", "お礼", "御礼", "寸志", "心付け", "ありがとう", "おめでとう"];
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  // 縦1列の文字の大きさ：幅 w・高さ h に収まる最大（max を上限）
  function fitCol(s, w, h, max) {
    var n = Array.from(s).length; if (!n) return 0;
    return Math.floor(Math.min(max, w, h / n) * 100) / 100;
  }
  function vt(s) { return T.vtext(clean(s).replace(/ /g, "　"), "kanji"); }
  // 金額：「5000」「5,000円」「五千円」→「金五千円」。読めなければそのまま
  function kingaku(s) {
    s = clean(s); if (!s) return "";
    var d = s.replace(/[,，円¥\\\s金也]/g, "");
    if (/^\d+$/.test(d)) return "金" + T.kanjiNum(+d) + "円";
    return /^金/.test(s) ? s : s;
  }
  // 1枚分の展開図（左上を原点、mm）
  function layout(e, o) {
    var S = SIZES[o.size] || SIZES.std, W = S.W, H = S.H, warn = [];
    var back = { x: TAB, y: TOP, w: W, h: H }, front = { x: TAB + W, y: TOP, w: W, h: H };
    var Wt = TAB + 2 * W, Ht = TOP + H + BOT;
    var om = vt(e.omote || ""), to = vt(e.to || ""), from = vt(e.from || ""), kin = vt(kingaku(e.kin || ""));
    var cols = [];
    // 表：中央に表書き（白い札の中）
    var lw = Math.round(W * 0.34 * 100) / 100, lh = Math.round(H * 0.6 * 100) / 100;
    var label = { x: front.x + (W - lw) / 2, y: front.y + H * 0.17, w: lw, h: lh };
    if (om) {
      var fs = fitCol(om, lw * 0.78, lh * 0.9, 17);
      if (fs < 5) warn.push("表書き「" + e.omote + "」が長いため、文字が小さくなりました（" + fs + "mm）。");
      cols.push({ k: "om", s: om, fs: fs, x: label.x + (lw - fs) / 2, y: label.y + (lh - fs * Array.from(om).length) / 2 });
    }
    // 表の右上：宛名（「〇〇ちゃんへ」）。札の右の余白に縦1列
    if (to) {
      var aw = (W - lw) / 2 - 3, ah = H * 0.5, fs2 = fitCol(to, aw * 0.8, ah, 7);
      if (fs2 < 3) warn.push("宛名「" + e.to + "」が長いため、文字が小さくなりました（" + fs2 + "mm）。");
      cols.push({ k: "to", s: to, fs: fs2, x: label.x + lw + (aw - fs2) / 2 + 1.5, y: front.y + H * 0.18 });
    }
    // 裏の左下：差出人（「〇〇より」）
    if (from) {
      var bw = W * 0.3, bh = H * 0.72, fs3 = fitCol(from, bw * 0.8, bh, 6.5);
      if (fs3 < 3) warn.push("差出人「" + e.from + "」が長いため、文字が小さくなりました（" + fs3 + "mm）。");
      cols.push({ k: "from", s: from, fs: fs3, x: back.x + W * 0.12, y: back.y + H * 0.88 - fs3 * Array.from(from).length });
    }
    // 裏の右上：金額
    if (kin) {
      var fs4 = fitCol(kin, W * 0.3 * 0.8, H * 0.5, 5.5);
      cols.push({ k: "kin", s: kin, fs: fs4, x: back.x + W * 0.88 - fs4, y: back.y + H * 0.1 });
    }
    return { W: Wt, H: Ht, size: S, back: back, front: front, label: label, cols: cols, warn: warn };
  }
  // 文字の箱（試験用）
  function boxes(L) { return L.cols.map(function (c) { return { k: c.k, x: c.x, y: c.y, w: c.fs, h: c.fs * Array.from(c.s).length }; }); }
  // A4 縦に何枚・どこに置くか
  function perPage(size) {
    var S = SIZES[size] || SIZES.std, w = TAB + 2 * S.W, h = TOP + S.H + BOT, n = Math.floor((PAGE_H - 12) / h);
    var gap = (PAGE_H - n * h) / (n + 1);
    var pos = []; for (var i = 0; i < n; i++) pos.push({ x: Math.round((PAGE_W - w) / 2 * 100) / 100, y: Math.round((gap + i * (h + gap)) * 100) / 100 });
    return pos;
  }
  // 一覧「宛名,差出人,金額,表書き」。見出しの行は飛ばす
  function parseList(text, parseTable) {
    var rows = parseTable(text);
    if (rows.length && /宛名|あてな|名前|差出/.test(rows[0].join(""))) rows = rows.slice(1);
    return rows.map(function (r) { return { to: r[0] || "", from: r[1] || "", kin: r[2] || "", omote: r[3] || "" }; });
  }
  var api = { SIZES: SIZES, OMOTE: OMOTE, layout: layout, boxes: boxes, perPage: perPage, parseList: parseList, kingaku: kingaku, PAGE_W: PAGE_W, PAGE_H: PAGE_H, TAB: TAB, TOP: TOP, BOT: BOT };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Pochi = api;
})(this);
