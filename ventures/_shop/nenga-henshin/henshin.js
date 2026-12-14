/* 年賀状の返信チェック：照合の中身（ブラウザと Node の両方で動く。データは送信しない） */
(function (root) {
  "use strict";

  // 敬称・添え書き（名前の後ろ）
  var HONOR = /(御一同様|ご一同様|ご家族様|御家族様|ご一家|御一家|一同|様方|さま|サマ|様|さん|殿|御中|先生|君|くん|ちゃん)+$/;
  // 異体字・旧字（名字によく出るもの。照合のときだけ揃える。表示は元のまま）
  var ITAIJI = {
    "髙": "高", "﨑": "崎", "嵜": "崎", "邊": "辺", "邉": "辺", "澤": "沢", "濱": "浜", "濵": "浜", "廣": "広", "國": "国",
    "德": "徳", "櫻": "桜", "龍": "竜", "齋": "斎", "齊": "斉", "藏": "蔵", "冨": "富", "槇": "槙", "眞": "真", "惠": "恵",
    "實": "実", "與": "与", "圓": "円", "嶋": "島", "嶌": "島", "瀨": "瀬", "壽": "寿", "黑": "黒",
    "淺": "浅", "條": "条", "萬": "万", "曾": "曽", "埜": "野", "峯": "峰", "籠": "篭", "會": "会", "傳": "伝", "繪": "絵",
    "增": "増", "曉": "暁", "檜": "桧", "亞": "亜", "榮": "栄", "淸": "清", "靜": "静", "爲": "為",
    "來": "来", "驛": "駅", "總": "総", "禮": "礼", "樂": "楽", "邨": "村"
  };
  var SEP = /[・、，,／\/＆&＋+]|\s{2,}/; // 連名の区切り

  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  function stripSpace(s) { return s.replace(/[\s　]+/g, ""); }
  function foldItaiji(s) { var o = ""; for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += ITAIJI[c] || c; } return o; }
  function kataToHira(s) { return s.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }

  // 照合用の名前（空白・敬称を除き、旧字をそろえる）
  function key(s, noFold) {
    s = stripSpace(nfkc(s)).replace(/[()（）「」【】]/g, "");
    var prev; do { prev = s; s = s.replace(HONOR, ""); } while (s !== prev && s.length);
    return kataToHira(noFold ? s : foldItaiji(s));
  }
  function exactKey(s) { // 旧字をそろえない（表記ゆれの区別に使う）
    s = stripSpace(nfkc(s));
    var prev; do { prev = s; s = s.replace(HONOR, ""); } while (s !== prev && s.length);
    return s;
  }

  // 住所録の1人分：{ id, name, sei, mei, renmei:[名…], row }
  function bookPerson(id, f, row) {
    var sei = key(f.sei || ""), mei = key(f.mei || "");
    var full = f.name ? f.name : (String(f.sei || "") + " " + String(f.mei || ""));
    var nm = nfkc(full).trim().replace(/[\s　]+/g, " ");
    if (!sei && nm) { var sp = nm.split(" "); if (sp.length >= 2) { sei = key(sp[0]); mei = key(sp.slice(1).join("")); } }
    var renmei = [];
    String(f.renmei || "").split(SEP).forEach(function (r) { var k = key(r); if (k) renmei.push(k.indexOf(sei) === 0 && sei ? k.slice(sei.length) : k); });
    var fullKey = key(nm);
    // 旧字をそろえない形（「字の違いあり」の判定に使う）
    var seiRaw = f.sei ? key(f.sei, 1) : (nm.split(" ").length >= 2 ? key(nm.split(" ")[0], 1) : "");
    var raw = [key(nm, 1)];
    String(f.renmei || "").split(SEP).forEach(function (r) { var k = key(r, 1); if (k) raw.push(seiRaw && k.indexOf(seiRaw) !== 0 ? seiRaw + k : k); });
    return { id: id, name: nm, sei: sei, mei: mei, fullKey: fullKey, exact: exactKey(nm), renmei: renmei, raw: raw, row: row || null };
  }

  // 届いた1枚分の行を、名前の候補（姓・名の組）に分ける。例「山田太郎・花子 様」→ 山田太郎, 山田花子
  function splitReceived(line, surnames) {
    var raw = nfkc(line).trim();
    if (!raw) return null;
    var parts = raw.split(SEP).map(function (p) { return p.trim(); }).filter(Boolean);
    var first = parts[0] || raw;
    var firstKey = key(first);
    // 名字を推定：住所録の名字のうち、先頭に一致する最も長いもの。無ければ空白の前
    var sei = "";
    for (var i = 0; i < surnames.length; i++) { var s = surnames[i]; if (s && firstKey.indexOf(s) === 0 && s.length > sei.length && s.length < firstKey.length) sei = s; }
    if (!sei) { var sp = nfkc(first).trim().split(/[\s　]+/); if (sp.length >= 2) sei = key(sp[0]); }
    var names = [firstKey];
    for (var j = 1; j < parts.length; j++) {
      var k = key(parts[j]); if (!k) continue;
      names.push(sei && k.indexOf(sei) !== 0 ? sei + k : k);
    }
    var seiRaw = ""; var fr = key(first, 1);
    if (sei) seiRaw = fr.slice(0, sei.length);
    var rawNames = [fr];
    for (var m = 1; m < parts.length; m++) { var kr = key(parts[m], 1); if (kr) rawNames.push(seiRaw && kr.indexOf(seiRaw) !== 0 && key(parts[m]).indexOf(sei) !== 0 ? seiRaw + kr : kr); }
    return { line: raw, names: names, rawNames: rawNames, sei: sei, exact: exactKey(first) };
  }

  // 照合。book：bookPerson の配列、received：文字列の配列
  // 戻り値：{ needReply:[…], unsure:[…], both:[…], notReceived:[…] }
  function match(book, received) {
    var surnames = []; var seen = {};
    book.forEach(function (p) { if (p.sei && !seen[p.sei]) { seen[p.sei] = 1; surnames.push(p.sei); } });
    var byFull = {};
    book.forEach(function (p) {
      var add = function (k) { if (!k) return; (byFull[k] = byFull[k] || []).push(p); };
      add(p.fullKey); if (p.sei && p.mei) add(p.sei + p.mei);
      p.renmei.forEach(function (g) { add(p.sei ? p.sei + g : g); });
    });
    var got = {}; var out = { needReply: [], unsure: [], both: [], notReceived: [] };
    received.forEach(function (line, i) {
      var r = splitReceived(line, surnames); if (!r) return;
      var hits = []; var hitIds = {};
      r.names.forEach(function (n) { (byFull[n] || []).forEach(function (p) { if (!hitIds[p.id]) { hitIds[p.id] = 1; hits.push(p); } }); });
      if (hits.length) {
        // 旧字をそろえないと一致しない＝字の違いあり（はがきの宛名を書くときに注意）
        var yure = !hits.some(function (p) { return r.rawNames.some(function (n) { return p.raw.indexOf(n) >= 0; }); });
        hits.forEach(function (p) { got[p.id] = 1; });
        out.both.push({ line: r.line, people: hits.map(function (p) { return p.name; }), yure: yure, no: i + 1 });
        return;
      }
      // 名字だけ一致 → 要確認（同じ名字の人が住所録にいる）
      var same = r.sei ? book.filter(function (p) { return p.sei === r.sei; }) : [];
      if (!same.length && !r.sei) same = book.filter(function (p) { return p.sei && r.names[0].indexOf(p.sei) === 0; });
      if (same.length) out.unsure.push({ line: r.line, candidates: same.map(function (p) { return p.name; }), no: i + 1 });
      else out.needReply.push({ line: r.line, no: i + 1 });
    });
    book.forEach(function (p) { if (!got[p.id]) out.notReceived.push(p); });
    return out;
  }

  // 見出しから列を推定
  function guessColumns(headers) {
    var h = headers.map(function (x) { return stripSpace(nfkc(x)); });
    var find = function (re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; };
    return {
      name: find(/^(氏名|名前|お名前|宛名|フルネーム|名前\(漢字\)|氏名\(漢字\))$/),
      sei: find(/^(姓|苗字|名字|氏)$/),
      mei: find(/^(名|下の名前)$/),
      renmei: find(/^(連名|連名1|家族|同居)/),
      sent: find(/(送付|出した|今年|年賀|発送|送る|印)/)
    };
  }
  function truthy(v) { v = stripSpace(nfkc(v)); return !!v && !/^(0|×|x|X|-|ー|なし|無|いいえ|no|false|喪中)$/i.test(v); }

  // CSV を作る（BOM 付き UTF-8 で Excel でも文字化けしない）
  function toCsv(rows) {
    return "﻿" + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n") + "\r\n";
  }

  // CSV の読み込み（簡易パーサー、引用符対応）
  function parseCsv(text) {
    var rows = [], row = [], f = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (q) { if (c === '"') { if (text.charAt(i + 1) === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === "," || c === "\t") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text.charAt(i + 1) === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
      else f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ""; }); });
  }
  function decodeBytes(buf) {
    var u8 = new Uint8Array(buf);
    if (u8[0] === 0xef && u8[1] === 0xbb && u8[2] === 0xbf) return new TextDecoder("utf-8").decode(u8.subarray(3));
    var t = new TextDecoder("utf-8").decode(u8);
    if (t.indexOf("�") < 0) return t;
    try { return new TextDecoder("shift_jis").decode(u8); } catch (e) { return t; }
  }

  // 表示・保存用：後ろの敬称だけ除く（空白はそのまま）
  function displayName(s) { s = nfkc(s).trim(); var prev; do { prev = s; s = s.replace(/[\s\u3000]*(御一同様|ご一同様|ご家族様|御家族様|一同|様方|さま|様|さん|殿|御中|先生)$/, ""); } while (s !== prev && s.length); return s; }


  // お年玉くじ（2026-12-15 追加）：届いた1枚の行の末尾の6桁の番号（「12組」も可）を名前から分ける
  function splitLotto(line) {
    var s = nfkc(line).trim();
    var m = s.match(/(?:^|[^\d])((?:\d{1,3}\s*組\s*)?(\d{6})(?:\s*番)?)\s*$/);
    if (!m) return { name: String(line).trim(), number: "" };
    var name = s.slice(0, s.length - m[1].length).replace(/[\s,、，\t]*(番号|お年玉|No\.?)?[\s:：,、，\t]*$/i, "").trim();
    return { name: name, number: m[2] };
  }
  // 当選番号：1行に「等級 番号 番号…」（例「1等 123456」「2等 4567」「3等 12 34」）。下何桁かで照合する
  function parseWinners(text) {
    var out = [], bad = [];
    String(text || "").split(/\r?\n/).forEach(function (l) {
      var s = nfkc(l).trim(); if (!s) return;
      var m = s.match(/^([^\d]*\d?\s*等|[^\d]+)?[\s:：、,]*(.*)$/);
      var label = (m && m[1] ? m[1] : "").replace(/[\s:：、,]+$/, "").trim();
      var nums = ((m && m[2]) || "").match(/\d+/g) || [];
      nums = nums.filter(function (n) { return n.length <= 6; });
      if (!nums.length) { bad.push(s); return; }
      nums.forEach(function (n) { out.push({ label: label || "当選", num: n }); });
    });
    return { winners: out, bad: bad };
  }
  // cards：splitLotto の結果の配列。戻り値：当選した札の一覧と、番号の無い枚数
  function checkLotto(cards, winText) {
    var w = parseWinners(winText), hits = [], noNum = 0, withNum = 0;
    cards.forEach(function (c, i) {
      if (!c.number) { noNum++; return; }
      withNum++;
      w.winners.forEach(function (x) { if (c.number.slice(-x.num.length) === x.num) hits.push({ no: i + 1, name: c.name, number: c.number, label: x.label, win: x.num }); });
    });
    return { hits: hits, noNum: noNum, withNum: withNum, winners: w.winners, bad: w.bad };
  }

  var api = { splitLotto: splitLotto, parseWinners: parseWinners, checkLotto: checkLotto, displayName: displayName, key: key, exactKey: exactKey, bookPerson: bookPerson, splitReceived: splitReceived, match: match, guessColumns: guessColumns, truthy: truthy, toCsv: toCsv, parseCsv: parseCsv, decodeBytes: decodeBytes };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Henshin = api;
})(this);
