(function () {
  "use strict";
  var C = window.GC, S = window.Shiken, $ = C.$, LIMIT = window.GC_LIMIT || 0;
  var ids = ["title", "first", "size", "order", "showRoom", "showTitle", "cut", "kTag", "kAll", "kDoor", "kCheck", "label"], st = C.settings("shiken-fuda-v1", ids), done = false;
  var SAMPLE = "教室,始めの番号,終わりの番号,場所\n第1教室,1001,1030,本館 2階\n第2教室,1031,1058,本館 2階\n別室,1901,1903,本館 1階";
  function run() {
    var sk = S.parseSkip($("skip").value), R = S.parseRooms($("rooms").value, $("first").value, sk), msgs = R.err.slice(), title = $("title").value.trim(), lab = $("label").value.trim() || "受験番号";
    if (!R.rooms.length) { alert(R.err[0] || "教室と番号を入れてください（1行に1教室。例：第1教室,1001,1030）"); return; }
    if (sk.bad.length) msgs.push("欠番を読めませんでした：" + sk.bad.join("、"));
    var kinds = ["kTag", "kAll", "kDoor", "kCheck"].filter(function (k) { return $(k).checked; }); if (!kinds.length) { alert("作るものを1つ以上選んでください"); return; }
    var rooms = R.rooms;
    if (LIMIT) { msgs.push("お試し版のため、最初の1教室・" + LIMIT + " 番号分だけ作りました（全部で " + rooms.length + " 教室・" + R.total + " 番号）。"); var r0 = rooms[0], nn = r0.nos.slice(0, LIMIT); rooms = [{ name: r0.name, note: r0.note, nos: nn, from: nn[0], to: nn[nn.length - 1] }]; }
    var pages = [], cnt = [], n0, g = S.grid($("size").value), esc = C.esc;
    function end(name) { if (pages.length > n0) cnt.push(name + " " + (pages.length - n0) + "ページ"); }
    n0 = pages.length;
    if ($("kAll").checked) {
      S.chunk(rooms, 14).forEach(function (rs, pi, a) {
        pages.push('<div class="sh"><div class="t1" style="font-size:' + C.fit(title || "教室のご案内", 180, 11, 11) + 'mm">' + esc(title || "教室のご案内") + '</div><div class="t2">' + esc(lab) + "で教室をお確かめください" + (a.length > 1 ? "（" + (pi + 1) + "／" + a.length + "）" : "") + '</div><table class="al"><tr><th>' + esc(lab) + "</th><th>教室</th><th>場所</th></tr>" + rs.map(function (r) {
          var s = r.from === r.to ? r.from : r.from + " 〜 " + r.to; return '<tr><td style="font-size:' + C.fit(s, 70, 7.4, 7.4) + 'mm">' + esc(s) + '</td><td style="font-size:' + C.fit(r.name, 52, 7, 7) + 'mm">' + esc(r.name) + '</td><td style="font-size:' + C.fit(r.note, 40, 5.4, 5.4) + 'mm">' + esc(r.note) + "</td></tr>"; }).join("") + "</table></div>");
      }); end("教室割の掲示");
    }
    n0 = pages.length;
    if ($("kDoor").checked) {
      rooms.forEach(function (r) {
        pages.push('<div class="sh dr"><div class="t2">' + esc(title) + '</div><div class="rm" style="font-size:' + C.fit(r.name, 168, 46, 46) + 'mm">' + esc(r.name) + '</div><div class="lb2">' + esc(lab) + '</div><div class="rg" style="font-size:' + Math.min(C.fit(r.from, 155, 36, 36), C.fit(r.to, 155, 36, 36)) + 'mm">' + esc(r.from) + (r.from === r.to ? "" : '<div class="ar">〜</div>' + esc(r.to)) + '</div><div class="t2">' + (r.nos.length) + "人" + (r.note ? "　" + esc(r.note) : "") + "</div></div>");
      }); end("教室の入口の掲示");
    }
    n0 = pages.length;
    if ($("kTag").checked) {
      S.tags(rooms, g, $("order").value).forEach(function (pg) {
        pages.push(pg.map(function (t, k) {
          if (!t) return "";
          var pad = Math.min(5, g.h * .08), sub = [$("showTitle").checked ? title : "", $("showRoom").checked ? t.room : ""].filter(Boolean).join("　"), sh = sub ? Math.min(6, g.h * .12) : 0, f = C.fit(t.no, (g.w - pad * 2) * 0.86, g.h - pad * 2 - sh - (sub ? 2 : 0) - Math.min(4.5, g.h * .1) - 2, g.h * .6);
          return '<div class="tg' + ($("cut").checked ? " cut" : "") + '" style="left:' + (k % g.cols) * g.w + "mm;top:" + Math.floor(k / g.cols) * g.h + "mm;width:" + g.w + "mm;height:" + g.h + "mm;padding:" + pad + 'mm">' + (sub ? '<div style="font-size:' + C.fit(sub, g.w - pad * 2 - 1, sh / 1.2, 5) + 'mm">' + esc(sub) + "</div>" : "") + '<div style="font-size:' + Math.min(3.6, g.h * .08) + 'mm;color:#555">' + esc(lab) + '</div><div class="no" style="font-size:' + f + 'mm">' + esc(t.no) + "</div></div>";
        }).join(""));
      }); end("番号札");
    }
    n0 = pages.length;
    if ($("kCheck").checked) {
      rooms.forEach(function (r) {
        S.chunk(r.nos, 100).forEach(function (ns, pi, a) {
          var sub = title + "　" + lab + " " + r.from + (r.from === r.to ? "" : "〜" + r.to) + "　予定 " + r.nos.length + "人　／　出席　　　人　欠席　　　人　／　担当　　　　　　";
          pages.push('<div class="sh ck"><div class="t3" style="font-size:' + C.fit(r.name + "　受付・出欠の確認表（1／9）", 170, 6, 6) + 'mm"><b>' + esc(r.name) + "</b>　受付・出欠の確認表" + (a.length > 1 ? "（" + (pi + 1) + "／" + a.length + "）" : "") + '</div><div class="t4" style="font-size:' + C.fit(sub, 172, 3.6, 3.6) + 'mm">' + esc(sub) + '</div><div class="cg">' + ns.map(function (n) { return '<div class="cc"><i></i><span style="font-size:' + C.fit(n, 26, 4.6, 4.6) + 'mm">' + esc(n) + "</span></div>"; }).join("") + "</div></div>");
        });
      }); end("受付の確認表");
    }
    if (pages.length > 400) msgs.push("ページが多いため（" + pages.length + "ページ）、教室を分けて作ると印刷しやすくなります。");
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = rooms.length + " 教室・" + rooms.reduce(function (s, r) { return s + r.nos.length; }, 0) + " 番号／" + cnt.join("、");
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); C.readFile("file", "rooms", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("rooms").value = SAMPLE; $("skip").value = "1007、1040-1041"; if (!$("title").value) $("title").value = "見本塾 冬の公開模試"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["rooms", "skip"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
