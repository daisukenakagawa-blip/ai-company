(function () {
  "use strict";
  var C = window.GC, H = window.Haisha, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["mode", "split"], st = C.settings("haisha-hyou-v1", ids), done = false, last = null, seed = 0;
  var CARS = "運転する人,乗れる人数,行き帰り,家族,メモ\n例 一郎(父),4,往復,例,白のワゴン\n見本 花子,3,往復,見本,\n試し 太郎,2,行きだけ,試し,軽\n仮名 春子,6,帰りだけ,仮名,ミニバン";
  var PEOPLE = "名前,家族,指定の車,行き帰り,学年\n例 蒼,例,,,6年\n例 湊,例,,,3年\n見本 陽翔,見本,,,5年\n試し 結衣,試し,,,4年\n仮名 樹,仮名,,,6年\n架空 大和,架空,,,5年\n架空 陸,架空,,,2年\n手本 葵,,,,6年\n手本 凛,,,帰りだけ,4年\n模範 颯,,見本 花子,,5年\n参考 蓮,,,欠席,3年";
  function opt() { return { mode: $("mode").value, split: $("split").checked, seed: seed }; }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function head(title, sub, info) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>" + (info ? '<div class="inf">' + esc(info) + "</div>" : ""); }
  function legPages(L, title, info) {
    var boxes = L.r.seats.map(function (s) {
      var rows = s.who.map(function (p, j) { return "<li>" + (j + 1) + ". " + esc(p.name) + (p.grade ? '<span class="g">' + esc(p.grade) + "</span>" : "") + "</li>"; }).join("");
      for (var k = s.who.length; k < s.car.cap; k++) rows += '<li class="em">' + (k + 1) + ". （空き）</li>";
      return '<div class="car"><div class="dr">' + esc(s.car.driver) + ' さんの車<span class="cp">' + s.who.length + " / " + s.car.cap + " 人</span></div>" + (s.car.memo ? '<div class="mm">' + esc(s.car.memo) + "</div>" : "") + '<ul class="' + (Math.max(s.car.cap, s.who.length) > 12 ? "c3" : Math.max(s.car.cap, s.who.length) > 6 ? "c2" : "") + '">' + rows + "</ul></div>";
    });
    var sum = '<div class="ck">' + esc(L.name) + "：乗る人 " + L.people + " 人・車 " + L.drivers + " 台（使う車 " + L.cars + " 台）・空き席 " + (L.cap - L.people) + (L.r.out.length ? '・<b class="ng">まだ決まっていない人 ' + L.r.out.length + " 人：" + esc(L.r.out.map(function (p) { return p.name; }).join("、")) + "</b>" : "") + "</div>";
    var out = [], per = 8, i = 0, n = 0;
    do { out.push('<div class="pg">' + head(title, "配車表（" + L.name + "）" + (n ? "（続き）" : ""), n ? "" : info) + (n ? "" : sum) + '<div class="grid">' + boxes.slice(i, i + per).join("") + "</div></div>"); i += per; n++; } while (i < boxes.length);
    return out;
  }
  function listPage(R, P, title) {
    var at = R.legs.map(function (L) { var m = {}; L.r.seats.forEach(function (s) { s.who.forEach(function (p) { m[p.i] = s.car.driver; }); }); return m; });
    var rows = P.list.map(function (p) { return "<tr><td>" + esc(p.name) + "</td><td>" + esc(p.grade) + "</td>" + R.legs.map(function (L, j) { return "<td>" + (p.leg === "none" ? "欠席" : at[j][p.i] ? esc(at[j][p.i]) : (p.leg !== "both" && (L.name === "行き" ? p.leg === "back" : p.leg === "go")) ? "−" : '<b class="ng">未定</b>') + "</td>"; }).join("") + "</tr>"; });
    var th = "<tr><th>名前</th><th>学年など</th>" + R.legs.map(function (L) { return "<th>" + esc(L.name) + "の車</th>"; }).join("") + "</tr>", out = [], per = 40, i = 0, n = 0;
    do { out.push('<div class="pg">' + head(title, "乗る人ごとの一覧" + (n ? "（続き）" : "")) + '<table class="lt"><thead>' + th + "</thead><tbody>" + rows.slice(i, i + per).join("") + "</tbody></table></div>"); i += per; n++; } while (i < rows.length);
    return out;
  }
  function run(ev0) {
    var ct = $("cars").value.trim(), pt = $("people").value.trim();
    if (!ct || !pt) { if (ev0 !== "auto") alert("車の一覧と、乗る人の一覧の両方を貼り付けてください。"); return; }
    var Cs = H.parseCars(C.parseTable(ct)), P = H.parsePeople(C.parseTable(pt)), msgs = Cs.warn.concat(P.warn);
    if (!Cs.cars.length || !P.list.length) { C.showMsgs(msgs.concat(["車か乗る人が読み取れませんでした。1行目を見出し（運転する人・乗れる人数／名前・家族 など）にしてください。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    if (LIMIT && P.list.length > LIMIT) { msgs.push("お試し版のため、乗る人の最初の " + LIMIT + " 人だけで割り振りました（一覧には " + P.list.length + " 人）。"); P.list = P.list.slice(0, LIMIT); }
    var o = opt(), R = H.plan(Cs, P, o), title = C.clean($("title").value) || "配車表", info = C.clean($("info").value), ps = [];
    R.legs.forEach(function (L) { msgs = msgs.concat(L.r.warn); if (L.r.out.length) msgs.push(L.name + "：" + L.r.out.map(function (p) { return p.name; }).join("、") + " の乗る車が決まりません（空き席 " + (L.cap - L.people) + "）。" + (o.split ? "車を足すか、乗れる人数を見直してください。" : "家族がまとまって乗れる車がないときは「家族を別々の車にしてもよい」をオンにするか、車を足してください。")); ps = ps.concat(legPages(L, title, info)); });
    ps = ps.concat(listPage(R, P, title));
    last = { R: R, title: title, info: info }; st.save(); done = true; C.showSheets(ps.map(mark)); C.showMsgs(msgs);
    $("msg").value = H.text(R, title, info);
    $("count").textContent = R.legs.map(function (L) { return L.name + " " + L.people + " 人・車 " + L.cars + " 台"; }).join("／") + "（A4 " + ps.length + " ページ）";
  }
  function save(text, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    C.readFile("cfile", "cars", function () { if (done) run("auto"); }); C.readFile("pfile", "people", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("cars").value = CARS; $("people").value = PEOPLE; $("title").value = "例 1月11日 練習試合（〇〇グラウンド）"; $("info").value = "集合 7:40 学校の正門・出発 7:50・帰りは 15:30 ごろ"; seed = 0; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); };
    $("againBtn").onclick = function () { seed++; run(); };
    $("csvBtn").onclick = function () { if (last) save(H.csv(last.R), "配車表.csv"); };
    $("copyBtn").onclick = function () { var t = $("msg"); t.select(); try { navigator.clipboard.writeText(t.value).then(function () { $("copied").textContent = "写しました"; }, function () { document.execCommand("copy"); $("copied").textContent = "写しました"; }); } catch (e) { document.execCommand("copy"); $("copied").textContent = "写しました"; } setTimeout(function () { $("copied").textContent = ""; }, 2500); };
    ids.concat(["cars", "people", "title", "info"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
