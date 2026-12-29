(function () {
  "use strict";
  var C = window.GC, D = window.Dageki, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["title", "sortBy", "qk", "games"], st = C.settings("dageki-seiseki-v1", ids), done = false, last = null;
  var NAMES = ["例 一郎", "例 二郎", "例 三郎", "例 四郎", "例 五郎", "例 六郎", "例 七郎", "例 八郎", "例 九郎", "例 十郎", "例 花子"];
  // 見本：5試合・11人の架空の記録（同じ乱数で毎回同じ）
  function sample() {
    var seed = 11, out = ["日付,相手,背番号,名前,打数,安打,二塁打,三塁打,本塁打,打点,得点,四球,死球,犠打,犠飛,三振,盗塁"];
    function r(n) { seed = (seed * 16807) % 2147483647; return seed % n; }
    ["1/11", "1/18", "1/25", "2/1", "2/8"].forEach(function (d, gi) {
      NAMES.forEach(function (nm, i) {
        if ((i + gi) % 6 === 5) return;   // 休んだ試合
        var ab = 2 + r(2), h = Math.min(ab, r(3)), d2 = h && r(3) === 0 ? 1 : 0, hr = h - d2 && r(9) === 0 ? 1 : 0;
        out.push([d, ["北", "南", "東", "西", "中央"][gi] + "少年団", i + 1, nm, ab, h, d2, 0, hr, r(3) === 0 ? h + hr : 0, r(3) === 0 ? 1 : 0, r(4) === 0 ? 1 : 0, r(9) === 0 ? 1 : 0, r(7) === 0 ? 1 : 0, 0, r(3) === 0 ? 1 : 0, r(4) === 0 ? 1 + r(2) : 0].join(","));
      });
    });
    return out.join("\n");
  }
  var COLS = [["g", "試合"], ["pa", "打席"], ["ab", "打数"], ["h", "安打"], ["d2", "二塁打"], ["d3", "三塁打"], ["hr", "本塁打"], ["tb", "塁打"], ["rbi", "打点"], ["r", "得点"], ["bb", "四球"], ["hbp", "死球"], ["sh", "犠打"], ["sf", "犠飛"], ["so", "三振"], ["sb", "盗塁"]];
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + "</b><span>" + esc(sub) + "</span></div>"; }
  function row(p, q, cls) {
    var nq = q && p.pa < q && !cls;
    return "<tr" + (cls ? ' class="' + cls + '"' : nq ? ' class="nq"' : "") + '><td class="c">' + esc(p.no) + '</td><td class="nm">' + esc(p.name) + "</td>" + COLS.map(function (c) { return '<td class="c">' + (p[c[0]] == null ? "" : p[c[0]]) + "</td>"; }).join("") + '<td class="c b">' + D.rate(p.avg) + '</td><td class="c">' + D.rate(p.obp) + '</td><td class="c">' + D.rate(p.slg) + "</td></tr>";
  }
  function pages(P, q, title, sub) {
    var th = "<tr><th>背番号</th><th>名前</th>" + COLS.map(function (c) { return "<th>" + c[1].split("").join("<br>") + "</th>"; }).join("") + "<th>打率</th><th>出塁率</th><th>長打率</th></tr>";
    var list = D.sort(P.players, $("sortBy").value, q), rows = list.map(function (p) { return row(p, q); }), t = D.team(P.players);
    t.g = P.teamGames != null ? P.teamGames : ""; rows.push(row(t, 0, "tt"));
    var out = [], per = 30, i = 0, n = 0;
    do {
      out.push('<div class="pg">' + head(title, sub + (n ? "（続き）" : "")) + '<table class="lt st"><thead>' + th + "</thead><tbody>" + rows.slice(i, i + per).join("") + "</tbody></table>" +
        (i + per >= rows.length ? '<p class="sm">打率＝安打÷打数、出塁率＝（安打＋四球＋死球）÷（打数＋四球＋死球＋犠飛）、長打率＝塁打÷打数、塁打＝安打＋二塁打＋三塁打×2＋本塁打×3。' + (q ? "規定打席 " + q + "（灰色の行は規定に届いていない人。打率・出塁率のタイトルの対象外）。" : "規定打席なし。") + "</p>" : "") + "</div>");
      i += per; n++;
    } while (i < rows.length);
    return out;
  }
  function titlePage(T, title, q) {
    if (!T.length) return [];
    var rows = T.map(function (t) { return '<tr><td class="tl">' + esc(t.label) + '</td><td class="nm2">' + esc(t.names.join("・")) + '</td><td class="c b">' + esc(t.value) + "</td></tr>"; }).join("");
    return ['<div class="pg">' + head(title, "タイトル") + '<table class="lt ti"><thead><tr><th>タイトル</th><th>名前</th><th>記録</th></tr></thead><tbody>' + rows + '</tbody></table><p class="sm">同じ記録の人はみな同じタイトルです。' + (q ? "打率・出塁率は規定打席（" + q + "）以上の人から選びました。" : "") + "賞状は「タイトルを CSV で保存」から 賞状・修了証の名前入れ一括印刷 に読み込めます。</p></div>"];
  }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function run(ev0) {
    var text = $("table").value.trim();
    if (!text) { if (ev0 !== "auto") alert("打撃の記録の表を貼り付けてください（見出しの行に「名前・打数・安打」など）。"); return; }
    var P = D.parse(C.parseTable(text)), msgs = P.warn.slice(0, 12);
    if (P.warn.length > 12) msgs.push("ほかに " + (P.warn.length - 12) + " 件の注意があります");
    $("result").style.display = "";
    if (!P.players.length) { C.showMsgs(msgs.concat(["選手が読み取れませんでした。1行目を見出し（名前・打数・安打など）にしてください。"])); $("sheets").innerHTML = ""; return; }
    if (LIMIT && P.players.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 人だけで成績を出しました（表には " + P.players.length + " 人）。"); P.players = P.players.slice(0, LIMIT); }
    var gIn = C.num($("games").value), games = gIn != null && gIn > 0 ? gIn : P.games;
    if (games == null) { games = Math.max.apply(null, P.players.map(function (p) { return p.g; })); }
    P.teamGames = games;
    var k = C.num($("qk").value); if (k == null || k < 0) k = 0;
    var q = D.qualify(games, k), title = C.clean($("title").value) || "個人打撃成績";
    var T = D.titles(P.players, q), sub = "チームの試合数 " + games + "・" + P.players.length + " 人" + (q ? "・規定打席 " + q : "");
    var ps = pages(P, q, title, sub).concat(titlePage(T, title, q)).map(mark);
    st.save(); done = true; last = { P: P, T: T, q: q, title: title };
    C.showSheets(ps); C.showMsgs(msgs);
    $("count").textContent = P.players.length + " 人・" + ps.length + " 枚" + (T.length ? "・タイトル " + T.length + " 種" : "");
  }
  function csv(rows) { return "\ufeff" + rows.map(function (r) { return r.map(function (x) { x = String(x == null ? "" : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(","); }).join("\r\n"); }
  function save(text, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); C.readFile("file", "table", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = sample(); $("title").value = "例 少年野球クラブ 新人戦 個人打撃成績"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); };
    $("printBtn").onclick = function () { C.print(); };
    $("csvBtn").onclick = function () {
      if (!last) return; var L = D.sort(last.P.players, $("sortBy").value, last.q);
      save(csv([["背番号", "名前"].concat(["試合", "打席", "打数", "安打", "二塁打", "三塁打", "本塁打", "塁打", "打点", "得点", "四球", "死球", "犠打", "犠飛", "三振", "盗塁", "打率", "出塁率", "長打率", "規定打席"])].concat(L.map(function (p) { return [p.no, p.name, p.g, p.pa, p.ab, p.h, p.d2, p.d3, p.hr, p.tb, p.rbi, p.r, p.bb, p.hbp, p.sh, p.sf, p.so, p.sb, D.rate(p.avg), D.rate(p.obp), D.rate(p.slg), last.q && p.pa < last.q ? "未到達" : ""]; }))), "個人打撃成績.csv");
    };
    $("ttlBtn").onclick = function () {
      if (!last || !last.T.length) return; var rows = [["名前", "タイトル", "記録"]];
      last.T.forEach(function (t) { t.names.forEach(function (n) { rows.push([n, t.label, t.value]); }); });
      save(csv(rows), "タイトル.csv");
    };
    ids.forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
