/* 特別費の年間積立表：一覧の読み取りと積立の計算。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var HEAD = { name: /^(項目|名前|費目|内容|支出|品目)$/, amount: /^(金額|額|費用|予算|円|金額（円）)$/, when: /^(時期|月|支払月|支払い月|払う月|いつ|周期)$/, memo: /^(メモ|備考|払い方|支払方法)$/ };
  // 時期の読み取り。戻り値 { kind:"months", months:[1..12] } / { kind:"monthly" } / { kind:"every", n:年, y:年|null, m:月 } / null
  function parseWhen(s) {
    s = C.nfkc(s).replace(/\s+/g, "");
    if (!s) return null;
    if (/^(毎月|月々|月払い|月額)$/.test(s)) return { kind: "monthly" };
    var n = null, mm;
    if (/隔年/.test(s)) n = 2;
    else if ((mm = s.match(/(\d+)年(ごと|毎|に1回|に一回|おき|周期)/))) n = +mm[1] + (mm[2] === "おき" ? 1 : 0);
    if (n !== null) {
      if (n < 1 || n > 20) return null;
      var d = s.match(/(\d{4})年(\d{1,2})月/) || s.match(/(\d{4})[\/\-.](\d{1,2})/);
      if (d && +d[2] >= 1 && +d[2] <= 12) return { kind: "every", n: n, y: +d[1], m: +d[2] };
      var m1 = s.replace(/\d+年(ごと|毎|に1回|に一回|おき|周期)/, "").match(/(\d{1,2})月/);
      if (m1 && +m1[1] >= 1 && +m1[1] <= 12) return { kind: "every", n: n, y: null, m: +m1[1] };
      return null;
    }
    if (/年\d+回/.test(s) && !/\d{1,2}月/.test(s.replace(/年\d+回/, ""))) return null;   // 「年2回」だけでは月が分からない
    var t = s.replace(/年\d+回/, "").replace(/(毎年|年払い|年1回|年一回|ごろ|頃|上旬|中旬|下旬|末|初め)/g, ""), ms = [];
    if (!/^[\d月・、,\/と及びおよ～〜\-]+$/.test(t)) return null;
    var r = t.match(/^(\d{1,2})月?[～〜\-](\d{1,2})月?$/);
    if (r) return null;   // 「4〜6月」のような幅は、払う月を1つに決めてもらう
    (t.match(/\d{1,2}/g) || []).forEach(function (x) { x = +x; if (x >= 1 && x <= 12 && ms.indexOf(x) < 0) ms.push(x); });
    return ms.length ? { kind: "months", months: ms.sort(function (a, b) { return a - b; }) } : null;
  }
  function whenText(w) {
    if (w.kind === "monthly") return "毎月";
    if (w.kind === "months") return w.months.length === 1 ? "毎年 " + w.months[0] + "月" : w.months.map(function (m) { return m + "月"; }).join("・");
    return w.n + "年ごと " + (w.y ? w.y + "年" : "") + w.m + "月";
  }
  // 1行＝項目,金額,時期,メモ。見出しの行があれば列の名前で読む
  function parse(text) {
    var rows = C.parseTable(String(text || "").replace(/，/g, ",")), bad = [], out = [], col = { name: 0, amount: 1, when: 2, memo: 3 };
    if (rows.length) {
      var h = rows[0].map(function (x) { return C.clean(x).replace(/\s/g, ""); }), found = {};
      Object.keys(HEAD).forEach(function (k) { h.forEach(function (x, i) { if (found[k] == null && HEAD[k].test(x)) found[k] = i; }); });
      if (found.name != null && found.amount != null) { col = { name: found.name, amount: found.amount, when: found.when == null ? -1 : found.when, memo: found.memo == null ? -1 : found.memo }; rows = rows.slice(1); }
    }
    rows.forEach(function (r, i) {
      var name = C.clean(r[col.name]), amt = C.num(r[col.amount]), ws = col.when < 0 ? "" : C.clean(r[col.when]), memo = col.memo < 0 ? "" : C.clean(r[col.memo]);
      if (!name && amt === null) return;
      if (!name) { bad.push((i + 1) + " 行目：項目の名前がありません"); return; }
      if (amt === null || amt <= 0) { bad.push("「" + name + "」：金額を数字で入れてください（例 45000）"); return; }
      var w = parseWhen(ws);
      if (!w) { bad.push("「" + name + "」：時期「" + (ws || "（空）") + "」を読めません。例：5月／3月・9月／毎月／2年ごと 2028年3月"); return; }
      out.push({ name: name, amount: Math.round(amt), when: w, whenText: whenText(w), memo: memo });
    });
    return { items: out, bad: bad };
  }
  // 計画：year 年 start 月から12か月。round＝積立額の切り上げの単位（円）。initial＝最初の残高
  function plan(items, o) {
    var y0 = o.year, s0 = o.start || 1, round = o.round || 1, months = [], i;
    for (i = 0; i < 12; i++) { var mm = s0 + i; months.push({ y: y0 + Math.floor((mm - 1) / 12), m: (mm - 1) % 12 + 1 }); }
    var rows = items.map(function (it) {
      var pay = months.map(function (ym) {
        var w = it.when;
        if (w.kind === "monthly") return it.amount;
        if (w.kind === "months") return w.months.indexOf(ym.m) >= 0 ? it.amount : 0;
        if (ym.m !== w.m) return 0;
        if (w.y === null) return it.amount;   // 次の年が分からないときは、この12か月の中の月に置く
        return ym.y >= w.y && (ym.y - w.y) % w.n === 0 ? it.amount : 0;
      });
      var perYear = it.when.kind === "monthly" ? it.amount * 12 : it.when.kind === "months" ? it.amount * it.when.months.length : it.amount / it.when.n;
      return { item: it, pay: pay, perYear: perYear, perMonth: perYear / 12, inWindow: pay.reduce(function (a, b) { return a + b; }, 0) };
    });
    var totalYear = rows.reduce(function (a, r) { return a + r.perYear; }, 0), save = Math.ceil(totalYear / 12 / round - 1e-9) * round;
    var payM = months.map(function (_, k) { return rows.reduce(function (a, r) { return a + r.pay[k]; }, 0); });
    var bal = [], b = o.initial || 0, low = 0, b0 = 0;
    payM.forEach(function (p) { b += save - p; b0 += save - p; bal.push(b); if (b0 < low) low = b0; });
    return { months: months, rows: rows, totalYear: totalYear, save: save, payM: payM, balance: bal, needInitial: -low, windowPay: payM.reduce(function (a, b) { return a + b; }, 0) };
  }
  function yen(n) { n = Math.round(n); return (n < 0 ? "−" : "") + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "円"; }
  function chunk(a, n) { var r = []; for (var i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r.length ? r : [[]]; }
  function csv(P) {
    var head = ["項目", "金額", "時期", "1年あたり", "毎月の積立の目安"].concat(P.months.map(function (x) { return x.y + "年" + x.m + "月"; })).concat(["メモ"]);
    var lines = [head].concat(P.rows.map(function (r) { return [r.item.name, r.item.amount, r.item.whenText, Math.round(r.perYear), Math.round(r.perMonth)].concat(r.pay.map(function (v) { return v || ""; })).concat([r.item.memo]); }));
    lines.push(["支払いの合計", "", "", Math.round(P.totalYear), P.save].concat(P.payM).concat([""]));
    lines.push(["月末の残高", "", "", "", ""].concat(P.balance.map(Math.round)).concat([""]));
    return "\uFEFF" + lines.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\r\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n") + "\r\n";
  }
  var api = { parseWhen: parseWhen, whenText: whenText, parse: parse, plan: plan, yen: yen, chunk: chunk, csv: csv };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Tokubetsu = api;
})(this);
