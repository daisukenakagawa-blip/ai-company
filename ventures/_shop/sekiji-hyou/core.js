/* 席次表：読み取りと配置の計算。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var PAPER = { A4: [297, 210], B4: [364, 257], A3: [420, 297] };   // 横置き（mm）
  var COLS = [["table", /^(卓|卓名|テーブル|テーブル名|卓番号|卓番|table)$/i], ["name", /^(氏名|名前|お名前|芳名|ご芳名|ゲスト名|参加者|name)$/i], ["title", /^(肩書き?|肩書|間柄|関係|所属|会社名|役職|続柄)$/], ["hon", /^(敬称)$/], ["kana", /^(ふりがな|フリガナ|よみ|読み|よみがな|かな|カナ)$/], ["memo", /^(備考|メモ|料理|アレルギー|お料理|配慮)$/]];
  // 家族の間柄（敬称を付けないことが多い）：「新郎父」「新婦 妹」「父」など。叔父・伯母・いとこなどは含めない
  var FAMILY = /^(新郎|新婦)?の?(父|母|兄|姉|弟|妹|祖父|祖母|義父|義母|長男|長女|次男|次女)$/;
  function isFamily(t) { return FAMILY.test(C.clean(t).replace(/\s/g, "")); }
  // 表の読み取り。見出しがあれば列を見分ける。無ければ「卓,氏名,肩書き,敬称,備考」の順
  function parse(text, opt) {
    opt = opt || {}; var rows = C.parseTable(text), map = { table: 0, name: 1, title: 2, hon: 3, memo: 4, kana: -1 }, warn = [], tables = [], by = {}, seen = {}, last = "", n = 0, ryaku = 0, dup = [];
    if (rows.length) {
      var found = {}; rows[0].forEach(function (h, i) { var k = C.clean(h).replace(/\s/g, ""); COLS.forEach(function (c) { if (found[c[0]] == null && c[1].test(k)) found[c[0]] = i; }); });
      if (found.name != null && found.table != null) { map = { kana: -1, memo: -1, hon: -1, title: -1 }; Object.keys(found).forEach(function (k) { map[k] = found[k]; }); rows = rows.slice(1); }
      else if (found.name != null) return { tables: [], warn: ["「卓」の列が見つかりません。見出しに「卓」の列を足してください"], total: 0 };
    }
    function g(r, k) { return map[k] >= 0 ? (r[map[k]] || "").trim() : ""; }
    rows.forEach(function (r, i) {
      var t = C.clean(g(r, "table")) || last, nm = g(r, "name").replace(/[\s　]+/g, " "); last = t;
      if (!nm) { if (g(r, "title")) warn.push((i + 1) + "人目の行：氏名がありません"); return; }
      if (!t) { warn.push(nm + "：卓がありません"); return; }
      var title = g(r, "title"), h = g(r, "hon"), m = nm.match(/^(.+?)\s*(様|さま|殿|先生|くん|君|ちゃん)$/);
      if (m && m[1].length > 1) { nm = m[1]; h = h || m[2]; }
      if (/^(なし|無し|無|-|ー|×)$/.test(h)) h = ""; else if (!h) h = opt.noFamily && isFamily(title) ? "" : (opt.hon == null ? "様" : opt.hon);
      if (/[（(](株|有|社|財)[)）]|[㈱㈲]/.test(title)) ryaku++;
      var key = nm.replace(/\s/g, ""); if (seen[key]) dup.push(nm + "（" + seen[key] + " と " + t + "）"); seen[key] = t;
      if (!by[t]) { by[t] = { name: t, guests: [] }; tables.push(by[t]); }
      by[t].guests.push({ name: nm, title: title, hon: h, kana: g(r, "kana"), memo: g(r, "memo") }); n++;
    });
    if (dup.length) warn.push("同じ氏名が2回あります：" + dup.slice(0, 5).join("、") + (dup.length > 5 ? " ほか " + (dup.length - 5) + " 件" : "") + "。同姓同名でなければ、どちらかを消してください");
    if (ryaku) warn.push("肩書きに (株) などの略した書き方が " + ryaku + " 件あります。席次表では「株式会社」と略さずに書くのが一般的です");
    tables.forEach(function (t) { if (t.guests.length > 14) warn.push("「" + t.name + "」の卓が " + t.guests.length + " 人です。卓の名前の間違いがないか確かめてください"); });
    return { tables: tables, warn: warn, total: n };
  }
  // 卓の並び。auto：前から順に。1列に最大 per 卓
  function autoRows(n, per) {
    per = per || (n <= 4 ? 2 : n <= 12 ? 3 : n <= 20 ? 4 : 5); var r = Math.ceil(n / per), out = [], left = n;
    for (var i = 0; i < r; i++) { var k = Math.ceil(left / (r - i)); out.push(k); left -= k; } return out;
  }
  // 並びの指定「A B / C D E」（1行＝前からの1列、空白か「、」で区切る。「-」は空き）→ 卓の行列
  function arrange(text, tables, per) {
    var names = tables.map(function (t) { return t.name; }), warn = [], rows = [];
    if (String(text || "").trim()) {
      var used = {};
      String(text).replace(/\r/g, "").split(/\n|／|\//).forEach(function (l) {
        var cells = C.clean(l).split(/[\s、,]+/).filter(Boolean); if (!cells.length) return;
        rows.push(cells.map(function (c) {
          if (/^[-ー－]$/.test(c)) return null; var i = names.indexOf(c);
          if (i < 0) { warn.push("並び方の「" + c + "」は名簿にない卓です"); return null; }
          if (used[c]) { warn.push("並び方に「" + c + "」が2回あります"); return null; } used[c] = 1; return tables[i];
        }));
      });
      var rest = tables.filter(function (t) { return !used[t.name]; });
      if (rest.length) { warn.push("並び方に無い卓を、最後に足しました：" + rest.map(function (t) { return t.name; }).join("、")); var w = Math.max.apply(null, rows.map(function (r) { return r.length; }).concat([3])); for (var i = 0; i < rest.length; i += w) rows.push(rest.slice(i, i + w)); }
      rows = rows.filter(function (r) { return r.some(Boolean); });
    } else { var k = 0; rows = autoRows(tables.length, per).map(function (c) { var r = tables.slice(k, k + c); k += c; return r; }); }
    return { rows: rows, warn: warn };
  }
  // 席の順：lr＝左右交互（1番が左上、2番が右上）、side＝左を上から、次に右を上から
  function split(gs, order) {
    if (order === "lr") return [gs.filter(function (g, i) { return i % 2 === 0; }), gs.filter(function (g, i) { return i % 2 === 1; })];
    var h = Math.ceil(gs.length / 2); return [gs.slice(0, h), gs.slice(h)];
  }
  // 肩書きを2行まで（「／」か、長いときは空白の所で）
  function titleLines(t, w, f) {
    t = String(t || "").trim(); if (!t) return []; var p = t.split(/\s*[／\/]\s*/).filter(Boolean); if (p.length > 2) p = [p[0], p.slice(1).join("・")];
    if (p.length === 1 && C.em(t) * f > w) { var q = t.split(/[\s　]+/); if (q.length > 1) { var best = 1, bd = 1e9; for (var i = 1; i < q.length; i++) { var d = Math.max(C.em(q.slice(0, i).join(" ")), C.em(q.slice(i).join(" "))); if (d < bd) { bd = d; best = i; } } p = [q.slice(0, best).join(" "), q.slice(best).join(" ")]; } }
    return p;
  }
  var NAME_U = 5;   // 氏名の幅（字）。5字までは均等に割り付け、それより長い名前は詰める
  // 1つの卓の片側の高さ。tf＝肩書きの大きさの比
  function sideH(gs, fs, w) { return gs.reduce(function (s, g) { return s + titleLines(g.title, w, fs * 0.6).length * fs * 0.74 + fs * 1.32 + fs * 0.34; }, 0); }
  // 全部の卓が入る最大の文字の大きさを探し、1人ずつの位置を決める。box：卓を置く範囲
  function layout(rows, box, opt) {
    opt = opt || {}; var cols = Math.max.apply(null, rows.map(function (r) { return r.length; })), cw = box.w / cols, rh = box.h / rows.length, max = opt.max || 5.4, min = 1.9, fs;
    function geo(f) { var d = Math.min(opt.long ? cw * 0.13 : cw * 0.2, 30, rh * 0.46); return { d: d, side: (cw - d) / 2 - 1.8 - Math.max(2.2, cw * 0.026) }; }
    function ok(f) { var g = geo(f); if ((NAME_U + 1.5) * f > g.side) return false; return rows.every(function (r) { return r.every(function (t) { return !t || split(t.guests, opt.order).every(function (s) { return sideH(s, f, g.side) <= rh - 3; }); }); }); }
    for (fs = max; fs > min && !ok(fs); fs -= 0.05); fs = Math.round(fs * 100) / 100;
    var fits = ok(fs), g = geo(fs), out = [], small = [], mh = 0, mn = 1;
    rows.forEach(function (r) { r.forEach(function (t) { if (t) split(t.guests, opt.order).forEach(function (s) { mh = Math.max(mh, sideH(s, fs, g.side)); mn = Math.max(mn, s.length); }); }); });
    var ex = Math.max(0, Math.min(fs * 0.6, (rh - 8 - mh) / mn));   // 余った高さを1人ずつの間に少し配る
    rows.forEach(function (r, ri) {
      var off = (cols - r.length) / 2;
      r.forEach(function (t, ci) {
        if (!t) return; var cx = box.x + (off + ci + 0.5) * cw, cy = box.y + (ri + 0.5) * rh, o = { name: t.name, cx: cx, cy: cy, d: g.d, h: 0, people: [] };
        split(t.guests, opt.order).forEach(function (s, k) {
          var h = sideH(s, fs, g.side) + ex * s.length, y = cy - h / 2; o.h = Math.max(o.h, h);
          s.forEach(function (p) {
            var tl = titleLines(p.title, g.side, fs * 0.6), tf = Math.min.apply(null, [fs * 0.6].concat(tl.map(function (x) { return C.fit(x, g.side, 99, fs * 0.6); })));
            if (tf < 1.45) small.push(p.name);
            y += fs * 0.17 + ex / 2; var ty = y; y += tl.length * fs * 0.74; var ny = y; y += fs * 1.32 + fs * 0.17 + ex / 2;
            // 左側は、氏名の書き出しにそろえる。肩書きが長いときは左へ延ばす
            var tw = Math.max.apply(null, [0].concat(tl.map(function (x) { return C.em(x) * tf * 1.03; }))), nw = (NAME_U + 1.35) * fs;
            o.people.push({ tx: k === 0 ? cx - g.d / 2 - 1.8 - Math.min(g.side, Math.max(tw, nw)) : cx + g.d / 2 + 1.8, p: p, left: k === 0, x: k === 0 ? cx - g.d / 2 - 1.8 - g.side : cx + g.d / 2 + 1.8, w: g.side, ty: ty, tl: tl, tf: tf, ny: ny, fs: fs, nh: fs * 1.32 });
          });
        });
        out.push(o);
      });
    });
    return { fs: fs, ok: fits, tables: out, small: small, cw: cw, rh: rh };
  }
  // 受付の一覧の順：ふりがながあればその順、無ければ卓の順
  function reception(tables) {
    var a = []; tables.forEach(function (t) { t.guests.forEach(function (g, i) { a.push({ table: t.name, seat: i + 1, g: g }); }); });
    var k = a.length && a.every(function (x) { return x.g.kana; }); function z(s) { return C.nfkc(s).replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
    if (k) a.sort(function (x, y) { return z(x.g.kana) < z(y.g.kana) ? -1 : z(x.g.kana) > z(y.g.kana) ? 1 : 0; });
    return { list: a, byKana: k };
  }
  function chunk(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }
  var api = { PAPER: PAPER, isFamily: isFamily, parse: parse, autoRows: autoRows, arrange: arrange, split: split, titleLines: titleLines, layout: layout, reception: reception, chunk: chunk, NAME_U: NAME_U };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Sekiji = api;
})(this);
