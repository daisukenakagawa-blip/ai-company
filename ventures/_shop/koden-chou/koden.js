/* 香典帳の集計と香典返しの一覧：計算の中身（ブラウザと Node の両方で動く。データは送信・保存しない） */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  // 金額：「5,000」「5000円」「¥5,000」「5千円」「1万円」「1万5千円」を読む。読めなければ null
  function num(v) {
    var s = nfkc(v).replace(/[,，¥￥\s]/g, "").replace(/円$/, "");
    if (!s) return null;
    if (/^\d+(\.\d+)?$/.test(s)) return Math.round(parseFloat(s));
    var m = s.match(/^(?:(\d+(?:\.\d+)?)万)?(?:(\d+)千)?(\d+)?$/);
    if (m && (m[1] || m[2])) return Math.round((m[1] ? parseFloat(m[1]) * 10000 : 0) + (m[2] ? +m[2] * 1000 : 0) + (m[3] ? +m[3] : 0));
    return null;
  }
  function splitLine(line) {
    if (line.indexOf("\t") >= 0) return line.split("\t");
    if (/[,，]/.test(line)) { // CSV（"…" の中のカンマは区切りにしない）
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
  var HEAD = { name: /^(名前|氏名|お名前|芳名|ご芳名|差出人)$/, amount: /^(金額|香典|御香典|ご香典|香典額|額)$/, rel: /^(関係|続柄|間柄|区分|所属)$/, addr: /^(住所|ご住所|所在地)$/, zip: /^(郵便番号|〒)$/, note: /^(備考|メモ|供物|供花)$/ };
  // 香典帳：1行に1件。「名前, 金額, 関係, 住所…」の順か、先頭行の見出し（名前・金額・関係・住所・郵便番号・備考）で列を決める
  function parse(text) {
    var lines = String(text || "").split(/\r?\n/).filter(function (l) { return nfkc(l).trim(); });
    var col = null, rows = [], bad = [];
    if (lines.length) {
      var h = splitLine(nfkc(lines[0]).trim()).map(function (x) { return x.trim(); }), c = {};
      h.forEach(function (x, i) { for (var k in HEAD) if (HEAD[k].test(x) && c[k] === undefined) c[k] = i; });
      if (c.name !== undefined && c.amount !== undefined) { col = c; lines.shift(); }
    }
    lines.forEach(function (line, i) {
      var cells = splitLine(nfkc(line).trim()).map(function (x) { return x.trim(); });
      var r;
      if (col) r = { name: cells[col.name] || "", amount: num(cells[col.amount]), rel: col.rel !== undefined ? cells[col.rel] || "" : "", zip: col.zip !== undefined ? cells[col.zip] || "" : "", addr: col.addr !== undefined ? cells[col.addr] || "" : "", note: col.note !== undefined ? cells[col.note] || "" : "", raw: cells[col.amount] || "" };
      else {
        // 見出しが無いとき：最初の金額らしい列を金額、その前を名前、後ろを関係・住所・備考とみなす
        var ai = -1; for (var j = 1; j < cells.length; j++) if (num(cells[j]) !== null) { ai = j; break; }
        if (ai < 0) r = { name: cells[0] || "", amount: null, rel: cells[1] || "", zip: "", addr: cells.slice(2).join(" "), note: "", raw: "" };
        else { var rest = cells.slice(ai + 1); r = { name: cells.slice(0, ai).join(" "), amount: num(cells[ai]), rel: rest[0] || "", zip: "", addr: rest.slice(1).join(" "), note: "", raw: cells[ai] }; }
      }
      if (!r.name) { bad.push((i + 1) + "件目「" + line.trim() + "」"); return; }
      rows.push(r);
    });
    return { rows: rows, bad: bad, header: !!col };
  }
  function parseTiers(text) {
    var out = [];
    nfkc(text).split(/[\s,，、\/]+/).forEach(function (t) { var n = num(t); if (n && n > 0 && out.indexOf(n) < 0) out.push(n); });
    return out.sort(function (a, b) { return a - b; });
  }
  // 目安の金額に対して、品物の価格帯を選ぶ。mode：under＝目安以下で一番近い／near＝一番近い
  function pickTier(target, tiers, mode) {
    if (!tiers.length || !(target > 0)) return 0;
    if (mode === "near") { var best = tiers[0]; tiers.forEach(function (t) { if (Math.abs(t - target) < Math.abs(best - target) || (Math.abs(t - target) === Math.abs(best - target) && t < best)) best = t; }); return best; }
    var pick = 0; tiers.forEach(function (t) { if (t <= target) pick = t; });
    return pick || tiers[0];
  }
  /* opts：ratio（返しの割合 0.5 など）、sameDay（当日返しの品の額。0＝当日返しなし）、sameDayMax（香典がこの額以下なら当日返しで済ませる）、
     tiers（品物の価格帯）、mode（under/near）、minRatio（後返しの目安が一番安い価格帯のこの割合未満なら、後返しは不要とする） */
  function calc(rows, opts) {
    opts = opts || {};
    var ratio = opts.ratio > 0 ? opts.ratio : 0.5, same = opts.sameDay > 0 ? opts.sameDay : 0, sameMax = opts.sameDayMax > 0 ? opts.sameDayMax : 0;
    var tiers = opts.tiers || [], mode = opts.mode || "under";
    var total = 0, n = 0, byRel = {}, byAmt = {}, list = [], tierCount = {}, budget = 0, noAmt = 0, need = 0;
    rows.forEach(function (r) {
      var a = r.amount;
      var item = { name: r.name, amount: a, rel: r.rel, zip: r.zip, addr: r.addr, note: r.note, sameDay: 0, target: 0, gift: 0, status: "" };
      var rk = r.rel || "（関係の記入なし）";
      byRel[rk] = byRel[rk] || { count: 0, total: 0 }; byRel[rk].count++;
      if (a === null || !(a > 0)) { noAmt++; item.status = "金額なし（供花・供物・連名など。個別に判断）"; list.push(item); return; }
      total += a; n++; byRel[rk].total += a; byAmt[a] = (byAmt[a] || 0) + 1;
      item.sameDay = same;
      var half = a * ratio;
      if (same && sameMax && a <= sameMax) { item.status = "当日返しで済み"; list.push(item); return; }
      var target = Math.max(0, half - same);
      item.target = Math.round(target);
      if (!target || (same && tiers.length && target < tiers[0] * (opts.minRatio || 0.5))) { item.status = same ? "当日返しで済み（差額が小さい）" : "後返しなし"; list.push(item); return; }
      item.gift = pickTier(target, tiers, mode) || Math.round(target);
      item.status = "後返し"; need++; budget += item.gift; tierCount[item.gift] = (tierCount[item.gift] || 0) + 1;
      list.push(item);
    });
    var amounts = Object.keys(byAmt).map(Number).sort(function (x, y) { return y - x; }).map(function (k) { return { amount: k, count: byAmt[k] }; });
    var tiersOut = Object.keys(tierCount).map(Number).sort(function (x, y) { return x - y; }).map(function (k) { return { price: k, count: tierCount[k] }; });
    var rels = Object.keys(byRel).map(function (k) { return { rel: k, count: byRel[k].count, total: byRel[k].total }; }).sort(function (x, y) { return y.total - x.total; });
    return { total: total, count: rows.length, withAmount: n, noAmount: noAmt, average: n ? Math.round(total / n) : 0, rels: rels, amounts: amounts, list: list,
      need: need, tiers: tiersOut, giftBudget: budget, sameDayBudget: same * n };
  }
  function csvCell(v) { v = String(v == null ? "" : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(res, onlyNeed) {
    var head = ["名前", "関係", "香典", "当日返し", "後返しの目安", "後返しの品の価格", "状態", "郵便番号", "住所", "備考"];
    var rows = res.list.filter(function (x) { return !onlyNeed || x.status === "後返し"; }).map(function (x) {
      return [x.name, x.rel, x.amount == null ? "" : x.amount, x.sameDay || "", x.target || "", x.gift || "", x.status, x.zip, x.addr, x.note].map(csvCell).join(",");
    });
    return [head.join(",")].concat(rows).join("\r\n") + "\r\n";
  }
  var api = { num: num, parse: parse, parseTiers: parseTiers, pickTier: pickTier, calc: calc, toCSV: toCSV, DEFAULT_TIERS: "2000, 3000, 5000, 7000, 10000, 15000, 20000, 30000, 50000" };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Koden = api;
})(this);
