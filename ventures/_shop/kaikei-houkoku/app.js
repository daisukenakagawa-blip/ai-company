/* 会計報告書（収支決算書）の作成：画面（データはブラウザの中だけで処理し、送信しない。団体名・予算だけをこのブラウザに保存） */
(function () {
  "use strict";
  var K = window.Kaikei, LIMIT = window.KAIKEI_LIMIT || 0, KEY = "kaikei-houkoku-v1";
  var $ = function (id) { return document.getElementById(id); };
  var last = null, lastRows = [];
  var SAMPLE = "日付,科目,摘要,収入,支出\n4/1,前年度繰越金,,52340,\n4/20,会費,4月分 年会費 30世帯,90000,\n5/10,事務費,コピー用紙・封筒,,2380\n5/25,行事費,春の清掃 軍手・ごみ袋,,4620\n6/15,補助金,市の活動補助金,20000,\n7/20,行事費,夏祭り 景品,,28500\n7/20,行事費,夏祭り 飲み物,,12300\n8/31,雑収入,預金利息,4,\n9/10,通信費,切手,,1680\n10/5,慶弔費,お見舞い,,5000\n11/3,行事費,秋の行事 会場費,,8000\n12/1,事務費,プリンターのインク,,3960\n1/15,会議費,新年会の茶菓子,,3200\n2/10,通信費,切手,,840\n3/20,事務費,総会資料の印刷,,2200";
  var SAMPLE_BUDGET = "収入 会費 90000\n収入 補助金 20000\n収入 雑収入 0\n支出 事務費 10000\n支出 通信費 3000\n支出 行事費 55000\n支出 慶弔費 10000\n支出 会議費 5000\n支出 予備費 10000";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function yen(n) { return n == null ? "" : (n < 0 ? "△" : "") + Math.abs(Math.round(n)).toLocaleString("ja-JP"); }
  var FIELDS = ["org", "year", "period", "budget", "treasurer", "auditors"];
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) FIELDS.forEach(function (f) { if (s[f] != null) $(f).value = s[f]; }); } catch (e) { } }
  function save() { try { var s = {}; FIELDS.forEach(function (f) { s[f] = $(f).value; }); localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function decode(buf) {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^﻿/, ""); }
    catch (e) { try { return new TextDecoder("shift_jis").decode(buf); } catch (e2) { return new TextDecoder().decode(buf); } }
  }
  function run() {
    var p = K.parse($("book").value), msgs = [];
    if (!p.rows.length) { alert("収支の明細を貼り付けるか、ファイルを読み込んでください（日付・科目・摘要・収入・支出）"); return; }
    var rows = p.rows;
    if (LIMIT && rows.length > LIMIT) { msgs.push("お試し版のため、明細の先頭 " + LIMIT + " 件だけで集計しました（入力 " + rows.length + " 件）。全件で作るには製品版をお使いください。"); rows = rows.slice(0, LIMIT); }
    if (p.bad.length) msgs.push("読めない行を飛ばしました：" + p.bad.slice(0, 5).join("、") + (p.bad.length > 5 ? " ほか " + (p.bad.length - 5) + " 件" : ""));
    var bb = K.parseBudget($("budget").value);
    if (bb.bad.length) msgs.push("予算の書き方が読めない行があります：" + bb.bad.join("、") + "（「収入 会費 90000」「支出 事務費 10000」）");
    var cv = $("carry").value.trim(), carry = cv === "" ? null : K.num(cv);
    if (cv !== "" && carry === null) { alert("前年度繰越金は数字で入れてください（空欄なら明細の「前年度繰越金」を使います）"); return; }
    var r = K.calc(rows, $("budget").value, carry);
    if (r.carryFrom === "input" && r.carryInRows) msgs.push("明細にも前年度繰越金（" + yen(r.carryInRows) + "円）がありますが、入力した額を使いました。");
    if (r.unbudgeted.length) msgs.push("予算に無い科目：" + r.unbudgeted.join("、") + "（予算は空欄で表示）");
    if (r.next < 0) msgs.push("次年度繰越金がマイナスです。明細と繰越金を確かめてください。");
    save(); last = r; lastRows = rows; render(r, rows, msgs);
  }
  function sideTable(title, s, extraTop, total, totalBudget) {
    var hb = s.hasBudget;
    var h = '<table class="rep"><tr><th class="k">' + title + "の科目</th>" + (hb ? '<th class="num">予算額</th>' : "") + '<th class="num">決算額</th>' + (hb ? '<th class="num">差異</th>' : "") + "</tr>";
    if (extraTop) h += "<tr><td>" + esc(extraTop[0]) + "</td>" + (hb ? '<td class="num">' + yen(extraTop[1]) + "</td>" : "") + '<td class="num">' + yen(extraTop[1]) + "</td>" + (hb ? '<td class="num"></td>' : "") + "</tr>";
    s.lines.forEach(function (x) { h += "<tr><td>" + esc(x.item) + "</td>" + (hb ? '<td class="num">' + yen(x.budget) + "</td>" : "") + '<td class="num">' + yen(x.actual) + "</td>" + (hb ? '<td class="num">' + yen(x.diff) + "</td>" : "") + "</tr>"; });
    h += '<tr class="tot"><td>' + title + "合計</td>" + (hb ? '<td class="num">' + yen(totalBudget) + "</td>" : "") + '<td class="num">' + yen(total) + "</td>" + (hb ? '<td class="num">' + yen(totalBudget == null ? null : total - totalBudget) + "</td>" : "") + "</tr></table>";
    return h;
  }
  function render(r, rows, msgs) {
    $("result").style.display = "";
    $("warn").innerHTML = msgs.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join(""); $("warn").style.display = msgs.length ? "" : "none";
    var org = $("org").value.trim(), year = $("year").value.trim(), period = $("period").value.trim();
    $("rTitle").textContent = [org, year].filter(Boolean).join(" ") + " 会計報告（収支決算書）";
    $("rPeriod").textContent = period ? "（" + period + "）" : "";
    $("rInc").innerHTML = sideTable("収入", r.income, ["前年度繰越金", r.carry], r.incomeTotal, r.income.hasBudget ? r.carry + r.income.budget : null);
    $("rExp").innerHTML = sideTable("支出", r.expense, null, r.expense.actual, r.expense.budget);
    $("rNext").innerHTML = "収入合計 " + yen(r.incomeTotal) + "円 − 支出合計 " + yen(r.expense.actual) + "円 ＝ <b>次年度繰越金 " + yen(r.next) + "円</b>";
    var t = $("treasurer").value.trim(), a = $("auditors").value.split(/[、,，\n]/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!a.length) a = ["", ""];
    $("rSign").innerHTML = "<p>上記のとおり報告します。</p><p class=\"sign\">令和　　年　　月　　日　　会計　" + esc(t || "　　　　　　　　") + "　㊞</p>" +
      "<p style=\"margin-top:18px\">上記の会計について、帳簿・領収書等を監査した結果、適正であることを認めます。</p>" +
      a.map(function (n) { return "<p class=\"sign\">令和　　年　　月　　日　　監査　" + esc(n || "　　　　　　　　") + "　㊞</p>"; }).join("");
    // 科目ごとの内訳
    var by = {}, order = [];
    rows.forEach(function (x) { if (/繰越/.test(x.item) && x.inc && !x.exp) return; if (!by[x.item]) { by[x.item] = []; order.push(x.item); } by[x.item].push(x); });
    $("rDetail").innerHTML = order.map(function (k) {
      var inc = 0, exp = 0;
      return "<h4>" + esc(k) + "</h4><table class=\"rep\"><tr><th>日付</th><th>摘要</th><th class=\"num\">収入</th><th class=\"num\">支出</th></tr>" + by[k].map(function (x) { inc += x.inc; exp += x.exp; return "<tr><td>" + esc(x.date) + "</td><td>" + esc(x.memo) + '</td><td class="num">' + (x.inc ? yen(x.inc) : "") + '</td><td class="num">' + (x.exp ? yen(x.exp) : "") + "</td></tr>"; }).join("") +
        '<tr class="tot"><td colspan="2">計</td><td class="num">' + (inc ? yen(inc) : "") + '</td><td class="num">' + (exp ? yen(exp) : "") + "</td></tr></table>";
    }).join("");
    $("detailWrap").classList.toggle("noprint", !$("withDetail").checked);
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function download(name, text) {
    var blob = new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  $("sampleBtn").addEventListener("click", function () { $("book").value = SAMPLE; $("budget").value = SAMPLE_BUDGET; $("org").value = "見本町内会"; $("year").value = "令和7年度"; $("period").value = "令和7年4月1日〜令和8年3月31日"; $("carry").value = ""; run(); });
  $("runBtn").addEventListener("click", run);
  $("withDetail").addEventListener("change", function () { $("detailWrap").classList.toggle("noprint", !$("withDetail").checked); });
  $("file").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var rd = new FileReader(); rd.onload = function () { $("book").value = decode(new Uint8Array(rd.result)); run(); }; rd.readAsArrayBuffer(f);
  });
  $("printBtn").addEventListener("click", function () { window.print(); });
  $("csvBtn").addEventListener("click", function () { if (last) download("収支決算書.csv", K.toCSV(last)); });
  load();
})();
