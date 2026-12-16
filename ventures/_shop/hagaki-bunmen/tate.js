/* 自動コピー（元は ventures/_factory/tate.js）。縦書きの文章の組版。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var KD = "〇一二三四五六七八九";
  // 0〜99,999,999 を「一万二千五百」の形に
  function kanjiNum(n) {
    n = Math.floor(Math.abs(n)); if (n === 0) return "〇"; if (n > 99999999) return String(n).replace(/\d/g, function (d) { return KD[+d]; });
    function four(v) { var o = "", u = ["千", "百", "十", ""]; [1000, 100, 10, 1].forEach(function (b, i) { var d = Math.floor(v / b) % 10; if (d) o += (d > 1 || b === 1 ? KD[d] : "") + u[i]; }); return o; }
    var m = Math.floor(n / 10000), r = n % 10000; return (m ? (four(m) || "") + "万" : "") + (r ? four(r) : "");
  }
  // 縦書き用の文字に直す。style：kanji＝漢数字、zen＝全角の数字のまま
  function vtext(s, style) {
    s = String(s == null ? "" : s).replace(/[！-～]/g, function (c) { return /[０-９Ａ-Ｚａ-ｚ，．：]/.test(c) ? String.fromCharCode(c.charCodeAt(0) - 0xfee0) : c; });
    if (style !== "zen") {
      s = s.replace(/(\d{1,2}):(\d{2})(?!\d)/g, function (m, h, n) { return h + "時" + (+n ? +n + "分" : ""); });
      s = s.replace(/\d{1,3}(?:,\d{3})+/g, function (m) { return m.replace(/,/g, ""); });
      s = s.replace(/(\d+)(?=(円|人|名|回|周年|歳|階|年(?!度?生まれ)|月|日|時|分|期|部|組|丁目|番|号|世帯|週|か月|ヶ月|本|枚|個|度))/g, function (m, d, u) { return u === "年" && d.length >= 3 || (d.length > 1 && d.charAt(0) === "0") ? d : kanjiNum(+d); });
      s = s.replace(/(第)(\d{1,4})/g, function (m, p, d) { return p + kanjiNum(+d); });
    }
    return Array.from(s).map(function (c, i, a) {
      var p = a[i - 1] || "", n = a[i + 1] || "";
      if (/\d/.test(c)) return style === "zen" ? String.fromCharCode(c.charCodeAt(0) + 0xfee0) : KD[+c];
      if (/[-‐－−‑–]/.test(c) && /[0-9A-Za-z]/.test(p + n)) return "ー";
      if (c === " ") return "　";
      if (/[!-~]/.test(c)) return String.fromCharCode(c.charCodeAt(0) + 0xfee0);
      return c;
    }).join("");
  }
  var NG_HEAD = /[、。，．・：；？！）」』】〕ーぁぃぅぇぉっゃゅょァィゥェォッャュョ々〜～]/, NG_TAIL = /[（「『【〔]/;
  // 1段落を、1列 n 字で折り返す（行頭・行末に来てはいけない字は前後に送る）。どの列も n 字以内
  function wrap(s, n) {
    var a = Array.from(s), out = [], i = 0; n = Math.max(2, n);
    while (i < a.length) {
      var e = Math.min(a.length, i + n);
      if (e < a.length) {
        var k = e, g = 0;
        while (k > i + 1 && g < 4 && (NG_HEAD.test(a[k]) || NG_TAIL.test(a[k - 1]))) { k--; g++; }
        if (!(NG_HEAD.test(a[k]) || NG_TAIL.test(a[k - 1]))) e = k;
      }
      out.push(a.slice(i, e).join("")); i = e;
    }
    // 最後の列が1〜2字だけにならないように、前の列から送る
    if (out.length > 1) {
      var z = Array.from(out[out.length - 1]), q = Array.from(out[out.length - 2]);
      if (z.length < 3 && q.length > 8) for (var t = 3 - z.length; t < 6; t++) if (!NG_HEAD.test(q[q.length - t]) && !NG_TAIL.test(q[q.length - t - 1])) { out[out.length - 1] = q.slice(-t).join("") + z.join(""); out[out.length - 2] = q.slice(0, -t).join(""); break; }
    }
    return out.length ? out : [""];
  }
  // 縦書きの組版。box：{x,y,w,h}（mm、x は左端）。blocks：{s, k, scale, indent, bottom, gap, pitch}
  //   scale＝本文に対する文字の大きさ、indent＝上からの下げ（字数）、bottom＝下ぞろえ、gap＝前の列との間（本文の字数）
  // 全部が入る最大の文字の大きさを探す。戻り値：{fs, items:[{s,x,y,w,fs,k}], ok, width}
  function layout(blocks, box, opt) {
    opt = opt || {}; var max = opt.max || 4.6, min = opt.min || 2.5, best = null;
    function trial(fs) {
      var cols = [], w = 0;
      blocks.forEach(function (b) {
        if (b.s === "") { w += fs * 0.8; cols.push(null); return; }
        var f = fs * (b.scale || 1), ind = (b.indent || 0) * fs, n = Math.floor((box.h - ind) / f + 1e-6);
        // 1行で入れる指定の列（題名・氏名など）は、入らなければ文字を小さく
        var one = b.one, len = Array.from(b.s).length; if (one && len > n) { f = (box.h - ind) / len; n = len; }
        wrap(b.s, n).forEach(function (t, j) {
          var p = f * (b.pitch || 1.62); if (j === 0 && b.gap) w += b.gap * fs;
          cols.push({ s: t, fs: f, p: p, ind: ind, bottom: b.bottom, k: b.k || "", off: w }); w += p;
        });
      });
      return { fs: fs, cols: cols, w: w };
    }
    for (var fs = max; fs >= min - 1e-6; fs -= 0.05) { best = trial(fs); if (best.w <= box.w + 1e-6) break; }
    var ok = best.w <= box.w + 1e-6;
    // 余った幅は列の間に少しだけ配り、残りは左右の余白に分ける
    var st = ok && opt.stretch !== 0 ? Math.min(opt.stretch || 1.22, box.w / best.w) : 1, used = best.w * st, right = box.x + box.w - Math.max(0, (box.w - used) / 2);
    var items = best.cols.filter(Boolean).map(function (c) {
      var len = Array.from(c.s).length, h = len * c.fs, w = c.p * st;
      return { s: c.s, fs: c.fs, k: c.k, x: right - c.off * st - w, w: w, y: c.bottom ? box.y + box.h - h : box.y + c.ind, h: h };
    });
    return { fs: best.fs, ok: ok, items: items, width: used };
  }
  function esc(c) { return c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c; }
  function r(n) { return Math.round(n * 100) / 100; }
  // 1字ずつ置く（ブラウザの差で折り返しが変わらない）
  function html(items, cls) {
    return items.map(function (it) {
      return Array.from(it.s).map(function (c, i) {
        return c === "　" ? "" : '<span class="ch ' + (cls || "") + (it.k ? " " + it.k : "") + '" style="left:' + r(it.x) + "mm;top:" + r(it.y + i * it.fs) + "mm;width:" + r(it.w) + "mm;height:" + r(it.fs) + "mm;font-size:" + r(it.fs) + 'mm">' + esc(c) + "</span>";
      }).join("");
    }).join("");
  }
  var api = { kanjiNum: kanjiNum, vtext: vtext, wrap: wrap, layout: layout, html: html };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Tate = api;
})(this);
