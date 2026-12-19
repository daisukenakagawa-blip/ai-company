(function () {
  "use strict";
  var C = window.GC, S = window.Chumon, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["org", "date", "contact", "kOrder", "kMoney", "kHand", "sortBy"], st = C.settings("chumon-shukei-v1", ids), done = false;
  var SAMPLE = "氏名,クラス,品目,サイズ,数,背番号,ネーム\n青木 陽向,2年1組,クラスT,M,1,1,HINATA\n石川 結翔,2年1組,クラスT,L,1,2,YUITO\n上野 心春,2年1組,クラスT,S,1,3,KOHARU\n上野 心春,2年1組,タオル,F,2,,\n大塚 湊,2年1組,クラスT,LL,1,4,MINATO\n加藤 凛,2年1組,クラスT,M,1,5,RIN\n菊地 一颯,2年1組,クラスT,XL,1,4,IBUKI\n小林 紬,2年1組,クラスT,S,1,7,TSUMUGI\n小林 紬,2年1組,タオル,F,1,,\n佐々木 碧,2年2組,クラスT,M,1,1,AO\n高橋 律,2年2組,クラスT,L,1,2,RITSU\n中村 莉子,2年2組,クラスT,150,1,3,RIKO\n長谷川 蒼空,2年2組,クラスT,,1,4,SORA\n飯田 颯真,2年2組,クラスT,3L,2,5,SOMA";
  var SAMPLE_P = "クラスT,1800\nクラスT,3L,2000\nタオル,900";
  var W = 182;
  function head(t, sub) { return '<div class="h1" style="font-size:' + C.fit(t, W, 7, 7) + 'mm">' + esc(t) + "</div>" + (sub ? '<div class="h2" style="font-size:' + C.fit(sub, W, 3.6, 3.6) + 'mm">' + esc(sub) + "</div>" : ""); }
  function order(list, pr, org, date, contact) {
    var T = S.tally(list), pages = [], sz = S.chunk(T.sizes, 10), sub = [org, date && "注文日 " + date, contact].filter(Boolean).join("　");
    var amt = function (it) { var a = 0, ok = true; list.forEach(function (o) { if (o.item !== it) return; var v = pr.get(o.item, o.size); if (v == null) ok = false; else a += v * o.qty; }); return ok ? a : null; };
    var h = head("注文書（品目・サイズ別の数）", sub), grand = 0, gok = pr.n > 0;
    sz.forEach(function (ss, si) {
      var cw = Math.min(16, (W - 44 - 20) / ss.length), last = si === sz.length - 1;
      h += '<table class="ot"><tr><th style="width:44mm">品目</th>' + ss.map(function (s) { return '<th style="width:' + cw + 'mm">' + esc(s) + "</th>"; }).join("") + (last ? '<th style="width:20mm">合計</th>' : "") + "</tr>" +
        T.items.map(function (t) { return '<tr><td style="font-size:' + C.fit(t.item, 42, 4.2, 4.2) + 'mm">' + esc(t.item) + "</td>" + ss.map(function (s) { return '<td class="n">' + (t.by[s] || "") + "</td>"; }).join("") + (last ? '<td class="n b">' + t.total + "</td>" : "") + "</tr>"; }).join("") +
        (T.items.length > 1 ? '<tr class="sum"><td>合計</td>' + ss.map(function (s) { var n = 0; T.items.forEach(function (t) { n += t.by[s] || 0; }); return '<td class="n">' + (n || "") + "</td>"; }).join("") + (last ? '<td class="n b">' + T.items.reduce(function (a, t) { return a + t.total; }, 0) + "</td>" : "") + "</tr>" : "") + "</table>";
    });
    if (pr.n) {
      h += '<table class="ot am"><tr><th>品目</th><th>数</th><th>金額</th></tr>' + T.items.map(function (t) { var a = amt(t.item); if (a == null) gok = false; else grand += a; return '<tr><td style="font-size:' + C.fit(t.item, 58, 4.2, 4.2) + 'mm">' + esc(t.item) + '</td><td class="n">' + t.total + '</td><td class="n">' + (a == null ? "（値段表に無い）" : S.yen(a)) + "</td></tr>"; }).join("") + (gok ? '<tr class="sum"><td>合計</td><td></td><td class="n b">' + S.yen(grand) + "</td></tr>" : "") + "</table>";
    }
    var nos = list.filter(function (o) { return o.no || o.mark; });
    if (!nos.length) return [h];
    var io = {}; T.items.forEach(function (t, i) { io[t.item] = i; }); nos = nos.map(function (o, i) { return [o, i]; }).sort(function (x, y) { var a = x[0], b = y[0]; return io[a.item] - io[b.item] || (a.team < b.team ? -1 : a.team > b.team ? 1 : 0) || ((C.num(a.no) == null ? 9999 : C.num(a.no)) - (C.num(b.no) == null ? 9999 : C.num(b.no))) || x[1] - y[1]; }).map(function (x) { return x[0]; });
    var first = nos.slice(0, Math.max(0, 24 - T.items.length * 2 - sz.length * 3 - (pr.n ? T.items.length + 3 : 0))), rest = S.chunk(nos.slice(first.length), 30);
    function nt(rs) { return '<table class="nt"><tr><th>品目</th><th>サイズ</th><th>背番号</th><th>ネーム（プリントする文字）</th><th>氏名</th><th>所属</th></tr>' + rs.map(function (o) { return "<tr><td style=\"font-size:" + C.fit(o.item, 28, 3.6, 3.6) + 'mm">' + esc(o.item) + '</td><td class="n">' + esc(o.size) + '</td><td class="n b">' + esc(o.no) + '</td><td style="font-size:' + C.fit(o.mark, 50, 4.2, 4.2) + 'mm">' + esc(o.mark) + '</td><td style="font-size:' + C.fit(o.name, 30, 3.6, 3.6) + 'mm">' + esc(o.name) + '</td><td style="font-size:' + C.fit(o.team, 22, 3.4, 3.4) + 'mm">' + esc(o.team) + "</td></tr>"; }).join("") + "</table>"; }
    if (first.length) h += '<div class="h3">背番号・ネームの一覧</div>' + nt(first);
    var pages = [h];
    rest.forEach(function (rs, i) { pages.push(head("背番号・ネームの一覧（続き " + (i + 2) + "）", sub) + nt(rs)); });
    return pages;
  }
  function money(ps, org) {
    var pages = [], ch = S.chunk(ps, 26), tot = 0, unk = false; ps.forEach(function (p) { tot += p.amount; if (p.unknown) unk = true; });
    ch.forEach(function (rs, i) {
      pages.push(head("集金表" + (org ? "（" + org + "）" : "") + (ch.length > 1 ? "　" + (i + 1) + "／" + ch.length : ""), ps.length + " 人　合計 " + S.yen(tot) + (unk ? "（金額の分からない品目を除く）" : "")) +
        '<table class="mt"><tr><th>氏名</th><th>所属</th><th>内容</th><th>金額</th><th>受け取り</th></tr>' + rs.map(function (p) { var t = p.lines.join("、"); return '<tr><td style="font-size:' + C.fit(p.name, 32, 4, 4) + 'mm">' + esc(p.name) + '</td><td style="font-size:' + C.fit(p.team, 22, 3.4, 3.4) + 'mm">' + esc(p.team) + '</td><td style="font-size:' + C.fit(t, 74, 3.4, 3.4) + 'mm">' + esc(t) + '</td><td class="n b">' + (p.unknown ? (p.amount ? S.yen(p.amount) + "＋" : "") + "？" : S.yen(p.amount)) + '</td><td class="n">□</td></tr>'; }).join("") + "</table>");
    });
    return pages;
  }
  function hand(list) {
    var gs = [], at = {}, pages = [];
    list.forEach(function (o) { var k = o.team || ""; if (at[k] == null) { at[k] = gs.length; gs.push({ team: k, list: [] }); } gs[at[k]].list.push(o); });
    gs.forEach(function (g) {
      var ch = S.chunk(g.list, 26), n = g.list.reduce(function (a, o) { return a + o.qty; }, 0);
      ch.forEach(function (rs, i) { pages.push(head("配布の確認表" + (g.team ? "（" + g.team + "）" : "") + (ch.length > 1 ? "　" + (i + 1) + "／" + ch.length : ""), "全 " + n + " 点") + '<table class="ht"><tr><th>氏名</th><th>品目</th><th>サイズ</th><th>数</th><th>背番号</th><th>渡した</th></tr>' + rs.map(function (o) { return '<tr><td style="font-size:' + C.fit(o.name, 44, 4.2, 4.2) + 'mm">' + esc(o.name) + '</td><td style="font-size:' + C.fit(o.item, 40, 4, 4) + 'mm">' + esc(o.item) + '</td><td class="n b">' + esc(o.size) + '</td><td class="n">' + o.qty + '</td><td class="n">' + esc(o.no) + '</td><td class="n">□</td></tr>'; }).join("") + "</table>"); });
    });
    return pages;
  }
  function run() {
    var R = S.parse($("list").value), all = R.list.length, list = R.list, pr = S.prices($("prices").value), msgs = R.bad.concat(pr.bad);
    if (!all) { alert("注文の一覧を入れてください（1行に1件。氏名,所属,品目,サイズ,数,背番号,ネーム の順）"); return; }
    if (all > 3000) { alert("注文が " + all + " 件です。3,000 件までにしてください"); return; }
    if (LIMIT && all > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 件だけ集計しました（全部で " + all + " 件）。"); list = list.slice(0, LIMIT); }
    msgs = msgs.concat(S.check(list, pr));
    if ($("sortBy").value === "team") list = list.map(function (o, i) { return [o, i]; }).sort(function (a, b) { return a[0].team < b[0].team ? -1 : a[0].team > b[0].team ? 1 : a[1] - b[1]; }).map(function (x) { return x[0]; });
    var pages = [], cnt = [], n0, org = $("org").value.trim(), date = $("date").value.trim();
    n0 = pages.length; if ($("kOrder").checked) pages = pages.concat(order(list, pr, org, date, $("contact").value.trim())); if (pages.length > n0) cnt.push("注文書 " + (pages.length - n0) + "枚");
    var ps = S.people(list, pr);
    n0 = pages.length; if ($("kMoney").checked) { if (!pr.n) msgs.push("値段表が空のため、集金表は作りませんでした。品目と値段を入れてください"); else pages = pages.concat(money(ps, org)); } if (pages.length > n0) cnt.push("集金表 " + (pages.length - n0) + "枚");
    n0 = pages.length; if ($("kHand").checked) pages = pages.concat(hand(list)); if (pages.length > n0) cnt.push("配布の確認表 " + (pages.length - n0) + "枚");
    if (!pages.length) { alert("作るものを1つ以上選んでください"); C.showMsgs(msgs); return; }
    var T = S.tally(list), q = T.items.reduce(function (a, t) { return a + t.total; }, 0);
    st.save(); done = true; C.showSheets(pages.map(function (p) { return '<div class="pg">' + p + "</div>"; })); C.showMsgs(msgs);
    $("count").textContent = ps.length + " 人・" + q + " 点（" + T.items.map(function (t) { return t.item + " " + t.total; }).join("・") + "）／" + cnt.join("、");
  }
  function csv() {
    var R = S.parse($("list").value), list = LIMIT ? R.list.slice(0, LIMIT) : R.list, T = S.tally(list), q = function (s) { s = String(s); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    if (!list.length) { alert("注文の一覧を入れてください"); return; }
    var rows = [["品目"].concat(T.sizes, ["合計"])].concat(T.items.map(function (t) { return [t.item].concat(T.sizes.map(function (s) { return t.by[s] || 0; }), [t.total]); }));
    var t = "\ufeff" + rows.map(function (r) { return r.map(q).join(","); }).join("\r\n") + "\r\n", a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" })); a.download = "サイズ別の集計.csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); C.readFile("file", "list", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("list").value = SAMPLE; if (!$("prices").value.trim()) $("prices").value = SAMPLE_P; if (!$("org").value.trim()) $("org").value = "見本中学校 2年"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("csvBtn").onclick = csv; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["list", "prices"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
