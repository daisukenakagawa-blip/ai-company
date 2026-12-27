(function () {
  "use strict";
  var C = window.GC, M = window.Chusen, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["order", "once", "showOrg", "spin"], st = C.settings("chusen-kai-v1", ids), S = null, P = null, msgs0 = [], KEY = "chusen-kai-run";
  var SAMPLE = "番号,名前,部署,出欠,備考\n1,例 一郎,営業部,出席,\n2,例 二郎,営業部,出席,\n3,例 三郎,営業部,欠席,\n4,例 花子,総務部,出席,幹事\n5,例 春子,総務部,出席,\n6,例 夏子,総務部,出席,\n7,例 四郎,開発部,出席,\n8,例 五郎,開発部,出席,\n9,例 秋子,開発部,出席,\n10,例 冬子,開発部,出席,\n11,例 六郎,経理部,出席,\n12,例 七郎,経理部,出席,\n13,例 桜子,経理部,出席,\n14,例 雪子,営業部,出席,";
  var SAMPLE_P = "特賞 温泉の宿泊券,1\n1等 体重計,1\n2等 図書カード 3,000円分,2\n3等 お米 2kg,3\nお楽しみ賞 お菓子のつめあわせ,4";
  function opt() { return { order: $("order").value, once: $("once").checked, showOrg: $("showOrg").checked, spin: $("spin").checked }; }
  function who(id) { return id == null ? null : S.list[id]; }
  function label(s) { return s.prize + (s.n > 1 ? "（" + s.k + "/" + s.n + "）" : ""); }
  function head(title, sub) { return '<div class="hd"><b>' + esc(title) + '</b><span>' + esc(sub) + "</span></div>"; }
  function mark(p) { return LIMIT ? p.replace('<div class="pg">', '<div class="pg"><div class="wm">お試し版</div>') : p; }
  function pages() {
    var title = C.clean($("title").value) || "抽選会", rows = S.slots.map(function (s, j) {
      var p = who(S.res[j]);
      return "<tr" + (p ? "" : ' class="em"') + '><td class="c">' + (j + 1) + "</td><td>" + esc(label(s)) + '</td><td class="c">' + esc(p ? p.no : "") + "</td><td>" + esc(p ? p.name : "") + "</td>" + (P.hasOrg ? "<td>" + esc(p ? p.org : "") + "</td>" : "") + '<td class="c bx">□</td></tr>';
    });
    var th = "<tr><th>順</th><th>景品</th><th>番号</th><th>当選者</th>" + (P.hasOrg ? "<th>所属</th>" : "") + "<th>受取</th></tr>";
    var out = [], per = 32, i = 0, n = 0, drawn = S.res.filter(function (x) { return x != null; }).length;
    var sum = '<div class="ck">対象者 ' + M.pool(M.start(S.list, [], {})).length + " 人・景品 " + S.slots.length + " 個・抽選済み " + drawn + " 個" + (S.absent.length ? "・不在で引き直し " + S.absent.length + " 回" : "") + "（発表の順。空欄はまだ引いていない景品）</div>";
    do { out.push('<div class="pg">' + head(title, "当選者の一覧" + (n ? "（続き）" : "")) + (n === 0 ? sum : "") + '<table class="lt wt' + (P.hasOrg ? " og" : "") + '"><thead>' + th + "</thead><tbody>" + rows.slice(i, i + per).join("") + "</tbody></table></div>"); i += per; n++; } while (i < rows.length);
    if (S.absent.length) out.push('<div class="pg">' + head(title, "不在で引き直した人") + '<table class="lt ab"><thead><tr><th>景品</th><th>番号</th><th>名前</th><th>所属</th></tr></thead><tbody>' + S.absent.map(function (a) { var p = S.list[a.id]; return "<tr><td>" + esc(label(S.slots[a.slot])) + '</td><td class="c">' + esc(p.no) + "</td><td>" + esc(p.name) + "</td><td>" + esc(p.org) + "</td></tr>"; }).join("") + '</tbody></table><p class="sm">不在で引き直した人は、その後の抽選の対象から外しています。</p></div>');
    return out.map(mark);
  }
  function draw() {
    C.showSheets(pages());
    var left = S.slots.length - S.i, pool = M.pool(S).length;
    $("count").textContent = "景品 " + S.slots.length + " 個のうち " + S.i + " 個を抽選済み（残り " + left + " 個・まだ当たっていない対象者 " + pool + " 人）";
    try { sessionStorage.setItem(KEY, JSON.stringify({ sig: sig(), res: S.res, absent: S.absent, i: S.i })); } catch (e) { }
  }
  function sig() { return $("table").value + "\u0001" + $("prizes").value + "\u0001" + $("order").value + "\u0001" + $("once").checked; }
  function prepare(ev0) {
    var text = $("table").value.trim(), ptext = $("prizes").value.trim();
    if (!text || !ptext) { if (ev0 !== "auto") alert("参加者の名簿と、景品の一覧を入れてください。"); return false; }
    var o = opt(), msgs = [];
    P = M.parse(C.parseTable(text)); msgs = P.warn.slice();
    var Z = M.parsePrizes(ptext); msgs = msgs.concat(Z.warn);
    if (!P.list.length || !Z.list.length) { C.showMsgs(msgs.concat([!P.list.length ? "名簿から名前を読み取れませんでした。" : "景品を読み取れませんでした（1行に1つ、「景品の名前,数」）。"])); $("result").style.display = ""; $("sheets").innerHTML = ""; return false; }
    if (LIMIT && P.list.length > LIMIT) { msgs.push("お試し版のため、名簿の最初の " + LIMIT + " 人だけで抽選します（名簿には " + P.list.length + " 人）。"); P.list = P.list.slice(0, LIMIT); }
    var out = P.list.filter(function (p) { return p.out; });
    if (out.length) msgs.push("抽選から外した人 " + out.length + " 人：" + out.map(function (p) { return p.name + "（" + p.out + "）"; }).join("、") + "。違っていたら名簿の「出欠」「備考」の列を直してください。");
    var n = P.list.length - out.length, sl = M.slots(Z.list, o.order);
    if (o.once && sl.length > n) msgs.push("景品（" + sl.length + " 個）が対象者（" + n + " 人）より多いので、全員に当たった時点で抽選を止めます。残りの景品を配るなら「同じ人が何回でも当たる」にしてください。");
    S = M.start(P.list, sl, { once: o.once });
    try { var sv = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (sv && sv.sig === sig() && sv.res.length === sl.length) { S.res = sv.res; S.absent = sv.absent; S.i = sv.i; msgs.push("このタブで途中まで引いた結果を読み込みました（" + S.i + " 個）。やり直すときは「最初からやり直す」。"); } } catch (e) { }
    msgs0 = msgs; st.save(); C.showMsgs(msgs); draw(); return true;
  }
  // 会場の画面（大きな文字で1つずつ）
  var spinT = null;
  function stageShow() {
    var o = opt(), j = S.i - 1, s = S.slots[Math.max(0, Math.min(S.i, S.slots.length - 1))];
    var cur = j >= 0 ? S.slots[j] : null, p = j >= 0 ? who(S.res[j]) : null;
    $("stPrize").textContent = cur ? label(cur) : "抽選会をはじめます";
    $("stName").textContent = p ? p.name : "　";
    $("stSub").textContent = p ? [p.no ? "番号 " + p.no : "", o.showOrg && p.org ? p.org : ""].filter(Boolean).join("　") : "";
    var nx = S.slots[S.i];
    $("stNext").textContent = S.i >= S.slots.length ? "すべての景品を抽選しました" : (M.pool(S).length ? "次は「" + label(nx) + "」（" + (S.i + 1) + " / " + S.slots.length + "）" : "まだ当たっていない対象者がいません");
    $("stGo").disabled = S.i >= S.slots.length || !M.pool(S).length; $("stRe").disabled = !p;
  }
  function go(fn) {
    if (spinT) return;
    if (!fn()) { stageShow(); return; }
    var o = opt(), j = S.i - 1, fin = who(S.res[j]), P2 = M.pool(S).concat([fin]), k = 0;
    if (!o.spin || P2.length < 2) { stageShow(); draw(); return; }
    $("stPrize").textContent = label(S.slots[j]); $("stSub").textContent = ""; $("stGo").disabled = $("stRe").disabled = true;
    spinT = setInterval(function () { $("stName").textContent = P2[M.rnd(P2.length)].name; if (++k > 14) { clearInterval(spinT); spinT = null; stageShow(); draw(); } }, 80);
  }
  function stageOpen() { if (!S && !prepare()) return; $("stage").style.display = "flex"; document.body.style.overflow = "hidden"; stageShow(); $("stGo").focus(); }
  function stageClose() { $("stage").style.display = "none"; document.body.style.overflow = ""; draw(); }
  function save(text, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    C.readFile("file", "table", function () { S = null; prepare("auto"); });
    $("sampleBtn").onclick = function () { $("table").value = SAMPLE; $("prizes").value = SAMPLE_P; $("title").value = "例 新年会 お楽しみ抽選会"; try { sessionStorage.removeItem(KEY); } catch (e) { } if (prepare()) { M.all(S); draw(); } $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = function () { prepare(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("stageBtn").onclick = stageOpen;
    $("allBtn").onclick = function () { if (!S && !prepare()) return; if (S.i && !confirm("残りの景品を、まとめて全部引きますか？")) return; M.all(S); draw(); };
    $("resetBtn").onclick = function () { if (S && S.i && !confirm("引いた結果を消して、最初からやり直しますか？（消す前に CSV で保存できます）")) return; try { sessionStorage.removeItem(KEY); } catch (e) { } S = null; prepare(); };
    $("printBtn").onclick = function () { C.print(); };
    $("csvBtn").onclick = function () { if (S) save(M.csv(S), "当選者.csv"); };
    $("stGo").onclick = function () { go(function () { return M.next(S); }); };
    $("stRe").onclick = function () { var p = who(S.res[S.i - 1]); if (p && confirm("「" + p.name + "」さんが不在なので、同じ景品を引き直しますか？")) go(function () { return M.redraw(S); }); };
    $("stClose").onclick = stageClose;
    document.addEventListener("keydown", function (e) {
      if ($("stage").style.display !== "flex") return;
      if (e.key === "Escape") stageClose(); else if ((e.key === " " || e.key === "Enter") && document.activeElement !== $("stRe") && document.activeElement !== $("stClose")) { e.preventDefault(); if (!$("stGo").disabled) $("stGo").click(); }
    });
    ["table", "prizes", "order", "once"].forEach(function (i) { $(i).addEventListener("change", function () { if (S && S.i) { if (!confirm("名簿・景品・引き方を変えると、引いた結果は消えます。よろしいですか？")) return; } S = null; prepare("auto"); }); });
    ["showOrg", "spin", "title"].forEach(function (i) { $(i).addEventListener("change", function () { st.save(); if (S) draw(); }); });
  });
})();
