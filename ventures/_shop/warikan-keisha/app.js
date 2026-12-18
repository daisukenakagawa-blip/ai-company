/* 傾斜つき割り勘と集金表：画面（データはブラウザの中だけで処理し、送信しない。区分の決まりだけをこのブラウザに保存） */
(function () {
  "use strict";
  var W = window.Warikan, LIMIT = window.WARIKAN_LIMIT || 0, KEY = "warikan-keisha-groups-v1";
  var $ = function (id) { return document.getElementById(id); };
  var last = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function yen(n) { return (n < 0 ? "−" : "") + Math.abs(Math.round(n)).toLocaleString("ja-JP"); }
  function load() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(t) { try { localStorage.setItem(KEY, t); } catch (e) { /* 保存できない環境では保存しない */ } }

  function people() {
    var g = W.parseGroups($("groups").value);
    return { g: g, p: W.parsePeople($("people").value, g.groups) };
  }
  function refreshAdjust() {
    var x = people(), cur = $("adjust").value;
    $("adjust").innerHTML = '<option value="-1">調整しない（余り・不足を表示）</option>' + x.p.people.map(function (p, i) { return '<option value="' + i + '">' + esc(p.name) + "（" + esc(p.group) + "）</option>"; }).join("");
    if (cur && +cur < x.p.people.length) $("adjust").value = cur;
    $("count").textContent = x.p.people.length ? x.p.people.length + " 人" : "";
  }
  function run() {
    var x = people(), msgs = [];
    if (x.g.errors.length) msgs.push("区分の書き方が読めない行があります：" + x.g.errors.join("、") + "（「区分：倍率」か「区分：固定 金額」）");
    if (!x.g.groups.length) { alert("区分を1つ以上書いてください（例：一般：1）"); return; }
    if (x.p.unknown.length) msgs.push("区分の一覧に無い区分の人は「" + x.g.groups[0].name + "」にしました：" + x.p.unknown.join("、"));
    var list = x.p.people, cut = "";
    if (LIMIT && list.length > LIMIT) { cut = "お試し版のため、先頭 " + LIMIT + " 人だけで計算しました（入力 " + list.length + " 人）。全員で計算するには製品版をお使いください。"; list = list.slice(0, LIMIT); }
    var total = W.num($("total").value);
    var adj = parseInt($("adjust").value, 10);
    var r = W.calc(total || 0, x.g.groups, list, { unit: parseInt($("unit").value, 10), mode: $("mode").value, adjustIndex: adj < list.length ? adj : -1 });
    if (!r.ok) { alert(r.error); return; }
    if (r.warn) msgs.push(r.warn);
    save($("groups").value);
    last = r; render(r, cut, msgs);
  }
  function render(r, cut, msgs) {
    $("result").style.display = "";
    $("cut").textContent = cut; $("cut").style.display = cut ? "" : "none";
    $("warn").innerHTML = msgs.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join(""); $("warn").style.display = msgs.length ? "" : "none";
    var title = $("title").value.trim();
    $("ptitle").textContent = (title || "会費") + "の集金表";
    var counts = {}; r.people.forEach(function (p) { counts[p.group] = (counts[p.group] || 0) + 1; });
    $("groupTable").innerHTML = '<table class="res"><tr><th>区分</th><th class="num">1人</th><th class="num">人数</th><th class="num">小計</th></tr>' + Object.keys(r.perGroup).filter(function (k) { return counts[k]; }).map(function (k) {
      return "<tr><td>" + esc(k) + '</td><td class="num"><b>' + yen(r.perGroup[k]) + ' 円</b></td><td class="num">' + counts[k] + '</td><td class="num">' + yen(r.perGroup[k] * counts[k]) + "</td></tr>";
    }).join("") + "</table>";
    var d = r.diff;
    $("sum").innerHTML = "合計 <b>" + yen(r.total) + " 円</b>　集める額 <b>" + yen(r.collected) + " 円</b>　" + (d > 0 ? '<span class="wtxt">余り ' + yen(d) + " 円</span>" : d < 0 ? '<span class="wtxt">不足 ' + yen(-d) + " 円</span>" : "過不足なし") + "　" + r.people.length + " 人";
    $("list").innerHTML = '<table class="res"><tr><th class="num">No.</th><th>名前</th><th>区分</th><th class="num">金額</th><th>受け取り</th></tr>' + r.people.map(function (p, i) {
      return '<tr><td class="num">' + (i + 1) + "</td><td>" + esc(p.name) + "</td><td>" + esc(p.group) + '</td><td class="num">' + yen(p.amount) + " 円" + (p.adjusted ? ' <span class="note">（端数を調整）</span>' : "") + '</td><td><label><input type="checkbox" class="got"> 済</label></td></tr>';
    }).join("") + '<tr><th></th><th>合計</th><th></th><th class="num">' + yen(r.collected) + ' 円</th><th id="gotSum"></th></tr></table>';
    Array.prototype.forEach.call(document.querySelectorAll(".got"), function (c) { c.addEventListener("change", gotSum); });
    gotSum();
    var lines = [(title || "会費") + "のご案内", "合計 " + yen(r.total) + " 円を、次のとおりお願いします。"];
    Object.keys(r.perGroup).filter(function (k) { return counts[k]; }).forEach(function (k) { lines.push("・" + k + "：" + yen(r.perGroup[k]) + " 円"); });
    if (r.people.some(function (p) { return p.adjusted; })) lines.push("（端数の調整のため、1人だけ金額が異なります）");
    $("msg").value = lines.join("\n");
  }
  function gotSum() {
    if (!last) return; var s = 0, n = 0;
    Array.prototype.forEach.call(document.querySelectorAll(".got"), function (c, i) { if (c.checked) { s += last.people[i].amount; n++; } });
    var el = $("gotSum"); if (el) el.textContent = n ? "受取 " + n + " 人・" + yen(s) + " 円" : "";
  }

  $("groups").value = load() || W.DEFAULT_GROUPS;
  ["groups", "people"].forEach(function (id) { $(id).addEventListener("input", refreshAdjust); });
  // 名簿のファイルを読む（UTF-8 か Shift_JIS。ファイルは送信しない）
  $("pfile").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.arrayBuffer().then(function (b) { var s; try { s = new TextDecoder("utf-8", { fatal: true }).decode(b); } catch (x) { try { s = new TextDecoder("shift_jis").decode(b); } catch (y) { s = new TextDecoder().decode(b); } } $("people").value = s.replace(/^\ufeff/, ""); refreshAdjust(); });
  });
  $("sampleBtn").addEventListener("click", function () {
    $("title").value = "新年会"; $("total").value = "52,000"; $("unit").value = "100"; $("mode").value = "up";
    $("people").value = "山田,上司・先輩\n佐藤,上司・先輩\n鈴木\n高橋\n田中,お酒を飲まない\n伊藤\n渡辺,途中参加\n中村,幹事";
    refreshAdjust(); $("adjust").value = "-1"; run(); $("result").scrollIntoView({ behavior: "smooth" });
  });
  $("runBtn").addEventListener("click", run);
  $("resetGroups").addEventListener("click", function () { if (confirm("区分を最初の例に戻しますか？")) { $("groups").value = W.DEFAULT_GROUPS; save(W.DEFAULT_GROUPS); refreshAdjust(); } });
  $("csvBtn").addEventListener("click", function () {
    if (!last) return;
    var rows = [["No.", "名前", "区分", "金額", "受け取り"]].concat(last.people.map(function (p, i) { return [i + 1, p.name, p.group, p.amount, ""]; }));
    rows.push(["", "合計", "", last.collected, ""]);
    var blob = new Blob([W.toCsv(rows)], { type: "text/csv" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = ($("title").value.trim() || "会費") + "_集金表.csv"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  $("copyBtn").addEventListener("click", function () {
    var t = $("msg"); t.select();
    var done = function () { $("copyBtn").textContent = "コピーしました"; setTimeout(function () { $("copyBtn").textContent = "案内文をコピー"; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(done, function () { document.execCommand("copy"); done(); }); else { document.execCommand("copy"); done(); }
  });
  $("printBtn").addEventListener("click", function () { window.print(); });
  refreshAdjust();
})();
