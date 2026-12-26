/* 総会の出欠・委任状・書面の集計と定足数の判定：会員の表（出欠・委任先・書面の賛否・議決権）から、
   出席・委任・書面・未回答を数え、定足数を満たすか、議案ごとに可決に必要な賛成の数を出す。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function clean(s) { s = String(s == null ? "" : s); if (s.normalize) s = s.normalize("NFKC"); return s.replace(/[\s　]+/g, " ").trim(); }
  // 基準：num/den と「超える（gt）」か「以上（ge）」
  var RULES = {
    "half-gt": { num: 1, den: 2, op: "gt", label: "過半数（半数を超える）" },
    "half-ge": { num: 1, den: 2, op: "ge", label: "半数以上" },
    "third-ge": { num: 1, den: 3, op: "ge", label: "3分の1以上" },
    "twothird-ge": { num: 2, den: 3, op: "ge", label: "3分の2以上" },
    "threequarter-ge": { num: 3, den: 4, op: "ge", label: "4分の3以上" },
    "none": { num: 0, den: 1, op: "ge", label: "定めなし" }
  };
  // 全体 total に対して基準を満たす最小の数（整数の議決権・人数のとき）。小数の議決権（持分）にも使えるよう、整数でないときは境目の値を返す
  function need(total, key) {
    var r = RULES[key]; if (!r || !r.num) return 0;
    var b = total * r.num / r.den;
    if (isInt(total)) return r.op === "gt" ? Math.floor(total * r.num / r.den) + 1 : Math.ceil(total * r.num / r.den - 1e-9);
    return b;   // 小数のときは「b を超える / b 以上」で判定する
  }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function meets(v, total, key) {
    var r = RULES[key]; if (!r || !r.num) return true;
    var lhs = v * r.den, rhs = total * r.num;   // v/total と num/den を掛け算で比べる（割り算の誤差を避ける）
    return r.op === "gt" ? lhs > rhs + 1e-9 : lhs >= rhs - 1e-9;
  }
  function status(s) {
    s = clean(s);
    if (!s) return "";
    if (/委任|代理/.test(s)) return "proxy";
    if (/書面|行使書|議決権行使|郵送/.test(s)) return "written";
    if (/欠席|欠|^×$|^✕$|^x$|不参加|欠$/i.test(s)) return "absent";
    if (/出席|出$|^○$|^〇$|^◯$|参加|^o$/i.test(s)) return "present";
    return "?";
  }
  function vote(s) {
    s = clean(s);
    if (!s) return "";
    if (/^賛|^○$|^〇$|^◯$|^可$|承認|^yes$/i.test(s)) return "yes";
    if (/^反|^×$|^✕$|^否$|^no$/i.test(s)) return "no";
    if (/保留|棄権|白紙|どちらでも/.test(s)) return "abs";
    return "?";
  }
  function columns(head) {
    var m = { motions: [] };
    head.forEach(function (h, i) {
      var c = clean(h);
      if (/議案|^第.*号|号議案/.test(c)) { m.motions.push({ i: i, name: c }); return; }
      if (m.proxyTo == null && /委任先|受任者|代理人|委任する人/.test(c)) { m.proxyTo = i; return; }
      if (m.status == null && /出欠|出席|回答|参加/.test(c)) { m.status = i; return; }
      if (m.weight == null && /議決権|持分|票数|口数/.test(c)) { m.weight = i; return; }
      if (m.name == null && /名前|氏名|会員|組合員|世帯/.test(c)) { m.name = i; return; }
      if (m.room == null && /部屋|号室|住戸|区画|番号/.test(c)) { m.room = i; return; }
    });
    if (m.name == null && m.room != null) { m.name = m.room; m.room = null; }
    if (m.name == null) m.name = [0, 1, 2, 3].filter(function (i) { return i !== m.status && i !== m.weight && i !== m.proxyTo && !m.motions.some(function (x) { return x.i === i; }); })[0];
    return m;
  }
  function parse(rows) {
    var warn = [], list = [];
    if (!rows.length) return { list: list, motions: [], warn: warn };
    var m = columns(rows[0]);
    if (m.status == null) warn.push("見出しに「出欠」の列が見つかりません。委任先・議案の賛否が書かれた人だけを委任・書面として数え、ほかは未回答にします。");
    var seen = {};
    for (var r = 1; r < rows.length; r++) {
      var row = rows[r], name = clean(row[m.name]), room = m.room != null ? clean(row[m.room]) : "";
      if (!name && !room) continue;
      name = room && name ? room + " " + name : (name || room);
      var w = 1;
      if (m.weight != null) {
        var t = clean(row[m.weight]).replace(/[,，]/g, "");
        if (t === "") w = 1;
        else if (/^\d+(\.\d+)?$/.test(t)) w = parseFloat(t);
        else if (/^\d+\/\d+$/.test(t)) { var p = t.split("/"); w = +p[0] / +p[1]; }
        else { warn.push((r + 1) + " 行目の議決権「" + t + "」を読めないので 1 にしました。"); w = 1; }
      }
      var st = m.status != null ? status(row[m.status]) : "", to = m.proxyTo != null ? clean(row[m.proxyTo]) : "";
      var votes = m.motions.map(function (x) { return vote(row[x.i]); });
      if (st === "?") { warn.push((r + 1) + " 行目の出欠「" + clean(row[m.status]) + "」を読めないので、未回答にしました（出席・欠席・委任・書面 のどれかで書いてください）。"); st = ""; }
      if (!st && to) st = "proxy";
      if (!st && votes.some(function (v) { return v && v !== "?"; })) st = "written";
      votes = votes.map(function (v, k) {
        if (v === "?") { warn.push((r + 1) + " 行目の「" + m.motions[k].name + "」の「" + clean(row[m.motions[k].i]) + "」を読めないので、空欄として数えました（賛成・反対・保留 のどれかで）。"); return ""; }
        return v;
      });
      if (st === "written" && m.motions.length && votes.some(function (v) { return !v; })) warn.push(name + " さんの書面（議決権行使書）に賛否が空欄の議案があります。");
      if (seen[name]) warn.push(name + " さんが2回以上あります（" + seen[name] + " 行目と " + (r + 1) + " 行目）。別々に数えています。");
      seen[name] = seen[name] || (r + 1);
      list.push({ name: name, weight: w, status: st, proxyTo: to, votes: votes, row: r + 1 });
    }
    return { list: list, motions: m.motions.map(function (x) { return x.name; }), hasWeight: m.weight != null, warn: warn };
  }
  function isChair(to) { return !to || /議長|理事長|会長|一任/.test(clean(to)); }
  // 集計。o = { quorum, countWritten, countProxy, both, chairYes }
  function tally(P, o) {
    var S = { all: { n: 0, w: 0 }, present: { n: 0, w: 0 }, proxy: { n: 0, w: 0 }, written: { n: 0, w: 0 }, absent: { n: 0, w: 0 }, none: { n: 0, w: 0 } }, holders = {};
    P.list.forEach(function (p) {
      var k = p.status === "present" ? "present" : p.status === "proxy" ? "proxy" : p.status === "written" ? "written" : p.status === "absent" ? "absent" : "none";
      S[k].n++; S[k].w += p.weight; S.all.n++; S.all.w += p.weight;
      if (k === "proxy") { var h = isChair(p.proxyTo) ? "議長" : p.proxyTo; holders[h] = holders[h] || { n: 0, w: 0, names: [] }; holders[h].n++; holders[h].w += p.weight; holders[h].names.push(p.name); }
    });
    var cnt = { n: S.present.n + (o.countProxy ? S.proxy.n : 0) + (o.countWritten ? S.written.n : 0), w: S.present.w + (o.countProxy ? S.proxy.w : 0) + (o.countWritten ? S.written.w : 0) };
    var q = { rule: o.quorum, label: RULES[o.quorum].label, needN: need(S.all.n, o.quorum), needW: need(S.all.w, o.quorum) };
    q.okN = meets(cnt.n, S.all.n, o.quorum); q.okW = meets(cnt.w, S.all.w, o.quorum);
    q.byWeight = !!P.hasWeight; q.ok = o.both && P.hasWeight ? q.okN && q.okW : P.hasWeight ? q.okW : q.okN;
    // 議案：分母は「出席した議決権（定足数に数えた分）」か「全体の議決権」
    var motions = P.motions.map(function (name, k) {
      var mo = (o.motions && o.motions[k]) || {}, rule = mo.rule || "half-gt", base = mo.base || "present", total = base === "all" ? S.all.w : cnt.w;
      var wr = { yes: 0, no: 0, abs: 0, blank: 0 }, chair = 0;
      P.list.forEach(function (p) {
        if (p.status === "written" && o.countWritten) { var v = p.votes[k]; if (v === "yes") wr.yes += p.weight; else if (v === "no") wr.no += p.weight; else if (v === "abs") wr.abs += p.weight; else wr.blank += p.weight; }
        if (p.status === "proxy" && o.countProxy && o.chairYes && isChair(p.proxyTo)) chair += p.weight;
      });
      var floor = { yes: mo.floorYes, no: mo.floorNo };
      var yes = wr.yes + chair + (floor.yes || 0), needed = need(total, rule);
      var res = { name: name, rule: rule, label: RULES[rule].label, base: base, total: total, written: wr, chair: chair, floorYes: floor.yes, floorNo: floor.no, need: needed, yes: yes };
      res.done = floor.yes != null && floor.no != null;
      res.pass = meets(yes, total, rule);
      // 会場でさらに必要な賛成（書面・議長委任だけで足りないとき）
      res.more = isInt(total) ? Math.max(0, needed - wr.yes - chair) : null;
      return res;
    });
    return { S: S, cnt: cnt, q: q, motions: motions, holders: holders };
  }
  function fmt(x) { return isInt(x) ? String(Math.round(x)) : (Math.round(x * 1000) / 1000).toString(); }
  var STL = { present: "出席", proxy: "委任", written: "書面", absent: "欠席", "": "未回答" };
  function csv(P, T) {
    function q(s) { s = String(s == null ? "" : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
    var VL = { yes: "賛成", no: "反対", abs: "保留", "": "" };
    var lines = [["名前", "議決権", "出欠", "委任先"].concat(P.motions).map(q).join(",")];
    P.list.forEach(function (p) { lines.push([p.name, fmt(p.weight), STL[p.status], p.status === "proxy" ? (p.proxyTo || "議長") : ""].concat(p.votes.map(function (v) { return VL[v]; })).map(q).join(",")); });
    return "\ufeff" + lines.join("\r\n") + "\r\n";
  }
  var api = { RULES: RULES, need: need, meets: meets, status: status, vote: vote, parse: parse, tally: tally, fmt: fmt, STL: STL, isChair: isChair, csv: csv, clean: clean };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Soukai = api;
})(this);
