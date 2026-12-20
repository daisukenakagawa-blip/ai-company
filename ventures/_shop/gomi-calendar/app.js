(function () {
  "use strict";
  var C = window.GC, S = window.Gomi, $ = C.$, LIMIT = window.GC_LIMIT || 0, esc = C.esc;
  var ids = ["year", "start", "layout", "weekStart", "skipHol", "mono", "title", "area"], st = C.settings("gomi-calendar-v1", ids), done = false;
  var COLORS = ["#d32f2f", "#1565c0", "#2e7d32", "#ef6c00", "#6a1b9a", "#00838f", "#5d4037", "#455a64", "#ad1457", "#827717"];
  var SAMPLE = { cats: "種類,収集日,メモ\n燃やすごみ,月・木,朝8時30分までに\nプラスチック,水,\n資源（びん・缶）,第2・第4 金,\n古紙・古布,第1・第3 火,雨の日は次の回に\n燃やさないごみ,第3 土,", off: "12/31〜1/3", extra: "" };
  var W = 190;
  function weeksOf(mon, ws) { var lead = (mon.days[0].w - ws + 7) % 7, cells = []; for (var i = 0; i < lead; i++) cells.push(null); mon.days.forEach(function (d) { cells.push(d); }); while (cells.length % 7) cells.push(null); var r = []; for (i = 0; i < cells.length; i += 7) r.push(cells.slice(i, i + 7)); return r; }
  function legend(cats, mono, cols) {
    var cw = (W - (cols - 1) * 3) / cols;
    return '<div class="lg">' + cats.map(function (c, i) {
      var t = c.name, rt = c.ruleText + (c.memo ? "　" + c.memo : "");
      return '<div class="li" style="width:' + cw + 'mm"><span class="cp' + (mono ? " mono" : "") + '" style="' + (mono ? "" : "background:" + COLORS[i % COLORS.length]) + ';font-size:' + C.fit(t, 30, 3.8, 3.8) + 'mm;width:32mm">' + esc(t) + '</span><span class="lr" style="font-size:' + C.fit(rt, cw - 35, 3.4, 3.4) + 'mm">' + esc(rt) + "</span></div>";
    }).join("") + "</div>";
  }
  function grid(mon, cats, o, h) {
    var weeks = weeksOf(mon, o.ws), wh = Math.min(7, h * 0.06), rh = (h - wh) / weeks.length, cw = W / 7, big = o.big;
    var dfs = Math.min(rh * (big ? 0.28 : 0.3), big ? 7 : 5), chipH = Math.min((rh - dfs - 2.2) / Math.max(2, maxItems(mon)), big ? 8 : 5.2);
    var hd = '<div class="wk" style="height:' + wh + 'mm">' + [0, 1, 2, 3, 4, 5, 6].map(function (k) { var w = (k + o.ws) % 7; return '<div class="wh w' + w + '" style="width:' + cw + "mm;font-size:" + Math.min(wh * 0.6, 4.2) + 'mm">' + S.WD[w] + "</div>"; }).join("") + "</div>";
    return hd + weeks.map(function (wk) {
      return '<div class="wr" style="height:' + rh + 'mm">' + wk.map(function (d) {
        if (!d) return '<div class="dc em" style="width:' + cw + 'mm"></div>';
        var cls = "dc" + (d.hol || d.w === 0 ? " red" : d.w === 6 ? " blue" : ""), x = '<div class="' + cls + '" style="width:' + cw + 'mm"><div class="dn" style="font-size:' + dfs + "mm;line-height:" + (dfs * 1.05) + 'mm">' + d.d + (d.hol ? '<span class="hn" style="font-size:' + C.fit(d.hol, cw - dfs * 1.6, Math.min(2.6, dfs * 0.5), 2.6) + 'mm">' + esc(d.hol) + "</span>" : "") + "</div>";
        if (d.off) x += '<div class="nc" style="font-size:' + Math.min(chipH * 0.6, 3.2) + 'mm">収集なし</div>';
        d.items.forEach(function (i) { var t = cats[i].name; x += '<div class="cp' + (o.mono ? " mono" : "") + '" style="' + (o.mono ? "" : "background:" + COLORS[i % COLORS.length] + ";") + "height:" + (chipH - 0.6) + "mm;line-height:" + (chipH - 0.6) + "mm;font-size:" + C.fit(t, cw - 2.4, (chipH - 0.6) * 0.72, big ? 5 : 3.6) + 'mm">' + esc(t) + "</div>"; });
        return x + "</div>";
      }).join("") + "</div>";
    }).join("");
  }
  function maxItems(mon) { var m = 1; mon.days.forEach(function (d) { m = Math.max(m, d.items.length + (d.off ? 1 : 0)); }); return m; }
  function pages(cal, cats, o) {
    var out = [], per = o.layout === "2" ? 2 : 1, head = (o.title || "ごみ出しカレンダー") + (o.area ? "（" + o.area + "）" : ""), cols = cats.length > 4 ? 2 : 1;
    var lgH = Math.ceil(cats.length / cols) * 6.4 + 2;
    for (var i = 0; i < cal.length; i += per) {
      var ms = cal.slice(i, i + per), hh = per === 1 ? 20 : 13, avail = 276.4 - hh - 2 - lgH - 2 - 4, mh = per === 1 ? avail - 6 : (avail - 2 * 11.5) / 2;
      var h = '<div class="pg"><div class="hd" style="height:' + hh + 'mm">' + (per === 1 ? '<div class="mo">' + ms[0].y + "年 <b>" + ms[0].m + "</b>月</div>" : "") + '<div class="ttl" style="font-size:' + C.fit(head, per === 1 ? 120 : W, per === 1 ? 6 : 6.4, 6.4) + 'mm">' + esc(head) + "</div></div>" + legend(cats, o.mono, cols);
      ms.forEach(function (mon) { h += (per === 2 ? '<div class="mh">' + mon.y + "年 <b>" + mon.m + "月</b></div>" : "") + '<div class="gd">' + grid(mon, cats, { ws: o.ws, mono: o.mono, big: per === 1 }, mh) + "</div>"; });
      out.push(h + '<div class="ft">' + (o.skipHol ? "祝日は収集なしとしています。" : "祝日も収集日としています。") + "年末年始・臨時の変更は、お住まいの自治体のお知らせで確かめてください。</div></div>");
    }
    return out;
  }
  function run() {
    var year = Math.max(2020, Math.min(2099, C.num($("year").value) || new Date().getFullYear())), start = +$("start").value || 1, months = S.window12(year, start);
    var P = S.parseCats($("cats").value, months), msgs = P.bad.slice();
    if (!P.cats.length) { alert(msgs.length ? msgs.slice(0, 3).join("\n") : "ごみの種類と収集日を入れてください（1行に1つ。例：燃やすごみ,月・木）"); return; }
    if (P.cats.length > 10) { msgs.push("ごみの種類は10種類までにしました（" + P.cats.length + " 種類のうち）。"); P.cats = P.cats.slice(0, 10); }
    var O = S.parseOff($("off").value, months), X = S.parseExtra($("extra").value, months, P.cats);
    O.bad.forEach(function (b) { msgs.push("収集しない日「" + b + "」を読めません（例：12/31〜1/3、2/11）"); });
    X.bad.forEach(function (b) { msgs.push("追加の収集日「" + b + "」を読めません（例：1/4,燃やすごみ。種類の名前は一覧と同じに）"); });
    var cal = S.build({ year: year, start: start, cats: P.cats, off: O.off, extra: X.extra, skipHoliday: $("skipHol").checked });
    if (LIMIT && cal.length > LIMIT) { msgs.push("お試し版のため、最初の " + LIMIT + " か月分だけ作りました（製品版は12か月分）。"); cal = cal.slice(0, LIMIT); }
    var o = { layout: $("layout").value, ws: +$("weekStart").value, mono: $("mono").checked, skipHol: $("skipHol").checked, title: $("title").value.trim(), area: $("area").value.trim() };
    var pg = pages(cal, P.cats, o), cnt = S.count(cal, P.cats.length);
    st.save(); done = true; C.showSheets(pg); C.showMsgs(msgs);
    $("count").textContent = cal.length + " か月・" + pg.length + " 枚／" + P.cats.map(function (c, i) { return c.name + " " + cnt[i] + " 回"; }).join("・");
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("year").value) { var t = new Date(); $("year").value = t.getMonth() >= 10 ? t.getFullYear() + 1 : t.getFullYear(); }
    st.load();
    $("sampleBtn").onclick = function () { $("cats").value = SAMPLE.cats; $("off").value = SAMPLE.off; $("extra").value = SAMPLE.extra; run(); $("result").scrollIntoView({ behavior: "smooth" }); };
    $("runBtn").onclick = run; $("printBtn").onclick = function () { C.print(); }; $("print1Btn").onclick = function () { C.print("first-only"); };
    ids.concat(["cats", "off", "extra"]).forEach(function (i) { $(i).addEventListener("change", function () { if (done) run(); }); });
  });
})();
