(function () {
  "use strict";
  var C = window.GC, S = window.Sekiji, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["title", "sub", "head", "pair", "foot", "paper", "shape", "order", "per", "font", "color", "frame", "noFamily", "kMap", "kList"], st = C.settings("sekiji-hyou-v1", ids), done = false;
  var SAMPLE = "卓,氏名,肩書き,敬称,ふりがな,備考\nA,例田 誠一,新郎上司 株式会社みほん商事／営業部 部長,,れいだ せいいち,\nA,見本 あゆみ,新郎先輩,,みほん あゆみ,\nA,試作 大輔,新郎同僚,,しさく だいすけ,\nA,文例 香織,新郎同僚,,ぶんれい かおり,えび・かに不可\nA,佐久良 健,新郎同僚,,さくら けん,\nB,架空 俊夫,新婦上司 みほん市立図書館 館長,,かくう としお,\nB,仮名 久美子,新婦先輩,,かめい くみこ,\nB,例示 まどか,新婦同僚,,れいじ まどか,\nB,五十嵐 菜々子,新婦同僚,,いがらし ななこ,\nC,林 蓮,新郎友人,,はやし れん,\nC,東海林 直樹,新郎友人,,しょうじ なおき,\nC,森 拓也,新郎友人,,もり たくや,\nC,森 はるか,新郎友人,,もり はるか,\nD,小鳥遊 美咲,新婦友人,,たかなし みさき,\nD,アンナ ミホンスキー,新婦友人,,あんな みほんすきー,肉料理不可\nD,南 陽菜,新婦友人,,みなみ ひな,\nD,南 そうた,新婦友人子息,くん,みなみ そうた,子ども用の料理\nE,山田 正,新郎父,,やまだ ただし,\nE,山田 節子,新郎母,,やまだ せつこ,\nE,山田 次郎,新郎弟,,やまだ じろう,\nE,山田 英雄,新郎伯父,,やまだ ひでお,\nE,山田 和子,新郎伯母,,やまだ かずこ,\nF,佐藤 茂,新婦父,,さとう しげる,\nF,佐藤 由美,新婦母,,さとう ゆみ,\nF,佐藤 葵,新婦妹,,さとう あおい,\nF,佐藤 キヨ,新婦祖母,,さとう きよ,やわらかい料理";
  function nameHtml(q) {
    var n = q.p.name, a = Array.from(n.replace(/ /g, "")), w = S.NAME_U * q.fs, h = q.p.hon, m = /[ァ-ヶA-Za-z]/.test(n) ? n : n.replace(/ /g, ""), z = S.NAME_U / (C.em(m) * 1.02);
    var body = a.length <= S.NAME_U && !/[ -~]/.test(n.replace(/ /g, "")) ? '<span class="nj" style="width:' + w + 'mm">' + a.map(function (c) { return "<i>" + esc(c) + "</i>"; }).join("") + "</span>"
      : '<span class="nl" style="width:' + w + "mm;font-size:" + q.fs * Math.min(1, z / 0.72) + 'mm"><b style="transform:scaleX(' + Math.min(1, Math.max(0.72, z)) + ')">' + esc(m) + "</b></span>";
    return body + '<span class="hn" style="width:' + q.fs * 1.35 + "mm;font-size:" + (Array.from(h).length > 1 ? q.fs * 0.62 : q.fs * 0.9) + 'mm">' + esc(h) + "</span>";
  }
  function mapPage(rows) {
    var P = S.PAPER[$("paper").value], W = P[0], H = P[1] - 0.6, k = W / 297, m = 9 * k, y = m + 1 * k, o = [], title = $("title").value.trim(), sub = $("sub").value.trim(), head = $("head").value.trim(), pair = $("pair").value.trim(), foot = $("foot").value.trim();
    function line(t, f, cls, gap) { if (!t) return; var s = C.fit(t, W - m * 2 - 8, f, f); o.push('<div class="ln ' + cls + '" style="top:' + y + "mm;font-size:" + s + "mm;height:" + s * 1.4 + 'mm">' + esc(t) + "</div>"); y += s * 1.4 + gap * k; }
    line(title, 6.4 * k, "tt", 0.4); line(sub, 3.3 * k, "sb", 1.6);
    if (head || pair) {
      var hf = 3.2 * k, pf = 4.8 * k, bw = Math.min(W * 0.5, Math.max(C.em(head) * hf, C.em(pair) * pf) + 16 * k), bh = (head ? hf * 1.5 : 0) + (pair ? pf * 1.5 : 0) + 2.4 * k;
      o.push('<div class="hd" style="left:' + (W - bw) / 2 + "mm;top:" + y + "mm;width:" + bw + "mm;height:" + bh + 'mm">' + (head ? '<div style="font-size:' + hf + 'mm;letter-spacing:.2em">' + esc(head) + "</div>" : "") + (pair ? '<div style="font-size:' + C.fit(pair, bw - 8 * k, pf, pf) + 'mm">' + esc(pair) + "</div>" : "") + "</div>"); y += bh + 2 * k;
    }
    var fh = foot ? 5.2 * k : 0, long = $("shape").value === "long", L = S.layout(rows, { x: m, y: y, w: W - m * 2, h: H - m - fh - y }, { order: $("order").value, long: long, max: 5.4 * k });
    L.tables.forEach(function (t) {
      var h = long ? Math.max(t.d * 1.1, t.h * 0.96) : t.d;
      o.push('<div class="tb' + (long ? " lg" : "") + '" style="left:' + (t.cx - t.d / 2) + "mm;top:" + (t.cy - h / 2) + "mm;width:" + t.d + "mm;height:" + h + "mm;font-size:" + C.fit(t.name, t.d * 0.8, t.d * 0.46, t.d * 0.46) + 'mm">' + esc(t.name) + "</div>");
      t.people.forEach(function (q) {
        q.tl.forEach(function (s, i) { o.push('<div class="tl" style="left:' + q.tx + "mm;top:" + (q.ty + i * q.fs * 0.74) + "mm;width:" + (q.left ? q.x + q.w - q.tx : q.w) + "mm;height:" + q.fs * 0.74 + "mm;font-size:" + q.tf + 'mm">' + esc(s) + "</div>"); });
        o.push('<div class="nm' + (q.left ? " r" : "") + '" style="left:' + q.x + "mm;top:" + q.ny + "mm;width:" + q.w + "mm;height:" + q.nh + "mm;font-size:" + q.fs + 'mm">' + nameHtml(q) + "</div>");
      });
    });
    if (foot) o.push('<div class="ln ft" style="top:' + (H - m - 3.6 * k) + "mm;font-size:" + C.fit(foot, W - m * 2 - 6, 2.7 * k, 2.7 * k) + "mm;height:" + 4 * k + 'mm">' + esc(foot) + "</div>");
    var fr = $("frame").value; if (fr !== "none") o.unshift('<div class="fr ' + fr + '"></div>');
    return { html: '<div class="mp">' + o.join("") + "</div>", L: L };
  }
  function listPages(tables) {
    var R = S.reception(tables), P = S.PAPER[$("paper").value], per = 60, hasMemo = R.list.some(function (x) { return x.g.memo; }), z = P[0] / 297;
    return S.chunk(R.list, per).map(function (ls, pi, a) {
      return '<div class="lp" style="transform:scale(' + z + ')"><div class="lt"><b>' + esc(($("title").value.trim() || "席次表") + "　受付・会場の確認用の一覧") + "</b>（" + R.list.length + "名・" + (R.byKana ? "ふりがな順" : "卓の順") + (a.length > 1 ? "・" + (pi + 1) + "／" + a.length : "") + '）</div><div class="lg2">' + S.chunk(ls, 30).map(function (c) {
        return "<table><tr><th>受付</th><th>氏名</th><th>卓</th><th>席</th><th>" + (hasMemo ? "備考" : "肩書き") + "</th></tr>" + c.map(function (x) { var e = hasMemo ? x.g.memo : x.g.title; return "<tr><td>□</td><td style=\"font-size:" + C.fit(x.g.name + " " + x.g.hon, 40, 3.5, 3.5) + 'mm">' + esc(x.g.name + " " + x.g.hon) + '</td><td style="font-size:' + C.fit(x.table, 15, 3.5, 3.5) + 'mm">' + esc(x.table) + "</td><td>" + x.seat + '</td><td style="font-size:' + C.fit(e, 47, 3.1, 3.1) + 'mm">' + esc(e) + "</td></tr>"; }).join("") + "</table>";
      }).join("") + "</div></div>";
    });
  }
  function run() {
    var R = S.parse($("people").value, { noFamily: $("noFamily").checked }), msgs = R.warn.slice(), tables = R.tables;
    if (!R.total) { alert(R.warn[0] || "名簿を入れてください（1行に1人。例：A,例田 誠一,新郎上司）"); return; }
    if (!$("kMap").checked && !$("kList").checked) { alert("作るものを1つ以上選んでください"); return; }
    var total = R.total;
    if (LIMIT && total > LIMIT) { var left = LIMIT; tables = tables.map(function (t) { var g = t.guests.slice(0, left); left -= g.length; return { name: t.name, guests: g }; }).filter(function (t) { return t.guests.length; }); msgs.unshift("お試し版のため、最初の " + LIMIT + " 人分だけ作りました（全部で " + total + " 人）。"); }
    var A = S.arrange($("rows").value, tables, +$("per").value || 0), pages = [], P = S.PAPER[$("paper").value];
    if (!LIMIT || total <= LIMIT) msgs = msgs.concat(A.warn);
    if ($("kMap").checked) { var m = mapPage(A.rows); pages.push(m.html); if (!m.L.ok) msgs.push("人数が多く、紙に入りきりません。大きい用紙にするか、卓の並びを変えてください。"); else if (m.L.fs < 2.6) msgs.push("文字がとても小さくなっています（氏名 " + m.L.fs + "mm）。大きい用紙にするか、1列の卓の数を変えると大きくなります。"); if (m.L.small.length) msgs.push("肩書きが長く、とても小さい文字になった人：" + m.L.small.slice(0, 5).join("、") + (m.L.small.length > 5 ? " ほか" : "") + "。「／」を入れると2行に分けられます。"); }
    if ($("kList").checked) pages = pages.concat(listPages(tables));
    $("pgst").textContent = "@page{size:" + P[0] + "mm " + P[1] + "mm;margin:0}.sheet{width:" + P[0] + "mm;height:" + (P[1] - 0.6) + "mm;--c:" + $("color").value + "}";
    $("sheets").className = $("font").value; st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs);
    $("count").textContent = tables.length + " 卓・" + tables.reduce(function (s, t) { return s + t.guests.length; }, 0) + " 名／" + pages.length + " ページ";
  }
  document.addEventListener("DOMContentLoaded", function () {
    var pg = document.createElement("style"); pg.id = "pgst"; document.head.appendChild(pg);
    st.load(); C.readFile("file", "people", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("people").value = SAMPLE; $("rows").value = ""; if (!$("title").value) $("title").value = "山田家・佐藤家　結婚披露宴　御席表"; if (!$("sub").value) $("sub").value = "見本の日付　見本の会場"; if (!$("pair").value) $("pair").value = "新郎　太郎　　新婦　花子"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["people", "rows"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
