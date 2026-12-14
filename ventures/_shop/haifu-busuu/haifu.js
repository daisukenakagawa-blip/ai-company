/* 町内会の班別 配布部数表と回覧順：中身（ブラウザと Node の両方で動く。データは送信しない） */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  function clean(s) { return nfkc(s).replace(/[\s　]+/g, " ").trim(); }
  function parseLine(line) {
    var out = [], f = "", q = false;
    for (var i = 0; i < line.length; i++) {
      var c = line.charAt(i);
      if (q) { if (c === '"') { if (line.charAt(i + 1) === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === "," || c === "\t") { out.push(f); f = ""; }
      else f += c;
    }
    out.push(f); return out.map(clean);
  }
  function find(h, re) { for (var i = 0; i < h.length; i++) if (re.test(h[i].replace(/ /g, ""))) return i; return -1; }
  var NO = /^(×|x|✕|不要|なし|無|辞退|空き家|空家|配布不要|0|いいえ|no)$/i;

  // 名簿：見出しで列を決める（班・世帯名は必須。住所・役・配布は任意）
  function parse(text) {
    var lines = String(text || "").replace(/^﻿/, "").split(/\r\n|\r|\n/).filter(function (l) { return l.trim() !== ""; });
    if (!lines.length) return { rows: [], bad: [], err: "empty" };
    var h = parseLine(lines[0]);
    var col = {
      han: find(h, /^(班|組|班名|組名|班番号|組番号|隣組|地区|ブロック)$/),
      name: find(h, /^(世帯名|世帯主|氏名|名前|お名前|世帯|戸主|家)$/),
      addr: find(h, /^(住所|番地|所在地|住居表示)$/),
      role: find(h, /^(役|役職|係|役員)$/),
      dist: find(h, /^(配布|配付|配る|対象|回覧|会員)$/)
    };
    if (col.han < 0 || col.name < 0) return { rows: [], bad: [], err: "header", headers: h };
    var rows = [], bad = [];
    lines.slice(1).forEach(function (l, i) {
      var c = parseLine(l);
      var han = c[col.han] || "", name = c[col.name] || "";
      if (!han || !name) { bad.push(i + 2); return; }
      rows.push({ han: han, name: name, addr: col.addr >= 0 ? c[col.addr] || "" : "", role: col.role >= 0 ? c[col.role] || "" : "", excluded: col.dist >= 0 && NO.test(c[col.dist] || ""), order: i });
    });
    return { rows: rows, bad: bad, col: col };
  }

  // 配布物：1行に「名前 単位 数」。単位は 世帯 か 班（例：「広報誌 世帯 1」「回覧板 班 1」）
  function parseItems(text) {
    var items = [], bad = [];
    String(text || "").split(/\r\n|\r|\n/).forEach(function (l) {
      var s = clean(l); if (!s) return;
      var m = s.match(/^(.+?)[ ,、](世帯|班|組)(?:ごと|あたり|毎)?[ ,、]?(\d+)(?:部|冊|枚|個)?$/);
      if (!m) { bad.push(s); return; }
      items.push({ name: m[1].trim(), per: m[2] === "世帯" ? "household" : "han", n: parseInt(m[3], 10) });
    });
    return { items: items, bad: bad };
  }

  // 自然な並び（1班・2班・10班、1-2・1-10）
  function natKey(s) { return nfkc(s).replace(/\d+/g, function (d) { return ("0000000000" + d).slice(-10); }); }
  function natCmp(a, b) { a = natKey(a); b = natKey(b); return a < b ? -1 : a > b ? 1 : 0; }

  // 集計。opt = { spare: 班ごとの予備の部数, order: "list"|"addr", leaderFirst: bool }
  function calc(rows, items, opt) {
    opt = opt || {};
    var spare = Math.max(0, parseInt(opt.spare, 10) || 0);
    var byHan = {}, hans = [];
    rows.forEach(function (r) { if (!byHan[r.han]) { byHan[r.han] = []; hans.push(r.han); } byHan[r.han].push(r); });
    if (opt.sortHan !== false) hans.sort(natCmp);
    var table = hans.map(function (h) {
      var all = byHan[h], act = all.filter(function (r) { return !r.excluded; });
      var counts = items.map(function (it) { return it.per === "household" ? act.length * it.n + (act.length ? spare : 0) : (act.length ? it.n : 0); });
      var route = act.slice();
      if (opt.order === "addr") route.sort(function (a, b) { return natCmp(a.addr || "", b.addr || "") || a.order - b.order; });
      else route.sort(function (a, b) { return a.order - b.order; });
      if (opt.leaderFirst) {
        var li = -1; for (var i = 0; i < route.length; i++) if (/班長|組長/.test(route[i].role)) { li = i; break; }
        if (li > 0) route = route.slice(li).concat(route.slice(0, li)); // 班長から始めて、名簿の順に一巡
      }
      var leader = act.filter(function (r) { return /班長|組長/.test(r.role); }).map(function (r) { return r.name; });
      return { han: h, households: act.length, excluded: all.length - act.length, counts: counts, route: route, leader: leader, excludedNames: all.filter(function (r) { return r.excluded; }).map(function (r) { return r.name; }) };
    });
    var total = { households: 0, excluded: 0, counts: items.map(function () { return 0; }) };
    table.forEach(function (t) { total.households += t.households; total.excluded += t.excluded; t.counts.forEach(function (c, i) { total.counts[i] += c; }); });
    return { table: table, total: total, items: items, spare: spare };
  }

  function toCsv(rows) {
    return "﻿" + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n") + "\r\n";
  }
  var api = { parse: parse, parseItems: parseItems, calc: calc, natCmp: natCmp, toCsv: toCsv };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Haifu = api;
})(this);
