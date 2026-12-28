/* カード・銀行明細の費目別集計：画面（明細はブラウザの中だけで処理し、保存・送信しない。費目の決まりだけをこのブラウザに保存） */
(function () {
  "use strict";
  var M = window.Meisai, LIMIT = window.MEISAI_LIMIT || 0, RULE_KEY = "meisai-shukei-rules-v1";
  var $ = function (id) { return document.getElementById(id); };
  var files = [], last = null, lastItems = [];

  var SAMPLE = [
    { name: "見本_カードA.csv", text: "お客様名,見本 様\n利用日,利用店名・商品名,利用者,支払方法,利用金額\n2026/01/04,ABCスーパー 駅前店,本人,1回払い,\"4,820\"\n2026/01/09,カフェ モカ,本人,1回払い,680\n2026/01/15,東都電力,本人,1回払い,\"9,400\"\n2026/01/20,みどり薬局,本人,1回払い,\"1,980\"\n2026/01/27,ふしぎ商店,本人,1回払い,\"2,500\"\n2026/02/02,ABCスーパー 駅前店,本人,1回払い,\"5,130\"\n2026/02/11,中央タクシー,本人,1回払い,\"1,800\"\n2026/02/15,東都電力,本人,1回払い,\"10,200\"\n2026/02/22,ふしぎ商店,本人,1回払い,\"3,100\"\n2026/02/25,ABCスーパー 駅前店,本人,1回払い,-480\n2026/03/03,ABCスーパー 駅前店,本人,1回払い,\"4,650\"\n2026/03/10,さくら歯科,本人,1回払い,\"3,200\"\n2026/03/15,東都電力,本人,1回払い,\"8,700\"\n2026/03/18,ラーメン一番,本人,1回払い,\"1,150\"\n" },
    { name: "見本_銀行.csv", text: "日付,摘要,お引出し,お預入れ,残高\n2026/01/25,給与,,280000,420000\n2026/01/27,ミナトガス,\"5,600\",,414400\n2026/01/27,スマホ通信料,\"3,300\",,411100\n2026/02/27,ミナトガス,\"6,100\",,405000\n2026/02/27,スマホ通信料,\"3,300\",,401700\n2026/03/27,ミナトガス,\"5,200\",,396500\n2026/03/27,スマホ通信料,\"3,300\",,393200\n" }
  ];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function yen(n) { return (n < 0 ? "−" : "") + Math.abs(Math.round(n)).toLocaleString("ja-JP"); }
  function loadRules() { try { return localStorage.getItem(RULE_KEY); } catch (e) { return null; } }
  function saveRules(t) { try { localStorage.setItem(RULE_KEY, t); } catch (e) { /* 保存できない環境では保存しない */ } }

  function readFile(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      try {
        if (/\.xlsx?$/i.test(file.name)) {
          var wb = XLSX.read(new Uint8Array(r.result), { type: "array" });
          var ws = wb.Sheets[wb.SheetNames[0]];
          cb(file.name, XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: false }).filter(function (row) { return row.some(function (c) { return String(c).trim() !== ""; }); }));
        } else cb(file.name, M.parseCsv(M.decodeBytes(r.result)));
      } catch (e) { alert("「" + file.name + "」を読み込めませんでした：" + e.message); }
    };
    r.readAsArrayBuffer(file);
  }
  function addFile(name, rows) {
    if (!rows || !rows.length) { alert("「" + name + "」に明細がありません"); return; }
    var y = parseInt($("year").value, 10) || autoYear();
    var h = M.findHeader(rows), g = M.guessColumns(rows, h, y);
    files.push({ name: name, rows: rows, header: h, cols: g });
    drawFiles();
  }
  function colSelect(f, fi, key, label) {
    var n = f.rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
    var head = f.header >= 0 ? f.rows[f.header] : [];
    var opts = '<option value="-1">（使わない）</option>';
    for (var i = 0; i < n; i++) opts += '<option value="' + i + '"' + (f.cols[key] === i ? " selected" : "") + ">" + esc(head[i] ? head[i] : "列" + (i + 1)) + "</option>";
    return '<label class="mf"><span>' + label + '</span><select data-f="' + fi + '" data-k="' + key + '">' + opts + "</select></label>";
  }
  function drawFiles() {
    $("files").innerHTML = files.map(function (f, i) {
      var sample = f.rows.slice(f.header + 1, f.header + 3).map(function (r) { return esc(r.join(" | ")); }).join("<br>");
      return '<div class="file"><div class="row" style="margin:0"><b>' + esc(f.name) + "</b><span class=\"note\">" + f.rows.length + " 行・見出し：" + (f.header >= 0 ? (f.header + 1) + " 行目" : "なし") + '</span><button class="sub small" data-del="' + i + '">外す</button></div>' +
        '<div class="grid">' + colSelect(f, i, "date", "日付の列") + colSelect(f, i, "desc", "店名・摘要の列") + colSelect(f, i, "amount", "金額（支払・出金）の列") + colSelect(f, i, "income", "入金の列（銀行）") + "</div>" +
        '<p class="note" style="margin:4px 0 0">先頭の明細：' + (sample || "なし") + "</p></div>";
    }).join("") || '<p class="note">まだ読み込んでいません</p>';
    Array.prototype.forEach.call($("files").querySelectorAll("select"), function (s) {
      s.addEventListener("change", function () { files[+s.getAttribute("data-f")].cols[s.getAttribute("data-k")] = parseInt(s.value, 10); });
    });
    Array.prototype.forEach.call($("files").querySelectorAll("[data-del]"), function (b) {
      b.addEventListener("click", function () { files.splice(+b.getAttribute("data-del"), 1); drawFiles(); });
    });
  }

  function autoYear() { var t = new Date(); return { y: t.getFullYear(), m: t.getMonth() + 1 }; }
  function currentRules() { return M.parseRules($("rules").value); }
  function run() {
    if (!files.length) { alert("先に明細のファイルを読み込んでください"); return; }
    saveRules($("rules").value);
    var y = parseInt($("year").value, 10) || autoYear(), from = $("from").value, to = $("to").value;
    var items = [], skipped = 0, income = 0;
    files.forEach(function (f) {
      if (f.cols.date < 0 || (f.cols.amount < 0 && f.cols.income < 0)) return;
      var e = M.extract(f.rows, f.cols, { headerIdx: f.header, year: y, file: f.name, incomeMode: $("incomeMode").value });
      skipped += e.skipped; income += e.income; items = items.concat(e.items);
    });
    items = items.filter(function (it) { return (!from || it.month >= from) && (!to || it.month <= to); });
    items.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var cut = "";
    if (LIMIT && items.length > LIMIT) {
      cut = "お試し版のため、日付の古い順に先頭 " + LIMIT + " 件だけを集計しました（読み込んだ明細 " + items.length + " 件）。全部を集計するには製品版をお使いください。";
      items = items.slice(0, LIMIT);
    }
    var dups = M.crossFileDuplicates(items);
    if (dups.length && $("dropDup").checked) { var drop = dups.slice(); items = items.filter(function (it) { var i = drop.indexOf(it); if (i >= 0) { drop.splice(i, 1); return false; } return true; }); }
    lastItems = items;
    last = M.summarize(items, currentRules());
    render(last, cut, skipped, income, dups.length);
  }

  function render(s, cut, skipped, income, dupCount) {
    $("result").style.display = "";
    $("cut").textContent = cut; $("cut").style.display = cut ? "" : "none";
    var warn = [];
    if (dupCount) warn.push("別々のファイルに、日付・内容・金額が同じ明細が " + dupCount + " 件あります（同じ明細を2回読み込んでいないかご確認ください）。" + ($("dropDup").checked ? "2件目以降を除いて集計しました。" : ""));
    if (skipped) warn.push("日付や金額が読めない行 " + skipped + " 行は集計に入れていません（合計行・案内の行など）。");
    if (income) warn.push("入金の行 " + income + " 行は集計に入れていません（設定で「支出から差し引く」に変えられます）。");
    $("warn").innerHTML = warn.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join(""); $("warn").style.display = warn.length ? "" : "none";
    var unTotal = s.grid.filter(function (g) { return g.cat === M.OTHER; }).map(function (g) { return g.total; })[0] || 0;
    $("sum").innerHTML = "明細 <b>" + s.count + "</b> 件　合計 <b>" + yen(s.total) + " 円</b>　期間 " + esc(s.months[0] || "") + "〜" + esc(s.months[s.months.length - 1] || "") + (unTotal ? "　<span class=\"wtxt\">未分類 " + yen(unTotal) + " 円</span>" : "");
    var head = "<tr><th>費目</th>" + s.months.map(function (m) { return "<th class=\"num\">" + esc(m.replace("-", "/")) + "</th>"; }).join("") + '<th class="num">合計</th><th class="num">割合</th></tr>';
    var body = s.grid.map(function (g) { return "<tr><td>" + esc(g.cat) + "</td>" + g.byMonth.map(function (v) { return '<td class="num">' + (v ? yen(v) : "") + "</td>"; }).join("") + '<td class="num"><b>' + yen(g.total) + '</b></td><td class="num">' + (s.total ? Math.round(g.total / s.total * 1000) / 10 + "%" : "") + "</td></tr>"; }).join("");
    var foot = "<tr><th>月の合計</th>" + s.monthTotals.map(function (v) { return '<th class="num">' + yen(v) + "</th>"; }).join("") + '<th class="num">' + yen(s.total) + "</th><th></th></tr>";
    $("grid").innerHTML = '<div class="scroll"><table class="res">' + head + body + foot + "</table></div>";
    var cats = currentRules().map(function (r) { return r.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
    $("uncat").innerHTML = s.uncategorized.length ? '<div class="scroll"><table class="res"><tr><th>店名など（決まりに足す言葉）</th><th class="num">件数</th><th class="num">金額</th><th>費目を選ぶ</th></tr>' + s.uncategorized.slice(0, 200).map(function (u, i) {
      return "<tr><td><input class=\"kw\" data-i=\"" + i + "\" value=\"" + esc(u.key) + "\" title=\"この言葉を含む明細に費目を付けます\"><div class=\"note\">例：" + esc(u.sample) + '</div></td><td class="num">' + u.count + '</td><td class="num">' + yen(u.amount) + '</td><td><select data-i="' + i + '"><option value="">選ぶ…</option>' + cats.map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("") + '<option value="__new">新しい費目…</option></select></td></tr>';
    }).join("") + "</table></div>" : '<p class="note">未分類はありません</p>';
    Array.prototype.forEach.call($("uncat").querySelectorAll("select"), function (sel) {
      sel.addEventListener("change", function () {
        var cat = sel.value; if (!cat) return;
        if (cat === "__new") { cat = (prompt("新しい費目の名前") || "").trim(); if (!cat) { sel.value = ""; return; } }
        var kw = $("uncat").querySelector('input.kw[data-i="' + sel.getAttribute("data-i") + '"]').value;
        $("rules").value = M.rulesToText(M.addRule(currentRules(), cat, kw));
        run();
      });
    });
    $("detail").innerHTML = '<div class="scroll"><table class="res"><tr><th>日付</th><th>店名・摘要</th><th class="num">金額</th><th>費目</th><th>ファイル</th></tr>' + lastItems.slice(0, 300).map(function (it) {
      return "<tr><td>" + esc(it.date) + "</td><td>" + esc(it.desc) + '</td><td class="num">' + yen(it.amount) + "</td><td>" + esc(it.cat) + '</td><td class="note">' + esc(it.file) + "</td></tr>";
    }).join("") + "</table></div>" + (lastItems.length > 300 ? '<p class="note">画面には先頭300件を表示しています。すべての明細は「明細を CSV で保存」で保存できます。</p>' : "");
  }

  function download(name, rows) {
    var blob = new Blob([M.toCsv(rows)], { type: "text/csv" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  // 読み込み
  var dropEl = $("drop"), input = $("file");
  dropEl.addEventListener("dragover", function (e) { e.preventDefault(); dropEl.classList.add("over"); });
  dropEl.addEventListener("dragleave", function () { dropEl.classList.remove("over"); });
  dropEl.addEventListener("drop", function (e) { e.preventDefault(); dropEl.classList.remove("over"); Array.prototype.forEach.call(e.dataTransfer.files, function (f) { readFile(f, addFile); }); });
  input.addEventListener("change", function () { Array.prototype.forEach.call(input.files, function (f) { readFile(f, addFile); }); input.value = ""; });
  $("pasteBtn").addEventListener("click", function () { var t = $("pasteText").value.trim(); if (t) addFile("貼り付け" + (files.length + 1), M.parseCsv(t)); });
  $("sampleBtn").addEventListener("click", function () {
    files = []; $("year").value = "2026"; $("from").value = ""; $("to").value = "";
    SAMPLE.forEach(function (s) { addFile(s.name, M.parseCsv(s.text)); });
    run(); $("result").scrollIntoView({ behavior: "smooth" });
  });
  $("runBtn").addEventListener("click", run);
  $("resetRules").addEventListener("click", function () { if (confirm("費目の決まりを最初の状態に戻しますか？")) { $("rules").value = M.DEFAULT_RULES; saveRules(M.DEFAULT_RULES); } });
  $("csvGrid").addEventListener("click", function () {
    if (!last) return;
    var rows = [["費目"].concat(last.months, ["合計"])];
    last.grid.forEach(function (g) { rows.push([g.cat].concat(g.byMonth, [g.total])); });
    rows.push(["月の合計"].concat(last.monthTotals, [last.total]));
    download("費目別_月別の集計.csv", rows);
  });
  $("csvDetail").addEventListener("click", function () {
    if (!last) return;
    download("明細_費目つき.csv", [["日付", "店名・摘要", "金額", "費目", "ファイル"]].concat(lastItems.map(function (it) { return [it.date, it.desc, it.amount, it.cat, it.file]; })));
  });
  $("printBtn").addEventListener("click", function () { window.print(); });
  $("rules").value = loadRules() || M.DEFAULT_RULES;
  $("year").value = "";
  drawFiles();
})();
