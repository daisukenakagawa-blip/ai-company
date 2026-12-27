/* 抽選会の進行と当選者の一覧：参加者の名簿と景品の一覧から、重ならないように当選者を決め、
   会場の画面で1つずつ発表し、不在の人は引き直し、当選者の一覧と受け渡しの表を A4 に。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  var OUT = /欠席|不参加|×|✕|欠|休み|キャンセル/, EXC = /幹事|対象外|除外|主催|スタッフ|係/;
  function columns(head) {
    var m = {};
    head.forEach(function (h, i) {
      var c = clean(h);
      if (m.no == null && /番号|No\.?$|受付|ナンバー|整理/i.test(c)) { m.no = i; return; }
      if (m.att == null && /出欠|出席|^参加(可否|状況)?$|当日/.test(c)) { m.att = i; return; }
      if (m.exc == null && /除外|対象外|抽選|備考|役割|係/.test(c)) { m.exc = i; return; }
      if (m.org == null && /所属|部署|部|課|クラス|組|班|チーム|テーブル|卓|地区|会社/.test(c)) { m.org = i; return; }
      if (m.name == null && /名前|氏名|参加者|お名前/.test(c)) { m.name = i; return; }
    });
    return m;
  }
  // 名簿：1行目が見出しなら列を見分ける。見出しが無い（名前だけの列）なら全部を名前として読む
  function parse(rows) {
    var warn = [], list = [], seen = {};
    if (!rows.length) return { list: list, warn: warn, hasNo: false, hasOrg: false };
    var m = columns(rows[0]), start = 1;
    if (m.name == null) {
      if (m.no == null && m.org == null && m.att == null) { m.name = 0; start = 0; }
      else m.name = [0, 1, 2].filter(function (i) { return i !== m.no && i !== m.org && i !== m.att && i !== m.exc; })[0];
    }
    for (var r = start; r < rows.length; r++) {
      var row = rows[r], name = clean(row[m.name]);
      if (!name) continue;
      var p = { row: r + 1, name: name, no: m.no != null ? clean(row[m.no]) : "", org: m.org != null ? clean(row[m.org]) : "", out: "", id: list.length };
      var att = m.att != null ? clean(row[m.att]) : "", exc = m.exc != null ? clean(row[m.exc]) : "";
      if (att && OUT.test(att) && !/出席|参加$|○/.test(att)) p.out = "欠席";
      else if (exc && EXC.test(exc)) p.out = "抽選の対象外（" + exc + "）";
      var key = name + "\u0000" + p.no;
      if (seen[key]) warn.push((r + 1) + " 行目の「" + name + "」は " + seen[key] + " 行目と同じです（2回当たらないよう、1人として数えました）。");
      else { seen[key] = r + 1; list.push(p); }
    }
    list.forEach(function (p, i) { p.id = i; });
    return { list: list, warn: warn, hasNo: m.no != null, hasOrg: m.org != null };
  }
  // 景品：1行に1つ。「特賞 温泉旅行券 1」「ビール券,5」「お菓子 ×10」「3等 図書カード 3本」
  function parsePrizes(text) {
    var list = [], warn = [];
    String(text || "").replace(/\r\n?/g, "\n").split("\n").forEach(function (line, i) {
      var s = clean(line.replace(/\t/g, ",")); if (!s) return;
      var mm = s.match(/^(.*?)[\s,，、]*[×xX*＊]?\s*(\d+)\s*(本|個|名|人|枚|点|組|つ|セット)?$/), name = s, n = 1;
      if (mm && clean(mm[1].replace(/[,，、]+$/, ""))) { name = clean(mm[1].replace(/[,，、]+$/, "")); n = +mm[2]; }
      if (n < 1) { warn.push((i + 1) + " 行目の「" + s + "」は数が 0 なので外しました。"); return; }
      if (n > 500) { warn.push((i + 1) + " 行目の「" + s + "」は数が多すぎるので 500 にしました。"); n = 500; }
      list.push({ name: name, n: n, line: i + 1 });
    });
    return { list: list, warn: warn };
  }
  // 発表の順に、景品1つずつの枠を並べる。order: "up"（下の行の景品から＝最後に1行目の特賞）/ "down"（上から）
  function slots(prizes, order) {
    var out = [], ps = order === "down" ? prizes.slice() : prizes.slice().reverse();
    ps.forEach(function (p) { for (var k = 0; k < p.n; k++) out.push({ prize: p.name, k: k + 1, n: p.n }); });
    return out;
  }
  // 公平な乱数（ブラウザは crypto）。試験では差し替える
  function rnd(n) {
    var c = (typeof crypto !== "undefined" && crypto.getRandomValues) ? crypto : null;
    if (!c) return Math.floor(Math.random() * n);
    var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n;
    do { c.getRandomValues(a); } while (a[0] >= lim);
    return a[0] % n;
  }
  // 抽選の状態：pool＝まだ当たっていない対象者、res＝枠ごとの当選者（id）、absent＝不在で引き直した人
  function start(list, sl, o) {
    o = o || {};
    return { list: list, slots: sl, res: sl.map(function () { return null; }), absent: [], i: 0, once: o.once !== false };
  }
  function pool(S) {
    var used = {};
    if (S.once) S.res.forEach(function (id) { if (id != null) used[id] = 1; });
    S.absent.forEach(function (a) { used[a.id] = 1; });
    return S.list.filter(function (p) { return !p.out && !used[p.id]; });
  }
  // 次の枠を1つ引く。引ける人がいなければ false
  function next(S, r) {
    if (S.i >= S.slots.length) return false;
    var P = pool(S); if (!P.length) return false;
    S.res[S.i] = P[(r || rnd)(P.length)].id; S.i++; return true;
  }
  // 直前に引いた枠（または j 番目）の人が不在：その人を外して同じ枠を引き直す
  function redraw(S, j, r) {
    if (j == null) j = S.i - 1;
    if (j < 0 || S.res[j] == null) return false;
    S.absent.push({ id: S.res[j], slot: j });
    var P = pool(S); if (!P.length) { S.res[j] = null; return false; }
    S.res[j] = P[(r || rnd)(P.length)].id; return true;
  }
  function all(S, r) { while (next(S, r)); return S; }
  function csv(S) {
    function q(s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
    var L = ["発表の順,景品,番号,名前,所属"];
    S.slots.forEach(function (s, j) { var p = S.res[j] != null ? S.list[S.res[j]] : null; L.push([j + 1, s.prize + (s.n > 1 ? "（" + s.k + "/" + s.n + "）" : ""), p ? p.no : "", p ? p.name : "（未抽選）", p ? p.org : ""].map(q).join(",")); });
    S.absent.forEach(function (a) { var p = S.list[a.id]; L.push(["不在", S.slots[a.slot].prize, p.no, p.name, p.org].map(q).join(",")); });
    return "\ufeff" + L.join("\r\n") + "\r\n";
  }
  var api = { parse: parse, parsePrizes: parsePrizes, slots: slots, start: start, pool: pool, next: next, redraw: redraw, all: all, csv: csv, rnd: rnd, clean: clean };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Chusen = api;
})(this);
