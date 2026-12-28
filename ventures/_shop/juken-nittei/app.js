(function () {
  "use strict";
  var C = window.GC, J = window.Juken, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["year"], st = C.settings("juken-nittei-v1", ids), done = false, lastEv = [];
  var COL = { start: "#6b7280", apply: "#b45309", exam: "#b91c1c", result: "#1d4ed8", pay: "#047857" };
  var SHORT = { start: "出願開始", apply: "出願締切", exam: "試験", result: "発表", pay: "手続締切" };
  var SAMPLE = "学校名,志望順位,出願開始,出願締切,試験日,合格発表,入学手続締切,入学金,メモ\n例東中学校,1,12/20,1/20,2/1,2/3,2/6,250000,8:20 集合\n例西中学校,2,12/20,1/26,2/1,2/2,2/3,200000,午後入試 14:30\n例南中学校,3,12/1,1/10,1/15,1/17,1/22,100000,\n例北中学校,4,1/5,1/25,2/4・5,2/6,2/8,150000,2日間";
  function today() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  function listPages(ev, ch, title) {
    var pages = [], rows = ev.map(function (e) { return '<tr><td class="dt">' + esc(J.fmt(e.t)) + '</td><td>' + esc(e.school) + '</td><td style="color:' + COL[e.k] + ';font-weight:700">' + esc(e.label) + "</td><td>" + esc(e.memo) + "</td></tr>"; });
    var chk = ch.length ? '<div class="ck"><b>確かめること</b><ul>' + ch.map(function (c) { return '<li class="' + c.lv + '">' + esc(c.msg) + "</li>"; }).join("") + "</ul></div>" : '<div class="ck"><b>確かめること</b>：試験日の重なり・入学手続の締切と発表の前後で、気になる所はありませんでした。</div>';
    var per = 34, first = Math.max(8, per - Math.ceil(ch.length * 1.6) - 2);
    var i = 0, n = 0;
    do {
      var take = n === 0 ? first : per, part = rows.slice(i, i + take);
      pages.push('<div class="pg">' + head(title, n === 0 ? "日付順の予定（" + ev.length + "件）" : "日付順の予定（続き）") + (n === 0 ? chk : "") + '<table class="lt"><thead><tr><th>日付</th><th>学校</th><th>予定</th><th>メモ</th></tr></thead><tbody>' + part.join("") + "</tbody></table></div>");
      i += take; n++;
    } while (i < rows.length);
    return pages;
  }
  function calPages(ev, title) {
    return J.months(ev).map(function (M) {
      var cells = M.cells.map(function (c, i) {
        if (!c) return '<td class="em"></td>';
        var w = i % 7;
        return '<td><div class="dn' + (w === 0 ? " su" : w === 6 ? " sa" : "") + '">' + c.d + "</div>" + c.ev.map(function (e) { return '<div class="ev" style="border-left-color:' + COL[e.k] + '"><span style="color:' + COL[e.k] + '">' + esc(SHORT[e.k]) + "</span> " + esc(e.school) + "</div>"; }).join("") + "</td>";
      });
      var tr = []; for (var i = 0; i < cells.length; i += 7) tr.push("<tr>" + cells.slice(i, i + 7).join("") + "</tr>");
      return '<div class="pg">' + head(title, M.y + "年" + M.m + "月") + '<table class="cal"><thead><tr>' + "日月火水木金土".split("").map(function (w, i) { return '<th class="' + (i === 0 ? "su" : i === 6 ? "sa" : "") + '">' + w + "</th>"; }).join("") + "</tr></thead><tbody>" + tr.join("") + '</tbody></table><p class="lg">' + Object.keys(SHORT).map(function (k) { return '<span style="color:' + COL[k] + '">■</span>' + SHORT[k]; }).join("　") + "</p></div>";
    });
  }
  function run(ev0) {
    var text = $("table").value.trim();
    if (!text) { if (ev0 !== "auto") alert("学校と日程の表を貼り付けてください。"); return; }
    var P = J.parse(C.parseTable(text), +$("year").value), msgs = P.warn.slice(), S = P.schools;
    if (LIMIT && S.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 校だけで作りました（表には " + S.length + " 校）。"); S = S.slice(0, LIMIT); }
    var ev = J.events(S), ch = J.checks(S, today()), title = C.clean($("title").value) || "受験の日程表";
    if (!ev.length) { C.showMsgs(msgs.concat(["日付を1つも読めませんでした。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    lastEv = ev;
    var pages = listPages(ev, ch, title).concat(calPages(ev, title));
    if (LIMIT) pages = pages.map(function (p) { return p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>'); });
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = S.length + " 校・予定 " + ev.length + " 件・確かめること " + ch.filter(function (c) { return c.lv === "red"; }).length + " 件（A4 " + pages.length + " ページ）";
  }
  function download() {
    if (!lastEv.length) return;
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([J.csv(lastEv)], { type: "text/csv" })); a.download = "受験の日程.csv"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  document.addEventListener("DOMContentLoaded", function () {
    var t = today(), y0 = t.m >= 4 ? t.y + 1 : t.y;
    $("year").innerHTML = [y0 - 1, y0, y0 + 1].map(function (y) { return '<option value="' + y + '"' + (y === y0 ? " selected" : "") + ">" + y + "年（" + (y - 1) + "年度の受験）の1〜3月</option>"; }).join("");
    st.load();
    if (+$("year").value < y0 || !$("year").value) $("year").value = String(y0);   // 前のシーズンに保存した年が残っていても、今の受験の年から（2026-12-29）
    C.readFile("file", "table", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = SAMPLE; $("title").value = ""; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); }; $("csvBtn").onclick = download;
    ["year", "table", "title"].forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
