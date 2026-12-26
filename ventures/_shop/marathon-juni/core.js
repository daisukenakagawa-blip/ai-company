/* マラソン大会・記録会の順位表：参加者のタイム（またはスタート・ゴールの時刻）から、総合と部門（学年・性別・クラスなど）ごとの順位、
   同タイムの同順位、途中棄権・欠場、入賞者、クラス（所属）ごとの完走率と平均を出す。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  function frac(d) { return d ? Math.round(parseFloat("0." + d) * 1000) : 0; }
  // タイム → 千分の1秒。dot: "ms"（12.34＝12分34秒）か "s"（12.34＝12.34秒）
  function parseTime(s, dot) {
    var mm, ms, dec = 0;
    s = clean(s).replace(/[″"]/g, ".").replace(/[′']/g, ":").replace(/\s/g, "").replace(/\.$/, "");
    if (!s) return null;
    if ((mm = s.match(/^(\d+)時間(\d{1,2})分(\d{1,2})(?:秒(\d+)?)?秒?$/))) { ms = (+mm[1] * 3600 + +mm[2] * 60 + +mm[3]) * 1000 + frac(mm[4]); dec = mm[4] ? mm[4].length : 0; }
    else if ((mm = s.match(/^(\d+)分(\d{1,2})(?:[.秒](\d+)?)?秒?$/))) { ms = (+mm[1] * 60 + +mm[2]) * 1000 + frac(mm[3]); dec = mm[3] ? mm[3].length : 0; }
    else if ((mm = s.match(/^(\d+)分$/))) { ms = +mm[1] * 60000; }
    else if ((mm = s.match(/^(\d+)秒(\d+)?$/))) { ms = +mm[1] * 1000 + frac(mm[2]); dec = mm[2] ? mm[2].length : 0; }
    else if ((mm = s.match(/^(\d+):(\d{2}):(\d{2})(?:\.(\d+))?$/))) { if (+mm[2] >= 60 || +mm[3] >= 60) return null; ms = (+mm[1] * 3600 + +mm[2] * 60 + +mm[3]) * 1000 + frac(mm[4]); dec = mm[4] ? mm[4].length : 0; }
    else if ((mm = s.match(/^(\d+):(\d{1,2})(?:\.(\d+))?$/))) { if (+mm[2] >= 60) return null; ms = (+mm[1] * 60 + +mm[2]) * 1000 + frac(mm[3]); dec = mm[3] ? mm[3].length : 0; }
    else if ((mm = s.match(/^(\d+)\.(\d{2})\.(\d{1,3})$/))) { if (+mm[2] >= 60) return null; ms = (+mm[1] * 60 + +mm[2]) * 1000 + frac(mm[3]); dec = mm[3].length; }
    else if ((mm = s.match(/^(\d+)\.(\d{1,2})$/)) && dot !== "s") { if (mm[2].length !== 2 || +mm[2] >= 60) return null; ms = (+mm[1] * 60 + +mm[2]) * 1000; }
    else if ((mm = s.match(/^(\d+)(?:\.(\d+))?秒?$/))) { ms = +mm[1] * 1000 + frac(mm[2]); dec = mm[2] ? mm[2].length : 0; }
    else return null;
    return { v: ms, dec: Math.min(dec, 3) };
  }
  // 時刻（9:05:12 / 9時5分12秒 / 9:05）→ 千分の1秒
  function parseClock(s) {
    var mm; s = clean(s).replace(/\s/g, "");
    if ((mm = s.match(/^(\d{1,2})[:時](\d{1,2})(?:[:分](\d{1,2})(?:\.(\d+))?秒?)?分?$/))) { if (+mm[2] >= 60 || (mm[3] && +mm[3] >= 60)) return null; return { v: ((+mm[1] * 60 + +mm[2]) * 60 + (+mm[3] || 0)) * 1000 + frac(mm[4]), dec: mm[4] ? Math.min(mm[4].length, 3) : 0 }; }
    return null;
  }
  function fmt(ms, dec) {
    var neg = ms < 0; ms = Math.abs(ms);
    var unit = Math.pow(10, 3 - dec), t = Math.round(ms / unit) * unit;
    var h = Math.floor(t / 3600000), m = Math.floor(t % 3600000 / 60000), s = Math.floor(t % 60000 / 1000), f = t % 1000;
    var fs = dec ? "." + String(f).padStart(3, "0").slice(0, dec) : "";
    return (neg ? "-" : "") + (h ? h + ":" + String(m).padStart(2, "0") : String(m)) + ":" + String(s).padStart(2, "0") + fs;
  }
  // 賞状用（縦書き）：1時間5分20秒・10分12秒・12秒5
  function fmtJa(ms, dec) {
    var unit = Math.pow(10, 3 - dec), t = Math.round(ms / unit) * unit;
    var h = Math.floor(t / 3600000), m = Math.floor(t % 3600000 / 60000), s = Math.floor(t % 60000 / 1000), f = t % 1000;
    return (h ? h + "時間" : "") + (h || m ? m + "分" : "") + s + "秒" + (dec ? String(f).padStart(3, "0").slice(0, dec) : "");
  }
  var DNF = /途中棄権|棄権|DNF|リタイア|完走せず|失格|DQ|DSQ/i, DNS = /欠場|欠席|DNS|不出場|見学|休み/i;
  function columns(head) {
    var m = { cats: [] };
    head.forEach(function (h, i) {
      var c = clean(h);
      if (m.bib == null && /ゼッケン|番号|No\.?$|ナンバー|bib/i.test(c)) { m.bib = i; return; }
      if (m.start == null && /スタート|出発|開始/.test(c)) { m.start = i; return; }
      if (m.goal == null && /ゴール|到着|フィニッシュ/.test(c)) { m.goal = i; return; }
      if (m.time == null && /タイム|記録|time/i.test(c)) { m.time = i; return; }
      if (m.note == null && /備考|状態|結果|棄権/.test(c)) { m.note = i; return; }
      if (m.org == null && /クラス|組|所属|チーム|学校|団体|クラブ|地区/.test(c)) { m.org = i; m.cats.push({ i: i, name: c }); return; }
      if (/学年|性別|男女|部門|種目|コース|距離|年代|年齢区分|クラス別/.test(c)) { m.cats.push({ i: i, name: c }); return; }
      if (m.name == null && /名前|氏名|選手|参加者/.test(c)) { m.name = i; return; }
    });
    if (m.name == null) m.name = [0, 1, 2].filter(function (i) { return i !== m.bib && i !== m.time && i !== m.org && !m.cats.some(function (x) { return x.i === i; }); })[0];
    return m;
  }
  function parse(rows, o) {
    o = o || {};
    var warn = [], list = [];
    if (!rows.length) return { list: list, cats: [], warn: warn };
    var m = columns(rows[0]);
    if (m.time == null && (m.start == null || m.goal == null)) warn.push("見出しに「タイム」（または「スタート」と「ゴール」）の列が見つかりません。");
    for (var r = 1; r < rows.length; r++) {
      var row = rows[r], name = clean(row[m.name]);
      if (!name) continue;
      var p = { name: name, bib: m.bib != null ? clean(row[m.bib]) : "", org: m.org != null ? clean(row[m.org]) : "", cat: {}, row: r + 1, state: "ok", t: null, dec: 0, raw: "" };
      m.cats.forEach(function (c) { p.cat[c.name] = clean(row[c.i]); });
      var note = m.note != null ? clean(row[m.note]) : "", raw = m.time != null ? clean(row[m.time]) : "";
      p.raw = raw;
      if (DNS.test(note) || DNS.test(raw)) p.state = "dns";
      else if (DNF.test(note) || DNF.test(raw)) p.state = "dnf";
      else if (m.time != null && raw) {
        var t = parseTime(raw, o.dot);
        if (t) { p.t = t.v; p.dec = t.dec; }
        else { p.state = "bad"; warn.push((r + 1) + " 行目（" + name + "）のタイム「" + raw + "」を読めないので、順位から外しました（12:34 や 12分34秒 のように書いてください）。"); }
      } else if (m.start != null && m.goal != null && clean(row[m.goal])) {
        var a = parseClock(row[m.start]), b = parseClock(row[m.goal]);
        if (a && b && b.v > a.v) { p.t = b.v - a.v; p.dec = Math.max(a.dec, b.dec); p.raw = clean(row[m.start]) + "→" + clean(row[m.goal]); }
        else { p.state = "bad"; warn.push((r + 1) + " 行目（" + name + "）のスタート・ゴールの時刻を読めないか、ゴールがスタートより前なので、順位から外しました。"); }
      } else p.state = "none";
      list.push(p);
    }
    return { list: list, cats: m.cats.map(function (c) { return c.name; }), hasOrg: m.org != null, warn: warn };
  }
  // 順位：タイムの昇順。tie="same"（同タイムは同順位 1,1,3）か "order"（表の順＝着順）
  function rank(arr, tie) {
    var fin = arr.filter(function (p) { return p.t != null && p.state === "ok"; }).slice().sort(function (a, b) { return a.t - b.t || a.row - b.row; });
    var out = [], prev = null;
    fin.forEach(function (p, i) { var rk = tie === "same" && prev && prev.t === p.t ? out[i - 1].rank : i + 1; out.push({ p: p, rank: rk }); prev = p; });
    return out;
  }
  function groupKey(p, keys) { return keys.map(function (k) { return p.cat[k] || "（空欄）"; }).join("・"); }
  // 部門ごと。keys＝部門に使う列の名前
  function groups(list, keys, tie) {
    var g = {}, order = [];
    list.forEach(function (p) { var k = keys.length ? groupKey(p, keys) : "全体"; if (!g[k]) { g[k] = []; order.push(k); } g[k].push(p); });
    order.sort(function (a, b) { return a.localeCompare(b, "ja", { numeric: true }); });
    return order.map(function (k) { var R = rank(g[k], tie); return { key: k, all: g[k], ranked: R, out: g[k].filter(function (p) { return p.state !== "ok" || p.t == null; }) }; });
  }
  // クラス（所属）ごと：完走率・平均タイム・平均順位（部門内）
  function orgStats(list, G) {
    var pos = {}; G.forEach(function (g) { g.ranked.forEach(function (x) { pos[x.p.row] = { rank: x.rank, n: g.ranked.length }; }); });
    var o = {}, order = [];
    list.forEach(function (p) {
      var k = p.org || "（空欄）"; if (!o[k]) { o[k] = { org: k, n: 0, fin: 0, sum: 0, rsum: 0, dns: 0 }; order.push(k); }
      var x = o[k]; if (p.state === "dns") { x.dns++; return; } x.n++;
      if (p.state === "ok" && p.t != null) { x.fin++; x.sum += p.t; x.rsum += pos[p.row] ? pos[p.row].rank : 0; }
    });
    return order.sort(function (a, b) { return a.localeCompare(b, "ja", { numeric: true }); }).map(function (k) { var x = o[k]; x.rate = x.n ? x.fin / x.n : 0; x.avg = x.fin ? x.sum / x.fin : null; x.ravg = x.fin ? x.rsum / x.fin : null; return x; });
  }
  var ST = { dnf: "途中棄権", dns: "欠場", bad: "読めない", none: "記録なし" };
  function csv(G, total, keys, maxDec) {
    function q(s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
    var tr = {}; (total || []).forEach(function (x) { tr[x.p.row] = x.rank; });
    var lines = [["部門", "部門の順位", "総合の順位", "ゼッケン", "名前", "所属", "タイム", "備考"].map(q).join(",")];
    G.forEach(function (g) {
      g.ranked.forEach(function (x) { lines.push([g.key, x.rank, tr[x.p.row] || "", x.p.bib, x.p.name, x.p.org, fmt(x.p.t, maxDec), ""].map(q).join(",")); });
      g.out.forEach(function (p) { lines.push([g.key, "", "", p.bib, p.name, p.org, "", ST[p.state] || ""].map(q).join(",")); });
    });
    return "\ufeff" + lines.join("\r\n") + "\r\n";
  }
  var api = { fmtJa: fmtJa, parseTime: parseTime, parseClock: parseClock, fmt: fmt, parse: parse, rank: rank, groups: groups, orgStats: orgStats, csv: csv, ST: ST, clean: clean };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Mara = api;
})(this);
