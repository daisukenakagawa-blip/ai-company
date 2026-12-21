/* 自動コピー（元は ventures/_factory/common.js）。印刷系の商品の共通部品。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  function nfkc(s) { s = String(s == null ? "" : s); return s.normalize ? s.normalize("NFKC") : s; }
  function clean(s) { return nfkc(s).replace(/[\s　]+/g, " ").trim(); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // CSV・タブ区切り（Excel からの貼り付け）。"" の中の改行・カンマにも対応
  function parseTable(text) {
    text = String(text || "").replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    var sep = text.indexOf("\t") >= 0 ? "\t" : ",", rows = [], row = [], f = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (q) { if (c === '"') { if (text.charAt(i + 1) === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"' && f === "") q = true;
      else if (c === sep || (sep === "," && c === "，")) { row.push(f); f = ""; }
      else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
      else f += c;
    }
    row.push(f); rows.push(row);
    return rows.map(function (r) { return r.map(function (x) { return x.replace(/[ \t　]+/g, " ").trim(); }); }).filter(function (r) { return r.some(function (x) { return x !== ""; }); });
  }
  // 全角の数字・「円」「¥」「,」の混じった数。読めなければ null
  function num(s) {
    s = nfkc(s).replace(/[,¥\\円税込抜\s]/g, "");
    return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null;
  }
  // 文字の幅（全角＝1、半角＝0.58）
  function em(s) { var n = 0; Array.from(String(s || "")).forEach(function (c) { n += /[ -~｡-ﾟ]/.test(c) ? 0.58 : 1; }); return n; }
  // 幅 w・高さ h（mm）に1行で収まる文字の大きさ（mm）
  function fit(s, w, h, max) { var n = em(s); var v = Math.min(max || Infinity, h, n ? w / (n * 1.03) : Infinity); return Math.floor(v * 100) / 100; }
  function decode(buf) {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^﻿/, ""); }
    catch (e) { try { return new TextDecoder("shift_jis").decode(buf); } catch (e2) { return new TextDecoder().decode(buf); } }
  }
  var api = { nfkc: nfkc, clean: clean, esc: esc, parseTable: parseTable, num: num, em: em, fit: fit, decode: decode };

  // ここから画面の部品
  api.$ = function (id) { return document.getElementById(id); };
  api.settings = function (key, ids) {
    var $ = api.$;
    return {
      load: function () { try { var s = JSON.parse(localStorage.getItem(key) || "null"); if (s) ids.forEach(function (i) { var e = $(i); if (e && s[i] != null) { if (e.type === "checkbox") e.checked = !!s[i]; else e.value = s[i]; } }); return s; } catch (e) { return null; } },
      save: function () { try { var s = {}; ids.forEach(function (i) { var e = $(i); s[i] = e.type === "checkbox" ? e.checked : e.value; }); localStorage.setItem(key, JSON.stringify(s)); } catch (e) { } }
    };
  };
  // 実寸のページ（.pv > .sheet）を画面の幅に縮めて見せる。印刷は実寸
  api.fitPreview = function () {
    var wrap = api.$("sheets"), avail = wrap.clientWidth || 600;
    Array.prototype.forEach.call(wrap.querySelectorAll(".pv"), function (pv) {
      var sh = pv.firstChild, w = sh.offsetWidth, h = sh.offsetHeight, sc = Math.min(1, avail / w);
      sh.style.transform = "scale(" + sc + ")"; pv.style.width = Math.ceil(w * sc) + "px"; pv.style.height = Math.ceil(h * sc) + "px";
    });
  };
  api.showSheets = function (pages) {
    api.$("sheets").innerHTML = pages.map(function (p) { return '<div class="pv"><div class="sheet">' + p + "</div></div>"; }).join("");
    api.$("result").style.display = ""; api.fitPreview();
  };
  api.showMsgs = function (msgs) { var w = api.$("warn"); w.innerHTML = msgs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join(""); w.style.display = msgs.length ? "" : "none"; };
  api.readFile = function (inputId, textId, after) {
    api.$(inputId).addEventListener("change", function (e) { var f = e.target.files[0]; if (!f) return; f.arrayBuffer().then(function (b) { api.$(textId).value = decode(b); if (after) after(); }); });
  };
  api.print = function (cls) { if (cls) document.body.classList.add(cls); window.print(); if (cls) setTimeout(function () { document.body.classList.remove(cls); }, 500); };
  if (typeof window !== "undefined" && typeof document !== "undefined") window.addEventListener("resize", function () { if (document.querySelector("#sheets .pv")) api.fitPreview(); });
  if (typeof window !== "undefined" && typeof document !== "undefined") window.addEventListener("afterprint", function () { if (document.querySelector("#sheets .pv")) api.fitPreview(); });
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.GC = api;
})(this);
