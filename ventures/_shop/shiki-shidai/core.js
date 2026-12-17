/* 式次第：読み取りと組版の計算。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var node = typeof require !== "undefined" && typeof module !== "undefined", C = node ? require("./common.js") : root.GC, T = node ? require("./tate.js") : root.Tate;
  var TW = 190, TH = 277;   // 掲示用：A4 1枚に印刷する範囲（mm）。まわりの余白を切り落として貼り合わせる
  var POSTER = [["2x1", 2, 1], ["3x1", 3, 1], ["4x1", 4, 1], ["2x2", 2, 2], ["3x2", 3, 2], ["4x2", 4, 2], ["5x2", 5, 2], ["6x2", 6, 2], ["3x3", 3, 3], ["4x3", 4, 3], ["5x3", 5, 3]];
  function poster(id) { var p = POSTER.filter(function (x) { return x[0] === id; })[0] || POSTER[4]; return { cols: p[1], rows: p[2], w: p[1] * TW, h: p[2] * TH }; }
  // 1行＝項目,担当,分。行の頭が空白か「・」なら、前の項目の内訳（番号なし）。「一、」「1.」などの番号は取る
  function parse(text) {
    var out = [], bad = [];
    String(text || "").replace(/\r\n?/g, "\n").split("\n").forEach(function (l) {
      if (!l.trim()) return; var sub = /^[ \t　]*・|^[ 　]{1,}/.test(l), r = C.parseTable(l.replace(/^[ 　]+/, "").replace(/^・/, "").replace(/，/g, ","))[0]; if (!r) return;
      var s = r[0].replace(/^(?:[（(]?(?:\d{1,2}|[０-９]{1,2})[)）.．、]|(?:[一二三四五六七八九十]{1,3})[、．.　 ]|○[ 　]?)\s*/, ""), who = r[1] || "", m = r[2] || "", min = null;
      if (m) { min = C.num(m.replace(/分$/, "")); if (min == null || min < 0 || min > 600) { bad.push(s); min = null; } }
      if (!s && !who) return;
      out.push({ s: s, who: who, min: min, sub: sub && out.length > 0 });
    });
    var n = 0; out.forEach(function (x) { x.no = x.sub ? 0 : ++n; });
    return { items: out, bad: bad, count: n };
  }
  function label(no, style, vert) {
    if (!no || style === "none") return ""; if (style === "maru") return "○"; if (style === "hito") return "一";
    return style === "kanji" ? T.kanjiNum(no) : vert && no < 10 ? String.fromCharCode(0xff10 + no) : String(no);
  }
  // 開始の時刻と「分」から、項目ごとの時刻を出す
  function times(items, start) {
    var m = C.nfkc(start).match(/^\s*(\d{1,2})\s*[:時]\s*(\d{1,2})?/), any = items.some(function (x) { return x.min != null; }); if (!m || !any || +m[1] > 23 || +(m[2] || 0) > 59) return null;
    var t = +m[1] * 60 + +(m[2] || 0), miss = 0, list = items.map(function (x) { var o = fmt(t); if (x.min != null) t += x.min; else if (!x.sub) miss++; return o; });
    return { list: list, end: fmt(t), miss: miss };
  }
  function fmt(t) { t = t % 1440; var m = Math.round(t % 60); return Math.floor(t / 60) + ":" + (m < 10 ? "0" : "") + m; }
  // 紙いっぱいに組む。W×H（mm）、vert＝縦書き。行（縦書きでは列）ごとの位置を返す
  // 戻り値の a＝行の進む向きの位置、c＝行を重ねる向きの位置（縦書きでは右端から）
  function layout(sp, W, H, vert) {
    var L = vert ? H : W, D = vert ? W : H, mg = Math.min(W, H) * 0.07, len = vert ? function (s) { return Array.from(s).length; } : function (s) { return C.em(s) * 1.02; };
    function tx(s) { return vert ? T.vtext(s, sp.zen ? "zen" : "kanji") : String(s); }
    var rows = [], nos = sp.items.map(function (x) { return label(x.no, sp.num, vert); }), slot = Math.max.apply(null, [0].concat(nos.map(len))); slot = slot ? slot + 0.7 : 0;
    String(sp.title || "").split("\n").forEach(function (s, i) { if (s.trim()) rows.push({ k: "t", s: tx(s.trim()), sc: 1.45, p: 1.3, gap: 0, mid: !vert }); });
    String(sp.sub || "").split("\n").forEach(function (s, i) { if (s.trim()) rows.push({ k: "s", s: tx(s.trim()), sc: 0.66, p: 1.6, gap: i ? 0 : 0.3, ind: vert ? 1.5 : 0, mid: !vert }); });
    sp.items.forEach(function (x, i) { rows.push({ k: x.sub ? "u" : "i", no: nos[i], s: tx(x.s), who: sp.who === false ? "" : tx(x.who), sc: x.sub ? 0.74 : 1, p: x.sub ? 1.3 : 1.46, gap: i ? 0 : 0.8, ind: x.sub ? slot + 0.8 : slot }); });
    String(sp.org || "").split("\n").forEach(function (s, i) { if (s.trim()) rows.push({ k: "o", s: tx(s.trim()), sc: 0.8, p: 1.6, gap: i ? 0 : 0.8, end: true }); });
    var al = L - mg * 2, dl = D - mg * 2, WS = 0.76, need = 0;
    rows.forEach(function (r) { r.n = len(r.s) * r.sc + (r.ind || 0) + (r.who ? len(r.who) * WS * r.sc + 1 : 0); need += r.sc * r.p + r.gap; });
    // 深さ（列の並び）で決まる大きさと、長い行で決まる大きさの小さいほう。長い行は 75% まではその行だけ縮める
    var fd = dl / need, fl = Math.min.apply(null, rows.map(function (r) { return al / r.n / (r.k === "i" || r.k === "u" ? 0.75 : 0.6); })), fs = Math.min(fd, fl, (sp.max || 0.075) * L), st = Math.min(1.45, dl / (need * fs)), used = need * fs * st, c = mg + (dl - used) * (vert ? 0.5 : 0.4), out = [], tight = 0, mx = Math.max.apply(null, rows.map(function (r) { return r.n; }));
    // 横書きで横に長い紙：項目と担当が離れすぎないよう、行の幅を 24 字分くらいまでにして中央に寄せる
    var ma = mg; if (!vert) { var a2 = Math.min(al, Math.max(mx, 24) * fs); ma = (L - a2) / 2; al = a2; }
    // 内訳の行は、いちばん長い行に合わせて同じ大きさにそろえる
    var zu = Math.min.apply(null, [1].concat(rows.filter(function (r) { return r.k === "u"; }).map(function (r) { return (al / fs - r.ind) / (r.n - r.ind); })));
    rows.forEach(function (r) {
      c += r.gap * fs * st; var h = r.sc * r.p * fs * st, f = fs * r.sc, z = Math.min(1, al / (r.n * fs)); if (z < 0.999) tight++;
      function put(s, size, a, k) { out.push({ k: k || r.k, s: s, fs: size, a: a, c: c, h: h, len: len(s) * size }); }
      var ind = (r.ind || 0) * fs;
      if (r.no) { var nf = fs * Math.min(1, (slot - 0.7) / len(r.no)); put(r.no, nf, ma + ((slot - 0.7) * fs - len(r.no) * nf) / (vert ? 2 : 1), "n"); }
      var f2 = r.who || ind ? f * Math.min(1, (al - ind) / (r.n * fs - ind), r.k === "u" ? zu : 1) : f * z;
      put(r.s, f2, r.mid ? ma + (al - len(r.s) * f2) / 2 : r.end ? ma + al - len(r.s) * f2 : ma + ind);
      if (r.who) put(r.who, f2 * WS, ma + al - len(r.who) * f2 * WS, "w");
      c += h;
    });
    return { fs: fs, items: out, tight: tight, W: W, H: H, vert: vert };
  }
  function r2(n) { return Math.round(n * 100) / 100; }
  function html(L) {
    return L.items.map(function (o) {
      if (L.vert) return Array.from(o.s).map(function (ch, i) { return ch === "　" ? "" : '<span class="ch k-' + o.k + '" style="left:' + r2(L.W - o.c - o.h) + "mm;top:" + r2(o.a + i * o.fs) + "mm;width:" + r2(o.h) + "mm;height:" + r2(o.fs) + "mm;font-size:" + r2(o.fs) + 'mm">' + C.esc(ch) + "</span>"; }).join("");
      return '<span class="hl k-' + o.k + '" style="left:' + r2(o.a) + "mm;top:" + r2(o.c) + "mm;height:" + r2(o.h) + "mm;font-size:" + r2(o.fs) + 'mm">' + C.esc(o.s) + "</span>";
    }).join("");
  }
  // めくり：1項目を1枚に大きく。長い項目は2列（2行）に分ける
  function mekuri(x, W, H, vert, zen) {
    var s = vert ? T.vtext(x.s, zen ? "zen" : "kanji") : x.s, a = Array.from(s), L = (vert ? H : W) * 0.86, D = (vert ? W : H) * 0.86, parts = [s], lim = vert ? 8 : 6;
    if (a.length > lim) { var cut = Math.ceil(a.length / 2), sp = a.map(function (c, i) { return c === "　" || c === " " ? i : -1; }).filter(function (i) { return i > 1 && i < a.length - 2; }).sort(function (p, q) { return Math.abs(p - a.length / 2) - Math.abs(q - a.length / 2); })[0]; parts = sp ? [a.slice(0, sp).join(""), a.slice(sp + 1).join("")] : [a.slice(0, cut).join(""), a.slice(cut).join("")]; }
    var who = x.who ? (vert ? T.vtext(x.who, zen ? "zen" : "kanji") : x.who) : "", len = vert ? function (t) { return Array.from(t).length; } : C.em, m = Math.max.apply(null, parts.map(len)), dp = parts.length * 1.25 + (who ? 0.6 : 0), f = Math.min(L / m / 1.03, D / dp, L * 0.24), wf = who ? Math.min(f * 0.4, L / len(who) / 1.03) : 0, tot = parts.length * 1.25 * f + (who ? 0.6 * f : 0), c = ((vert ? W : H) - tot) / 2, out = [];
    parts.forEach(function (t, i) { var l = len(t) * f; out.push({ k: "i", s: t, fs: f, a: parts.length > 1 ? (i ? (vert ? H : W) / 2 + m * f / 2 - l : (vert ? H : W) / 2 - m * f / 2) : ((vert ? H : W) - l) / 2, c: c, h: 1.25 * f }); c += 1.25 * f; });
    if (who) out.push({ k: "w", s: who, fs: wf, a: (vert ? H : W) / 2 + L / 2 - len(who) * wf * 1.02, c: c, h: 0.6 * f });
    return { items: out, W: W, H: H, vert: vert };
  }
  var api = { TW: TW, TH: TH, POSTER: POSTER, poster: poster, parse: parse, label: label, times: times, layout: layout, html: html, mekuri: mekuri };
  if (node && module.exports) module.exports = api; else root.Shiki = api;
})(this);
