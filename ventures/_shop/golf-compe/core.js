/* ゴルフコンペの成績表：18ホールのスコアから、新ペリア（隠し12ホール）・ペリア（隠し6ホール）のハンディ・ネット・順位・賞を出す。
   ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  var DEFAULT_PARS = "4 4 3 5 4 4 3 4 5 / 4 4 3 5 4 4 3 4 5";
  var METHOD = { shin: { n: "新ペリア", holes: 12, mult: 1.5 }, peria: { n: "ペリア", holes: 6, mult: 3 } };
  function seedOf(t) { t = clean(t); var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // パーの並び「4 4 3 …」→ 18 の数
  function parsePars(text) {
    var a = clean(text).split(/[^0-9]+/).filter(Boolean).map(Number), warn = [];
    if (a.length !== 18) warn.push("パーは18ホール分を書いてください（今は " + a.length + " ホール）。");
    a.forEach(function (p, i) { if (p < 3 || p > 6) warn.push((i + 1) + "番のパー「" + p + "」を確かめてください（3〜6）。"); });
    return { pars: a.slice(0, 18), warn: warn };
  }
  // 隠しホールの番号「1,3,5…」
  function parseHidden(text) { var s = {}; clean(text).split(/[^0-9]+/).filter(Boolean).map(Number).forEach(function (n) { if (n >= 1 && n <= 18) s[n - 1] = 1; }); return Object.keys(s).map(Number).sort(function (a, b) { return a - b; }); }
  // くじで隠しホールを選ぶ：前半・後半から同じ数ずつ。各半分でパー3を1・パー5を1・残りをパー4（できないときは、パーの合計が「1ホール4」に近くなるように）
  function drawHidden(pars, method, seedText) {
    var k = METHOD[method].holes / 2, r = rng(seedOf(seedText || "0")), out = [];
    [0, 9].forEach(function (off) {
      var idx = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return i + off; });
      var by = { 3: [], 4: [], 5: [], o: [] };
      idx.forEach(function (i) { (by[pars[i]] || by.o).push(i); });
      function pick(arr, n) { var A = arr.slice(), got = []; for (var i = A.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = A[i]; A[i] = A[j]; A[j] = t; } while (got.length < n && A.length) got.push(A.shift()); arr.length = 0; Array.prototype.push.apply(arr, A); return got; }
      var take = [];
      if (by[3].length >= 1 && by[5].length >= 1 && by[4].length >= k - 2) { take = pick(by[3], 1).concat(pick(by[5], 1), pick(by[4], k - 2)); }
      else { var all = idx.slice(); take = pick(all, k); }
      out = out.concat(take);
    });
    return out.sort(function (a, b) { return a - b; });
  }
  function hiddenPar(pars, hid) { return hid.reduce(function (s, i) { return s + (pars[i] || 0); }, 0); }
  function columns(head) {
    var map = { holes: [] };
    head.forEach(function (h, i) {
      h = clean(h);
      var m = h.match(/^(\d{1,2})\s*(?:H|ホール|番)?$/i);
      if (m && +m[1] >= 1 && +m[1] <= 18) { map.holes[+m[1] - 1] = i; return; }
      if (map.name == null && /名前|氏名|プレーヤー|プレイヤー|参加者|選手/.test(h)) { map.name = i; return; }
      if (map.age == null && /年齢|生年|年$/.test(h)) { map.age = i; return; }
      if (map.group == null && /組|スタート/.test(h)) { map.group = i; return; }
      if (map.out == null && /^OUT$|前半/i.test(h)) { map.out = i; return; }
      if (map.inn == null && /^IN$|後半/i.test(h)) { map.inn = i; return; }
    });
    return map;
  }
  function parse(rows) {
    var warn = [], list = [];
    if (!rows.length) return { list: list, warn: warn };
    var map = columns(rows[0]), start = 1, nh = map.holes.filter(function (x) { return x != null; }).length;
    if (map.name == null || nh < 18) {
      // 見出しが無い：1列目が名前、続く18列がスコア
      if (rows[0].length >= 19 && rows[0].slice(1, 19).every(function (c) { return /^\d+$/.test(clean(c)); })) { map = { name: 0, holes: [] }; for (var h = 0; h < 18; h++) map.holes[h] = h + 1; start = 0; }
      else { if (map.name == null) warn.push("見出しの行に「名前」の列が見つかりません。"); if (nh < 18) warn.push("見出しの行に 1〜18 のホールの列が " + nh + " 個しか見つかりません（「1」「2」…「18」の見出しにしてください）。"); return { list: list, warn: warn, map: map }; }
    }
    var seen = {};
    for (var r = start; r < rows.length; r++) {
      var row = rows[r], name = clean(row[map.name]);
      if (!name) continue;
      var sc = map.holes.map(function (ci) { var v = clean(row[ci]); return /^\d+$/.test(v) && +v >= 1 && +v <= 20 ? +v : null; });
      var miss = []; sc.forEach(function (v, i) { if (v == null) miss.push(i + 1); });
      var ageV = map.age != null ? clean(row[map.age]) : "", age = /^\d+$/.test(ageV) ? +ageV : null;
      if (miss.length) warn.push("「" + name + "」の " + miss.join("・") + " 番のスコアが空欄か読めません（順位から外しました）。");
      if (seen[name]) warn.push("「" + name + "」が2回入っています（" + seen[name] + " 行目と " + (r + 1) + " 行目）。");
      seen[name] = r + 1;
      list.push({ name: name, age: age, group: map.group != null ? clean(row[map.group]) : "", sc: sc, ok: !miss.length, row: r + 1 });
    }
    return { list: list, warn: warn, map: map };
  }
  function r1(x) { return Math.round(x * 10) / 10; }
  // o: {method, pars, hid, cap(ダブルパーで切る), floor0, max(上限・null), tie("hdcp"|"age"|"same"), tobi([5,10]) }
  function calc(list, o) {
    var M = METHOD[o.method] || METHOD.shin, parTotal = o.pars.reduce(function (a, b) { return a + b; }, 0);
    var res = list.map(function (p) {
      var x = { name: p.name, age: p.age, group: p.group, sc: p.sc, ok: p.ok, row: p.row, awards: [] };
      if (!p.ok) return x;
      x.out = p.sc.slice(0, 9).reduce(function (a, b) { return a + b; }, 0); x.inn = p.sc.slice(9).reduce(function (a, b) { return a + b; }, 0); x.gross = x.out + x.inn;
      x.hidSum = o.hid.reduce(function (s, i) { var v = p.sc[i]; if (o.cap) v = Math.min(v, o.pars[i] * 2); return s + v; }, 0);
      var hd = r1((x.hidSum * M.mult - parTotal) * 0.8);
      if (o.floor0 && hd < 0) hd = 0;
      if (o.max != null && hd > o.max) { hd = o.max; x.capped = true; }
      x.hdcp = hd; x.net = r1(x.gross - hd);
      return x;
    });
    var ok = res.filter(function (x) { return x.ok; }), ng = res.filter(function (x) { return !x.ok; });
    function tieCmp(a, b) {
      var h = a.hdcp - b.hdcp, g = (b.age == null ? -1 : b.age) - (a.age == null ? -1 : a.age);
      if (o.tie === "age") return g || h; if (o.tie === "same") return 0; return h || g;
    }
    ok.sort(function (a, b) { return a.net - b.net || tieCmp(a, b) || a.row - b.row; });
    ok.forEach(function (x, i) {
      var p = ok[i - 1];
      x.rank = (p && p.net === x.net && (o.tie === "same" || tieCmp(p, x) === 0)) ? p.rank : i + 1;
    });
    var n = ok.length;
    if (n) {
      ok.forEach(function (x) { if (x.rank === 1) x.awards.push("優勝"); else if (x.rank === 2) x.awards.push("準優勝"); else if (x.rank === 3) x.awards.push("3位"); });
      (o.tobi || []).forEach(function (t) { ok.forEach(function (x, i) { if (i + 1 === t && t > 3 && t < n - 1) x.awards.push(t + "位（飛び賞）"); }); });
      if (n >= 5) { ok[n - 2].awards.push("ブービー"); ok[n - 1].awards.push("ブービーメーカー"); }
      var bg = Math.min.apply(null, ok.map(function (x) { return x.gross; }));
      ok.forEach(function (x) { if (x.gross === bg) x.awards.push("ベスグロ"); });
    }
    return { list: ok.concat(ng), ok: ok, ng: ng, parTotal: parTotal, method: M, hidPar: hiddenPar(o.pars, o.hid) };
  }
  function csv(R) {
    var q = function (v) { v = String(v == null ? "" : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var L = [["順位", "名前", "OUT", "IN", "グロス", "隠しホールの合計", "ハンディ", "ネット", "賞"].concat(Array.from({ length: 18 }, function (_, i) { return String(i + 1); }))];
    R.list.forEach(function (x) { L.push([x.ok ? x.rank : "（未入力あり）", x.name, x.out, x.inn, x.gross, x.hidSum, x.hdcp, x.net, x.awards.join("・")].concat(x.sc.map(function (v) { return v == null ? "" : v; }))); });
    return "\ufeff" + L.map(function (r) { return r.map(q).join(","); }).join("\r\n") + "\r\n";
  }
  var api = { DEFAULT_PARS: DEFAULT_PARS, METHOD: METHOD, clean: clean, seedOf: seedOf, parsePars: parsePars, parseHidden: parseHidden, drawHidden: drawHidden, hiddenPar: hiddenPar, columns: columns, parse: parse, calc: calc, csv: csv };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Golf = api;
})(this);
