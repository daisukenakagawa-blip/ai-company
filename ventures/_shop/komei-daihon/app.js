(function () {
  "use strict";
  var C = window.GC, S = window.Komei, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["title", "kanaMode", "sec", "rows", "sortNo", "kScript", "kCheck", "reader", "big"], st = C.settings("komei-daihon-v1", ids), done = false;
  var SAMPLE = "組,番号,氏名,ふりがな,メモ\n3年1組,1,青木 陽向,あおき ひなた,\n3年1組,2,石川 結翔,いしかわ ゆいと,\n3年1組,3,上野 心春,うえの こはる,\n3年1組,4,大塚 湊,おおつか みなと,\n3年1組,5,加藤 凛,かとう りん,欠席の予定\n3年1組,6,菊地 一颯,きくち いぶき,\n3年1組,7,小林 紬,こばやし つむぎ,\n3年1組,8,佐々木 碧,ささき あお,\n3年1組,9,高橋 律,たかはし りつ,\n3年1組,10,東海林 杏,しょうじ あん,読み注意\n3年1組,11,中村 莉子,なかむら りこ,\n3年1組,12,長谷川 蒼空,はせがわ そら,\n3年2組,1,飯田 颯真,いいだ そうま,\n3年2組,2,宇田川 楓,うだがわ かえで,\n3年2組,3,小野寺 朔,おのでら さく,\n3年2組,4,金子 心結,かねこ みゆ,\n3年2組,5,桑原 大和,くわばら やまと,\n3年2組,6,鈴木 澪,すずき みお,\n3年2組,7,田中 晴,たなか はる,\n3年2組,8,渡辺 柚葉,わたなべ ゆずは,";
  var M = 14, W = 210 - M * 2;
  function script(g, rowsPer, title, mode, sec, reader, big) {
    var pages = [], chunks = S.chunk(g.list, rowsPer), n = g.list.length, head = (title ? title + "　" : "") + (g.kumi || ""), hh = reader ? 26 : 20, rh = (296.4 - 24 - hh) / rowsPer;
    chunks.forEach(function (rs, pi) {
      var h = '<div class="sc"><div class="hd" style="height:' + hh + 'mm"><div class="ht" style="font-size:' + C.fit(head || "呼名", W * 0.72, 8, 8) + 'mm">' + esc(head || "呼名") + '</div><div class="hi">全 ' + n + " 名　目安 " + S.mmss(n * sec) + (chunks.length > 1 ? "　" + (pi + 1) + "／" + chunks.length + "枚" : "") + "</div>" + (reader ? '<div class="hr">読む人：＿＿＿＿＿＿＿＿　　確かめた人：＿＿＿＿＿＿＿＿</div>' : "") + "</div>";
      rs.forEach(function (p, i) {
        var kana = S.kanaFor(p.kana, mode) || "（ふりがな なし）", kw = W - 16 - 30, ks = C.fit(kana, kw / 1.06, rh * (big ? 0.5 : 0.42), big ? 16 : 13), ns = C.fit(p.name, kw, rh * 0.26, 7);
        h += '<div class="rw" style="height:' + rh + 'mm"><div class="no" style="font-size:' + Math.min(rh * 0.3, 7) + 'mm">' + esc(p.noText) + '</div><div class="nm"><div class="kn' + (p.kana ? "" : " miss") + '" style="font-size:' + ks + 'mm">' + esc(kana) + '</div><div class="kj" style="font-size:' + ns + 'mm">' + esc(p.name) + '</div></div><div class="ck"><span class="bx" style="width:' + Math.min(rh * 0.36, 6) + "mm;height:" + Math.min(rh * 0.36, 6) + 'mm"></span>' + (p.memo ? '<div class="mm" style="font-size:' + C.fit(p.memo, 28, 3.2, 3.2) + 'mm">' + esc(p.memo) + "</div>" : "") + "</div></div>";
      });
      pages.push(h + "</div>");
    });
    return pages;
  }
  function confirm(g, title, mode) {
    var pages = [], chunks = S.chunk(g.list, 22), head = "名前の読み方の確認" + (title || g.kumi ? "（" + (title ? title + " " : "") + (g.kumi || "") + "）" : "");
    chunks.forEach(function (rs, pi) {
      pages.push('<div class="cf"><div class="ch" style="font-size:' + C.fit(head, 182, 5.6, 5.6) + 'mm">' + esc(head) + (chunks.length > 1 ? "　" + (pi + 1) + "／" + chunks.length : "") + '</div><p class="cn">式では、下のふりがなのとおりに名前を読み上げます。違っていたら「直す」の欄に正しい読み方を書き、合っていれば「このとおり」に印をつけてください。</p><table><tr><th>番号</th><th>氏名</th><th>ふりがな（読み上げる読み方）</th><th>このとおり</th><th>直す（正しい読み方）</th></tr>' +
        rs.map(function (p) { var k = S.kanaFor(p.kana, mode); return "<tr><td>" + esc(p.noText) + '</td><td style="font-size:' + C.fit(p.name, 34, 4.2, 4.2) + 'mm">' + esc(p.name) + '</td><td style="font-size:' + C.fit(k, 52, 4.6, 4.6) + 'mm">' + esc(k) + "</td><td>□</td><td></td></tr>"; }).join("") + "</table></div>");
    });
    return pages;
  }
  function run() {
    var R = S.parse($("list").value), all = R.list.length, list = R.list, msgs = R.bad.slice(), mode = $("kanaMode").value, sec = Math.max(1, Math.min(60, C.num($("sec").value) || 6)), rowsPer = +$("rows").value || 12, title = $("title").value.trim();
    if (!all) { alert("名簿を入れてください（1行に1人。組,番号,氏名,ふりがな の順）"); return; }
    if (all > 2000) { alert("名簿が " + all + " 人です。2,000 人までにしてください"); return; }
    if (LIMIT && all > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 人分だけ作りました（全部で " + all + " 人）。"); list = list.slice(0, LIMIT); }
    var gs = S.groups(list, $("sortNo").checked), pages = [], cnt = [], n0;
    msgs = msgs.concat(S.check(list, mode));
    gs.forEach(function (g) { var gp = S.gaps(g); if (gp.length && !(LIMIT && all > LIMIT)) msgs.push((g.kumi || "名簿") + "：" + gp.slice(0, 10).join("・") + (gp.length > 10 ? " ほか" : "") + " 番がありません（転出・欠番なら、そのままで大丈夫です）"); });
    n0 = pages.length; if ($("kScript").checked) gs.forEach(function (g) { pages = pages.concat(script(g, rowsPer, title, mode, sec, $("reader").checked, $("big").checked)); }); if (pages.length > n0) cnt.push("台本 " + (pages.length - n0) + "枚");
    n0 = pages.length; if ($("kCheck").checked) gs.forEach(function (g) { pages = pages.concat(confirm(g, title, mode)); }); if (pages.length > n0) cnt.push("確認表 " + (pages.length - n0) + "枚");
    if (!pages.length) { alert("作るものを1つ以上選んでください"); return; }
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = list.length + " 人・" + gs.length + " 組／" + cnt.join("、") + "／呼名の目安 合計 " + S.mmss(list.length * sec) + "（" + gs.map(function (g) { return (g.kumi || "名簿") + " " + S.mmss(g.list.length * sec); }).join("・") + "）";
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); C.readFile("file", "list", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("list").value = SAMPLE; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["list"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
