(function () {
  "use strict";
  var C = window.GC, T = window.Tour, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["draw", "avoid", "third", "courts", "start", "dur", "gap"], st = C.settings("tournament-v1", ids), done = false, last = null;
  var SAMPLE = "名前,所属,シード\n例A,東クラブ,1\n例B,西クラブ,2\n例C,東クラブ,\n例D,南クラブ,\n例E,西クラブ,\n例F,北クラブ,\n例G,南クラブ,\n例H,東クラブ,\n例I,北クラブ,\n例J,西クラブ,";
  function opt() { return { draw: $("draw").value, avoid: $("avoid").checked, third: $("third").checked, courts: +$("courts").value || 1, start: $("start").value, dur: +$("dur").value || 20, gap: +$("gap").value || 0 }; }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  // トーナメントの線（SVG、単位 mm）
  function treeSvg(B, P) {
    var lv0 = B.levels[0], rows = 0;
    lv0.forEach(function (e) { rows += e.kind === "m" ? 2 : e.kind === "p" ? 1 : 0; });
    var top = 4, H = 246, rowH = Math.min(12, H / Math.max(rows, 1)), W = 186, numW = 6, fs = Math.min(4.2, rowH * 0.62), maxEm = 0;
    lv0.forEach(function (e) { (e.kind === "m" ? [e.a.p, e.b.p] : e.kind === "p" ? [e.p] : []).forEach(function (p) { maxEm = Math.max(maxEm, C.em(p.name) + (p.org ? C.em("（" + p.org + "）") * 0.8 : 0)); }); });
    var nameW = Math.max(24, Math.min(62, maxEm * fs * 1.04 + 3)), xN = numW + nameW + 1;
    var R = Math.max(1, B.rounds), winW = 22, colW = (W - xN - winW) / R;
    var out = [], y = top + rowH / 2, entry = 0;
    function line(x1, y1, x2, y2) { out.push('<line x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '"/>'); }
    function leaf(p) {
      entry++;
      var nm = p.name, og = p.org ? "（" + p.org + "）" : "", f = Math.min(fs, C.fit(nm + og, nameW, rowH, fs));
      out.push('<text x="' + (numW - 1) + '" y="' + (y + f * 0.36).toFixed(2) + '" font-size="' + (f * 0.8).toFixed(2) + '" text-anchor="end" class="n">' + entry + "</text>");
      out.push('<text x="' + numW + '" y="' + (y + f * 0.36).toFixed(2) + '" font-size="' + f.toFixed(2) + '">' + esc(nm) + (og ? '<tspan class="o" font-size="' + (f * 0.8).toFixed(2) + '">' + esc(og) + "</tspan>" : "") + "</text>");
      var n = { y: y, x: xN }; y += rowH; return n;
    }
    function xr(r) { return xN + r * colW; }
    // 葉の並び（上から）を先に決める
    var pos = [];
    lv0.forEach(function (e) {
      if (e.kind === "m") { var a = leaf(e.a.p), b = leaf(e.b.p); e._a = a; e._b = b; }
      else if (e.kind === "p") e._n = leaf(e.p);
    });
    function draw(nd) {
      if (nd.kind === "p") return nd._n || { x: xN, y: 0 };
      var A, Bn;
      if (nd.round === 1 && nd._a) { A = nd._a; Bn = nd._b; }
      else { A = draw(nd.a); Bn = draw(nd.b); }
      var x = xr(nd.round);
      line(A.x, A.y, x, A.y); line(Bn.x, Bn.y, x, Bn.y); line(x, A.y, x, Bn.y);
      var my = (A.y + Bn.y) / 2;
      out.push('<text x="' + (x + 1.2).toFixed(2) + '" y="' + (my - 1).toFixed(2) + '" font-size="' + Math.max(2.2, Math.min(3, rowH * 0.42)).toFixed(2) + '" class="mn">' + nd.no + "</text>");
      return { x: x, y: my };
    }
    var root = B.root, rn;
    if (root && root.kind === "m") {
      rn = draw(root);
      line(rn.x, rn.y, rn.x + winW - 4, rn.y);
      out.push('<text x="' + (rn.x + winW - 4).toFixed(2) + '" y="' + (rn.y - 1.5).toFixed(2) + '" font-size="3.4" text-anchor="end" class="w">優勝</text>');
    }
    return '<svg class="tr" viewBox="0 0 ' + W + " " + (H + top * 2) + '" width="' + W + 'mm" height="' + (H + top * 2) + 'mm">' + out.join("") + "</svg>";
  }
  function bracketPage(B, P, title, sub) {
    var t = B.third, info = [];
    info.push(P.list ? "" : "");
    var note = t ? '<div class="ft">3位決定戦（第' + t.no + "試合）：" + esc(T.sideText(t.a)) + " − " + esc(T.sideText(t.b)) + "</div>" : "";
    return '<div class="pg">' + head(title, sub) + treeSvg(B, P) + note + "</div>";
  }
  function listPages(B, title, sch) {
    var rows = B.matches.map(function (m) {
      return '<tr><td class="c">' + m.no + '</td><td class="c">' + esc(m.label) + '</td><td class="c">' + (m.court || "") + '</td><td class="c">' + esc(m.time || "") + "</td><td>" + esc(T.sideText(m.a)) + "</td><td>" + esc(T.sideText(m.b)) + "</td><td></td><td></td></tr>";
    });
    var out = [], per = 26, i = 0, n = 0;
    var sum = '<div class="ck">試合 ' + B.matches.length + "　コート " + sch.courts + (sch.endText ? "　終わりの目安 " + esc(sch.endText) : "") + '<br><span class="sm">時刻は1試合 ' + esc(String(last.o.dur)) + " 分" + (last.o.gap ? "・試合の間 " + esc(String(last.o.gap)) + " 分" : "") + "で、前の試合が終わってから次の試合を入れた目安です。</span></div>";
    do {
      out.push('<div class="pg">' + head(title, n === 0 ? "試合の一覧" : "試合の一覧（続き）") + (n === 0 ? sum : "") + '<table class="lt"><thead><tr><th>試合</th><th>回戦</th><th>コート</th><th>時刻</th><th>対戦</th><th>対戦</th><th>勝者</th><th>スコア</th></tr></thead><tbody>' + rows.slice(i, i + per).join("") + "</tbody></table></div>");
      i += per; n++;
    } while (i < rows.length);
    return out;
  }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function run(ev0) {
    var text = $("table").value.trim();
    if (!text) { if (ev0 !== "auto") alert("参加者の名前を、1行に1人（組）ずつ貼り付けてください。"); return; }
    var o = opt(), Pa = T.parse(C.parseTable(text)), msgs = Pa.warn.slice(), list = Pa.list;
    if (list.length < 2) { C.showMsgs(msgs.concat(["参加者が2人（組）以上必要です。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    if (LIMIT && list.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 人（組）だけで作りました（表には " + list.length + " 人）。"); list = list.slice(0, LIMIT); }
    var seed = C.clean($("seed").value);
    if (o.draw === "lot" && !seed) { seed = String(Math.floor(1000 + Math.random() * 9000)); $("seed").value = seed; }
    o.seedText = seed;
    var P = T.place(list, o), B = T.bracket(P, o), sch = T.schedule(B, o), title = C.clean($("title").value) || "トーナメント表";
    if (o.avoid && P.sameOrg) msgs.push("同じ所属どうしの1回戦が " + P.sameOrg + " 試合残りました（同じ所属の人が多いため避けきれません）。");
    var byes = P.S - list.length;
    last = { P: P, B: B, o: o, list: list, sch: sch, title: title };
    var sub = list.length + (list.length === 1 ? " 人" : " 人（組）") + (byes ? "・1回戦なし " + byes : "") + (o.draw === "lot" ? "・くじの番号 " + seed : "");
    var ps = [bracketPage(B, P, title, sub)].concat(listPages(B, title, sch));
    st.save(); done = true; C.showSheets(ps.map(mark)); C.showMsgs(msgs);
    $("count").textContent = list.length + " 人（組）・" + B.matches.length + " 試合（A4 " + ps.length + " ページ）";
  }
  function download() {
    if (!last) return;
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([T.csv(last.B)], { type: "text/csv" })); a.download = "試合の一覧.csv"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    C.readFile("file", "table", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = SAMPLE; $("title").value = ""; $("draw").value = "lot"; $("avoid").checked = true; $("seed").value = "2027"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); }; $("csvBtn").onclick = download;
    $("redraw").onclick = function () { $("seed").value = ""; $("draw").value = "lot"; run(); };
    ids.concat(["table", "title", "seed"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
