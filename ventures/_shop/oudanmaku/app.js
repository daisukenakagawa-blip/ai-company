(function () {
  "use strict";
  var C = window.GC, S = window.Oudan, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["shape", "cols", "rows", "font", "style", "sub", "spread", "frame", "holes", "overview"], st = C.settings("oudanmaku-v1", ids), done = false;
  var TPL = [["", "（文例を選ぶ）"], ["yoko|6|1|祝　ご卒業", "卒業式・謝恩会（横断幕）"], ["yoko|6|1|歓迎　新入生のみなさん", "入学・新入生の歓迎"], ["yoko|5|1|新年会会場\n〇〇町内会", "新年会の会場（2行目を小さく）"], ["tate|1|5|祝　全国大会出場", "大会出場の垂れ幕（縦書き）"], ["yoko|8|2|がんばれ　〇〇チーム", "応援の横断幕（2段）"], ["hitomoji|0|0|祝卒業おめでとう", "1文字1枚（教室の黒板・壁に）"], ["yoko|4|1|受付", "受付・会場の案内"], ["tate|1|4|謹賀新年", "謹賀新年（縦書き）"]];
  function fam() { return $("font").value === "mincho" ? '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP",serif' : '"Hiragino Sans","Yu Gothic","YuGothic","Noto Sans CJK JP","Noto Sans JP",sans-serif'; }
  function sty() { return S.STYLES[$("style").value] || S.STYLES.k; }
  function gl(g, vert) {
    var s = sty(), r = function (n) { return Math.round(n * 100) / 100; };
    return '<span class="gl' + (vert ? " v" : "") + '" style="left:' + r(g.x) + "mm;top:" + r(g.y) + "mm;width:" + r(g.w) + "mm;height:" + r(g.f) + "mm;font-size:" + r(g.f) + "mm;color:" + s[0] + (s[2] ? ";-webkit-text-stroke:" + r(Math.max(0.8, Math.min(4, g.f * 0.024))) + "mm " + s[2] : "") + '">' + esc(g.c) + "</span>";
  }
  function wm(w, h) { if (!LIMIT) return ""; var o = ""; for (var y = 0; y < h; y += 90) for (var x = 0; x < w; x += 130) o += '<i class="wm" style="left:' + (x + (y / 90 % 2) * 60) + "mm;top:" + (y + 30) + 'mm">お試し版</i>'; return o; }
  // 幕の全体（W×H mm）
  function banner(L, W, H, vert) {
    var s = sty(), fr = $("frame").checked ? '<div class="fr" style="inset:' + L.mg * 0.45 + "mm;border-width:" + Math.max(1, Math.min(W, H) * 0.012) + "mm;border-color:" + (s[1] ? "#fff" : s[2] || s[0]) + '"></div>' : "";
    return '<div class="bn" style="width:' + W + "mm;height:" + H + "mm;background:" + (s[1] || "#fff") + ";font-family:" + fam() + '">' + fr + L.glyphs.map(function (g) { return gl(g, vert); }).join("") + "</div>";
  }
  var MARKS = '<i class="m" style="left:10mm;top:2mm"></i><i class="m" style="left:200mm;top:2mm"></i><i class="m" style="left:10mm;top:288mm"></i><i class="m" style="left:200mm;top:288mm"></i><i class="m h" style="left:2mm;top:9.7mm"></i><i class="m h" style="left:202mm;top:9.7mm"></i><i class="m h" style="left:2mm;top:286.7mm"></i><i class="m h" style="left:202mm;top:286.7mm"></i>';
  function run() {
    var P = S.parse($("text").value), shape = $("shape").value, msgs = [], pages = [], s = sty(), vert = shape === "tate";
    if (!P.lines.length) { alert("文字を入れてください（例：祝　ご卒業）"); return; }
    if (P.cut) msgs.push("5行目から後は入れていません（4行まで）。");
    var info;
    if (shape === "hitomoji") {
      var a = S.single(P.lines);
      if (a.length > 60) { alert("1文字1枚は 60 字（60 枚）までにしてください"); return; }
      info = a.length + " 枚（1文字1枚）";
      if ($("overview").checked) {
        pages.push(head(info, "左から順に並べて貼ります。空白の字は、何も書かない紙（字の間をあける）です。") + '<div class="ov" style="display:flex;flex-wrap:wrap;gap:2mm;justify-content:center">' + a.map(function (c) { return '<div style="width:19mm;height:27.7mm;border:.2mm solid #999;background:' + (s[1] || "#fff") + ';display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:' + fam() + '"><span style="font-size:15mm;line-height:1;color:' + s[0] + (s[2] ? ";-webkit-text-stroke:.7mm " + s[2] : "") + '">' + esc(c) + '</span></div>'; }).join("") + "</div>" + '<div class="ovh">' + tail() + "</div>" + '<div class="ovn">' + a.map(function (c, i) { return (i + 1) + "：" + (c ? esc(c) : "（空白）"); }).join("　") + "</div>" + wm(210, 297));
      }
      a.forEach(function (c, i) {
        var f = Math.min(S.TW * 0.9, S.TH * 0.9) * (C.em(c) < 1 ? 1.1 : 1), hole = $("holes").checked ? '<i class="hole" style="left:38mm;top:19mm"></i><i class="hole" style="left:167mm;top:19mm"></i>' : "";
        pages.push('<div class="tile"><div class="win" style="background:' + (s[1] || "#fff") + ";font-family:" + fam() + '"><div class="one" style="font-size:' + f + "mm;color:" + s[0] + (s[2] ? ";-webkit-text-stroke:" + Math.min(4, f * 0.024) + "mm " + s[2] : "") + '">' + esc(c) + "</div>" + ($("frame").checked ? '<div class="fr" style="inset:6mm;border-width:2.2mm;border-color:' + (s[1] ? "#fff" : s[2] || s[0]) + '"></div>' : "") + hole + "</div>" + MARKS + '<div class="tn">' + (i + 1) + " 枚目／全 " + a.length + " 枚　「" + (c ? esc(c) : "空白") + "」　線の印にそって白い余白を切り落とします</div>" + "</div>" + wm(210, 297));
      });
    } else {
      var cols = Math.max(1, Math.min(12, +$("cols").value || 1)), rows = Math.max(1, Math.min(4, +$("rows").value || 1)), W = cols * S.TW, H = rows * S.TH, L = S.layout(P.lines, W, H, vert, $("sub").checked, $("spread").checked);
      info = "約 " + (W / 10).toFixed(0) + " × " + (H / 10).toFixed(1) + " cm（A4 縦 " + cols * rows + " 枚" + (rows > 1 ? "、" + rows + " 段 × " + cols + " 枚" : "") + "）";
      var short = L.fs < 25 ? "字の大きさが約 " + (L.fs / 10).toFixed(1) + " cm です。遠くから読むには小さいかもしれません。紙の枚数を増やすか、文字を減らしてください。" : "";
      if (short) msgs.push(short);
      var whole = banner(L, W, H, vert);
      if ($("overview").checked) {
        var sc = Math.min(180 / W, 150 / H), grid = "";
        for (var x = 1; x < cols; x++) grid += '<i class="gx" style="left:' + x * S.TW * sc + 'mm;top:0;height:' + H * sc + 'mm"></i>';
        for (var y = 1; y < rows; y++) grid += '<i class="gy" style="top:' + y * S.TH * sc + 'mm;left:0;width:' + W * sc + 'mm"></i>';
        for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) grid += '<b class="gn" style="left:' + (x + 0.5) * S.TW * sc + "mm;top:" + (y + 0.5) * S.TH * sc + 'mm">' + (y * cols + x + 1) + "</b>";
        pages.push(head(info, "数字は印刷される順番です（" + (rows > 1 ? "上の段の左から右へ、次に下の段" : "左から右へ") + "）。") + '<div class="ovb" style="left:' + (210 - W * sc) / 2 + "mm;width:" + W * sc + "mm;height:" + H * sc + 'mm"><div style="transform:scale(' + sc + ');transform-origin:0 0;position:absolute;left:0;top:0">' + whole + "</div>" + grid + "</div>" + '<div class="ovh">' + tail() + "</div>" + wm(210, 297));
      }
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++)
        pages.push('<div class="tile"><div class="win"><div style="position:absolute;left:' + -c * S.TW + "mm;top:" + -r * S.TH + 'mm">' + whole + "</div></div>" + MARKS + '<div class="tn">' + (r * cols + c + 1) + " 枚目　" + (rows > 1 ? "上から " + (r + 1) + " 段目・" : "") + "左から " + (c + 1) + " 枚目（全 " + cols * rows + " 枚）　線の印にそって白い余白を切り落とします</div>" + "</div>" + wm(210, 297));
    }
    if (s[1]) msgs.push("地に色を付ける設定は、インクを多く使います。色を付けて印刷するときは、印刷の設定で「背景のグラフィック」をオンにしてください。");
    if (LIMIT) msgs.push("お試し版のため、どのページにも「お試し版」の文字が入ります。製品版では入りません。");
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs); $("count").textContent = info + "／印刷 " + pages.length + " ページ";
  }
  function head(info, note) {
    return '<div class="oh"><b>全体図</b>　仕上がり ' + info + '</div><div class="ohs">' + note + "</div>";
  }
  function tail() { return '<ol class="how"><li>各ページの四すみにある線の印にそって、まわりの白い余白を切り落とします（はさみ・カッター）。</li><li>番号の順に並べ、すき間なく突き合わせて、裏からセロハンテープで留めます。</li><li>大きいものは、裏に新聞紙や模造紙を貼って補強すると、たるみにくくなります。</li></ol>'; }
  function setShape() {
    var h = $("shape").value === "hitomoji"; $("sizeRow").style.display = h ? "none" : ""; $("holeLab").style.display = h ? "" : "none"; $("subLab").style.display = h ? "none" : ""; $("spreadLab").style.display = h ? "none" : "";
  }
  function useTpl() {
    var v = $("tpl").value; if (!v) return; var p = v.split("|"); $("shape").value = p[0]; if (+p[1]) { $("cols").value = p[1]; $("rows").value = p[2]; } $("text").value = p.slice(3).join("|"); setShape(); run();
  }
  document.addEventListener("DOMContentLoaded", function () {
    var o = ""; for (var i = 1; i <= 12; i++) o += '<option value="' + i + '">' + i + " 枚</option>"; $("cols").innerHTML = o; o = ""; for (i = 1; i <= 4; i++) o += '<option value="' + i + '">' + i + " 段</option>"; $("rows").innerHTML = o; $("cols").value = "6"; $("rows").value = "1";
    $("tpl").innerHTML = TPL.map(function (t) { return '<option value="' + esc(t[0]) + '">' + esc(t[1]) + "</option>"; }).join("");
    st.load(); setShape();
    $("sampleBtn").onclick = function () { $("tpl").value = TPL[1][0]; useTpl(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("tpl").onchange = useTpl; $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    $("shape").addEventListener("change", function () { var v = $("shape").value; if (v === "tate" && +$("cols").value > 2) { $("cols").value = "1"; $("rows").value = "4"; } if (v === "yoko" && +$("rows").value > 2 && +$("cols").value < 3) { $("cols").value = "6"; $("rows").value = "1"; } setShape(); });
    ids.concat(["text"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
    $("howBox").innerHTML = tail();
  });
})();
