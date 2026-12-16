(function () {
  "use strict";
  var C = window.GC, B = window.Bunmen, T = window.Tate, $ = C.$, LIMIT = window.GC_LIMIT || 0;
  var ids = ["zip", "addr1", "addr2", "tel", "name", "names", "num", "font", "size", "pic", "color"], st = C.settings("hagaki-bunmen-v1", ids), done = false, photo = "";
  var SAMPLE = "氏名,一言\n例田 さくら,お孫さんのお誕生、おめでとうございます。\n試田 健一,春になったら、またお食事をご一緒しましょう。\n見本 花子,";
  function tpl() { return B.TEMPLATES[+$("tpl").value]; }
  // 絵柄は自作の図形。上の帯（100×32mm）に置く
  function rnd(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  var SHAPE = {
    "雪の結晶": function () { var s = ""; for (var k = 0; k < 6; k++) s += '<g transform="rotate(' + k * 60 + ')"><path d="M0 0V-10M0 -4l-2.600 -2.600M0 -4l2.600 -2.600M0 -7l-2 -2M0 -7l2 -2" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/></g>'; return s; },
    "梅": function () { var s = ""; for (var k = 0; k < 5; k++) s += '<circle r="4.200" cy="-5" transform="rotate(' + k * 72 + ')" fill="currentColor"/>'; s += '<circle r="2.200" fill="#fff"/>'; for (k = 0; k < 5; k++) s += '<path d="M0 0V-5.500" stroke="#fff" stroke-width=".6" transform="rotate(' + (k * 72 + 36) + ')"/>'; return s; },
    "桜": function () { var s = ""; for (var k = 0; k < 5; k++) s += '<path d="M0 0C-5 -3 -4.800 -8 -1.700 -10L0 -8.300L1.700 -10C4.800 -8 5 -3 0 0z" transform="rotate(' + k * 72 + ')" fill="currentColor"/>'; return s + '<circle r="1.300" fill="#fff"/>'; },
    "若葉": function () { return '<path d="M0 9C-1 2 -8 2 -9 -5C-2 -6 0 -2 0 2C0 -4 3 -9 9 -9C9 -2 5 2 0 3z" fill="currentColor"/>'; }
  };
  function picture(name, color) {
    if (name === "なし（無地）" || photo) return "";
    var s = "", i, j;
    if (name === "波") {
      for (j = 0; j < 5; j++) for (i = -1; i < 11; i++) { var x = i * 10 + (j % 2 ? 5 : 0) + 5, y = 12 + j * 3.6; [5, 3.5, 2].forEach(function (r, k) { s += '<path d="M' + (x - r) + " " + y + "a" + r + " " + r + " 0 0 1 " + 2 * r + ' 0" fill="' + (k ? "none" : "#fff") + '" stroke="currentColor" stroke-width=".45"/>'; }); }
    } else if (name === "蓮") {
      s = '<g transform="translate(50 24)" fill="none" stroke="currentColor" stroke-width=".5">' + [-64, 64, -42, 42, -21, 21, 0].map(function (a) { return '<path d="M0 0C-5 -5 -4 -12 0 -16C4 -12 5 -5 0 0z" fill="#fff" transform="rotate(' + a + ')"/>'; }).join("") + '<path d="M-22 2C-12 6 12 6 22 2"/></g>';
    } else {
      // 大小を散らす（重ならない位置に決め打ち）
      [[12, 13, 1], [27, 22, .55], [38, 10, .7], [52, 20, .85], [66, 10, .5], [77, 19, 1.05], [92, 11, .65], [91, 26, .4], [9, 27, .4]].forEach(function (p, k) { s += '<g transform="translate(' + p[0] + " " + p[1] + ") scale(" + p[2] * .8 + ") rotate(" + Math.round(rnd(k) * 60) + ')" opacity="' + (p[2] > .8 ? .9 : .55) + '">' + SHAPE[name]() + "</g>"; });
    }
    return '<svg class="pic" viewBox="0 0 100 32" style="color:' + color + '">' + s + "</svg>";
  }
  function data() {
    var d = { title: $("title").value.trim(), body: $("body").value, date: $("date").value.trim(), photo: photo, pic: $("pic").value, size: $("size").value, num: $("num").value };
    ["zip", "addr1", "addr2", "tel", "name", "names"].forEach(function (k) { d[k] = $(k).value.trim(); }); return d;
  }
  function run() {
    var d = data(), ppl = B.parsePeople($("people").value), msgs = [];
    if (!d.body.trim() && !d.title) { alert("文面を入れるか、文例を選んでください"); return; }
    var list = ppl.length ? ppl : [null], bad = [], small = [];
    if (LIMIT && list.length > LIMIT) { msgs.push("お試し版のため、先頭の " + LIMIT + " 人分だけ作りました（全部で " + list.length + " 人）。"); list = list.slice(0, LIMIT); }
    var Ls = B.cards(d, list), pages = list.map(function (p, i) {
      var L = Ls[i], who = p && p.name ? p.name : i + 1 + "枚目";
      if (!L.ok) bad.push(who); else if (L.fs < 2.8) small.push(who);
      return (photo ? '<img class="photo" src="' + photo + '" alt="">' : picture(d.pic, $("color").value)) + T.html(L.items) + (LIMIT ? '<b class="trial">お試し版</b>' : "");
    });
    if (bad.length) msgs.push("文章が長すぎて、はがきに入りきりません（" + bad.slice(0, 5).join("、") + (bad.length > 5 ? " ほか" : "") + "）。文章を短くするか、絵柄を「なし（無地）」にしてください。");
    if (small.length) msgs.push("文字が小さくなっています（" + small.slice(0, 5).join("、") + (small.length > 5 ? " ほか" : "") + "）。文章を短くすると大きくなります。");
    if (/[○〇]{2,}|○月○日/.test(d.body)) msgs.push("文例の「○○」「○月○日」が残っています。印刷の前に書き替えてください。");
    if (/mochu/.test(tpl().id) && /[、。]/.test(d.title + d.body)) msgs.push("喪に関わる挨拶状では、句読点（、。）を使わず空白で区切る習慣があります。");
    st.save(); done = true;
    $("sheets").className = $("font").value;
    C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = pages.length + " 枚" + (ppl.length ? "（宛先ごとの一言つき）" : "（同じ文面を何枚も刷るときは、印刷画面の「部数」で枚数を指定）");
    $("order").innerHTML = ppl.length ? "印刷の順番：" + list.map(function (p, i) { return i + 1 + ". " + C.esc(p.name || "（名前なし）"); }).join("　") : "";
  }
  function setTpl() { var t = tpl(); $("title").value = t.title; $("body").value = t.body; $("pic").value = t.pic; $("date").value = B.dateText(t, new Date()); $("when").textContent = "出す時期のめやす：" + t.when; $("color").value = { "雪の結晶": "#7fa9cf", "梅": "#d9798f", "桜": "#eba9bb", "若葉": "#7fae6b", "波": "#5f9bc4", "蓮": "#8a8f98" }[t.pic] || $("color").value; }
  document.addEventListener("DOMContentLoaded", function () {
    $("tpl").innerHTML = B.TEMPLATES.map(function (t, i) { return '<option value="' + i + '">' + t.name + "</option>"; }).join("");
    $("pic").innerHTML = B.PICS.map(function (p) { return "<option>" + p + "</option>"; }).join("");
    st.load(); setTpl();
    C.readFile("file", "people", function () { if (done) run(); });
    $("tpl").onchange = function () { setTpl(); if (done) run(); };
    $("photoFile").onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { photo = r.result; $("photoOff").style.display = ""; if (done) run(); }; r.readAsDataURL(f); };
    $("photoOff").onclick = function () { photo = ""; $("photoFile").value = ""; this.style.display = "none"; if (done) run(); };
    $("sampleBtn").onclick = function () {
      $("people").value = /mochu/.test(tpl().id) ? "氏名\n例田 さくら\n試田 健一\n見本 花子" : SAMPLE; if (!$("name").value) { $("zip").value = "100-0001"; $("addr1").value = "東京都千代田区千代田1-2-3"; $("name").value = "見本 太郎"; $("names").value = "花子"; }
      run(); $("result").scrollIntoView({ behavior: "smooth" });
    };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["title", "body", "date", "people"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
