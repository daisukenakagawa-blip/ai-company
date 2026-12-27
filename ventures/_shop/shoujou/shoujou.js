/* 賞状・修了証の名前入れ一括印刷：中身（ブラウザと Node の両方で動く。データは送信しない） */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  function clean(s) { return nfkc(s).replace(/[\s　]+/g, " ").trim(); }

  // 用紙（mm）。縦書きは用紙を横向き、横書きは縦向きで使う
  var PAPER = { A4: [297, 210], B5: [257, 182], B4: [364, 257], A3: [420, 297] };
  function sheetSize(paper, vertical) {
    var p = PAPER[paper] || PAPER.A4;
    return vertical ? { w: p[0], h: p[1] } : { w: p[1], h: p[0] };
  }

  // 漢数字（整数は 十・百・千 の位取り、1万以上は1字ずつ。小数点は「・」）
  var D = "〇一二三四五六七八九";
  function intKanji(s) {
    s = s.replace(/^0+(?=\d)/, "");
    var n = parseInt(s, 10);
    if (s.length > 4 || isNaN(n)) return s.split("").map(function (c) { return D[+c]; }).join("");
    if (n === 0) return "〇";
    var units = ["千", "百", "十", ""], out = "", ds = ("0000" + n).slice(-4);
    for (var i = 0; i < 4; i++) {
      var d = +ds[i]; if (!d) continue;
      out += (d === 1 && i < 3 ? "" : D[d]) + units[i];
    }
    return out;
  }
  function toKanji(s) {
    return nfkc(s).replace(/\d+(?:\.\d+)?/g, function (m) {
      var p = m.split(".");
      return intKanji(p[0]) + (p[1] != null ? "・" + p[1].split("").map(function (c) { return D[+c]; }).join("") : "");
    });
  }

  // 名簿の読み込み。1行目が見出しなら列の名前として使う。見出しが無ければ1列目を氏名とみなす
  function parseCsvLine(line) {
    var out = [], f = "", q = false;
    for (var i = 0; i < line.length; i++) {
      var c = line.charAt(i);
      if (q) { if (c === '"') { if (line.charAt(i + 1) === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === "," || c === "\t") { out.push(f); f = ""; }
      else f += c;
    }
    out.push(f);
    return out.map(function (x) { return x.trim(); });
  }
  var NAME_RE = /^(氏名|名前|お名前|なまえ|受賞者|修了者|フルネーム|児童名|生徒名|選手名)$/;
  function parseRoster(text) {
    var lines = String(text || "").replace(/^﻿/, "").split(/\r\n|\r|\n/).filter(function (l) { return l.trim() !== ""; });
    if (!lines.length) return { headers: [], rows: [], nameCol: -1 };
    var first = parseCsvLine(lines[0]).map(function (h) { return clean(h); });
    var nameCol = -1;
    for (var i = 0; i < first.length; i++) if (NAME_RE.test(first[i].replace(/ /g, ""))) { nameCol = i; break; }
    var hasHeader = nameCol >= 0;
    var headers = hasHeader ? first : first.map(function (_, j) { return j === 0 ? "氏名" : "列" + (j + 1); });
    if (!hasHeader) nameCol = 0;
    var rows = [];
    lines.slice(hasHeader ? 1 : 0).forEach(function (l) {
      var c = parseCsvLine(l);
      var name = clean(c[nameCol] || "");
      if (!name) return;
      var rec = {};
      headers.forEach(function (h, j) { rec[h] = clean(c[j] || ""); });
      rec["氏名"] = name;
      rows.push(rec);
    });
    return { headers: headers, rows: rows, nameCol: nameCol, hasHeader: hasHeader };
  }

  // {見出し} を名簿の値に置き換える。見つからない見出しは missing に入れる
  function fill(tpl, rec, missing) {
    return String(tpl || "").replace(/[{｛]([^{}｛｝]+)[}｝]/g, function (m, k) {
      k = clean(k);
      if (Object.prototype.hasOwnProperty.call(rec, k)) return rec[k];
      if (missing && missing.indexOf(k) < 0) missing.push(k);
      return "";
    });
  }

  // 氏名の文字の大きさ（mm）。名前が長いと縮める。avail＝使える長さ（mm）
  function fitSize(text, base, avail, min) {
    var n = Array.from(String(text || "")).length;
    if (!n) return base;
    var s = Math.min(base, avail / (n * 1.12));
    return Math.max(min || 0, Math.round(s * 10) / 10);
  }

  // 1枚分の中身（印刷の文字列）を作る
  function sheet(rec, o, missing) {
    var conv = function (s) { s = clean(s); return o.vertical && o.kanji ? toKanji(s) : s; };
    var head = String(o.head || "").split(/\n/).map(function (l) { return conv(fill(l, rec, missing)); }).filter(Boolean);
    var body = conv(fill(o.body, rec, missing).replace(/\n+/g, " "));
    var name = clean(rec["氏名"]);
    return {
      title: clean(o.title),
      head: head,
      name: name,
      honor: clean(o.honor),
      body: body,
      date: conv(o.date),
      giver: String(o.giver || "").split(/\n/).map(function (l) { return conv(l); }).filter(Boolean)
    };
  }

  var PRESETS = {
    "賞状": { title: "賞状", head: "{種目}\n{順位}", body: "あなたは第○回○○大会において頭書の成績をおさめられました よってここにこれを賞します", honor: "殿" },
    "修了証": { title: "修了証", head: "", body: "あなたは○○講座の全課程を修了されたことをここに証します", honor: "殿" },
    "感謝状": { title: "感謝状", head: "", body: "あなたは永年にわたり本会の活動に尽力され その発展に大きく貢献されました ここに深く感謝の意を表します", honor: "様" },
    "表彰状": { title: "表彰状", head: "{賞}", body: "あなたは本年度の活動において 他の模範となる成果をあげられました よってここにこれを表彰します", honor: "殿" },
    // 2026-12-26：卒業・年度末（2〜3月）の教室・習い事・スポーツ少年団向け
    "卒業証書（教室・習い事）": { title: "卒業証書", head: "", body: "あなたは本教室において所定の課程を修め 卒業されたことをここに証します", honor: "殿" },
    "皆勤賞": { title: "皆勤賞", head: "", body: "あなたは本年度 一日も休むことなく練習に励まれました その努力をたたえ ここに賞します", honor: "殿" },
    // 2026-12-27：校内マラソン・持久走大会（1〜2月）。名簿の見出し「部門・賞・タイム」（マラソン大会の順位表の入賞者 CSV と同じ）
    "マラソン大会・記録会の入賞": { title: "賞状", head: "{部門}\n{賞}", body: "あなたは第○回○○マラソン大会において 記録 {タイム} で頭書の成績をおさめられました よってここにこれを賞します", honor: "殿" },
    // 2026-12-28：新年会・社内レクのボウリング大会（1月）。名簿の見出し「名前・賞」（ボウリング大会の成績表の賞の一覧 CSV と同じ）
    "ゴルフコンペの入賞": { title: "賞状", head: "{賞}", body: "あなたは○○ゴルフコンペにおいて 頭書の成績をおさめられました よってここにこれを賞します", honor: "殿" },
    "ボウリング大会の入賞": { title: "賞状", head: "{賞}", body: "あなたは○○ボウリング大会において 頭書の成績をおさめられました よってここにこれを賞します", honor: "殿" }
  };

  var api = { PAPER: PAPER, sheetSize: sheetSize, toKanji: toKanji, intKanji: intKanji, parseRoster: parseRoster, fill: fill, fitSize: fitSize, sheet: sheet, PRESETS: PRESETS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Shoujou = api;
})(this);
