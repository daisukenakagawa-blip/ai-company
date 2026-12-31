/* PDF のページ番号・文字・スタンプ：番号の文字の作り方・どのページに付けるか・置く位置（回転したページも）の計算。
   PDF の読み込みと書き込み（pdf-lib）は app.js。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  // 番号の書き方。n は番号、N は総数
  var FORMATS = {
    plain: function (n) { return String(n); },
    dash: function (n) { return "- " + n + " -"; },
    slash: function (n, N) { return n + " / " + N; },
    p: function (n) { return "P. " + n; },
    page: function (n) { return n + " ページ"; },
    pageof: function (n, N) { return n + " / " + N + " ページ"; }
  };
  function label(fmt, n, N, prefix, suffix) {
    var f = FORMATS[fmt] || FORMATS.plain;
    return (prefix || "") + f(n, N) + (suffix || "");
  }
  // 番号の割り振り。files：[ページ数,…]。o：{ skip（先頭の何ページに付けない）, countSkip（付けないページも数えるか）,
  //   start（最初の番号）, cont（ファイルをまたいで通し番号）, digits（桁をそろえる 0＝そろえない）}
  // 戻り値：[[{ n, N } または null, …], …]（ファイルごと・ページごと）
  function plan(files, o) {
    o = o || {};
    var skip = Math.max(0, Math.floor(+o.skip || 0)), start = Math.floor(+o.start || 1), cs = !!o.countSkip;
    if (!isFinite(start)) start = 1;
    function marks(np) {   // 1つのファイルの中で番号を付けるページの数・数える基準
      var on = [], k = 0;
      for (var i = 0; i < np; i++) { var shown = i >= skip; on.push({ shown: shown, idx: cs ? i : (shown ? k++ : -1) }); }
      return on;
    }
    var per = files.map(marks), counts = per.map(function (m) { return cs ? m.length : m.filter(function (x) { return x.shown; }).length; });
    var out = [], base = 0, all = counts.reduce(function (a, b) { return a + b; }, 0);
    per.forEach(function (m, fi) {
      var N = (o.cont ? all : counts[fi]) + start - 1;
      out.push(m.map(function (x) { return x.shown ? { n: x.idx + start + (o.cont ? base : 0), N: N } : null; }));
      base += counts[fi];
    });
    if (o.digits) out.forEach(function (f) { f.forEach(function (x) { if (x) { x.n = pad(x.n, o.digits); x.N = pad(x.N, o.digits); } }); });
    return out;
  }
  function pad(v, d) { var s = String(v); while (s.length < d) s = "0" + s; return s; }
  // 置く位置。box：ページの見える範囲（{x,y,w,h}、回転前の座標）。rot：ページの回転（0・90・180・270、時計回り）
  // bw・bh：置くもの（文字・画像）の幅と高さ（pt）。pos：tl tc tr ml c mr bl bc br。margin：端からの距離（pt）。angle：見た目の傾き（度、反時計回り）
  // 戻り値 { x, y, rotate }：pdf-lib の drawText・drawImage・drawRectangle にそのまま渡す左下の点と回転（度）
  function place(box, rot, bw, bh, pos, margin, angle) {
    rot = ((Math.round((+rot || 0) / 90) * 90) % 360 + 360) % 360; angle = +angle || 0; margin = +margin || 0;
    var W = rot % 180 ? box.h : box.w, H = rot % 180 ? box.w : box.h;
    var a = angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    var ew = Math.abs(bw * ca) + Math.abs(bh * sa), eh = Math.abs(bw * sa) + Math.abs(bh * ca);
    var p = String(pos || "bc"), v = p.charAt(0), hz = p.length > 1 ? p.charAt(1) : "c";
    if (p === "c") { v = "m"; hz = "c"; }
    var cx = hz === "l" ? margin + ew / 2 : hz === "r" ? W - margin - ew / 2 : W / 2;
    var cy = v === "b" ? margin + eh / 2 : v === "t" ? H - margin - eh / 2 : H / 2;
    var vx = cx - (bw / 2 * ca - bh / 2 * sa), vy = cy - (bw / 2 * sa + bh / 2 * ca);
    var x, y;
    if (rot === 0) { x = vx; y = vy; }
    else if (rot === 90) { x = box.w - vy; y = vx; }
    else if (rot === 180) { x = box.w - vx; y = box.h - vy; }
    else { x = vy; y = box.h - vx; }
    return { x: box.x + x, y: box.y + y, rotate: ((rot + angle) % 360 + 360) % 360, W: W, H: H };
  }
  // 対角線の傾き（左下→右上、見た目の向きで）
  function diagAngle(box, rot) { var W = rot % 180 ? box.h : box.w, H = rot % 180 ? box.w : box.h; return Math.atan2(H, W) * 180 / Math.PI; }
  // 文字が pdf-lib の標準の字体（Helvetica）で書けるか（半角の英数字・記号だけ）
  function ascii(s) { return /^[\x20-\x7e]*$/.test(String(s)); }
  function mm(v) { return (+v || 0) * 72 / 25.4; }
  // 色
  var COLORS = { black: [0.1, 0.1, 0.1], gray: [0.45, 0.45, 0.45], red: [0.80, 0.1, 0.1], blue: [0.1, 0.25, 0.7] };
  function color(name) { return COLORS[name] || COLORS.black; }
  // スタンプを付けるページ。which：all（全部）／first（最初だけ）／range（指定）
  function stampPages(n, which, rangeText, parseRange) {
    if (which === "first") return { pages: n ? [0] : [], errors: [] };
    if (which === "range") return parseRange(rangeText, n);
    var a = []; for (var i = 0; i < n; i++) a.push(i); return { pages: a, errors: [] };
  }
  var api = { label: label, plan: plan, place: place, diagAngle: diagAngle, ascii: ascii, mm: mm, color: color, stampPages: stampPages, FORMATS: FORMATS, nfkc: nfkc };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PdfB = api;
})(this);
