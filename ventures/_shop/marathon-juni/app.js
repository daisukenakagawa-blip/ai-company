(function () {
  "use strict";
  var C = window.GC, M = window.Mara, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["dot", "tie", "prize", "overall", "orgs"], st = C.settings("marathon-juni-v1", ids), done = false, last = null, catSel = null;
  var SAMPLE = "ゼッケン,名前,学年,性別,クラス,タイム,備考\n101,例 一郎,5年,男子,5-1,9:58,\n102,例 二郎,5年,男子,5-2,10:21,\n103,例 三郎,5年,男子,5-1,9:58,\n104,例 四郎,5年,男子,5-2,11:05,\n105,例 五郎,5年,男子,5-1,,途中棄権\n106,例 花子,5年,女子,5-1,10:47,\n107,例 春子,5年,女子,5-2,10:12,\n108,例 夏子,5年,女子,5-2,11:30,\n109,例 秋子,5年,女子,5-1,,欠席\n201,例 六郎,6年,男子,6-1,12:40,\n202,例 七郎,6年,男子,6-2,13:02,\n203,例 八郎,6年,男子,6-1,12:15,\n204,例 冬子,6年,女子,6-1,13:20,\n205,例 雪子,6年,女子,6-2,12:58,\n206,例 桜子,6年,女子,6-2,14:11,";
  function opt() { return { dot: $("dot").value, tie: $("tie").value, prize: Math.max(0, +$("prize").value || 0), overall: $("overall").checked, orgs: $("orgs").checked }; }
  function drawCats(cats) {
    var box = $("cats"), cur = Array.prototype.map.call(box.querySelectorAll("input"), function (e) { return e.value; }).join("\n");
    if (cur === cats.join("\n") && cats.length) return;
    if (catSel == null) { try { catSel = JSON.parse(localStorage.getItem("marathon-juni-cats") || "null"); } catch (e) { } }
    box.innerHTML = cats.length ? cats.map(function (c) {
      var on = catSel ? catSel.indexOf(c) >= 0 : !/クラス|組|所属|チーム|学校|団体|クラブ|地区/.test(c);
      return '<label><input type="checkbox" value="' + esc(c) + '"' + (on ? " checked" : "") + "> " + esc(c) + "</label>";
    }).join("") : '<span class="note">表の見出しに「学年」「性別」「部門」などの列があると、ここで部門の分け方を選べます（無ければ全体で1つの順位）。</span>';
    Array.prototype.forEach.call(box.querySelectorAll("input"), function (e) { e.addEventListener("change", function () { saveCats(); if (done) run("auto"); }); });
  }
  function saveCats() { catSel = Array.prototype.filter.call($("cats").querySelectorAll("input"), function (e) { return e.checked; }).map(function (e) { return e.value; }); try { localStorage.setItem("marathon-juni-cats", JSON.stringify(catSel)); } catch (e) { } }
  function keys() { return Array.prototype.filter.call($("cats").querySelectorAll("input"), function (e) { return e.checked; }).map(function (e) { return e.value; }); }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  function groupPages(g, tr, o, title, dec) {
    var rows = g.ranked.map(function (x) {
      var pz = o.prize && x.rank <= o.prize;
      return "<tr" + (pz ? ' class="pz"' : "") + '><td class="c rk">' + x.rank + '</td><td class="c">' + esc(x.p.bib) + "</td><td>" + esc(x.p.name) + "</td><td>" + esc(x.p.org) + '</td><td class="c tm">' + M.fmt(x.p.t, dec) + "</td>" + (o.overall ? '<td class="c">' + (tr[x.p.row] || "") + "</td>" : "") + "</tr>";
    }).concat(g.out.map(function (p) { return '<tr class="ot"><td class="c">−</td><td class="c">' + esc(p.bib) + "</td><td>" + esc(p.name) + "</td><td>" + esc(p.org) + '</td><td class="c">' + esc(M.ST[p.state] || "") + "</td>" + (o.overall ? "<td></td>" : "") + "</tr>"; }));
    var th = "<tr><th>順位</th><th>ゼッケン</th><th>名前</th><th>所属</th><th>タイム</th>" + (o.overall ? "<th>総合</th>" : "") + "</tr>";
    var sum = '<div class="ck">' + esc(g.key) + "：出走 " + g.all.filter(function (p) { return p.state !== "dns"; }).length + " 人・完走 " + g.ranked.length + " 人" + (g.ranked.length ? "・1位 " + M.fmt(g.ranked[0].p.t, dec) : "") + "</div>";
    var out = [], per = 34, i = 0, n = 0;
    do { out.push('<div class="pg">' + head(title, g.key + (n ? "（続き）" : "")) + (n === 0 ? sum : "") + '<table class="lt rt' + (o.overall ? " ov" : "") + '"><thead>' + th + "</thead><tbody>" + rows.slice(i, i + per).join("") + "</tbody></table></div>"); i += per; n++; } while (i < rows.length);
    return out;
  }
  function prizePage(G, o, title, dec) {
    if (!o.prize) return [];
    var rows = [];
    G.forEach(function (g) { g.ranked.filter(function (x) { return x.rank <= o.prize; }).forEach(function (x) { rows.push("<tr><td>" + esc(g.key) + '</td><td class="c">第' + x.rank + "位</td><td>" + esc(x.p.name) + "</td><td>" + esc(x.p.org) + '</td><td class="c">' + M.fmt(x.p.t, dec) + "</td></tr>"); }); });
    var out = [], per = 36, i = 0, n = 0;
    do { out.push('<div class="pg">' + head(title, "入賞者（各部門 " + o.prize + " 位まで）" + (n ? "（続き）" : "")) + '<table class="lt pzl"><thead><tr><th>部門</th><th>順位</th><th>名前</th><th>所属</th><th>タイム</th></tr></thead><tbody>' + rows.slice(i, i + per).join("") + "</tbody></table>" + (n === 0 ? '<p class="sm">同じタイムで同じ順位の人がいると、入賞者が決めた数より多くなります。賞状は「入賞者を CSV で保存」から 賞状・修了証の名前入れ一括印刷 に読み込めます。</p>' : "") + "</div>"); i += per; n++; } while (i < rows.length);
    return out;
  }
  function orgPage(S, title, dec) {
    if (!S.length) return [];
    var rows = S.map(function (x) { return "<tr><td>" + esc(x.org) + '</td><td class="c">' + x.n + '</td><td class="c">' + x.fin + '</td><td class="c">' + (x.n ? Math.round(x.rate * 1000) / 10 + "%" : "−") + '</td><td class="c">' + (x.avg != null ? M.fmt(x.avg, Math.max(dec, 1)) : "−") + '</td><td class="c">' + (x.ravg != null ? (Math.round(x.ravg * 10) / 10).toFixed(1) : "−") + '</td><td class="c">' + x.dns + "</td></tr>"; }).join("");
    return ['<div class="pg">' + head(title, "所属（クラス）ごと") + '<table class="lt og"><thead><tr><th>所属</th><th>出走</th><th>完走</th><th>完走率</th><th>平均タイム</th><th>平均順位（部門内）</th><th>欠場</th></tr></thead><tbody>' + rows + '</tbody></table><p class="sm">平均タイムと平均順位は完走した人だけで計算しています。部門（学年・性別など）が違う人が同じ所属にいるときは、平均タイムより部門内の平均順位で比べてください。</p></div>'];
  }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function run(ev0) {
    var text = $("table").value.trim();
    if (!text) { if (ev0 !== "auto") alert("参加者とタイムの表を貼り付けてください（見出しの行に「名前・タイム」など）。"); return; }
    var o = opt(), P = M.parse(C.parseTable(text), o), msgs = P.warn.slice();
    if (!P.list.length) { C.showMsgs(msgs.concat(["参加者が読み取れませんでした。1行目を見出し（名前・タイムなど）にしてください。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    if (LIMIT && P.list.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 人だけで順位を出しました（表には " + P.list.length + " 人）。"); P.list = P.list.slice(0, LIMIT); }
    drawCats(P.cats);
    var K = keys(), G = M.groups(P.list, K, o.tie), total = M.rank(P.list, o.tie), tr = {}, dec = 0;
    total.forEach(function (x) { tr[x.p.row] = x.rank; dec = Math.max(dec, x.p.dec); });
    var title = C.clean($("title").value) || "順位表";
    var ps = [];
    G.forEach(function (g) { ps = ps.concat(groupPages(g, tr, o, title, dec)); });
    ps = ps.concat(prizePage(G, o, title, dec));
    if (o.orgs && P.hasOrg) ps = ps.concat(orgPage(M.orgStats(P.list, G), title, dec));
    var ties = 0; G.forEach(function (g) { for (var i = 1; i < g.ranked.length; i++) if (g.ranked[i].p.t === g.ranked[i - 1].p.t) ties++; });
    if (ties) msgs.push("同じタイムの人が " + ties + " 組あります（" + (o.tie === "same" ? "同じ順位にしました" : "表の上の人を先にしました") + "）。");
    last = { G: G, total: total, K: K, dec: dec, o: o };
    st.save(); done = true; C.showSheets(ps.map(mark)); C.showMsgs(msgs);
    $("count").textContent = "部門 " + G.length + "・完走 " + total.length + " 人（A4 " + ps.length + " ページ）";
  }
  function save(text, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  function prizeCsv() {
    if (!last) return; var lines = ["名前,賞,部門,タイム"];
    function q(s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
    last.G.forEach(function (g) { g.ranked.filter(function (x) { return x.rank <= (last.o.prize || 3); }).forEach(function (x) { lines.push([x.p.name, "第" + x.rank + "位", g.key, M.fmtJa(x.p.t, last.dec)].map(q).join(",")); }); });
    save("\ufeff" + lines.join("\r\n") + "\r\n", "入賞者.csv");
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    C.readFile("file", "table", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = SAMPLE; $("title").value = "例 校内マラソン大会"; catSel = null; $("cats").innerHTML = ""; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); };
    $("csvBtn").onclick = function () { if (last) save(M.csv(last.G, last.total, last.K, last.dec), "順位表.csv"); };
    $("prizeBtn").onclick = prizeCsv;
    ids.concat(["table", "title"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
