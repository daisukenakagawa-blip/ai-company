/* 会計報告書（収支決算書）の作成：計算の中身（ブラウザと Node の両方で動く。データは送信・保存しない） */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  function num(v) {
    var s = nfkc(v).replace(/[,，¥￥\s]/g, "").replace(/円$/, "");
    if (/^\(\d+(\.\d+)?\)$/.test(s)) s = "-" + s.slice(1, -1); // (1000) は負の数
    s = s.replace(/^▲|^△/, "-");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
    return Math.round(parseFloat(s));
  }
  function splitLine(line) {
    if (line.indexOf("\t") >= 0) return line.split("\t");
    if (/[,，]/.test(line)) {
      var out = [], cur = "", q = false;
      for (var i = 0; i < line.length; i++) {
        var c = line.charAt(i);
        if (q) { if (c === '"') { if (line.charAt(i + 1) === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
        else if (c === '"') q = true; else if (c === "," || c === "，") { out.push(cur); cur = ""; } else cur += c;
      }
      out.push(cur); return out;
    }
    return line.split(/[ 　]+/);
  }
  var HEAD = { date: /^(日付|年月日|月日|日)$/, item: /^(科目|勘定科目|費目|項目|区分名)$/, memo: /^(摘要|内容|備考|メモ|明細)$/, inc: /^(収入|入金|収入金額|入金額)$/, exp: /^(支出|出金|支出金額|出金額)$/, kind: /^(収支|区分|種別|入出金)$/, amount: /^(金額)$/ };
  /* 明細：先頭行の見出し（日付・科目・摘要・収入・支出、または 収支・金額）で列を決める。
     見出しが無いときは「日付, 科目, 摘要, 収入, 支出」の順。戻り値の rows は { date, item, memo, inc, exp } */
  function parse(text) {
    var lines = String(text || "").split(/\r?\n/).filter(function (l) { return nfkc(l).trim(); });
    var col = null, rows = [], bad = [];
    if (lines.length) {
      var h = splitLine(nfkc(lines[0]).trim()).map(function (x) { return x.trim(); }), c = {};
      h.forEach(function (x, i) { for (var k in HEAD) if (HEAD[k].test(x) && c[k] === undefined) c[k] = i; });
      if (c.item !== undefined && (c.inc !== undefined || c.exp !== undefined || c.amount !== undefined)) { col = c; lines.shift(); }
    }
    if (!col) col = { date: 0, item: 1, memo: 2, inc: 3, exp: 4 };
    lines.forEach(function (line, i) {
      var cells = splitLine(nfkc(line).trim()).map(function (x) { return x.trim(); });
      var g = function (k) { return col[k] !== undefined ? cells[col[k]] || "" : ""; };
      var item = g("item"), inc = 0, exp = 0;
      if (col.amount !== undefined) {
        var a = num(g("amount")), kind = g("kind");
        if (a === null) { bad.push((i + 1) + "件目「" + line.trim() + "」"); return; }
        if (/収入|入金|入/.test(kind)) inc = a; else if (/支出|出金|出/.test(kind)) exp = a;
        else { bad.push((i + 1) + "件目（収入か支出か分からない）「" + line.trim() + "」"); return; }
      } else {
        var ri = num(g("inc")), re = num(g("exp"));
        if (ri === null && re === null) { bad.push((i + 1) + "件目「" + line.trim() + "」"); return; }
        inc = ri || 0; exp = re || 0;
      }
      if (!item) { bad.push((i + 1) + "件目（科目が無い）「" + line.trim() + "」"); return; }
      rows.push({ date: g("date"), item: item, memo: g("memo"), inc: inc, exp: exp });
    });
    return { rows: rows, bad: bad };
  }
  // 予算：1行に「収入 科目 金額」「支出 科目 金額」（または「科目：金額」で、科目が明細のどちら側かで決める）
  function parseBudget(text) {
    var out = { inc: {}, exp: {}, order: { inc: [], exp: [] }, any: {} }, bad = [];
    String(text || "").split(/\r?\n/).forEach(function (line, i) {
      var s = nfkc(line).trim(); if (!s || s.charAt(0) === "#") return;
      var m = s.match(/^(?:(収入|支出)[\s:：,、]+)?(.+?)[\s:：,、]+(-?[\d,，]+)\s*円?$/);
      if (!m) { bad.push((i + 1) + "行目「" + s + "」"); return; }
      var v = num(m[3]), k = m[2].trim();
      if (m[1] === "収入") { out.inc[k] = v; out.order.inc.push(k); }
      else if (m[1] === "支出") { out.exp[k] = v; out.order.exp.push(k); }
      else out.any[k] = v;
    });
    return { budget: out, bad: bad };
  }
  function calc(rows, budgetText, carry) {
    var B = parseBudget(budgetText).budget, inc = {}, exp = {}, incOrder = [], expOrder = [];
    // 明細の「前年度繰越金」（収入の行）は繰越金として扱う。画面で繰越金を入れたときは、そちらを使う
    var CARRY = /繰越/, fromRows = 0;
    rows = rows.filter(function (r) { if (CARRY.test(r.item) && r.inc && !r.exp) { fromRows += r.inc; return false; } return true; });
    var carryFrom = carry == null || carry === "" ? "rows" : "input";
    carry = carryFrom === "rows" ? fromRows : (+carry || 0);
    ["inc", "any"].forEach(function (s) { Object.keys(B[s]).forEach(function (k) { if (CARRY.test(k)) delete B[s][k]; }); });
    B.order.inc = B.order.inc.filter(function (k) { return !CARRY.test(k); });
    rows.forEach(function (r) {
      if (r.inc) { if (inc[r.item] === undefined) { inc[r.item] = 0; incOrder.push(r.item); } inc[r.item] += r.inc; }
      if (r.exp) { if (exp[r.item] === undefined) { exp[r.item] = 0; expOrder.push(r.item); } exp[r.item] += r.exp; }
    });
    // 予算の「科目：金額」（収入・支出の指定なし）は、明細で使われている側に入れる。どちらにも無ければ支出
    Object.keys(B.any).forEach(function (k) { if (inc[k] !== undefined && exp[k] === undefined) { B.inc[k] = B.any[k]; B.order.inc.push(k); } else { B.exp[k] = B.any[k]; B.order.exp.push(k); } });
    function side(actual, order, bud, border) {
      var keys = border.slice(); order.forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
      var hasBud = border.length > 0;
      var lines = keys.map(function (k) { var a = actual[k] || 0, b = bud[k]; return { item: k, budget: b === undefined ? null : b, actual: a, diff: b === undefined ? null : a - b }; });
      var tb = hasBud ? lines.reduce(function (s, x) { return s + (x.budget || 0); }, 0) : null;
      var ta = lines.reduce(function (s, x) { return s + x.actual; }, 0);
      return { lines: lines, budget: tb, actual: ta, diff: hasBud ? ta - tb : null, hasBudget: hasBud };
    }
    var I = side(inc, incOrder, B.inc, B.order.inc), E = side(exp, expOrder, B.exp, B.order.exp);
    var incTotal = carry + I.actual;
    return { income: I, expense: E, carry: carry, carryFrom: carryFrom, carryInRows: fromRows, incomeTotal: incTotal, next: incTotal - E.actual, count: rows.length,
      unbudgeted: I.hasBudget || E.hasBudget ? I.lines.concat(E.lines).filter(function (x) { return x.budget === null; }).map(function (x) { return x.item; }) : [] };
  }
  function csvCell(v) { v = String(v == null ? "" : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(r) {
    var out = [["区分", "科目", "予算", "決算", "差異"]];
    out.push(["収入", "前年度繰越金", "", r.carry, ""]);
    r.income.lines.forEach(function (x) { out.push(["収入", x.item, x.budget == null ? "" : x.budget, x.actual, x.diff == null ? "" : x.diff]); });
    out.push(["収入", "収入合計", "", r.incomeTotal, ""]);
    r.expense.lines.forEach(function (x) { out.push(["支出", x.item, x.budget == null ? "" : x.budget, x.actual, x.diff == null ? "" : x.diff]); });
    out.push(["支出", "支出合計", r.expense.budget == null ? "" : r.expense.budget, r.expense.actual, r.expense.diff == null ? "" : r.expense.diff]);
    out.push(["", "次年度繰越金", "", r.next, ""]);
    return out.map(function (l) { return l.map(csvCell).join(","); }).join("\r\n") + "\r\n";
  }
  var api = { num: num, parse: parse, parseBudget: parseBudget, calc: calc, toCSV: toCSV };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Kaikei = api;
})(this);
