/* はがきの文面：文例と組版。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var node = typeof require !== "undefined" && typeof module !== "undefined";
  var C = node ? require("./common.js") : root.GC, T = node ? require("./tate.js") : root.Tate;
  // 文例は自作。喪に関わる文は、慣習に合わせて句読点を使わない
  // month：日付の初めの値に使う月（0＝今の月）
  var TEMPLATES = [
    { id: "kanchu", name: "寒中見舞い（年賀状の返事が遅れたとき）", title: "寒中お見舞い申し上げます", pic: "雪の結晶", month: 1, when: "松の内（1月7日ごろ。地域により15日）が明けてから、立春の前日まで",
      body: "ごていねいな年賀状をいただき、ありがとうございました。ご挨拶が遅くなりましたことをお詫び申し上げます。\n皆さまお元気で新しい年をお迎えのことと存じます。\n寒さの厳しい日が続きます。どうぞご自愛ください。本年もよろしくお願いいたします。" },
    { id: "mochu-kara", name: "寒中見舞い（自分が喪中で、年賀状をいただいたとき）", title: "寒中お見舞い申し上げます", pic: "雪の結晶", month: 1, when: "松の内が明けてから、立春の前日まで",
      body: "ごていねいな年始のご挨拶をいただき　誠にありがとうございました\n昨年　家族を亡くし　喪に服しておりましたため　新年のご挨拶を控えさせていただきました\nお知らせが行き届かず　失礼いたしましたことをお詫び申し上げます\n寒さ厳しき折　どうぞご自愛くださいませ" },
    { id: "mochu-he", name: "寒中見舞い（喪中の方へ）", title: "寒中お見舞い申し上げます", pic: "なし（無地）", month: 1, when: "松の内が明けてから、立春の前日まで",
      body: "このたびはごていねいなお知らせをいただき　ありがとうございました\nご家族の皆さまには　お寂しい年末年始をお過ごしのことと存じます\n心よりお悔やみ申し上げます\n寒さの厳しい日が続きます　どうぞお身体を大切にお過ごしください" },
    // 2026-12-27：喪中と知らずに年賀状を出してしまい、あとで喪中・寒中のお知らせを受けたとき（1月に多い）
    { id: "mochu-owabi", name: "寒中見舞い（喪中と知らずに年賀状を出したお詫び）", title: "寒中お見舞い申し上げます", pic: "なし（無地）", month: 1, when: "お知らせを受けてから早めに。松の内が明けてから、立春の前日まで",
      body: "ご服喪中とは存じ上げず　新年のご挨拶状をお送りしてしまい　大変失礼いたしました\n遅ればせながら　謹んでお悔やみ申し上げます\nご家族の皆さまには　どうかお力落としなさいませんように\n寒さ厳しき折　くれぐれもご自愛くださいませ" },
    { id: "jimai-nenga", name: "年賀状じまい（最後の年賀状で伝える）", title: "謹んで新春のお慶びを申し上げます", pic: "梅", month: 1, gantan: true, when: "元日に届けるなら、12月25日ごろまでに投函",
      body: "旧年中は大変お世話になりました\n誠に勝手ながら　本年をもちまして　年始のご挨拶状を控えさせていただくことにいたしました\nこれまで長年にわたり温かいお便りをいただき　心より感謝申し上げます\n今後とも変わらぬお付き合いのほど　よろしくお願い申し上げます" },
    { id: "jimai-kanchu", name: "年賀状じまい（寒中見舞いで伝える）", title: "寒中お見舞い申し上げます", pic: "雪の結晶", month: 1, when: "松の内が明けてから、立春の前日まで",
      body: "年賀状をいただき　ありがとうございました\n誠に勝手ながら　本年より年始のご挨拶状を控えさせていただきます\nこれまでのご厚情に心より感謝申し上げますとともに　今後とも変わらぬお付き合いをお願い申し上げます\n寒さ厳しき折　どうぞご自愛ください" },
    { id: "yokan", name: "余寒見舞い", title: "余寒お見舞い申し上げます", pic: "梅", month: 2, when: "立春から2月の末ごろまで",
      body: "立春を過ぎましても、寒い日が続いております。皆さまいかがお過ごしでしょうか。\nおかげさまで、こちらは変わりなく過ごしております。\n春の訪れを楽しみに、どうぞお元気でお過ごしください。" },
    { id: "hikkoshi", name: "引っ越しのお知らせ", title: "転居のお知らせ", pic: "若葉", month: 0, when: "引っ越しの後、1か月以内が目安",
      body: "いつもお世話になっております。\nこのたび、左記の住所に引っ越しました。お近くにお越しの際は、ぜひお立ち寄りください。\n今後ともどうぞよろしくお願いいたします。" },
    { id: "tenkin", name: "転勤・異動の挨拶", title: "", pic: "なし（無地）", month: 0, when: "着任の後、早めに",
      body: "拝啓　皆さまにはますますご清祥のこととお喜び申し上げます。\nさて、私はこのたび○○支店勤務を命じられ、過日着任いたしました。\n前任地では格別のお力添えをいただき、誠にありがとうございました。新しい任地でも一層努めてまいりますので、今後ともご指導のほどお願い申し上げます。\n略儀ながら、書面をもってご挨拶申し上げます。\n>敬具" },
    { id: "taishoku", name: "退職の挨拶", title: "", pic: "なし（無地）", month: 0, when: "退職の後、1か月以内が目安",
      body: "拝啓　皆さまにはお変わりなくお過ごしのことと存じます。\nさて、私はこのたび○○株式会社を退職いたしました。在職中は公私にわたり温かいご厚情をいただき、心よりお礼申し上げます。\n今後とも変わらぬお付き合いのほど、よろしくお願い申し上げます。\n>敬具" },
    { id: "orei", name: "お礼状（贈り物をいただいたとき）", title: "", pic: "なし（無地）", month: 0, when: "品物が届いてから、なるべく早く",
      body: "拝啓　いつもお心にかけていただき、ありがとうございます。\nこのたびは結構なお品をお送りいただき、誠にありがとうございました。家族みなで喜んでおります。\n季節の変わり目ですので、どうぞお身体を大切になさってください。\nまずは書中をもってお礼申し上げます。\n>敬具" },
    { id: "sotsuen", name: "卒業・入学のお祝いのお礼", title: "", pic: "桜", month: 0, when: "お祝いをいただいてから、なるべく早く",
      body: "このたびは、子どもの入学にあたり、お心のこもったお祝いをいただき、誠にありがとうございました。\n本人も大変喜び、毎日元気に学校へ通っております。\nこれからも温かく見守っていただけましたら幸いです。\nまずはお礼を申し上げます。" },
    { id: "shochu", name: "暑中見舞い", title: "暑中お見舞い申し上げます", pic: "波", month: 7, when: "梅雨が明けるころから、立秋の前日まで",
      body: "厳しい暑さが続いておりますが、皆さまいかがお過ごしでしょうか。\nおかげさまで、こちらは元気に過ごしております。\n暑さはまだしばらく続きそうです。どうぞご自愛ください。" },
    { id: "zansho", name: "残暑見舞い", title: "残暑お見舞い申し上げます", pic: "波", month: 8, when: "立秋から8月の末ごろまで",
      body: "立秋とは名ばかりの暑い日が続いております。皆さまお変わりなくお過ごしでしょうか。\n朝夕の風に、少しずつ秋の気配も感じられるようになりました。\n夏のお疲れが出ませんよう、どうぞお身体を大切になさってください。" },
    { id: "mochu", name: "喪中はがき（年賀欠礼）", title: "喪中につき年末年始のご挨拶を失礼させていただきます", pic: "蓮", month: 12, when: "相手が年賀状を用意する前（11月〜12月の初めごろ）",
      body: "○月○日に　父　太郎が　八十五歳にて永眠いたしました\nここに本年中に賜りましたご厚情に深く感謝申し上げますとともに　明年も変わらぬご交誼のほどお願い申し上げます" }
  ];
  var PICS = ["なし（無地）", "雪の結晶", "梅", "桜", "若葉", "波", "蓮"];
  function era(y) { return y >= 2019 ? "令和" + (y === 2019 ? "元" : y - 2018) + "年" : y + "年"; }
  // 文例の月と今日の日付から、はがきに入れる日付（「令和9年1月」）
  function dateText(t, today) {
    var y = today.getFullYear(), m = today.getMonth() + 1, tm = t.month || m;
    if (t.month && tm < m - 2) y++;
    return era(y) + (t.gantan && tm === 1 ? "　元旦" : tm + "月");
  }
  // 宛先ごとの一言：見出しがあれば「氏名（名前・宛名）」「一言（メッセージ・添え書き・コメント）」の列を使う
  function parsePeople(text) {
    var rows = C.parseTable(text); if (!rows.length) return [];
    var hd = rows[0].map(function (x) { return x.replace(/[\s　]/g, ""); }), ni = -1, mi = -1, si = -1, gi = -1;
    hd.forEach(function (h, i) { if (ni < 0 && /^(氏名|名前|お名前|宛名|フルネーム)$/.test(h)) ni = i; if (mi < 0 && /^(一言|ひとこと|メッセージ|添え書き|コメント|備考)$/.test(h)) mi = i; if (/^(姓|苗字|名字)$/.test(h)) si = i; if (/^(名|下の名前)$/.test(h)) gi = i; });
    if (ni >= 0 || mi >= 0 || si >= 0) rows = rows.slice(1); else { ni = 0; mi = 1; }
    return rows.map(function (r) { return { name: ni >= 0 ? r[ni] || "" : [r[si] || "", gi >= 0 ? r[gi] || "" : ""].join(" ").trim(), msg: mi >= 0 ? r[mi] || "" : "" }; }).filter(function (p) { return p.name || p.msg; });
  }
  // d：{title, body, date, zip, addr1, addr2, tel, name, names, num, photo, pic, size}、p：{name,msg}
  function card(d, p, cap) {
    var v = function (s) { return T.vtext(s, d.num); }, b = [];
    var fill = function (s) { return String(s).replace(/｛名前｝|\{名前\}/g, p && p.name ? p.name : ""); };
    if (d.title) b.push({ s: v(d.title), scale: Array.from(d.title).length > 16 ? 1.1 : 1.5, k: "ti", one: true, pitch: 1.7 }, { s: "" });
    String(d.body || "").replace(/\r/g, "").split("\n").forEach(function (l) {
      if (!l.trim()) { b.push({ s: "" }); return; }
      var end = l.charAt(0) === ">" || l.charAt(0) === "＞"; b.push({ s: v(fill(end ? l.slice(1) : l)), bottom: end });
    });
    if (p && p.msg) String(p.msg).split("\n").forEach(function (l, i) { b.push({ s: v(fill(l)), k: "ms", gap: i ? 0 : 0.4 }); });
    if (d.date) b.push({ s: v(d.date), indent: 2, scale: 0.9, gap: 0.5 });
    var a = [];
    if (d.zip) a.push("〒" + String(C.nfkc ? C.nfkc(d.zip) : d.zip).replace(/[^\d-]/g, ""));
    if (d.addr1) a.push(d.addr1); if (d.addr2) a.push("　" + d.addr2); if (d.tel) a.push("電話　" + d.tel);
    a.forEach(function (s, i) { b.push({ s: T.vtext(s, d.num), scale: 0.82, bottom: true, one: true, pitch: 1.5, gap: i ? 0 : 0.5, k: "ad" }); });
    if (d.name) b.push({ s: T.vtext(d.name, d.num), scale: 1.25, bottom: true, one: true, pitch: 1.5, gap: 0.2, k: "nm" });
    String(d.names || "").split(/[、,，\n]/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (n) { b.push({ s: T.vtext(n, d.num), scale: 1.25, bottom: true, one: true, pitch: 1.4, k: "nm" }); });
    var top = d.photo ? 66 : d.pic && d.pic !== PICS[0] ? 33 : 11, box = { x: 8, y: top, w: 84, h: 148 - 10 - top };
    return T.layout(b, box, { max: Math.min(cap || 9, { L: 5.2, M: 4.5, S: 3.8 }[d.size] || 4.5), min: 2.4 });
  }
  // 全員分を同じ文字の大きさにそろえる（一番長い人に合わせる）
  function cards(d, people) {
    var a = people.map(function (p) { return card(d, p); }), m = Math.min.apply(null, a.filter(function (x) { return x.ok; }).map(function (x) { return x.fs; }).concat([9]));
    return a.map(function (x, i) { return x.ok && x.fs > m ? card(d, people[i], m) : x; });
  }
  var api = { TEMPLATES: TEMPLATES, PICS: PICS, dateText: dateText, era: era, parsePeople: parsePeople, card: card, cards: cards };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Bunmen = api;
})(this);
