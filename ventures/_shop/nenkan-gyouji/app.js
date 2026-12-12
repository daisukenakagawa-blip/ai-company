/* 年間行事予定表：画面（入力はブラウザの中だけで処理し、送信しない） */
(function () {
  "use strict";
  var G = window.Gyouji, E = window.Eigyo, LIMIT = window.GYOUJI_LIMIT || 0;
  var $ = function (id) { return document.getElementById(id); };
  var model = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var SAMPLE = "4/6 始業式\n4/7 入学式\n4/15〜4/17 家庭訪問\n4/24 授業参観・PTA総会\n5/14 遠足\n5/22 運動会\n6/10〜6/12 修学旅行（6年）\n6/20 プール開き\n7/17 終業式\n7/21〜8/31 夏休み\n9/1 始業式\n9/25 避難訓練\n10/16 音楽会\n11/6 学習発表会\n11/20 町内清掃\n12/23 終業式\n12/24〜1/7 冬休み\n1/8 始業式\n2/5 なわとび大会\n2/26 6年生を送る会\n3/18 卒業式\n3/24 修了式";

  function run() {
    var year = parseInt($("year").value, 10), start = parseInt($("start").value, 10);
    if (!(year >= 2010 && year <= 2098)) { alert("年は2010〜2098の間で入れてください"); return; }
    var p = G.parseEvents($("events").value, year, start), evs = p.events, cut = "";
    if (LIMIT && evs.length > LIMIT) { cut = "お試し版のため、先頭 " + LIMIT + " 件の行事だけを入れました（入力 " + evs.length + " 件）。全部を入れるには製品版をお使いください。"; evs = evs.slice(0, LIMIT); }
    model = G.build(year, start, evs, { rangeEveryDay: $("everyDay").checked });
    var warn = [];
    if (p.bad.length) warn.push("日付が読めない行は入れていません：" + p.bad.join("、"));
    if (model.outside) warn.push("期間（" + model.months[0].y + "年" + model.months[0].m + "月〜" + model.months[11].y + "年" + model.months[11].m + "月）の外の行事 " + model.outside + " 件は入れていません");
    $("cut").textContent = cut; $("cut").style.display = cut ? "" : "none";
    $("warn").innerHTML = warn.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join(""); $("warn").style.display = warn.length ? "" : "none";
    render();
  }
  function render() {
    var m = model, title = $("title").value.trim() || (m.months[0].m === 1 ? m.months[0].y + "年 年間行事予定表" : (m.months[0].y) + "年度 年間行事予定表");
    var showHol = $("showHol").checked;
    var h = '<h2 class="ptitle">' + esc(title) + '</h2><div class="scroll"><table class="cal"><thead><tr><th class="dcol"></th>' + m.months.map(function (mm) { return "<th>" + mm.m + "月" + (mm.m === 1 && m.months[0].m !== 1 ? '<span class="yr">' + mm.y + "</span>" : "") + "</th>"; }).join("") + "</tr></thead><tbody>";
    m.rows.forEach(function (r, di) {
      h += '<tr><th class="dcol">' + (di + 1) + "</th>" + r.map(function (c) {
        if (!c.exists) return '<td class="nx"></td>';
        var cls = c.holiday || c.w === 0 ? "sun" : c.w === 6 ? "sat" : "";
        var ev = c.events.map(function (e) { return '<span class="ev' + (e.cont ? " cont" : "") + '">' + esc(e.title) + "</span>"; }).join("");
        return '<td class="' + cls + '"><span class="wd">' + c.wd + "</span>" + (showHol && c.holiday ? '<span class="hol">' + esc(c.holiday) + "</span>" : "") + ev + "</td>";
      }).join("") + "</tr>";
    });
    h += '</tbody><tfoot><tr><th class="dcol">件数</th>' + m.counts.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr></tfoot></table></div>";
    var foot = $("footer").value.trim(); if (foot) h += '<p class="pfoot">' + esc(foot) + "</p>";
    $("sheet").innerHTML = h;
    $("sheet").className = "sheet " + $("size").value;
    $("pg").textContent = "@page{size:" + ($("size").value === "a3" ? "A3" : "A4") + " landscape;margin:7mm}";
    $("result").style.display = "";
  }
  function csv() {
    if (!model) return;
    var rows = G.toCsvRows(model), text = "﻿" + rows.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n") + "\r\n";
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = "年間行事予定.csv"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var now = new Date(), fy = now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear();
  $("year").value = String(fy);
  $("sampleBtn").addEventListener("click", function () { $("events").value = SAMPLE; $("start").value = "4"; $("title").value = ""; run(); $("result").scrollIntoView({ behavior: "smooth" }); });
  $("runBtn").addEventListener("click", run);
  ["size", "showHol"].forEach(function (id) { $(id).addEventListener("change", function () { if (model) render(); }); });
  $("everyDay").addEventListener("change", function () { if (model) run(); });
  $("printBtn").addEventListener("click", function () { if (!model) run(); window.print(); });
  $("csvBtn").addEventListener("click", csv);
  $("fileIn").addEventListener("change", function () {
    var f = $("fileIn").files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var rows = E.parseCSV(E.readText(new Uint8Array(r.result)));
      var lines = rows.filter(function (row) { return row.length >= 2 && String(row[0]).trim() && !/日付|月日|開始/.test(row[0]); }).map(function (row) {
        if (row.length >= 3 && String(row[1]).trim() && G.dateOf(row[1], +$("year").value, +$("start").value) != null) return row[0] + "〜" + row[1] + " " + row.slice(2).join(" ");
        return row[0] + " " + row.slice(1).join(" ");
      });
      $("events").value = lines.join("\n").trim();
    };
    r.readAsArrayBuffer(f);
  });
})();
