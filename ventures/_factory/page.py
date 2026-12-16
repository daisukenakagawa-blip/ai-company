"""印刷系の商品の共通の書き出し（Ver.5.0 GENHAYL PRODUCT FACTORY）。
商品ごとの build.py から build(spec) を呼ぶと、商品ページ・お試し版・製品版・common.js の写しを書き出す。
書き出した後：`python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
共通部品を直しても、ほかの商品には build.py を実行するまで反映されない（不具合の一斉の波及を防ぐ）。"""
import pathlib, html, shutil
ROOT = pathlib.Path(__file__).resolve().parents[2]
CSS = """:root{--bg:#f7f7f5;--card:#fff;--ink:#1f2937;--sub:#6b7280;--line:#e5e7eb;--accent:#0f766e}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif;background:var(--bg);color:var(--ink);line-height:1.6}
main{max-width:980px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:22px;margin:0 0 4px}.lead{color:var(--sub);margin:0 0 16px;font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:16px}
h2{font-size:16px;margin:16px 0 8px}
button{background:var(--accent);color:#fff;border:0;border-radius:8px;padding:9px 14px;font-size:14px;cursor:pointer}
button.sub{background:#fff;color:var(--accent);border:1px solid var(--accent)}button.big{font-size:16px;padding:11px 20px}
textarea,input,select{font-size:15px;font-family:inherit;max-width:100%}textarea{width:100%}
.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;font-size:14px;margin:8px 0}
.mf{display:flex;flex-direction:column;font-size:13px;max-width:100%}.mf span{color:var(--sub)}
.note{font-size:12px;color:var(--sub)}
.notice{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 12px;font-size:14px}ul.notice{padding-left:28px}
.tblw{overflow-x:auto}
#sheets{width:100%}
.pv{margin:0 auto 14px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.15);background:#fff}
.sheet{position:relative;width:210mm;height:296.4mm;background:#fff;color:#111;transform-origin:0 0;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@media print{
 body{background:#fff}main{padding:0;max-width:none}.noprint{display:none!important}
 #sheets .pv{margin:0;box-shadow:none;width:auto!important;height:auto!important}
 #sheets .pv+.pv{break-before:page;page-break-before:always}
 #sheets .sheet{transform:none!important}
 body.first-only #sheets .pv:not(:first-child){display:none}
}
@page{size:210mm 297mm;margin:0}
"""
PRINT_NOTE = "印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」、色を付けるときは「背景のグラフィック」をオンに。まず1枚目だけを普通紙に印刷して、大きさと位置を確かめてください。"
SHOP_CSS = """body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:#f7f7f5;color:#1f2937;line-height:1.75}
main{max-width:760px;margin:0 auto;padding:32px 16px 64px}
h1{font-size:26px;margin:0 0 8px}h2{font-size:18px;margin:28px 0 8px}
.price{font-size:22px;font-weight:700;margin:16px 0 4px}
.buy{display:inline-block;background:#0f766e;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:16px;margin:4px 0}
.try{display:inline-block;color:#0f766e;border:1px solid #0f766e;text-decoration:none;padding:11px 18px;border-radius:8px;font-size:16px;margin:4px 0 4px 8px;background:#fff}
.note{font-size:13px;color:#6b7280}footer{margin-top:40px;font-size:13px}
img{max-width:100%;height:auto;border:1px solid #e5e7eb;border-radius:6px;background:#fff}
table{border-collapse:collapse;font-size:14px;background:#fff;width:100%}th,td{border:1px solid #e5e7eb;padding:6px 10px;text-align:left;vertical-align:top}
@media (max-width:480px){table,tbody,tr,th,td{display:block;width:auto}th{border-bottom:0}}"""
def _pwa(s):   # Microsoft Store 用（spec の pwa に色を書いた商品だけ。manifest・sw.js・アイコンは商品の置き場所に別に置く）
    return f'<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="{s["pwa"]}"><script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js",{{scope:"./"}}).catch(function(){{}});</script>\n' if s.get("pwa") else ""
