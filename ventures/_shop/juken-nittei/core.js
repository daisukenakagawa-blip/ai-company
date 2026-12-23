/* 受験の日程表：日付の読み取り・予定の並べ替え・重なりと入学手続の締切の確かめ。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var KINDS = [
    { k: "start", label: "出願開始", re: /出願.*開始|受付.*開始|出願開始/ },
    { k: "apply", label: "出願締切", re: /出願.*(締|しめ|〆|終了|期限)|出願締切|出願$|^出願/ },
    { k: "exam", label: "試験", re: /試験|入試|受験日|検査|面接/ },
    { k: "result", label: "合格発表", re: /発表|結果/ },
    { k: "pay", label: "入学手続締切", re: /手続|入学金|納入|延納/ }
  ];
  var WD = "日月火水木金土";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  // 見出しの行から列の役目を決める
  function columns(head) {
    var map = {};
    head.forEach(function (h, i) {
      h = clean(h);
      if (map.name == null && /学校|校名|大学|高校|中学|志望校|名前/.test(h) && !/順/.test(h)) { map.name = i; return; }
      if (map.rank == null && /順位|志望順|第.志望|優先/.test(h)) { map.rank = i; return; }
      if (map.fee == null && /^入学金$|入学金.*(額|円)|金額|費用/.test(h)) { map.fee = i; return; }
      if (map.memo == null && /メモ|備考|時間|集合|会場/.test(h)) { map.memo = i; return; }
      for (var j = 0; j < KINDS.length; j++) if (map[KINDS[j].k] == null && KINDS[j].re.test(h)) { map[KINDS[j].k] = i; return; }
    });
    return map;
  }
  // 「1/15」「2027/1/15」「1月15日(金)」「令和9年1月15日」「2/1・2/2」→ [{y,m,d}]。年が無ければ base（試験の年）から：9〜12月は前の年
  function dates(s, base) {
    s = clean(s); var out = [];
    if (!s) return out;
    s = s.replace(/令和\s*(\d+|元)\s*年/g, function (m, n) { return (2018 + (n === "元" ? 1 : +n)) + "/"; }).replace(/(\d{4})\s*年\s*/g, "$1/").replace(/\s*月\s*/g, "/").replace(/日/g, " ").replace(/[\(（][^\)）]*[\)）]/g, " ");
    var re = /(?:(\d{4})[\/\-.])?(\d{1,2})[\/\-.](\d{1,2})/g, m;
    while ((m = re.exec(s))) {
      var mo = +m[2], d = +m[3], y = m[1] ? +m[1] : (mo >= 9 ? base - 1 : base);
      if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
      var dt = new Date(Date.UTC(y, mo - 1, d)); if (dt.getUTCDate() !== d) continue;
      out.push({ y: y, m: mo, d: d });
    }
    // 「2/1・2」（2日）「2/1〜3」（3日間）のような続きの日
    var more = s.match(/(\d{1,2})[\/\-.](\d{1,2})\s*([・,、〜~])\s*(\d{1,2})(?![\/\-.\d])/);
    if (more && out.length === 1) {
      var d2 = +more[4], range = /[〜~]/.test(more[3]);
      if (d2 > out[0].d && d2 <= 31) for (var x = out[0].d + 1; x <= d2; x++) if (range || x === d2) out.push({ y: out[0].y, m: out[0].m, d: x });
    }
    return out;
  }
  function key(t) { return t.y * 10000 + t.m * 100 + t.d; }
  function fmt(t) { var w = new Date(Date.UTC(t.y, t.m - 1, t.d)).getUTCDay(); return t.m + "/" + t.d + "（" + WD[w] + "）"; }
  function num(s) { s = clean(s).replace(/[,円¥\\]/g, ""); var m = s.match(/^(\d+(?:\.\d+)?)(万)?$/); return m ? Math.round(+m[1] * (m[2] ? 10000 : 1)) : null; }
  // 表 → 学校の一覧
  function parse(rows, base) {
    var warn = [];
    if (!rows.length) return { schools: [], warn: ["表が空です。"] };
    var map = columns(rows[0]), body = rows.slice(1);
    if (map.name == null) { warn.push("「学校名」の列が見つからないため、1列目を学校名として読みました。"); map.name = 0; }
    if (map.exam == null) warn.push("「試験日」の列が見つかりません。見出しに「試験日」「入試日」などを入れてください。");
    var schools = body.map(function (r, i) {
      var s = { row: i + 2, name: clean(r[map.name]) || ("（" + (i + 2) + "行目）"), rank: map.rank != null ? (num(r[map.rank]) || null) : null, fee: map.fee != null ? num(r[map.fee]) : null, memo: map.memo != null ? clean(r[map.memo]) : "", ev: {} };
      KINDS.forEach(function (K) {
        if (map[K.k] == null) return;
        var raw = clean(r[map[K.k]]), ds = dates(raw, base);
        if (raw && !ds.length && !/^[-ー－なし不要—]+$/.test(raw)) warn.push(s.name + "：「" + K.label + "」の「" + raw + "」を日付として読めませんでした。");
        if (ds.length) s.ev[K.k] = ds;
      });
      return s;
    }).filter(function (s) { return Object.keys(s.ev).length || s.name.indexOf("（") !== 0; });
    return { schools: schools, warn: warn };
  }
  // 日付順の予定
  function events(schools) {
    var ev = [];
    schools.forEach(function (s) { KINDS.forEach(function (K) { (s.ev[K.k] || []).forEach(function (t, j, a) { ev.push({ t: t, key: key(t), school: s.name, rank: s.rank, k: K.k, label: K.label + (K.k === "exam" && a.length > 1 ? "（" + (j + 1) + "日目）" : ""), memo: K.k === "exam" ? s.memo : "" }); }); }); });
    var ord = { start: 0, apply: 1, exam: 2, result: 3, pay: 4 };
    return ev.sort(function (a, b) { return a.key - b.key || ord[a.k] - ord[b.k] || (a.rank || 99) - (b.rank || 99); });
  }
  // 確かめること
  function checks(schools, today) {
    var out = [], tk = today ? key(today) : 0;
    // 1. 同じ日に2校の試験
    var byDay = {};
    schools.forEach(function (s) { (s.ev.exam || []).forEach(function (t) { var k = key(t); (byDay[k] = byDay[k] || { t: t, list: [] }).list.push(s.name); }); });
    Object.keys(byDay).sort().forEach(function (k) { var b = byDay[k]; if (b.list.length > 1) out.push({ lv: "red", k: "clash", t: b.t, msg: fmt(b.t) + "：" + b.list.join("・") + " の試験が同じ日です（午前・午後や会場の移動ができるかを確かめてください）。" }); });
    // 2. 順位の低い学校の入学手続の締切が、順位の高い学校の合格発表より前
    var ranked = schools.filter(function (s) { return s.rank; });
    var total = 0, totalList = [];
    schools.forEach(function (lo) {
      if (!lo.rank || !lo.ev.pay) return;
      var payK = key(lo.ev.pay[0]), hit = null;
      ranked.forEach(function (hi) {
        if (hi.rank >= lo.rank || !hi.ev.result) return;
        var rk = key(hi.ev.result[hi.ev.result.length - 1]);
        if (payK < rk && (!hit || hi.rank < hit.rank)) hit = hi;
      });
      if (hit) {
        var rt = hit.ev.result[hit.ev.result.length - 1];
        out.push({ lv: "red", k: "pay", t: lo.ev.pay[0], msg: lo.name + "（第" + lo.rank + "志望）の入学手続の締切 " + fmt(lo.ev.pay[0]) + " が、" + hit.name + "（第" + hit.rank + "志望）の合格発表 " + fmt(rt) + " より前です。発表を待たずに、入学金を払うかを決める必要があります" + (lo.fee ? "（" + lo.fee.toLocaleString("ja-JP") + "円）" : "") + "。延納・返還の制度があるかを募集要項でお確かめください。" });
        if (lo.fee) { total += lo.fee; totalList.push(lo.name); }
      }
    });
    if (total) out.push({ lv: "info", k: "fee", msg: "発表の前に払う可能性のある入学金の合計：" + total.toLocaleString("ja-JP") + "円（" + totalList.join("・") + "）" });
    // 3. 日付の前後のおかしさ
    schools.forEach(function (s) {
      function first(k) { return s.ev[k] ? key(s.ev[k][0]) : null; } function last(k) { return s.ev[k] ? key(s.ev[k][s.ev[k].length - 1]) : null; }
      var pairs = [["start", "apply", "出願開始が出願締切より後"], ["apply", "exam", "出願締切が試験日より後"], ["exam", "result", "合格発表が試験日より前"], ["result", "pay", "入学手続の締切が合格発表より前"]];
      pairs.forEach(function (p) { var a = p[0] === "exam" ? last("exam") : first(p[0]), b = p[1] === "exam" ? first("exam") : first(p[1]); if (a && b && a > b) out.push({ lv: "warn", k: "order", msg: s.name + "：" + p[2] + "になっています。日付をお確かめください。" }); });
      if (!s.ev.exam) out.push({ lv: "warn", k: "noexam", msg: s.name + "：試験日がありません。" });
    });
    // 4. 今日から見た出願の締切
    if (tk) schools.forEach(function (s) {
      if (!s.ev.apply) return; var ak = key(s.ev.apply[0]), days = Math.round((Date.UTC(s.ev.apply[0].y, s.ev.apply[0].m - 1, s.ev.apply[0].d) - Date.UTC(today.y, today.m - 1, today.d)) / 864e5);
      if (ak < tk) out.push({ lv: "info", k: "past", msg: s.name + "：出願の締切 " + fmt(s.ev.apply[0]) + " を過ぎています（出願済みなら問題ありません）。" });
      else if (days <= 7) out.push({ lv: "red", k: "soon", t: s.ev.apply[0], msg: s.name + "：出願の締切 " + fmt(s.ev.apply[0]) + " まであと " + days + " 日です。" });
    });
    return out;
  }
  // 月ごとのカレンダー（予定のある月だけ）
  function months(ev) {
    var seen = {}, out = [];
    ev.forEach(function (e) { var k = e.t.y * 100 + e.t.m; if (!seen[k]) { seen[k] = 1; out.push({ y: e.t.y, m: e.t.m }); } });
    return out.map(function (M) {
      var first = new Date(Date.UTC(M.y, M.m - 1, 1)).getUTCDay(), n = new Date(Date.UTC(M.y, M.m, 0)).getUTCDate(), cells = [];
      for (var i = 0; i < first; i++) cells.push(null);
      for (var d = 1; d <= n; d++) cells.push({ d: d, ev: ev.filter(function (e) { return e.t.y === M.y && e.t.m === M.m && e.t.d === d; }) });
      while (cells.length % 7) cells.push(null);
      return { y: M.y, m: M.m, cells: cells };
    });
  }
  function csv(ev) {
    var q = function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return "\ufeff" + [["日付", "曜日", "学校", "予定", "メモ"]].concat(ev.map(function (e) { return [e.t.y + "/" + e.t.m + "/" + e.t.d, WD[new Date(Date.UTC(e.t.y, e.t.m - 1, e.t.d)).getUTCDay()], e.school, e.label, e.memo]; })).map(function (r) { return r.map(q).join(","); }).join("\r\n") + "\r\n";
  }
  var api = { KINDS: KINDS, columns: columns, dates: dates, parse: parse, events: events, checks: checks, months: months, csv: csv, fmt: fmt, key: key };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Juken = api;
})(this);
