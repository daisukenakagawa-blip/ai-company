/* 年賀状の返信チェック：画面（データはブラウザの中だけで処理し、保存・送信しない） */
(function () {
  "use strict";
  var H = window.Henshin, LIMIT = window.HENSHIN_LIMIT || 0;
  var $ = function (id) { return document.getElementById(id); };
  var bookRows = null, bookHead = [], recvLines = [], last = null;

  var SAMPLE_BOOK = "氏名,郵便番号,住所,連名,今年送付\n山田 太郎,100-0001,東京都千代田区千代田1-1,花子・一郎,○\n髙橋 美咲,150-0001,東京都渋谷区神宮前1-2-3,,○\n佐藤 健,530-0001,大阪府大阪市北区梅田1-1-1,,○\n鈴木 一郎,460-0001,愛知県名古屋市中区三の丸1-1,,○\n渡邊 誠,060-0001,北海道札幌市中央区北一条西1,,○\n伊藤 さくら,812-0011,福岡県福岡市博多区博多駅前1-1,,喪中\n";
  var SAMPLE_RECV = "山田花子 様 123456\n高橋美咲 803456\n佐藤 裕子 550918\n田中 次郎\n渡辺 誠さん 201452\n小林家ご一同様 777777";
  var SAMPLE_LOTTO = "1等 765432\n2等 3456\n3等 18 52";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function readFile(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      try {
        if (/\.xlsx?$/i.test(file.name)) {
          var wb = XLSX.read(new Uint8Array(r.result), { type: "array" });
          var ws = wb.Sheets[wb.SheetNames[0]];
          cb(XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: false }).filter(function (row) { return row.some(function (c) { return String(c).trim() !== ""; }); }));
        } else cb(H.parseCsv(H.decodeBytes(r.result)));
      } catch (e) { alert("ファイルを読み込めませんでした：" + e.message); }
    };
    r.readAsArrayBuffer(file);
  }
  function drop(el, input, cb) {
    el.addEventListener("dragover", function (e) { e.preventDefault(); el.classList.add("over"); });
    el.addEventListener("dragleave", function () { el.classList.remove("over"); });
    el.addEventListener("drop", function (e) { e.preventDefault(); el.classList.remove("over"); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0], cb); });
    input.addEventListener("change", function () { if (input.files[0]) readFile(input.files[0], cb); });
  }

  // 住所録
  function setBook(rows) {
    if (!rows || rows.length < 2) { alert("住所録は、1行目に見出し、2行目から1人ずつの表にしてください"); return; }
    bookHead = rows[0].map(String); bookRows = rows.slice(1);
    var g = H.guessColumns(bookHead);
    ["name", "sei", "mei", "renmei", "sent"].forEach(function (k) {
      var sel = $("c-" + k); sel.innerHTML = '<option value="-1">（使わない）</option>' + bookHead.map(function (h, i) { return '<option value="' + i + '">' + esc(h || ("列" + (i + 1))) + "</option>"; }).join("");
      sel.value = String(g[k]);
    });
    if (g.name < 0 && g.sei < 0) $("c-name").value = "0";
    $("bookInfo").textContent = bookRows.length + " 人分を読み込みました（見出し：" + bookHead.join("・") + "）";
    $("cols").style.display = "";
  }
  function bookPeople() {
    var c = {}; ["name", "sei", "mei", "renmei", "sent"].forEach(function (k) { c[k] = parseInt($("c-" + k).value, 10); });
    var out = [];
    bookRows.forEach(function (row, i) {
      if (c.sent >= 0 && $("onlySent").checked && !H.truthy(row[c.sent])) return;
      var f = { name: c.name >= 0 ? row[c.name] : "", sei: c.sei >= 0 ? row[c.sei] : "", mei: c.mei >= 0 ? row[c.mei] : "", renmei: c.renmei >= 0 ? row[c.renmei] : "" };
      if (!String(f.name + f.sei + f.mei).trim()) return;
      out.push(H.bookPerson(i, f, row));
    });
    return out;
  }

  // 届いた年賀状
  function setRecvFromRows(rows) {
    var g = H.guessColumns(rows[0].map(String)), col = g.name >= 0 ? g.name : 0, start = g.name >= 0 ? 1 : 0;
    $("recv").value = rows.slice(start).map(function (r) { return g.name < 0 && g.sei >= 0 ? (r[g.sei] + " " + (r[g.mei] || "")) : r[col]; }).filter(Boolean).join("\n");
  }

  function run() {
    if (!bookRows) { alert("先に住所録を読み込んでください"); return; }
    var people = bookPeople();
    var lines = $("recv").value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) { alert("届いた年賀状の差出人を、1行に1枚ずつ入力してください"); return; }
    var cut = "";
    if (LIMIT && (people.length > LIMIT || lines.length > LIMIT)) {
      cut = "お試し版のため、住所録と届いた年賀状は先頭 " + LIMIT + " 件ずつだけ照合しました（住所録 " + people.length + " 件・届いた " + lines.length + " 枚）。全部を照合するには製品版をお使いください。";
      people = people.slice(0, LIMIT); lines = lines.slice(0, LIMIT);
    }
    var cards = lines.map(H.splitLotto);
    last = H.match(people, cards.map(function (c) { return c.name; }));
    render(last, cut);
    renderLotto(cards);
  }

  function table(head, rows) {
    if (!rows.length) return '<p class="note">ありません</p>';
    return '<table class="res"><tr>' + head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr>" + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
  }
  function render(r, cut) {
    $("result").style.display = "";
    $("cut").textContent = cut; $("cut").style.display = cut ? "" : "none";
    $("sum").innerHTML = "<b>返信が必要 " + r.needReply.length + " 人</b>　要確認 " + r.unsure.length + " 人　やり取り済み " + r.both.length + " 人　出したが届いていない " + r.notReceived.length + " 人";
    $("t-need").innerHTML = table(["", "差出人（入力どおり）"], r.needReply.map(function (x) { return ['<span class="box"></span>', esc(x.line)]; }));
    $("t-unsure").innerHTML = table(["", "差出人", "住所録の同じ名字の人"], r.unsure.map(function (x) { return ['<span class="box"></span>', esc(x.line), esc(x.candidates.join("、"))]; }));
    $("t-both").innerHTML = table(["差出人", "住所録の人", ""], r.both.map(function (x) { return [esc(x.line), esc(x.people.join("、")), x.yure ? '<span class="wtxt">字の違いあり</span>' : ""]; }));
    $("t-not").innerHTML = table(["住所録の名前"], r.notReceived.map(function (p) { return [esc(p.name)]; }));
  }

  // お年玉くじの照合（当選番号を入れたときだけ）
  function renderLotto(cards) {
    var box = $("lottoRes"), t = $("lotto").value.trim();
    if (!t) { box.style.display = "none"; return; }
    var r = H.checkLotto(cards, t);
    var h = "<h3>お年玉くじの当選（番号を入れた " + r.withNum + " 枚を照合）</h3>";
    if (r.bad.length) h += '<p class="notice">当選番号の書き方が読めない行があります：' + esc(r.bad.join("、")) + "（「1等 123456」「3等 12 34」の形）</p>";
    if (!r.withNum) h += '<p class="note">届いた年賀状の行の末尾に、はがきの6桁の番号が入っていません（例「山田太郎 123456」）。</p>';
    h += r.hits.length ? table(["", "差出人", "はがきの番号", "当選"], r.hits.map(function (x) { return ['<span class="box"></span>', esc(x.name), esc(x.number), "<b>" + esc(x.label) + "</b>（下" + x.win.length + "桁 " + esc(x.win) + "）"]; })) : '<p class="note">当選した番号はありませんでした。</p>';
    if (r.noNum) h += '<p class="note">番号の入っていない ' + r.noNum + " 枚は照合していません。</p>";
    h += '<p class="note">当選番号・賞品・引き換えの期間は、日本郵便の発表で必ず確かめてください。このツールは入力した番号の下の桁が一致するかだけを調べます。</p>';
    box.innerHTML = h; box.style.display = "";
  }

  function download(name, rows) {
    var blob = new Blob([H.toCsv(rows)], { type: "text/csv" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  drop($("dropBook"), $("fileBook"), setBook);
  drop($("dropRecv"), $("fileRecv"), setRecvFromRows);
  $("pasteBook").addEventListener("click", function () { var t = $("bookText").value.trim(); if (t) setBook(H.parseCsv(t)); });
  $("sampleBtn").addEventListener("click", function () { setBook(H.parseCsv(SAMPLE_BOOK)); $("recv").value = SAMPLE_RECV; $("lotto").value = SAMPLE_LOTTO; run(); $("result").scrollIntoView({ behavior: "smooth" }); });
  $("runBtn").addEventListener("click", run);
  $("csvNeed").addEventListener("click", function () {
    if (!last) return;
    var rows = [["氏名", "区分", "住所録の同じ名字の人", "郵便番号", "住所", "一言"]];
    last.needReply.forEach(function (x) { rows.push([H.displayName(x.line), "返信が必要", "", "", "", ""]); });
    last.unsure.forEach(function (x) { rows.push([H.displayName(x.line), "要確認", x.candidates.join("、"), "", "", ""]); });
    download("年賀状_返信が必要.csv", rows);
  });
  $("csvNot").addEventListener("click", function () {
    if (!last) return;
    download("年賀状_出したが届いていない.csv", [bookHead].concat(last.notReceived.map(function (p) { return p.row; })));
  });
  $("printBtn").addEventListener("click", function () { window.print(); });
})();
