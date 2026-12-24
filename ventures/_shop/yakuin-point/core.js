/* PTA・子ども会の役員ポイントの集計：役職の履歴からポイントを数え、残りの年数と合わせて候補の順に並べ、決まった数のくじを引く。
   ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  var SCHOOL = { sho: { n: "小学校", max: 6 }, chu: { n: "中学校", max: 3 }, en: { n: "幼稚園・保育園（年少〜年長）", max: 3 } };
  var DEFAULT_POINTS = "本部役員（会長・副会長）=3\n委員長=3\n副委員長=2\n書記=2\n会計=2\n委員=1\n学級委員=1\n係=1";
  // 「役職=点」の行。点の無い行・読めない行は知らせる
  function pointTable(text) {
    var out = [], warn = [];
    String(text || "").split(/\n/).forEach(function (line, i) {
      line = clean(line); if (!line) return;
      var m = line.match(/^(.+?)\s*[=＝:：]\s*(\d+(?:\.\d+)?)\s*(?:点|ポイント|pt)?$/);
      if (!m) { warn.push("ポイント表の " + (i + 1) + " 行目「" + line + "」を読めませんでした（「委員長=3」の形で書いてください）。"); return; }
      // 「本部役員（会長・副会長）」は括弧の中の名前でも当たるようにする
      var keys = [m[1]], inner = m[1].match(/^(.+?)[(（](.+)[)）]$/);
      if (inner) { keys = [inner[1]].concat(inner[2].split(/[・、,\/]/).map(clean).filter(Boolean)); }
      keys.forEach(function (k) { out.push({ key: clean(k), label: m[1], pt: +m[2] }); });
    });
    out.sort(function (a, b) { return b.key.length - a.key.length; });
    return { rules: out, warn: warn };
  }
  // 役職の名前 → 点（長い名前から当てる：「副委員長」は「委員長」より先）
  function pointOf(role, rules, def) {
    role = clean(role);
    for (var i = 0; i < rules.length; i++) if (role.indexOf(rules[i].key) >= 0) return { pt: rules[i].pt, known: true };
    return { pt: def, known: false };
  }
  var YEAR_HEAD = /^(?:(20\d\d)|(?:令和|R)\s*(\d+|元))\s*(?:年度?)?$/;
  function columns(head) {
    var map = { years: [] };
    head.forEach(function (h, i) {
      h = clean(h);
      var y = h.match(YEAR_HEAD);
      if (y) { map.years.push({ i: i, y: y[1] ? +y[1] : 2018 + (y[2] === "元" ? 1 : +y[2]) }); return; }
      if (map.name == null && /家庭|氏名|名前|保護者|世帯|児童|生徒|園児|子ども|お子/.test(h) && !/人数|学年|数$/.test(h)) { map.name = i; return; }
      if (map.grade == null && /学年|クラス|年齢/.test(h)) { map.grade = i; return; }
      if (map.kids == null && /人数|子.*数|兄弟|きょうだい/.test(h)) { map.kids = i; return; }
      if (map.exempt == null && /免除|対象外|除外/.test(h)) { map.exempt = i; return; }
      if (map.hist == null && /履歴|経験|役職|役員|係|担当|実績/.test(h)) { map.hist = i; return; }
      if (map.memo == null && /メモ|備考/.test(h)) { map.memo = i; return; }
    });
    return map;
  }
  // 学年：「小3」「3年」「3」「年中」「中2」→ 学校の中の何年目か
  function grade(s, kind) {
    s = clean(s); if (!s) return null;
    if (/年少/.test(s)) return 1; if (/年中/.test(s)) return 2; if (/年長/.test(s)) return 3;
    var m = s.match(/(\d+)/); if (!m) return null;
    var g = +m[1], max = SCHOOL[kind].max;
    return g >= 1 && g <= max ? g : null;
  }
  // 履歴のセル：「2024 広報委員; 2025 学級委員長」→ [{y, role}]
  function hist(s) {
    s = clean(s); if (!s || /^(なし|無し|-|ー|—|未経験)$/.test(s)) return [];
    return s.split(/[;；、,，\/／|｜\n]+/).map(clean).filter(Boolean).map(function (x) {
      var m = x.match(/^(?:(20\d\d)|(?:令和|R)\s*(\d+|元))\s*(?:年度?)?\s*[:：]?\s*(.+)$/);
      return m ? { y: m[1] ? +m[1] : 2018 + (m[2] === "元" ? 1 : +m[2]), role: clean(m[3]) } : { y: null, role: x };
    });
  }
  function yes(s) { s = clean(s); return !!s && !/^(なし|無し|no|×|x|-|ー|0|いいえ)$/i.test(s); }
  // opt: { kind, req, perKid, def, next（来年度の役員を決める）, points（ポイント表の文字） }
  function parse(rows, opt) {
    var warn = [], P = pointTable(opt.points), unknown = {};
    warn = warn.concat(P.warn);
    if (!rows.length) return { list: [], warn: ["表が空です。"], unknown: [] };
    var map = columns(rows[0]);
    if (map.name == null) { warn.push("見出しの行に「家庭」「氏名」「名前」などの列が見つからないため、1列目を名前として読みました。"); map.name = 0; }
    if (map.hist == null && !map.years.length) warn.push("役職の履歴の列（「経験した役職」や「2024年度」などの年度の列）が見つかりません。全員を0ポイントとして数えました。");
    var max = SCHOOL[opt.kind].max, list = [];
    rows.slice(1).forEach(function (r, ri) {
      var name = clean(r[map.name]); if (!name) return;
      var h = map.hist != null ? hist(r[map.hist]) : [];
      map.years.forEach(function (c) { hist(r[c.i]).forEach(function (x) { h.push({ y: c.y, role: x.role }); }); });
      var pts = 0;
      h.forEach(function (x) { var p = pointOf(x.role, P.rules, opt.def); x.pt = p.pt; pts += p.pt; if (!p.known) unknown[x.role] = (unknown[x.role] || 0) + 1; });
      var g = map.grade != null ? grade(r[map.grade], opt.kind) : null;
      if (map.grade != null && g == null && clean(r[map.grade])) warn.push(name + "：学年「" + clean(r[map.grade]) + "」を読めませんでした（残りの年数を数えずに並べます）。");
      var kidsN = map.kids != null ? parseInt(clean(r[map.kids]).replace(/[^\d]/g, ""), 10) : 1; if (!(kidsN >= 1)) kidsN = 1;
      var need = opt.perKid ? opt.req * kidsN : opt.req;
      // 残り：来年度に決めるなら、来年度から卒業までの年数（6年生は0＝卒業）。今年度なら今年度を含める
      var left = g == null ? null : (opt.next ? max - g : max - g + 1);
      var ex = map.exempt != null && yes(r[map.exempt]);
      var st = ex ? "exempt" : left === 0 ? "grad" : pts >= need ? "done" : left === 1 ? "last" : "todo";
      list.push({ row: ri + 2, name: name, gradeText: map.grade != null ? clean(r[map.grade]) : "", g: g, left: left, kids: kidsN, need: need, pts: pts, hist: h, exp: h.length, exempt: ex, st: st, memo: map.memo != null ? clean(r[map.memo]) : "" });
    });
    // 同じ名前が2回あれば知らせる（二重の登録の疑い）
    var seen = {}; list.forEach(function (x) { seen[x.name] = (seen[x.name] || 0) + 1; });
    Object.keys(seen).forEach(function (n) { if (seen[n] > 1) warn.push("「" + n + "」が " + seen[n] + " 行あります（同じ家庭の二重の登録でないか、お確かめください）。"); });
    var uk = Object.keys(unknown);
    if (uk.length) warn.push("ポイント表に無い役職は " + opt.def + " 点として数えました：" + uk.join("・") + "（ポイント表に足すと、その点で数えます）。");
    return { list: list, warn: warn, unknown: uk };
  }
  var ORDER = { last: 0, todo: 1, done: 2, grad: 3, exempt: 4 };
  var LABEL = { last: "最後の年・未達", todo: "未達", done: "達成", grad: "卒業（対象外）", exempt: "免除" };
  // 候補の順：区分 → 残りの年数の少ない順 → 足りないポイントの多い順 → 経験の少ない順 → 表の順
  function rank(list) {
    var L = list.slice().sort(function (a, b) {
      return (ORDER[a.st] - ORDER[b.st]) || ((a.left == null ? 99 : a.left) - (b.left == null ? 99 : b.left)) || ((b.need - b.pts) - (a.need - a.pts)) || (a.exp - b.exp) || (a.row - b.row);
    });
    var n = 0; L.forEach(function (x) { x.no = (x.st === "last" || x.st === "todo") ? ++n : null; });
    return L;
  }
  function summary(L) { var s = { last: 0, todo: 0, done: 0, grad: 0, exempt: 0, never: 0 }; L.forEach(function (x) { s[x.st]++; if (!x.exp && (x.st === "last" || x.st === "todo")) s.never++; }); return s; }
  // くじ：同じ番号（種）なら誰が引いても同じ結果。対象は表の順に並べてから混ぜる
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function seedOf(s) { s = clean(s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // pool：last（最後の年・未達だけ）／todo（未達すべて）／never（未達で未経験）
  function lottery(L, pool, count, seedText) {
    var P = L.filter(function (x) { return pool === "last" ? x.st === "last" : pool === "never" ? (x.st === "last" || x.st === "todo") && !x.exp : (x.st === "last" || x.st === "todo"); }).slice().sort(function (a, b) { return a.row - b.row; });
    var r = rng(seedOf(seedText)), A = P.slice();
    for (var i = A.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = A[i]; A[i] = A[j]; A[j] = t; }
    return { pool: P, picked: A.slice(0, Math.max(0, Math.min(count, A.length))), order: A };
  }
  function csv(L) {
    var q = function (v) { v = String(v == null ? "" : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return "\ufeff" + [["候補の順", "家庭", "学年", "残りの年数", "ポイント", "必要", "足りない", "経験した役職", "区分", "メモ"]].concat(L.map(function (x) {
      return [x.no || "", x.name, x.gradeText, x.left == null ? "" : x.left, x.pts, x.need, Math.max(0, x.need - x.pts), x.hist.map(function (h) { return (h.y ? h.y + " " : "") + h.role + "(" + h.pt + ")"; }).join(" / "), LABEL[x.st], x.memo];
    })).map(function (r) { return r.map(q).join(","); }).join("\r\n") + "\r\n";
  }
  var api = { SCHOOL: SCHOOL, DEFAULT_POINTS: DEFAULT_POINTS, LABEL: LABEL, pointTable: pointTable, pointOf: pointOf, columns: columns, grade: grade, hist: hist, parse: parse, rank: rank, summary: summary, lottery: lottery, seedOf: seedOf, csv: csv, clean: clean };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Yakuin = api;
})(this);
