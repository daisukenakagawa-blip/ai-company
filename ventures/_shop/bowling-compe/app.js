(function () {
  "use strict";
  var C = window.GC, M = window.Bowl, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["mode", "base", "pct", "cap", "lady", "tie", "top", "tobi", "booby", "hg", "bySex", "teamAvg"], st = C.settings("bowling-compe-v1", ids), done = false, last = null;
  var SAMPLE = "番号,名前,性別,チーム,アベレージ,1G,2G,3G,備考\n1,例 一郎,男,A,165,172,158,181,\n2,例 二郎,男,A,140,135,152,147,\n3,例 花子,女,A,120,118,131,125,\n4,例 三郎,男,B,180,192,175,205,\n5,例 春子,女,B,110,102,124,99,\n6,例 四郎,男,B,150,149,161,138,\n7,例 五郎,男,C,130,141,127,133,\n8,例 夏子,女,C,135,140,128,151,\n9,例 六郎,男,C,155,160,166,149,\n10,例 秋子,女,D,100,95,88,112,\n11,例 七郎,男,D,170,158,183,170,\n12,例 八郎,男,D,145,,,,欠席\n13,例 冬子,女,D,125,130,119,";
  function nums(s) { return String(s || "").split(/[,、\s]+/).map(function (x) { return parseInt(C.nfkc(x), 10); }).filter(function (x) { return x > 0; }); }
  function opt() {
    var cap = $("cap").value.trim();
    return { mode: $("mode").value, base: +$("base").value || 200, pct: Math.max(0, Math.min(100, +$("pct").value || 0)), cap: cap === "" ? null : Math.max(0, +cap || 0), lady: Math.max(0, +$("lady").value || 0), tie: $("tie").value, top: Math.max(0, Math.min(10, +$("top").value || 0)), tobi: nums($("tobi").value), booby: $("booby").checked, hg: $("hg").checked, bySex: $("bySex").checked, teamAvg: $("teamAvg").checked };
  }
  function syncMode() { var m = $("mode").value; $("avgBox").style.display = m === "avg" ? "" : "none"; }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function f1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function scorePages(R, list, G, o, title, hasTeam, prizeOf) {
    var gth = ""; for (var k = 1; k <= G; k++) gth += "<th>" + k + "G</th>";
    var th = "<tr><th>順位</th><th>名前</th>" + (hasTeam ? "<th>チーム</th>" : "") + gth + "<th>計</th>" + (o.mode !== "none" || o.lady ? "<th>ハンデ</th>" : "") + "<th>合計</th><th>AVG</th><th>賞</th></tr>";
    function tr(rk, p, cls) { return "<tr" + (cls ? ' class="' + cls + '"' : "") + '><td class="c rk">' + rk + "</td><td>" + esc(p.name) + "</td>" + (hasTeam ? "<td>" + esc(p.team) + "</td>" : "") + p.s.map(function (v) { return '<td class="n' + (v != null && v === p.hg && p.n > 1 ? " hgc" : "") + '">' + (v == null ? "" : v) + "</td>"; }).join("") + '<td class="n">' + p.scratch + "</td>" + (o.mode !== "none" || o.lady ? '<td class="n">' + (p.h ? p.h + "×" + p.n : "0") + "</td>" : "") + '<td class="n tt">' + p.total + '</td><td class="n">' + (p.n ? f1(p.ave) : "") + '</td><td class="pz">' + esc((prizeOf[p.row] || []).join("・")) + "</td></tr>"; }
    var rows = R.map(function (x) { return tr(x.rank, x.p, (prizeOf[x.p.row] || []).some(function (z) { return !/ハイ/.test(z); }) ? "on" : ""); })
      .concat(list.filter(function (p) { return p.part; }).map(function (p) { return tr("途中", p, "ot"); }))
      .concat(list.filter(function (p) { return p.out; }).map(function (p) { return '<tr class="ot"><td class="c">−</td><td>' + esc(p.name) + "</td>" + (hasTeam ? "<td>" + esc(p.team) + "</td>" : "") + '<td colspan="' + (G + (o.mode !== "none" || o.lady ? 5 : 4)) + '">' + esc(p.out) + "</td></tr>"; }));
    var hd = o.mode === "avg" ? "ハンデ＝（" + o.base + "−アベレージ）×" + o.pct + "%" + (o.cap != null ? "・上限 " + o.cap : "") : o.mode === "table" ? "ハンデ＝表の値" : "ハンデなし";
    if (o.lady) hd += "・女性 +" + o.lady;
    var sum = '<div class="ck">参加 ' + list.filter(function (p) { return !p.out; }).length + " 人・" + G + " ゲーム・" + hd + "（1ゲームあたり。合計＝スコアの計＋ハンデ×ゲーム数）</div>";
    var out = [], per = 30, i = 0, n = 0;
    do { out.push('<div class="pg">' + head(title, "成績表" + (n ? "（続き）" : "")) + (n === 0 ? sum : "") + '<table class="lt sc g' + G + (hasTeam ? " tm" : "") + '"><thead>' + th + "</thead><tbody>" + rows.slice(i, i + per).join("") + "</tbody></table></div>"); i += per; n++; } while (i < rows.length);
    return out;
  }
  function prizePage(Z, T, title, o) {
    var out = [];
    var rows = Z.map(function (z) { return '<tr><td class="b">' + esc(z.prize) + "</td><td>" + esc(z.p.name) + "</td><td>" + esc(z.p.team) + '</td><td class="n">' + esc(z.val) + "</td></tr>"; }).join("");
    var trows = T.map(function (t) { return '<tr><td class="c">' + t.rank + "</td><td>" + esc(t.team) + '</td><td class="c">' + t.m.length + '</td><td class="n">' + t.scratch + '</td><td class="n tt">' + (o.teamAvg ? f1(t.score) : t.total) + "</td><td>" + esc(t.m.map(function (p) { return p.name; }).join("、")) + "</td></tr>"; }).join("");
    out.push('<div class="pg">' + head(title, "賞" + (T.length ? "・チームの順位" : "")) + (Z.length ? '<table class="lt zt"><thead><tr><th>賞</th><th>名前</th><th>チーム</th><th>成績</th></tr></thead><tbody>' + rows + "</tbody></table>" : '<p class="sm">賞の設定がありません。</p>') +
      (T.length ? '<h3>チームの順位' + (o.teamAvg ? "（1人あたりの平均、ハンデ込み）" : "（メンバーの合計、ハンデ込み）") + '</h3><table class="lt tt2"><thead><tr><th>順位</th><th>チーム</th><th>人数</th><th>スクラッチ</th><th>' + (o.teamAvg ? "平均" : "合計") + "</th><th>メンバー</th></tr></thead><tbody>" + trows + "</tbody></table>" : "") +
      '<p class="sm">ハイゲーム・ハイシリーズはハンデを含まないスコア（スクラッチ）です。同じ成績の人は全員を載せています。賞状は「賞の一覧を CSV で保存」から 賞状・修了証の名前入れ一括印刷 に読み込めます。</p></div>');
    return out;
  }
  function run(ev0) {
    var text = $("table").value.trim();
    if (!text) { if (ev0 !== "auto") alert("参加者とスコアの表を貼り付けてください（見出しの行に「名前・1G・2G」など）。"); return; }
    var o = opt(), P = M.parse(C.parseTable(text), o), msgs = P.warn.slice();
    if (!P.list.length || !P.games) { C.showMsgs(msgs.concat(P.list.length ? [] : ["参加者が読み取れませんでした。1行目を見出し（名前・1G・2G など）にしてください。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    if (LIMIT && P.list.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 人だけで集計しました（表には " + P.list.length + " 人）。"); P.list = P.list.slice(0, LIMIT); }
    M.calc(P.list, o);
    var R = M.rank(P.list, o), Z = M.prizes(R, P.list, o), T = P.hasTeam ? M.teams(P.list, o.teamAvg) : [], prizeOf = {};
    Z.forEach(function (z) { (prizeOf[z.p.row] = prizeOf[z.p.row] || []).push(z.prize.replace(/（\d+位）/, "")); });
    if (P.hasTeam && T.some(function (t) { return t.m.length !== T[0].m.length; }) && !o.teamAvg) msgs.push("チームの人数が違います（" + T.map(function (t) { return t.team + " " + t.m.length + "人"; }).join("・") + "）。人数の違いをならすなら「チームは1人あたりの平均で比べる」をオンに。");
    if (P.games > 8) msgs.push("ゲームが " + P.games + " 列あります。A4 の幅に入りにくいときは、列を減らしてください。");
    var title = C.clean($("title").value) || "ボウリング大会";
    var ps = scorePages(R, P.list, P.games, o, title, P.hasTeam, prizeOf).concat(prizePage(Z, T, title, o));
    last = { R: R, P: P, Z: Z };
    st.save(); done = true; C.showSheets(ps.map(mark)); C.showMsgs(msgs);
    $("count").textContent = "順位 " + R.length + " 人・賞 " + Z.length + "（A4 " + ps.length + " ページ）";
  }
  function save(text, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  function prizeCsv() {
    if (!last) return; function q(s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
    var L = ["名前,賞,チーム,成績"]; last.Z.forEach(function (z) { L.push([z.p.name, z.prize.replace(/（(男性|女性)）/, " $1の部").replace(/（\d+位）/, ""), z.p.team, z.val].map(q).join(",")); });   // 賞状の縦書きで崩れない書き方に
    save("\ufeff" + L.join("\r\n") + "\r\n", "賞の一覧.csv");
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); syncMode();
    C.readFile("file", "table", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = SAMPLE; $("title").value = "例 2027年 新年ボウリング大会"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); };
    $("csvBtn").onclick = function () { if (last) save(M.csv(last.R, last.P.list, last.P.games), "成績表.csv"); };
    $("prizeBtn").onclick = prizeCsv;
    $("mode").addEventListener("change", syncMode);
    ids.concat(["table", "title"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
