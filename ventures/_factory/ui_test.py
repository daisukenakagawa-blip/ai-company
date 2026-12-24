"""共通の画面試験：python3 ventures/_factory/ui_test.py <slug> [出力先]
お試し版・製品版を PC（1100px）とスマホ（390px）で開き、見本の作成・文字のはみ出し・横スクロール・JS エラー・外部への通信・印刷 PDF のページ数を確かめる。
製品版は手元のサーバーでだけ配信する（本番の置き場所には置かない）。"""
import sys, pathlib, threading, http.server, io, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
PAPER = (210, 297)   # mm。はがきなどは --paper 100x148
if "--paper" in sys.argv: i = sys.argv.index("--paper"); PAPER = tuple(float(x) for x in sys.argv[i + 1].split("x")); del sys.argv[i:i + 2]
slug = sys.argv[1]; out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp")
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        p = p.split("?")[0]
        m = re.fullmatch(r"/([a-z0-9-]+)/tool.html", p)
        return str(ROOT / "ventures/_shop_paid" / m[1] / "tool.html") if m else str(ROOT / "ventures/_shop") + p
    def log_message(self, *a): pass
    # 本番の計測（/gs.js → /api/view など）は手元のサーバーに無いので、空の返事で受ける（2026-12-25）
    def _api(self):
        self.send_response(204); self.end_headers()
    def do_POST(self):
        return self._api() if self.path.startswith("/api/") else self.send_error(501)
    def do_GET(self):
        if self.path.startswith("/api/") or self.path.split("?")[0] == "/favicon.ico": return self._api()
        return super().do_GET()
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}"; fail = 0
OVER = """() => { const o=[]; document.querySelectorAll('#sheets .sheet > div, #sheets .sheet .stb, #sheets .sheet .bd').forEach(e=>{ if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1) o.push(e.className+':'+e.textContent.slice(0,24)+' '+e.scrollWidth+'/'+e.clientWidth+' '+e.scrollHeight+'/'+e.clientHeight) }); return o }"""
def check(n, ok, extra=""):
    global fail; fail += not ok; print(("PASS " if ok else "FAIL ") + n, extra if not ok else "")
with sync_playwright() as p:
    b = p.chromium.launch()
    for page_name in ("demo", "tool", "index"):
        for w in (1100, 390):
            c = b.new_context(viewport={"width": w, "height": 900}, device_scale_factor=2 if w == 390 else 1); g = c.new_page(); errs, ext = [], []
            g.on("pageerror", lambda e: errs.append(str(e))); g.on("console", lambda m: errs.append(m.text) if m.type == "error" else None); g.on("request", lambda r: ext.append(r.url) if not r.url.startswith((base, "data:", "blob:")) else None)
            g.goto(f"{base}/{slug}/{page_name}.html"); t = f"{page_name} {w}px "
            if page_name != "index":
                g.click("#sampleBtn"); g.wait_for_timeout(700)
                n = g.locator("#sheets .pv").count(); ov = g.evaluate(OVER); check(t + f"見本で {n} ページ", n > 0); check(t + "文字のはみ出しなし", not ov, ov[:6])
                g.evaluate("scrollTo(0,0)"); g.screenshot(path=str(out / f"{slug}-{page_name}-{w}.png"), full_page=True)
                if w == 1100:
                    import pypdf
                    r = pypdf.PdfReader(io.BytesIO(g.pdf(prefer_css_page_size=True, print_background=True))); mb = r.pages[0].mediabox
                    check(t + "印刷のページ数", len(r.pages) == n, (len(r.pages), n)); check(t + "用紙の大きさ", abs(float(mb.width) - PAPER[0] * 72 / 25.4) < 3 and abs(float(mb.height) - PAPER[1] * 72 / 25.4) < 3, mb)
                    g.emulate_media(media="print"); g.locator("#sheets .sheet").first.screenshot(path=str(out / f"{slug}-{page_name}-sheet.png")); g.emulate_media(media="screen"); g.evaluate("dispatchEvent(new Event('resize'))")
            sw = g.evaluate("document.documentElement.scrollWidth"); check(t + "横スクロールなし", sw <= w, sw)
            check(t + "JS エラーなし", not errs, errs); check(t + "外部への通信なし", not ext, ext); c.close()
    b.close()
print("FAIL" if fail else "ALL PASS"); sys.exit(bool(fail))
