(function () {
  "use strict";
  var C = window.GC, K = window.Soukai, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc, fmt = K.fmt;
  var ids = ["quorum", "countProxy", "countWritten", "both", "chairYes"], st = C.settings("soukai-teisoku-v1", ids), done = false, last = null, mcfg = {};
  var SAMPLE = "部屋,氏名,議決権,出欠,委任先,第1号議案 決算報告,第2号議案 予算案,第3号議案 規約の変更\n101,例 一郎,1,出席,,,,\n102,例 二郎,1,委任,議長,,,\n103,例 花子,1,書面,,賛成,賛成,反対\n104,例 三郎,1,欠席,,,,\n105,例 四郎,1,委任,例 一郎,,,\n201,例 五郎,1,出席,,,,\n202,例 六子,1,,,,,\n203,例 七郎,1,書面,,賛成,保留,賛成\n204,例 八郎,1,委任,,,,\n205,例 九子,1,出席,,,,\n301,例 十郎,1,,,,,\n302,例 十一,1,書面,,賛成,賛成,賛成";
  function opt() { return { quorum: $("quorum").value, countProxy: $("countProxy").checked, countWritten: $("countWritten").checked, both: $("both").checked, chairYes: $("chairYes").checked, motions: readM() }; }
  function readM() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll("#motionCfg .mrow"), function (r, k) {
      var y = C.clean(r.querySelector(".fy").value), n = C.clean(r.querySelector(".fn").value);
      out[k] = { rule: r.querySelector(".rl").value, base: r.querySelector(".bs").value, floorYes: y === "" ? null : C.num(y), floorNo: n === "" ? null : C.num(n) };
      mcfg[r.dataset.name] = { rule: out[k].rule, base: out[k].base, y: y, n: n };
    });
    return out;
  }
  function ruleOpts(sel, keys) { return keys.map(function (k) { return '<option value="' + k + '"' + (k === sel ? " selected" : "") + ">" + esc(K.RULES[k].label) + "</option>"; }).join(""); }
  function drawM(names) {
    var box = $("motionCfg"), cur = Array.prototype.map.call(box.querySelectorAll(".mrow"), function (r) { return r.dataset.name; }).join("\n");
    if (cur === names.join("\n")) return;
    readM();
    box.innerHTML = names.length ? names.map(function (nm) {
      var c = mcfg[nm] || { rule: /規約/.test(nm) ? "threequarter-ge" : "half-gt", base: /規約/.test(nm) ? "all" : "present", y: "", n: "" };
      return '<div class="row mrow" data-name="' + esc(nm) + '"><b style="min-width:12em">' + esc(nm) + '</b><label class="mf"><span>可決の基準</span><select class="rl">' + ruleOpts(c.rule, ["half-gt", "half-ge", "twothird-ge", "threequarter-ge"]) + '</select></label><label class="mf"><span>何に対して</span><select class="bs"><option value="present"' + (c.base === "present" ? " selected" : "") + '>出席した議決権（委任・書面を含む）</option><option value="all"' + (c.base === "all" ? " selected" : "") + '>全体の議決権</option></select></label><label class="mf"><span>会場の賛成（当日）</span><input class="fy" style="width:5em" value="' + esc(c.y) + '"></label><label class="mf"><span>会場の反対</span><input class="fn" style="width:5em" value="' + esc(c.n) + '"></label></div>';
    }).join("") : '<p class="note">表の見出しに「議案」「第1号」などの列があると、ここに議案ごとの設定が出ます。</p>';
    Array.prototype.forEach.call(box.querySelectorAll("select,input"), function (e) { e.addEventListener("change", function () { if (done) run("auto"); }); });
  }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  function unit(P) { return P.hasWeight ? "議決権" : "人"; }
  function reportPage(P, T, o, title, sub) {
    var S = T.S, q = T.q, w = P.hasWeight, u = unit(P);
    function cell(x) { return w ? x.n + " 人 ／ " + fmt(x.w) : x.n + " 人"; }
    var rows = [["会員の総数", cell(S.all)], ["出席（本人）", cell(S.present)], ["委任状", cell(S.proxy) + (o.countProxy ? "" : "（定足数に数えない）")], ["書面（議決権行使書）", cell(S.written) + (o.countWritten ? "" : "（定足数に数えない）")], ["欠席", cell(S.absent)], ["未回答", cell(S.none)]];
    var tb = '<table class="lt rp"><tbody>' + rows.map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td></tr>"; }).join("") + '<tr class="tot"><th>定足数に数える合計</th><td>' + (w ? T.cnt.n + " 人 ／ " + fmt(T.cnt.w) : T.cnt.n + " 人") + "</td></tr></tbody></table>";
    var needTxt = q.rule === "none" ? "定足数の定めなし" : (w ? (o.both ? "人数 " + fmt(q.needN) + " 人以上かつ議決権 " + fmt(q.needW) : "議決権 " + fmt(q.needW)) : fmt(q.needN) + " 人") + (w && !isIntS(q.needW) ? "（を" + (K.RULES[q.rule].op === "gt" ? "超える" : "以上") + "）" : " 以上");
    var verdict = q.ok ? "成立" : "不成立";
    var ann = "ただいまの出席者は、本人の出席 " + S.present.n + " 人" + (o.countProxy && S.proxy.n ? "、委任状 " + S.proxy.n + " 人" : "") + (o.countWritten && S.written.n ? "、書面 " + S.written.n + " 人" : "") + "、合計 " + T.cnt.n + " 人" + (w ? "（議決権 " + fmt(T.cnt.w) + "）" : "") + "です。会員の総数 " + S.all.n + " 人" + (w ? "（議決権 " + fmt(S.all.w) + "）" : "") + "の" + q.label + "に" + (q.ok ? "達していますので、規約第　　条により、本総会は成立いたしました。" : "達していません。");
    var hold = Object.keys(T.holders).map(function (h) { var x = T.holders[h]; return "<tr><td>" + esc(h) + "</td><td class=\"c\">" + x.n + (w ? "（" + fmt(x.w) + "）" : "") + "</td><td>" + esc(x.names.join("、")) + "</td></tr>"; }).join("");
    return '<div class="pg">' + head(title, sub) + '<h3>出席の状況</h3>' + tb +
      '<div class="vd ' + (q.ok ? "ok" : "ng") + '">定足数は' + esc(q.label) + "：必要 " + esc(needTxt) + "　→　<b>" + verdict + "</b></div>" +
      '<h3>読み上げの例</h3><div class="ann">' + esc(ann) + "</div>" +
      (hold ? '<h3>委任状の受任者ごとの数</h3><table class="lt"><thead><tr><th>受任者</th><th>委任の数</th><th>委任した人</th></tr></thead><tbody>' + hold + "</tbody></table>" : "") +
      '<p class="sm">定足数・可決の基準は、会の規約（管理規約・会則）の条文に合わせて選んでください。この表は数を数えるもので、総会の有効性の判断はしません。</p></div>';
  }
  function isIntS(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function motionPage(P, T, o, title) {
    if (!T.motions.length) return null;
    var w = P.hasWeight;
    var rows = T.motions.map(function (m) {
      var wr = m.written, fl = m.done ? fmt(m.floorYes) + " ／ " + fmt(m.floorNo) : "　　／　　";
      var res = m.done ? (m.pass ? "<b>可決</b>" : "<b>否決</b>") : (m.more === 0 ? "書面・委任だけで可決に達しています" : m.more != null ? "会場の賛成があと " + m.more + " で可決" : "");
      return "<tr><td>" + esc(m.name) + '</td><td class="c">' + esc(m.label) + "<br><span class=\"sm\">" + (m.base === "all" ? "全体の議決権 " : "出席した議決権 ") + fmt(m.total) + '</span></td><td class="c">' + fmt(wr.yes) + "／" + fmt(wr.no) + "／" + fmt(wr.abs) + (wr.blank ? '<br><span class="sm">空欄 ' + fmt(wr.blank) + "</span>" : "") + '</td><td class="c">' + (o.chairYes ? fmt(m.chair) : "−") + '</td><td class="c">' + fl + '</td><td class="c">' + fmt(m.need) + (isIntS(m.total) ? "" : (K.RULES[m.rule].op === "gt" ? " を超える" : " 以上")) + '</td><td class="c">' + (m.done ? fmt(m.yes) : "") + "</td><td>" + res + "</td></tr>";
    }).join("");
    return '<div class="pg">' + head(title, "議案ごとの賛否") + '<table class="lt mo"><thead><tr><th>議案</th><th>可決の基準</th><th>書面 賛／反／保</th><th>議長への委任（賛成に）</th><th>会場 賛／反</th><th>必要な賛成</th><th>賛成の合計</th><th>結果</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<p class="sm">単位は' + (w ? "議決権" : "人") + "。書面の賛否は表の列から数えています。" + (o.chairYes ? "議長への委任（委任先が空欄・議長・理事長・会長）は賛成に数えています。" : "議長への委任は賛否に数えていません。") + "議長以外の人への委任は、その人が会場で投じる票として「会場」の数に含めてください。会場の賛成・反対を入れると結果が出ます。</p></div>";
  }
  function listPages(P, title) {
    var VL = { yes: "賛成", no: "反対", abs: "保留", "": "" }, none = P.list.filter(function (p) { return !p.status; });
    var rows = P.list.map(function (p) { return "<tr" + (!p.status ? ' class="nr"' : "") + "><td>" + esc(p.name) + (P.hasWeight ? '</td><td class="c">' + fmt(p.weight) : "") + '</td><td class="c">' + K.STL[p.status] + "</td><td>" + (p.status === "proxy" ? esc(p.proxyTo || "議長") : "") + "</td>" + p.votes.map(function (v) { return '<td class="c">' + VL[v] + "</td>"; }).join("") + "</tr>"; });
    var th = "<tr><th>名前</th>" + (P.hasWeight ? "<th>議決権</th>" : "") + "<th>出欠</th><th>委任先</th>" + P.motions.map(function (m, k) { return "<th>第" + (k + 1) + "</th>"; }).join("") + "</tr>";
    var out = [], per = 30, i = 0, n = 0;
    var first = '<div class="ck">未回答 ' + none.length + " 人" + (none.length ? "：" + esc(none.map(function (p) { return p.name; }).join("、")) : "") + "</div>";
    do {
      out.push('<div class="pg">' + head(title, n === 0 ? "回答の一覧" : "回答の一覧（続き）") + (n === 0 ? first : "") + '<table class="lt ls"><thead>' + th + "</thead><tbody>" + rows.slice(i, i + per).join("") + "</tbody></table></div>");
      i += per; n++;
    } while (i < rows.length);
    return out;
  }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function run(ev0) {
    var text = $("table").value.trim();
    if (!text) { if (ev0 !== "auto") alert("会員の表を貼り付けてください（見出しの行に「名前・出欠」など）。"); return; }
    var P = K.parse(C.parseTable(text)), msgs = P.warn.slice();
    if (!P.list.length) { C.showMsgs(msgs.concat(["会員が1人も読み取れませんでした。1行目を見出し（名前・出欠など）にしてください。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return; }
    if (LIMIT && P.list.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " 人だけで数えました（表には " + P.list.length + " 人。定足数の判定も " + LIMIT + " 人を全体として計算しています）。"); P.list = P.list.slice(0, LIMIT); }
    drawM(P.motions);
    var o = opt(), T = K.tally(P, o), title = C.clean($("title").value) || "総会の出欠の集計";
    if (!P.hasWeight && o.both) msgs.push("議決権の列が無いため、人数だけで判定しました。");
    last = { P: P, T: T };
    var sub = (C.clean($("date").value) ? C.clean($("date").value) + "・" : "") + "会員 " + P.list.length + " 人";
    var ps = [reportPage(P, T, o, title, sub), motionPage(P, T, o, title)].filter(Boolean).concat(listPages(P, title));
    st.save(); done = true; C.showSheets(ps.map(mark)); C.showMsgs(msgs);
    $("count").textContent = "定足数：" + (T.q.ok ? "成立" : "不成立") + "（A4 " + ps.length + " ページ）";
  }
  function download() {
    if (!last) return;
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([K.csv(last.P, last.T)], { type: "text/csv" })); a.download = "総会の回答の一覧.csv"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    C.readFile("file", "table", function () { if (done) run("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = SAMPLE; $("title").value = "例 マンション管理組合 通常総会"; $("motionCfg").innerHTML = ""; mcfg = {}; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { run(); }; $("printBtn").onclick = function () { C.print(); }; $("csvBtn").onclick = download;
    ids.concat(["table", "title", "date"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run("auto"); }); });
  });
})();
