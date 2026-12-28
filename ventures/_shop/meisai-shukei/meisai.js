/* カード・銀行明細の費目別集計：集計の中身（ブラウザと Node の両方で動く。データは送信・保存しない） */
(function (root) {
  "use strict";

  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  function squash(s) { return nfkc(s).replace(/[\s　]+/g, "").toLowerCase(); }

  // ---- CSV ----
  function parseCsv(text) {
    var rows = [], row = [], f = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (q) { if (c === '"') { if (text.charAt(i + 1) === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === "," || c === "\t") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text.charAt(i + 1) === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
      else f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ""; }); });
  }
  function decodeBytes(buf) {
    var u8 = new Uint8Array(buf);
    if (u8[0] === 0xef && u8[1] === 0xbb && u8[2] === 0xbf) return new TextDecoder("utf-8").decode(u8.subarray(3));
    var t = new TextDecoder("utf-8").decode(u8);
    if (t.indexOf("�") < 0) return t;
    try { return new TextDecoder("shift_jis").decode(u8); } catch (e) { return t; }
  }
  function toCsv(rows) {
    return "﻿" + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n") + "\r\n";
  }

  // ---- 値の読み取り ----
  // 日付 → "YYYY-MM-DD"（読めなければ ""）。年の無い "11/03" は defYear を使う
  function parseDate(v, defYear) {
    var s = nfkc(v).trim().replace(/\s.*$/, "");
    var m;
    if ((m = s.match(/^(\d{4})[\/\-.年](\d{1,2})[\/\-.月](\d{1,2})日?$/))) return ymd(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{4})(\d{2})(\d{2})$/))) return ymd(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/))) return ymd(2000 + +m[1], +m[2], +m[3]);
    if ((m = s.match(/^R(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/i))) return ymd(2018 + +m[1], +m[2], +m[3]);
    // defYear が { y, m }（今日の年と月）なら、年の無い日付は今日から見て直近の過去（1月に読んだ「12/25」は前の年）。2026-12-29
    if (defYear && (m = s.match(/^(\d{1,2})[\/\-.月](\d{1,2})日?$/))) return ymd(typeof defYear === "object" ? (+m[1] > defYear.m ? defYear.y - 1 : defYear.y) : +defYear, +m[1], +m[2]);
    return "";
  }
  function ymd(y, mo, d) {
    if (y < 1990 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return "";
    return y + "-" + (mo < 10 ? "0" : "") + mo + "-" + (d < 10 ? "0" : "") + d;
  }
  // 金額 → 数（読めなければ null）。"1,234" "¥1,234" "-500" "▲500" "△500" "(500)" "1,234円"
  function parseAmount(v) {
    var s = nfkc(v).trim();
    if (s === "") return null;
    var neg = false;
    if (/^[\-−▲△]/.test(s)) { neg = true; s = s.replace(/^[\-−▲△]/, ""); }
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    s = s.replace(/^[¥\\￥]/, "").replace(/円$/, "").replace(/,/g, "").trim();
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    var n = parseFloat(s); return neg ? -n : n;
  }

  // ---- 見出しと列の推定 ----
  var RE = {
    date: /(利用日|ご利用日|取引日|お取引日|日付|年月日|購入日|決済日|ご利用年月日|取扱日|date)/i,
    desc: /(利用店|ご利用店|店名|加盟店|摘要|内容|取引内容|利用先|ご利用先|商品名|明細|お取引内容|description|merchant)/i,
    amount: /(利用金額|ご利用金額|金額|支払金額|お支払金額|請求額|出金|お引出し|お支払|支払|amount)/i,
    income: /(入金|お預入れ|お預り|預入|受取)/
  };
  // 先頭の数行から見出しの行を探す。無ければ -1
  function findHeader(rows) {
    for (var i = 0; i < Math.min(rows.length, 12); i++) {
      var r = rows[i].map(function (c) { return squash(c); });
      var hasDate = r.some(function (c) { return RE.date.test(c) && c.length <= 12; });
      var hasAmt = r.some(function (c) { return (RE.amount.test(c) || RE.income.test(c)) && c.length <= 12; });
      if (hasDate && hasAmt) return i;
    }
    return -1;
  }
  // 列の推定（見出しの言葉 → 中身の形）
  function guessColumns(rows, headerIdx, defYear) {
    var head = headerIdx >= 0 ? rows[headerIdx].map(squash) : [];
    var body = rows.slice(headerIdx + 1, headerIdx + 41);
    var n = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
    var g = { date: -1, desc: -1, amount: -1, income: -1 };
    var pick = function (re, not) { for (var i = 0; i < head.length; i++) if (re.test(head[i]) && (!not || !not.test(head[i]))) return i; return -1; };
    g.date = pick(RE.date);
    g.amount = pick(RE.amount, /(入金|残高|手数料|回数|支払区分|支払方法|支払日|お支払い月|年月)/);
    g.income = pick(RE.income, /残高/);
    g.desc = pick(RE.desc);
    var ratio = function (col, fn) { var ok = 0, all = 0; body.forEach(function (r) { var v = r[col]; if (v == null || String(v).trim() === "") return; all++; if (fn(v)) ok++; }); return all ? ok / all : 0; };
    if (g.date < 0) for (var i = 0; i < n; i++) if (ratio(i, function (v) { return parseDate(v, defYear); }) > 0.7) { g.date = i; break; }
    if (g.amount < 0) for (var j = n - 1; j >= 0; j--) { if (j === g.date) continue; if (ratio(j, function (v) { return parseAmount(v) !== null; }) > 0.7) { g.amount = j; break; } }
    if (g.desc < 0) {
      var best = -1, bestLen = 0;
      for (var k = 0; k < n; k++) {
        if (k === g.date || k === g.amount || k === g.income) continue;
        var len = 0; body.forEach(function (r) { var v = String(r[k] || ""); if (parseAmount(v) === null && !parseDate(v, defYear)) len += v.length; });
        if (len > bestLen) { bestLen = len; best = k; }
      }
      g.desc = best;
    }
    return g;
  }

  // ---- 明細の取り出し ----
  // 返り値：[{date, month, desc, amount, file, row}]。読めない行は skipped に数える
  function extract(rows, cols, opt) {
    opt = opt || {};
    var out = [], skipped = 0, income = 0, start = (opt.headerIdx == null ? -1 : opt.headerIdx) + 1;
    for (var i = start; i < rows.length; i++) {
      var r = rows[i];
      var d = parseDate(r[cols.date], opt.year);
      if (!d) { skipped++; continue; }
      var a = cols.amount >= 0 ? parseAmount(r[cols.amount]) : null;
      var inc = cols.income >= 0 ? parseAmount(r[cols.income]) : null;
      var amt;
      if (a !== null && a !== 0) amt = a;            // 支払・出金（返品はマイナス）
      else if (inc !== null && inc !== 0) {          // 入金の行：既定は集計に入れない（給与など）。"subtract" なら支出から差し引く
        if (opt.incomeMode === "subtract") amt = -inc; else { income++; continue; }
      }
      else if (a === 0 || inc === 0) amt = 0;
      else { skipped++; continue; }
      out.push({ date: d, month: d.slice(0, 7), desc: String(cols.desc >= 0 ? r[cols.desc] || "" : "").trim(), amount: amt, file: opt.file || "", row: i + 1 });
    }
    return { items: out, skipped: skipped, income: income };
  }

  // ---- 費目の決まり ----
  // 書式：1行に「費目：言葉、言葉…」。先に書いた行が優先
  function parseRules(text) {
    var rules = [];
    String(text || "").split(/\r?\n/).forEach(function (line) {
      var m = nfkc(line).match(/^\s*([^:：#]+?)\s*[:：]\s*(.+)$/);
      if (!m) return;
      var words = m[2].split(/[、,，\/／]/).map(function (w) { return squash(w); }).filter(Boolean);
      if (words.length) rules.push({ cat: m[1].trim(), words: words });
    });
    return rules;
  }
  function rulesToText(rules) { return rules.map(function (r) { return r.cat + "：" + r.words.join("、"); }).join("\n"); }
  function categorize(desc, rules) {
    var s = squash(desc);
    for (var i = 0; i < rules.length; i++) for (var j = 0; j < rules[i].words.length; j++) if (s.indexOf(rules[i].words[j]) >= 0) return rules[i].cat;
    return "";
  }
  // 費目の決まりに言葉を足す（同じ費目の行があれば末尾に、無ければ新しい行）
  function addRule(rules, cat, word) {
    word = squash(word); if (!word || !cat) return rules;
    var copy = rules.map(function (r) { return { cat: r.cat, words: r.words.filter(function (w) { return w !== word; }) }; });
    var hit = copy.filter(function (r) { return r.cat === cat; })[0];
    if (hit) hit.words.push(word); else copy.push({ cat: cat, words: [word] });
    return copy.filter(function (r) { return r.words.length; });
  }
  // 店名などから、決まりに足すための言葉を作る（数字・記号・末尾の支店名らしい部分を除く）
  function keywordOf(desc) {
    var s = nfkc(desc).replace(/[0-9０-９\-－\/\.\*#＃]+/g, " ").replace(/[\s　]+/g, " ").trim();
    var first = s.split(" ")[0] || s;
    return first.length >= 2 ? first : s;
  }

  // ---- 集計 ----
  var OTHER = "（未分類）";
  function summarize(items, rules) {
    var months = {}, cats = {}, table = {}, total = 0, un = {};
    items.forEach(function (it) {
      var c = categorize(it.desc, rules) || OTHER;
      it.cat = c;
      months[it.month] = 1; cats[c] = (cats[c] || 0) + it.amount; total += it.amount;
      var key = c + "\u0000" + it.month; table[key] = (table[key] || 0) + it.amount;
      if (c === OTHER) { var k = keywordOf(it.desc) || "（店名なし）"; var u = un[k] = un[k] || { key: k, count: 0, amount: 0, sample: it.desc }; u.count++; u.amount += it.amount; }
    });
    var monthList = Object.keys(months).sort();
    var order = rules.map(function (r) { return r.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i && cats[c] !== undefined; });
    Object.keys(cats).forEach(function (c) { if (order.indexOf(c) < 0 && c !== OTHER) order.push(c); });
    if (cats[OTHER] !== undefined) order.push(OTHER);
    var grid = order.map(function (c) { return { cat: c, total: round(cats[c]), byMonth: monthList.map(function (m) { return round(table[c + "\u0000" + m] || 0); }) }; });
    var monthTotals = monthList.map(function (m) { return round(order.reduce(function (s, c) { return s + (table[c + "\u0000" + m] || 0); }, 0)); });
    var unList = Object.keys(un).map(function (k) { un[k].amount = round(un[k].amount); return un[k]; }).sort(function (a, b) { return b.amount - a.amount; });
    return { months: monthList, grid: grid, monthTotals: monthTotals, total: round(total), uncategorized: unList, count: items.length };
  }
  function round(n) { return Math.round(n * 100) / 100; }

  // 別々のファイルに同じ明細（日付・内容・金額が同じ）がある件数。同じファイルの中の同じ明細は数えない
  function crossFileDuplicates(items) {
    var seen = {}, dup = [];
    items.forEach(function (it) {
      var k = it.date + "\u0000" + squash(it.desc) + "\u0000" + it.amount;
      if (seen[k] && seen[k] !== it.file) dup.push(it); else if (!seen[k]) seen[k] = it.file;
    });
    return dup;
  }

  var DEFAULT_RULES = [
    "食費：スーパー、ストア、マート、生協、コープ、精肉、鮮魚、青果、ベーカリー、パン",
    "外食：レストラン、食堂、カフェ、珈琲、コーヒー、居酒屋、ラーメン、寿司、焼肉、デリバリー",
    "日用品：ドラッグ、薬局、ホームセンター、100円、雑貨",
    "交通：鉄道、バス、タクシー、駐車、高速、ETC、ガソリン、石油、エネルギー",
    "水道光熱：電力、電気、ガス、水道",
    "通信：携帯、モバイル、通信、インターネット、プロバイダ",
    "医療：病院、医院、クリニック、歯科、調剤",
    "教育：学習、塾、スクール、教室、書店、本屋",
    "保険：保険、共済",
    "サブスク：月額、定額、プレミアム、サブスク"
  ].join("\n");

  var api = { nfkc: nfkc, parseCsv: parseCsv, decodeBytes: decodeBytes, toCsv: toCsv, parseDate: parseDate, parseAmount: parseAmount, findHeader: findHeader, guessColumns: guessColumns, extract: extract, parseRules: parseRules, rulesToText: rulesToText, categorize: categorize, addRule: addRule, keywordOf: keywordOf, summarize: summarize, crossFileDuplicates: crossFileDuplicates, DEFAULT_RULES: DEFAULT_RULES, OTHER: OTHER };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Meisai = api;
})(this);
