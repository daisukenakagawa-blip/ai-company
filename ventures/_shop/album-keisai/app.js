(function () {
  "use strict";
  var C = window.GC, A = window.Album, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["group", "min", "sort"], st = C.settings("album-keisai-v1", ids), done = false, last = null;
  var ROSTER = "番号,名前,ふりがな,クラス\n1,例 一郎,れい いちろう,さくら組\n2,例 二郎,れい じろう,さくら組\n3,見本 花子,みほん はなこ,さくら組\n4,見本 春子,みほん はるこ,さくら組\n5,試し 太郎,ためし たろう,さくら組\n6,仮名 夏美,かめい なつみ,ひまわり組\n7,仮名 大地,かめい だいち,ひまわり組\n8,架空 陽菜,かくう ひな,ひまわり組\n9,架空 蓮,かくう れん,ひまわり組\n10,手本 結衣,てほん ゆい,ひまわり組";
  var PHOTOS = "写真,写っている人,種類\nP3 入園式,例 一郎、見本 花子、仮名 大地,\nP4 春の遠足,いちろうくん、試し太郎、架空 陽菜,\nP4 春の遠足2,例 一郎、二郎,\nP6 運動会,見本花子、仮名 夏美、例 一郎,\nP6 運動会2,例 一郎、手本 結衣,\nP8 夏祭り,見本 春子、例 一郎、見本 花子,\nP9 お店屋さん,仮名 大地、例 二郎、見本 花子,\nP10 発表会,試し 太郎、架空 陽菜、手本結衣、仮名大地,\nP12 クラス写真,例 一郎、例 二郎、見本 花子、見本 春子、試し 太郎,集合\nP13 クラス写真,仮名 夏美、仮名 大地、架空 陽菜、架空 蓮、手本 結衣,集合\nP14 卒園遠足,見本 花子、例 一郎、架空 錬";
  function opt() { return { group: Math.max(0, +$("group").value || 0), min: $("min").value.trim(), sort: $("sort").value }; }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function bar(n, max) { var w = max ? Math.round(n / max * 100) : 0; return '<span class="br"><i style="width:' + w + '%"></i></span>'; }
  function names(xs, f) { return xs.length ? xs.map(function (x) { return esc((x.p.cls ? x.p.cls + " " : "") + x.p.name) + (f ? "（" + f(x) + "）" : ""); }).join("、") : "なし"; }
  function summary(S, title) {
    var cls = S.classes.length > 1 || S.classes[0] && S.classes[0].cls !== "（クラスなし）" ? '<h3>クラスごと</h3><table class="lt cs"><thead><tr><th>クラス</th><th>人数</th><th>平均</th><th>いちばん少ない人</th><th>0回の人</th></tr></thead><tbody>' + S.classes.map(function (c) { return "<tr><td>" + esc(c.cls) + '</td><td class="c">' + c.n + '</td><td class="c">' + (Math.round(c.avg * 10) / 10).toFixed(1) + '</td><td class="c">' + c.min + ' 回</td><td class="c">' + (c.zero ? "<b>" + c.zero + " 人</b>" : "0") + "</td></tr>"; }).join("") + "</tbody></table>" : "";
    return '<div class="pg">' + head(title, "掲載回数のまとめ") +
      '<div class="ck">写真 ' + S.photos + " 枚（うち集合写真 " + S.groups + " 枚）・名簿 " + S.per.length + " 人・1人あたり平均 " + (Math.round(S.avg * 10) / 10).toFixed(1) + " 回（集合写真を除く）。「少ない」の目安は " + S.min + " 回より少ない人。</div>" +
      '<h3>載っていない人（集合写真を除いて0回）　' + S.zero.length + " 人</h3><p class=\"nl\">" + names(S.zero) + "</p>" +
      "<h3>少ない人（" + S.min + " 回より少ない）　" + S.few.length + " 人</h3><p class=\"nl\">" + names(S.few, function (x) { return x.n + "回"; }) + "</p>" +
      "<h3>多い人（平均の2倍以上で、平均より3回以上多い）　" + S.many.length + " 人</h3><p class=\"nl\">" + names(S.many, function (x) { return x.n + "回"; }) + "</p>" + cls +
      (S.unk.length || S.amb.length ? '<h3>確かめてほしい名前</h3><table class="lt uk"><thead><tr><th>写真の一覧の書き方</th><th>写真</th><th>理由・候補</th></tr></thead><tbody>' +
        S.unk.map(function (u) { return "<tr><td>" + esc(u.t) + "</td><td>" + esc(u.ids.join("／")) + "</td><td>名簿にありません" + (u.sug.length ? "。もしかして：" + esc(u.sug.join("・")) : "") + "</td></tr>"; }).join("") +
        S.amb.map(function (u) { return "<tr><td>" + esc(u.t) + "</td><td>" + esc(u.ids.join("／")) + "</td><td>" + esc(u.who.join("・")) + " のだれか分からないので数えていません</td></tr>"; }).join("") + "</tbody></table>" : "") +
      '<p class="sm">集合写真（種類の列が「集合」、または写っている人が決めた人数以上）は回数に入れず、一覧の「集合」の列に別に数えます。顔の大きさ・写り方の違いは数えられないので、少ない人の写真を選ぶときの目安にしてください。</p></div>';
  }
  function listPages(S, o, title) {
    var xs = S.per.slice(), max = Math.max.apply(null, xs.map(function (x) { return x.n; }).concat([1]));
    if (o.sort === "few") xs.sort(function (a, b) { return a.n - b.n || a.p.i - b.p.i; });
    var rows = xs.map(function (x) { var j = A.judge(S, x); return "<tr" + (j === "載っていない" || j === "少ない" ? ' class="lo"' : "") + '><td class="c">' + esc(x.p.no) + "</td><td>" + esc(x.p.cls) + "</td><td>" + esc(x.p.name) + '</td><td class="c n">' + x.n + "</td><td>" + bar(x.n, max) + '</td><td class="c">' + x.g + '</td><td class="c">' + esc(j) + '</td><td class="ids">' + esc(x.ids.join("／")) + "</td></tr>"; });
    var th = "<tr><th>番号</th><th>クラス</th><th>名前</th><th>回数</th><th></th><th>集合</th><th>判定</th><th>載っている写真</th></tr>", out = [], per = 38, i = 0, n = 0;
    do { out.push('<div class="pg">' + head(title, "1人ずつの掲載回数" + (o.sort === "few" ? "（少ない順）" : "（名簿の順）") + (n ? "（続き）" : "")) + '<table class="lt ls"><thead>' + th + "</thead><tbody>" + rows.slice(i, i + per).join("") + "</tbody></table></div>"); i += per; n++; } while (i < rows.length);
    return out;
  }
  function run(ev0) {
    var rt = $("roster").value.trim(), pt = $("photos").value.trim();
    if (!rt || !pt) { if (ev0 !== "auto") alert("名簿と、写真ごとに写っている人の一覧の両方を貼り付けてください。"); return; }
    var o = opt(), R = A.parseRoster(C.parseTable(rt)), msgs = R.warn.slice();
    if (!R.list.length) { C.showMsgs(["名簿が読み取れませんでした。1行に1人、見出しの行に「名前」と書いてください。"]); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    if (LIMIT && R.list.length > LIMIT) { msgs.push("お試し版のため、名簿の最初の " + LIMIT + " 人だけを数えました（名簿には " + R.list.length + " 人）。残りの人の名前は「名簿にない名前」に出ます。"); R.list = R.list.slice(0, LIMIT); }
    var P = A.parsePhotos(C.parseTable(pt), R), S = A.count(R, P, o); msgs = msgs.concat(P.warn);
    if (S.loose.length) msgs.push("名前の一部・ふりがな・「くん」付きで判断した書き方があります：" + S.loose.slice(0, 12).map(function (l) { return "「" + l.t + "」→" + l.to; }).join("、") + (S.loose.length > 12 ? " ほか" + (S.loose.length - 12) + "件" : "") + "。違っていたら写真の一覧を直してください。");
    if (S.unk.length) msgs.push("名簿にない名前が " + S.unk.length + " 種類あります（まとめの最後の表）。書き間違いなら直すと正しい回数になります。");
    if (S.empty.length) msgs.push("だれも書かれていない写真があります：" + S.empty.slice(0, 10).join("、") + (S.empty.length > 10 ? " ほか" : "") + "。");
    var title = C.clean($("title").value) || "アルバムの掲載回数", ps = [summary(S, title)].concat(listPages(S, o, title));
    last = S; st.save(); done = true; C.showSheets(ps.map(mark)); C.showMsgs(msgs);
    $("count").textContent = "写真 " + S.photos + " 枚・名簿 " + S.per.length + " 人・載っていない " + S.zero.length + " 人・少ない " + S.few.length + " 人（A4 " + ps.length + " ページ）";
  }
  function save(text, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    C.readFile("rfile", "roster", function () { if (done) run("auto"); }); C.readFile("pfile", "photos", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("roster").value = ROSTER; $("photos").value = PHOTOS; $("title").value = "例 2027年 卒園アルバム"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); };
    $("csvBtn").onclick = function () { if (last) save(A.csv(last), "掲載回数.csv"); };
    ids.concat(["roster", "photos", "title"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
