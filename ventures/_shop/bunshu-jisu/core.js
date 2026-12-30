/* 卒業文集の原稿の字数チェック：原稿の切り分け・原稿用紙への流し込み（行頭の句読点のぶら下げ）・字数・注意・名簿との突き合わせ・ページの割り付け・CSV。
   ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  function trim(s) { return String(s == null ? "" : s).replace(/^[\s\u3000]+|[\s\u3000]+$/g, ""); }
  function nameKey(s) { return nfkc(s).replace(/[\s\u3000・]+/g, ""); }
  // 原稿の切り分け。「■名前」「◆名前」「【名前】」だけの行で新しい人。その次の「題名：〜」「題：〜」の行は題名
  function split(text) {
    var lines = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n"), out = [], cur = null, pre = [];
    lines.forEach(function (ln) {
      var m = ln.match(/^[\s\u3000]*(?:[■◆●]\s*(.+?)|【([^】]+)】)[\s\u3000]*$/);
      if (m) { cur = { name: trim(m[1] || m[2]), title: "", body: [] }; out.push(cur); return; }
      if (!cur) { pre.push(ln); return; }
      var t = ln.match(/^[\s\u3000]*(?:題名|題|タイトル)[\s\u3000]*[:：][\s\u3000]*(.*)$/);
      if (t && !cur.title && !cur.body.some(function (x) { return trim(x); })) { cur.title = trim(t[1]); return; }
      cur.body.push(ln);
    });
    out.forEach(function (r) { while (r.body.length && !trim(r.body[0])) r.body.shift(); while (r.body.length && !trim(r.body[r.body.length - 1])) r.body.pop(); r.body = r.body.join("\n"); });
    return { list: out, before: pre.filter(function (x) { return trim(x); }).length };
  }
  var HANG = "、。，．,.」』）〕］｝〉》】!?！？"; // 行頭に来たら前の行の外にぶら下げる
  var SMALL = "ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶー";
  function isHalfAN(c) { return /^[A-Za-z0-9]$/.test(c); }
  // 原稿用紙に流し込む。o.cols：1行の字数、o.halfPair：半角英数字は2字で1マス、o.hang：句読点のぶら下げ
  // 戻り値 { rows:[[マスの文字…]…], chars:空白と改行を除く字数 }
  function flow(body, o) {
    o = o || {}; var cols = Math.max(5, +o.cols || 20), rows = [], chars = 0;
    String(body || "").replace(/\r\n?/g, "\n").split("\n").forEach(function (para) {
      var row = [], cs = Array.from(para.replace(/[ \t]+$/, ""));
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i];
        if (!/[\s\u3000]/.test(c)) chars++;
        if (o.halfPair !== false && isHalfAN(c) && isHalfAN(cs[i + 1] || "")) { c = c + cs[i + 1]; i++; chars++; }
        if (c === "」" && row.length && row[row.length - 1] === "。") { row[row.length - 1] = "。」"; continue; }
        if (row.length === cols) {
          if (o.hang !== false && HANG.indexOf(c) >= 0) { row.push(c); rows.push(row); row = []; continue; }   // ぶら下げ（マスの外）
          rows.push(row); row = [];
        }
        row.push(c);
      }
      if (row.length || !cs.length) rows.push(row);
      else if (!rows.length) rows.push([]);
    });
    return { rows: rows, chars: chars };
  }
  function brackets(s) {
    var P = { "「": "」", "『": "』", "（": "）", "(": ")" }, warn = [];
    Object.keys(P).forEach(function (a) {
      var b = P[a], na = s.split(a).length - 1, nb = s.split(b).length - 1;
      if (na !== nb) warn.push("「" + a + "」が " + na + " 個、「" + b + "」が " + nb + " 個（閉じ忘れ・開き忘れ？）");
    });
    return warn;
  }
  // 注意：半角カタカナ・機種依存文字・かっこの対応・句読点の重なり・「!?」の半角
  function notes(body) {
    var w = [], s = String(body || "");
    if (/[\uFF61-\uFF9F]/.test(s)) w.push("半角カタカナがあります（全角に）");
    var dep = s.match(/[\u2460-\u24FF\u2160-\u217F\u3200-\u33FF]/g);
    if (dep) w.push("丸数字・ローマ数字・㈱ などの記号があります（" + Array.from(new Set(dep)).slice(0, 5).join("") + "）。印刷所によっては使えません");
    w = w.concat(brackets(s));
    if (/[、。]{2,}/.test(s.replace(/。」/g, "」"))) w.push("「、」「。」が続いている所があります");
    if (/[!?]/.test(s)) w.push("半角の「!」「?」があります（全角の「！」「？」に）");
    if (/\t/.test(s)) w.push("タブの文字があります");
    return w;
  }
  // 1人分を調べる。o.cols・o.lines（1枚の行数）・o.sheets（上限の枚数）・o.minRate（下限の割合 0〜1）・o.headLines（題名と名前に使う行）
  function check(rec, o) {
    o = o || {};
    var f = flow(rec.body, o), per = Math.max(1, +o.lines || 20), head = Math.max(0, +o.headLines || 0);
    var used = f.rows.length + head, max = Math.round((+o.sheets || 0) * per), min = Math.ceil(max * (+o.minRate || 0));
    var st = "OK", diff = 0, w = notes(rec.body);
    if (!trim(rec.body)) { st = "空"; w.unshift("本文がありません"); }
    else if (max && used > max) { st = "多い"; diff = used - max; }
    else if (min && used < min) { st = "少ない"; diff = min - used; }
    if (o.needTitle && !rec.title) w.push("題名がありません");
    return { name: rec.name, title: rec.title, chars: f.chars, rows: f.rows, lines: used, sheets: Math.ceil(used / per * 100) / 100, sheetsUp: Math.ceil(used / per), status: st, diff: diff, max: max, min: min, notes: w };
  }
  // 1文字違い（置き換え・抜け・多い）
  function near1(a, b) {
    a = Array.from(a); b = Array.from(b); if (Math.abs(a.length - b.length) > 1 || !a.length || !b.length) return false;
    var i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return e + (a.length - i) + (b.length - j) <= 1;
  }
  // 名簿（1行1人。「3組 山田 花子」「3,12,山田花子」も可：最後の欄を名前に）と突き合わせる
  function roster(text) {
    return String(text || "").replace(/\r\n?/g, "\n").split("\n").map(function (l) {
      var p = l.split(/[,\t，]/).map(trim).filter(Boolean); if (!p.length) return null;
      var nm = p.length > 1 ? p[p.length - 1] : p[0].replace(/^\d+[組年]?\s*(?:\d+番?)?\s*/, "");
      return { label: p.length > 1 ? p.slice(0, -1).join(" ") : "", name: trim(nm) };
    }).filter(function (x) { return x && x.name && !/^(名前|氏名)$/.test(x.name); });
  }
  function match(recs, ros) {
    var have = {}, dup = [], miss = [], unknown = [], cand = {};
    recs.forEach(function (r) { var k = nameKey(r.name); if (have[k]) dup.push(r.name); have[k] = (have[k] || 0) + 1; });
    var inRos = {}; ros.forEach(function (x) { inRos[nameKey(x.name)] = x; });
    ros.forEach(function (x) { if (!have[nameKey(x.name)]) miss.push(x.name); });
    if (ros.length) recs.forEach(function (r) {
      var k = nameKey(r.name); if (inRos[k]) return; unknown.push(r.name);
      var c = ros.filter(function (x) { return near1(k, nameKey(x.name)); }).map(function (x) { return x.name; });
      if (c.length) cand[r.name] = c;
    });
    return { dup: Array.from(new Set(dup)), missing: miss, unknown: unknown, candidates: cand };
  }
  // 並べる順：名簿の順（名簿にない人は後ろ）か、原稿の順
  function order(results, ros, by) {
    if (by !== "roster" || !ros.length) return results.slice();
    var pos = {}; ros.forEach(function (x, i) { var k = nameKey(x.name); if (!(k in pos)) pos[k] = i; });
    return results.map(function (r, i) { return { r: r, i: i }; }).sort(function (a, b) {
      var pa = pos[nameKey(a.r.name)], pb = pos[nameKey(b.r.name)]; pa = pa == null ? 1e9 + a.i : pa; pb = pb == null ? 1e9 + b.i : pb; return pa - pb;
    }).map(function (x) { return x.r; });
  }
  // ページの割り付け：1人 何ページ（1ページの行数で切り上げ、最低 o.minPages）、o.start から通し番号。o.even：1人を見開き（偶数ページ）から始める
  function assign(results, o) {
    o = o || {}; var pp = Math.max(1, +o.pageLines || 20), p = Math.max(1, Math.floor(+o.start || 1)), minP = Math.max(1, Math.floor(+o.minPages || 1));
    return results.map(function (r) {
      var n = Math.max(minP, Math.ceil(Math.max(1, r.lines) / pp)), blank = 0;
      if (o.even && p % 2 === 1) { p++; blank = 1; }
      var a = { from: p, to: p + n - 1, pages: n, blankBefore: blank }; p += n; return a;
    });
  }
  function csvCell(s) { s = String(s == null ? "" : s); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function toCSV(rows) { return "\uFEFF" + rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n") + "\r\n"; }
  var api = { split: split, flow: flow, notes: notes, check: check, near1: near1, roster: roster, match: match, order: order, assign: assign, toCSV: toCSV, nameKey: nameKey };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Bunshu = api;
})(this);
