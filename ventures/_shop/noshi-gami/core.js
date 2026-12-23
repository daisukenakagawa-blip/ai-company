/* のし紙の名入れ印刷：表書きと水引の選び方、紙の上の配置の計算（ブラウザと Node の両方で動く。データは送信しない） */
(function (root) {
  "use strict";
  var node = typeof require !== "undefined" && typeof module !== "undefined";
  var T = node ? require("./tate.js") : root.Tate, C = node ? require("./common.js") : root.GC;
  // 水引：cho＝蝶結び（何度あってもよいこと）、kiri＝結び切り（一度きりにしたいこと）
  // 色：kohaku＝紅白、kokubyaku＝黒白、kibyaku＝黄白。noshi：右上の「のし」を付けるか
  var GROUPS = [
    { label: "お祝い・お礼（紅白・蝶結び・のし付き）", musubi: "cho", color: "kohaku", noshi: true,
      list: ["御年賀", "御年始", "寒中御見舞", "御歳暮", "御中元", "御礼", "御祝", "内祝", "出産内祝", "入学内祝", "祝御入学", "祝御卒業", "御挨拶", "粗品", "寸志", "御餞別"] },
    { label: "結婚・快気祝い（紅白・結び切り・のし付き）", musubi: "kiri", color: "kohaku", noshi: true,
      list: ["寿", "御結婚御祝", "結婚内祝", "快気祝", "快気内祝"] },
    { label: "お見舞い（紅白・結び切り・のし無し）", musubi: "kiri", color: "kohaku", noshi: false, list: ["御見舞"] },
    { label: "弔事（黒白・結び切り・のし無し）", musubi: "kiri", color: "kokubyaku", noshi: false, list: ["志", "御供"] },
    { label: "弔事・主に関西（黄白・結び切り・のし無し）", musubi: "kiri", color: "kibyaku", noshi: false, list: ["粗供養", "満中陰志"] }
  ];
  function preset(word) {
    var w = C.clean(word).replace(/\s/g, "");
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].list.indexOf(w) >= 0) return { musubi: GROUPS[i].musubi, color: GROUPS[i].color, noshi: GROUPS[i].noshi, group: i };
    return null;
  }
  // 紙の形：W×H（mm、のし紙そのものの向き）、by＝水引の中心の高さ、bt＝水引の太さ、hmax＝表書きの文字の最大
  var KINDS = {
    yoko: { label: "A4 横（箱の上に大きく）", W: 297, H: 210, by: 0.5, bt: 9, hmax: 27, mt: 14, mb: 12, mx: 12, noshi: { x: 267, y: 36, h: 46 }, per: 1 },
    tate: { label: "A4 縦", W: 210, H: 297, by: 0.45, bt: 8, hmax: 26, mt: 16, mb: 14, mx: 12, noshi: { x: 184, y: 36, h: 44 }, per: 1 },
    tanzaku: { label: "短冊（A4 から3本、70×297mm）", W: 70, H: 297, by: 0.3, bt: 5, hmax: 20, mt: 12, mb: 12, mx: 4, noshi: { x: 61, y: 20, h: 26 }, per: 3 }
  };
  var TAN50 = Math.tan(50 * Math.PI / 180), COS50 = Math.cos(50 * Math.PI / 180), SIN50 = Math.sin(50 * Math.PI / 180);
  // 字数（全角の空白は 0.4 字に数える：姓と名の間）
  function elen(s) { var n = 0; Array.from(s).forEach(function (c) { n += c === "　" ? 0.4 : 1; }); return n; }
  // 1列の文字：ys＝各字の上端
  function col(s, x, y, fs, step, k) { var ys = [], t = y; Array.from(s).forEach(function (c) { if (c === "　") { t += step * 0.4; return; } ys.push(t); t += step; }); return { s: s.replace(/　/g, ""), x: x, y: y, w: fs * 1.1, fs: fs, step: step, k: k, ys: ys.length ? ys : [y] }; }
  function isGaiichido(s) { return /^[外他].*同$/.test(s); }
  // 一覧の読み取り：1行に1枚「表書き,名前,会社名」。連名は名前の中を「／」で区切る
  function parseList(text) {
    return C.parseTable(text).filter(function (r) { return !/^表書き$/.test(r[0]); }).map(function (r) {
      return { omote: r[0] || "", names: String(r[1] || "").split(/[／\/]/).map(function (x) { return C.clean(x); }).filter(Boolean), company: C.clean(r[2] || ""), furi: "" };
    }).filter(function (e) { return e.omote || e.names.length; });
  }
  function bez(p0, p1, p2, p3, t) { var u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }
  // 水引の形（ブラウザでは SVG に、試験では文字との重なりの確認に使う）
  function cord(K, musubi) {
    var W = K.W, cx = W / 2, by = K.H * K.by, bt = K.bt, L = bt * 4.5, Tl = musubi === "cho" ? bt * 4.5 : bt * 5, rw = bt * 0.75, o = { loops: [], tails: [], rw: rw, cx: cx, by: by, bt: bt };
    [1, -1].forEach(function (s) {
      if (musubi === "cho") o.loops.push({ s: s, p: [[cx + s * bt * 0.6, by - bt * 0.35], [cx + s * L * 0.3, by - L * 0.55], [cx + s * L * 1.05, by - L * 0.62], [cx + s * L * 0.94, by - L * 0.34]], q: [[cx + s * L * 0.94, by - L * 0.34], [cx + s * L * 0.85, by - L * 0.05], [cx + s * L * 0.3, by + bt * 0.4], [cx + s * bt * 0.6, by + bt * 0.15]] });
      var a = [cx + s * bt * 0.4, by + bt * 0.3], b = [cx + s * Tl * COS50, by + bt * 0.3 + Tl * SIN50];
      o.tails.push({ s: s, a: a, b: b, m: [(a[0] + b[0]) / 2 + s * bt * 0.15, (a[1] + b[1]) / 2 - bt * 0.15] });
    });
    o.knot = { x: cx - bt * 0.75, y: by - bt * 0.7, w: bt * 1.5, h: bt * 1.4 };
    return o;
  }
  // 水引の線の上の点（試験用）
  function cordPoints(o) {
    var pts = [];
    o.loops.forEach(function (l) { for (var t = 0; t <= 1.0001; t += 0.02) { pts.push(bez(l.p[0], l.p[1], l.p[2], l.p[3], t)); pts.push(bez(l.q[0], l.q[1], l.q[2], l.q[3], t)); } });
    o.tails.forEach(function (l) { for (var t = 0; t <= 1.0001; t += 0.02) { var u = 1 - t; pts.push([u * u * l.a[0] + 2 * u * t * l.m[0] + t * t * l.b[0], u * u * l.a[1] + 2 * u * t * l.m[1] + t * t * l.b[1]]); } });
    return pts;
  }
  // 1枚ののし紙の配置。e：{omote, names[], company, furi}、opt：{kind, musubi, noshi}
  function layout(e, opt) {
    var K = KINDS[opt.kind] || KINDS.yoko, W = K.W, H = K.H, cx = W / 2, by = H * K.by, bt = K.bt, musubi = opt.musubi || "cho", L = bt * 4.5;
    var cols = [], warn = [], o = cord(K, musubi);
    // 表書き
    var om = T.vtext(C.clean(e.omote).replace(/\s/g, ""), "kanji"), n = Array.from(om).length, hoFs = 0;
    // 表書きの欄（中心から左右 c mm）の下端と、水引の輪・結び目との間をあける（輪の線の上の点から求める）
    var loopPts = cordPoints({ loops: o.loops, tails: [] });
    function clearAbove(c) {
      var top = by - bt * 0.7, lim = c + o.rw / 2 + 2.5;
      loopPts.forEach(function (p) { if (Math.abs(p[0] - cx) < lim) top = Math.min(top, p[1] - o.rw / 2); });
      return by - top + 3;
    }
    if (n) {
      for (var fs = K.hmax; fs >= 3; fs -= 0.25) {
        var c = fs * 0.55, bottom = by - clearAbove(c), avail = bottom - K.mt;
        if (n * fs * 1.06 <= avail && fs * 1.1 <= W - 2 * K.mx) break;
      }
      hoFs = fs; c = fs * 0.55; bottom = by - clearAbove(c); avail = bottom - K.mt;
      var step = n > 1 ? Math.min(fs * 1.35, avail / n) : fs, hh = step * (n - 1) + fs;
      cols.push(col(om, cx - fs * 0.55, K.mt + (avail - hh) / 2, fs, step, "om"));
      if (fs < K.hmax * 0.45) warn.push("表書き「" + e.omote + "」が長いため、文字が小さくなっています。");
    }
    // 名前（連名は右から順に）、会社名・肩書き（右側に小さく）、ふりがな（1名のときだけ、名前の右に小さく）
    var names = (e.names || []).map(function (x) { return T.vtext(C.clean(x), "kanji"); }).filter(Boolean);
    var comp = T.vtext(C.clean(e.company || ""), "kanji"), furi = names.length === 1 ? C.clean(e.furi || "").replace(/\s/g, "") : "";
    if (names.length || comp) {
      var nmax = Math.min(K.hmax * 0.8, hoFs ? hoFs * 0.85 : K.hmax * 0.8), best = null;
      for (var f = nmax; f >= 2.5; f -= 0.2) {
        // 名前の組は中心にそろえ、会社名・ふりがなはその右に置く
        var nparts = [], side = [], nw = 0, sw = 0;
        names.forEach(function (s) { var g = isGaiichido(s); nparts.push({ s: s, k: g ? "ga" : "nm", w: f * (g ? 0.95 : 1.25), fs: f * (g ? 0.72 : 1) }); });
        if (furi) side.push({ s: furi, k: "fu", w: f * 0.42, fs: f * 0.34 });
        if (comp) side.push({ s: comp, k: "co", w: f * 0.62, fs: f * 0.55 });
        nparts.forEach(function (q) { nw += q.w; }); side.forEach(function (q) { sw += q.w; });
        var left = names.length ? nw / 2 : sw / 2, right = names.length ? nw / 2 + sw : sw / 2, g = Math.max(left, right);
        var top = by + Math.max(bt * 0.7 + 3, bt * 0.3 + Math.max(0, g + 0.12 * bt + 5.5 - 0.4 * bt) * TAN50 + bt * 0.35), av = H - K.mb - top;
        var need = 0; nparts.forEach(function (q) { need = Math.max(need, elen(q.s) * q.fs * 1.05); });
        if (!names.length) need = Math.min(av, elen(comp) * f * 0.55 * 1.05);
        if (need <= av && cx - left >= K.mx && cx + right <= W - K.mx) { best = { nparts: nparts, side: side, left: left, top: top, av: av, f: f, need: need }; break; }
      }
      if (!best) { warn.push("名前が長すぎて入りません。連名を減らすか、短冊をやめて A4 を選んでください。"); }
      else {
        var y0 = best.top + (best.av - best.need) * 0.3, x = cx + (names.length ? best.left : best.left);
        var place = function (q) {
          x -= q.w; var fsz = q.fs, st = fsz * 1.05, len = elen(q.s), y = y0;
          if (q.k === "co") { var lim = best.top + best.av - y0; if (len * fsz * 1.05 > lim) { fsz = lim / (len * 1.05); st = fsz * 1.05; } }
          if (q.k === "fu") { st = Math.min(fsz * 2, best.need / len); y = y0 + Math.max(0, (best.need - st * len) / 2); }
          cols.push(col(q.s, x + (q.w - fsz * 1.1) / 2, y, fsz, st, q.k));
        };
        if (names.length) { x = cx + best.left + best.side.reduce(function (t, q) { return t + q.w; }, 0); best.side.slice().reverse().forEach(place); best.nparts.forEach(place); }
        else best.side.forEach(place);
        if (best.f < 6) warn.push("名前が長いため、文字が小さくなっています（会社名・肩書きは「会社名・肩書き」の欄に分けると大きくなります）。");
        if (names.length > 4) warn.push("連名は3名までが一般的です。4名以上のときは、代表者の名前と「外一同」にすることが多いです。");
      }
    }
    return { W: W, H: H, kind: opt.kind, cord: o, noshi: opt.noshi ? K.noshi : null, cols: cols, warn: warn };
  }
  // 文字の欄（試験・はみ出しの確認用）
  function boxes(L) { return L.cols.map(function (c) { return { x: c.x, y: c.y, w: c.w, h: c.ys[c.ys.length - 1] - c.y + c.fs, k: c.k }; }); }
  var api = { GROUPS: GROUPS, KINDS: KINDS, preset: preset, parseList: parseList, layout: layout, cord: cord, cordPoints: cordPoints, boxes: boxes, isGaiichido: isGaiichido };
  if (node) module.exports = api; else root.Noshi = api;
})(this);
