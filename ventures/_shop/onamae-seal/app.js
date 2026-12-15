(function () {
  "use strict";
  var C = window.GC, S = window.Onamae, $ = C.$, LIMIT = window.GC_LIMIT || 0;
  var SAMPLE = "名前,ひらがな,組\n山田 さくら,やまだ さくら,1ねん2くみ";
  var ids = ["style", "mark", "color", "font", "showCls", "cut", "given"].concat(S.SIZES.map(function (z) { return "n_" + z.id; }));
  var st = C.settings("onamae-seal-v1", ids), done = false;
  // マークは自作の簡単な図形
  var SVG = {
    "星": '<path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7 5.700 21.300l1.500-7.100L1.800 9.400 9 8.600z"/>',
    "ハート": '<path d="M12 21C4 15 2 11 2 7.500A5 5 0 0 1 12 6a5 5 0 0 1 10 1.500C22 11 20 15 12 21z"/>',
    "花": '<circle cx="12" cy="5.500" r="4"/><circle cx="18.200" cy="10" r="4"/><circle cx="15.800" cy="17.300" r="4"/><circle cx="8.200" cy="17.300" r="4"/><circle cx="5.800" cy="10" r="4"/><circle cx="12" cy="12" r="3.200" fill="#fff"/>',
    "さかな": '<path d="M2 12c4-7 12-7 15-1.500L22 6v12l-5-4.500C14 19 6 19 2 12z"/><circle cx="7.500" cy="10.500" r="1.300" fill="#fff"/>',
    "くるま": '<path d="M3 16v-4l3-1 2.500-5h8L19 11l3 1v4z"/><circle cx="7.500" cy="17" r="2.600" stroke="#fff"/><circle cx="17" cy="17" r="2.600" stroke="#fff"/>',
    "葉っぱ": '<path d="M4 20C3 9 9 3 21 3c0 12-6 18-15 16z"/><path d="M4 21L14 10" stroke="#fff" stroke-width="1.300"/>'
  };
  function mark(name, size, color) { return SVG[name] ? '<svg class="mk" viewBox="0 0 24 24" style="width:' + size + "mm;height:" + size + 'mm" fill="' + color + '">' + SVG[name] + "</svg>" : ""; }
  function counts() { var c = {}; S.SIZES.forEach(function (z) { var v = C.num($("n_" + z.id).value); c[z.id] = v && v > 0 ? Math.floor(v) : 0; }); return c; }
  function run() {
    var kids = S.parseKids($("kids").value), msgs = [];
    if (!kids.length) { alert("名前を入れてください（1行に1人。例：山田 さくら,やまだ さくら,1ねん2くみ）"); return; }
    if (LIMIT && kids.length > 1) { msgs.push("お試し版のため、最初の1人分だけ作りました。"); kids = kids.slice(0, 1); }
    var c = counts(), list = S.items(kids, c, LIMIT);
    if (!list.length) { alert("枚数を1つ以上入れてください"); return; }
    if (LIMIT) msgs.push("お試し版のため、大きさごとに " + LIMIT + " 枚までです。製品版では下の表の枚数のとおりに作ります。");
    var color = $("color").value, mk = $("mark").value, small = {};
    var pages = S.layout(list);
    var html = pages.map(function (pg) {
      return pg.map(function (it) {
        it.mark = mk !== "なし";
        var t = S.text(it, $("style").value, $("given").checked), cls = it.z.cls && $("showCls").checked ? it.kid.cls : "", z = S.sizes(it, t, cls);
        if (z.main < 1.8) small[it.z.name] = 1;
        return '<div class="lb' + ($("cut").checked ? " cut" : "") + '" style="left:' + it.x + "mm;top:" + it.y + "mm;width:" + it.w + "mm;height:" + it.h + "mm;padding:0 " + z.pad + "mm;gap:" + z.pad + 'mm">' +
          (z.mark ? mark(mk, z.mark, color) : "") + '<div class="tx">' + (cls ? '<div class="sb" style="font-size:' + z.cls + 'mm">' + C.esc(cls) + "</div>" : "") +
          (t.sub ? '<div class="sb" style="font-size:' + z.sub + 'mm">' + C.esc(t.sub) + "</div>" : "") +
          '<div class="mn" style="font-size:' + z.main + 'mm">' + C.esc(t.main) + "</div></div></div>";
      }).join("");
    });
    if (Object.keys(small).length) msgs.push("文字がとても小さくなる大きさがあります（" + Object.keys(small).join("・") + "）。「小・細長・極小は下の名前だけにする」を選ぶと、文字を大きくできます（姓と名の間に空白を入れてください）。");
    st.save(); done = true;
    $("sheets").className = $("font").value;
    C.showSheets(html); C.showMsgs(msgs);
    $("count").textContent = list.length + " 枚・A4 " + pages.length + " ページ";
    var r = S.SIZES.map(function (z) { return z.name + " " + S.room(pages, z) + "枚"; });
    $("room").textContent = LIMIT ? "" : "最後のページの空きに入る枚数のめやす（どれか1つの大きさだけを足す場合）：" + r.join("、");
  }
  document.addEventListener("DOMContentLoaded", function () {
    $("sizeRows").innerHTML = S.SIZES.map(function (z) { return "<tr><th>" + z.name + '</th><td class="sz">' + z.w + "×" + z.h + 'mm</td><td><input id="n_' + z.id + '" type="number" min="0" max="500" value="' + z.n + '" style="width:4.5em" aria-label="' + z.name + 'の枚数"> 枚</td><td>' + z.use + "</td></tr>"; }).join("");
    st.load();
    C.readFile("file", "kids");
    $("sampleBtn").onclick = function () { $("kids").value = SAMPLE; if ($("mark").value === "なし") $("mark").value = "花"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run;
    $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
