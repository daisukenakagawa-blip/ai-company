/* はがきの宛名印刷（縦書き） — 画面の動き。住所録はこのブラウザの外へ送信しない */
(function () {
  "use strict";
  var A = window.Atena;
  var LIMIT = window.ATENA_LIMIT || Infinity; // お試し版は印刷できる枚数を制限
  var $ = function (id) { return document.getElementById(id); };
  var state = { headers: [], rows: [], map: null, recs: [], cur: 0 };
  var FIELDS = [
    ["zip", "郵便番号"], ["pref", "都道府県（あれば）"], ["city", "市区町村（あれば）"], ["addr1", "住所"], ["addr2", "建物名・住所2"],
    ["sei", "姓"], ["mei", "名"], ["name", "氏名（1列）"], ["company", "会社名"], ["dept", "部署"], ["position", "役職"],
    ["keisho", "敬称"], ["print", "印刷する／しない"]
  ];

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem("atena-" + k)); localStorage.setItem("atena-" + k, JSON.stringify(v)); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---------- 読み込み ----------
  function loadRows(rows, note) {
    state.raw = rows; state.note = note;
    if (!rows.length) { $("loadMsg").textContent = "データが見つかりませんでした。"; return; }
    var hasHead = $("hasHead").checked;
    state.headers = hasHead ? rows[0].map(String) : rows[0].map(function (_, i) { return "列" + (i + 1); });
    state.rows = hasHead ? rows.slice(1) : rows;
    state.map = A.guessColumns(state.headers);
    $("loadMsg").textContent = (note ? note + "　" : "") + state.rows.length + " 件を読み込みました。";
    drawMap(); rebuild();
    $("step2").hidden = false; $("step3").hidden = false; $("step4").hidden = false;
  }
  function readFile(file) {
    var r = new FileReader();
    r.onload = function () {
      var buf = new Uint8Array(r.result);
      if (/\.(xlsx|xlsm|xls)$/i.test(file.name)) {
        if (!window.XLSX) { $("loadMsg").textContent = "Excel の読み込み部品を読み込めませんでした。CSV で保存してお試しください。"; return; }
        try {
          var wb = XLSX.read(buf, { type: "array" });
          var ws = wb.Sheets[wb.SheetNames[0]];
          var rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: "" })
            .filter(function (r) { return r.some(function (v) { return String(v).trim() !== ""; }); });
          loadRows(rows, "Excel（1枚目のシート「" + wb.SheetNames[0] + "」）");
        } catch (e) { $("loadMsg").textContent = "Excel ファイルを読み込めませんでした（パスワード付きのファイルは読めません）。"; }
        return;
      }
      var d = A.decodeBytes(buf);
      loadRows(A.parseCSV(d.text), "文字コード " + d.enc + "。");
    };
    r.readAsArrayBuffer(file);
  }

  // ---------- 列の割り当て ----------
  function opts(sel) {
    var h = '<option value="">（使わない）</option>';
    state.headers.forEach(function (name, i) {
      var ex = state.rows[0] ? String(state.rows[0][i] || "").slice(0, 14) : "";
      h += '<option value="' + i + '"' + (sel === i ? " selected" : "") + ">" + esc(name) + (ex ? "（例：" + esc(ex) + "）" : "") + "</option>";
    });
    return h;
  }
  function drawMap() {
    var h = "";
    FIELDS.forEach(function (f) {
      h += '<label class="mf"><span>' + f[1] + '</span><select data-f="' + f[0] + '">' + opts(state.map[f[0]]) + "</select></label>";
    });
    for (var k = 0; k < 4; k++) {
      h += '<label class="mf"><span>連名' + (k + 1) + '</span><select data-r="' + k + '">' + opts(state.map.renmei[k]) + "</select></label>";
    }
    $("mapBox").innerHTML = h;
    Array.prototype.forEach.call($("mapBox").querySelectorAll("select"), function (s) {
      s.onchange = function () {
        var v = s.value === "" ? null : +s.value;
        if (s.dataset.f) state.map[s.dataset.f] = v;
        else { var r = []; Array.prototype.forEach.call($("mapBox").querySelectorAll("select[data-r]"), function (x) { if (x.value !== "") r.push(+x.value); }); state.map.renmei = r; }
        rebuild();
      };
    });
  }

  // ---------- 設定 ----------
  function sender() {
    if (!$("useSender").checked) return null;
    return { zip: $("sZip").value, addr1: $("sAddr1").value, addr2: $("sAddr2").value, name: $("sName").value,
      renmei: $("sRenmei").value.split(/[、,，]/).map(function (s) { return s.trim(); }).filter(Boolean) };
  }
  function opt() {
    return { numStyle: $("numStyle").value, offsetX: +$("offX").value || 0, offsetY: +$("offY").value || 0, sender: sender(), keisho: $("keisho").value };
  }
  function saveSettings() {
    store("settings", { sZip: $("sZip").value, sAddr1: $("sAddr1").value, sAddr2: $("sAddr2").value, sName: $("sName").value, sRenmei: $("sRenmei").value,
      useSender: $("useSender").checked, numStyle: $("numStyle").value, font: $("font").value, offX: $("offX").value, offY: $("offY").value, keisho: $("keisho").value });
  }
  function loadSettings() {
    var s = store("settings"); if (!s) return;
    ["sZip", "sAddr1", "sAddr2", "sName", "sRenmei", "numStyle", "font", "offX", "offY", "keisho"].forEach(function (k) { if (s[k] != null) $(k).value = s[k]; });
    if (s.useSender != null) $("useSender").checked = s.useSender;
  }

  // ---------- 一覧 ----------
  function rebuild() {
    var o = opt();
    state.recs = state.rows.map(function (row, i) {
      var r = A.buildRecord(row, state.map, o);
      var prev = state.recs[i];
      r.on = prev && prev._k === row.join("\u0001") ? prev.on : !r.skip;
      r._k = row.join("\u0001");
      return r;
    });
    drawList(); preview();
  }
  function drawList() {
    var o = opt(), on = 0, warn = 0, h = "", dup = A.duplicates(state.recs), dupOn = 0;
    state.recs.forEach(function (r, i) {
      var L = A.layout(r, o), w = r.warn.concat(L.warn);
      if (dup[i] != null) { w = w.concat(["" + (dup[i] + 1) + "番と同じ宛名・住所です（2枚目）"]); if (r.on && state.recs[dup[i]].on) dupOn++; }
      if (r.on) on++; if (w.length && r.on) warn++;
      var nm = r.companyOnly ? r.company + " 御中" : r.names.map(function (n) { return (n.sei ? n.sei + " " : "") + n.mei; }).join("・");
      h += '<tr class="' + (i === state.cur ? "cur " : "") + (r.on ? "" : "off") + '" data-i="' + i + '"><td><input type="checkbox" data-c="' + i + '"' + (r.on ? " checked" : "") + "></td><td>" + (i + 1) +
        "</td><td>" + esc(nm) + "</td><td>" + esc(r.zip ? r.zip.slice(0, 3) + "-" + r.zip.slice(3) : r.rawZip) + "</td><td>" + esc(r.addr1) + (r.addr2 ? " " + esc(r.addr2) : "") +
        '</td><td class="w">' + esc(w.join("／")) + "</td></tr>";
    });
    $("list").innerHTML = h;
    $("count").innerHTML = "印刷する：<b>" + on + "</b> 枚" + (warn ? "　<span class='wtxt'>要確認：" + warn + " 件</span>" : "") +
      (dupOn ? "　<span class='wtxt'>同じ宛名・住所が2枚：" + dupOn + " 件（チェックを外すと1枚になります）</span>" : "") +
      (LIMIT < Infinity ? "　<span class='wtxt'>お試し版は先頭 " + LIMIT + " 枚まで印刷できます</span>" : "");
    Array.prototype.forEach.call($("list").querySelectorAll("tr"), function (tr) {
      tr.onclick = function (e) {
        var i = +tr.dataset.i;
        if (e.target.dataset.c != null) { state.recs[i].on = e.target.checked; drawList(); return; }
        state.cur = i; drawList(); preview();
      };
    });
  }

  // ---------- はがきの描画（単位 mm） ----------
  function cardHTML(rec, o, test) {
    var L = A.layout(rec, o), h = '<div class="hagaki ' + ($("font").value === "gothic" ? "gothic" : "mincho") + (test ? " test" : "") + '">';
    if (test) {
      A.ZIP_X.forEach(function (x) { h += '<div class="zbox" style="left:' + x + "mm;top:" + A.ZIP_Y + "mm;width:" + A.ZIP_W + "mm;height:" + A.ZIP_H + 'mm"></div>'; });
    }
    L.items.forEach(function (it) {
      if (it.t === "zip") {
        h += '<div class="zd" style="left:' + it.x + "mm;top:" + it.y + "mm;width:" + it.w + "mm;height:" + it.h + "mm;line-height:" + it.h + 'mm">' + esc(it.s) + "</div>";
      } else if (it.t === "text") {
        h += '<div class="tx" style="left:' + it.x + "mm;top:" + it.y + "mm;font-size:" + it.fs + 'mm">' + esc(it.s) + "</div>";
      } else {
        var chars = Array.from(it.s), n = chars.length, slots = Math.max(n, it.spread || 0), step = (slots * it.fs) / n;
        chars.forEach(function (c, k) {
          var y = it.y + (k + 0.5) * step - it.fs / 2;
          h += '<div class="ch ' + it.cls + '" style="left:' + it.x.toFixed(2) + "mm;top:" + y.toFixed(2) + "mm;width:" + it.w.toFixed(2) + "mm;height:" + it.fs.toFixed(2) + "mm;font-size:" + it.fs.toFixed(2) + 'mm">' + esc(c) + "</div>";
        });
      }
    });
    return h + "</div>";
  }
  function preview() {
    var r = state.recs[state.cur];
    if (!r) { $("pv").innerHTML = ""; return; }
    $("pv").innerHTML = cardHTML(r, opt(), true);
    var L = A.layout(r, opt()), w = r.warn.concat(L.warn);
    $("pvNote").textContent = (state.cur + 1) + " 件目" + (w.length ? "：" + w.join("／") : "");
  }

  // ---------- 印刷 ----------
  function doPrint(testOnly) {
    var o = opt(), h = "", cnt = 0;
    if (testOnly) {
      var r = state.recs[state.cur];
      if (!r) return;
      h = cardHTML(r, o, true); cnt = 1;
    } else {
      state.recs.forEach(function (r) { if (r.on && cnt < LIMIT) { h += cardHTML(r, o, $("printBoxes").checked); cnt++; } });
    }
    if (!cnt) { alert("印刷する宛名がありません。"); return; }
    $("printArea").innerHTML = h;
    saveSettings();
    setTimeout(function () { window.print(); }, 50);
  }

  // ---------- 見本のデータ（架空） ----------
  var SAMPLE = "氏名,郵便番号,住所,建物名,連名,会社名\n" +
    "見本 太郎,100-0001,東京都千代田区千代田1-1,,花子、一郎,\n" +
    "例田 さくら,530-0001,大阪府大阪市北区梅田3丁目2番10号,サンプルマンション1203号室,,\n" +
    ",060-0001,北海道札幌市中央区北一条西2-1,見本ビル5F,,株式会社サンプル\n" +
    "試田 健一,9000015,沖縄県那覇市久茂地1-2-3,,,\n";


  // ---------- 1件ずつ入力（住所録のファイルが無い人向け。保存も送信もしない） ----------
  var manual = [];
  var MHEAD = ["氏名", "郵便番号", "住所", "建物名", "連名", "会社名"];
  function manualAdd() {
    var v = ["mName", "mZip", "mAddr1", "mAddr2", "mRenmei", "mComp"].map(function (k) { return $(k).value.trim(); });
    if ((!v[0] && !v[5]) || !v[2]) { alert("氏名（または会社名）と住所を入れてください"); return; }
    manual.push(v);
    $("hasHead").checked = true;
    loadRows([MHEAD].concat(manual), "入力した宛先。");
    ["mName", "mZip", "mAddr1", "mAddr2", "mRenmei", "mComp"].forEach(function (k) { $(k).value = ""; });
    $("mInfo").textContent = manual.length + " 件を入力しました";
    state.cur = manual.length - 1; drawList(); preview(); $("mName").focus();
  }
  function manualSave() {
    if (!manual.length) { alert("まだ宛先を入力していません"); return; }
    var csv = "\uFEFF" + [MHEAD].concat(manual).map(function (r) { return r.map(function (c) { return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n") + "\r\n";
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "住所録.csv"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function init() {
    loadSettings();
    $("hasHead").onchange = function () { if (state.raw) loadRows(state.raw, state.note); };
    $("file").onchange = function () { if (this.files[0]) readFile(this.files[0]); };
    var dz = $("drop");
    dz.ondragover = function (e) { e.preventDefault(); dz.classList.add("over"); };
    dz.ondragleave = function () { dz.classList.remove("over"); };
    dz.ondrop = function (e) { e.preventDefault(); dz.classList.remove("over"); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); };
    $("pasteBtn").onclick = function () { var t = $("paste").value; if (t.trim()) loadRows(A.parseCSV(t), "貼り付け。"); };
    if ($("mAdd")) { $("mAdd").onclick = manualAdd; $("mSave").onclick = manualSave; }
    $("sampleBtn").onclick = function () { $("hasHead").checked = true; loadRows(A.parseCSV(SAMPLE), "見本のデータ（架空）。"); };
    // お試し版は、見本を読み込んだ状態で開く（2026-12-16 の実験）。自分の住所録を読み込むか入力すると入れ替わる
    if (LIMIT !== Infinity) { $("hasHead").checked = true; loadRows(A.parseCSV(SAMPLE), "いまは見本のデータ（架空）を表示しています。自分の住所録を読み込むか入力すると、入れ替わります。"); }
    ["sZip", "sAddr1", "sAddr2", "sName", "sRenmei", "useSender", "numStyle", "font", "offX", "offY", "keisho"].forEach(function (k) {
      $(k).addEventListener("input", function () { saveSettings(); if (state.rows.length) rebuild(); });
      $(k).addEventListener("change", function () { saveSettings(); if (state.rows.length) rebuild(); });
    });
    $("prev").onclick = function () { if (state.cur > 0) { state.cur--; drawList(); preview(); } };
    $("next").onclick = function () { if (state.cur < state.recs.length - 1) { state.cur++; drawList(); preview(); } };
    $("printBtn").onclick = function () { doPrint(false); };
    $("testBtn").onclick = function () { doPrint(true); };
    $("allOn").onclick = function () { state.recs.forEach(function (r) { r.on = true; }); drawList(); };
    $("allOff").onclick = function () { state.recs.forEach(function (r) { r.on = false; }); drawList(); };
    // 喪中はがきの差出人を外す（2026-12-14）：名前が一致する人のチェックを外す。姓だけ・「○○家」は同じ姓の人を全員
    // 2026-12-26：同じ名前の欄から「一致する人だけ」を選ぶ（喪中はがきをいただいた方への寒中見舞い・年賀状の返事に）
    function mochuMatch() {
      var nz = function (s) { s = String(s || ""); s = s.normalize ? s.normalize("NFKC") : s; return s.replace(/[\s　]+/g, "").replace(/(様|殿|さん)$/, ""); };
      var want = $("mochuList").value.split(/\r?\n/).map(nz).filter(Boolean), idx = {}, miss = [];
      want.forEach(function (w) {
        var fam = /家$/.test(w) ? w.slice(0, -1) : null, found = false;
        state.recs.forEach(function (r, i) {
          var m = (r.names || []).some(function (n) { var sei = nz(n.sei), full = sei + nz(n.mei); return w === full || (fam !== null ? fam === sei : w === sei); });
          if (m) { idx[i] = 1; found = true; }
        });
        if (!found) miss.push(w);
      });
      return { want: want, idx: idx, miss: miss };
    }
    function nm(r) { return (r.names[0].sei || "") + " " + (r.names[0].mei || ""); }
    if ($("mochuBtn")) $("mochuBtn").onclick = function () {
      var M = mochuMatch(), hit = [];
      state.recs.forEach(function (r, i) { if (M.idx[i] && r.on) { r.on = false; hit.push(nm(r)); } });
      drawList();
      $("mochuMsg").textContent = "外した：" + hit.length + " 件" + (hit.length ? "（" + hit.join("、") + "）" : "") + (M.miss.length ? "　住所録に見つからない：" + M.miss.join("、") : "");
    };
    if ($("mochuOnlyBtn")) $("mochuOnlyBtn").onclick = function () {
      var M = mochuMatch(), hit = [];
      if (!M.want.length) { alert("喪中はがきをいただいた方の名前を、1行に1人書いてください。"); return; }
      state.recs.forEach(function (r, i) { r.on = !!M.idx[i]; if (r.on) hit.push(nm(r)); });
      var first = state.recs.findIndex(function (r) { return r.on; });
      if (first >= 0) state.cur = first;
      drawList(); if (first >= 0) preview();
      $("mochuMsg").textContent = "この方だけを選んだ：" + hit.length + " 件" + (hit.length ? "（" + hit.join("、") + "）" : "") + (M.miss.length ? "　住所録に見つからない：" + M.miss.join("、") : "") + "。寒中見舞いの文面は「はがきの文面印刷」で作れます。";
    };
    // 引っ越した方の住所を書き換える・住所録を保存する（2026-12-21）。書き換えはこの画面の中だけ（送信しない）
    if ($("chgBtn")) $("chgBtn").onclick = function () {
      if (!state.rows.length) { alert("先に住所録を読み込んでください。"); return; }
      if (state.map.zip == null || state.map.addr1 == null) { alert("「2. 列の割り当て」で郵便番号と住所の列を選んでください。"); return; }
      var R = A.applyChanges(state.rows, state.map, $("chgList").value);
      if (!R.done.length && !R.miss.length && !R.dup.length && !R.bad.length) { alert("新しい住所を「氏名,郵便番号,住所,建物名」の順で書いてください。"); return; }
      state.rows = R.rows; if (state.raw) state.raw = ($("hasHead").checked ? [state.raw[0]] : []).concat(state.rows);
      rebuild();
      if (R.done.length) { state.cur = R.done[0].i; drawList(); preview(); }
      $("chgMsg").textContent = "書き換えた：" + R.done.length + " 件" + (R.done.length ? "（" + R.done.map(function (d) { return d.name; }).join("、") + "）" : "") +
        (R.miss.length ? "　住所録に見つからない：" + R.miss.join("、") : "") + (R.dup.length ? "　同じ名前が複数あるため書き換えていない：" + R.dup.join("、") : "") + (R.bad.length ? "　読めない行：" + R.bad.length + " 行" : "") +
        (R.done.length ? "　※ 住所録のファイルは書き換わっていません。「住所録を CSV で保存」で保存してください。" : "");
    };
    if ($("saveAllBtn")) $("saveAllBtn").onclick = function () {
      if (!state.rows.length) { alert("先に住所録を読み込んでください。"); return; }
      var head = $("hasHead").checked ? state.headers.slice() : state.headers.map(function (_, i) { return "列" + (i + 1); });
      // 今回の印刷のチェックは「今回の印刷」の列に記録だけする（喪中で外した人を来年まで外さないよう、読み込みの「印刷する／しない」には使わない名前）
      var ci = head.indexOf("今回の印刷"), rows;
      if (ci < 0) { ci = head.length; head.push("今回の印刷"); }
      rows = state.rows.map(function (r, i) { var x = r.slice(); while (x.length < head.length) x.push(""); x[ci] = state.recs[i] && state.recs[i].on ? "印刷した" : "外した"; return x; });
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([A.toCSV([head].concat(rows))], { type: "text/csv" })); a.download = "住所録.csv"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
  }
  document.addEventListener("DOMContentLoaded", init);
  window.AtenaApp = { state: state, rebuild: rebuild };
})();
