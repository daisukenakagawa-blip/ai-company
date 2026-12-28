/* 卒業アルバム・卒園アルバムの写真の掲載回数チェック：名簿と「写真ごとに写っている人」の一覧から、1人ずつの掲載回数、
   載っていない人・少ない人・多い人、クラスごとの平均、名簿にない名前（書き間違いの候補つき）を出す。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var VAR = { "髙": "高", "﨑": "崎", "德": "徳", "槇": "槙", "邉": "辺", "邊": "辺", "濵": "浜", "濱": "浜" };
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  function key(s) { return clean(s).replace(/ /g, "").replace(/[髙﨑德槇邉邊濵濱]/g, function (c) { return VAR[c]; }).replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).toLowerCase(); }
  function strip(k) { return k.replace(/(さん|くん|君|ちゃん|先生|せんせい)$/, ""); }
  function findCol(h, re) { for (var i = 0; i < h.length; i++) if (re.test(clean(h[i]))) return i; return -1; }
  // 名簿
  function parseRoster(rows) {
    var warn = [], list = [], h = rows[0] || [], nc = findCol(h, /^(名前|氏名|なまえ|児童名|生徒名|園児名|名前\(漢字\))$|氏名|名前/), start = 1;
    var cc = findCol(h, /クラス|組|学級|^班$|グループ/), kc = findCol(h, /ふりがな|フリガナ|よみ|読み|かな/), bc = findCol(h, /^(番号|出席番号|No|no|NO|№)$/);
    if (kc === nc) kc = -1;
    if (nc < 0) { nc = 0; start = 0; cc = rows.some(function (r) { return r.length > 1; }) ? 1 : -1; kc = -1; bc = -1; }
    var seen = {};
    rows.slice(start).forEach(function (r, i) {
      var name = clean(r[nc]); if (!name) return;
      var k = key(name), p = { i: list.length, row: i + start + 1, no: bc >= 0 ? clean(r[bc]) : "", name: name, key: k, cls: cc >= 0 ? clean(r[cc]) : "", kana: kc >= 0 ? key(r[kc]) : "" };
      var parts = name.split(" "); p.sei = parts.length > 1 ? key(parts[0]) : ""; p.mei = parts.length > 1 ? key(parts.slice(1).join("")) : "";
      var kp = kc >= 0 ? clean(r[kc]).split(" ") : []; p.ksei = kp.length > 1 ? key(kp[0]) : ""; p.kmei = kp.length > 1 ? key(kp.slice(1).join("")) : "";
      if (seen[k] != null) warn.push("名簿に同じ名前「" + name + "」が2回以上あります（" + seen[k] + " 行目と " + p.row + " 行目）。写真の一覧では区別できないので、後の人には数えません。名前の後ろにクラスなどを付けて区別してください。");
      else seen[k] = p.row;
      list.push(p);
    });
    return { list: list, warn: warn, hasCls: cc >= 0 && list.some(function (p) { return p.cls; }) };
  }
  function index(R) {
    var ix = { full: {}, sei: {}, mei: {}, kana: {} };
    R.list.forEach(function (p) {
      if (ix.full[p.key] == null) ix.full[p.key] = p.i;
      [["sei", p.sei], ["mei", p.mei], ["kana", p.kana], ["sei", p.ksei], ["mei", p.kmei]].forEach(function (a) { if (a[1]) { var L = (ix[a[0]][a[1]] = ix[a[0]][a[1]] || []); if (L.indexOf(p.i) < 0) L.push(p.i); } });
    });
    return ix;
  }
  // 1つの名前 → { i, how } か null（how: "" 完全一致 / "sei" 名字だけ / "mei" 下の名前だけ / "kana" ふりがな / "amb" 2人以上が当てはまる）
  function match(ix, raw) {
    var k = key(raw); if (!k) return null;
    var tries = [k, strip(k)];
    for (var t = 0; t < tries.length; t++) {
      var s = tries[t]; if (!s) continue;
      if (ix.full[s] != null) return { i: ix.full[s], how: "" };
      var hit = [["kana", ix.kana[s]], ["sei", ix.sei[s]], ["mei", ix.mei[s]]];
      for (var j = 0; j < hit.length; j++) if (hit[j][1]) return hit[j][1].length === 1 ? { i: hit[j][1][0], how: hit[j][0] } : { amb: hit[j][1], how: "amb" };
    }
    return null;
  }
  function lev(a, b) {
    a = Array.from(a); b = Array.from(b); if (Math.abs(a.length - b.length) > 1) return 9;
    var d = []; for (var i = 0; i <= a.length; i++) { d[i] = [i]; for (var j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; }
    return d[a.length][b.length];
  }
  function suggest(R, raw) {
    var k = strip(key(raw)); if (Array.from(k).length < 2) return [];
    return R.list.filter(function (p) { return lev(p.key, k) === 1 || (p.kana && lev(p.kana, k) === 1); }).slice(0, 3).map(function (p) { return p.name; });
  }
  var ID = /^(p|P|ｐ|Ｐ|No\.?|no\.?|№)?\s*\d+([-‐ー－_.・の]\d+)*\s*(ページ|頁|枚目|番|p|P)?$/;
  function splitNames(cell) { return clean(cell).split(/[、,，・\/／;；|｜]+/).map(clean).filter(Boolean); }
  // 写真の一覧：1行に1枚。「写真の番号（ページ）, 写っている人（、で区切る・列に分ける）」。種類の列（集合・個人など）は任意
  function parsePhotos(rows, R) {
    var warn = [], photos = [], ix = index(R), h = rows[0] || [], start = 0, ic = -1, tc = -1;
    if (h.length && (findCol(h, /^(写真|番号|写真の番号|ページ|頁|No|no|写真No|ファイル|ファイル名|場面)/) >= 0 || findCol(h, /写っている|写ってる|人|名前|メンバー/) >= 0) && !h.some(function (x) { return match(ix, x); })) {
      start = 1; ic = findCol(h, /^(写真|番号|写真の番号|ページ|頁|No|no|写真No|ファイル|ファイル名|場面)/); tc = findCol(h, /^(種類|区分|集合|分類)$/);
    }
    rows.slice(start).forEach(function (r, n) {
      var cells = r.slice(), id = "", kind = "";
      if (tc >= 0) { kind = clean(cells[tc]); cells[tc] = ""; }
      if (ic >= 0) { id = clean(cells[ic]); cells[ic] = ""; }
      else if (cells.length > 1 && (ID.test(clean(cells[0])) || !match(ix, cells[0]) && splitNames(cells[0]).every(function (t) { return !match(ix, t); }))) { id = clean(cells[0]); cells[0] = ""; }
      else if (cells.length === 1) { var mm = clean(cells[0]).match(/^([^:：\s]+)\s*[:：]\s*(.*)$/); if (mm && !match(ix, mm[1])) { id = mm[1]; cells[0] = mm[2]; } }
      if (!id) id = String(n + 1) + "行目";
      var toks = []; cells.forEach(function (c) { toks = toks.concat(splitNames(c)); });
      var hit = {}, unk = [], amb = [], loose = [];
      toks.forEach(function (t) {
        var m = match(ix, t);
        if (!m && / /.test(t)) {   // 「山田 太郎 佐藤 花子」：となりの2つを続けて名前になるなら先に取る
          var sub = t.split(" "), got = [], ok = true;
          for (var j = 0; j < sub.length && ok; j++) {
            var two = j + 1 < sub.length ? match(ix, sub[j] + sub[j + 1]) : null;
            if (two && !two.how) { got.push([sub[j] + " " + sub[j + 1], two]); j++; continue; }
            var one = match(ix, sub[j]); if (one && one.how !== "amb") got.push([sub[j], one]); else ok = false;
          }
          if (ok) { got.forEach(function (g) { hit[g[1].i] = 1; if (g[1].how) loose.push(g); }); return; }
        }
        if (!m) unk.push(t); else if (m.how === "amb") amb.push([t, m.amb]); else { hit[m.i] = 1; if (m.how) loose.push([t, m]); }
      });
      photos.push({ id: id, kind: kind, who: Object.keys(hit).map(Number), unk: unk, amb: amb, loose: loose, row: n + start + 1 });
    });
    var ids = {}; photos.forEach(function (p) { if (ids[p.id]) warn.push("写真の番号「" + p.id + "」が2回以上あります（別の写真なら番号を変えてください）。"); ids[p.id] = 1; });
    return { photos: photos, warn: warn };
  }
  var GROUP = /集合|全体|クラス写真|団体|全員/;
  function count(R, P, o) {
    o = o || {}; var gmin = +o.group || 0, per = R.list.map(function (p) { return { p: p, n: 0, g: 0, ids: [], gids: [] }; }), unk = {}, amb = {}, loose = {};
    P.photos.forEach(function (ph) {
      ph.group = GROUP.test(ph.kind) || (gmin > 0 && ph.who.length >= gmin);
      ph.who.forEach(function (i) { var x = per[i]; if (ph.group) { x.g++; x.gids.push(ph.id); } else { x.n++; x.ids.push(ph.id); } });
      ph.unk.forEach(function (t) { (unk[t] = unk[t] || []).push(ph.id); });
      ph.amb.forEach(function (a) { (amb[a[0]] = amb[a[0]] || { ids: [], who: a[1] }).ids.push(ph.id); });
      ph.loose.forEach(function (a) { var k = a[0] + "→" + R.list[a[1].i].name; (loose[k] = loose[k] || { t: a[0], to: R.list[a[1].i].name, how: a[1].how, ids: [] }).ids.push(ph.id); });
    });
    var ns = per.map(function (x) { return x.n; }), tot = ns.reduce(function (a, b) { return a + b; }, 0), avg = per.length ? tot / per.length : 0;
    var min = o.min !== "" && o.min != null && !isNaN(+o.min) ? +o.min : Math.max(2, Math.round(avg / 2));
    var cls = {}; per.forEach(function (x) { var c = x.p.cls || "（クラスなし）"; (cls[c] = cls[c] || { cls: c, n: 0, sum: 0, min: Infinity, zero: 0 }); var y = cls[c]; y.n++; y.sum += x.n; y.min = Math.min(y.min, x.n); if (!x.n) y.zero++; });
    var C = Object.keys(cls).map(function (c) { var y = cls[c]; y.avg = y.sum / y.n; return y; });
    var sorted = per.slice().sort(function (a, b) { return b.n - a.n || a.p.i - b.p.i; });
    return {
      per: per, avg: avg, min: min, total: tot, classes: C,
      zero: per.filter(function (x) { return !x.n; }), few: per.filter(function (x) { return x.n && x.n < min; }),
      many: sorted.filter(function (x) { return avg > 0 && x.n >= Math.max(avg * 2, avg + 3); }),
      unk: Object.keys(unk).map(function (t) { return { t: t, ids: unk[t], sug: suggest(R, t) }; }),
      amb: Object.keys(amb).map(function (t) { return { t: t, ids: amb[t].ids, who: amb[t].who.map(function (i) { return R.list[i].name; }) }; }),
      loose: Object.keys(loose).map(function (k) { return loose[k]; }),
      groups: P.photos.filter(function (p) { return p.group; }).length, photos: P.photos.length,
      empty: P.photos.filter(function (p) { return !p.who.length && !p.unk.length && !p.amb.length; }).map(function (p) { return p.id; })
    };
  }
  function q(s) { s = String(s == null ? "" : s); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function csv(S) {
    var L = ["番号,クラス,名前,掲載回数（集合写真を除く）,集合写真,判定,載っている写真,集合写真の番号"];
    S.per.forEach(function (x) { L.push([x.p.no, x.p.cls, x.p.name, x.n, x.g, judge(S, x), x.ids.join(" / "), x.gids.join(" / ")].map(q).join(",")); });
    return "\ufeff" + L.join("\r\n") + "\r\n";
  }
  function judge(S, x) { return !x.n ? "載っていない" : x.n < S.min ? "少ない" : S.many.indexOf(x) >= 0 ? "多い" : ""; }
  var api = { clean: clean, key: key, parseRoster: parseRoster, parsePhotos: parsePhotos, count: count, csv: csv, judge: judge, lev: lev };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Album = api;
})(this);
