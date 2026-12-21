(function () {
  "use strict";
  var C = window.GC, F = window.Furusato, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["year", "title", "moved", "kPlace", "kList"], st = C.settings("furusato-onestop-v1", ids), done = false, last = null;
  var SAMPLE = "寄附日,自治体,金額,申請,受領証明書,メモ\n2026/6/14,北海道 みなみ町,10000,済,あり,お米\n2026/8/3,みどり市,15000,済,あり,桃\n2026/10/21,北海道 みなみ町,10000,まだ,あり,いくら\n2026/11/30,かわべ村,12000,まだ,,\n2026/12/18,あおば町,20000,まだ,,オンライン申請できる\n2026/12/20,うみべ市,8000,まだ,,";
  var W = 182;
  function today() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; }
  function head(title, sub) { return '<div class="hd"><div class="ht" style="font-size:' + C.fit(title, W * 0.95, 7, 7) + 'mm">' + esc(title) + '</div><div class="hs">' + esc(sub) + "</div></div>"; }
  function box(label, val, cls) { return '<div class="' + (cls || "") + '"><span>' + esc(label) + '</span><b style="font-size:' + C.fit(val, 31, 6, 6) + 'mm">' + esc(val) + "</b></div>"; }
  function summary(S) {
    var dl = S.deadline.y + "年1月10日";
    var h = '<div class="sm">' + box("寄附の合計", F.yen(S.total)) + box("寄附先の自治体", S.nPlaces + " 団体", S.over ? "ng" : "") + box("申請がまだの寄附", S.todo.length + " 件", S.todo.length ? "ng" : "") + box("申請の期限（必着）", dl) + "</div>";
    if (S.over) h += '<p class="al ng">寄附先が ' + S.nPlaces + " 団体で、5団体を超えています。この年の寄附にはワンストップ特例を使えないため、確定申告で寄附金控除を申告します。</p>";
    else h += '<p class="al">寄附先は ' + S.nPlaces + " 団体で、5団体以内です。ワンストップ特例は、確定申告の必要がない給与所得者等で、寄附先が5団体以内の場合に使えます。同じ自治体への複数回の寄附は1団体と数えます。</p>";
    return h;
  }
  function ncell(v, w, h) { var t = F.yen(v); return '<td class="n" style="font-size:' + C.fit(t, w, h, h) + 'mm">' + t + "</td>"; }
  function placeTable(S, rows) {
    return '<table class="pt"><tr><th>寄附先の自治体</th><th>回数</th><th>寄附の合計</th><th>申請 済</th><th>申請 まだ</th><th>証明書</th></tr>' + rows.map(function (g) {
      return '<tr><td style="font-size:' + C.fit(g.name, 66, 4, 4) + 'mm">' + esc(g.name) + '</td><td class="c">' + g.count + '</td>' + ncell(g.total, 20, 4) + '<td class="c">' + (g.done || "") + '</td><td class="c' + (g.todo ? " ngt" : "") + '">' + (g.todo || "") + '</td><td class="c">' + (g.certNo ? "□" : "✓") + "</td></tr>";
    }).join("") + "</table>";
  }
  function listRows(rs) {
    return '<table class="lt"><tr><th>寄附日</th><th>寄附先の自治体</th><th>金額</th><th>申請</th><th>送付</th><th>証明書</th><th>メモ</th></tr>' + rs.map(function (it) {
      var dt = F.dateStr(it.date) || it.dateText, chk = it.status === "done" ? "✓" : it.status === "none" ? "—" : "□";
      return "<tr><td>" + esc(dt) + '</td><td style="font-size:' + C.fit(it.place, 52, 3.8, 3.8) + 'mm">' + esc(it.place) + '</td>' + ncell(it.amount, 23, 3.6) + '<td class="c' + (it.status === "todo" ? " ngt" : "") + '">' + F.STATUS[it.status] + '</td><td class="c">' + chk + '</td><td class="c">' + (it.cert === "yes" ? "✓" : "□") + '</td><td style="font-size:' + C.fit(it.memo, 30, 3.2, 3.2) + 'mm">' + esc(it.memo) + "</td></tr>";
    }).join("") + "</table>";
  }
  function moved(S, rows) {
    return "<h3>変更届出書（申請の後に住所・氏名などが変わった）　1月10日まで</h3>" + '<table class="pt"><tr><th>申請した自治体</th><th>届出書を出した</th></tr>' + (rows || S.appliedPlaces).map(function (g) { return '<tr><td style="font-size:' + C.fit(g.name, 66, 4, 4) + 'mm">' + esc(g.name) + '</td><td class="c">□</td></tr>'; }).join("") + "</table>";
  }
  function foot(S) {
    return '<p class="ft">・ワンストップ特例の申請書（申告特例申請書）は、寄附した年の翌年1月10日（必着）までに寄附先の自治体へ。オンライン申請を受け付けている自治体もあります。出し方は各寄附先の案内に従ってください。<br>・申請の後、翌年1月1日までに住所・氏名などが変わったときは、1月10日までに申請した自治体へ変更届出書を出します。<br>・確定申告をすると、ワンストップ特例の申請は無効になります。申告には特例を申請した分も含めて、すべての寄附を書きます。<br>・この表は入力した一覧の整理です。控除の額や上限の計算、税の判断はしません。</p>';
  }
  function pages(S, title, opt) {
    var out = [], sub = S.year + "年1月〜12月の寄附　作成 " + F.dateStr(today());
    if (opt.place) {
      var pc = F.chunk(S.places, 16);
      pc.forEach(function (rs, i) {
        var h = '<div class="pg">' + head(title, sub + (pc.length > 1 ? "　" + (i + 1) + "／" + pc.length : "")) + (i === 0 ? summary(S) : "") + "<h3>寄附先ごと</h3>" + placeTable(S, rs);
        var lastP = i === pc.length - 1, mv = lastP && opt.moved && S.appliedPlaces.length, sep = mv && (rs.length + S.appliedPlaces.length > (i === 0 ? 12 : 20));
        if (mv && !sep) h += moved(S);
        if (lastP) h += foot(S);
        out.push(h + "</div>");
        if (sep) F.chunk(S.appliedPlaces, 24).forEach(function (ap, j, all) { out.push('<div class="pg">' + head(title + "（変更届出書）", sub + (all.length > 1 ? "　" + (j + 1) + "／" + all.length : "")) + moved(S, ap) + "</div>"); });
      });
    }
    if (opt.list) {
      var lc = F.chunk(S.items, 26);
      lc.forEach(function (rs, i) {
        out.push('<div class="pg">' + head(title + "（寄附ごと）", sub + "　□＝まだ　✓＝済" + (lc.length > 1 ? "　" + (i + 1) + "／" + lc.length : "")) + listRows(rs) + (i === lc.length - 1 && !opt.place ? foot(S) : "") + "</div>");
      });
    }
    return out;
  }
  function run() {
    var R = F.parse($("list").value), all = R.items.length, items = R.items, msgs = R.bad.slice();
    if (!all) { alert(msgs.length ? msgs.slice(0, 3).join("\n") : "寄附の一覧を入れてください（1行に1つ。寄附日,自治体,金額,申請 の順）"); return; }
    if (all > 500) { alert("寄附が " + all + " 件です。500 件までにしてください"); return; }
    if (LIMIT && all > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 件だけで作りました（全部で " + all + " 件）。"); items = items.slice(0, LIMIT); }
    var year = Math.max(2008, Math.min(2100, C.num($("year").value) || today().y));
    var S = F.summarize(items, year, today()), title = $("title").value.trim() || "ふるさと納税の寄附の一覧";
    if (!S.items.length) { alert(year + "年の寄附がありません。「寄附した年」を確かめてください"); return; }
    if (S.other.length) msgs.push(year + "年以外の寄附 " + S.other.length + " 件は数えていません（ワンストップ特例は、1月〜12月の寄附ごとに数えます）。");
    var noDate = S.items.filter(function (it) { return !it.date || it.date.y == null; }).length;
    if (noDate) msgs.push("寄附日が無いか年の無い寄附 " + noDate + " 件は、" + year + "年の寄附として数えました。");
    var keys = {}; S.places.forEach(function (g) { var short = g.name.replace(/^.*?[都道府県]\s*/, ""); if (short !== g.name) keys[F.placeKey(short)] = g.name; });
    S.places.forEach(function (g) { if (keys[F.placeKey(g.name)]) msgs.push("「" + g.name + "」と「" + keys[F.placeKey(g.name)] + "」は同じ自治体かもしれません。同じなら名前をそろえてください（別の団体として数えています）。"); });
    if (S.todo.length && S.daysLeft != null) msgs.push(S.daysLeft >= 0 ? "申請がまだの寄附が " + S.todo.length + " 件あります。期限の " + S.deadline.y + "年1月10日（必着）まで、あと " + S.daysLeft + " 日です。" : "申請の期限（" + S.deadline.y + "年1月10日）を過ぎています。申請がまだの寄附は、確定申告で寄附金控除を申告します。");
    var pg = pages(S, title, { place: $("kPlace").checked, list: $("kList").checked, moved: $("moved").checked });
    if (!pg.length) { alert("作るものを1つ以上選んでください"); return; }
    st.save(); done = true; last = S; C.showSheets(pg); C.showMsgs(msgs);
    $("count").textContent = S.items.length + " 件／" + S.nPlaces + " 団体／合計 " + F.yen(S.total) + "／申請まだ " + S.todo.length + " 件";
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("year").value) { var t = today(); $("year").value = t.m === 1 ? t.y - 1 : t.y; }
    st.load(); C.readFile("file", "list", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("list").value = SAMPLE; $("year").value = 2026; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    $("csvBtn").onclick = function () {
      if (!last) return;
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([F.csv(last)], { type: "text/csv" })); a.download = "ふるさと納税の寄附の一覧.csv"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    ids.concat(["list"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
