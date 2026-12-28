/* 遠征・送迎の配車表：車（運転する人と乗れる人数・行き帰り）と乗る人（家族・グループ・指定の車）から、
   同じ家族は同じ車・運転する人の家族はその車・乗れる人数を超えない・帰りはなるべく行きと同じ車、で割り振る。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  function key(s) { return clean(s).replace(/ /g, "").replace(/(さん|くん|ちゃん|君|様)$/, ""); }
  function findCol(h, re) { for (var i = 0; i < h.length; i++) if (re.test(clean(h[i]))) return i; return -1; }
  function num(s) { var m = clean(s).match(/\d+/); return m ? +m[0] : null; }
  function leg(s) { s = clean(s); return /帰り(だけ|のみ)|帰りのみ|^帰り$|^帰$/.test(s) ? "back" : /行き(だけ|のみ)|^行き$|^行$|往路(のみ|だけ)?$/.test(s) ? "go" : /×|不可|なし|乗せられない|出せない/.test(s) ? "none" : "both"; }
  // 車：運転する人, 乗れる人数（運転する人を除く）, 行き帰り, 家族, メモ
  function parseCars(rows) {
    var warn = [], cars = [], h = rows[0] || [], start = 1;
    var dc = findCol(h, /運転|ドライバー|車を出す|車の持ち主|保護者|^名前$|^氏名$/), nc = findCol(h, /人数|定員|乗れる|席|空き/), lc = findCol(h, /行き|帰り|往復|往路|復路|区分/), fc = findCol(h, /家族|グループ|世帯|子ども|お子さん/), mc = findCol(h, /メモ|備考|車種|車の名前|車$/);
    if (dc === nc) nc = -1;
    if (dc < 0) { start = 0; dc = 0; nc = 1; lc = 2; fc = -1; mc = 3; }
    rows.slice(start).forEach(function (r, i) {
      var name = clean(r[dc]); if (!name) return;
      var cap = nc >= 0 ? num(r[nc]) : null;
      if (cap == null) { warn.push("車の " + (i + start + 1) + " 行目（" + name + "）の乗れる人数が読めません。運転する人を除いた数を書いてください。"); return; }
      cars.push({ i: cars.length, driver: name, dk: key(name), cap: cap, leg: lc >= 0 ? leg(r[lc]) : "both", fam: fc >= 0 ? key(r[fc]) : "", memo: mc >= 0 && mc !== dc ? clean(r[mc]) : "" });
    });
    var seen = {}; cars.forEach(function (c) { if (seen[c.dk]) warn.push("車の一覧に「" + c.driver + "」が2回あります。別の車なら名前を変えてください（例：山田（父）・山田（母））。"); seen[c.dk] = 1; });
    return { cars: cars.filter(function (c) { return c.leg !== "none"; }), warn: warn };
  }
  // 乗る人：名前, 家族（同じ車）, 指定の車（運転する人の名前）, 行き帰り, 区分
  function parsePeople(rows) {
    var warn = [], list = [], h = rows[0] || [], start = 1;
    var nc = findCol(h, /^(名前|氏名|選手|部員|団員|子ども|参加者|乗る人)/), fc = findCol(h, /家族|グループ|世帯|兄弟|きょうだい|一緒/), cc = findCol(h, /指定|乗る車|車$|の車|ドライバー|運転/), lc = findCol(h, /行き|帰り|往復|参加/), gc = findCol(h, /学年|区分|クラス|チーム|性別|部/);
    if (nc < 0) { start = 0; nc = 0; fc = rows.some(function (r) { return r.length > 1; }) ? 1 : -1; cc = -1; lc = -1; gc = -1; }
    rows.slice(start).forEach(function (r, i) {
      var name = clean(r[nc]); if (!name) return;
      var l = lc >= 0 ? clean(r[lc]) : "";
      list.push({ i: list.length, row: i + start + 1, name: name, k: key(name), fam: fc >= 0 ? key(r[fc]) : "", car: cc >= 0 ? key(r[cc]) : "", leg: !l ? "both" : /欠席|不参加|×|休み/.test(l) ? "none" : leg(l), grade: gc >= 0 ? clean(r[gc]) : "" });
    });
    var seen = {}; list.forEach(function (p) { if (seen[p.k]) warn.push("乗る人に「" + p.name + "」が2回あります（" + seen[p.k] + " 行目と " + p.row + " 行目）。"); else seen[p.k] = p.row; });
    return { list: list, warn: warn };
  }
  // 家族（同じ車にする組）にまとめる。家族の列が空の人は1人で1組
  function units(P, onLeg) {
    var map = {}, out = [];
    P.list.forEach(function (p) {
      if (p.leg === "none" || (p.leg !== "both" && p.leg !== onLeg)) return;
      var k = p.fam ? "f:" + p.fam : "p:" + p.i;
      if (!map[k]) { map[k] = { k: k, fam: p.fam, who: [], car: "" }; out.push(map[k]); }
      map[k].who.push(p); if (p.car && !map[k].car) map[k].car = p.car;
    });
    return out;
  }
  function rot(a, n) { n = a.length ? ((n % a.length) + a.length) % a.length : 0; return a.slice(n).concat(a.slice(0, n)); }
  // 1つの向き（行き・帰り）の割り振り。prev：{家族のキー: 車の運転する人のキー}（帰りを行きにそろえる）
  function assignLeg(cars, U, o, prev) {
    var seats = cars.map(function (c) { return { car: c, who: [], left: c.cap }; }), by = {}, warn = [], out = [];
    seats.forEach(function (s) { by[s.car.dk] = s; });
    function put(u, s) { s.who = s.who.concat(u.who); s.left -= u.who.length; u.at = s.car.dk; }
    var rest = [];
    U.forEach(function (u) {   // 先に決まっている組：指定の車 → 運転する人の家族
      var s = u.car && by[u.car] || null;
      if (u.car && !s) warn.push(u.who.map(function (p) { return p.name; }).join("・") + " の指定の車「" + u.car + "」が、" + (o.legName || "") + "の車の一覧にありません。");
      if (!s && u.fam) s = seats.filter(function (x) { return x.car.fam && x.car.fam === u.fam; })[0] || seats.filter(function (x) { return key(x.car.driver).indexOf(u.fam) === 0 || x.car.dk === u.fam; })[0] || null;
      if (s && s.left >= u.who.length) put(u, s);
      else { if (s) warn.push(u.who.map(function (p) { return p.name; }).join("・") + " は " + s.car.driver + " さんの車に入りきらないので、ほかの車にしました。"); rest.push(u); }
    });
    rest.sort(function (a, b) { return b.who.length - a.who.length; });
    var big = rest.filter(function (u) { return u.who.length > 1; }), one = rot(rest.filter(function (u) { return u.who.length === 1; }), o.seed || 0);
    big.concat(one).forEach(function (u) {
      var s = null;
      if (prev && prev[u.k] && by[prev[u.k]] && by[prev[u.k]].left >= u.who.length) s = by[prev[u.k]];
      if (!s) {
        var fit = seats.filter(function (x) { return x.left >= u.who.length; });
        if (o.mode === "few") fit.sort(function (a, b) { return (b.who.length > 0) - (a.who.length > 0) || a.left - b.left || a.car.i - b.car.i; });
        else fit.sort(function (a, b) { return (b.left / Math.max(1, b.car.cap)) - (a.left / Math.max(1, a.car.cap)) || b.left - a.left || a.car.i - b.car.i; });
        s = fit[0] || null;
      }
      if (s) put(u, s);
      else if (u.who.length > 1 && o.split) {   // 家族を分けてもよい
        u.who.forEach(function (p) { var f = seats.filter(function (x) { return x.left >= 1; }).sort(function (a, b) { return b.left - a.left; })[0]; if (f) { f.who.push(p); f.left--; } else out.push(p); });
        warn.push(u.who.map(function (p) { return p.name; }).join("・") + " は1台に入りきらないので、別々の車にしました。");
      } else out = out.concat(u.who);
    });
    seats.forEach(function (s) { s.who.sort(function (a, b) { return a.i - b.i; }); });
    return { seats: seats, out: out, warn: warn, map: U.reduce(function (m, u) { if (u.at) m[u.k] = u.at; return m; }, {}) };
  }
  function plan(C, P, o) {
    o = o || {};
    var two = C.cars.some(function (c) { return c.leg !== "both"; }) || P.list.some(function (p) { return p.leg === "go" || p.leg === "back"; }) || !!o.both;
    var legs = [];
    var go = assignLeg(C.cars.filter(function (c) { return c.leg === "both" || c.leg === "go"; }), units(P, "go"), { mode: o.mode, seed: o.seed, split: o.split, legName: "行き" }, null);
    legs.push({ name: two ? "行き" : "行き・帰り", r: go });
    if (two) legs.push({ name: "帰り", r: assignLeg(C.cars.filter(function (c) { return c.leg === "both" || c.leg === "back"; }), units(P, "back"), { mode: o.mode, seed: o.seed, split: o.split, legName: "帰り" }, go.map) });
    legs.forEach(function (L) {
      var used = L.r.seats.filter(function (s) { return s.who.length; });
      L.people = L.r.seats.reduce(function (a, s) { return a + s.who.length; }, 0); L.cars = used.length; L.cap = L.r.seats.reduce(function (a, s) { return a + s.car.cap; }, 0);
      L.drivers = L.r.seats.length;
    });
    return { legs: legs, two: two, absent: P.list.filter(function (p) { return p.leg === "none"; }) };
  }
  function text(R, title, info) {   // 連絡用（LINE・メールに貼る）
    var L = ["【" + (title || "配車") + "】"]; if (info) L.push(info);
    R.legs.forEach(function (g) {
      L.push(""); L.push("■" + g.name);
      g.r.seats.forEach(function (s) { if (s.who.length || g.r.seats.length <= 12) L.push("・" + s.car.driver + "さんの車" + (s.car.memo ? "（" + s.car.memo + "）" : "") + "：" + (s.who.length ? s.who.map(function (p) { return p.name; }).join("、") : "（乗る人なし）")); });
      if (g.r.out.length) L.push("・まだ決まっていない：" + g.r.out.map(function (p) { return p.name; }).join("、"));
    });
    return L.join("\n");
  }
  function q(s) { s = String(s == null ? "" : s); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function csv(R) {
    var L = ["向き,運転する人,車のメモ,乗れる人数,乗る人,家族,区分"];
    R.legs.forEach(function (g) { g.r.seats.forEach(function (s) { s.who.forEach(function (p) { L.push([g.name, s.car.driver, s.car.memo, s.car.cap, p.name, p.fam, p.grade].map(q).join(",")); }); }); g.r.out.forEach(function (p) { L.push([g.name, "（未定）", "", "", p.name, p.fam, p.grade].map(q).join(",")); }); });
    return "\ufeff" + L.join("\r\n") + "\r\n";
  }
  var api = { clean: clean, key: key, parseCars: parseCars, parsePeople: parsePeople, plan: plan, text: text, csv: csv };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Haisha = api;
})(this);
