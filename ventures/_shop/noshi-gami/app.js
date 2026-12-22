(function () {
  "use strict";
  var C = window.GC, N = window.Noshi, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["kind", "musubi", "color", "noshi", "copies", "font"], st = C.settings("noshi-gami-v1", ids), done = false;
  var COLORS = { kohaku: "#c8102e", kokubyaku: "#1f1f1f", kibyaku: "#c99a1e" }, GREY = "#9a9a9a";
  var FONTS = {
    mincho: '"Yu Mincho","YuMincho","Hiragino Mincho ProN","Noto Serif JP","MS PMincho",serif',
    kyokasho: '"UD Digi Kyokasho N-R","UDデジタル教科書体 N-R","YuKyokasho","Yu Kyokasho","Yu Mincho","YuMincho","Hiragino Mincho ProN",serif',
    kaisho: '"HG正楷書体-PRO","HGSeikaishotaiPRO","AR P楷書体M","Yu Mincho","YuMincho","Hiragino Mincho ProN",serif'
  };
  function r(n) { return Math.round(n * 100) / 100; }
  function pt(p) { return r(p[0]) + " " + r(p[1]); }
  // 5本の水引の線（色の帯に細い白の線、白の水引は灰色の輪郭）
  function rib(d, w, col) {
    var s = 0.28, L = col ? [[w, col], [w * 0.6 + s, "#fff"], [w * 0.6 - s, col], [w * 0.2 + s, "#fff"], [w * 0.2 - s, col]]
      : [[w, GREY], [w - 2 * s, "#fff"], [w * 0.6 + s, GREY], [w * 0.6 - s, "#fff"], [w * 0.2 + s, GREY], [w * 0.2 - s, "#fff"]];
    return L.map(function (l) { return '<path d="' + d + '" stroke="' + l[1] + '" stroke-width="' + r(l[0]) + '" fill="none" stroke-linejoin="round"/>'; }).join("");
  }
  function noshiMark(s) {
    var h = s.h, w = h * 0.38, hex = function (k) { var hw = w / 2 * k, hh = h / 2 * k; return [[0, -hh], [hw, -hh + w * 0.5 * k], [hw, hh - w * 0.3 * k], [0, hh], [-hw, hh - w * 0.3 * k], [-hw, -hh + w * 0.5 * k]].map(pt).join(" "); };
    return '<g transform="translate(' + r(s.x) + " " + r(s.y) + ')"><polygon points="' + hex(1) + '" fill="#fff" stroke="#c8102e" stroke-width="0.5"/><polygon points="' + hex(0.72) + '" fill="#c8102e"/><rect x="' + r(-w * 0.09) + '" y="' + r(-h * 0.3) + '" width="' + r(w * 0.18) + '" height="' + r(h * 0.6) + '" fill="#e8b923"/></g>';
  }
  function svg(L, color) {
    var o = L.cord, col = COLORS[color] || COLORS.kohaku, cx = o.cx, by = o.by, bt = o.bt, h = "";
    h += rib("M 0 " + r(by) + " L " + r(cx) + " " + r(by), bt, null) + rib("M " + r(cx) + " " + r(by) + " L " + r(L.W) + " " + r(by), bt, col);
    o.tails.forEach(function (t) { h += rib("M " + pt(t.a) + " Q " + pt(t.m) + " " + pt(t.b), o.rw, t.s > 0 ? col : null); });
    o.loops.forEach(function (l) { h += rib("M " + pt(l.p[0]) + " C " + pt(l.p[1]) + " " + pt(l.p[2]) + " " + pt(l.p[3]) + " C " + pt(l.q[1]) + " " + pt(l.q[2]) + " " + pt(l.q[3]), o.rw, l.s > 0 ? col : null); });
    h += rib("M " + r(cx - bt * 0.375) + " " + r(by - bt * 0.7) + " L " + r(cx - bt * 0.375) + " " + r(by + bt * 0.7), bt * 0.75, null);
    h += rib("M " + r(cx + bt * 0.375) + " " + r(by - bt * 0.7) + " L " + r(cx + bt * 0.375) + " " + r(by + bt * 0.7), bt * 0.75, col);
    if (L.noshi) h += noshiMark(L.noshi);
    return '<svg class="mz" width="' + L.W + 'mm" height="' + L.H + 'mm" viewBox="0 0 ' + L.W + " " + L.H + '">' + h + "</svg>";
  }
  function text(L) {
    return L.cols.map(function (c) {
      return Array.from(c.s).map(function (ch, i) {
        return '<span class="ch ' + c.k + '" style="left:' + r(c.x) + "mm;top:" + r(c.ys[i]) + "mm;width:" + r(c.w) + "mm;height:" + r(c.fs) + "mm;font-size:" + r(c.fs) + 'mm">' + esc(ch) + "</span>";
      }).join("");
    }).join("");
  }
  function design(L, O, style) {
    var wm = LIMIT ? '<div class="wm" style="font-size:' + r(Math.min(L.W, L.H) * 0.12) + 'mm">お試し版</div>' : "";
    return '<div class="ns' + (O.kind === "tanzaku" ? " cut" : "") + '" style="width:' + L.W + "mm;height:" + L.H + "mm;font-family:" + esc(FONTS[O.font] || FONTS.mincho) + ";" + style + '">' + svg(L, O.color) + text(L) + wm + "</div>";
  }
  function entries() {
    var list = $("list").value.trim();
    if (list) return N.parseList(list);
    return [{ omote: $("omote").value, names: $("names").value.split(/\n/).map(function (x) { return C.clean(x); }).filter(Boolean), company: $("company").value, furi: $("furi").value }];
  }
  function opts() { return { kind: $("kind").value, musubi: $("musubi").value, color: $("color").value, noshi: $("noshi").checked, font: $("font").value, copies: Math.max(1, Math.min(100, C.num($("copies").value) || 1)) }; }
  function run(ev) {
    var O = opts(), E = entries(), msgs = [], list = !!$("list").value.trim(), items = [];
    if (!E.length || !E.some(function (e) { return C.clean(e.omote) || e.names.length; })) { if (ev !== "auto") alert("表書きか名前を入れてください。"); return; }
    E.forEach(function (e, idx) {
      var o = { kind: O.kind, musubi: O.musubi, noshi: O.noshi }, color = O.color, p = N.preset(e.omote);
      if (list && p) { o.musubi = p.musubi; o.noshi = p.noshi; color = p.color; }
      if (list && !p && C.clean(e.omote)) msgs.push((idx + 1) + "行目の「" + e.omote + "」は一覧に無い表書きのため、水引とのしは上の設定のままにしました。");
      var L = N.layout(e, o);
      L.warn.forEach(function (w) { msgs.push((E.length > 1 ? (idx + 1) + "枚目：" : "") + w); });
      for (var k = 0; k < O.copies; k++) items.push({ L: L, color: color });
    });
    var want = items.length;
    if (LIMIT && items.length > LIMIT) { items = items.slice(0, LIMIT); msgs.push("お試し版のため、最初の " + LIMIT + " 枚だけ作りました（指定は " + want + " 枚）。"); }
    var pages = [];
    if (O.kind === "tanzaku") {
      for (var i = 0; i < items.length; i += 3) pages.push(items.slice(i, i + 3).map(function (it, j) { return design(it.L, { kind: O.kind, font: O.font, color: it.color }, "position:absolute;left:" + j * 70 + "mm;top:0"); }).join(""));
    } else if (O.kind === "yoko") {
      items.forEach(function (it) { pages.push(design(it.L, { kind: O.kind, font: O.font, color: it.color }, "position:absolute;left:210mm;top:0;transform-origin:0 0;transform:rotate(90deg)")); });
    } else items.forEach(function (it) { pages.push(design(it.L, { kind: O.kind, font: O.font, color: it.color }, "position:absolute;left:0;top:0")); });
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = "のし紙 " + items.length + " 枚（A4 " + pages.length + " ページ）" + (O.kind === "yoko" ? "。印刷した紙を横にして使います" : "");
  }
  function applyPreset() { var p = N.preset($("omote").value); if (!p) return; $("musubi").value = p.musubi; $("color").value = p.color; $("noshi").checked = p.noshi; $("presetNote").textContent = N.GROUPS[p.group].label; }
  document.addEventListener("DOMContentLoaded", function () {
    $("omoteSel").innerHTML = '<option value="">（選ぶ）</option>' + N.GROUPS.map(function (g) { return '<optgroup label="' + esc(g.label) + '">' + g.list.map(function (w) { return '<option>' + esc(w) + "</option>"; }).join("") + "</optgroup>"; }).join("");
    $("kind").innerHTML = Object.keys(N.KINDS).map(function (k) { return '<option value="' + k + '">' + esc(N.KINDS[k].label) + "</option>"; }).join("");
    st.load();
    $("omoteSel").addEventListener("change", function () { if ($("omoteSel").value) { $("omote").value = $("omoteSel").value; applyPreset(); if (done) run("auto"); } });
    $("omote").addEventListener("input", function () { applyPreset(); $("presetNote").textContent = N.preset($("omote").value) ? $("presetNote").textContent : "一覧に無い表書きです。水引とのしを選んでください。"; });
    C.readFile("file", "list", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("list").value = ""; $("omote").value = "御年賀"; $("names").value = "例田 健一"; $("company").value = "株式会社サンプル"; $("furi").value = ""; $("kind").value = "yoko"; $("copies").value = "1"; applyPreset(); run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["omote", "names", "company", "furi", "list"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
