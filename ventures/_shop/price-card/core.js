/* プライスカード：中身（列の判定・税込の計算）。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var SIZE = { "91x55": { w: 91, h: 55, c: 2, r: 5 }, "62x40": { w: 62, h: 40, c: 3, r: 7 }, "45x28": { w: 45, h: 28, c: 4, r: 10 }, "97x140": { w: 97, h: 140, c: 2, r: 2 }, "194x140": { w: 194, h: 140, c: 1, r: 2 } };
  var COLS = [
    ["name", /^(商品名|品名|名前|名称|メニュー|商品)$/], ["ex", /^(税抜|税抜き|税抜価格|税抜き価格|本体|本体価格|単価|価格\(税抜\))$/], ["inc", /^(税込|税込み|税込価格|税込み価格|価格\(税込\)|売価)$/], ["price", /^(価格|値段|金額|新価格|販売価格)$/],
    ["rate", /^(税率|消費税|消費税率)$/], ["unit", /^(単位|規格|内容量|量)$/], ["note", /^(説明|備考|産地|コメント|紹介)$/], ["old", /^(通常価格|元の価格|旧価格|通常)$/], ["count", /^(枚数|部数)$/], ["tag", /^(区分|印|マーク|札)$/]
  ];
  function head(h) { h = C.nfkc(h).replace(/\s/g, "").replace(/\(円\)$/, ""); for (var i = 0; i < COLS.length; i++) if (COLS[i][1].test(h)) return COLS[i][0]; return ""; }
  function rateOf(s, def) { var t = C.nfkc(s).replace(/[%\s]/g, ""); if (!t) return def; if (/軽/.test(t)) return 8; var n = parseFloat(t); if (n > 0 && n < 1) n = Math.round(n * 100); return n === 8 || n === 10 || n === 0 ? n : null; }
  // 税抜 → 税込（端数：floor／round／ceil）。小数の誤差を避けるため整数で計算する
  function tax(ex, rate, mode) { var v = Math.round(ex * 100) * (100 + rate) / 10000, r = Math.round(v * 1e6) / 1e6; return mode === "ceil" ? Math.ceil(r) : mode === "round" ? Math.round(r) : Math.floor(r); }
  // o：rate（既定の税率）、base（「価格」の列を ex＝税抜／inc＝税込 のどちらと読むか）、round
  function parse(text, o) {
    var rows = C.parseTable(text), msgs = [], out = [], seen = {};
    if (!rows.length) return { items: [], msgs: [] };
    var map = {}; rows[0].forEach(function (h, i) { var k = head(h); if (k && map[k] == null) map[k] = i; });
    if (map.name != null && (map.ex != null || map.inc != null || map.price != null)) rows = rows.slice(1);
    else { map = { name: 0, price: 1, unit: 2, note: 3 }; msgs.push("見出しが無いため、商品名・価格・単位・説明 の順で読みました。"); }
    rows.forEach(function (r) {
      var g = function (k) { return map[k] == null ? "" : r[map[k]] || ""; }, nm = C.nfkc(g("name")).trim();
      if (!nm) { msgs.push("商品名が無い行を飛ばしました：「" + r.join(",") + "」"); return; }
      var rate = rateOf(g("rate"), o.rate); if (rate == null) { msgs.push(nm + "：税率「" + g("rate") + "」が読めないため、" + o.rate + "% にしました"); rate = o.rate; }
      var inc = C.num(g("inc")), ex = C.num(g("ex")), p = C.num(g("price"));
      if (p != null && inc == null && ex == null) { if (o.base === "inc") inc = p; else ex = p; }
      if (inc == null && ex == null || (inc != null && inc < 0) || (ex != null && ex < 0)) { msgs.push(nm + "：価格が読めないため飛ばしました"); return; }
      var calc = ex != null ? tax(ex, rate, o.round) : null;
      if (inc == null) inc = calc; else if (calc != null && calc !== inc) msgs.push(nm + "：表の税込 " + inc + " 円と、税抜からの計算 " + calc + " 円が違います（表の税込を使いました）");
      var old = C.num(g("old")); if (g("old") && old == null) msgs.push(nm + "：通常価格「" + g("old") + "」が読めません");
      if (old != null && old <= inc) { msgs.push(nm + "：通常価格が売価以下のため、通常価格は印刷しません"); old = null; }
      if (seen[nm] != null && seen[nm] !== inc) msgs.push(nm + "：同じ商品名で違う価格の行があります"); seen[nm] = inc;
      var n = C.num(g("count")); n = n == null ? 1 : Math.max(0, Math.min(200, Math.floor(n)));
      var it = { name: nm, inc: inc, ex: ex, rate: rate, unit: g("unit"), note: g("note"), old: old, tag: g("tag") };
      for (var i = 0; i < n; i++) out.push(it);
    });
    return { items: out, msgs: msgs };
  }
  function yen(n) { var s = String(n).split("."); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return s.join("."); }
  var api = { SIZE: SIZE, head: head, tax: tax, parse: parse, yen: yen, rateOf: rateOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PriceCard = api;
})(this);
