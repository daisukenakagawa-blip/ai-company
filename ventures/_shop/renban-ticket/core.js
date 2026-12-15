/* 連番つき抽選券・食券：中身（番号の割り付け）。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var GRID = { "10": { c: 2, r: 5 }, "8": { c: 2, r: 4 }, "5": { c: 1, r: 5 }, "16": { c: 2, r: 8 }, "21": { c: 3, r: 7 } };
  function pad(n, d) { n = String(n); while (n.length < d) n = "0" + n; return n; }
  // 券の種類：「名前,枚数,金額（右上の文字）,番号の頭」1行に1種類。頭の指定が無く2種類以上なら A・B・C… を付ける
  function parseKinds(text) {
    var rows = C.parseTable(text), bad = [];
    if (rows.length && /^(種類|券|券の名前|名前|品名)$/.test(rows[0][0])) rows = rows.slice(1);
    var ks = [];
    rows.forEach(function (r, i) {
      var n = C.num(String(r[1] || "").replace(/枚$/, ""));
      if (!r[0] || !n || n < 1 || n !== Math.floor(n)) { bad.push(r.join(",")); return; }
      ks.push({ name: r[0], count: Math.min(n, 5000), price: r[2] || "", prefix: r[3] || "" });
    });
    if (ks.length > 1) ks.forEach(function (k, i) { if (!k.prefix) k.prefix = String.fromCharCode(65 + i % 26) + "-"; });
    return { kinds: ks, bad: bad };
  }
  function label(k, i, o) { return k.prefix + pad(o.start + i, o.digits); }
  // 1種類分のページ。order：stack＝切って重ねると番号順（同じ位置に続き番号）、row＝ページの中で番号順
  // 戻り値：ページごとに、位置ごとの番号（0 から。空きは -1）
  function pages(count, per, order) {
    var P = Math.ceil(count / per), out = [];
    for (var p = 0; p < P; p++) { var a = []; for (var j = 0; j < per; j++) { var i = order === "stack" ? j * P + p : p * per + j; a.push(i < count ? i : -1); } out.push(a); }
    return out;
  }
  function digits(kinds, start) { var m = 0; kinds.forEach(function (k) { m = Math.max(m, start + k.count - 1); }); return Math.max(3, String(m).length); }
  // 売る担当・配る担当への番号の割り当て：「担当,枚数」または「担当,種類,枚数」
  function assign(text, kinds, o) {
    var rows = C.parseTable(text), used = {}, out = [], msgs = [];
    if (rows.length && /^(担当|名前|氏名|係)$/.test(rows[0][0])) rows = rows.slice(1);
    rows.forEach(function (r) {
      var three = r.length >= 3 && r[2] !== "", kn = three ? r[1] : "", n = C.num(String((three ? r[2] : r[1]) || "").replace(/枚$/, ""));
      var k = kn ? kinds.filter(function (x) { return x.name === kn; })[0] : kinds[0];
      if (!k) { msgs.push("割り当ての「" + r.join(",") + "」：「" + kn + "」という券がありません"); return; }
      if (!n || n < 1 || n !== Math.floor(n)) { msgs.push("割り当ての「" + r.join(",") + "」：枚数が読めません"); return; }
      var s = used[k.name] || 0, e = Math.min(k.count, s + n);
      if (s + n > k.count) msgs.push(k.name + "：割り当ての合計が枚数（" + k.count + "枚）を超えています（" + r[0] + "さん）");
      if (e > s) out.push({ who: r[0], kind: k.name, price: k.price, from: label(k, s, o), to: label(k, e - 1, o), n: e - s });
      used[k.name] = e;
    });
    var left = out.length ? kinds.filter(function (k) { return (used[k.name] || 0) < k.count; }).map(function (k) { var s = used[k.name] || 0; return { who: "（残り）", kind: k.name, price: k.price, from: label(k, s, o), to: label(k, k.count - 1, o), n: k.count - s }; }) : [];
    return { rows: out, left: left, msgs: msgs };
  }
  var api = { GRID: GRID, parseKinds: parseKinds, label: label, pages: pages, digits: digits, assign: assign, pad: pad };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Ticket = api;
})(this);
