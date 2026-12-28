#!/usr/bin/env python3
"""GENHAYL PRODUCT FACTORY：準備済みの商品を店に並べる（Ver.5.0）。

前提：ventures/_shop/<slug>/index.html に <!--BUY--> と <!--NOINDEX--> の印、demo.html、
ventures/_shop_paid/<slug>/tool.html がある。Stripe の Payment Link は
  ・完了後の戻り先 https://genhayl-shop.pages.dev/api/unlock?p=<slug>&session_id={CHECKOUT_SESSION_ID}
  ・metadata.slug=<slug>
で作ってあること（作れないときはオーナーに依頼。手順は ops/hq/products.md）。

使い方：
  python3 ops/hq/publish_product.py stage <slug>          # 準備中の表示（購入ボタンなし・noindex）にする
  python3 ops/hq/publish_product.py publish <slug> <plink_id> <buy_url> <amount> "<一覧の説明>"
publish は：購入ボタンを入れ、noindex を外し、lib/shop_links.json・店のトップ・sitemap・ops/hq/products.json に足し、
製品版の埋め込み（embed.py）と routes を作り直す。終わったら試験 3 本を走らせて push する。
"""
import datetime, json, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
SHOP = ROOT / "ventures/_shop"
STAGE_BUY = '<span class="note" style="display:inline-block;margin:4px 8px 4px 0">販売の準備中です（お試し版は使えます）</span>'
NOINDEX = '<meta name="robots" content="noindex">'

def page(slug): return SHOP / slug / "index.html"

def stage(slug):
    p = page(slug); s = p.read_text(encoding="utf-8")
    s = s.replace("<!--BUY-->", "<!--BUY-->" + STAGE_BUY, 1) if STAGE_BUY not in s else s
    s = s.replace("<!--NOINDEX-->", "<!--NOINDEX-->" + NOINDEX, 1) if NOINDEX not in s else s
    p.write_text(s, encoding="utf-8"); print("準備中の表示にしました", p.relative_to(ROOT))

def publish(slug, plink, url, amount, blurb):
    assert re.fullmatch(r"plink_[A-Za-z0-9]+", plink) and re.fullmatch(r"https://buy\.stripe\.com/[A-Za-z0-9]+", url)
    amount = int(amount); assert 0 < amount <= 3000, "3,000円を超える価格はオーナー承認が必要"
    p = page(slug); s = p.read_text(encoding="utf-8")
    s = s.replace(STAGE_BUY, "").replace(NOINDEX, "")
    s = s.replace("<!--BUY-->", f'<a class="buy" id="buy" href="{url}">購入する（Stripe）</a>', 1)
    p.write_text(s, encoding="utf-8")
    title = re.sub("<[^>]+>", "", re.search(r"<h1>(.*?)</h1>", s).group(1))
    links = json.loads((ROOT / "lib/shop_links.json").read_text(encoding="utf-8"))
    links = {plink: {"slug": slug, "amount": amount, "currency": "jpy"}, **{k: v for k, v in links.items() if v["slug"] != slug}}
    (ROOT / "lib/shop_links.json").write_text(json.dumps(links, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    idx = SHOP / "index.html"; t = idx.read_text(encoding="utf-8")
    if f'href="{slug}/"' not in t:
        # 2026-12-28：トップの一覧は data-c（分類）・data-w（検索語）つき。季節の欄（<!--/SEASON-->）の後の最初の商品の前に入れる
        cats = sys.argv[7] if len(sys.argv) > 7 else ""; words = sys.argv[8] if len(sys.argv) > 8 else ""
        item = f'<div class="item" data-c="{cats}" data-w="{words}"><a href="{slug}/">{title}</a>（{amount}円・買い切り・お試し版あり）<br><span class="note">{blurb}</span></div>\n'
        start = t.index("<!--/SEASON-->") if "<!--/SEASON-->" in t else 0
        i = t.index('<div class="item"', start); t = t[:i] + item + t[i:]; idx.write_text(t, encoding="utf-8")
    sm = SHOP / "sitemap.xml"; x = sm.read_text(encoding="utf-8"); today = datetime.date.today().isoformat()
    if f"/{slug}/<" not in x:
        add = "".join(f"  <url><loc>https://genhayl-shop.pages.dev/{slug}/{f}</loc><lastmod>{today}</lastmod></url>\n" for f in ["", "demo.html"])
        x = x.replace("</urlset>", add + "</urlset>"); sm.write_text(x, encoding="utf-8")
    subprocess.run([sys.executable, str(ROOT / "ventures/_shop_paid/embed.py")], check=True)
    subprocess.run([sys.executable, str(ROOT / "ventures/_marketing/add_jsonld.py")], check=True)   # 準備中は載せないので、公開の時に構造化データと llms.txt に足す
    pj = ROOT / "ops/hq/products.json"; d = json.loads(pj.read_text(encoding="utf-8"))
    for it in d["products"]:
        if it["slug"] == slug: it.update({"status": "販売中", "published": today, "price_jpy": amount, "channels": sorted(set(it.get("channels", []) + ["自社ストア"]))})
    pj.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("公開の準備ができました。試験：node test/shop_gate.test.mjs && node test/shop_tools_sync.test.mjs && node test/shop_metrics.test.mjs")

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["stage"]: stage(a[1])
    elif a[:1] == ["publish"]: publish(*a[1:6])  # 7番目・8番目に 分類（例 "1 3"）と検索語
    else: print(__doc__)
