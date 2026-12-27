/* ボウリング大会の成績表：参加者のゲームごとのスコアから、ハンデ（表の値・アベレージから・女性ハンデ）を足した個人の順位、
   ハイゲーム・ハイシリーズ・ブービー・飛び賞、チームの順位を出す。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  function columns(head) {
    var m = { games: [] };
    head.forEach(function (h, i) {
      var c = clean(h), g;
      if ((g = c.match(/^(?:第?\s*(\d+)\s*(?:G|ゲーム|ゲーム目)|G\s*(\d+)|(\d+)\s*投目)$/i))) { m.games.push({ i: i, no: +(g[1] || g[2] || g[3]) }); return; }
      if (m.avg == null && /アベ|平均|AVG|アベレージ/i.test(c)) { m.avg = i; return; }
      if (m.hc == null && /ハンデ|ハンディ|HDCP|HC/i.test(c)) { m.hc = i; return; }
      if (m.sex == null && /性別|男女/.test(c)) { m.sex = i; return; }
      if (m.team == null && /チーム|組|部署|所属|班|レーン/.test(c)) { m.team = i; return; }
      if (m.no == null && /番号|No\.?$/i.test(c)) { m.no = i; return; }
      if (m.note == null && /備考|欠席|状態/.test(c)) { m.note = i; return; }
      if (m.name == null && /名前|氏名|選手|参加者/.test(c)) { m.name = i; return; }
    });
    m.games.sort(function (a, b) { return a.no - b.no; });
    if (m.name == null) m.name = [0, 1].filter(function (i) { return !m.games.some(function (g) { return g.i === i; }) && i !== m.no; })[0];
    return m;
  }
  function score(s) { s = clean(s).replace(/点$/, ""); if (!s) return null; if (!/^\d{1,3}$/.test(s)) return NaN; var v = +s; return v <= 300 ? v : NaN; }
  function isFemale(s) { return /^(女|女性|F|female|W|レディース)$/i.test(clean(s)); }
  // o: { mode: "none"|"table"|"avg", base, pct, cap, lady }  1ゲームあたりのハンデ
  function hdcp(p, o) {
    var h = 0;
    if (o.mode === "table" && p.hcIn != null) h = p.hcIn;
    else if (o.mode === "avg" && p.avg != null) h = Math.max(0, Math.floor((o.base - p.avg) * o.pct / 100));
    if (o.cap != null && o.cap >= 0 && o.mode !== "table") h = Math.min(h, o.cap);
    if (o.lady && p.female) h += o.lady;
    return h;
  }
  function parse(rows, o) {
    o = o || {};
    var warn = [], list = [];
    if (!rows.length) return { list: list, warn: warn, games: 0, hasTeam: false };
    var m = columns(rows[0]), G = m.games.length;
    if (!G) warn.push("見出しに「1G」「2G」（または「1ゲーム」「第1ゲーム」）のようなスコアの列が見つかりません。");
    for (var r = 1; r < rows.length; r++) {
      var row = rows[r], name = clean(row[m.name]);
      if (!name) continue;
      var p = { row: r + 1, name: name, no: m.no != null ? clean(row[m.no]) : "", team: m.team != null ? clean(row[m.team]) : "", female: m.sex != null && isFemale(row[m.sex]), s: [], avg: null, hcIn: null, out: "" };
      if (m.avg != null) { var a = parseFloat(clean(row[m.avg])); if (isFinite(a)) p.avg = a; }
      if (m.hc != null) { var hv = parseFloat(clean(row[m.hc])); if (isFinite(hv)) p.hcIn = Math.max(0, Math.round(hv)); }
      var note = m.note != null ? clean(row[m.note]) : "";
      m.games.forEach(function (g, k) {
        var v = score(row[g.i]);
        if (v !== v) { warn.push((r + 1) + " 行目（" + name + "）の " + (k + 1) + "ゲーム目「" + clean(row[g.i]) + "」は 0〜300 の数ではないので、投げていない扱いにしました。"); v = null; }
        p.s.push(v);
      });
      var n = p.s.filter(function (v) { return v != null; }).length;
      if (/欠席|欠場|棄権|不参加/.test(note) || n === 0) p.out = /棄権/.test(note) ? "棄権" : "欠席";
      else if (n < G) { p.part = true; warn.push((r + 1) + " 行目（" + name + "）は " + G + " ゲームのうち " + n + " ゲームだけです（合計は投げた分だけ。順位の下に「途中まで」として並べます）。"); }
      list.push(p);
    }
    if (o.mode === "avg" && list.some(function (p) { return p.avg == null && !p.out; })) warn.push("アベレージの列が空の人は、ハンデを 0 にしました（女性ハンデは足します）。");
    return { list: list, warn: warn, games: G, hasTeam: m.team != null };
  }
  function calc(list, o) {
    list.forEach(function (p) {
      var ss = p.s.filter(function (v) { return v != null; });
      p.h = hdcp(p, o); p.n = ss.length;
      p.scratch = ss.reduce(function (a, b) { return a + b; }, 0);
      p.total = p.scratch + p.h * p.n;
      p.hg = ss.length ? Math.max.apply(null, ss) : 0;
      p.ave = ss.length ? p.scratch / ss.length : 0;
    });
    return list;
  }
  // 並べる：合計の大きい順。同点は tie="hg"（ハンデの少ない人→ハイゲーム）か "same"（同じ順位）
  function rank(list, o) {
    var ok = list.filter(function (p) { return !p.out && !p.part; });
    ok.sort(function (a, b) { return b.total - a.total || (o.tie === "same" ? 0 : (a.h - b.h || b.hg - a.hg)) || a.row - b.row; });
    var out = [];
    ok.forEach(function (p, i) {
      var prev = out[i - 1], same = prev && prev.p.total === p.total && (o.tie === "same" || (prev.p.h === p.h && prev.p.hg === p.hg));
      out.push({ p: p, rank: same ? prev.rank : i + 1 });
    });
    return out;
  }
  // 賞：優勝〜指定の順位、ブービー（下から2番目）・ブービーメーカー（最下位）、飛び賞（順位の一覧）、ハイゲーム・ハイシリーズ（スクラッチ、男女別も）
  function prizes(R, list, o) {
    var out = [], n = R.length;
    function at(k, label) { R.filter(function (x) { return x.rank === k; }).forEach(function (x) { out.push({ prize: label, p: x.p, val: x.p.total + "（" + x.rank + "位）" }); }); }
    var names = ["優勝", "準優勝", "3位"];
    for (var k = 1; k <= Math.min(o.top || 3, n); k++) at(k, names[k - 1] || k + "位");
    (o.tobi || []).forEach(function (k) { if (k > (o.top || 3) && k <= n - 2) at(k, "飛び賞（" + k + "位）"); });
    if (o.booby && n >= 5) { var last = R[n - 1].rank, bb = R.filter(function (x) { return x.rank < last; }).pop(); if (bb && bb.rank > (o.top || 3)) at(bb.rank, "ブービー賞"); at(last, "ブービーメーカー賞"); }
    var pl = list.filter(function (p) { return !p.out && p.n; });
    function high(key, label, sub) {
      var xs = sub ? pl.filter(sub) : pl; if (!xs.length) return;
      var mx = Math.max.apply(null, xs.map(function (p) { return p[key]; }));
      xs.filter(function (p) { return p[key] === mx; }).forEach(function (p) { out.push({ prize: label, p: p, val: String(mx) }); });
    }
    if (o.hg) {
      if (o.bySex && pl.some(function (p) { return p.female; }) && pl.some(function (p) { return !p.female; })) {
        high("hg", "ハイゲーム（男性）", function (p) { return !p.female; }); high("hg", "ハイゲーム（女性）", function (p) { return p.female; });
        high("scratch", "ハイシリーズ（男性）", function (p) { return !p.female && !p.part; }); high("scratch", "ハイシリーズ（女性）", function (p) { return p.female && !p.part; });
      } else { high("hg", "ハイゲーム"); high("scratch", "ハイシリーズ", function (p) { return !p.part; }); }
    }
    return out;
  }
  // チーム：メンバーの合計（ハンデ込み）。avg=true なら1人あたりの平均で比べる（人数が違うとき）
  function teams(list, avg) {
    var T = {}, order = [];
    list.forEach(function (p) { if (!p.team || p.out) return; if (!T[p.team]) { T[p.team] = { team: p.team, m: [], total: 0, scratch: 0 }; order.push(p.team); } var t = T[p.team]; t.m.push(p); t.total += p.total; t.scratch += p.scratch; });
    var xs = order.map(function (k) { var t = T[k]; t.score = avg ? t.total / t.m.length : t.total; return t; });
    xs.sort(function (a, b) { return b.score - a.score; });
    xs.forEach(function (t, i) { t.rank = i && xs[i - 1].score === t.score ? xs[i - 1].rank : i + 1; });
    return xs;
  }
  function csv(R, list, G) {
    function q(s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
    var h = ["順位", "番号", "名前", "チーム"]; for (var k = 1; k <= G; k++) h.push(k + "G"); h = h.concat(["スクラッチ", "ハンデ(1G)", "合計", "アベレージ", "ハイゲーム"]);
    var L = [h.join(",")];
    function line(rk, p) { return [rk, p.no, p.name, p.team].concat(p.s.map(function (v) { return v == null ? "" : v; })).concat([p.scratch, p.h, p.total, p.n ? (Math.round(p.ave * 10) / 10) : "", p.hg]).map(q).join(","); }
    R.forEach(function (x) { L.push(line(x.rank, x.p)); });
    list.filter(function (p) { return p.part; }).forEach(function (p) { L.push(line("途中まで", p)); });
    list.filter(function (p) { return p.out; }).forEach(function (p) { L.push([p.out, p.no, p.name, p.team].map(q).join(",")); });
    return "\ufeff" + L.join("\r\n") + "\r\n";
  }
  var api = { parse: parse, calc: calc, rank: rank, prizes: prizes, teams: teams, csv: csv, hdcp: hdcp, score: score };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Bowl = api;
})(this);
