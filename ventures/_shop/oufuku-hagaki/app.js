(function () {
  "use strict";
  var C = window.GC, O = window.Oufuku, A = window.Atena, T = window.Tate, $ = C.$, LIMIT = window.GC_LIMIT || 0;
  var ids = ["font", "num", "keisho", "useSender", "prename", "ans", "size", "rZip", "rAddr1", "rAddr2", "rName", "offX", "offY"], st = C.settings("oufuku-hagaki-v1", ids), done = false;
  var SAMPLE = "氏名,郵便番号,住所,建物名\n例田 さくら,530-0001,大阪府大阪市北区梅田3丁目2番10号,サンプルマンション1203号室\n試田 健一,900-0015,沖縄県那覇市久茂地1-2-3,\n見本 花子,060-0001,北海道札幌市中央区北一条西2-1,";
  function tpl() { return O.TEMPLATES[+$("tpl").value]; }
  function addrHTML(L, frame) {
    var h = frame ? A.ZIP_X.map(function (x) { return '<i class="zb" style="left:' + x + "mm;top:" + A.ZIP_Y + "mm;width:" + A.ZIP_W + "mm;height:" + A.ZIP_H + 'mm"></i>'; }).join("") : "";
    return h + L.items.map(function (it) {
      var box = "left:" + it.x.toFixed(2) + "mm;top:" + it.y.toFixed(2) + "mm;";
      if (it.t === "zip") return '<span class="zd" style="' + box + "width:" + it.w + "mm;height:" + it.h + "mm;line-height:" + it.h + 'mm">' + C.esc(it.s) + "</span>";
      if (it.t === "text") return '<span class="tx" style="' + box + "font-size:" + it.fs + 'mm">' + C.esc(it.s) + "</span>";
      var a = Array.from(it.s), step = Math.max(a.length, it.spread || 0) * it.fs / a.length;
      return a.map(function (c, k) { return c === "　" ? "" : '<span class="ch" style="left:' + it.x.toFixed(2) + "mm;top:" + (it.y + (k + .5) * step - it.fs / 2).toFixed(2) + "mm;width:" + it.w.toFixed(2) + "mm;height:" + it.fs.toFixed(2) + "mm;font-size:" + it.fs.toFixed(2) + 'mm">' + C.esc(c) + "</span>"; }).join("");
    }).join("");
  }
  function replyHTML(R) {
    return R.boxes.map(function (b) { return '<i class="bx" style="left:' + b.x.toFixed(2) + "mm;top:" + b.y + "mm;width:" + b.w.toFixed(2) + "mm;height:" + b.h + 'mm"></i>'; }).join("") +
      R.lines.map(function (b) { return '<i class="ln" style="left:' + b.x.toFixed(2) + "mm;top:" + b.y + "mm;height:" + b.h + 'mm"></i>'; }).join("") + T.html(R.items);
  }
  function tag(l, r) { return '<b class="tag" style="left:2mm">' + l + '</b><b class="tag" style="left:102mm">' + r + '</b><i class="fold"></i>'; }
  function run() {
    var rows = A.parseCSV($("list").value), msgs = [], num = $("num").value;
    if (!rows.length) { alert("宛先を貼り付けるか、住所録のファイルを選んでください"); return; }
    var map = A.guessColumns(rows[0]);
    if (map.name == null && map.sei == null && map.mei == null && map.company == null || map.addr1 == null) { alert("1行目に「氏名」「郵便番号」「住所」などの見出しが必要です。Excel の見出しの行ごと貼り付けてください。"); return; }
    var head = rows[0], recs = rows.slice(1).map(function (r) { return A.buildRecord(r, map, { keisho: $("keisho").value }); }), skip = recs.filter(function (r) { return r.skip; }).length;
    recs = recs.filter(function (r) { return !r.skip; }); var all = recs.length;
    if (!all) { alert("印刷する宛先がありません"); return; }
    if (skip) msgs.push("「印刷」の列に × などがある " + skip + " 件を外しました。");
    if (LIMIT && all > LIMIT) { msgs.push("お試し版のため、宛名の面は先頭の " + LIMIT + " 枚だけ作りました（全部で " + all + " 件）。"); recs = recs.slice(0, LIMIT); }
    var back = { zip: $("rZip").value, addr1: $("rAddr1").value.trim(), addr2: $("rAddr2").value.trim(), name: $("rName").value.trim(), num: num };
    var sender = $("useSender").checked ? back : null, items = {}; O.ITEMS.forEach(function (i) { if ($("i_" + i[0]).checked) items[i[0]] = 1; });
    var rd = { event: $("event").value.trim(), ans: $("ans").value, items: items, msg: $("msg").value.trim(), num: num }, bad = [];
    var mv = '<div class="mv" style="transform:translate(' + (+$("offX").value || 0) + "mm," + (+$("offY").value || 0) + 'mm)">', mark = LIMIT ? '<b class="trial">お試し版</b>' : "", over = false;
    var pages = recs.map(function (r, i) {
      var L = A.layout(r, { numStyle: num, sender: sender }), w = r.warn.concat(L.warn), nm = r.names.length ? r.names.map(function (n) { return (n.sei ? n.sei + " " : "") + n.mei; }).join("・") : r.company;
      if (w.length) bad.push((nm || i + 1 + "件目") + "：" + w.join("・"));
      var R = O.reply(rd, $("prename").checked && r.names.length ? (r.names[0].sei ? r.names[0].sei + " " : "") + r.names[0].mei : ""); if (!R.ok) over = true;
      return tag("往信の宛名", "返信の文面") + mv + addrHTML(L, true) + replyHTML(R) + "</div>";
    });
    var B = O.replyAddr(back), G = O.guide({ title: $("title").value.trim(), body: $("body").value, date: $("date").value.trim(), from: $("from").value, size: $("size").value, num: num });
    pages.push(tag("返信の宛名", "往信の文面（案内）") + mv + addrHTML(B.layout, true) + T.html(G.items) + mark + "</div>");
    if (bad.length) msgs.push("確かめてください：" + bad.slice(0, 6).join("／") + (bad.length > 6 ? " ほか " + (bad.length - 6) + " 件" : ""));
    if (B.rec.warn.length) msgs.push("返信先（幹事・事務局）：" + B.rec.warn.join("・"));
    if (over) msgs.push("返信の文面に入れる項目が多すぎて入りきりません。項目を減らしてください。");
    if (!G.ok) msgs.push("案内の文章が長すぎて入りきりません。文章を短くしてください。"); else if (G.fs < 2.7) msgs.push("案内の文字が小さくなっています。文章を短くすると大きくなります。");
    if (/[○〇]{2,}|○月○日|0000-0000/.test($("body").value)) msgs.push("文例の「○○」「○月○日」や電話番号が残っています。印刷の前に書き替えてください。");
    if (items.inin) msgs.push("委任状の文言・議長への一任の扱い・押印や議決権の数の要否は、会の規約で確かめてください。");
    msgs.push("使った列：" + ["name", "sei", "mei", "company", "zip", "pref", "city", "addr1", "addr2"].filter(function (k) { return map[k] != null; }).map(function (k) { return head[map[k]]; }).concat(map.renmei.map(function (i) { return head[i]; })).join("・"));
    st.save(); done = true; $("sheets").className = $("font").value + ($("frame").checked ? " frame" : "");
    C.showSheets(pages); C.showMsgs(msgs); $("sheets").lastChild.classList.add("bk");
    $("printA").textContent = "① 宛名の面を印刷（" + recs.length + "枚）"; $("printB").textContent = "② 案内の面を印刷（1枚分）";
    $("count").textContent = "②は印刷画面の「部数」を " + (LIMIT ? recs.length : all) + " にします";
  }
  function setTpl() { var t = tpl(); $("title").value = t.title; $("body").value = t.body; $("event").value = t.event; $("msg").value = t.msg || "ご連絡"; $("ans").value = t.id === "moushikomi" ? "kibou" : "gozen"; O.ITEMS.forEach(function (i) { $("i_" + i[0]).checked = t.items.indexOf(i[0]) >= 0; }); }
  function readList(f) {
    f.arrayBuffer().then(function (b) {
      if (/\.(xlsx|xlsm|xls)$/i.test(f.name)) { try { var wb = XLSX.read(new Uint8Array(b), { type: "array" }); $("list").value = XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]]); } catch (e) { alert("Excel ファイルを読み込めませんでした（パスワード付きのファイルは読めません）"); return; } }
      else $("list").value = A.decodeBytes(b).text;
      if (done) run();
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    $("tpl").innerHTML = O.TEMPLATES.map(function (t, i) { return '<option value="' + i + '">' + t.name + "</option>"; }).join("");
    $("items").innerHTML = O.ITEMS.map(function (i) { return '<label><input type="checkbox" id="i_' + i[0] + '"> ' + i[1] + "</label>"; }).join("");
    st.load(); setTpl();
    $("tpl").onchange = function () { setTpl(); if (done) run(); }; $("file").onchange = function () { if (this.files[0]) readList(this.files[0]); };
    $("sampleBtn").onclick = function () {
      $("list").value = SAMPLE; if (!$("rName").value) { $("rZip").value = "100-0001"; $("rAddr1").value = "東京都千代田区千代田1-2-3"; $("rName").value = "見本 太郎"; }
      if (!$("from").value || /^見本の会/.test($("from").value)) { $("date").value = "令和9年" + { dousou: 3, soukai: 4, nomikai: 1, houji: 4, moushikomi: 5 }[tpl().id] + "月"; $("from").value = "見本の会\n幹事　見本 太郎"; } run(); $("result").scrollIntoView({ behavior: "smooth" });
    };
    $("runBtn").onclick = run;
    $("printA").onclick = function () { C.print("only-a"); }; $("printB").onclick = function () { C.print("only-b"); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["frame", "title", "body", "date", "from", "event", "msg", "list"], O.ITEMS.map(function (i) { return "i_" + i[0]; })).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
