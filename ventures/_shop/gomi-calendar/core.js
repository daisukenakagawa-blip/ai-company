/* ごみ出しカレンダー：収集日の決まりの読み取りと、日ごとの割り当て。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var DAY = 86400000, WD = "日月火水木金土";
  function dn(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / DAY); }
  function ymd(n) { var t = new Date(n * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; }
  // 日本の祝日（国民の祝日に関する法律の規則から計算。春分・秋分の日は計算式。対象 2020〜2099 年）
  function nthMon(y, m, k) { var w = ymd(dn(y, m, 1)).w; return 1 + ((8 - w) % 7) + (k - 1) * 7; }
  function shunbun(y) { return Math.floor(20.8431 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4)); }
  function shubun(y) { return Math.floor(23.2488 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4)); }
  var hc = {};
  function holidays(y) {
    if (hc[y]) return hc[y];
    var h = {}, add = function (m, d, s) { h[dn(y, m, d)] = s; };
    add(1, 1, "元日"); add(1, nthMon(y, 1, 2), "成人の日"); add(2, 11, "建国記念の日"); add(2, 23, "天皇誕生日"); add(3, shunbun(y), "春分の日"); add(4, 29, "昭和の日");
    add(5, 3, "憲法記念日"); add(5, 4, "みどりの日"); add(5, 5, "こどもの日"); add(7, nthMon(y, 7, 3), "海の日"); add(8, 11, "山の日"); add(9, nthMon(y, 9, 3), "敬老の日");
    add(9, shubun(y), "秋分の日"); add(10, nthMon(y, 10, 2), "スポーツの日"); add(11, 3, "文化の日"); add(11, 23, "勤労感謝の日");
    var ks = Object.keys(h).map(Number).sort(function (a, b) { return a - b; });
    for (var i = 0; i + 1 < ks.length; i++) if (ks[i + 1] - ks[i] === 2 && !h[ks[i] + 1] && ymd(ks[i] + 1).w !== 0) h[ks[i] + 1] = "国民の休日";
    Object.keys(h).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) { if (ymd(k).w === 0) { var n = k + 1; while (h[n]) n++; h[n] = "振替休日"; } });
    hc[y] = h; return h;
  }
  function holidayName(n) { var y = ymd(n).y; return y < 2020 || y > 2099 ? null : holidays(y)[n] || null; }
  function wdays(s) { var r = []; (s.match(/[日月火水木金土]/g) || []).forEach(function (c) { var w = WD.indexOf(c); if (r.indexOf(w) < 0) r.push(w); }); return r.sort(); }
  // 期間（months＝[{y,m}...]）の中で「月/日」を通し日数に。年のない日付は期間の中の年にする
  function md(m, d, months, y) {
    if (y) return ymd(dn(y, m, d)).m === m ? dn(y, m, d) : null;
    for (var i = 0; i < months.length; i++) if (months[i].m === m) { var n = dn(months[i].y, m, d); return ymd(n).m === m ? n : null; }
    return null;
  }
  function dates(s, months) {   // 「1/15、2/12」「2027/1/15」「1月15日」
    var out = [], re = /(?:(\d{4})[\/\-.年])?(\d{1,2})[\/\-.月](\d{1,2})日?/g, mm;
    while ((mm = re.exec(s))) { var n = md(+mm[2], +mm[3], months, mm[1] ? +mm[1] : null); if (n === null) return null; out.push(n); }
    return out;
  }
  // 収集日の決まり。{ weekly:[曜日] } / { nth:[第k], w:[曜日] } / { every2:曜日, from:通し日数 } / { dates:[通し日数] } / null
  function parseRule(s, months) {
    s = C.nfkc(s).replace(/\s+/g, "").replace(/曜日?/g, "");
    if (!s) return null;
    var mm;
    if (/^(?:\d{4}[\/\-.年])?\d{1,2}[\/\-.月]\d{1,2}日?([、,・\/と](?:\d{4}[\/\-.年])?\d{1,2}[\/\-.月]\d{1,2}日?)*$/.test(s)) { var ds = dates(s, months); return ds && ds.length ? { dates: ds } : null; }
    if ((mm = s.match(/^隔週([日月火水木金土])(.*)$/))) {
      var f = dates(mm[2], months); if (!f || f.length !== 1 || ymd(f[0]).w !== WD.indexOf(mm[1])) return null;
      return { every2: WD.indexOf(mm[1]), from: f[0] };
    }
    s = s.replace(/^(毎月|毎週|毎)/, "");
    if ((mm = s.match(/^((?:第?[1-5][、,・と及]?)+)([日月火水木金土・、,と]+)$/))) {
      var ks = []; (mm[1].match(/[1-5]/g) || []).forEach(function (k) { k = +k; if (ks.indexOf(k) < 0) ks.push(k); });
      var w = wdays(mm[2]); return ks.length && w.length ? { nth: ks.sort(), w: w } : null;
    }
    if (/^[日月火水木金土・、,と]+$/.test(s)) return { weekly: wdays(s) };
    return null;
  }
  function ruleText(r) {
    if (r.weekly) return "毎週 " + r.weekly.map(function (w) { return WD[w]; }).join("・");
    if (r.nth) return r.nth.map(function (k) { return "第" + k; }).join("・") + " " + r.w.map(function (w) { return WD[w]; }).join("・");
    if (r.every2 != null) return "隔週 " + WD[r.every2] + "（" + ymd(r.from).m + "/" + ymd(r.from).d + "から）";
    return r.dates.map(function (n) { var t = ymd(n); return t.m + "/" + t.d; }).join("・");
  }
  function hits(r, n) {
    var t = ymd(n);
    if (r.weekly) return r.weekly.indexOf(t.w) >= 0;
    if (r.nth) return r.w.indexOf(t.w) >= 0 && r.nth.indexOf(Math.floor((t.d - 1) / 7) + 1) >= 0;
    if (r.every2 != null) return t.w === r.every2 && n >= r.from && (n - r.from) % 14 === 0;
    return r.dates.indexOf(n) >= 0;
  }
  function window12(year, start, count) { var r = []; for (var i = 0; i < (count || 12); i++) { var m = start + i; r.push({ y: year + Math.floor((m - 1) / 12), m: (m - 1) % 12 + 1 }); } return r; }
  // 1行＝種類,収集日,メモ
  function parseCats(text, months) {
    var rows = C.parseTable(String(text || "").replace(/，/g, ",")), out = [], bad = [];
    if (rows.length && /^(種類|分別|ごみ|ゴミ|品目|区分)/.test(C.clean(rows[0][0])) && /^(収集日|曜日|日|いつ|収集)/.test(C.clean(rows[0][1] || ""))) rows = rows.slice(1);
    rows.forEach(function (r) {
      var name = C.clean(r[0]), rs = C.clean(r[1]), memo = C.clean(r[2]);
      if (!name && !rs) return;
      if (!name) { bad.push("「" + rs + "」：ごみの種類の名前がありません"); return; }
      var rule = parseRule(rs, months);
      if (!rule) { bad.push("「" + name + "」：収集日「" + (rs || "（空）") + "」を読めません。例：月・木／第2・第4 水／隔週 水 1/13／1/15・2/12"); return; }
      out.push({ name: name, rule: rule, ruleText: ruleText(rule), memo: memo });
    });
    return { cats: out, bad: bad };
  }
  // 収集しない日：「12/31〜1/3」「1/1」を1行または「、」区切りで
  function parseOff(text, months) {
    var out = {}, bad = [];
    C.nfkc(String(text || "")).split(/[\n、,]+/).map(function (x) { return x.replace(/\s+/g, ""); }).filter(Boolean).forEach(function (x) {
      var p = x.split(/[〜~～ー\-]{1}(?=\d)/);
      if (p.length === 2 && /^\d{1,2}[\/.月]\d{1,2}日?$/.test(p[0])) {
        var a = dates(p[0], months), b = dates(p[1], months);
        if (!a || !b || a.length !== 1 || b.length !== 1) { bad.push(x); return; }
        var s = a[0], e = b[0], spans = [[s, e]];
        if (e < s) { var t1 = ymd(s), t2 = ymd(e); spans = [[dn(t1.y - 1, t1.m, t1.d), e], [s, dn(t2.y + 1, t2.m, t2.d)]]; }   // 年をまたぐ（12/31〜1/3）：期間の始めと終わりの両方に
        if (spans.some(function (sp) { return sp[1] - sp[0] > 60; })) { bad.push(x); return; }
        spans.forEach(function (sp) { for (var n = sp[0]; n <= sp[1]; n++) out[n] = true; }); return;
      }
      var d = dates(x, months); if (!d || !d.length) { bad.push(x); return; } d.forEach(function (n) { out[n] = true; });
    });
    return { off: out, bad: bad };
  }
  // 追加の収集日：「1/4,燃えるごみ」
  function parseExtra(text, months, cats) {
    var out = {}, bad = [];
    C.parseTable(String(text || "")).forEach(function (r) {
      var d = dates(C.nfkc(r[0] || ""), months), name = C.clean(r[1]), ci = -1;
      cats.forEach(function (c, i) { if (ci < 0 && c.name === name) ci = i; });
      if (!d || d.length !== 1 || ci < 0) { bad.push(r.join(",")); return; }
      (out[d[0]] = out[d[0]] || []).push(ci);
    });
    return { extra: out, bad: bad };
  }
  function build(o) {
    var months = window12(o.year, o.start, o.count), res = [];
    months.forEach(function (ym) {
      var days = [], last = ymd(dn(ym.y, ym.m + 1 > 12 ? 1 : ym.m + 1, 1) - 1).d, first = dn(ym.y, ym.m, 1);
      if (ym.m === 12) last = 31;
      for (var d = 1; d <= last; d++) {
        var n = first + d - 1, t = ymd(n), hol = holidayName(n), off = !!(o.off && o.off[n]) || (o.skipHoliday && !!hol), items = [];
        if (!off) o.cats.forEach(function (c, i) { if (hits(c.rule, n)) items.push(i); });
        ((o.extra && o.extra[n]) || []).forEach(function (i) { if (items.indexOf(i) < 0) items.push(i); });
        days.push({ n: n, d: d, w: t.w, hol: hol, off: off && !(o.extra && o.extra[n]), items: items.sort(function (a, b) { return a - b; }) });
      }
      res.push({ y: ym.y, m: ym.m, days: days });
    });
    return res;
  }
  function count(cal, ncat) { var c = []; for (var i = 0; i < ncat; i++) c.push(0); cal.forEach(function (m) { m.days.forEach(function (d) { d.items.forEach(function (i) { c[i]++; }); }); }); return c; }
  var api = { dn: dn, ymd: ymd, WD: WD, holidayName: holidayName, parseRule: parseRule, ruleText: ruleText, window12: window12, parseCats: parseCats, parseOff: parseOff, parseExtra: parseExtra, build: build, count: count };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Gomi = api;
})(this);
