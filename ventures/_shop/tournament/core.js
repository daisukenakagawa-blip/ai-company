/* トーナメント表の作成：参加者の表から、シード・不戦勝（1回戦なし）・同じ所属の1回戦の対戦を避けるくじ・試合番号・
   3位決定戦・コートと時刻の割り当てを決める。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  var MAX = 64;
  // 文字列 → 32bit の種（同じ番号なら同じくじ）
  function seedOf(t) { t = clean(t); var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pow2(n) { var s = 2; while (s < n) s *= 2; return s; }
  // 枠の上から順のシード番号（8 なら 1,8,4,5,2,7,3,6）。1番と2番は決勝まで当たらない
  function seedOrder(S) {
    var o = [1];
    while (o.length < S) { var m = o.length * 2 + 1, n = []; o.forEach(function (x) { n.push(x, m - x); }); o = n; }
    return o;
  }
  // 見出しから列を選ぶ
  function columns(head) {
    var map = {};
    head.forEach(function (h, i) {
      h = clean(h);
      if (map.seed == null && /シード|seed|第.*シード/i.test(h)) { map.seed = i; return; }
      if (map.org == null && /所属|チーム|団体|学校|クラブ|クラス|部署|会社|支部|道場|地区/.test(h)) { map.org = i; return; }
      if (map.name == null && /名前|氏名|選手|参加者|ペア|出場|名$|チーム名/.test(h)) { map.name = i; return; }
    });
    return map;
  }
  function looksHead(r) { return r.some(function (c) { return /名前|氏名|選手|参加者|所属|チーム|シード|団体/.test(clean(c)); }); }
  // 表 → 参加者 [{name, org, seed, row}]
  function parse(rows) {
    var warn = [], list = [], map = { name: 0 }, start = 0;
    if (rows.length && looksHead(rows[0])) { map = columns(rows[0]); start = 1; if (map.name == null) { map.name = [0, 1, 2].filter(function (i) { return i !== map.org && i !== map.seed; })[0]; } }
    else if (rows.length && rows[0].length > 1) map = { name: 0, org: 1 };
    var seen = {};
    for (var r = start; r < rows.length; r++) {
      var row = rows[r], name = clean(row[map.name]);
      if (!name) continue;
      var org = map.org != null ? clean(row[map.org]) : "", sv = map.seed != null ? clean(row[map.seed]).replace(/^第|シード$|番$/g, "") : "", seed = null;
      if (sv) { if (/^\d+$/.test(sv) && +sv >= 1) seed = +sv; else warn.push((r + 1) + " 行目のシード「" + sv + "」を読めないので、シードなしにしました（1・2・3 のような数で書いてください）。"); }
      var key = name + "\u0000" + org;
      if (seen[key]) warn.push("「" + name + "」が " + seen[key] + " 行目と " + (r + 1) + " 行目の2回入っています（別の人なら、所属か名前で区別してください）。");
      else seen[key] = r + 1;
      list.push({ name: name, org: org, seed: seed, row: r + 1 });
    }
    // シード番号の重なり・飛び
    var used = {};
    list.filter(function (p) { return p.seed; }).sort(function (a, b) { return a.seed - b.seed || a.row - b.row; }).forEach(function (p) {
      if (used[p.seed]) { warn.push("シード " + p.seed + " が2人（" + used[p.seed] + "・" + p.name + "）にあります。後の人はシードの次の番号にしました。"); }
      used[p.seed] = used[p.seed] || p.name;
    });
    if (list.length > MAX) { warn.push(MAX + " 人（組）までです。最初の " + MAX + " 人で作りました（表には " + list.length + " 人）。"); list = list.slice(0, MAX); }
    return { list: list, map: map, warn: warn };
  }
  // 同じ所属の1回戦の対戦の数
  function sameOrgPairs(slots) {
    var n = 0;
    for (var i = 0; i < slots.length; i += 2) { var a = slots[i], b = slots[i + 1]; if (a && b && a.org && a.org === b.org) n++; }
    return n;
  }
  // 参加者を枠に並べる。o.draw："order"＝表の順 ／ "lot"＝くじ（o.seedText）。o.avoid＝同じ所属を1回戦で当てない
  function place(list, o) {
    o = o || {};
    var n = list.length, S = pow2(Math.max(2, n)), order = seedOrder(S);
    // シードの人を先に、番号の順に（重なりは表の順）
    var seeded = list.filter(function (p) { return p.seed; }).sort(function (a, b) { return a.seed - b.seed || a.row - b.row; });
    var rest = list.filter(function (p) { return !p.seed; });
    var tries = 1, best = null, r = rng(seedOf(o.seedText || "0"));
    if (o.draw === "lot") tries = o.avoid ? 400 : 1;
    for (var t = 0; t < tries; t++) {
      var R = rest.slice();
      if (o.draw === "lot") for (var i = R.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = R[i]; R[i] = R[j]; R[j] = x; }
      var bySeed = seeded.concat(R); // シード番号 1..n の人
      var slots = order.map(function (sn) { return sn <= n ? bySeed[sn - 1] : null; });
      var bad = o.avoid ? sameOrgPairs(slots) : 0;
      if (!best || bad < best.bad) best = { slots: slots, bad: bad };
      if (bad === 0) break;
    }
    return { S: S, slots: best.slots, sameOrg: sameOrgPairs(best.slots) };
  }
  // 試合を作る。matches：{no, round, a, b}（a・b は {p} 参加者 か {m} 試合の番号）。不戦勝は試合にしない
  function bracket(P, o) {
    o = o || {};
    var S = P.S, R = Math.round(Math.log(S) / Math.LN2), matches = [], no = 0;
    // 1回戦の枠 → 葉
    var level = [];
    for (var i = 0; i < S; i += 2) {
      var a = P.slots[i], b = P.slots[i + 1];
      if (a && b) level.push({ kind: "m", round: 1, a: { p: a }, b: { p: b }, i: i });
      else if (a || b) level.push({ kind: "p", p: a || b, bye: true, i: i });
      else level.push({ kind: "x", i: i });
    }
    var levels = [level];
    for (var rd = 2; rd <= R; rd++) {
      var prev = levels[levels.length - 1], cur = [];
      for (var k = 0; k < prev.length; k += 2) {
        var x = prev[k], y = prev[k + 1];
        if (x.kind === "x") cur.push(y.kind === "x" ? { kind: "x" } : y); else if (y.kind === "x") cur.push(x);
        else cur.push({ kind: "m", round: rd, a: x, b: y });
      }
      levels.push(cur);
    }
    // 試合番号：回戦ごとに上から
    var all = [];
    function walk(nd) { if (nd.kind !== "m") return; walk(nd.a); walk(nd.b); all.push(nd); }
    var root = levels[levels.length - 1][0]; walk(root);
    // 同じ回戦の中は上からの順（walk は上の枝から先に回る）
    var byRound = {};
    all.forEach(function (m) { (byRound[m.round] = byRound[m.round] || []).push(m); });
    var rounds = Object.keys(byRound).map(Number).sort(function (a, b) { return a - b; });
    rounds.forEach(function (rd) { byRound[rd].forEach(function (m) { m.no = ++no; matches.push(m); }); });
    var third = null;
    if (o.third && root && root.kind === "m" && root.a.kind === "m" && root.b.kind === "m") {
      third = { kind: "m", third: true, round: root.round, a: { loser: root.a }, b: { loser: root.b } };
      // 3位決定戦は決勝の前
      matches.splice(matches.length - 1, 0, third);
      matches.forEach(function (m, i) { m.no = i + 1; });
    }
    var finalRound = root && root.kind === "m" ? root.round : 0;
    matches.forEach(function (m) { m.label = m.third ? "3位決定戦" : roundName(m.round, finalRound); });
    return { root: root, matches: matches, levels: levels, third: third, rounds: finalRound };
  }
  function roundName(rd, fin) {
    if (rd === fin) return "決勝";
    if (rd === fin - 1) return "準決勝";
    if (rd === fin - 2 && fin >= 4) return "準々決勝";
    return rd + "回戦";
  }
  function sideText(s) {
    if (s.p) return s.p.name + (s.p.org ? "（" + s.p.org + "）" : "");
    if (s.loser) return "第" + s.loser.no + "試合の敗者";
    if (s.kind === "m") return "第" + s.no + "試合の勝者";
    if (s.kind === "p") return s.p.name + (s.p.org ? "（" + s.p.org + "）" : "");
    return "";
  }
  // コートと時刻：試合番号の順に、前の試合が終わっていて一番早く空くコートへ。o.courts, o.start "9:00", o.dur 分, o.gap 分
  function schedule(B, o) {
    var courts = Math.max(1, Math.min(32, o.courts | 0 || 1)), dur = Math.max(1, +o.dur || 20), gap = Math.max(0, +o.gap || 0);
    var m0 = /^(\d{1,2})[:：時](\d{0,2})/.exec(clean(o.start || "")), st = m0 ? (+m0[1]) * 60 + (+m0[2] || 0) : null;
    var free = []; for (var c = 0; c < courts; c++) free.push(0);
    B.matches.forEach(function (m) {
      var ready = 0;
      [m.a, m.b].forEach(function (s) { var f = s.kind === "m" ? s : s.loser ? s.loser : null; if (f && f._end != null) ready = Math.max(ready, f._end + gap); });
      var bi = 0, bs = Infinity;
      for (var c = 0; c < courts; c++) { var s0 = Math.max(free[c], ready); if (s0 < bs) { bs = s0; bi = c; } }
      m.court = bi + 1; m._start = bs; m._end = bs + dur; free[bi] = m._end;
      m.time = st == null ? "" : hm(st + bs);
    });
    var end = Math.max.apply(null, free);
    return { courts: courts, endText: st == null ? "" : hm(st + end), minutes: end };
  }
  function hm(t) { t = Math.round(t); return Math.floor(t / 60) % 24 + ":" + ("0" + t % 60).slice(-2); }
  function csv(B) {
    var q = function (v) { v = String(v == null ? "" : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var L = [["試合番号", "回戦", "コート", "予定時刻", "対戦（左・上）", "対戦（右・下）", "勝者", "スコア"]];
    B.matches.forEach(function (m) { L.push([m.no, m.label, m.court || "", m.time || "", sideText(m.a), sideText(m.b), "", ""]); });
    return "\ufeff" + L.map(function (r) { return r.map(q).join(","); }).join("\r\n") + "\r\n";
  }
  var api = { MAX: MAX, clean: clean, seedOf: seedOf, rng: rng, pow2: pow2, seedOrder: seedOrder, columns: columns, parse: parse, place: place, bracket: bracket, schedule: schedule, sideText: sideText, sameOrgPairs: sameOrgPairs, roundName: roundName, csv: csv };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Tour = api;
})(this);
