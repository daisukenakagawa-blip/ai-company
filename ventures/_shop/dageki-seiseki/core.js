/* 少年野球・ソフトボールの個人打撃成績：試合ごとの打撃の記録の表から、1人ずつの通算・打率・出塁率・長打率とタイトル。
   ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  // 数える項目（キー・見出しの言葉）
  var F = [
    ["pa", /^(打席|打席数|PA)$/i], ["ab", /^(打数|AB)$/i], ["h", /^(安打|安打数|ヒット|H)$/i], ["d2", /^(二塁打|2塁打|二|2B)$/i], ["d3", /^(三塁打|3塁打|三|3B)$/i],
    ["hr", /^(本塁打|ホームラン|本|HR)$/i], ["rbi", /^(打点|RBI)$/i], ["r", /^(得点|R)$/i], ["bb", /^(四球|四死球のうち四球|BB|フォアボール)$/i], ["hbp", /^(死球|HBP|デッドボール)$/i],
    ["sh", /^(犠打|犠牲バント|SH)$/i], ["sf", /^(犠飛|犠牲フライ|SF)$/i], ["so", /^(三振|SO|K)$/i], ["sb", /^(盗塁|SB)$/i]
  ];
  var KEYS = F.map(function (f) { return f[0]; });
  var NAME = /^(名前|氏名|選手|選手名|なまえ)$/, NO = /^(背番号|番号|No\.?|#)$/i, GAME = /^(試合|試合名|日付|日にち|月日|対戦|相手|大会)$/, GCOUNT = /^(試合数|出場|出場試合|G)$/i;
  // rows：表（1行目は見出し）。戻り値 { players:[…], games: チームの試合数（試合の列が無ければ null）, warn:[…] }
  function parse(rows) {
    var warn = [];
    if (!rows.length) return { players: [], games: null, warn: warn };
    var h = rows[0].map(function (x) { return C.clean(x).replace(/\s/g, ""); }), col = {}, games = [];
    h.forEach(function (x, i) {
      if (col.name == null && NAME.test(x)) col.name = i;
      else if (col.no == null && NO.test(x)) col.no = i;
      else if (GAME.test(x)) games.push(i);
      else if (col.gc == null && GCOUNT.test(x)) col.gc = i;
      else F.forEach(function (f) { if (col[f[0]] == null && f[1].test(x)) col[f[0]] = i; });
    });
    if (col.name == null) { warn.push("見出しの行に「名前」（または「選手」）の列がありません"); return { players: [], games: null, warn: warn }; }
    if (col.ab == null && col.pa == null) warn.push("「打数」か「打席」の列がありません。打率を出すには「打数」が必要です");
    if (col.h == null) warn.push("「安打」の列がありません");
    var by = {}, order = [], teamGames = {};
    rows.slice(1).forEach(function (r, i) {
      var name = C.clean(r[col.name] || "");
      if (!name) return;
      var key = name.replace(/\s/g, ""), p = by[key];
      if (!p) { p = by[key] = { name: name, no: "", games: {}, gc: 0, rows: 0 }; KEYS.forEach(function (k) { p[k] = 0; }); p.has = {}; order.push(p); }
      if (col.no != null && C.clean(r[col.no] || "")) p.no = C.clean(r[col.no]);
      var gk = games.map(function (g) { return C.clean(r[g] || ""); }).join("｜");
      if (games.length && gk.replace(/｜/g, "")) { p.games[gk] = true; teamGames[gk] = true; }
      if (col.gc != null) { var gc = C.num(r[col.gc]); if (gc != null) p.gc += gc; }
      p.rows++;
      KEYS.forEach(function (k) {
        if (col[k] == null) return;
        var s = C.clean(r[col[k]] || ""); if (s === "" || s === "-" || s === "−") return;
        var v = C.num(s);
        if (v == null || v < 0 || v !== Math.floor(v)) { warn.push((i + 2) + "行目（" + name + "）の「" + h[col[k]] + "」が数ではありません：" + s); return; }
        p[k] += v; p.has[k] = true;
      });
    });
    order.forEach(function (p) {
      p.g = games.length ? Object.keys(p.games).length : (col.gc != null ? p.gc : p.rows);
      if (col.pa == null) p.pa = p.ab + p.bb + p.hbp + p.sh + p.sf;   // 打席が無ければ 打数＋四球＋死球＋犠打＋犠飛
      var xb = p.d2 + p.d3 + p.hr;
      if (xb > p.h) warn.push(p.name + "：長打（二塁打・三塁打・本塁打）の数が安打より多くなっています。「安打」には長打も含めて書いてください");
      if (p.h > p.ab) warn.push(p.name + "：安打が打数より多くなっています");
      if (p.ab + p.bb + p.hbp + p.sh + p.sf > p.pa && col.pa != null) warn.push(p.name + "：打数＋四球＋死球＋犠打＋犠飛 が打席より多くなっています");
      p.tb = p.h + p.d2 + 2 * p.d3 + 3 * p.hr;   // 塁打（安打に長打を含む書き方）
      p.avg = p.ab ? p.h / p.ab : null;
      var obd = p.ab + p.bb + p.hbp + p.sf; p.obp = obd ? (p.h + p.bb + p.hbp) / obd : null;
      p.slg = p.ab ? p.tb / p.ab : null;
      p.ops = p.obp != null && p.slg != null ? p.obp + p.slg : null;
    });
    return { players: order, games: games.length ? Object.keys(teamGames).length : null, warn: warn };
  }
  // .333 の形（1以上は 1.000）。null は −
  function rate(v) { if (v == null) return "−"; var s = (Math.round(v * 1000) / 1000).toFixed(3); return v < 1 ? s.replace(/^0/, "") : s; }
  // 規定打席：チームの試合数 × 係数（小数は切り捨て）。係数 0 なら規定なし
  function qualify(games, k) { return games && k > 0 ? Math.floor(games * k) : 0; }
  // タイトル：打率・出塁率は規定打席以上、ほかは数の多い順。同じ値はみな1位
  var TITLES = [["avg", "首位打者（打率）", true], ["h", "最多安打", false], ["hr", "本塁打", false], ["rbi", "打点", false], ["sb", "盗塁", false], ["r", "得点", false], ["obp", "最高出塁率", true]];
  function titles(players, q) {
    var out = [];
    TITLES.forEach(function (t) {
      var pool = players.filter(function (p) { return t[2] ? p[t[0]] != null && p.pa >= q && p.pa > 0 : p.has[t[0]] || p[t[0]] > 0; });
      if (!pool.length) return;
      var best = Math.max.apply(null, pool.map(function (p) { return p[t[0]]; }));
      if (!(best > 0)) return;
      var who = pool.filter(function (p) { return Math.abs(p[t[0]] - best) < 1e-12; });
      out.push({ key: t[0], label: t[1], value: t[2] ? rate(best) : String(best), names: who.map(function (p) { return p.name; }), rate: t[2] });
    });
    return out;
  }
  // 並べ方：avg（打率の高い順、規定に届かない人は後ろ）／no（背番号の順）／as（表の順）
  function sort(players, by, q) {
    var a = players.map(function (p, i) { return [p, i]; });
    a.sort(function (x, y) {
      var p = x[0], r = y[0];
      if (by === "no") { var A = C.num(p.no), B = C.num(r.no); if (A != null && B != null && A !== B) return A - B; if ((A == null) !== (B == null)) return A == null ? 1 : -1; return x[1] - y[1]; }
      if (by === "avg") { var qa = p.pa >= q, qb = r.pa >= q; if (qa !== qb) return qa ? -1 : 1; var va = p.avg == null ? -1 : p.avg, vb = r.avg == null ? -1 : r.avg; if (va !== vb) return vb - va; if (p.h !== r.h) return r.h - p.h; }
      return x[1] - y[1];
    });
    return a.map(function (x) { return x[0]; });
  }
  function team(players) { var t = { name: "チーム合計", no: "" }; KEYS.concat(["tb"]).forEach(function (k) { t[k] = players.reduce(function (s, p) { return s + p[k]; }, 0); }); t.avg = t.ab ? t.h / t.ab : null; var d = t.ab + t.bb + t.hbp + t.sf; t.obp = d ? (t.h + t.bb + t.hbp) / d : null; t.slg = t.ab ? t.tb / t.ab : null; return t; }
  var api = { parse: parse, rate: rate, qualify: qualify, titles: titles, sort: sort, team: team, KEYS: KEYS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Dageki = api;
})(this);
