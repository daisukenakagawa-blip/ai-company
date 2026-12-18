(function () {
  "use strict";
  var C = window.GC, S = window.Shina, T = window.Tate, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["font", "pstyle", "tax", "round", "taxLab", "red", "frame", "kTan", "tanN", "kList", "kMenu", "title", "shop"], st = C.settings("oshinagaki-v1", ids), done = false;
  var SAMPLE = "【焼き物】\n焼き鳥 盛り合わせ,780,五本\nほっけの開き,680\n厚焼き玉子,480,だし巻き\n【揚げ物】\n鶏の唐揚げ,580,おすすめ\n季節の天ぷら,880,旬の野菜と海老\nフライドポテト,380\n【ご飯もの】\n焼きおにぎり,280,二個\nお茶漬け,450,梅・鮭・明太子\n【お飲み物】\n生ビール,550\n日本酒 一合,600\nウーロン茶,250";
  function r2(n) { return Math.round(n * 100) / 100; }
  function vcol(s, cx, y, fs, k) { return { s: s, x: cx - fs * 0.6, y: y, w: fs * 1.2, fs: fs, k: k || "" }; }
  function priceOf(it, vert) { var v = it.v, rate = +$("tax").value; return S.price({ v: S.tax(v, rate, $("round").value), raw: it.raw }, vert, $("pstyle").value); }
  // 短冊：w×297 の1本
  function tanzaku(it, x, w) {
    var top = 14, nameH = 297 * 0.6, pTop = 297 * 0.66, pH = 297 - 16 - pTop, parts = [], k = $("red").checked ? "pr" : "";
    var nm = T.vtext(it.name, "kanji").replace(/ /g, "　"), cs = S.cols(nm, 8), n = Math.max.apply(null, cs.map(function (c) { return Array.from(c).length; }));
    var note = it.note ? T.vtext(it.note, "kanji") : "", nf = note ? Math.min(w * 0.12, 6, (nameH * 0.9) / Array.from(note).length) : 0;
    var aw = w - 8 - (note ? nf * 1.6 : 0), fs = Math.min(cs.length > 1 ? aw * 0.42 : aw * 0.66, nameH / n), used = n * fs, y0 = top + (nameH - used) / 2;
    var cx0 = x + 4 + (note ? nf * 1.6 : 0) + aw / 2;
    cs.forEach(function (c, i) { var cx = cs.length > 1 ? cx0 + (i === 0 ? 1 : -1) * fs * 0.62 : cx0; parts.push(vcol(c, cx, y0 + (i === 1 ? fs * Math.max(0, Math.min(1, n - Array.from(c).length)) : 0), fs, "nm")); });
    if (note) parts.push(vcol(note, x + 4 + nf * 0.8, top + 2, nf, "nt"));
    var p = priceOf(it, true), pn = Array.from(p).length; if (pn) { var pf = Math.min(w * 0.36, 12, pH / pn); parts.push(vcol(p, x + w / 2, pTop + (pH - pn * pf) / 2, pf, k)); }
    return '<div class="tz" style="left:' + r2(x) + "mm;width:" + r2(w) + 'mm">' + ($("frame").checked ? '<div class="tf"></div>' : "") + "</div>" + T.html(parts.map(function (q) { q.x = r2(q.x); return q; }));
  }
  // 縦書きのお品書き（A4 縦、右から左へ）
  function listPages(items) {
    var title = T.vtext($("title").value.trim() || "お品書き", "kanji"), shop = $("shop").value.trim(), k = $("red").checked ? "pr" : "", tf = Math.min(15, 250 / Math.max(1, Array.from(title).length)), right = 210 - 14 - tf * 1.6;
    var cols = items.map(function (it) { return it.head ? { h: T.vtext(it.head, "kanji") } : { n: T.vtext(it.name, "kanji").replace(/ /g, "　"), p: priceOf(it, true) }; });
    var avail = right - 14 - (shop ? 9 : 0), per = Math.max(4, Math.floor(avail / (5 * 1.85))), pages = [];
    S.chunk(cols, per * 2).forEach(function (cs, pi, all) {
      // 品名と値段の長さから上下に入る大きさを決める。値段は品名の下にそろえる。品が少なく縦が余るときは、上下2段に分けて字を大きく
      var mn = Math.min(14, Math.max.apply(null, [1].concat(cs.map(function (c) { return c.n ? Array.from(c.n).length : c.h ? Array.from(c.h).length * 1.15 : 0; })))), mp = Math.max.apply(null, [0].concat(cs.map(function (c) { return c.p ? Array.from(c.p).length : 0; }))), u = mn + 1.5 + mp * 0.78;
      function size(nc, H) { return Math.min(13, avail / (nc * 1.7), H / u); }
      var H1 = 297 - 26 - 16, f1 = cs.length <= per ? size(cs.length, H1) : 0, h2 = Math.ceil(cs.length / 2), f2 = size(h2, (H1 - 8) / 2), two = f2 > f1 * 1.1, bands = two ? [cs.slice(0, h2), cs.slice(h2)] : [cs];
      var fs = two ? f2 : f1, parts = [vcol(title, 210 - 14 - tf * 0.7, 16, tf, "tt")];
      bands.forEach(function (bc, bi) {
        var top = 26 + bi * (H1 + 8) / 2, pBot = top + fs * u, pitch = Math.min(fs * 2.3, avail / bc.length), x = right - pitch / 2;
        bc.forEach(function (c) {
          if (c.h) { var hf = Math.min(fs * 1.15, (pBot - top + (bi ? 0 : 10)) / Array.from(c.h).length); parts.push(vcol(c.h, x, bi ? top : top - 10, hf, "hd")); }
          else {
            var n = Array.from(c.n).length, pn = Array.from(c.p).length, pf = fs * 0.78, nf = Math.min(fs, (pBot - top - pn * pf - fs * 0.8) / n);
            parts.push(vcol(c.n, x, top, nf, "nm")); if (pn) parts.push(vcol(c.p, x, pBot - pn * pf, pf, k));
          }
          x -= pitch;
        });
      });
      if (shop) parts.push(vcol(T.vtext(shop, "kanji"), 18, 297 - 16 - Math.min(5, 200 / Array.from(shop).length) * Array.from(shop).length, Math.min(5, 200 / Array.from(shop).length), "sh"));
      pages.push(($("frame").checked ? '<div class="lf"></div>' : "") + T.html(parts) + (all.length > 1 ? '<div class="pg">' + (pi + 1) + "／" + all.length + "</div>" : ""));
    });
    return pages;
  }
  // 卓上メニュー（横書き、A4 縦）
  function menuPages(items) {
    var title = $("title").value.trim() || "お品書き", shop = $("shop").value.trim(), lab = $("taxLab").checked, pages = [];
    var rows = items.map(function (it) { return it.head ? { h: it.head, u: 1.7 } : { n: it.name, p: priceOf(it, false), note: it.note, u: it.note ? 1.55 : 1 }; });
    var units = rows.reduce(function (t, r) { return t + r.u; }, 0), colsN = units > 22 ? 2 : 1, avail = 297 - 52, per = colsN * avail / (5 * 1.75) * 0.9;
    // ページに分ける（1ページに入る行の量まで）
    var groups = [], cur = [], u = 0; rows.forEach(function (r) { if (u + r.u > per && cur.length) { groups.push(cur); cur = []; u = 0; } cur.push(r); u += r.u; }); if (cur.length) groups.push(cur);
    groups.forEach(function (g, pi) {
      var gu = g.reduce(function (t, r) { return t + r.u; }, 0), fs = Math.min(7.2, colsN * avail / (gu * 1.75) * 0.9), cw = colsN === 2 ? 87 : 150, split = [], acc = 0;
      if (colsN === 2) { g.forEach(function (r) { (acc + r.u / 2 <= gu / 2 ? split[0] = split[0] || [] : split[1] = split[1] || []).push(r); acc += r.u; }); } else split = [g];
      var html = '<div class="mt" style="font-size:' + Math.min(11, 170 / C.em(title)) + 'mm">' + esc(title) + "</div>";
      split.forEach(function (col, ci) {
        html += '<div class="mc" style="left:' + (colsN === 2 ? 14 + ci * 95 : 30) + "mm;width:" + cw + "mm;font-size:" + r2(fs) + 'mm">' + col.map(function (r) {
          if (r.h) return '<div class="mh">' + esc(r.h) + "</div>";
          var nf = Math.min(1, (cw - C.em(r.p) * fs * 1.15 - 6) / (C.em(r.n) * fs * 1.06));
          return '<div class="mr"><span class="mn" style="font-size:' + r2(fs * Math.max(0.3, nf)) + 'mm">' + esc(r.n) + '</span><span class="md"></span><span class="mp' + ($("red").checked ? " pr" : "") + '">' + esc(r.p) + "</span></div>" + (r.note ? '<div class="mo" style="font-size:' + r2(Math.min(fs * 0.62, (cw - 6) / (C.em(r.note) * 1.04))) + 'mm">' + esc(r.note) + "</div>" : "");
        }).join("") + "</div>";
      });
      html += '<div class="mf2">' + esc(shop) + (lab ? "　表示の値段は税込です" : "") + (groups.length > 1 ? "　" + (pi + 1) + "／" + groups.length : "") + "</div>";
      pages.push(($("frame").checked ? '<div class="lf"></div>' : "") + html);
    });
    return pages;
  }
  function run() {
    var P = S.parse($("items").value), msgs = P.bad.slice(), items = P.items, pages = [], cnt = [];
    if (!P.count) { alert("品名と値段を入れてください（1行に1品。例：焼き鳥,780）"); return; }
    if (P.count > 300) { alert("品数は 300 までにしてください"); return; }
    if (LIMIT && P.count > LIMIT) { var n = 0; items = items.filter(function (x) { return x.head || ++n <= LIMIT; }); msgs.push("お試し版のため、最初の " + LIMIT + " 品だけ作りました（全部で " + P.count + " 品）。"); }
    var real = items.filter(function (x) { return !x.head; });
    if ($("kTan").checked) { var N = +$("tanN").value || 3, w = 210 / N, n0 = pages.length; S.chunk(real, N).forEach(function (g) { pages.push(g.map(function (it, i) { return tanzaku(it, i * w, w); }).join("") + ($("cut").checked ? g.map(function (x, i) { return i ? '<i class="cl" style="left:' + r2(i * w) + 'mm"></i>' : ""; }).join("") : "")); }); cnt.push("短冊 " + (pages.length - n0) + "ページ"); }
    if ($("kList").checked) { var a = listPages(items); pages = pages.concat(a); cnt.push("お品書き " + a.length + "ページ"); }
    if ($("kMenu").checked) { var b = menuPages(items); pages = pages.concat(b); cnt.push("卓上メニュー " + b.length + "ページ"); }
    if (!pages.length) { alert("作るものを1つ以上選んでください"); return; }
    if (+$("tax").value) msgs.push("入力した値段を税抜として、税込（" + $("tax").value + "%・" + { floor: "切り捨て", round: "四捨五入", ceil: "切り上げ" }[$("round").value] + "）に直して出しています。");
    document.body.className = $("font").value; st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs); $("count").textContent = real.length + " 品／" + cnt.join("、");
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); C.readFile("file", "items", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("items").value = SAMPLE; if (!$("shop").value) $("shop").value = "居酒屋 見本"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["items", "cut"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
