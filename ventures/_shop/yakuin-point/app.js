(function () {
  "use strict";
  var C = window.GC, Y = window.Yakuin, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["kind", "req", "perKid", "def", "when", "points"], st = C.settings("yakuin-point-v1", ids), done = false, last = null, lot = null;
  var SAMPLE = "家庭,学年,子の人数,経験した役職,免除,メモ\n例A,小5,1,,,\n例B,小2,1,2024 広報委員,,\n例C,小5,1,2023 広報委員長,,\n例D,小6,1,2022 学級委員,,\n例E,小3,2,2025 学級委員,○,\n例F,小1,1,,,\n例G,小2,1,2024 学級委員; 2025 書記,,\n例H,小5,1,2024 ベルマーク係,,\n例I,小4,1,,,\n例J,小4,1,2025 会計,,";
  var CLS = { last: "red", todo: "", done: "ok", grad: "gr", exempt: "gr" };
  function opt() { return { kind: $("kind").value, req: Math.max(0, +$("req").value || 0), perKid: $("perKid").checked, def: Math.max(0, +$("def").value || 0), next: $("when").value === "next", points: $("points").value }; }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  function histText(x) { return x.hist.map(function (h) { return (h.y ? h.y + " " : "") + h.role + "（" + h.pt + "）"; }).join("、"); }
  function pages(L, s, o, title) {
    var rows = L.map(function (x) {
      return '<tr class="' + CLS[x.st] + '"><td class="c">' + (x.no || "") + "</td><td>" + esc(x.name) + '</td><td class="c">' + esc(x.gradeText) + '</td><td class="c">' + (x.left == null ? "" : x.left) + '</td><td class="c">' + x.pts + " / " + x.need + '</td><td class="hs">' + esc(histText(x)) + '</td><td class="c">' + esc(Y.LABEL[x.st]) + "</td><td>" + esc(x.memo) + "</td></tr>";
    });
    var sum = '<div class="ck"><b>まとめ</b>：最後の年で未達 <b class="rd">' + s.last + "</b>　未達 " + s.todo + "（うち未経験 " + s.never + "）　達成 " + s.done + "　卒業 " + s.grad + "　免除 " + s.exempt + '<br><span class="sm">' + esc(Y.SCHOOL[o.kind].n) + "・" + (o.next ? "来年度の役員を決める（残りの年数は来年度から卒業まで）" : "今年度の役員を決める（残りの年数は今年度を含む）") + "・必要なポイント " + o.req + (o.perKid ? "×子の人数" : "") + "。候補の順：最後の年 → 残りの年数の少ない順 → 足りないポイントの多い順 → 経験の少ない順</span></div>";
    var out = [], per = 30, first = 26, i = 0, n = 0;
    do {
      var take = n === 0 ? first : per;
      out.push('<div class="pg">' + head(title, n === 0 ? L.length + " 家庭" : "（続き）") + (n === 0 ? sum : "") + '<table class="lt"><thead><tr><th>順</th><th>家庭</th><th>学年</th><th>残り</th><th>点/必要</th><th>経験した役職（点）</th><th>区分</th><th>メモ</th></tr></thead><tbody>' + rows.slice(i, i + take).join("") + "</tbody></table></div>");
      i += take; n++;
    } while (i < rows.length);
    return out;
  }
  function lotPage(R, title) {
    return '<div class="pg">' + head(title, "くじの結果") + '<div class="ck">くじの番号 <b>' + esc(R.seed) + "</b>・対象 " + R.pool.length + " 家庭（" + esc(R.poolName) + "）から " + R.picked.length + ' 家庭<br><span class="sm">同じ表・同じ番号でくじを引くと、誰が引いても同じ結果になります（その場で番号を決めて、皆で確かめられます）。</span></div><table class="lt"><thead><tr><th>引いた順</th><th>家庭</th><th>結果</th></tr></thead><tbody>' + R.order.map(function (x, i) { return '<tr class="' + (i < R.picked.length ? "red" : "") + '"><td class="c">' + (i + 1) + "</td><td>" + esc(x.name) + "</td><td>" + (i < R.picked.length ? "当たり" : "") + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function run(ev0) {
    var text = $("table").value.trim();
    if (!text) { if (ev0 !== "auto") alert("家庭と役職の履歴の表を貼り付けてください。"); return; }
    var o = opt(), P = Y.parse(C.parseTable(text), o), msgs = P.warn.slice(), list = P.list;
    if (!list.length) { C.showMsgs(msgs.concat(["家庭を1つも読めませんでした。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    if (LIMIT && list.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 家庭だけで作りました（表には " + list.length + " 家庭）。"); list = list.slice(0, LIMIT); }
    var L = Y.rank(list), s = Y.summary(L), title = C.clean($("title").value) || "役員ポイントの一覧";
    last = { L: L, s: s, o: o, title: title };
    if (ev0 !== "keepLot" && lot) { lot = null; $("lotOut").textContent = "表や会の決まりが変わったので、くじの結果を消しました。もう一度引いてください。"; }
    var ps = pages(L, s, o, title); if (lot) ps.push(lotPage(lot, title));
    st.save(); done = true; C.showSheets(ps.map(mark)); C.showMsgs(msgs);
    $("count").textContent = L.length + " 家庭・候補 " + (s.last + s.todo) + "（A4 " + ps.length + " ページ）";
  }
  function draw() {
    if (!last) return;
    var seed = C.clean($("seed").value);
    if (!seed) { seed = String(Math.floor(1000 + Math.random() * 9000)); $("seed").value = seed; }
    var pool = $("pool").value, R = Y.lottery(last.L, pool, Math.max(1, +$("cnt").value || 1), seed);
    if (!R.pool.length) { alert("くじの対象になる家庭がありません。対象を「未達の家庭すべて」にしてお試しください。"); return; }
    R.seed = seed; R.poolName = $("pool").options[$("pool").selectedIndex].text; lot = R;
    $("lotOut").innerHTML = "当たり：<b>" + R.picked.map(function (x) { return esc(x.name); }).join("、") + "</b>（番号 " + esc(seed) + "・対象 " + R.pool.length + " 家庭）。結果のページを最後に足しました。";
    run("keepLot");
  }
  function download() {
    if (!last) return;
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([Y.csv(last.L)], { type: "text/csv" })); a.download = "役員ポイントの一覧.csv"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  document.addEventListener("DOMContentLoaded", function () {
    $("points").value = Y.DEFAULT_POINTS;
    st.load();
    C.readFile("file", "table", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = SAMPLE; $("title").value = ""; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); }; $("csvBtn").onclick = download; $("lotBtn").onclick = draw;
    $("resetPts").onclick = function () { $("points").value = Y.DEFAULT_POINTS; if (done) run("auto"); };
    ["kind", "req", "perKid", "def", "when", "points", "table", "title"].forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