def _li(xs): return "<ul>\n" + "\n".join(f"<li>{x}</li>" for x in xs) + "\n</ul>"
def _app(s, limit):
    demo = limit > 0; tag = " お試し版" if demo else ""
    banner = f'<p class="notice"><b>お試し版</b>：{s["demo_note"].replace("お試し版は","",1)} 全部を作るには <a href="./">製品版（{s["price"]}円・買い切り）</a> をご購入ください。</p>' if demo else ""
    robots = "" if demo else '<meta name="robots" content="noindex">\n'
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{robots}<title>{s["name"]}{tag}</title>
<style>
{CSS}{s["css"]}</style>
{_pwa(s)}</head>
<body>
<main>
<div class="noprint">
<h1>{s["name"]}{tag}</h1>
<p class="lead">{s["lead"]}入力はこのブラウザの中だけで処理し、送信しません。</p>
{banner}
<div class="card">
<p style="margin:0 0 4px"><button id="sampleBtn" class="big">まず見本で試す</button></p>
{s["form"]}
<p><button id="runBtn" class="big">{s["run_label"]}</button></p>
</div>
</div>
<div id="result" style="display:none">
<ul class="notice noprint" id="warn" style="display:none"></ul>
{s["result"]}
<p class="note noprint">{s.get("print_note") or PRINT_NOTE}</p>
<div id="sheets"></div>
</div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>
<script>window.GC_LIMIT={limit};</script>
<script src="common.js"></script>
{"".join(f'<script src="{x}"></script>' + chr(10) for x in s.get("scripts", []))}<script src="core.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
def build(s):
    slug = s["slug"]; shop = ROOT / "ventures/_shop" / slug; paid = ROOT / "ventures/_shop_paid" / slug
    shop.mkdir(parents=True, exist_ok=True); paid.mkdir(parents=True, exist_ok=True)
    shutil.copy(ROOT / "ventures/_factory/common.js", shop / "common.js")
    if "tate.js" in s.get("scripts", []): shutil.copy(ROOT / "ventures/_factory/tate.js", shop / "tate.js")
    (shop / "demo.html").write_text(_app(s, s["limit"]), encoding="utf-8")
    (paid / "tool.html").write_text(_app(s, 0), encoding="utf-8")
    faq = "\n".join(f"<tr><th>{q}</th><td>{a}</td></tr>" for q, a in s["faq"])
    (shop / "index.html").write_text(f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{s["title"]}｜GENHAYL</title>
<meta name="description" content="{html.escape(s["desc"])}">
<style>
{SHOP_CSS}
</style>
{_pwa(s)}</head>
<body>
<main>
<h1>{s["name"]}</h1>
<p>{s["intro"]}ソフトのインストールは不要で、いつものブラウザで動きます。</p>

<div class="price">{s["price"]}円（税込・買い切り）</div>
<p><a class="buy" id="buy" href="{s["buy"]}">購入する（Stripe）</a><a class="try" href="demo.html">無料のお試し版</a></p>
<p class="note">{s["demo_note"]}決済が終わると、そのまま製品版の画面に移動します。ブックマークしておけば何度でも使えます。別の端末・ブラウザでは、<a href="/restore.html?p={slug}">購入時のメールアドレスで開き直せます</a>。</p>

<p><img src="screenshot-result.png" alt="{s["shot_alt"]}" width="640" loading="lazy"></p>
{"".join(f'<p><img src="{f}" alt="{a}" width="640" loading="lazy"></p>' + chr(10) for f, a in s.get("shots", []))}<p class="note">見本のデータで作った例です。名前・品名・金額は説明のための架空のものです。</p>

<h2>こんなときに</h2>
{_li(s["when"])}

<h2>できること</h2>
{_li(s["can"])}

<h2>できないこと（購入前にご確認ください）</h2>
{_li(s["cannot"])}

<h2>よくある質問</h2>
<table>
{faq}
<tr><th>入力した内容はどこかに送られますか？</th><td>送られません。作成・印刷は、すべてお使いのブラウザの中で行います。</td></tr>
</table>

<h2>安心してお使いいただくために</h2>
<ul>
<li>入力した内容はお使いのブラウザの中だけで処理し、サーバーには送信しません</li>
<li>動作環境：最新版の Chrome・Safari・Edge・Firefox（印刷はパソコンをおすすめします）</li>
<li>説明どおりに動かない場合は、ご購入から7日以内にご連絡いただければ返金します</li>
</ul>
<p class="note">{s["related"]}</p>

<footer><a href="../">ほかの道具</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></footer>
</main>
</body>
</html>
""", encoding="utf-8")
    print(slug, "を書き出しました")
