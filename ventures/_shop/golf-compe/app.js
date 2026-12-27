(function () {
  "use strict";
  var C = window.GC, G = window.Golf, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["method", "pars", "cap", "floor0", "max", "tie", "tobi", "hidMode"], st = C.settings("golf-compe-v1", ids), done = false, last = null;
  var SC = [
    ["例A", 52, "5 4 3 6 5 4 3 5 6 / 4 5 3 6 4 5 4 4 5"], ["例B", 61, "4 5 3 5 4 4 3 4 5 / 5 4 3 5 5 4 3 4 6"], ["例C", 45, "6 5 4 7 5 6 4 5 7 / 6 5 4 6 6 5 4 6 7"],
    ["例D", 38, "5 5 4 6 5 5 3 5 6 / 5 4 4 6 5 5 3 5 6"], ["例E", 66, "7 6 4 8 6 6 5 6 7 / 6 7 4 7 6 6 5 6 8"], ["例F", 57, "5 4 3 5 5 4 4 4 6 / 4 4 3 6 4 5 3 5 5"],
    ["例G", 49, "6 6 4 7 6 5 4 6 8 / 7 6 5 7 6 6 4 6 7"], ["例H", 42, "4 4 3 6 4 5 3 4 5 / 4 5 3 5 4 4 4 4 6"]];
  var SAMPLE = "名前,年齢," + Array.from({ length: 18 }, function (_, i) { return i + 1; }).join(",") + "\n" + SC.map(function (r) { return r[0] + "," + r[1] + "," + r[2].replace(" / ", " ").split(" ").join(","); }).join("\n");
  function num(id) { var v = C.clean($(id).value); return v === "" ? null : (isFinite(+v) ? +v : null); }
  function opt(pars, hid) { return { method: $("method").value, pars: pars, hid: hid, cap: $("cap").checked, floor0: $("floor0").checked, max: num("max"), tie: $("tie").value, tobi: C.clean($("tobi").value).split(/[^0-9]+/).filter(Boolean).map(Number) }; }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  function f1(x) { return x == null ? "" : (Math.round(x * 10) / 10).toFixed(1); }
  function rulesText(R, o) {
    return R.method.n + "：（隠しホール " + R.method.holes + " の合計" + (o.cap ? "〔各ホールはダブルパーまで〕" : "") + " × " + R.method.mult + " − パー " + R.parTotal + "）× 0.8" + (o.max != null ? "、上限 " + o.max : "") + (o.floor0 ? "、マイナスは 0" : "") + "。ネット＝グロス − ハンディ。同じネットは " + ({ hdcp: "ハンディの少ない人（次に年齢の高い人）", age: "年齢の高い人（次にハンディの少ない人）", same: "同じ順位" })[o.tie] + "を上に。";
  }
  function holeBar(o) { return o.hid.map(function (i) { return (i + 1) + "番"; }).join("・"); }
  function resultPages(R, o, title) {
    var rows = R.list.map(function (x) {
      var aw = x.awards.join("・");
      return '<tr class="' + (x.rank === 1 ? "top" : !x.ok ? "gr" : "") + '"><td class="c">' + (x.ok ? x.rank : "—") + "</td><td>" + esc(x.name) + '</td><td class="c">' + (x.out == null ? "" : x.out) + '</td><td class="c">' + (x.inn == null ? "" : x.inn) + '</td><td class="c b">' + (x.gross == null ? "" : x.gross) + '</td><td class="c">' + (x.hidSum == null ? "" : x.hidSum) + '</td><td class="c">' + f1(x.hdcp) + (x.capped ? "＊" : "") + '</td><td class="c b">' + f1(x.net) + "</td><td>" + esc(aw || (x.ok ? "" : "スコアの未入力あり")) + "</td></tr>";
    });
    var sum = '<div class="ck">隠しホール（' + R.method.holes + "・パーの合計 " + R.hidPar + "）：<b>" + esc(holeBar(o)) + '</b><br><span class="sm">' + esc(rulesText(R, o)) + (R.list.some(function (x) { return x.capped; }) ? "　＊は上限にした人。" : "") + "</span></div>";
    var out = [], per = 34, first = 30, i = 0, n = 0;
    do {
      var take = n === 0 ? first : per;
      out.push('<div class="pg">' + head(title, n === 0 ? R.ok.length + " 人の成績" : "成績（続き）") + (n === 0 ? sum : "") + '<table class="lt"><thead><tr><th>順位</th><th>名前</th><th>OUT</th><th>IN</th><th>グロス</th><th>隠し</th><th>ハンディ</th><th>ネット</th><th>賞</th></tr></thead><tbody>' + rows.slice(i, i + take).join("") + "</tbody></table>" + (i + take >= rows.length ? '<div class="mn">ドラコン：　　　　　　　　　ニアピン：　　　　　　　　　ニアピン：</div>' : "") + "</div>");
      i += take; n++;
    } while (i < rows.length);
    return out;
  }
  function scorePages(R, o, title) {
    var hid = {}; o.hid.forEach(function (i) { hid[i] = 1; });
    function th() { var s = "<tr><th>名前</th>"; for (var i = 0; i < 18; i++) { s += '<th class="' + (hid[i] ? "h" : "") + '">' + (i + 1) + "</th>"; if (i === 8) s += "<th>OUT</th>"; } return s + "<th>IN</th><th>計</th></tr>"; }
    function parRow() { var s = '<tr class="par"><td>パー</td>'; for (var i = 0; i < 18; i++) { s += '<td class="' + (hid[i] ? "h" : "") + '">' + o.pars[i] + "</td>"; if (i === 8) s += "<td>" + o.pars.slice(0, 9).reduce(function (a, b) { return a + b; }, 0) + "</td>"; } return s + "<td>" + o.pars.slice(9).reduce(function (a, b) { return a + b; }, 0) + "</td><td>" + R.parTotal + "</td></tr>"; }
    var rows = R.list.map(function (x) {
      var s = "<tr><td>" + esc(x.name) + "</td>";
      for (var i = 0; i < 18; i++) { var v = x.sc[i], cls = (hid[i] ? "h" : "") + (v != null && v - o.pars[i] <= -1 ? " u" : ""); s += '<td class="' + cls + '">' + (v == null ? "" : v) + "</td>"; if (i === 8) s += "<td>" + (x.out == null ? "" : x.out) + "</td>"; }
      return s + "<td>" + (x.inn == null ? "" : x.inn) + "</td><td>" + (x.gross == null ? "" : x.gross) + "</td></tr>";
    });
    var out = [], per = 40, i = 0, n = 0;
    do {
      out.push('<div class="pg">' + head(title, "ホールごとのスコア" + (n ? "（続き）" : "")) + '<p class="sm2">色のついた列が隠しホール。赤い太字はパーより少ないスコア。</p><table class="hs"><thead>' + th() + "</thead><tbody>" + parRow() + rows.slice(i, i + per).join("") + "</tbody></table></div>");
      i += per; n++;
    } while (i < rows.length);
    return out;
  }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function run(ev0) {
    var text = $("table").value.trim();
    if (!text) { if (ev0 !== "auto") alert("スコアの表（名前と 1〜18 番のスコア）を貼り付けてください。"); return; }
    var PP = G.parsePars($("pars").value), msgs = PP.warn.slice();
    if (PP.pars.length !== 18) { C.showMsgs(msgs); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    var M = G.METHOD[$("method").value], hid;
    if ($("hidMode").value === "lot") {
      var seed = C.clean($("seed").value); if (!seed) { seed = String(Math.floor(1000 + Math.random() * 9000)); $("seed").value = seed; }
      hid = G.drawHidden(PP.pars, $("method").value, seed);
    } else {
      hid = G.parseHidden($("hidden").value);
      if (hid.length !== M.holes) { C.showMsgs(msgs.concat([M.n + "の隠しホールは " + M.holes + " ホールです（今は " + hid.length + " ホール）。番号を確かめるか、くじで選んでください。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    }
    $("hidOut").textContent = "隠しホール：" + hid.map(function (i) { return i + 1; }).join("・") + "（パーの合計 " + G.hiddenPar(PP.pars, hid) + "）";
    var Pa = G.parse(C.parseTable(text)); msgs = msgs.concat(Pa.warn);
    var list = Pa.list;
    if (!list.length) { C.showMsgs(msgs.concat(["スコアを1人も読めませんでした。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    if (LIMIT && list.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 人だけで作りました（表には " + list.length + " 人）。"); list = list.slice(0, LIMIT); }
    var o = opt(PP.pars, hid), R = G.calc(list, o), title = C.clean($("title").value) || "ゴルフコンペ 成績表";
    if ($("method").value === "shin" && R.hidPar !== 48) msgs.push("隠しホールのパーの合計が " + R.hidPar + " です（新ペリアでは 48 にすることが多いです）。");
    last = { R: R, o: o };
    var ps = resultPages(R, o, title).concat(scorePages(R, o, title));
    st.save(); done = true; C.showSheets(ps.map(mark)); C.showMsgs(msgs);
    $("count").textContent = R.ok.length + " 人の順位（A4 " + ps.length + " ページ）";
  }
  function download() {
    if (!last) return;
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([G.csv(last.R)], { type: "text/csv" })); a.download = "コンペの成績.csv"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  // 2026-12-28：賞の一覧（賞状用）。賞状・修了証の名前入れ一括印刷 の「ゴルフコンペの入賞」に読み込める
  function prizeCsv() {
    if (!last) return; function q(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var L = ["名前,賞,ネット,グロス"], W = { "ブービー": "ブービー賞", "ブービーメーカー": "ブービーメーカー賞", "ベスグロ": "ベストグロス賞" };
    last.R.list.forEach(function (x) { x.awards.forEach(function (a) { L.push([x.name, W[a] || a.replace(/^(\d+)位（飛び賞）$/, "飛び賞"), f1(x.net), x.gross].map(q).join(",")); }); });
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + L.join("\r\n") + "\r\n"], { type: "text/csv" })); a.download = "賞の一覧.csv"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function modeUi() { var lot = $("hidMode").value === "lot"; $("lotBox").style.display = lot ? "" : "none"; $("numBox").style.display = lot ? "none" : ""; }
  document.addEventListener("DOMContentLoaded", function () {
    $("pars").value = G.DEFAULT_PARS;
    st.load(); modeUi();
    C.readFile("file", "table", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = SAMPLE; $("pars").value = G.DEFAULT_PARS; $("method").value = "shin"; $("hidMode").value = "lot"; $("seed").value = "2027"; $("title").value = ""; modeUi(); run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); }; $("csvBtn").onclick = download; $("prizeBtn").onclick = prizeCsv;
    $("hidMode").onchange = function () { modeUi(); if (done) run("auto"); };
    $("redraw").onclick = function () { $("seed").value = ""; run(); };
    ["method", "pars", "cap", "floor0", "max", "tie", "tobi", "table", "title", "seed", "hidden"].forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
