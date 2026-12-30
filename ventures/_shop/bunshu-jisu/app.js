(function () {
  "use strict";
  var C = window.GC, B = window.Bunshu, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var IDS = ["cols", "lines", "maxSheets", "minRate", "headLines", "hang", "halfPair", "needTitle", "pageLines", "start", "minPages", "even", "by"];
  var st = C.settings("bunshu-jisu-v1", IDS);
  var last = null;
  function opt() {
    return { cols: +$("cols").value || 20, lines: +$("lines").value || 20, sheets: +$("maxSheets").value || 0, minRate: +$("minRate").value || 0, headLines: +$("headLines").value || 0,
      hang: $("hang").checked, halfPair: $("halfPair").checked, needTitle: $("needTitle").checked };
  }
  function readFiles(fs) {
    var list = Array.prototype.filter.call(fs, function (f) { return /\.txt$/i.test(f.name) || /^text\//.test(f.type); });
    if (!list.length) { alert("テキストファイル（.txt）を選んでください。Word の原稿は、本文をコピーして下の欄に貼り付けてください。"); return; }
    Promise.all(list.map(function (f) { return f.arrayBuffer().then(function (b) { return { name: f.name, text: C.decode(b) }; }); })).then(function (rs) {
      rs.sort(function (a, b) { return a.name.localeCompare(b.name, "ja", { numeric: true }); });
      var add = rs.map(function (r) { return /^[\s\u3000]*(?:[■◆●]|【)/m.test(r.text) ? r.text.trim() : "■" + r.name.replace(/\.txt$/i, "") + "\n" + r.text.trim(); }).join("\n\n");
      $("src").value = ($("src").value.trim() ? $("src").value.trim() + "\n\n" : "") + add;
      $("picked").textContent = rs.length + " 個のファイルを読み込みました（ファイル名を名前にしました）";
    });
  }
  function run() {
    st.save();
    var sp = B.split($("src").value), o = opt(), msgs = [];
    if (!sp.list.length) { alert("原稿が見つかりません。1人ごとに「■名前」の行から始めてください（見本を参考に）。"); return; }
    if (sp.before) msgs.push("最初の「■名前」より前の " + sp.before + " 行は、どの人の原稿でもないため飛ばしました");
    var ros = B.roster($("ros").value), m = B.match(sp.list, ros);
    var res = B.order(sp.list.map(function (r) { return B.check(r, o); }), ros, $("by").value);
    var all = res.length;
    if (LIMIT && res.length > LIMIT) { res = res.slice(0, LIMIT); msgs.push("お試し版のため、結果は先頭の " + LIMIT + " 人分だけを出しました（全部で " + all + " 人）。"); }
    var pl = +$("pageLines").value || o.lines, pa = B.assign(res, { pageLines: pl, start: +$("start").value || 1, minPages: +$("minPages").value || 1, even: $("even").checked });
    last = { res: res, pa: pa, m: m, o: o, all: all, ros: ros };
    C.showMsgs(msgs);
    var cnt = { OK: 0, 多い: 0, 少ない: 0, 空: 0 }; res.forEach(function (r) { cnt[r.status]++; });
    var maxTxt = o.sheets ? "上限 " + Math.round(o.sheets * o.lines) + " 行（" + o.cols + "字×" + o.lines + "行×" + o.sheets + "枚" + (o.headLines ? "、題名と名前の " + o.headLines + " 行を含む" : "") + "）" : "上限なし";
    var h = '<p><b>' + all + ' 人の原稿</b>：OK ' + cnt.OK + '・多い ' + cnt["多い"] + '・少ない ' + cnt["少ない"] + '・空 ' + cnt["空"] + '。' + esc(maxTxt) + (pa.length ? '。ページは ' + pa[0].from + '〜' + pa[pa.length - 1].to + '（' + (pa[pa.length - 1].to - pa[0].from + 1) + ' ページ）' : '') + '</p>';
    var mm = [];
    if (ros.length) {
      mm.push("名簿 " + ros.length + " 人のうち、原稿がないのは " + m.missing.length + " 人" + (m.missing.length ? "：" + m.missing.join("、") : ""));
      if (m.unknown.length) mm.push("名簿にない名前：" + m.unknown.map(function (u) { return u + (m.candidates[u] ? "（「" + m.candidates[u].join("」「") + "」の書き間違い？）" : ""); }).join("、"));
    }
    if (m.dup.length) mm.push("同じ名前の原稿が2つ以上：" + m.dup.join("、"));
    if (mm.length) h += '<ul class="notice">' + mm.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    $("summary").innerHTML = h;
    last.head = '<div class="ph">' + h.replace(/<ul class="notice">/, "<ul>") + "</div>";
    $("tbody").innerHTML = res.map(function (r, i) {
      var cls = r.status === "OK" ? "ok" : "ng", sv = r.status === "多い" ? r.diff + " 行多い" : r.status === "少ない" ? "あと " + r.diff + " 行" : r.status;
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(r.name) + (r.title ? '<br><span class="note">' + esc(r.title) + '</span>' : '') + '</td><td class="n">' + r.chars + '</td><td class="n">' + r.lines + '</td><td class="n">' + r.sheets.toFixed(2) + '</td><td class="' + cls + '">' + esc(sv) + '</td><td class="n">' + pa[i].from + (pa[i].to > pa[i].from ? "–" + pa[i].to : "") + '</td><td class="nt">' + esc(r.notes.join("／")) + '</td><td class="noprint"><button type="button" class="sub pvb" data-i="' + i + '">原稿用紙で見る</button></td></tr>';
    }).join("");
    $("csvBtn").disabled = false; $("result").style.display = ""; $("gk").innerHTML = "";
    sheets();
  }
  // 印刷用の一覧（A4・1枚 24 人）
  function sheets() {
    var r = last.res, pa = last.pa, per = 24, pages = [];
    for (var s = 0; s < r.length; s += per) {
      var rows = r.slice(s, s + per).map(function (x, k) { var i = s + k, sv = x.status === "多い" ? x.diff + "行多い" : x.status === "少ない" ? "あと" + x.diff + "行" : x.status;
        return "<tr><td>" + (i + 1) + "</td><td>" + esc(x.name) + "</td><td>" + esc(x.title) + "</td><td class=n>" + x.chars + "</td><td class=n>" + x.lines + "</td><td>" + esc(sv) + "</td><td class=n>" + pa[i].from + (pa[i].to > pa[i].from ? "–" + pa[i].to : "") + "</td><td class=nt>" + esc(x.notes.join("／")) + "</td></tr>"; }).join("");
      pages.push('<div class="pt"><h3>原稿の字数チェック（' + (s / per + 1) + '／' + Math.ceil(r.length / per) + '）</h3>' + (s ? "" : last.head) + '<table class="pl"><thead><tr><th>順</th><th>名前</th><th>題名</th><th>字数</th><th>行数</th><th>判定</th><th>ページ</th><th>注意</th></tr></thead><tbody>' + rows + "</tbody></table></div>");
    }
    C.showSheets(pages);
  }
  function genkou(i) {
    var r = last.res[i], o = last.o, max = r.max - o.headLines, h = '<h3 style="margin:8px 0">' + esc(r.name) + (r.title ? "「" + esc(r.title) + "」" : "") + '：' + r.lines + ' 行' + (o.headLines ? "（題名と名前の " + o.headLines + " 行を含む）" : "") + (r.max ? "・赤は上限を超えた行" : "") + '</h3><div class="gkw"><div class="gk" style="grid-template-columns:2.4em repeat(' + o.cols + ',1.6em) 1.6em">';
    r.rows.forEach(function (row, k) {
      var over = r.max && k >= max, sheet = (k + o.headLines) % o.lines === 0 && k ? " sh" : "";
      h += '<div class="ln' + sheet + '">' + (k + 1 + o.headLines) + "</div>";
      for (var c = 0; c <= o.cols; c++) { var v = row[c] || ""; h += '<div class="c' + (c === o.cols ? " hang" : "") + (over ? " over" : "") + sheet + '">' + esc(v) + "</div>"; }
    });
    h += '</div></div><p class="note">1行 ' + o.cols + ' マス、右端の細い列は行頭に来た句読点をぶら下げた所です。太い線は原稿用紙の1枚の区切りです。</p>';
    $("gk").innerHTML = h; $("gk").scrollIntoView({ behavior: "smooth" });
  }
  var SAMPLE = "■見本 花子\n題名：六年間の思い出\n　わたしが一番心に残っているのは、五年生の林間学校です。山の上でみんなで見た星は、今まで見た中で一番きれいでした。夜、班の友だちと「また来ようね。」と約束しました。\n　六年生になって、委員会の仕事をがんばりました。中学校でも、新しいことにちょうせんしたいです。\n\n■見本 太朗\n題名：サッカー\n　ぼくは三年生からサッカーを続けてきました。" + "練習はつらいこともありましたが、仲間といっしょにがんばれました。".repeat(9) + "\n\n■例田 一郎\n　ぼくの夢は、パン屋さんになることです。①おいしいパンを作る、②お店を開く、の二つが目標です。" + "毎朝早く起きて、家族のためにパンを焼く練習をしています。".repeat(12) + "\n\n■例田 さくら\n題名：ありがとう\n　六年間、たくさんの人に支えられてきました。(先生、友だち、家族)本当にありがとう。\n";
  var SAMPLE_ROS = "6年1組,1,見本 花子\n6年1組,2,見本 太郎\n6年1組,3,例田 一郎\n6年1組,4,例田 さくら\n6年1組,5,試田 健";
  document.addEventListener("DOMContentLoaded", function () {
    st.load();
    $("file").addEventListener("change", function (e) { readFiles(e.target.files); e.target.value = ""; });
    $("sampleBtn").onclick = function () {
      $("src").value = SAMPLE; $("ros").value = SAMPLE_ROS; $("cols").value = "20"; $("lines").value = "20"; $("maxSheets").value = "1"; $("minRate").value = "0.5"; $("headLines").value = "2"; $("needTitle").checked = true; $("by").value = "roster"; $("pageLines").value = ""; $("start").value = "1";
      run(); $("result").scrollIntoView({ behavior: "smooth" });
    };
    $("runBtn").onclick = run;
    $("tbody").addEventListener("click", function (e) { var b = e.target.closest(".pvb"); if (b) genkou(+b.dataset.i); });
    $("printBtn").onclick = function () { C.print(); };
    $("csvBtn").onclick = function () {
      if (!last) return;
      var rows = [["順", "名前", "題名", "字数", "行数", "原稿用紙の枚数", "判定", "上限の行数", "ページ（から）", "ページ（まで）", "ページ数", "注意"]];
      last.res.forEach(function (r, i) { rows.push([i + 1, r.name, r.title, r.chars, r.lines, r.sheets.toFixed(2), r.status === "多い" ? r.diff + "行多い" : r.status === "少ない" ? "あと" + r.diff + "行" : r.status, r.max || "", last.pa[i].from, last.pa[i].to, last.pa[i].pages, r.notes.join("／")]); });
      last.m.missing.forEach(function (n) { rows.push(["", n, "", "", "", "", "未提出", "", "", "", "", "名簿にあるが原稿がない"]); });
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([B.toCSV(rows)], { type: "text/csv" })); a.download = "原稿の字数チェック.csv"; document.body.appendChild(a); a.click(); a.remove();
    };
  });
})();
