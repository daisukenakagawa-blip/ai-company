(function () {
  "use strict";
  var C = window.GC, B = window.Bingo, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["mode", "size", "max", "free", "count", "per", "title", "seed", "kCall", "kOrder"], st = C.settings("bingo-card-v1", ids), done = false;
  var SAMPLE_WORDS = "りんご\nみかん\nいちご\nぶどう\nもも\nなし\nかき\nくり\nすいか\nメロン\nバナナ\nレモン\nキウイ\nさくらんぼ\nパイナップル\nマンゴー\nゆず\nうめ\nびわ\nいちじく\nざくろ\nライチ\nグレープフルーツ\nブルーベリー\nラズベリー\nパパイヤ\nアボカド\nすもも";
  var SLOT = { 1: { w: 182, h: 270, cols: 1 }, 2: { w: 182, h: 131.5, cols: 1 }, 4: { w: 88, h: 131.5, cols: 2 } };
  function opts() {
    var mode = $("mode").value, size = +$("size").value || 5, W = B.words($("words").value);
    return { mode: mode, size: size, max: Math.max(1, Math.min(999, C.num($("max").value) || 75)), words: W.list, dup: W.dup, free: $("free").checked, count: Math.max(1, Math.min(300, C.num($("count").value) || 1)), seed: $("seed").value.trim() || "bingo", per: +$("per").value || 1, title: $("title").value.trim() };
  }
  function cellText(v, cw) {
    if (v === null) return '<span class="fr" style="font-size:' + (cw * 0.2).toFixed(2) + 'mm">FREE</span>';
    var t = String(v);
    if (/^\d+$/.test(t)) return '<span style="font-size:' + Math.min(cw * 0.42, C.fit(t, cw * 0.86, cw * 0.42)).toFixed(2) + 'mm">' + t + "</span>";
    var one = C.fit(t, cw * 0.88, cw * 0.3);
    if (one >= cw * 0.2 || Array.from(t).length < 4) return '<span style="font-size:' + one.toFixed(2) + 'mm">' + esc(t) + "</span>";
    var a = Array.from(t), h = Math.ceil(a.length / 2), l1 = a.slice(0, h).join(""), l2 = a.slice(h).join(""), f = Math.min(cw * 0.26, C.fit(l1, cw * 0.88, cw * 0.3), C.fit(l2, cw * 0.88, cw * 0.3));
    return '<span style="font-size:' + f.toFixed(2) + 'mm;line-height:1.15">' + esc(l1) + "<br>" + esc(l2) + "</span>";
  }
  function card(g, no, O, slot) {
    var s = O.size, titleH = slot.h > 200 ? 12 : 9, side = Math.min(slot.w - 8, slot.h - titleH - 14 - (B.letters(s) && O.mode === "num" ? 0 : 0)), hasL = O.mode === "num" && B.letters(s), lh = hasL ? side / s * 0.55 : 0;
    side = Math.min(side, slot.h - titleH - 12 - lh); var cw = side / s, title = O.title || "ビンゴ";
    var h = '<div class="slot' + (O.per > 1 ? " cut" : "") + '" style="width:' + slot.w + "mm;height:" + slot.h + 'mm"><div class="tt" style="width:' + side + 'mm"><b style="font-size:' + C.fit(title, side - 22, titleH * 0.62, titleH * 0.62) + 'mm">' + esc(title) + '</b><span class="no">No.' + String(no).padStart(3, "0") + "</span></div>";
    h += '<table class="bg" style="width:' + side + 'mm">';
    if (hasL) h += "<tr>" + B.letters(s).map(function (L) { return '<th style="height:' + lh + "mm;font-size:" + (lh * 0.7).toFixed(2) + 'mm">' + L + "</th>"; }).join("") + "</tr>";
    for (var r = 0; r < s; r++) { h += "<tr>"; for (var c = 0; c < s; c++) h += '<td style="width:' + cw + "mm;height:" + cw + 'mm">' + cellText(g[r * s + c], cw) + "</td>"; h += "</tr>"; }
    return h + "</table></div>";
  }
  function cardPages(cards, O) {
    var slot = SLOT[O.per], pages = [];
    B.chunk(cards.map(function (g, i) { return card(g, i + 1, O, slot); }), O.per).forEach(function (cs) { pages.push('<div class="pg cards c' + O.per + '">' + cs.join("") + "</div>"); });
    return pages;
  }
  function allItems(O) { if (O.mode === "word") return O.words.slice(); var a = []; for (var n = 1; n <= O.max; n++) a.push(n); return a; }
  function callPages(O) {
    var items = allItems(O), num = O.mode === "num", perRow = num ? 10 : 4, rows = num ? 26 : 24, out = [], cw = 182 / perRow;
    B.chunk(items, perRow * rows).forEach(function (part, pi, all) {
      var h = '<div class="pg"><div class="hd"><b>' + esc((O.title || "ビンゴ") + "　読み上げ用のチェック表") + '</b><span>出たものに印を付けます' + (all.length > 1 ? "　" + (pi + 1) + "／" + all.length : "") + '</span></div><table class="ck">';
      B.chunk(part, perRow).forEach(function (rw) { h += "<tr>" + rw.map(function (v) { var t = String(v); return '<td style="width:' + cw + 'mm"><i>□</i><span style="font-size:' + C.fit(t, cw - 9, 5, 5) + 'mm">' + esc(t) + "</span></td>"; }).join("") + "</tr>"; });
      out.push(h + "</table></div>");
    });
    return out;
  }
  function orderPages(O) {
    var ord = B.callOrder(O), num = O.mode === "num", cols = num ? 6 : 3, rows = 28, cw = 182 / cols, out = [];
    B.chunk(ord, cols * rows).forEach(function (part, pi, all) {
      var h = '<div class="pg"><div class="hd"><b>' + esc((O.title || "ビンゴ") + "　読み上げる順番") + '</b><span>抽選の道具の代わりに、上から順に読み上げます' + (all.length > 1 ? "　" + (pi + 1) + "／" + all.length : "") + '</span></div><table class="od">';
      for (var r = 0; r < rows; r++) { var line = ""; for (var c = 0; c < cols; c++) { var i = c * rows + r; if (i >= part.length) { line += '<td style="width:' + cw + 'mm"></td>'; continue; } var t = String(part[i]); line += '<td style="width:' + cw + 'mm"><em>' + (pi * cols * rows + i + 1) + '</em><span style="font-size:' + C.fit(t, cw - 14, 4.6, 4.6) + 'mm">' + esc(t) + "</span></td>"; } if (line.indexOf("<em>") >= 0) h += "<tr>" + line + "</tr>"; }
      out.push(h + "</table></div>");
    });
    return out;
  }
  function run(ev) {
    var O = opts(), msgs = [], quiet = ev === "auto";
    $("wordsBox").style.display = O.mode === "word" ? "" : "none"; $("maxBox").style.display = O.mode === "num" ? "" : "none";
    var err = B.check(O); if (err) { if (!quiet) alert(err); return; }
    if (O.dup.length) msgs.push("同じ言葉 " + O.dup.length + " 個（" + O.dup.slice(0, 3).join("・") + (O.dup.length > 3 ? " ほか" : "") + "）を1つにまとめました。");
    var want = O.count;
    if (LIMIT && O.count > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 枚だけ作りました（指定は " + O.count + " 枚）。"); O.count = LIMIT; }
    var cards = B.make(O);
    if (cards.length < O.count) msgs.push("この言葉の数では、違う並びのカードは " + cards.length + " 枚までしか作れませんでした。言葉を増やすか、マスを小さくしてください。");
    if (O.mode === "word" && O.words.length < O.size * O.size + 4) msgs.push("言葉が少ないと、どのカードにも同じ言葉が並び、同時にビンゴが出やすくなります（目安はマスの数の1.5倍以上）。");
    var pages = cardPages(cards, O);
    if ($("kCall").checked) pages = pages.concat(callPages(O));
    if ($("kOrder").checked) pages = pages.concat(orderPages(O));
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = "カード " + cards.length + " 枚（" + Math.ceil(cards.length / O.per) + " ページ）／" + (O.mode === "num" ? "1〜" + O.max : "言葉 " + O.words.length + " 個") + "／合言葉「" + O.seed + "」" + (want !== O.count ? "" : "");
  }
  function toggle() { var w = $("mode").value === "word"; $("wordsBox").style.display = w ? "" : "none"; $("maxBox").style.display = w ? "none" : ""; }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); if (!$("seed").value) $("seed").value = String(1000 + Math.floor(Math.random() * 9000)); toggle();
    C.readFile("file", "words", function () { if (done) run("auto"); });
    $("mode").addEventListener("change", toggle);
    $("sampleBtn").onclick = function () { $("mode").value = "word"; $("size").value = "4"; $("words").value = SAMPLE_WORDS; $("count").value = "6"; $("per").value = "2"; $("title").value = "くだものビンゴ"; toggle(); run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    $("newSeed").onclick = function () { $("seed").value = String(1000 + Math.floor(Math.random() * 9000)); if (done) run("auto"); };
    ids.concat(["words"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
