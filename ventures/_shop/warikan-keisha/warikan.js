/* 傾斜つき割り勘と集金表：計算の中身（ブラウザと Node の両方で動く。データは送信・保存しない） */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  function num(v) { var s = nfkc(v).replace(/[,円¥\s]/g, ""); if (!/^-?\d+(\.\d+)?$/.test(s)) return null; return parseFloat(s); }

  // 区分の書式：1行に「区分：倍率」または「区分：固定 金額」（例：上司：1.5／幹事：固定 0）
  function parseGroups(text) {
    var out = [], err = [];
    String(text || "").split(/\r?\n/).forEach(function (line, i) {
      line = nfkc(line).trim(); if (!line || line.charAt(0) === "#") return;
      var m = line.match(/^(.+?)\s*[:：]\s*(固定|定額)?\s*([0-9.,]+)\s*(円|倍)?$/);
      if (!m) { err.push((i + 1) + "行目「" + line + "」"); return; }
      var v = num(m[3]); if (v === null) { err.push((i + 1) + "行目「" + line + "」"); return; }
      var fixed = !!m[2] || m[4] === "円";
      out.push({ name: m[1].trim(), mode: fixed ? "fixed" : "weight", value: v });
    });
    return { groups: out, errors: err };
  }
  // 参加者：1行に「名前,区分」「名前　区分」または名前だけ（区分は先頭の区分）
  function parsePeople(text, groups) {
    var names = groups.map(function (g) { return g.name; }), out = [], unknown = [];
    String(text || "").replace(/^\ufeff/, "").split(/\r?\n/).forEach(function (line) {
      var raw = nfkc(line).trim(); if (!raw) return;
      if (!out.length && !unknown.length && /^(名前|氏名|お名前|参加者|参加者名)\s*([,\t，]|$)/.test(raw)) return;   // CSV の見出しの行（2026-12-19）
      var name = raw, g = "";
      var cols = raw.split(/\s*[,\t，]\s*/).filter(Boolean);
      if (cols.length >= 2) { name = cols[0]; g = cols[1]; }
      else { var m = raw.match(/^(.+?)[\s　]+(\S+)$/); if (m && names.indexOf(m[2]) >= 0) { name = m[1]; g = m[2]; } }
      if (g && names.indexOf(g) < 0) { unknown.push(raw); g = ""; }
      out.push({ name: name.trim(), group: g || names[0] || "" });
    });
    return { people: out, unknown: unknown };
  }

  function roundTo(x, unit, mode) {
    if (!unit || unit <= 1) unit = 1;
    var q = x / unit;
    var r = mode === "down" ? Math.floor(q + 1e-9) : mode === "nearest" ? Math.round(q) : Math.ceil(q - 1e-9);
    return r * unit;
  }

  // 計算。返り値：{ok, error, perGroup:{name:amount}, people:[{name,group,amount}], collected, total, diff}
  function calc(total, groups, people, opt) {
    opt = opt || {};
    total = Math.round(total);
    if (!(total > 0)) return { ok: false, error: "合計金額を入れてください" };
    if (!people.length) return { ok: false, error: "参加者を入れてください" };
    var byName = {}; groups.forEach(function (g) { byName[g.name] = g; });
    var fixedSum = 0, W = 0;
    people.forEach(function (p) { var g = byName[p.group] || groups[0]; if (g.mode === "fixed") fixedSum += g.value; else W += g.value; });
    var rest = total - fixedSum;
    if (rest < 0) return { ok: false, error: "固定の金額の合計（" + fixedSum + "円）が、合計金額を超えています" };
    if (W <= 0 && rest > 0) return { ok: false, error: "倍率で払う人がいません（全員が固定の金額です）。固定の金額の合計は " + fixedSum + " 円です" };
    var base = W > 0 ? rest / W : 0, perGroup = {};
    groups.forEach(function (g) { perGroup[g.name] = g.mode === "fixed" ? g.value : roundTo(base * g.value, opt.unit, opt.mode); });
    var list = people.map(function (p) { var g = byName[p.group] || groups[0]; return { name: p.name, group: g.name, amount: perGroup[g.name], adjusted: false }; });
    var collected = list.reduce(function (s, p) { return s + p.amount; }, 0), diff = collected - total, warn = "";
    if (opt.adjustIndex != null && opt.adjustIndex >= 0 && list[opt.adjustIndex] && diff !== 0) {
      var a = list[opt.adjustIndex]; a.amount -= diff; a.adjusted = true;
      if (a.amount < 0) warn = a.name + " さんの金額がマイナスになります。端数の単位を小さくするか、調整する人を変えてください";
      collected = total; diff = 0;
    }
    return { ok: true, total: total, base: base, perGroup: perGroup, people: list, collected: collected, diff: diff, warn: warn };
  }

  function toCsv(rows) {
    return "﻿" + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n") + "\r\n";
  }
  var DEFAULT_GROUPS = "一般：1\n上司・先輩：1.5\nお酒を飲まない：0.7\n途中参加：0.5\n幹事：固定 0";
  var api = { parseGroups: parseGroups, parsePeople: parsePeople, roundTo: roundTo, calc: calc, toCsv: toCsv, num: num, DEFAULT_GROUPS: DEFAULT_GROUPS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Warikan = api;
})(this);
