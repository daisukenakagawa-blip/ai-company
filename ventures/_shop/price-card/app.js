(function () {
  "use strict";
  var C = window.GC, P = window.PriceCard, $ = C.$, LIMIT = window.GC_LIMIT || 0;
  var ids = ["size", "base", "rate", "round", "color", "showEx", "font", "shop", "cut", "skip"], st = C.settings("price-card-v1", ids), done = false;
  var SAMPLE = "商品名,税抜価格,税率,単位,説明,通常価格,区分\n手づくり いちごジャム,580,8%,1びん 200g,地元のいちごだけを使いました,,おすすめ\n有機にんじん,185,8%,1袋,千葉県産,,\n木のスプーン,1200,10%,1本,口あたりのやさしい桜の木,,新入荷\nコットンのエコバッグ（持ち手が長いタイプ）,1500,10%,1枚,,1980,値下げ\nドリップコーヒー 詰め合わせ,980,8%,10袋,,,\n消しゴム,100,10%,1個,,,";
  function card(it, z, x, y, o) {
    var w = z.w, h = z.h, p = Math.min(5, h * 0.07), iw = w - p * 2, nm = it.name, two = C.em(nm) > 11 && h >= 28;
    var tag = it.tag && h >= 28 ? it.tag : "", sale = it.old != null, col = sale ? "#b91c1c" : o.color;
    var fn = two ? Math.min(h * 0.105, iw * 2 * 0.9 / C.em(nm)) : C.fit(nm, iw, h * 0.15, iw * 0.12);
    var num = P.yen(it.inc), fp = C.fit(num + "円00", iw * 0.98, h * 0.33), fs = Math.min(h * 0.075, fp * 0.34, 8);
    var sub = []; if (it.unit) sub.push(it.unit); var ex = o.showEx && it.ex != null ? "税抜 " + P.yen(it.ex) + "円" : "";
    var left = [sub.join(" "), ex].filter(Boolean).join("　"), nh = it.note && h >= 40;
    return '<div class="pc' + (o.cut ? " cut" : "") + '" style="left:' + x + "mm;top:" + y + "mm;width:" + w + "mm;height:" + h + "mm;padding:" + p + "mm;border-top:" + (h * 0.035) + "mm solid " + col + '">' +
      (tag ? '<div class="tg" style="font-size:' + C.fit(tag, iw * 0.4, h * 0.075, 6) + "mm;background:" + col + '">' + C.esc(tag) + "</div>" : "") +
      '<div class="nm' + (two ? " two" : "") + '" style="font-size:' + fn + "mm;" + (tag ? "" : "") + '">' + C.esc(nm) + "</div>" +
      (nh ? '<div class="nt" style="font-size:' + C.fit(it.note, iw, h * 0.07, 6) + 'mm">' + C.esc(it.note) + "</div>" : "") +
      '<div class="pr"><div class="l" style="font-size:' + C.fit(left || "あ", iw, fs) + 'mm">' + C.esc(left) + "</div>" +
      (sale ? '<div class="od" style="font-size:' + fs * 1.1 + 'mm">通常 <s>' + P.yen(it.old) + "円</s>（税込）</div>" : "") +
      '<div class="v" style="font-size:' + fp + "mm;color:" + col + '">' + num + '<small>円<i>（税込）</i></small></div></div>' + (o.shop && h >= 40 ? '<div class="sp" style="font-size:' + C.fit(o.shop, iw * 0.5, h * 0.05, 4) + 'mm">' + C.esc(o.shop) + "</div>" : "") + "</div>";
  }
  function run() {
    var r = P.parse($("items").value, { rate: +$("rate").value, base: $("base").value, round: $("round").value }), its = r.items, msgs = r.msgs.slice();
    if (!its.length) { C.showMsgs(msgs); if (msgs.length) $("result").style.display = ""; alert("商品の一覧を貼り付けてください（商品名と価格の列が必要です）"); return; }
    if (LIMIT && its.length > LIMIT) { msgs.push("お試し版のため、先頭 " + LIMIT + " 枚だけ作りました（全部で " + its.length + " 枚）。"); its = its.slice(0, LIMIT); }
    var z = P.SIZE[$("size").value], per = z.c * z.r, mx = (210 - z.w * z.c) / 2, my = (297 - z.h * z.r) / 2, pages = [];
    var skip = Math.max(0, Math.min(per - 1, Math.floor(C.num($("skip").value) || 0)));
    var o = { color: $("color").value, showEx: $("showEx").checked, cut: $("cut").checked, shop: C.clean($("shop").value) };
    its.forEach(function (it, i) { var k = i + skip, pg = Math.floor(k / per), j = k % per; pages[pg] = (pages[pg] || "") + card(it, z, mx + (j % z.c) * z.w, my + Math.floor(j / z.c) * z.h, o); });
    if (its.some(function (x) { return x.old != null; })) msgs.push("「通常価格」を並べて印刷する札があります。通常価格は税込として印刷します。実際にその値段で売っていた価格を書いてください（実績の無い価格との比較は、景品表示法の不当な二重価格表示になるおそれがあります）。");
    st.save(); done = true; $("sheets").className = $("font").value; C.showSheets(pages); C.showMsgs(msgs);
    // 札の中身が高さに収まらないときは、商品名を少し縮め、それでも入らなければ説明を外す
    var dropped = [];
    Array.prototype.forEach.call(document.querySelectorAll("#sheets .pc"), function (e, i) {
      var nm = e.querySelector(".nm"), nt = e.querySelector(".nt"), f0 = parseFloat(nm.style.fontSize), k = 0;
      var over = function () { return e.scrollHeight > e.clientHeight + 1 || (nm.classList.contains("two") && nm.scrollHeight > nm.clientHeight + 1); };
      while (over() && k++ < 5) nm.style.fontSize = parseFloat(nm.style.fontSize) * 0.94 + "mm";
      if (over() && nt) { nt.remove(); nm.style.fontSize = f0 + "mm"; dropped.push(its[i].name); k = 0; }
      while (over() && k++ < 14) nm.style.fontSize = parseFloat(nm.style.fontSize) * 0.94 + "mm";
    });
    if (dropped.length) C.showMsgs(msgs.concat(["札に入りきらないため、説明を外した商品があります：" + dropped.filter(function (x, i, a) { return a.indexOf(x) === i; }).join("、")]));
    $("count").textContent = "札 " + its.length + " 枚・A4 " + pages.length + " ページ";
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); C.readFile("file", "items");
    $("sampleBtn").onclick = function () { $("items").value = SAMPLE; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
