/* 往復はがき：面の割り付け。ブラウザと Node の両方で動く。データは送信しない
   開いた大きさ 200×148mm。宛名はどちらの面も左半分、文章は右半分（往信の宛名の右＝返信の文面、返信の宛名の右＝往信の文面） */
(function (root) {
  "use strict";
  var node = typeof require !== "undefined" && typeof module !== "undefined";
  var T = node ? require("./tate.js") : root.Tate, A = node ? require("./atena.js") : root.Atena;
  // 文例は自作
  var TEMPLATES = [
    { id: "dousou", name: "同窓会", title: "同窓会のご案内", event: "同窓会",
      body: "拝啓　皆さまお元気でお過ごしのことと存じます。\nこのたび、久しぶりに同窓会を開くことになりました。恩師の先生もお招きしております。なつかしい顔ぶれで、楽しいひとときを過ごしましょう。\nお手数ですが、○月○日までに返信はがきでご都合をお知らせください。\n>敬具\n\n日時　令和9年5月2日（日）12:00から\n会場　○○ホテル　2階　○○の間\n会費　8,000円（当日お支払いください）\n連絡先　090-0000-0000（幹事　見本）", items: ["addr", "name", "tel", "msg"], msg: "近況・ひとこと" },
    { id: "soukai", name: "総会（町内会・自治会・管理組合・会の総会）", title: "定期総会のご案内", event: "定期総会",
      body: "拝啓　日ごろ会の運営にご協力いただき、ありがとうございます。\n下記のとおり定期総会を開きますので、ご出席くださいますようご案内申し上げます。\n欠席される方は、返信はがきの委任状にご記入のうえ、○月○日までにご返送ください。\n>敬具\n\n日時　令和9年4月18日（日）10:00から\n会場　○○集会所\n議題　令和8年度の事業報告・会計報告、令和9年度の事業計画案・予算案、役員の選任", items: ["addr", "name", "inin"], msg: "" },
    { id: "nomikai", name: "新年会・懇親会", title: "新年会のご案内", event: "新年会",
      body: "寒い日が続いておりますが、皆さまお変わりなくお過ごしのことと存じます。\n恒例の新年会を開きます。ご家族もお誘い合わせのうえ、お気軽にご参加ください。\n準備の都合がありますので、○月○日までに返信はがきでお知らせください。\n\n日時　令和9年1月31日（日）12:00から\n会場　○○公民館\n会費　お一人　3,000円", items: ["name", "num", "tel", "msg"], msg: "連絡事項" },
    { id: "houji", name: "法事・法要", title: "", event: "法要",
      body: "謹啓　皆さまにはお変わりなくお過ごしのことと存じます\nこのたび　亡父　○○の一周忌の法要を営みたく存じます\nご多用のところ恐れ入りますが　ご参列くださいますようご案内申し上げます\nお手数ながら　○月○日までにご都合をお知らせください\n>謹白\n\n日時　令和9年5月16日（日）　午前11時から\n会場　○○寺\n法要の後　粗餐をご用意しております", items: ["addr", "name", "num"], msg: "" },
    { id: "moushikomi", name: "講座・催しの参加の申し込み", title: "講座のご案内", event: "講座",
      body: "いつも当会の活動にご参加いただき、ありがとうございます。\n次の講座を開きます。参加を希望される方は、返信はがきに必要なことを書いて、○月○日までにお送りください。\n\n講座　はじめての○○\n日時　令和9年6月5日（土）13:30から15:30\n会場　○○センター　会議室\n定員　20人（多いときは抽選）\n費用　500円（材料費）", items: ["addr", "name", "tel", "msg"], msg: "質問・連絡事項" }
  ];
  var ITEMS = [["addr", "ご住所"], ["name", "お名前"], ["tel", "電話番号"], ["num", "参加の人数"], ["inin", "委任状（総会）"], ["msg", "自由に書く欄"]];
  var ANS = { gozen: ["ご出席", "ご欠席"], sanka: ["参加", "不参加"], kibou: ["申し込む", "申し込まない"] };
  function shift(items, dx) { return items.map(function (i) { var o = {}; for (var k in i) o[k] = i[k]; o.x = i.x + dx; return o; }); }
  // 往信の文面（右半分）。d：{title, body, date, from, size, num}
  function guide(d) {
    var b = [], v = function (s) { return T.vtext(s, d.num); };
    if (d.title) b.push({ s: v(d.title), scale: 1.5, one: true, k: "ti", pitch: 1.7 }, { s: "" });
    String(d.body || "").replace(/\r/g, "").split("\n").forEach(function (l) {
      if (!l.trim()) { b.push({ s: "" }); return; }
      var end = /^[>＞]/.test(l); b.push({ s: v(end ? l.slice(1) : l), bottom: end });
    });
    if (d.date) b.push({ s: v(d.date), indent: 2, scale: 0.92, gap: 0.5 });
    String(d.from || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (l) { b.push({ s: v(l), bottom: true, one: true, scale: 1.08, k: "nm" }); });
    var L = T.layout(b, { x: 107, y: 9, w: 85, h: 130 }, { max: { L: 4.8, M: 4.2, S: 3.6 }[d.size] || 4.2, min: 2.3 });
    return L;
  }
  // 返信の文面（右半分）。d：{event, ans, items:{addr:1,…}, msg, num, inin}、name：先に印刷しておく名前（空なら書く欄だけ）
  // 戻り値：{items（文字）, lines（下線 {x,y,h}）, boxes（枠 {x,y,w,h}）, msgW（自由欄の幅）}
  function reply(d, name) {
    var v = function (s) { return T.vtext(s, d.num); }, X = 192, Y = 10, H = 128, it = [], li = [], bx = [], on = d.items;
    function col(s, fs, w, y, k) { it.push({ s: s, fs: fs, x: X - w, w: w, y: y, h: Array.from(s).length * fs, k: k || "" }); }
    var a = ANS[d.ans] || ANS.gozen, ev = v(d.event || ""), n = Array.from(ev).length;
    if (ev) { var f = Math.min(5.2, (H - 10) / Math.max(1, n + 1)); col(ev + (d.ans === "kibou" ? "" : "に"), f, f * 1.7, Y); X -= f * 1.7 + 2; }
    var af = Math.min(6.4, 52 / Math.max(Array.from(a[0]).length, Array.from(a[1]).length)), top = Y + 8;
    col(a[0], af, 11, top, "big"); it.push({ s: "・", fs: af, x: X - 11, w: 11, y: Y + H / 2 - af / 2 - 2, h: af, k: "" });
    it.push({ s: a[1], fs: af, x: X - 11, w: 11, y: Y + H / 2 + 8, h: Array.from(a[1]).length * af, k: "big" }); X -= 12;
    col("どちらかを○で囲んでください", 2.8, 4.5, top, "sm"); X -= 6.5;
    var fields = [];
    if (on.addr) fields.push(["ご住所", "", 2]); if (on.name) fields.push(["お名前", name || "", 1]); if (on.tel) fields.push(["電話番号", "", 1]); if (on.num) fields.push(["参加の人数", "　　　　　　　人", 1]);
    // 記入欄の列の幅。入りきらないときは、まず列を細く（8mm まで）、次に住所を1行にする
    var cols = fields.reduce(function (n, f) { return n + f[2]; }, 0), room = X - 108 - (on.inin ? 36.5 : 0) - (on.msg ? 14 : 0), P = 10.5;
    if (cols * P > room) P = Math.max(8, room / cols);
    if (cols * P > room + 0.01 && on.addr) { fields[0][2] = 1; cols--; P = Math.max(8, Math.min(10.5, room / cols)); }
    function field(f) {
      for (var j = 0; j < f[2]; j++) {
        if (!j) it.push({ s: f[0], fs: 3.6, x: X - P + 1.5, w: P - 1.5, y: Y, h: f[0].length * 3.6, k: "" });
        if (!j && f[1]) { var t = v(f[1]), m = Array.from(t).length, z = Math.min(f[0] === "お名前" ? 5.2 : 4, (H - 26) / m); it.push({ s: t, fs: z, x: X - P + 1.5, w: P - 1.5, y: Y + 24, h: m * z, k: "" }); }
        li.push({ x: X - P + 1.5, y: Y + 22, h: H - 22 }); X -= P;
      }
    }
    if (on.inin) {
      // 委任状：総会に欠席する人が書く。受任者の名前・議長への一任
      X -= 1; var w0 = X, tx = v("私は、" + (d.event || "総会") + "における議決に関する一切の権限を、左の方に委任します。（名前が無いときは議長に委任します）");
      col("委任状", 5, 9, Y + 3, "big"); X -= 10;
      var ls = T.wrap(tx, Math.floor((H - 8) / 3.4)); ls.forEach(function (s) { col(s, 3.4, 5.6, Y + 4); X -= 5.6; });
      X -= 1; it.push({ s: "委任する相手", fs: 3.4, x: X - 8, w: 8, y: Y + 4, h: 6 * 3.4, k: "" }); li.push({ x: X - 8, y: Y + 28, h: H - 32 }); X -= 10;
      bx.push({ x: X, y: Y, w: w0 - X, h: H }); X -= 3;
    }
    fields.forEach(field);
    var msgW = 0;
    if (on.msg) { msgW = X - 110; if (msgW >= 9) { X -= 2; it.push({ s: d.msg || "ご連絡", fs: 3.4, x: X - 7, w: 6, y: Y + 3, h: Array.from(d.msg || "ご連絡").length * 3.4, k: "" }); bx.push({ x: 108, y: Y, w: msgW, h: H }); X = 108; } else X = 100; }
    return { items: it, lines: li, boxes: bx, ok: X >= 107.9 && (!on.msg || msgW >= 9), left: X };
  }
  // 返信の宛名（幹事・事務局）。敬称は「行」
  function replyAddr(d) {
    var r = A.buildRecord([d.zip, d.addr1, d.addr2, d.name], { zip: 0, addr1: 1, addr2: 2, name: 3, renmei: [] }, { keisho: "行" });
    return { rec: r, layout: A.layout(r, { numStyle: d.num === "zen" ? "zen" : "kanji", offsetX: d.ox, offsetY: d.oy }) };
  }
  var api = { TEMPLATES: TEMPLATES, ITEMS: ITEMS, ANS: ANS, guide: guide, reply: reply, replyAddr: replyAddr, shift: shift };
  if (node) module.exports = api; else root.Oufuku = api;
})(this);
