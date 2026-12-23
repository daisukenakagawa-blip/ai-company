(function () {
  "use strict";
  var C = window.GC, P = window.Pochi, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["size", "theme", "pat", "font", "copies", "omoteDef"], st = C.settings("pochi-bukuro-v1", ids), done = false;
  var THEMES = { aka: ["#c8102e", "#fbe3e6", "赤"], momo: ["#d6456f", "#fde7ef", "桃"], kin: ["#a87a12", "#f8efd6", "金茶"], ao: ["#1d5fa8", "#e3edf8", "青"], midori: ["#2e7d4f", "#e3f1e8", "緑"], kuro: ["#333333", "#ececec", "墨（寸志・心付けなど）"] };
  var PATS = { dots: "水玉", ichimatsu: "市松", seigaiha: "青海波", plain: "無地（帯だけ）" };
  var FONTS = {
    mincho: '"Yu Mincho","YuMincho","Hiragino Mincho ProN","Noto Serif JP","MS PMincho",serif',
    maru: '"Hiragino Maru Gothic ProN","Hiragino Maru Gothic Pro","BIZ UDGothic","Yu Gothic","YuGothic","Noto Sans JP",sans-serif',
    kyokasho: '"UD Digi Kyokasho N-R","UDデジタル教科書体 N-R","YuKyokasho","Yu Kyokasho","Yu Mincho","YuMincho",serif'
  };
  var uid = 0;
  function r(n) { return Math.round(n * 100) / 100; }
  function pattern(id, pat, c, t) {
    if (pat === "dots") return '<pattern id="' + id + '" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="' + t + '"/><circle cx="1.5" cy="1.5" r="1.3" fill="' + c + '"/><circle cx="4.5" cy="4.5" r="1.3" fill="' + c + '"/></pattern>';
    if (pat === "ichimatsu") return '<pattern id="' + id + '" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="' + t + '"/><rect width="4" height="4" fill="' + c + '"/><rect x="4" y="4" width="4" height="4" fill="' + c + '"/></pattern>';
    if (pat === "seigaiha") {
      var g = function (cx, cy) { return [3.8, 2.7, 1.6].map(function (rr) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="' + t + '" stroke="' + c + '" stroke-width="0.45"/>'; }).join(""); };
      return '<pattern id="' + id + '" width="8" height="4" patternUnits="userSpaceOnUse"><rect width="8" height="4" fill="' + t + '"/>' + g(0, 0) + g(8, 0) + g(4, 2) + g(0, 4) + g(8, 4) + "</pattern>";
    }
    return '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="' + c + '"/></pattern>';
  }
  function svg(L, O) {
    var id = "pp" + (++uid), th = THEMES[O.theme] || THEMES.aka, c = th[0], t = th[1];
    var b = L.back, f = L.front, W = L.size.W, H = L.size.H, TAB = P.TAB, TOP = P.TOP, BOT = P.BOT, X2 = f.x + W, Y2 = TOP + H;
    var outline = [[TAB, TOP], [f.x, TOP], [f.x + 3, 2], [X2 - 3, 2], [X2, TOP], [X2, Y2], [X2 - 3, Y2 + BOT - 2], [f.x + 3, Y2 + BOT - 2], [f.x, Y2], [TAB, Y2], [2, Y2 - 6], [2, TOP + 6]].map(function (p) { return r(p[0]) + "," + r(p[1]); }).join(" ");
    var fill = "url(#" + id + ")", h = "<defs>" + pattern(id, O.pat, c, t) + "</defs>";
    h += '<polygon points="' + outline + '" fill="#fff"/>';
    // ふた・底・のりしろ
    h += '<polygon points="' + [[f.x, TOP], [f.x + 3, 2], [X2 - 3, 2], [X2, TOP]].map(function (p) { return r(p[0]) + "," + r(p[1]); }).join(" ") + '" fill="' + (O.pat === "plain" ? t : fill) + '"/>';
    h += '<polygon points="' + [[X2, Y2], [X2 - 3, Y2 + BOT - 2], [f.x + 3, Y2 + BOT - 2], [f.x, Y2]].map(function (p) { return r(p[0]) + "," + r(p[1]); }).join(" ") + '" fill="' + t + '"/>';
    h += '<polygon points="' + [[TAB, Y2], [2, Y2 - 6], [2, TOP + 6], [TAB, TOP]].map(function (p) { return r(p[0]) + "," + r(p[1]); }).join(" ") + '" fill="' + t + '"/>';
    // 表：上下の帯と白い札
    h += '<rect x="' + f.x + '" y="' + TOP + '" width="' + W + '" height="' + r(H * 0.13) + '" fill="' + fill + '"/>';
    h += '<rect x="' + f.x + '" y="' + r(TOP + H * 0.85) + '" width="' + W + '" height="' + r(H * 0.15) + '" fill="' + fill + '"/>';
    h += '<rect x="' + r(f.x + 1.5) + '" y="' + r(TOP + 1.5) + '" width="' + r(W - 3) + '" height="' + r(H - 3) + '" fill="none" stroke="' + c + '" stroke-width="0.35"/>';
    var lb = L.label;
    h += '<rect x="' + r(lb.x) + '" y="' + r(lb.y) + '" width="' + r(lb.w) + '" height="' + r(lb.h) + '" fill="#fff" stroke="' + c + '" stroke-width="0.6"/>';
    h += '<rect x="' + r(lb.x + 1) + '" y="' + r(lb.y + 1) + '" width="' + r(lb.w - 2) + '" height="' + r(lb.h - 2) + '" fill="none" stroke="' + c + '" stroke-width="0.25"/>';
    // 裏：細い枠と下の帯
    h += '<rect x="' + r(b.x + 1.5) + '" y="' + r(TOP + 1.5) + '" width="' + r(W - 3) + '" height="' + r(H - 3) + '" fill="none" stroke="' + c + '" stroke-width="0.25"/>';
    h += '<rect x="' + b.x + '" y="' + r(TOP + H * 0.94) + '" width="' + W + '" height="' + r(H * 0.06) + '" fill="' + fill + '"/>';
    // 切り取り線（実線）と折り線（点線）
    h += '<polygon points="' + outline + '" fill="none" stroke="#888" stroke-width="0.25"/>';
    [[f.x, TOP, f.x, Y2], [TAB, TOP, TAB, Y2], [f.x, TOP, X2, TOP], [f.x, Y2, X2, Y2]].forEach(function (l) { h += '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" stroke="#999" stroke-width="0.25" stroke-dasharray="1.2 1.2"/>'; });
    return '<svg style="position:absolute;left:0;top:0" width="' + L.W + 'mm" height="' + L.H + 'mm" viewBox="0 0 ' + L.W + " " + L.H + '">' + h + "</svg>";
  }
  function text(L, O) {
    var col = (THEMES[O.theme] || THEMES.aka)[0];
    return L.cols.map(function (c) {
      return '<div class="vc ' + c.k + '" style="left:' + r(c.x) + "mm;top:" + r(c.y) + "mm;width:" + r(c.fs) + "mm;font-size:" + r(c.fs) + "mm;" + (c.k === "om" ? "color:" + col : "") + '">' + esc(c.s) + "</div>";
    }).join("");
  }
  function one(L, O, pos) {
    var wm = LIMIT ? '<div class="wm" style="left:' + r(L.front.x) + "mm;width:" + L.size.W + 'mm">お試し版</div>' : "";
    return '<div class="pb" style="left:' + pos.x + "mm;top:" + pos.y + "mm;width:" + L.W + "mm;height:" + L.H + "mm;font-family:" + esc(FONTS[O.font] || FONTS.mincho) + '">' + svg(L, O) + text(L, O) + wm + "</div>";
  }
  function entries() {
    var list = $("list").value.trim(), def = $("omoteDef").value;
    if (list) return P.parseList(list, C.parseTable).map(function (e) { if (!C.clean(e.omote)) e.omote = def; return e; });
    return [{ to: $("to").value, from: $("from").value, kin: $("kin").value, omote: def }];
  }
  function opts() { return { size: $("size").value, theme: $("theme").value, pat: $("pat").value, font: $("font").value, copies: Math.max(1, Math.min(50, C.num($("copies").value) || 1)) }; }
  function run(ev) {
    var O = opts(), E = entries(), msgs = [], items = [];
    E.forEach(function (e, i) {
      var L = P.layout(e, O);
      L.warn.forEach(function (w) { msgs.push((E.length > 1 ? (i + 1) + "枚目：" : "") + w); });
      for (var k = 0; k < O.copies; k++) items.push(L);
    });
    var want = items.length;
    if (LIMIT && items.length > LIMIT) { items = items.slice(0, LIMIT); msgs.push("お試し版のため、最初の " + LIMIT + " 枚だけ作りました（指定は " + want + " 枚）。"); }
    var pos = P.perPage(O.size), pages = [];
    for (var i = 0; i < items.length; i += pos.length) pages.push(items.slice(i, i + pos.length).map(function (L, j) { return one(L, O, pos[j]); }).join(""));
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = "ポチ袋 " + items.length + " 枚（A4 " + pages.length + " ページ、1ページに " + pos.length + " 枚）";
  }
  document.addEventListener("DOMContentLoaded", function () {
    $("size").innerHTML = Object.keys(P.SIZES).map(function (k) { return '<option value="' + k + '">' + esc(P.SIZES[k].label) + "</option>"; }).join("");
    $("theme").innerHTML = Object.keys(THEMES).map(function (k) { return '<option value="' + k + '">' + esc(THEMES[k][2]) + "</option>"; }).join("");
    $("pat").innerHTML = Object.keys(PATS).map(function (k) { return '<option value="' + k + '">' + esc(PATS[k]) + "</option>"; }).join("");
    $("omoteDef").innerHTML = P.OMOTE.map(function (w) { return "<option>" + esc(w) + "</option>"; }).join("");
    st.load();
    C.readFile("file", "list", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("list").value = "はるとくんへ,おばあちゃんより,3000\nさくらちゃんへ,おばあちゃんより,5000"; $("omoteDef").value = "おとしだま"; $("copies").value = "1"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["to", "from", "kin", "list"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
