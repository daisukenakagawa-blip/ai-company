(function () {
  "use strict";
  var C = window.GC, T = window.Ticket, $ = C.$, LIMIT = window.GC_LIMIT || 0;
  var ids = ["event", "foot", "stubText", "start", "digits", "per", "stub", "order", "color", "cut"], st = C.settings("renban-ticket-v1", ids), done = false;
  var M = 8, W = 210 - M * 2, H = 296.4 - M * 2;
  function ticket(k, i, o, x, y, w, h) {
    var no = T.label(k, i, o), sw = o.stub ? Math.max(24, w * 0.27) : 0, mw = w - sw, p = Math.min(3, h * 0.07), iw = mw - p * 2;
    var fk = C.fit(k.name, iw * 0.94, h * 0.27, 15), fe = C.fit(o.event, iw * (k.price ? 0.62 : 0.94), h * 0.115, 4.4), fn = C.fit(no, iw * 0.6, h * 0.2, 9);
    var ff = o.foot ? C.fit(o.foot, iw * 0.96, h * 0.095, 3.4) : 0, fp = k.price ? C.fit(k.price, iw * 0.34, h * 0.15, 6.5) : 0;
    if (o.foot && ff < 1.7) o.small = true;
    return '<div class="tk' + (o.cut ? " cut" : "") + '" style="left:' + x + "mm;top:" + y + "mm;width:" + w + "mm;height:" + h + 'mm">' +
      (sw ? '<div class="stb" style="width:' + sw + "mm;padding:" + p + 'mm"><div class="sk" style="font-size:' + C.fit(k.name, sw - p * 2, h * 0.13, 4) + 'mm">' + C.esc(k.name) + '</div><div class="no" style="font-size:' + C.fit(no, sw - p * 2, h * 0.17, 6) + 'mm">' + C.esc(no) + "</div>" +
        (o.stubText ? '<div class="wr" style="font-size:' + C.fit(o.stubText, (sw - p * 2), h * 0.1, 2.8) + 'mm">' + C.esc(o.stubText) + "</div>" : "") + "</div>" : "") +
      '<div class="bd" style="padding:' + p + "mm;border-left:" + (sw ? 0 : 1.6) + "mm solid " + o.color + '"><div class="hd"><span style="font-size:' + fe + 'mm">' + C.esc(o.event) + "</span>" + (k.price ? '<b style="font-size:' + fp + "mm;color:" + o.color + '">' + C.esc(k.price) + "</b>" : "") + "</div>" +
      '<div class="kn" style="font-size:' + fk + 'mm">' + C.esc(k.name) + '</div><div class="no" style="font-size:' + fn + "mm;color:" + o.color + '"><small>No.</small> ' + C.esc(no) + "</div>" + (o.foot ? '<div class="ft" style="font-size:' + ff + 'mm">' + C.esc(o.foot) + "</div>" : "") + "</div></div>";
  }
  function run() {
    var r = T.parseKinds($("kinds").value), ks = r.kinds, msgs = [];
    r.bad.forEach(function (b) { msgs.push("読めない行を飛ばしました：「" + b + "」（券の名前,枚数 の順で書いてください）"); });
    if (!ks.length) { alert("券の種類と枚数を入れてください（例：抽選券,200）"); return; }
    ks.forEach(function (k) { if (k.count === 5000) msgs.push(k.name + "：1種類は 5,000 枚までです"); });
    var start = C.num($("start").value); start = start == null || start < 0 ? 1 : Math.floor(start);
    var need = T.digits(ks, start), d = C.num($("digits").value); d = d && d >= 1 ? Math.min(8, Math.floor(d)) : need;
    var o = { start: start, digits: d, event: C.clean($("event").value), foot: C.clean($("foot").value), stubText: C.clean($("stubText").value), stub: $("stub").checked, color: $("color").value, cut: $("cut").checked };
    var ng = ks.map(function (k) { return k.prefix; }).filter(function (p, i, a) { return a.indexOf(p) !== i; });
    if (ng.length) msgs.push("番号の頭が同じ券があります（" + (ng[0] || "頭なし") + "）。番号が重なるので、4列目で別の文字にしてください。");
    var full = ks.reduce(function (a, k) { return a + k.count; }, 0);
    var g = T.GRID[$("per").value], per = g.c * g.r, w = W / g.c, h = H / g.r, html = [], made = 0;
    ks.forEach(function (k) {
      var n = LIMIT ? Math.min(k.count, LIMIT) : k.count; made += n;
      T.pages(n, per, $("order").value).forEach(function (pg) {
        html.push(pg.map(function (i, j) { return i < 0 ? "" : ticket(k, i, o, M + (j % g.c) * w, M + Math.floor(j / g.c) * h, w, h); }).join(""));
      });
    });
    if (LIMIT && made < full) msgs.push("お試し版のため、1種類 " + LIMIT + " 枚までです（入力は合計 " + full + " 枚）。");
    if (o.small) msgs.push("下の注意書きの文字がとても小さくなっています。短くするか、1枚の大きさを大きくしてください。");
    var a = T.assign($("who").value, ks, o); msgs = msgs.concat(a.msgs);
    var rows = a.rows.concat(a.left);
    if (LIMIT && rows.length > 3) { rows = rows.slice(0, 3); msgs.push("お試し版のため、番号の管理表は3行までです。"); }
    var ticketPages = html.length;
    for (var q = 0; q < rows.length; q += 24) html.push('<div class="mg"><h3>番号の管理表' + (o.event ? "（" + C.esc(o.event) + "）" : "") + '</h3><table><thead><tr><th>担当</th><th>券</th><th>番号</th><th>枚数</th><th>売れた・配った枚数</th><th>残り</th><th>金額</th><th>確認</th></tr></thead><tbody>' +
      rows.slice(q, q + 24).map(function (x) { return "<tr><td>" + C.esc(x.who) + "</td><td>" + C.esc(x.kind) + (x.price ? " " + C.esc(x.price) : "") + "</td><td>" + C.esc(x.from) + " 〜 " + C.esc(x.to) + '</td><td class="r">' + x.n + "</td><td></td><td></td><td></td><td></td></tr>"; }).join("") + "</tbody></table></div>");
    st.save(); done = true; C.showSheets(html); C.showMsgs(msgs);
    $("count").textContent = "券 " + made + " 枚・A4 " + ticketPages + " ページ" + (html.length > ticketPages ? "＋番号の管理表 " + (html.length - ticketPages) + " ページ" : "");
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    $("sampleBtn").onclick = function () {
      $("event").value = "○○小学校 ふれあいまつり"; $("kinds").value = "焼きそば,40,300円\nかき氷,40,100円\n抽選券,40"; $("foot").value = "11月8日（日）10時〜14時　体育館前　当日限り有効・払い戻しはできません"; $("who").value = "山田,焼きそば,20\n佐藤,焼きそば,15\n鈴木,かき氷,30";
      run(); $("result").scrollIntoView({ behavior: "smooth" });
    };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ["start", "digits", "per", "stub", "order", "color", "cut"].forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
