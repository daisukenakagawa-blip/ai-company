/* 香典帳の集計と香典返しの一覧：画面（データはブラウザの中だけで処理し、送信しない。設定だけをこのブラウザに保存） */
(function () {
  "use strict";
  var K = window.Koden, LIMIT = window.KODEN_LIMIT || 0, KEY = "koden-chou-settings-v1";
  var $ = function (id) { return document.getElementById(id); };
  var last = null;
  var SAMPLE = "名前,金額,関係,郵便番号,住所\n見本 一郎,10000,親戚,100-0001,東京都千代田区見本1-1\n見本 花子,5000,会社,150-0002,東京都渋谷区見本2-2\n見本 次郎,30000,親戚,220-0003,神奈川県横浜市見本3-3\n見本 商店,5000,近所,,\n見本 三郎,3000,友人,330-0004,埼玉県さいたま市見本4-4\n見本 美咲,5000,会社,,\n見本 四郎,50000,親戚,460-0005,愛知県名古屋市見本5-5\n見本 町内会,,近所,,\n見本 五郎,10000,会社,530-0006,大阪府大阪市見本6-6\n見本 和子,20000,親戚,600-0007,京都府京都市見本7-7\n見本 六郎,5000,友人,,\n見本 さくら,3000,近所,,";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function yen(n) { return n == null ? "—" : Math.round(n).toLocaleString("ja-JP") + "円"; }
  var FIELDS = ["ratio", "sameDay", "sameDayMax", "tiers", "mode"];
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) FIELDS.forEach(function (f) { if (s[f] != null && $(f)) $(f).value = s[f]; }); } catch (e) { } }
  function save() { try { var s = {}; FIELDS.forEach(function (f) { s[f] = $(f).value; }); localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function decode(buf) {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^﻿/, ""); }
    catch (e) { try { return new TextDecoder("shift_jis").decode(buf); } catch (e2) { return new TextDecoder().decode(buf); } }
  }
  function run() {
    var p = K.parse($("book").value);
    if (!p.rows.length) { alert("香典帳を貼り付けるか、ファイルを読み込んでください（1行に1件：名前・金額・関係・住所）"); return; }
    var rows = p.rows, msgs = [];
    if (LIMIT && rows.length > LIMIT) { msgs.push("お試し版のため、先頭 " + LIMIT + " 件だけで集計しました（入力 " + rows.length + " 件）。全件を集計するには製品版をお使いください。"); rows = rows.slice(0, LIMIT); }
    if (p.bad.length) msgs.push("名前が読めない行を飛ばしました：" + p.bad.join("、"));
    var opts = { ratio: parseFloat($("ratio").value), sameDay: K.num($("sameDay").value) || 0, sameDayMax: K.num($("sameDayMax").value) || 0, tiers: K.parseTiers($("tiers").value), mode: $("mode").value };
    if (!opts.tiers.length) msgs.push("品物の価格帯が空のため、後返しは目安の金額をそのまま表示しています。");
    var r = K.calc(rows, opts);
    if (r.noAmount) msgs.push("金額が無い・読めない行が " + r.noAmount + " 件あります（供花・供物・連名など）。表の「状態」で確かめて、個別に判断してください。");
    save(); last = r; render(r, msgs, opts);
  }
  function render(r, msgs, opts) {
    $("result").style.display = "";
    $("warn").innerHTML = msgs.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join(""); $("warn").style.display = msgs.length ? "" : "none";
    $("sum").innerHTML = "<b>" + r.count + " 件</b>（金額あり " + r.withAmount + " 件）　香典の合計 <b>" + yen(r.total) + "</b>　平均 " + yen(r.average);
    $("rels").innerHTML = '<table class="res"><tr><th>関係</th><th class="num">件数</th><th class="num">合計</th></tr>' + r.rels.map(function (x) { return "<tr><td>" + esc(x.rel) + '</td><td class="num">' + x.count + '</td><td class="num">' + yen(x.total) + "</td></tr>"; }).join("") + "</table>";
    $("amts").innerHTML = '<table class="res"><tr><th>金額</th><th class="num">件数</th></tr>' + r.amounts.map(function (x) { return "<tr><td>" + yen(x.amount) + '</td><td class="num">' + x.count + "</td></tr>"; }).join("") + "</table>";
    var g = "<p>後返しが必要な人：<b>" + r.need + " 人</b>　品物の合計（目安） <b>" + yen(r.giftBudget) + "</b>" + (opts.sameDay ? "　当日返しの品：" + r.withAmount + " 個（" + yen(r.sameDayBudget) + "）" : "") + "</p>";
    g += r.tiers.length ? '<table class="res"><tr><th>品物の価格帯</th><th class="num">数</th><th class="num">小計</th></tr>' + r.tiers.map(function (x) { return "<tr><td>" + yen(x.price) + '</td><td class="num">' + x.count + '</td><td class="num">' + yen(x.price * x.count) + "</td></tr>"; }).join("") + "</table>" : "";
    $("tierBox").innerHTML = g;
    $("list").innerHTML = '<table class="res"><tr><th>#</th><th>名前</th><th>関係</th><th class="num">香典</th><th class="num">後返しの目安</th><th class="num">品物</th><th>状態</th><th>住所</th></tr>' +
      r.list.map(function (x, i) {
        return "<tr" + (x.status === "後返し" ? ' class="need"' : "") + "><td>" + (i + 1) + "</td><td>" + esc(x.name) + "</td><td>" + esc(x.rel) + '</td><td class="num">' + yen(x.amount) + '</td><td class="num">' + (x.target ? yen(x.target) : "") + '</td><td class="num">' + (x.gift ? yen(x.gift) : "") + "</td><td>" + esc(x.status) + "</td><td>" + esc((x.zip ? "〒" + x.zip + " " : "") + x.addr) + "</td></tr>";
      }).join("") + "</table>";
    $("ptitle").textContent = ($("title").value || "香典帳") + "の集計と香典返しの一覧";
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function download(name, text) {
    var blob = new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  $("sampleBtn").addEventListener("click", function () { $("book").value = SAMPLE; $("title").value = "見本"; run(); });
  $("runBtn").addEventListener("click", run);
  $("file").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var rd = new FileReader(); rd.onload = function () { $("book").value = decode(new Uint8Array(rd.result)); run(); }; rd.readAsArrayBuffer(f);
  });
  $("printBtn").addEventListener("click", function () { window.print(); });
  $("csvAll").addEventListener("click", function () { if (last) download("香典帳の集計.csv", K.toCSV(last, false)); });
  $("csvNeed").addEventListener("click", function () { if (last) download("香典返しの送り先.csv", K.toCSV(last, true)); });
  $("resetBtn").addEventListener("click", function () { $("ratio").value = "0.5"; $("sameDay").value = ""; $("sameDayMax").value = ""; $("tiers").value = K.DEFAULT_TIERS; $("mode").value = "under"; save(); });
  $("tiers").value = K.DEFAULT_TIERS; load();
})();
