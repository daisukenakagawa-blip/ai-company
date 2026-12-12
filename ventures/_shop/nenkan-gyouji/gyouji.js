/* 年間行事予定表：組み立ての中身（ブラウザと Node の両方で動く。祝日の計算は同じフォルダの eigyo.js の固定コピー） */
(function (root) {
  "use strict";
  var E = (typeof module !== "undefined" && module.exports) ? require("./eigyo.js") : root.Eigyo;
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }

  // 年度の12か月：[{y, m}]
  function monthsOf(year, start) {
    var out = []; for (var i = 0; i < 12; i++) { var m = start + i, y = year; if (m > 12) { m -= 12; y++; } out.push({ y: y, m: m }); } return out;
  }
  // 「4/6」の年を年度から決める
  function yearFor(m, year, start) { return m >= start ? year : year + 1; }
  function dateOf(s, year, start) {
    s = nfkc(s).trim().replace(/[\(（][日月火水木金土祝][\)）]/g, "").trim();
    var m = s.match(/^(\d{1,2})[\/月\.\-](\d{1,2})日?$/);
    if (m) { var y = yearFor(+m[1], year, start); var n = E.dn(y, +m[1], +m[2]); var t = E.ymd(n); return (t.m === +m[1] && t.d === +m[2]) ? n : null; }
    var r = E.parseDate(s); return r && r.n != null ? r.n : null;
  }
  // 行事の一覧を読む。1行に「日付 行事」「日付,行事」「4/1〜4/5 春休み」（範囲）
  function parseEvents(text, year, start) {
    var out = [], bad = [];
    String(text || "").split(/\r?\n/).forEach(function (line, i) {
      var raw = nfkc(line).trim(); if (!raw || raw.charAt(0) === "#") return;
      var m = raw.match(/^(\S+?)\s*(?:[〜~\-－ー]|から)\s*(\S+?)[\s,\t、]+(.+)$/);
      var a, b, title;
      if (m && dateOf(m[1], year, start) != null && dateOf(m[2], year, start) != null) { a = dateOf(m[1], year, start); b = dateOf(m[2], year, start); title = m[3]; }
      else {
        var k = raw.match(/^(\S+?)[\s,\t、]+(.+)$/);
        if (!k || dateOf(k[1], year, start) == null) { bad.push((i + 1) + "行目「" + raw + "」"); return; }
        a = b = dateOf(k[1], year, start); title = k[2];
      }
      title = title.replace(/^[,\t、\s]+/, "").trim();
      if (b < a) { var t = a; a = b; b = t; }
      if (b - a > 366) { bad.push((i + 1) + "行目「" + raw + "」（期間が長すぎます）"); return; }
      out.push({ from: a, to: b, title: title, range: b > a });
    });
    return { events: out, bad: bad };
  }
  // 表の組み立て：rows[d-1][monthIdx] = {exists, w, holiday, events:[...], off}
  function build(year, start, events, opt) {
    opt = opt || {};
    var months = monthsOf(year, start), first = E.dn(months[0].y, months[0].m, 1);
    var lm = months[11], last = (lm.m === 12 ? E.dn(lm.y + 1, 1, 1) : E.dn(lm.y, lm.m + 1, 1)) - 1;
    var byDay = {}, outside = 0;
    events.forEach(function (ev) {
      var inside = false;
      for (var n = ev.from; n <= ev.to; n++) {
        if (n < first || n > last) continue; inside = true;
        var startHere = n === ev.from || n === first;
        var label = !ev.range ? ev.title : startHere ? ev.title + "（〜" + E.ymd(ev.to).m + "/" + E.ymd(ev.to).d + "）" : opt.rangeEveryDay ? ev.title : "｜";
        (byDay[n] = byDay[n] || []).push({ title: label, cont: ev.range && !startHere });
      }
      if (!inside) outside++;
    });
    var rows = [];
    for (var d = 1; d <= 31; d++) {
      rows.push(months.map(function (mm) {
        var n = E.dn(mm.y, mm.m, d), t = E.ymd(n);
        if (t.m !== mm.m) return { exists: false };
        var hol = E.holidayName(n);
        return { exists: true, n: n, w: t.w, wd: WD[t.w], holiday: hol || "", events: byDay[n] || [] };
      }));
    }
    var counts = months.map(function (mm, i) { var c = 0; rows.forEach(function (r) { if (r[i].exists) c += r[i].events.filter(function (e) { return !e.cont; }).length; }); return c; });
    return { months: months, rows: rows, outside: outside, counts: counts };
  }
  function toCsvRows(model) {
    var out = [["日付", "曜日", "祝日", "行事"]];
    model.months.forEach(function (mm, i) {
      model.rows.forEach(function (r) { var c = r[i]; if (!c.exists) return; var t = E.ymd(c.n); out.push([t.y + "/" + t.m + "/" + t.d, c.wd, c.holiday, c.events.filter(function (e) { return !e.cont; }).map(function (e) { return e.title; }).join(" / ")]); });
    });
    return out;
  }
  var api = { monthsOf: monthsOf, dateOf: dateOf, parseEvents: parseEvents, build: build, toCsvRows: toCsvRows, WD: WD };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Gyouji = api;
})(typeof window !== "undefined" ? window : globalThis);
