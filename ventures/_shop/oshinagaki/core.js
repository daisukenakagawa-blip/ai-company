/* お品書き・メニューの短冊：読み取りと値段の書き方。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var node = typeof require !== "undefined" && typeof module !== "undefined", C = node ? require("./common.js") : root.GC, T = node ? require("./tate.js") : root.Tate;
  // 1行＝品名,値段,ひとこと。【焼き物】や「# 飲み物」の行は見出し。値段は「580」「580円」「¥580」「時価」など
  function parse(text) {
    var items = [], bad = [], sec = "";
    C.parseTable(String(text || "").replace(/，/g, ",")).forEach(function (r, i) {
      var name = r[0] || "", m = name.match(/^(?:【(.+)】|［(.+)］|\[(.+)\]|#+\s*(.+))$/);
      if (m && !r[1]) { sec = (m[1] || m[2] || m[3] || m[4]).trim(); items.push({ head: sec }); return; }
      if (i === 0 && /^(品名|品目|料理|メニュー|商品名?)$/.test(name) && /^(値段|価格|金額|税込|税抜)/.test(r[1] || "")) return;
      if (!name) { if (r[1]) bad.push("品名の無い行（値段 " + r[1] + "）を飛ばしました"); return; }
      var raw = r[1] || "", v = C.num(raw.replace(/^[¥￥]/, "").replace(/(円|えん)$/, "")), text2 = "";
      if (v == null && raw) { if (/\d/.test(raw)) { text2 = raw; bad.push(name + "：値段「" + raw + "」を数として読めないため、書いたとおりに出します"); } else text2 = raw; }
      if (v != null && (v < 0 || v > 9999999)) { bad.push(name + "：値段「" + raw + "」は大きすぎるため、書いたとおりに出します"); text2 = raw; v = null; }
      items.push({ name: name, v: v, raw: text2, note: r[2] || "", sec: sec });
    });
    return { items: items, bad: bad, count: items.filter(function (x) { return !x.head; }).length };
  }
  // 税抜から税込へ（rate＝0 なら入力のまま）。端数：floor・round・ceil
  function tax(v, rate, mode) { if (v == null || !rate) return v; var x = v * (100 + rate) / 100; x = Math.round(x * 1000) / 1000; return mode === "ceil" ? Math.ceil(x) : mode === "round" ? Math.round(x) : Math.floor(x); }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  // 値段の書き方。vert＝縦書き。style：kanji＝五百八十円、num＝５８０円（縦は1字ずつ）、yen＝¥580
  function price(it, vert, style) {
    if (it.v == null) return it.raw ? (vert ? T.vtext(it.raw, "zen") : it.raw) : "";
    var n = it.v;
    if (vert) return style === "kanji" ? T.kanjiNum(n) + "円" : T.vtext(String(n), "zen") + "円";
    return style === "yen" ? "¥" + comma(n) : comma(n) + "円";
  }
  function chunk(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }
  // 縦書きの品名を、1列 n 字までで列に分ける（長い品名は2列に）
  // 空白があれば、まん中に近い空白で分ける（「焼き鳥　盛り合わせ」→「焼き鳥」「盛り合わせ」）
  function cols(s, n) {
    var a = Array.from(s); if (a.length <= n) return [s]; var h = Math.ceil(a.length / 2), best = -1;
    a.forEach(function (c, i) { if (/[　 ]/.test(c) && i > 0 && i < a.length - 1 && (best < 0 || Math.abs(i - a.length / 2) < Math.abs(best - a.length / 2))) best = i; });
    if (best > 0 && Math.max(best, a.length - best - 1) <= Math.max(n, h + 2)) return [a.slice(0, best).join(""), a.slice(best + 1).join("")];
    return [a.slice(0, h).join(""), a.slice(h).join("")];
  }
  var api = { parse: parse, tax: tax, price: price, comma: comma, chunk: chunk, cols: cols };
  if (node && module.exports) module.exports = api; else root.Shina = api;
})(this);
