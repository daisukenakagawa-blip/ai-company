/* 受付名簿：読み取り・五十音の並べ替え・窓口の分け方。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var ROWS = ["あいうえお", "かきくけこ", "さしすせそ", "たちつてと", "なにぬねの", "はひふへほ", "まみむめも", "やゆよ", "らりるれろ", "わをん"], RN = ["あ", "か", "さ", "た", "な", "は", "ま", "や", "ら", "わ"];
  var col = typeof Intl !== "undefined" && Intl.Collator ? new Intl.Collator("ja") : null;
  function hira(s) { return C.nfkc(s).replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(/[\s　・･]/g, ""); }
  // 読みの最初の字を、濁点・半濁点・小さい字を除いた清音に（「が」→「か」、「ぁ」→「あ」）
  function head(kana) {
    var c = Array.from(hira(kana))[0] || ""; c = (c.normalize ? c.normalize("NFD") : c).charAt(0);
    var small = "ぁぃぅぇぉっゃゅょゎ", big = "あいうえおつやゆよわ", i = small.indexOf(c); if (i >= 0) c = big[i]; if (c === "ゔ") c = "う";
    return /[ぁ-ん]/.test(c) ? c : "";
  }
  function row(c) { for (var i = 0; i < ROWS.length; i++) if (ROWS[i].indexOf(c) >= 0) return i; return -1; }
  function isKana(s) { return /^[ぁ-んァ-ヶー\s　・･ﾞﾟｦ-ﾝ]+$/.test(C.nfkc(s)); }
  // 1行＝氏名,ふりがな,区分,会費。見出しの行は飛ばす。ふりがなの列が無ければ、2列目がかなかどうかで判断する
  function parse(text) {
    var rows = C.parseTable(text), out = [], bad = [];
    if (rows.length && /^(氏名|名前|お名前|姓名)$/.test(rows[0][0])) rows = rows.slice(1);
    rows.forEach(function (r) {
      var name = r[0] || "", kana = r[1] || "", kind = r[2] || "", fee = r[3] || "";
      if (!name) return;
      if (kana && !isKana(kana)) { fee = kind; kind = kana; kana = ""; }   // 2列目がかなでない＝ふりがな無しの名簿
      var v = null; if (fee) { v = C.num(fee); if (v == null) bad.push(name + "：会費「" + fee + "」を数として読めません"); }
      out.push({ name: name, kd: C.nfkc(kana).replace(/\s+/g, " "), kana: kana ? hira(kana) : "", kind: kind, fee: v, h: kana ? head(kana) : "" });
    });
    return { people: out, bad: bad };
  }
  function sort(people) {
    return people.map(function (p, i) { return [p, i]; }).sort(function (a, b) {
      var x = a[0].kana, y = b[0].kana; if (!x !== !y) return x ? -1 : 1; if (!x) return a[1] - b[1];
      var c = col ? col.compare(x, y) : (x < y ? -1 : x > y ? 1 : 0); return c || a[1] - b[1];
    }).map(function (a) { return a[0]; });
  }
  // 並んだ単位（行または字）の人数を n 個の続いた組に分け、いちばん多い組を少なくする
  function partition(sizes, n) {
    var m = sizes.length, pre = [0]; sizes.forEach(function (s, i) { pre.push(pre[i] + s); });
    n = Math.max(1, Math.min(n, m)); var INF = 1e15, dp = [], cut = [];
    for (var k = 0; k <= n; k++) { dp.push([]); cut.push([]); for (var i = 0; i <= m; i++) dp[k].push(INF); }
    dp[0][0] = 0;
    for (k = 1; k <= n; k++) for (i = 1; i <= m; i++) for (var j = k - 1; j < i; j++) { var v = Math.max(dp[k - 1][j], pre[i] - pre[j]); if (v < dp[k][i]) { dp[k][i] = v; cut[k][i] = j; } }
    var parts = [], e = m; for (k = n; k >= 1; k--) { var s = cut[k][e]; parts.unshift([s, e]); e = s; }
    return { parts: parts, max: dp[n][m] };
  }
  // 窓口に分ける。mode：row＝「あ・か行」の単位、char＝「あ〜き」の字の単位、auto＝行で偏るときは字で
  function desks(people, n, mode) {
    var list = sort(people), withK = list.filter(function (p) { return p.h; }), noK = list.filter(function (p) { return !p.h; }), out = [];
    if (!withK.length) {   // ふりがなが無い名簿：入力の順に人数で分ける
      var per = Math.ceil(list.length / n);
      for (var i = 0; i < n && i * per < list.length; i++) out.push({ label: (i * per + 1) + "〜" + Math.min(list.length, (i + 1) * per) + "番", people: list.slice(i * per, (i + 1) * per), byOrder: true });
      return { desks: out, noKana: list.length, unit: "order" };
    }
    function units(kind) {
      var u = []; withK.forEach(function (p) { var key = kind === "row" ? row(p.h) : p.h; if (!u.length || u[u.length - 1].key !== key) u.push({ key: key, people: [] }); u[u.length - 1].people.push(p); });
      return u;
    }
    var ur = units("row"), uc = units("char"), pr = partition(ur.map(function (u) { return u.people.length; }), n), pc = partition(uc.map(function (u) { return u.people.length; }), n);
    var useRow = mode === "row" || (mode !== "char" && (pr.max <= pc.max * 1.25 || pr.parts.length >= pc.parts.length && pr.max <= pc.max));
    var U = useRow ? ur : uc, P = useRow ? pr : pc;
    // 札の範囲は、名簿にいない字も含めて隙間なくつなぐ（当日来た人がどの窓口か迷わないように）
    var AL = ROWS.join(""), parts = P.parts;
    parts.forEach(function (pt, i) {
      var us = U.slice(pt[0], pt[1]), ps = [].concat.apply([], us.map(function (u) { return u.people; })), label;
      if (useRow) {
        var a = i ? us[0].key : 0, b = i < parts.length - 1 ? U[parts[i + 1][0]].key - 1 : 9;
        label = a === b ? RN[a] + "行" : b === a + 1 ? RN[a] + "・" + RN[b] + "行" : RN[a] + "〜" + RN[b] + "行";
      } else {
        var s = i ? AL.indexOf(us[0].key) : 0, e = i < parts.length - 1 ? AL.indexOf(U[parts[i + 1][0]].key) - 1 : AL.length - 1;
        label = s === e ? AL[s] : AL[s] + "〜" + AL[e];
      }
      out.push({ label: label, people: ps });
    });
    if (noK.length) out[out.length - 1].people = out[out.length - 1].people.concat(noK);   // ふりがなの無い人は最後の窓口の後ろに
    return { desks: out, noKana: noK.length, unit: useRow ? "row" : "char" };
  }
  var api = { hira: hira, head: head, row: row, parse: parse, sort: sort, partition: partition, desks: desks };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Uketsuke = api;
})(this);
