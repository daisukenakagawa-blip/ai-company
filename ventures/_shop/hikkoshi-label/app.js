(function () {
  "use strict";
  var C = window.GC, S = window.Hikkoshi, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["name", "size", "copies", "total", "cut", "bw", "start", "blank", "kLabel", "kList", "kDoor", "spare"], st = C.settings("hikkoshi-label-v1", ids), done = false;
  var SAMPLE = "部屋,中身,注意,数\n台所,食器・グラス,ワレモノ　上積み禁止,3\n台所,鍋・フライパン・調味料,,2\n台所,当日使う物（やかん・コップ・ごみ袋）,すぐ開ける,1\n寝室,冬の服,,4\n寝室,ふとんのシーツ・まくら,すぐ開ける,1\n子ども部屋,教科書・本,重い,2\n子ども部屋,おもちゃ,,2\n洗面所,タオル・洗剤,すぐ開ける,1\n書斎,パソコンの部品・配線,天地無用,1\n書斎,本,重い,3";
  function label(b, g, all) {
    var bw = $("bw").checked, c = bw ? "#111" : b.color, k = Math.min(g.w / 105, g.h / 148.2), hb = g.h * 0.2, p = 4 * Math.sqrt(g.w / 105), nm = $("name").value.trim(), iw = g.w - p * 2 - 1;
    var noW = iw * 0.4, f1 = C.fit(String(b.no || "　"), noW, hb * 1.05, hb * 1.05), rest = g.h - hb - hb * 1.15 - p * 2 - (nm ? 5 : 1), noteH = b.note ? Math.min(rest * 0.4, 17) : 0;
    var nt = b.note ? S.lines(b.note, iw - 4, Math.min(8.5, g.h * 0.085), 2, 2.6) : null, wh = rest - noteH, f0 = Math.min(12, g.h * 0.075), n0 = Math.max(1, Math.floor(wh / (f0 * 1.35))), wt = S.lines(b.what, iw, f0, Math.max(1, Math.min(n0, 4)), 2.4);
    return '<div class="rmb" style="height:' + hb + "mm;background:" + (b.blank ? "#fff" : c) + ";color:" + (b.blank ? "#111" : "#fff") + (b.blank ? ";border-bottom:.4mm solid #111" : "") + ";font-size:" + (b.blank ? 3.6 : C.fit(b.room, iw, hb * 0.66, hb * 0.66)) + "mm;padding:0 " + p + "mm" + (b.blank ? ";align-items:flex-start;justify-content:flex-start;padding-top:1.5mm" : "") + '">' + (b.blank ? "運び先の部屋" : esc(b.room)) + '</div><div class="bd2" style="padding:' + p * 0.6 + "mm " + p + 'mm 0"><div class="nr" style="height:' + hb * 1.15 + 'mm"><span class="bn" style="font-size:' + f1 + 'mm">' + (b.blank ? '<small style="font-size:3.6mm">箱の番号</small>' : b.no) + "</span>" + (b.blank ? "" : '<span class="bt" style="font-size:' + Math.min(6, hb * 0.3) + 'mm">' + ($("total").checked ? "全 " + all + " 箱" : "") + (b.of ? "<br>同じ中身 " + b.of : "") + "</span>") + "</div>" +
      (b.blank ? '<div style="font-size:3.6mm">中身</div>' : '<div class="wt" style="font-size:' + wt.f + 'mm">' + wt.l.map(esc).join("<br>") + "</div>") + "</div>" +
      (nt && nt.l.length ? '<div class="nt" style="left:' + p + "mm;right:" + p + "mm;bottom:" + (nm ? 6.5 : 2.5) + "mm;border-color:" + (bw ? "#111" : "#c62828") + ";color:" + (bw ? "#111" : "#c62828") + ";font-size:" + nt.f + 'mm">' + nt.l.map(esc).join("<br>") + "</div>" : "") + (nm ? '<div class="nm2" style="left:' + p + "mm;right:" + p + "mm;font-size:" + C.fit(nm, iw, 3.4, 3.4) + 'mm">' + esc(nm) + "</div>" : "");
  }
  function run() {
    var R = S.parse($("boxes").value, C.num($("start").value) || 1), msgs = R.bad.slice(), bx = R.boxes, all = bx.length, pages = [], cnt = [], n0, g = S.grid($("size").value), blank = Math.max(0, Math.min(200, Math.floor(C.num($("blank").value) || 0)));
    if (!all && !blank) { alert("箱の一覧を入れてください（1行に1種類。例：台所,食器,ワレモノ,3）"); return; }
    if (all > 1000) { alert("箱の数が " + all + " 個です。1,000 箱までにしてください"); return; }
    if (LIMIT) { if (all > LIMIT || blank) msgs.push("お試し版のため、最初の " + LIMIT + " 箱分だけ作りました（全部で " + all + " 箱" + (blank ? "・手書き用 " + blank + " 枚" : "") + "）。"); bx = bx.slice(0, LIMIT); blank = 0; }
    var rooms = R.rooms.filter(function (r) { return bx.some(function (b) { return b.room === r.name; }); }), name = $("name").value.trim();
    function end(n) { if (pages.length > n0) cnt.push(n + " " + (pages.length - n0) + "ページ"); }
    n0 = pages.length;
    if ($("kLabel").checked) {
      var c = +$("copies").value || 1, ls = []; bx.forEach(function (b) { for (var i = 0; i < c; i++) ls.push(b); }); for (var i = 0; i < blank; i++) ls.push({ blank: 1, room: "", what: "", note: "" });
      S.chunk(ls, g.cols * g.rows).forEach(function (pg) { pages.push(pg.map(function (b, k) { return '<div class="lb' + ($("cut").checked ? " cut" : "") + '" style="left:' + (k % g.cols) * g.w + "mm;top:" + Math.floor(k / g.cols) * g.h + "mm;width:" + g.w + "mm;height:" + g.h + 'mm">' + label(b, g, R.next - 1) + "</div>"; }).join("")); });
      end("ラベル");
    }
    n0 = pages.length;
    if ($("kDoor").checked) {
      rooms.forEach(function (r) { var c = $("bw").checked ? "#111" : r.color; pages.push('<div class="dr"><div class="db" style="background:' + c + ";font-size:" + C.fit(r.name, 250, 62, 62) + 'mm">' + esc(r.name) + '</div><div class="dt">' + (LIMIT && all > LIMIT ? "" : "この部屋に入る箱：" + r.n + " 箱") + "</div></div>"); }); end("部屋の入口の紙");
    }
    n0 = pages.length;
    if ($("kList").checked) {
      var sp = LIMIT ? 0 : Math.max(0, Math.min(200, Math.floor(C.num($("spare").value) || 0))), rows = bx.map(function (b) { return [b.no, b.room, b.what + (b.of ? "（" + b.of + "）" : ""), b.note]; }); for (var j = 0; j < sp; j++) rows.push([R.next + j, "", "", ""]);
      S.chunk(rows, 36).forEach(function (rs, pi, a) {
        pages.push('<div class="li"><div class="lh"><b>荷物の一覧' + (name ? "（" + esc(name) + "）" : "") + "</b>　全 " + all + " 箱" + (a.length > 1 ? "　" + (pi + 1) + "／" + a.length : "") + '</div><div class="ls" style="font-size:' + C.fit(rooms.map(function (r) { return r.name + " " + r.n + "箱"; }).join("　"), 178, 3.4, 3.4) + 'mm">' + esc(rooms.map(function (r) { return r.name + " " + r.n + "箱"; }).join("　")) + "</div><table><tr><th>番号</th><th>部屋</th><th>中身</th><th>注意</th><th>積んだ</th><th>届いた</th><th>開けた</th></tr>" + rs.map(function (r) { return "<tr><td>" + r[0] + '</td><td style="font-size:' + C.fit(r[1], 24, 3.6, 3.6) + 'mm">' + esc(r[1]) + '</td><td style="font-size:' + C.fit(r[2], 66, 3.6, 3.6) + 'mm">' + esc(r[2]) + '</td><td style="font-size:' + C.fit(r[3], 32, 3.4, 3.4) + 'mm">' + esc(r[3]) + "</td><td>□</td><td>□</td><td>□</td></tr>"; }).join("") + "</table></div>");
      }); end("一覧");
    }
    if (!pages.length) { alert("作るものを1つ以上選んでください"); return; }
    if (R.rooms.length > 8 && !$("bw").checked) msgs.push("部屋が " + R.rooms.length + " あるため、9つ目から同じ色が出ます。部屋の名前で見分けてください。");
    st.save(); done = true; C.showSheets(pages); C.showMsgs(msgs); $("count").textContent = bx.length + " 箱・" + rooms.length + " 部屋／" + cnt.join("、");
  }
  function csv() {
    var R = S.parse($("boxes").value, C.num($("start").value) || 1), q = function (s) { s = String(s); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }, bx = LIMIT ? R.boxes.slice(0, LIMIT) : R.boxes; if (!bx.length) { alert("箱の一覧を入れてください"); return; }
    var t = "﻿" + [["番号", "部屋", "中身", "注意", "届いた", "開けた"]].concat(bx.map(function (b) { return [b.no, b.room, b.what, b.note, "", ""]; })).map(function (r) { return r.map(q).join(","); }).join("\r\n") + "\r\n", a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" })); a.download = "荷物の一覧.csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  document.addEventListener("DOMContentLoaded", function () {
    st.load(); C.readFile("file", "boxes", function () { if (done) run(); });
    $("sampleBtn").onclick = function () { $("boxes").value = SAMPLE; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("csvBtn").onclick = csv; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["boxes"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
