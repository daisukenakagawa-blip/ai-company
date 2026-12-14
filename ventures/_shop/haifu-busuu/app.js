/* 町内会の班別 配布部数表と回覧順：画面（名簿はブラウザの中だけで処理し、送信しない。配布物・設定だけをこのブラウザに保存） */
(function () {
  "use strict";
  var H = window.Haifu, LIMIT = window.HAIFU_LIMIT || 0, KEY = "haifu-busuu-v1";
  var $ = function (id) { return document.getElementById(id); };
  var SAMPLE = "班,世帯名,住所,役,配布\n1班,佐藤,本町2-3,班長,\n1班,鈴木,本町2-1,,\n1班,渡辺,本町2-2,,\n1班,田中,本町2-10,,不要\n1班,小林,本町2-5,,\n2班,伊藤,本町1-2,班長,\n2班,山田,本町1-10,,\n2班,中村,本町1-4,,\n2班,加藤,本町1-7,,\n3班,吉田,栄町3-1,,\n3班,山本,栄町3-12,班長,\n3班,松本,栄町3-4,,\n3班,井上,栄町3-8,,\n3班,木村,栄町3-6,,\n3班,林,栄町3-2,,\n10班,清水,栄町5-1,班長,\n10班,山口,栄町5-3,,\n10班,森,栄町5-2,,";
  var SAMPLE_ITEMS = "広報誌 世帯 1\nごみカレンダー 世帯 1\n回覧板 班 1";
  var FIELDS = ["items", "spare", "order", "leaderFirst", "org", "kairanTitle"];
  var last = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function val(id) { var e = $(id); return e.type === "checkbox" ? e.checked : e.value; }
  function setVal(id, v) { var e = $(id); if (e.type === "checkbox") e.checked = !!v; else e.value = v; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) FIELDS.forEach(function (f) { if (s[f] != null) setVal(f, s[f]); }); } catch (e) { } }
  function save() { try { var s = {}; FIELDS.forEach(function (f) { s[f] = val(f); }); localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function decode(buf) {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^﻿/, ""); }
    catch (e) { try { return new TextDecoder("shift_jis").decode(buf); } catch (e2) { return new TextDecoder().decode(buf); } }
  }
  function run() {
    var p = H.parse($("book").value), msgs = [];
    if (p.err === "empty") { alert("世帯の名簿を貼り付けるか、ファイルを読み込んでください（1行目に「班」「世帯名」の見出し）"); return; }
    if (p.err === "header") { alert("1行目の見出しに「班」（または 組）と「世帯名」（または 氏名・世帯主）が必要です。\n今の見出し：" + (p.headers || []).join("・")); return; }
    var rows = p.rows;
    if (LIMIT && rows.length > LIMIT) { msgs.push("お試し版のため、名簿の先頭 " + LIMIT + " 世帯だけで作りました（名簿 " + rows.length + " 世帯）。全世帯で作るには製品版をお使いください。"); rows = rows.slice(0, LIMIT); }
    if (p.bad.length) msgs.push("班か世帯名が空の行を飛ばしました：" + p.bad.slice(0, 8).join("・") + " 行目" + (p.bad.length > 8 ? " ほか" : ""));
    var it = H.parseItems($("items").value);
    if (it.bad.length) msgs.push("配布物の書き方が読めない行があります：" + it.bad.join("、") + "（「広報誌 世帯 1」「回覧板 班 1」の形）");
    if (!it.items.length) msgs.push("配布物が無いため、世帯数だけの表にしました。");
    if ($("order").value === "addr" && p.col.addr < 0) msgs.push("名簿に「住所」の列が無いため、回覧の順は名簿の順にしました。");
    var r = H.calc(rows, it.items, { spare: $("spare").value, order: p.col.addr < 0 ? "list" : $("order").value, leaderFirst: $("leaderFirst").checked });
    if ($("leaderFirst").checked && p.col.role < 0) msgs.push("名簿に「役」の列が無いため、班長からの順にはしていません。");
    save(); last = r; render(r, msgs);
  }
  function render(r, msgs) {
    $("result").style.display = "";
    $("warn").innerHTML = msgs.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join(""); $("warn").style.display = msgs.length ? "" : "none";
    var org = $("org").value.trim();
    $("tTitle").textContent = (org ? org + " " : "") + "班別 配布部数表";
    var h = '<table class="res"><tr><th>班</th><th>班長</th><th class="num">配布世帯</th>' + r.items.map(function (it) { return '<th class="num">' + esc(it.name) + "<br><span class=\"note\">" + (it.per === "household" ? "1世帯 " + it.n : "1班 " + it.n) + "</span></th>"; }).join("") + '<th class="num">配布しない</th><th class="chkc">受け取り</th></tr>';
    r.table.forEach(function (t) {
      h += "<tr><td>" + esc(t.han) + "</td><td>" + esc(t.leader.join("、")) + '</td><td class="num">' + t.households + "</td>" + t.counts.map(function (c) { return '<td class="num">' + c + "</td>"; }).join("") + '<td class="num">' + (t.excluded || "") + '</td><td class="chkc"></td></tr>';
    });
    h += '<tr class="tot"><td>合計</td><td></td><td class="num">' + r.total.households + "</td>" + r.total.counts.map(function (c) { return '<td class="num">' + c + "</td>"; }).join("") + '<td class="num">' + (r.total.excluded || "") + "</td><td></td></tr></table>";
    if (r.spare) h += '<p class="note">世帯ごとの配布物は、班ごとに予備 ' + r.spare + " 部を足しています。</p>";
    var ex = r.table.filter(function (t) { return t.excludedNames.length; });
    if (ex.length) h += '<p class="note">配布しない世帯：' + ex.map(function (t) { return esc(t.han) + "（" + esc(t.excludedNames.join("、")) + "）"; }).join("　") + "</p>";
    $("tBody").innerHTML = h;
    var title = $("kairanTitle").value.trim() || "回覧板";
    $("kairan").innerHTML = r.table.map(function (t) {
      return '<section class="kp"><h3>' + esc((org ? org + " " : "") + t.han + "　" + title + "　回覧の順と確認") + '</h3><p class="kn">回覧物：<span class="blank"></span>　　回し始めた日：　　月　　日</p>' +
        '<table class="res kt"><tr><th class="num">順</th><th>世帯名</th><th>住所</th><th class="dc">見た日</th><th class="dc">確認</th></tr>' +
        t.route.map(function (x, i) { return '<tr><td class="num">' + (i + 1) + "</td><td>" + esc(x.name) + (/班長|組長/.test(x.role) ? "（" + esc(x.role) + "）" : "") + "</td><td>" + esc(x.addr) + '</td><td class="dc">　/　</td><td class="dc"></td></tr>'; }).join("") +
        '</table><p class="note">最後の方は、' + esc(t.leader[0] ? t.leader[0] + "さん（班長）" : "班長") + "へお戻しください。</p></section>";
    }).join("");
  }
  function csv() {
    if (!last) return;
    var head = ["班", "班長", "配布世帯"].concat(last.items.map(function (i) { return i.name; })).concat(["配布しない世帯"]);
    var rows = [head].concat(last.table.map(function (t) { return [t.han, t.leader.join("、"), t.households].concat(t.counts).concat([t.excludedNames.join("、")]); }));
    rows.push(["合計", "", last.total.households].concat(last.total.counts).concat([""]));
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([H.toCsv(rows)], { type: "text/csv" })); a.download = "配布部数表.csv"; a.click();
  }
  function printPart(cls) { document.body.classList.add(cls); window.print(); setTimeout(function () { document.body.classList.remove(cls); }, 500); }
  document.addEventListener("DOMContentLoaded", function () {
    load();
    if (!$("items").value) $("items").value = SAMPLE_ITEMS;
    $("sampleBtn").addEventListener("click", function () { $("book").value = SAMPLE; $("items").value = SAMPLE_ITEMS; $("org").value = $("org").value || "本町自治会"; run(); $("result").scrollIntoView({ behavior: "smooth" }); });
    $("file").addEventListener("change", function (e) { var f = e.target.files[0]; if (!f) return; f.arrayBuffer().then(function (b) { $("book").value = decode(b); }); });
    $("runBtn").addEventListener("click", run);
    $("csvBtn").addEventListener("click", csv);
    $("printTBtn").addEventListener("click", function () { printPart("p-table"); });
    $("printKBtn").addEventListener("click", function () { printPart("p-kairan"); });
  });
})();
