(function () {
  "use strict";
  var C = window.GC, S = window.Shiki, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["tpl", "dir", "num", "zen", "font", "pos", "hand", "frame", "color", "start", "kPos", "kHand", "kMek", "kMC"], st = C.settings("shiki-shidai-v1", ids), done = false;
  // 文例：一般的な形。順番・呼び方は学校・団体・地域で違う
  var TPL = [
    ["卒業式", "第○回\n卒業証書授与式　式次第", "開式の辞,教頭,2\n国歌・校歌斉唱,,5\n卒業証書授与,校長,30\n校長式辞,校長,8\n来賓祝辞,,8\n祝電披露,,3\n在校生送辞,在校生代表,5\n卒業生答辞,卒業生代表,7\n式歌斉唱,,5\n閉式の辞,教頭,2"],
    ["入学式", "入学式　次第", "新入生入場,,5\n開式の辞,教頭,2\n新入生紹介,学級担任,15\n校長式辞,校長,8\n来賓祝辞,,8\n歓迎のことば,在校生代表,5\n新入生のことば,新入生代表,5\n職員紹介,,5\n閉式の辞,教頭,2\n新入生退場,,5"],
    ["表彰式・閉会式", "表彰式　次第", "開会の辞,司会,2\n成績発表,審査委員長,10\n表彰,,20\n　優勝\n　準優勝\n　敢闘賞\n講評,審査委員長,5\n主催者あいさつ,,5\n閉会の辞,司会,2"],
    ["定期総会", "定期総会　次第", "開会の辞,副会長,2\n会長あいさつ,会長,5\n来賓あいさつ,,10\n議長選出,,3\n議事,議長,50\n　第1号議案　事業報告\n　第2号議案　決算報告・監査報告\n　第3号議案　役員改選\n　第4号議案　事業計画・予算案\nその他,,10\n閉会の辞,副会長,2"],
    ["入社式", "入社式　次第", "開会の辞,司会,2\n社長あいさつ,代表取締役社長,10\n辞令交付,,15\n新入社員代表のことば,新入社員代表,5\n役員紹介,,10\n閉会の辞,司会,2"],
    ["祝賀会・懇親会", "祝賀会　次第", "開宴の辞,司会,2\n主催者あいさつ,,5\n来賓祝辞,,10\n乾杯,,3\n歓談,,50\n余興,,20\n謝辞,,5\n中締め,,3"],
    ["竣工式（式典）", "竣工式　次第", "開式の辞,司会,2\n主催者式辞,,8\n工事経過報告,,8\n感謝状贈呈,,10\n来賓祝辞,,10\nテープカット,,5\n閉式の辞,司会,2"],
    ["お別れの会・偲ぶ会", "お別れの会　次第", "開会の辞,司会,2\n黙とう,,2\nお別れのことば,,15\n献花,,30\n遺族あいさつ,,5\n閉会の辞,司会,2"]];
  function canvas(L) { var fr = $("frame").value, m = Math.min(L.W, L.H) * 0.028; return '<div class="cv" style="width:' + L.W + "mm;height:" + L.H + 'mm">' + (fr === "none" ? "" : '<div class="fr ' + fr + '" style="inset:' + m + "mm;--bw:" + Math.max(0.35, m * 0.07) + 'mm"></div>') + S.html(L) + "</div>"; }
  function run() {
    var R = S.parse($("items").value), msgs = [], items = R.items, total = items.length, vert = $("dir").value === "v", pages = [], cnt = [], n0;
    if (!total) { alert("項目を入れてください（1行に1つ。例：開式の辞,教頭）"); return; }
    if (R.bad.length) msgs.push("時間（分）を読めなかった項目：" + R.bad.join("、"));
    if (LIMIT && total > LIMIT) { items = items.slice(0, LIMIT); msgs.push("お試し版のため、最初の " + LIMIT + " 行分だけ作りました（全部で " + total + " 行）。"); }
    var sp = { title: $("title").value, sub: $("sub").value, org: $("org").value, items: items, num: $("num").value, zen: $("zen").checked };
    function end(n) { if (pages.length > n0) cnt.push(n + " " + (pages.length - n0) + "ページ"); }
    n0 = pages.length;
    if ($("kPos").checked) {
      var P = S.poster($("pos").value), L = S.layout(sp, P.w, P.h, vert), body = canvas(L);
      for (var y = 0; y < P.rows; y++) for (var x = 0; x < P.cols; x++)
        pages.push('<div class="tile"><div class="win"><div style="position:absolute;left:' + -x * S.TW + "mm;top:" + -y * S.TH + 'mm">' + body + '</div></div><i class="m" style="left:10mm;top:2mm"></i><i class="m" style="left:200mm;top:2mm"></i><i class="m" style="left:10mm;top:288mm"></i><i class="m" style="left:200mm;top:288mm"></i><i class="m h" style="left:2mm;top:9.7mm"></i><i class="m h" style="left:202mm;top:9.7mm"></i><i class="m h" style="left:2mm;top:286.7mm"></i><i class="m h" style="left:202mm;top:286.7mm"></i><div class="tn">' + (P.rows > 1 ? "上から " + (y + 1) + " 段目・" : "") + "左から " + (x + 1) + " 枚目（全 " + P.cols * P.rows + " 枚）　線の印にそって切り、並べて貼ってください</div></div>");
      end("掲示用"); msgs.push("掲示用の仕上がりは、横 " + Math.round(P.w / 10) + "cm × 縦 " + Math.round(P.h / 10) + "cm、項目の文字は約 " + (L.fs / 10).toFixed(1) + "cm です。");
      if (L.tight) msgs.push("長い行（" + L.tight + " 行）は、その行だけ文字を小さくしました。");
    }
    n0 = pages.length;
    if ($("kHand").checked) {
      if ($("hand").value === "a5") { var h = canvas(S.layout(sp, 210, 148.2, vert)); pages.push('<div class="a5">' + h + '</div><div class="a5" style="top:148.2mm">' + h + '</div><div class="cutl"></div>'); }
      else pages.push('<div class="a5">' + canvas(S.layout(sp, 210, 296.4, vert)) + "</div>");
      end("配布用");
    }
    n0 = pages.length;
    if ($("kMek").checked) { items.filter(function (i) { return !i.sub; }).forEach(function (i) { var L = S.mekuri(i, 210, 296.4, vert, sp.zen); pages.push('<div class="a5">' + canvas(L) + "</div>"); }); end("めくり"); }
    n0 = pages.length;
    if ($("kMC").checked) {
      var t = S.times(items, $("start").value), per = 24, name = $("title").value.replace(/\n/g, "　");
      if (!t && items.some(function (x) { return x.min != null; })) msgs.push("開始の時刻（例：10:00）を入れると、進行表に時刻が入ります。"); if (t && t.miss) msgs.push("時間（分）の無い項目が " + t.miss + " 件あります。0分として時刻を出しています。");
      for (var p = 0; p < items.length; p += per) pages.push('<div class="mc"><div class="mt" style="font-size:' + C.fit(name + "　進行表", 180, 5.5, 5.5) + 'mm"><b>' + esc(name) + "</b>　進行表" + (items.length > per ? "（" + (p / per + 1) + "／" + Math.ceil(items.length / per) + "）" : "") + '</div><div class="ms">' + esc($("sub").value.replace(/\n/g, "　")) + (t ? "　開始 " + t.list[0] + "・終わりの予定 " + t.end : "") + "</div><table><tr><th>時刻</th><th>番号</th><th>項目</th><th>担当</th><th>分</th><th>メモ（マイク・立つ／座る・渡す物など）</th></tr>" + items.slice(p, p + per).map(function (x, i) {
        return "<tr><td>" + (t ? t.list[p + i] : "") + "</td><td>" + (x.no || "") + '</td><td style="font-size:' + C.fit(x.s, 50, 3.9, 3.9) + "mm" + (x.sub ? ";padding-left:5mm" : ";font-weight:700") + '">' + esc(x.s) + '</td><td style="font-size:' + C.fit(x.who, 33, 3.6, 3.6) + 'mm">' + esc(x.who) + "</td><td>" + (x.min == null ? "" : x.min) + "</td><td></td></tr>"; }).join("") + "</table></div>");
      end("進行表");
    }
    if (!pages.length) { alert("作るものを1つ以上選んでください"); return; }
    $("sheets").className = $("font").value; $("sheets").style.setProperty("--c", $("color").value);
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs); $("count").textContent = cnt.join("、");
    // 貼り合わせた仕上がりの見本
    var pv = $("whole"); pv.innerHTML = ""; if ($("kPos").checked) { var d = document.createElement("div"); d.className = "wh " + $("font").value; d.innerHTML = body; pv.appendChild(d); fitWhole(); }
  }
  function fitWhole() { var d = document.querySelector("#whole .wh"); if (!d) return; var c = d.firstChild, z = Math.min(1, ($("whole").clientWidth || 600) / c.offsetWidth, 420 / c.offsetHeight); c.style.transform = "scale(" + z + ")"; d.style.width = c.offsetWidth * z + "px"; d.style.height = c.offsetHeight * z + "px"; }
  function useTpl(i) { var t = TPL[i]; $("title").value = t[1]; $("items").value = t[2]; }
  document.addEventListener("DOMContentLoaded", function () {
    $("tpl").innerHTML = TPL.map(function (t, i) { return '<option value="' + i + '">' + t[0] + "</option>"; }).join(""); st.load(); useTpl(+$("tpl").value || 0);
    $("tpl").addEventListener("change", function () { useTpl(+$("tpl").value); if (done) run(); });
    $("sampleBtn").onclick = function () { $("tpl").value = "0"; useTpl(0); $("title").value = "見本小学校\n卒業証書授与式　式次第"; if (!$("sub").value) $("sub").value = "三月○日（○）　午前十時　体育館"; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.slice(1).concat(["items", "title", "sub", "org"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); }); window.addEventListener("resize", fitWhole);
  });
})();
