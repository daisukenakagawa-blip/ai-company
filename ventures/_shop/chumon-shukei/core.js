/* クラスT・ユニフォームの注文の集計：読み取り・サイズの並べ方・点検・金額。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var HEAD = { name: /^(氏名|名前|なまえ|お名前|選手名|生徒名)$/, team: /^(組|クラス|チーム|学年|部|班|所属|学級)$/, item: /^(品目|品名|商品|アイテム|種類|注文品)$/, size: /^(サイズ|寸法|size)$/i, qty: /^(数|数量|枚数|個数|着数)$/, no: /^(背番号|番号|No\.?)$/i, mark: /^(ネーム|名入れ|ネーム入れ|背ネーム|プリント名|文字)$/, memo: /^(備考|メモ|注意)$/ };
  // サイズの順（子ども → 大人 → 大きいサイズ → フリー）。表に無いサイズは後ろに、名前の順で
  var ORDER = ["80", "90", "100", "110", "120", "130", "140", "150", "160", "170", "SSS", "SS", "XS", "S", "M", "L", "LL", "XL", "2L", "3L", "XXL", "2XL", "4L", "XXXL", "3XL", "5L", "4XL", "6L", "5XL", "F"];
  function normSize(s) {
    s = C.clean(s).toUpperCase().replace(/\s/g, "").replace(/(CM|センチ|号)$/, "");
    if (/^(FREE|フリー|FREESIZE|ﾌﾘｰ|ONESIZE)$/.test(s)) return "F";
    if (/^O$/.test(s)) return "XL";   // 日本の O サイズは XL 相当として並べる（表記は O のまま残す）
    return s;
  }
  function sizeRank(s) { var i = ORDER.indexOf(normSize(s)); return i < 0 ? 1000 : i; }
  function sortSizes(a) { return a.slice().sort(function (x, y) { var p = sizeRank(x), q = sizeRank(y); return p !== q ? p - q : (x < y ? -1 : x > y ? 1 : 0); }); }
  function parse(text) {
    var rows = C.parseTable(String(text || "").replace(/，/g, ",")), out = [], bad = [], col = null;
    if (rows.length) { var h = rows[0].map(C.clean), m = {}; h.forEach(function (x, i) { Object.keys(HEAD).forEach(function (k) { if (m[k] == null && HEAD[k].test(x)) m[k] = i; }); }); if (m.name != null && m.size != null) { col = m; rows = rows.slice(1); } }
    var c = col || { name: 0, team: 1, item: 2, size: 3, qty: 4, no: 5, mark: 6, memo: 7 };
    rows.forEach(function (r, i) {
      function g(k) { return c[k] != null ? C.clean(r[c[k]] || "") : ""; }
      var name = g("name"), size = g("size"), q = g("qty").replace(/[枚着個点]/g, ""), qty = q === "" ? 1 : C.num(q);
      if (!name && !size) return;
      if (!name) { bad.push((i + 1) + "行目：氏名がありません（飛ばしました）"); return; }
      if (qty === null || !(qty >= 0) || qty % 1 || qty > 999) { bad.push(name + "：数「" + g("qty") + "」を読めないため、1 にしました"); qty = 1; }
      if (qty === 0) return;
      out.push({ name: name, team: g("team"), item: g("item") || "注文品", size: size ? C.clean(size).toUpperCase().replace(/\s/g, "") : "", qty: qty, no: g("no"), mark: g("mark"), memo: g("memo"), line: i + 1 });
    });
    return { list: out, bad: bad };
  }
  // 値段表：1行＝品目,値段 または 品目,サイズ,値段（サイズで値段が違うとき）
  function prices(text) {
    var p = {}, bad = [];
    C.parseTable(String(text || "").replace(/，/g, ",")).forEach(function (r) {
      var v = C.num(r[r.length - 1]); if (r.length < 2 || v == null) { if (r.join("")) bad.push("値段表「" + r.join(",") + "」を読めません"); return; }
      var it = C.clean(r[0]); if (r.length >= 3 && r[1]) p[it + "\u0000" + normSize(r[1])] = v; else p[it] = v;
    });
    return { get: function (it, sz) { var k = it + "\u0000" + normSize(sz); return p[k] != null ? p[k] : p[it] != null ? p[it] : null; }, n: Object.keys(p).length, bad: bad };
  }
  // 品目ごとのサイズ別の数
  function tally(list) {
    var items = [], at = {};
    list.forEach(function (o) { if (at[o.item] == null) { at[o.item] = items.length; items.push({ item: o.item, by: {}, total: 0 }); } var t = items[at[o.item]], s = o.size || "（なし）"; t.by[s] = (t.by[s] || 0) + o.qty; t.total += o.qty; });
    var sizes = {}; items.forEach(function (t) { Object.keys(t.by).forEach(function (s) { sizes[s] = 1; }); });
    return { items: items, sizes: sortSizes(Object.keys(sizes)) };
  }
  function check(list, pr) {
    var w = [], seen = {}, unk = {}, noPrice = {};
    list.forEach(function (o) {
      var who = (o.team ? o.team + " " : "") + o.name;
      if (!o.size) w.push(who + "（" + o.item + "）：サイズがありません");
      else if (sizeRank(o.size) >= 1000) unk[o.size] = 1;
      if (o.no) { var k = o.team + "\u0000" + o.item + "\u0000" + C.nfkc(o.no).replace(/^0+(?=\d)/, ""); if (seen[k]) w.push(who + "：背番号 " + o.no + " が " + seen[k] + " と同じです（" + (o.team ? o.team + "・" : "") + o.item + "）"); else seen[k] = o.name; }
      if (o.mark && C.em(o.mark) > 12) w.push(who + "：ネーム「" + o.mark + "」が長めです。業者の文字数の上限を確かめてください");
      if (pr && pr.n && pr.get(o.item, o.size) == null) noPrice[o.item] = 1;
    });
    Object.keys(unk).length && w.push("順番の分からないサイズ（" + Object.keys(unk).join("・") + "）は、表の右の方に並べました。書き方の違い（例：XL と LL）がないか確かめてください");
    Object.keys(noPrice).length && w.push("値段表に無い品目（" + Object.keys(noPrice).join("・") + "）は、金額を空けました");
    return w;
  }
  // 1人ごとの内容と金額（同じ氏名・所属はまとめる）
  function people(list, pr) {
    var ps = [], at = {};
    list.forEach(function (o) {
      var k = o.team + "\u0000" + o.name; if (at[k] == null) { at[k] = ps.length; ps.push({ name: o.name, team: o.team, lines: [], amount: 0, unknown: false }); }
      var p = ps[at[k]], v = pr ? pr.get(o.item, o.size) : null; p.lines.push(o.item + (o.size ? " " + o.size : "") + (o.qty > 1 ? "×" + o.qty : "") + (o.no ? " #" + o.no : ""));
      if (v == null) p.unknown = true; else p.amount += v * o.qty;
    });
    return ps;
  }
  function chunk(a, n) { var r = []; for (var i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r; }
  function yen(n) { return Math.round(n).toLocaleString("ja-JP") + "円"; }
  var api = { parse: parse, prices: prices, tally: tally, check: check, people: people, sortSizes: sortSizes, normSize: normSize, chunk: chunk, yen: yen };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Chumon = api;
})(this);
