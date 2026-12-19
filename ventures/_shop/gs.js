/* GENHAYL の店の小さなスクリプト（2026-12-20）。商品ページ・お試し版・トップは静的なページになり、店の関数を呼ばない。
   ここで行うこと：①閲覧の数を知らせる（数だけ。個人を特定する情報は送らない）②購入ボタンに来た経路を付ける
   ③この端末で購入済みなら「製品版を開く」に替える ④製品版を開けなかったときの案内 ⑤お試し版の最初の操作を数える */
(function () {
  "use strict";
  var L = location, q, seg = L.pathname.split("/")[1] || "", path = L.pathname;
  try { q = new URLSearchParams(L.search); } catch (e) { return; }
  var ow = q.get("owner"); if (ow === "1" || ow === "0") { L.replace("/api/owner?v=" + ow + "&to=" + encodeURIComponent(path)); return; }
  var ref = q.get("ref"); ref = ref && /^[a-z0-9_.-]{1,30}$/i.test(ref) ? ref.toLowerCase() : "";
  var rh = ""; try { if (document.referrer) rh = new URL(document.referrer).hostname.toLowerCase(); } catch (e) { }
  var bref = ref || (rh === L.hostname ? "site" : rh || "direct"); if (!/^[a-z0-9_.-]{1,40}$/.test(bref)) bref = "direct";
  var enc = encodeURIComponent, qs = "p=" + enc(path) + "&ref=" + enc(ref) + "&r=" + enc(rh);
  var isProd = /^[a-z0-9-]{2,40}$/.test(seg) && (path === "/" + seg + "/" || path === "/" + seg + "/index.html");
  var isDemo = /^\/[a-z0-9-]{2,40}\/demo(\.html)?$/.test(path);
  function ready(f) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", f); else f(); }
  function box(html, bg, bd, fg) { var d = document.createElement("div"); d.style.cssText = "background:" + bg + ";border:1px solid " + bd + ";color:" + fg + ";padding:12px 16px;margin:12px;border-radius:8px;font-size:15px;line-height:1.7"; d.innerHTML = html; document.body.insertBefore(d, document.body.firstChild); }
  ready(function () {
    // 購入ボタン：/api/buy?p=…&ref=direct&to=… の ref を、来た経路に替える
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="/api/buy?"]'), function (a) { a.href = a.getAttribute("href").replace(/([?&])ref=[^&]*/, "$1ref=" + enc(bref)); });
    if (isProd && q.get("locked") === "1") box('製品版は、購入後に表示されるリンクから開けます。別の端末・ブラウザで開くときは、<a href="/restore.html?p=' + seg + '">購入時のメールアドレスで開き直す</a>ことができます。それでも開けない場合は、ページ下の「特定商取引法に基づく表記」にあるお問い合わせ先までご連絡ください。', "#fff7ed", "#fdba74", "#7c2d12");
    if (isProd && document.getElementById("buy")) {
      // 購入の印（Cookie）は /<商品>/ の道でしか届かないので、製品版の道に「印があるか」だけを聞く（閲覧の記録も兼ねる）
      fetch("/" + seg + "/tool.html?owned=1&" + qs, { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
        if (!j || !j.owned) return;
        var b = document.getElementById("buy"); b.href = "/" + seg + "/tool.html"; b.removeAttribute("rel"); b.textContent = "購入済み：製品版を開く";
        box('<b>この端末では購入済みです。</b>もう一度購入する必要はありません。<a href="/' + seg + '/tool.html" style="color:#047857;font-weight:700">製品版を開く →</a>', "#ecfdf5", "#6ee7b7", "#065f46");
      }).catch(function () { });
    } else if (isDemo || path === "/" || path === "/index.html") {
      try { fetch("/api/view?" + qs, { cache: "no-store", keepalive: true }).catch(function () { }); } catch (e) { }
    }
  });
  // 購入ボタンのクリック（アプリの中から押したかの印）と、お試し版での最初の操作
  function send(t) { try { var b = JSON.stringify({ t: t, p: path }); if (navigator.sendBeacon) navigator.sendBeacon("/api/ev", b); else fetch("/api/ev", { method: "POST", body: b, keepalive: true }); } catch (e) { } }
  var used = 0;
  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest ? e.target : null; if (!el) return;
    var a = el.closest("a");
    if (a && /\/api\/buy\?/.test(a.href)) { try { if (matchMedia("(display-mode: standalone),(display-mode: window-controls-overlay)").matches && a.href.indexOf("&app=1") < 0) a.href += "&app=1"; } catch (x) { } return; }
    if (!used && isDemo && el.closest("button,input[type=file]")) { used = 1; send("demo_use"); }
  }, true);
})();
