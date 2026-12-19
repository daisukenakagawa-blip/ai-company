/* 卒業式・修了式の呼名の台本：名簿の読み取りと点検。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  var C = typeof require !== "undefined" && typeof module !== "undefined" ? require("./common.js") : root.GC;
  var HEAD = { kumi: /^(組|クラス|学級|年組|組名|部|コース)$/, no: /^(番号|出席番号|No\.?|番|NO\.?|no\.?)$/, name: /^(氏名|名前|なまえ|生徒名|児童名|園児名|受講者名|お名前)$/, kana: /^(ふりがな|フリガナ|よみ|ヨミ|読み|読み方|よみがな|ヨミガナ|かな|カナ)$/, memo: /^(メモ|備考|注意|欠席|メモ・注意)$/ };
  function toHira(s) { return String(s || "").replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
  function toKata(s) { return String(s || "").replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }); }
  function kanaOnly(s) { return /^[ぁ-ゖァ-ヺー・ゝゞヽヾ\s　]+$/.test(s); }
  function sp(s) { return C.clean(s).replace(/ /g, "　"); }   // 姓と名の区切りは全角の空白にそろえる
  // 1行＝組,番号,氏名,ふりがな,メモ。見出しの行があれば列の名前で読む。2列なら 氏名,ふりがな、3列なら 番号,氏名,ふりがな
  function parse(text) {
    var rows = C.parseTable(String(text || "").replace(/，/g, ",")), bad = [], out = [], col = null;
    if (rows.length) {
      var h = rows[0].map(function (x) { return C.clean(x); }), m = {};
      h.forEach(function (x, i) { Object.keys(HEAD).forEach(function (k) { if (m[k] == null && HEAD[k].test(x)) m[k] = i; }); });
      if (m.name != null) { col = m; rows = rows.slice(1); }
    }
    rows.forEach(function (r, i) {
      var c = col, kumi, no, name, kana, memo;
      if (!c) {
        var n = r.length;
        if (n <= 2) c = { name: 0, kana: 1 }; else if (n === 3) c = { no: 0, name: 1, kana: 2 }; else c = { kumi: 0, no: 1, name: 2, kana: 3, memo: 4 };
      }
      kumi = c.kumi != null ? C.clean(r[c.kumi] || "") : ""; no = c.no != null ? C.clean(r[c.no] || "") : ""; name = c.name != null ? sp(r[c.name] || "") : ""; kana = c.kana != null ? sp(r[c.kana] || "") : ""; memo = c.memo != null ? C.clean(r[c.memo] || "") : "";
      if (!name) { if (kumi || no || kana) bad.push((i + 1) + "行目：氏名がありません（飛ばしました）"); return; }
      var nv = no === "" ? null : C.num(no);
      out.push({ kumi: kumi, no: nv != null ? nv : no, noText: no, name: name, kana: kana, memo: memo, line: i + 1 });
    });
    return { list: out, bad: bad };
  }
  // 組ごとにまとめる（組の順は名簿に出た順。中は番号の順、番号が無い人は名簿の順で後ろ）
  function groups(list, sortNo) {
    var g = [], at = {};
    list.forEach(function (p) { var k = p.kumi || ""; if (at[k] == null) { at[k] = g.length; g.push({ kumi: k, list: [] }); } g[at[k]].list.push(p); });
    if (sortNo) g.forEach(function (x) { x.list = x.list.map(function (p, i) { return [p, i]; }).sort(function (a, b) { var A = typeof a[0].no === "number", B = typeof b[0].no === "number"; if (A && B && a[0].no !== b[0].no) return a[0].no - b[0].no; if (A !== B) return A ? -1 : 1; return a[1] - b[1]; }).map(function (x) { return x[0]; }); });
    return g;
  }
  // 読み間違いにつながりやすい点を知らせる
  function check(list, mode) {
    var w = [], seen = {}, names = {};
    list.forEach(function (p) {
      var who = (p.kumi ? p.kumi + " " : "") + (p.noText ? p.noText + "番 " : "") + p.name;
      if (!p.kana) w.push(who + "：ふりがながありません"); else if (!kanaOnly(p.kana)) w.push(who + "：ふりがな「" + p.kana + "」に、かな以外の字があります");
      else if (/　/.test(p.name) !== /　/.test(p.kana)) w.push(who + "：氏名とふりがなで、姓と名の区切り（空白）の有無が違います");
      if (p.noText !== "") { var k = p.kumi + "\u0000" + p.noText; if (seen[k]) w.push(who + "：同じ組に " + p.noText + " 番が2人います"); seen[k] = 1; }
      var nk = p.name.replace(/　/g, ""); (names[nk] = names[nk] || []).push(p);
    });
    Object.keys(names).forEach(function (k) { var a = names[k]; if (a.length > 1) { var ks = {}; a.forEach(function (p) { ks[p.kana.replace(/　/g, "")] = 1; }); w.push("同じ氏名「" + k + "」が " + a.length + " 人" + (Object.keys(ks).length > 1 ? "います（読み方が違います）" : "います") + "。組・番号で確かめてください"); } });
    return w;
  }
  // 番号の抜け（1〜最大で名簿に無い番号）
  function gaps(g) { var n = g.list.map(function (p) { return p.no; }).filter(function (x) { return typeof x === "number" && x % 1 === 0 && x > 0; }); if (!n.length) return []; var mx = Math.max.apply(null, n), s = {}, r = []; n.forEach(function (x) { s[x] = 1; }); if (mx > 200) return []; for (var i = 1; i <= mx; i++) if (!s[i]) r.push(i); return r; }
  function kanaFor(s, mode) { return mode === "kata" ? toKata(s) : mode === "hira" ? toHira(s) : s; }
  function mmss(sec) { sec = Math.round(sec); var m = Math.floor(sec / 60), s = sec % 60; return (m ? m + "分" : "") + (s || !m ? s + "秒" : ""); }
  function chunk(a, n) { var r = []; for (var i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r; }
  var api = { parse: parse, groups: groups, check: check, gaps: gaps, toHira: toHira, toKata: toKata, kanaFor: kanaFor, kanaOnly: kanaOnly, mmss: mmss, chunk: chunk };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Komei = api;
})(this);
