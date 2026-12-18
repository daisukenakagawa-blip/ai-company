(function () {
  "use strict";
  var C = window.GC, S = window.Uketsuke, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["n", "mode", "title", "fee", "spare", "sep", "dname", "kSign", "kSheet", "kSum", "kAll"], st = C.settings("uketsuke-meibo-v1", ids), done = false;
  var SAMPLE = "氏名,ふりがな,区分,会費\n" + [["青木 健一", "あおき けんいち"], ["井上 美咲", "いのうえ みさき"], ["上田 翔", "うえだ しょう"], ["遠藤 直子", "えんどう なおこ"], ["岡田 誠", "おかだ まこと", "来賓", "0"], ["加藤 由美", "かとう ゆみ"], ["木村 拓也", "きむら たくや"], ["工藤 さくら", "くどう さくら"], ["小林 大輔", "こばやし だいすけ"], ["斉藤 恵", "さいとう めぐみ"], ["佐々木 亮", "ささき りょう"], ["清水 千尋", "しみず ちひろ"], ["鈴木 一郎", "すずき いちろう", "来賓", "0"], ["高橋 優子", "たかはし ゆうこ"], ["田中 浩二", "たなか こうじ"], ["中村 結衣", "なかむら ゆい"], ["西田 隆", "にしだ たかし"], ["野口 彩", "のぐち あや"], ["橋本 修", "はしもと おさむ"], ["藤井 香織", "ふじい かおり"], ["前田 健", "まえだ けん"], ["松本 舞", "まつもと まい"], ["森 勇気", "もり ゆうき"], ["山口 恵子", "やまぐち けいこ"], ["山本 剛", "やまもと つよし"], ["吉田 まり", "よしだ まり"], ["渡辺 聡", "わたなべ さとし"]].map(function (r) { return r.join(","); }).join("\n");
  function deskName(i) { return $("dname").value === "num" ? String(i + 1) : "ABCDEFGHIJ".charAt(i); }
  // 表の上の会の名前：見出しの残りの幅に収まる大きさに
  function tl(s) { return s ? '<span class="tl" style="font-size:' + C.fit(s, 70, 4.4, 4.4) + 'mm">' + esc(s) + "</span>" : ""; }
  function yen(v) { return v == null ? "" : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "円"; }
  function run() {
    var P = S.parse($("list").value), msgs = P.bad.slice(), ppl = P.people, pages = [], cnt = [], title = $("title").value.trim(), dfee = C.num($("fee").value);
    if (!ppl.length) { alert("名簿を入れてください（1行に1人。氏名,ふりがな の順）"); return; }
    if (ppl.length > 3000) { alert("3,000 人までにしてください"); return; }
    if (LIMIT && ppl.length > LIMIT) { msgs.push("お試し版のため、名簿の最初の " + LIMIT + " 人だけで作りました（全部で " + ppl.length + " 人）。"); ppl = ppl.slice(0, LIMIT); }
    ppl.forEach(function (p) { p.f = p.fee != null ? p.fee : dfee; });
    var sep = $("sep").value.trim(), special = sep ? ppl.filter(function (p) { return p.kind === sep; }) : [], rest = sep ? ppl.filter(function (p) { return p.kind !== sep; }) : ppl;
    var n = Math.max(1, Math.min(6, +$("n").value || 1)), D = S.desks(rest, Math.min(n, Math.max(1, rest.length)), $("mode").value), desks = rest.length ? D.desks : [];
    if (special.length) desks.push({ label: sep + "の方", people: S.sort(special), sp: true });
    desks.forEach(function (d, i) { d.name = deskName(i); d.sum = d.people.reduce(function (t, p) { return t + (p.f || 0); }, 0); });
    if (D.noKana && D.unit !== "order") msgs.push("ふりがなの無い人が " + D.noKana + " 人います。五十音で分けられないため、最後の窓口（" + desks[desks.length - (special.length ? 2 : 1)].name + "）の表の後ろに入れました。");
    if (D.unit === "order") msgs.push("ふりがなの列が無いため、五十音では分けられません。名簿の順に人数で分けました。漢字の氏名から読みを自動で付けることはしません。");
    var hasKind = ppl.some(function (p) { return p.kind; }), hasFee = ppl.some(function (p) { return p.f != null; });
    // 窓口の案内札
    if ($("kSign").checked) {
      desks.forEach(function (d) {
        var L = d.label + (d.sp || D.unit === "order" ? "" : "の方");
        pages.push('<div class="sg">' + (title ? '<div class="st" style="font-size:' + C.fit(title, 170, 10, 10) + 'mm">' + esc(title) + "</div>" : "") + '<div class="sn">受付 ' + esc(d.name) + '</div><div class="sl" style="font-size:' + C.fit(L, 180, 48, 48) + 'mm">' + esc(L) + '</div><div class="ss">' + (d.sp ? "" : D.unit === "order" ? "名簿の番号でお並びください" : "お名前（名字）の読みでお並びください") + "</div></div>");
      });
      cnt.push("案内札 " + desks.length + "枚");
    }
    // 受付表（窓口ごと）
    if ($("kSheet").checked) {
      var n0 = pages.length, sp = Math.max(0, Math.min(100, Math.floor(C.num($("spare").value) || 0)));
      desks.forEach(function (d) {
        var rows = d.people.map(function (p, i) { return [i + 1, p.name, p.kd, p.kind, p.f != null ? yen(p.f) : ""]; });
        for (var j = 0; j < sp; j++) rows.push(["", "", "", "", ""]);
        var per = 30, chunks = []; for (var k = 0; k < rows.length; k += per) chunks.push(rows.slice(k, k + per)); if (!chunks.length) chunks.push([]);
        chunks.forEach(function (rs, ci) {
          var last = ci === chunks.length - 1;
          pages.push('<div class="ls"><div class="lh"><b>受付 ' + esc(d.name) + "　" + esc(d.label) + "</b>" + tl(title) + '<span class="pg">' + d.people.length + " 人" + (chunks.length > 1 ? "　" + (ci + 1) + "／" + chunks.length : "") + '</span></div><table class="t' + (hasKind ? " k" : "") + (hasFee ? " f" : "") + '"><tr><th>番号</th><th>氏名</th><th>ふりがな</th>' + (hasKind ? "<th>区分</th>" : "") + (hasFee ? "<th>会費</th>" : "") + "<th>受付</th>" + (hasFee ? "<th>会費<br>受領</th>" : "") + "<th>メモ</th></tr>" +
            rs.map(function (r) { return "<tr><td>" + r[0] + '</td><td style="font-size:' + C.fit(r[1], 44, 4.2, 4.2) + 'mm">' + esc(r[1]) + '</td><td style="font-size:' + C.fit(r[2], 38, 3.2, 3.2) + 'mm">' + esc(r[2]) + "</td>" + (hasKind ? '<td style="font-size:' + C.fit(r[3], 15, 3.2, 3.2) + 'mm">' + esc(r[3]) + "</td>" : "") + (hasFee ? "<td>" + esc(r[4]) + "</td>" : "") + "<td>□</td>" + (hasFee ? "<td>□</td>" : "") + "<td></td></tr>"; }).join("") + "</table>" +
            (last ? '<div class="lf">予定 ' + d.people.length + " 人" + (hasFee ? "・会費の予定 " + yen(d.sum) : "") + "　／　出席 ＿＿＿ 人" + (hasFee ? "・受け取った会費 ＿＿＿＿＿＿ 円" : "") + "　担当 ＿＿＿＿＿</div>" : "") + "</div>");
        });
      });
      cnt.push("受付表 " + (pages.length - n0) + "ページ");
    }
    // 集計表
    if ($("kSum").checked) {
      var tot = desks.reduce(function (t, d) { return t + d.people.length; }, 0), tf = desks.reduce(function (t, d) { return t + d.sum; }, 0);
      pages.push('<div class="ls"><div class="lh"><b>受付の集計</b>' + tl(title) + '</div><table class="sm"><tr><th>窓口</th><th>範囲</th><th>予定の人数</th>' + (hasFee ? "<th>会費の予定</th>" : "") + "<th>出席</th>" + (hasFee ? "<th>受け取った会費</th>" : "") + "<th>確認</th></tr>" +
        desks.map(function (d) { return "<tr><td>" + esc(d.name) + "</td><td>" + esc(d.label) + "</td><td>" + d.people.length + " 人</td>" + (hasFee ? "<td>" + yen(d.sum) + "</td>" : "") + "<td>　　人</td>" + (hasFee ? "<td>　　　　円</td>" : "") + "<td></td></tr>"; }).join("") +
        "<tr class=\"tt\"><td>計</td><td></td><td>" + tot + " 人</td>" + (hasFee ? "<td>" + yen(tf) + "</td>" : "") + "<td>　　人</td>" + (hasFee ? "<td>　　　　円</td>" : "") + "<td></td></tr></table>" +
        '<p class="sn2">当日に名簿に無い方が来たときは、受付表の空いた行に書き足してください。会費の予定は、名簿の会費' + (dfee != null ? "（空欄は " + yen(dfee) + "）" : "") + "の合計です。</p></div>");
      cnt.push("集計表 1ページ");
    }
    // 全員の一覧（どの窓口かを引く）
    if ($("kAll").checked) {
      var all = []; desks.forEach(function (d) { d.people.forEach(function (p) { all.push([p, d.name]); }); }); all = S.sort(all.map(function (x) { x[0].__d = x[1]; return x[0]; }));
      var n1 = pages.length; for (var a = 0; a < all.length; a += 120) {
        var part = all.slice(a, a + 120);
        pages.push('<div class="ls"><div class="lh"><b>全員の一覧（五十音順・どの窓口か）</b>' + tl(title) + '<span class="pg">' + all.length + " 人" + (all.length > 120 ? "　" + (a / 120 + 1) + "／" + Math.ceil(all.length / 120) : "") + '</span></div><div class="al">' + part.map(function (p) { return '<div class="ai"><b>' + esc(p.__d) + '</b><span style="font-size:' + C.fit(p.name, 30, 3.4, 3.4) + 'mm">' + esc(p.name) + '</span><span class="ak" style="font-size:' + C.fit(p.kd, 16, 2.6, 2.6) + 'mm">' + esc(p.kd) + "</span></div>"; }).join("") + "</div></div>");
      }
      cnt.push("全員の一覧 " + (pages.length - n1) + "ページ");
    }
    if (!pages.length) { alert("作るものを1つ以上選んでください"); return; }
    var big = Math.max.apply(null, desks.map(function (d) { return d.people.length; })), small = Math.min.apply(null, desks.filter(function (d) { return !d.sp; }).map(function (d) { return d.people.length; }));
    if (desks.length > 1 && big > small * 1.6 && !desks[0].byOrder) msgs.push("窓口の人数に差があります（多い窓口 " + big + " 人・少ない窓口 " + small + " 人）。名字の読みが偏っているためです。「分け方」を「字の単位」にすると、そろいやすくなります。");
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs); $("count").textContent = ppl.length + " 人・窓口 " + desks.length + "（" + desks.map(function (d) { return d.name + " " + d.label + " " + d.people.length + "人"; }).join("、") + "）／" + cnt.join("、");
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); C.readFile("file", "list", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("list").value = SAMPLE; if (!$("title").value) $("title").value = "〇〇会 新年会"; if (!$("fee").value) $("fee").value = "5000"; if (!$("sep").value) $("sep").value = "来賓"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["list"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
