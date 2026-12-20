(function () {
  "use strict";
  var C = window.GC, S = window.Tokubetsu, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["year", "start", "round", "initial", "title", "kList", "kMonth"], st = C.settings("tokubetsuhi-v1", ids), done = false, last = null;
  var SAMPLE = "項目,金額,時期,メモ\n自動車税,36000,5月,\n車検,110000,2年ごと 2028年3月,\n自動車保険,58000,8月,年払い\nタイヤの交換,60000,4年ごと 2027年11月,\n固定資産税,24000,4月・7月・12月・2月,年96,000円を4回\n火災保険,32000,10月,\n受信料,23000,10月,年払い\n年会費（カード）,11000,6月,\n帰省の交通費,80000,8月・12月,\n子どもの習い事の発表会,15000,3月,\n誕生日・クリスマス,40000,12月,\n健康診断・歯科,20000,9月,";
  var W = 182;
  function head(title, sub) { return '<div class="hd"><div class="ht" style="font-size:' + C.fit(title, W * 0.9, 7, 7) + 'mm">' + esc(title) + '</div><div class="hs">' + esc(sub) + "</div></div>"; }
  function summary(P) {
    return '<div class="sm"><div><span>1年あたりの特別費</span><b style="font-size:' + C.fit(S.yen(P.totalYear), 52, 6, 6) + 'mm">' + S.yen(P.totalYear) + '</b></div><div><span>毎月の積立</span><b style="font-size:' + C.fit(S.yen(P.save), 52, 6, 6) + 'mm">' + S.yen(P.save) + '</b></div><div><span>最初に必要な残高</span><b style="font-size:' + C.fit(S.yen(P.needInitial), 52, 6, 6) + 'mm">' + S.yen(P.needInitial) + "</b></div></div>";
  }
  function ncell(v, w) { var t = S.yen(v); return '<td class="n" style="font-size:' + C.fit(t, w - 2.6, 3.8, 3.8) + 'mm">' + t + "</td>"; }
  function listPages(P, title, range) {
    var rows = P.rows, chunks = S.chunk(rows, 22), pages = [];
    chunks.forEach(function (rs, pi) {
      var h = '<div class="pg">' + head(title, range + (chunks.length > 1 ? "　" + (pi + 1) + "／" + chunks.length : "")) + (pi === 0 ? summary(P) : "") +
        '<table class="lt"><tr><th>項目</th><th>金額</th><th>時期</th><th>1年あたり</th><th>毎月の積立</th><th>メモ</th><th>済</th></tr>' +
        rs.map(function (r) {
          return '<tr><td style="font-size:' + C.fit(r.item.name, 40, 3.8, 3.8) + 'mm">' + esc(r.item.name) + "</td>" + ncell(r.item.amount, 24) + '<td style="font-size:' + C.fit(r.item.whenText, 32, 3.4, 3.4) + 'mm">' + esc(r.item.whenText) +
            "</td>" + ncell(r.perYear, 24) + ncell(r.perMonth, 22) + '<td style="font-size:' + C.fit(r.item.memo, 26, 3.2, 3.2) + 'mm">' + esc(r.item.memo) + "</td><td>□</td></tr>";
        }).join("") + "</table>" +
        (pi === chunks.length - 1 ? '<p class="ft">毎月の積立は「1年あたり」の合計を12で割り、' + ($("round").value === "1" ? "1円" : $("round").value + "円") + "単位で切り上げた額です。2年ごとなどの費用は、1年あたりを金額÷年数としています。最初に必要な残高は、この12か月の途中で積立の残高が足りなくならないための、始めの月の残高の目安です。</p>" : "") + "</div>";
      pages.push(h);
    });
    return pages;
  }
  function monthPages(P, title, range) {
    var chunks = S.chunk(P.rows, 24), pages = [], cw = (W - 34) / 12;
    function cell(v, neg) { var s = v ? String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""; return '<td class="n' + (neg ? " neg" : "") + '" style="font-size:' + C.fit(s || "0", cw - 1.2, 3, 3) + 'mm">' + esc(s) + "</td>"; }
    chunks.forEach(function (rs, pi) {
      var last = pi === chunks.length - 1;
      var h = '<div class="pg">' + head(title + "（月ごと）", range + "　単位：円" + (chunks.length > 1 ? "　" + (pi + 1) + "／" + chunks.length : "")) +
        '<table class="mt"><tr><th class="nm">項目</th>' + P.months.map(function (x, k) { return "<th>" + (k === 0 || x.m === 1 ? '<span class="yy">' + x.y + "</span>" : "") + x.m + "月</th>"; }).join("") + "</tr>" +
        rs.map(function (r) { return '<tr><td class="nm" style="font-size:' + C.fit(r.item.name, 32, 3.2, 3.2) + 'mm">' + esc(r.item.name) + "</td>" + r.pay.map(function (v) { return cell(v); }).join("") + "</tr>"; }).join("") +
        (last ? '<tr class="tt"><td class="nm">支払いの合計</td>' + P.payM.map(function (v) { return cell(v); }).join("") + '</tr><tr class="tt"><td class="nm">積立</td>' + P.payM.map(function () { return cell(P.save); }).join("") +
          '</tr><tr class="tt"><td class="nm">月末の残高</td>' + P.balance.map(function (v) { return cell(v === 0 ? "0" : v, v < 0); }).join("") + "</tr>" : "") + "</table>" +
        (last ? '<p class="ft">月末の残高＝始めの残高 ' + S.yen(+$("initial").value.replace(/[^\d]/g, "") || 0) + " ＋ 積立 − 支払い。赤い数字は残高が足りない月です。2年ごとなどで、この12か月に払わない分の積立は、残高として次の年に残ります。</p>" : "") + "</div>";
      pages.push(h);
    });
    return pages;
  }
  function run() {
    var R = S.parse($("list").value), all = R.items.length, items = R.items, msgs = R.bad.slice();
    if (!all) { alert(msgs.length ? msgs.slice(0, 3).join("\n") : "特別費の一覧を入れてください（1行に1つ。項目,金額,時期 の順）"); return; }
    if (all > 300) { alert("項目が " + all + " 件です。300 件までにしてください"); return; }
    if (LIMIT && all > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 件だけで計算しました（全部で " + all + " 件）。"); items = items.slice(0, LIMIT); }
    var year = Math.max(2000, Math.min(2100, C.num($("year").value) || new Date().getFullYear())), start = +$("start").value || 1;
    var P = S.plan(items, { year: year, start: start, round: +$("round").value || 1, initial: C.num($("initial").value) || 0 });
    var end = P.months[11], range = year + "年" + start + "月〜" + end.y + "年" + end.m + "月", title = $("title").value.trim() || "特別費の積立表", pages = [];
    P.rows.forEach(function (r) { if (r.item.when.kind === "every" && r.item.when.y === null) msgs.push("「" + r.item.name + "」：次に払う年が分からないため、この12か月の " + r.item.when.m + " 月に置きました（例：2年ごと 2028年3月 と書くと年も合わせます）。"); });
    P.rows.forEach(function (r) { if (r.item.when.kind === "monthly") msgs.push("「" + r.item.name + "」：毎月の支払いも計算に入れています。毎月の生活費から払うものなら、一覧から外してください。"); });
    if ($("kList").checked) pages = pages.concat(listPages(P, title, range));
    if ($("kMonth").checked) pages = pages.concat(monthPages(P, title, range));
    if (!pages.length) { alert("作るものを1つ以上選んでください"); return; }
    st.save(); done = true; last = P; C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = items.length + " 件／1年あたり " + S.yen(P.totalYear) + "／毎月の積立 " + S.yen(P.save) + "／この12か月の支払い " + S.yen(P.windowPay) + "／最初に必要な残高 " + S.yen(P.needInitial);
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("year").value) $("year").value = new Date().getMonth() >= 9 ? new Date().getFullYear() + 1 : new Date().getFullYear();
    st.load(); C.readFile("file", "list", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("list").value = SAMPLE; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    $("csvBtn").onclick = function () {
      if (!last) return;
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([S.csv(last)], { type: "text/csv" })); a.download = "特別費の積立表.csv"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    ids.concat(["list"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
