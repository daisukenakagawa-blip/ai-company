/* 賞状・修了証の名前入れ一括印刷：画面（名簿はブラウザの中だけで処理し、送信しない。文面の設定だけをこのブラウザに保存） */
(function () {
  "use strict";
  var S = window.Shoujou, LIMIT = window.SHOUJOU_LIMIT || 0, KEY = "shoujou-v1";
  var $ = function (id) { return document.getElementById(id); };
  var MM = 96 / 25.4;
  var SAMPLE = "氏名,種目,順位\n山田 太郎,50m走（3年男子）,第1位\n佐藤 花子,50m走（3年女子）,第1位\n鈴木 一郎,走り幅跳び（4年）,第2位\n髙橋 美咲,走り幅跳び（4年）,第3位\nウィリアムズ・ジョンソン 健,なわとび（5年）,第1位";
  var FIELDS = ["kind", "title", "head", "body", "honor", "date", "giver", "paper", "dir", "kanji", "margin", "offx", "offy", "font"];
  var lastSheets = [];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function val(id) { var e = $(id); return e.type === "checkbox" ? e.checked : e.value; }
  function setVal(id, v) { var e = $(id); if (e.type === "checkbox") e.checked = !!v; else e.value = v; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) FIELDS.forEach(function (f) { if (s[f] != null && $(f)) setVal(f, s[f]); }); } catch (e) { } }
  function save() { try { var s = {}; FIELDS.forEach(function (f) { s[f] = val(f); }); localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function decode(buf) {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^﻿/, ""); }
    catch (e) { try { return new TextDecoder("shift_jis").decode(buf); } catch (e2) { return new TextDecoder().decode(buf); } }
  }
  function applyPreset() {
    var p = S.PRESETS[$("kind").value]; if (!p) return;
    $("title").value = p.title; $("head").value = p.head; $("body").value = p.body; $("honor").value = p.honor;
  }
  function num(id, d) { var n = parseFloat(String($(id).value).normalize("NFKC")); return isNaN(n) ? d : n; }

  function build() {
    var r = S.parseRoster($("roster").value), msgs = [];
    if (!r.rows.length) { alert("名簿を貼り付けるか、ファイルを読み込んでください（1行に1人。1行目に「氏名」などの見出しがあれば、ほかの列も文面に差し込めます）"); return null; }
    var rows = r.rows;
    if (LIMIT && rows.length > LIMIT) { msgs.push("お試し版のため、先頭 " + LIMIT + " 人分だけ作りました（名簿 " + rows.length + " 人）。全員分を作るには製品版をお使いください。"); rows = rows.slice(0, LIMIT); }
    if (!r.hasHeader) msgs.push("1行目に見出し（氏名・種目・順位 など）が無いため、1列目を氏名として読みました。");
    var vertical = $("dir").value === "v";
    var o = { title: $("title").value, head: $("head").value, body: $("body").value, honor: $("honor").value, date: $("date").value, giver: $("giver").value, vertical: vertical, kanji: $("kanji").checked };
    var missing = [];
    var sheets = rows.map(function (rec) { return S.sheet(rec, o, missing); });
    if (missing.length) msgs.push("名簿に無い見出しがあります：{" + missing.join("}、{") + "}（空欄にしました）。名簿の1行目の見出し：" + (r.hasHeader ? r.headers.join("・") : "なし"));
    save();
    return { sheets: sheets, msgs: msgs, vertical: vertical };
  }

  function render(res) {
    lastSheets = res.sheets;
    var size = S.sheetSize($("paper").value, res.vertical);
    var m = Math.max(5, Math.min(60, num("margin", 25)));
    var ox = num("offx", 0), oy = num("offy", 0);
    var inner = { w: size.w - m * 2, h: size.h - m * 2 };
    var k = Math.min(size.w, size.h) / 210; // A4 の短い辺を基準に文字の大きさをそろえる
    var line = res.vertical ? inner.h : inner.w; // 1行の長さ
    var T = 27 * k, H = 9.5 * k, B = 8.6 * k, N = 17 * k;
    var font = $("font").value === "gothic" ? '"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif' : '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","MS Mincho",serif';
    $("pageStyle").textContent = "@page{size:" + size.w + "mm " + size.h + "mm;margin:0}";
    var html = res.sheets.map(function (s, i) {
      var nameLen = Array.from(s.name + (s.honor ? "　" + s.honor : "")).length;
      var ns = S.fitSize(s.name + (s.honor ? "　" + s.honor : ""), N, line * 0.82, 6 * k);
      var cls = res.vertical ? "v" : "h";
      return '<div class="pv" data-i="' + i + '"><div class="sheet ' + cls + '" style="width:' + (size.w - 0.6) + "mm;height:" + (size.h - 0.6) + "mm;font-family:" + esc(font) + '">' +
        '<div class="in" style="left:' + (m + ox) + "mm;top:" + (m + oy) + "mm;width:" + inner.w + "mm;height:" + inner.h + 'mm">' +
        '<div class="t" style="font-size:' + T + 'mm">' + esc(s.title) + "</div>" +
        s.head.map(function (h) { return '<div class="hd" style="font-size:' + H + 'mm">' + esc(h) + "</div>"; }).join("") +
        '<div class="nm" style="font-size:' + ns + 'mm" data-len="' + nameLen + '">' + esc(s.name) + (s.honor ? '<span class="hon">' + esc(s.honor) + "</span>" : "") + "</div>" +
        '<div class="bd" style="font-size:' + B + 'mm">' + esc(s.body) + "</div>" +
        '<div class="sp"></div>' +
        (s.date ? '<div class="dt" style="font-size:' + (B * 0.92) + 'mm">' + esc(s.date) + "</div>" : "") +
        s.giver.map(function (g) { return '<div class="gv" style="font-size:' + B + 'mm">' + esc(g) + "</div>"; }).join("") +
        "</div></div></div>";
    }).join("");
    $("sheets").innerHTML = html;
    $("result").style.display = "";
    $("warn").innerHTML = res.msgs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join(""); $("warn").style.display = res.msgs.length ? "" : "none";
    $("count").textContent = res.sheets.length + " 枚（" + $("paper").value + "・" + (res.vertical ? "縦書き・用紙は横向き" : "横書き・用紙は縦向き") + "）";
    fitPreview();
    checkOverflow();
  }
  // 画面では縮小して見せる（印刷は実寸）
  function fitPreview() {
    var wrap = $("sheets"); var avail = wrap.clientWidth || 600;
    Array.prototype.forEach.call(wrap.querySelectorAll(".pv"), function (pv) {
      var sh = pv.firstChild; var w = sh.offsetWidth, h = sh.offsetHeight;
      var sc = Math.min(1, avail / w);
      sh.style.transform = "scale(" + sc + ")"; pv.style.height = Math.ceil(h * sc) + "px"; pv.style.width = Math.ceil(w * sc) + "px";
    });
  }
  // 文面が枠からはみ出していないか
  function checkOverflow() {
    var over = [];
    Array.prototype.forEach.call($("sheets").querySelectorAll(".in"), function (el, i) {
      if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) over.push(lastSheets[i].name);
    });
    var w = $("overWarn");
    if (over.length) { w.style.display = ""; w.textContent = "文面が枠に収まっていない賞状があります（" + over.slice(0, 5).join("、") + (over.length > 5 ? " ほか" : "") + "）。本文を短くするか、余白を小さくするか、用紙を大きくしてください。"; }
    else w.style.display = "none";
  }
  function run() { var r = build(); if (r) render(r); }
  function printSheets(firstOnly) {
    if (!lastSheets.length) run();
    if (!lastSheets.length) return;
    document.body.classList.toggle("first-only", !!firstOnly);
    window.print();
    setTimeout(function () { document.body.classList.remove("first-only"); }, 500);
  }

  document.addEventListener("DOMContentLoaded", function () {
    load();
    if (!$("title").value) applyPreset();
    $("kind").addEventListener("change", applyPreset);
    $("sampleBtn").addEventListener("click", function () {
      $("roster").value = SAMPLE; $("kind").value = "賞状"; applyPreset();
      $("body").value = "あなたは第15回○○小学校 校内陸上記録会において頭書の成績をおさめられました よってここにこれを賞します";
      $("date").value = "令和8年3月20日"; $("giver").value = "○○小学校\n校長　○○ ○○";
      run(); $("result").scrollIntoView({ behavior: "smooth" });
    });
    $("file").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return;
      f.arrayBuffer().then(function (b) { $("roster").value = decode(b); });
    });
    $("runBtn").addEventListener("click", run);
    $("printBtn").addEventListener("click", function () { printSheets(false); });
    $("print1Btn").addEventListener("click", function () { printSheets(true); });
    ["paper", "dir", "kanji", "margin", "offx", "offy", "font"].forEach(function (id) { $(id).addEventListener("change", function () { if (lastSheets.length) run(); }); });
    window.addEventListener("resize", function () { if (lastSheets.length) fitPreview(); });
    window.addEventListener("beforeprint", function () { Array.prototype.forEach.call(document.querySelectorAll(".pv .sheet"), function (s) { s.dataset.tf = s.style.transform; s.style.transform = "none"; }); });
    window.addEventListener("afterprint", function () { Array.prototype.forEach.call(document.querySelectorAll(".pv .sheet"), function (s) { s.style.transform = s.dataset.tf || ""; }); });
  });
})();
