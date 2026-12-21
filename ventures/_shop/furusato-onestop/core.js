/* ふるさと納税の寄附の一覧とワンストップ特例のチェック表：読み取りと集計（ブラウザと Node の両方で動く。データは送信しない） */
(function (root) {
  "use strict";
  var C = (typeof module !== "undefined" && module.exports) ? require("./common.js") : root.GC;
  var DONE = /^(済|済み|提出済み?|送付済み?|投函済み?|申請済み?|オンライン済み?|完了|done|ok|yes|○|〇|◯|✓|✔|レ|v)$/i;
  var NONE = /^(不要|しない|申請しない|確定申告|申告|なし|-|－|—)$/;
  var TODO = /^(未|未提出|未送付|まだ|これから|×|✕|no|)$/i;
  function yen(n) { n = Math.round(n || 0); return (n < 0 ? "−" : "") + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "円"; }
  // 日付：2026/12/20・2026-12-20・2026年12月20日・12/20（年なし）。読めなければ null
  function parseDate(s) {
    s = C.nfkc(s).replace(/\s/g, "");
    var m = s.match(/^(\d{4})[\/\-\.年](\d{1,2})[\/\-\.月](\d{1,2})日?$/) || s.match(/^()(\d{1,2})[\/\-\.月](\d{1,2})日?$/);
    if (!m) { m = s.match(/^(\d{4})(\d{2})(\d{2})$/); if (!m) return null; }
    var y = m[1] ? +m[1] : null, mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return { y: y, m: mo, d: d };
  }
  function parseStatus(s) {
    var t = C.nfkc(s).replace(/\s/g, "");
    if (DONE.test(t)) return "done";
    if (NONE.test(t)) return "none";
    if (TODO.test(t)) return "todo";
    if (/済|完了/.test(t) && !/未/.test(t)) return "done";
    if (/不要|確定申告/.test(t)) return "none";
    return "todo";
  }
  function parseCert(s) {
    var t = C.nfkc(s).replace(/\s/g, "");
    if (!t) return "";
    if (/^(有|あり|届いた|受領|済|保管|○|〇|◯|✓|✔|yes|ok)/i.test(t) || /済|届/.test(t) && !/未/.test(t)) return "yes";
    return "no";
  }
  // 自治体の名前の比べ方：空白・全角半角の違いを無視
  function placeKey(s) { return C.nfkc(s).replace(/[\s　・]/g, ""); }
  var HEAD = { date: /寄附日|寄付日|日付|年月日|^日$/, place: /自治体|寄附先|寄付先|市区町村|団体|^先$/, amount: /金額|寄附額|寄付額|^額$/, status: /申請|ワンストップ|特例/, cert: /証明|受領/, memo: /メモ|備考|返礼品|お礼の品|サイト/ };
  function parse(text) {
    var rows = C.parseTable(text), items = [], bad = [], col = { date: 0, place: 1, amount: 2, status: 3, cert: 4, memo: 5 }, start = 0;
    if (rows.length) {
      var h = rows[0], found = {};
      h.forEach(function (x, i) { var t = C.nfkc(x).replace(/\s/g, ""); Object.keys(HEAD).forEach(function (k) { if (found[k] == null && HEAD[k].test(t)) found[k] = i; }); });
      if (found.place != null && found.amount != null) {
        col = { date: found.date, place: found.place, amount: found.amount, status: found.status, cert: found.cert, memo: found.memo }; start = 1;
      }
    }
    for (var i = start; i < rows.length; i++) {
      var r = rows[i], g = function (k) { return col[k] == null ? "" : (r[col[k]] || ""); };
      var place = C.clean(g("place")), amount = C.num(g("amount")), dt = g("date");
      if (!place && amount == null) continue;
      if (!place) { bad.push((i + 1) + "行目：自治体の名前がありません"); continue; }
      if (amount == null || amount <= 0) { bad.push((i + 1) + "行目（" + place + "）：金額が読めません"); continue; }
      var date = dt ? parseDate(dt) : null;
      if (dt && !date) bad.push((i + 1) + "行目（" + place + "）：寄附日「" + dt + "」が読めないため、日付なしとして扱いました");
      items.push({ line: i + 1, date: date, dateText: dt, place: place, key: placeKey(place), amount: Math.round(amount), status: parseStatus(g("status")), statusText: C.clean(g("status")), cert: parseCert(g("cert")), memo: C.clean(g("memo")) });
    }
    return { items: items, bad: bad };
  }
  function daysBetween(a, b) { return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000); }
  // year：その年（1〜12月）の寄附だけを数える。日付なし・年なしの寄附はその年として扱う
  function summarize(items, year, today) {
    var inYear = [], other = [], groups = {}, order = [];
    items.forEach(function (it) {
      var y = it.date && it.date.y != null ? it.date.y : year;
      (y === year ? inYear : other).push(it);
    });
    inYear.sort(function (a, b) {
      var da = a.date ? a.date.m * 100 + a.date.d : 9999, db = b.date ? b.date.m * 100 + b.date.d : 9999;
      return da - db || a.line - b.line;
    });
    inYear.forEach(function (it) {
      var g = groups[it.key];
      if (!g) { g = groups[it.key] = { name: it.place, count: 0, total: 0, done: 0, todo: 0, none: 0, certNo: 0 }; order.push(it.key); }
      g.count++; g.total += it.amount; g[it.status]++; if (it.cert !== "yes") g.certNo++;
    });
    var list = order.map(function (k) { return groups[k]; });
    var total = inYear.reduce(function (s, it) { return s + it.amount; }, 0);
    var deadline = { y: year + 1, m: 1, d: 10 };
    var left = today ? daysBetween(today, deadline) : null;
    return {
      year: year, items: inYear, other: other, places: list, nPlaces: list.length, total: total,
      todo: inYear.filter(function (it) { return it.status === "todo"; }),
      done: inYear.filter(function (it) { return it.status === "done"; }),
      none: inYear.filter(function (it) { return it.status === "none"; }),
      over: list.length > 5, deadline: deadline, daysLeft: left,
      appliedPlaces: list.filter(function (g) { return g.done > 0; })
    };
  }
  function dateStr(d) { return d ? (d.y != null ? d.y + "/" : "") + d.m + "/" + d.d : ""; }
  var STATUS = { done: "済", todo: "まだ", none: "しない" };
  function csv(S) {
    function q(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var out = [["寄附日", "自治体", "金額", "ワンストップ特例の申請", "受領証明書", "メモ"].join(",")];
    S.items.forEach(function (it) { out.push([dateStr(it.date) || it.dateText, it.place, it.amount, STATUS[it.status], it.cert === "yes" ? "あり" : "", it.memo].map(q).join(",")); });
    out.push(""); out.push(["自治体", "回数", "寄附の合計", "申請 済", "申請 まだ"].join(","));
    S.places.forEach(function (g) { out.push([g.name, g.count, g.total, g.done, g.todo].map(q).join(",")); });
    return "\uFEFF" + out.join("\r\n") + "\r\n";
  }
  function chunk(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o.length ? o : [[]]; }
  var api = { parse: parse, parseDate: parseDate, parseStatus: parseStatus, parseCert: parseCert, placeKey: placeKey, summarize: summarize, daysBetween: daysBetween, dateStr: dateStr, csv: csv, chunk: chunk, yen: yen, STATUS: STATUS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Furusato = api;
})(this);
