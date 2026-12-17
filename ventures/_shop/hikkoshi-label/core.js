/* 引っ越しの箱ラベル：読み取りと番号。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var SIZES = [["2", 1, 2], ["4", 2, 2], ["6", 2, 3], ["8", 2, 4]];
  function grid(id) { var z = SIZES.filter(function (s) { return s[0] === id; })[0] || SIZES[1]; return { cols: z[1], rows: z[2], w: 210 / z[1], h: 296.4 / z[2] }; }
  // 部屋の色：印刷しても区別しやすい8色。9部屋目からは同じ色に戻る（部屋の名前で区別）
  var COLORS = ["#c62828", "#1565c0", "#2e7d32", "#ef6c00", "#6a1b9a", "#00838f", "#ad1457", "#5d4037"];
  // 注意の言葉 → 印。書いた言葉はそのまま大きく出す
  var MARKS = [["ware", /ワレモノ|われもの|割れ物|こわれもの|壊れ物|食器|ガラス/], ["first", /すぐ|最初|当日|先に/], ["top", /上積み|上に(物|もの|荷物)?を?(のせ|載せ)ない|軽い物だけ/], ["up", /天地|逆さ|向き|横倒し/], ["heavy", /重い|重量|2人/]];
  function marks(s) { return MARKS.filter(function (m) { return m[1].test(s); }).map(function (m) { return m[0]; }); }
  // 1行＝運び先の部屋,中身,注意,数。数は「3」「3箱」「×3」。空なら1箱
  function parse(text, start) {
    var rows = C.parseTable(String(text || "").replace(/，/g, ",")), out = [], bad = [], rooms = [], col = {}, last = "";
    if (rows.length && /^(部屋|部屋名|運び先|運び先の部屋|行き先|場所|置き場所)$/.test(rows[0][0]) && /^(中身|内容|品名|荷物)/.test(rows[0][1] || "")) rows = rows.slice(1);
    var n = start > 0 ? Math.floor(start) : 1;
    rows.forEach(function (r) {
      var room = r[0] || last, k = 1, q = (r[3] || "").replace(/[箱個こコ×xX✕]/g, ""); last = room; if (!room) { bad.push((r[1] || "") + "：運び先の部屋がありません"); return; }
      if (q) { k = C.num(q); if (!(k >= 1) || k % 1 || k > 200) { bad.push(room + " " + (r[1] || "") + "：箱の数「" + r[3] + "」を読めないため、1箱にしました"); k = 1; } }
      if (col[room] == null) { col[room] = rooms.length; rooms.push({ name: room, color: COLORS[rooms.length % COLORS.length], n: 0 }); }
      for (var i = 0; i < k; i++) { rooms[col[room]].n++; out.push({ no: n++, room: room, color: rooms[col[room]].color, what: r[1] || "", note: r[2] || "", of: k > 1 ? (i + 1) + "／" + k : "" }); }
    });
    return { boxes: out, rooms: rooms, bad: bad, next: n };
  }
  // 文章を幅 w・文字 f の行に分け、max 行を超えるなら文字を小さくする
  function lines(s, w, f, max, min) {
    s = String(s || "").trim(); if (!s) return { f: f, l: [] };
    for (; ; f -= 0.1) {
      var u = w / f / 1.04, out = [], cur = "", e = 0;
      // 「、」「・」の後で折り返せるときはそこで
      var parts = s.match(/[^、・,／ ]+[、・,／ ]?|[、・,／ ]/g) || [s];
      parts.forEach(function (p) { var q = C.em(p); if (e && e + q > u) { out.push(cur); cur = ""; e = 0; } if (q > u) Array.from(p).forEach(function (c) { var z = C.em(c); if (e + z > u) { out.push(cur); cur = ""; e = 0; } cur += c; e += z; }); else { cur += p; e += q; } });
      if (cur) out.push(cur); if (out.length <= max || f <= min) return { f: Math.round(f * 100) / 100, l: out.slice(0, max), cut: out.length > max };
    }
  }
  function chunk(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }
  var api = { SIZES: SIZES, grid: grid, COLORS: COLORS, marks: marks, parse: parse, lines: lines, chunk: chunk };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Hikkoshi = api;
})(this);
