/* 試験会場の番号札と教室割：計算。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  // 札の大きさ：1ページの列×行。A4（210×296.4mm）を等分
  var SIZES = [["2", 1, 2], ["4", 2, 2], ["8", 2, 4], ["10", 2, 5], ["18", 3, 6], ["24", 3, 8]];
  function grid(id) { var z = SIZES.filter(function (s) { return s[0] === id; })[0] || SIZES[2]; return { cols: z[1], rows: z[2], w: 210 / z[1], h: 296.4 / z[2] }; }
  // 「A1001」→ {pre:"A", n:1001, d:4}。後ろの数字を番号として使う
  function parseNo(s) { var m = C.nfkc(s).replace(/\s/g, "").match(/^(.*?)(\d{1,9})$/); return m ? { pre: m[1], n: +m[2], d: m[2].length } : null; }
  function fmt(p, n) { var s = String(n); while (s.length < p.d) s = "0" + s; return p.pre + s; }
  // 欠番：「1005、1010-1012」。頭の文字（A など）があれば、その番号だけ
  function parseSkip(s) {
    var set = {}, bad = [];
    C.nfkc(s).split(/[、,\s]+/).filter(Boolean).forEach(function (t) {
      var q = t.match(/^(.*?\d)[-~〜―–ー](.+)$/), m = (q ? [q[1], q[2]] : [t]).map(parseNo); if (!m[0] || (q && !m[1])) { bad.push(t); return; }
      var a = m[0], b = m[1] || a; if (b.n < a.n || b.n - a.n > 5000) { bad.push(t); return; }
      for (var i = a.n; i <= b.n; i++) set[a.pre + i] = 1;
    });
    return { has: function (pre, n) { return !!set[pre + n]; }, bad: bad, count: Object.keys(set).length };
  }
  // 教室の表。1行＝教室,始めの番号,終わりの番号（または「教室,人数」で続きの番号を割り当て）、4列目は備考（階など）
  // first：「教室,人数」のときの始めの番号
  function parseRooms(text, first, skip) {
    var rows = C.parseTable(text), out = [], err = [], cur = parseNo(first || "1") || { pre: "", n: 1, d: 1 }, seen = {};
    if (rows.length && !rows[0].slice(1).some(function (x) { return /\d/.test(C.nfkc(x)); })) rows = rows.slice(1);
    rows.forEach(function (r, i) {
      var name = r[0] || "教室" + (i + 1), a, e, list = [], note = "", byCount = r.length < 3 || !parseNo(r[2] || "");
      if (byCount) {
        var k = C.num((r[1] || "").replace(/[人名]/g, "")); note = r[2] || "";
        if (!(k > 0) || k > 3000 || k % 1) { err.push(name + "：人数か番号の範囲を読めません"); return; }
        a = { pre: cur.pre, n: cur.n, d: cur.d }; var n = cur.n, g = 0;
        while (list.length < k && g++ < 20000) { if (!skip.has(cur.pre, n)) list.push(n); n++; }
        cur.n = n;
      } else {
        a = parseNo(r[1]); e = parseNo(r[2]); note = r[3] || "";
        if (!a || !e) { err.push(name + "：番号を読めません"); return; }
        if (e.pre && e.pre !== a.pre) { err.push(name + "：始めと終わりの番号の頭の文字が違います"); return; }
        if (e.n < a.n) { err.push(name + "：終わりの番号が始めより小さくなっています"); return; }
        if (e.n - a.n >= 3000) { err.push(name + "：1つの教室の番号が多すぎます（3,000まで）"); return; }
        for (var j = a.n; j <= e.n; j++) if (!skip.has(a.pre, j)) list.push(j);
        cur = { pre: a.pre, n: e.n + 1, d: a.d };
      }
      var dup = list.filter(function (x) { return seen[a.pre + x]; }); list.forEach(function (x) { seen[a.pre + x] = 1; });
      if (dup.length) err.push(name + "：ほかの教室と同じ番号があります（" + fmt(a, dup[0]) + (dup.length > 1 ? " など " + dup.length + " 件" : "") + "）");
      if (list.length) out.push({ name: name, note: note, nos: list.map(function (x) { return fmt(a, x); }), from: fmt(a, list[0]), to: fmt(a, list[list.length - 1]) }); else err.push(name + "：番号がありません（全部が欠番）");
    });
    return { rooms: out, err: err, total: out.reduce(function (s, r) { return s + r.nos.length; }, 0) };
  }
  function chunk(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }
  // 番号札のページ。order：page＝ページ順、stack＝切って重ねると番号順。教室が替わったら次のページ
  function tags(rooms, g, order) {
    var per = g.cols * g.rows, pages = [];
    rooms.forEach(function (r) {
      var n = r.nos.length, p = Math.ceil(n / per);
      for (var i = 0; i < p; i++) { var pg = []; for (var k = 0; k < per; k++) { var x = order === "stack" ? k * p + i : i * per + k; pg.push(x < n ? { no: r.nos[x], room: r.name } : null); } pages.push(pg); }
    });
    return pages;
  }
  var api = { SIZES: SIZES, grid: grid, parseNo: parseNo, fmt: fmt, parseSkip: parseSkip, parseRooms: parseRooms, chunk: chunk, tags: tags };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Shiken = api;
})(this);
