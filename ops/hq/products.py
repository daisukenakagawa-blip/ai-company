#!/usr/bin/env python3
"""商品台帳（Ver.5.0 GENHAYL BUSINESS INTELLIGENCE DATABASE の商品の部）。

python3 ops/hq/products.py        # lib/shop_links.json・店のページ・計測（raw/metrics-latest.json）から ops/hq/products.json を作り直す
                                  # 手で書いた項目（status・seasons・sets・inventory・channels・sales・notes など）は残す
python3 ops/hq/products.py md     # 一覧（ops/hq/products.md）も書き出す
売上・購入者は Stripe の実測だけを sales に書く（重複購入は buyers に数えない）。取れない値は "未取得"。"""
import json, os, pathlib, re, sys, datetime
ROOT = pathlib.Path(__file__).resolve().parents[2]
PJ = ROOT / "ops/hq/products.json"
links = json.loads((ROOT / "lib/shop_links.json").read_text(encoding="utf-8"))
old = {p["slug"]: p for p in json.loads(PJ.read_text(encoding="utf-8"))["products"]} if PJ.exists() else {}
try: m = json.loads((ROOT / "workspace/acquisition/raw/metrics-latest.json").read_text(encoding="utf-8"))
except Exception: m = {}
pages = m.get("pages", {}); evs = m.get("events", {})
slugs = {v["slug"]: (k, v["amount"]) for k, v in links.items()}
for d in sorted(os.listdir(ROOT / "ventures/_shop")):   # 準備中（決済リンク未作成）の商品も載せる
    if (ROOT / "ventures/_shop" / d / "index.html").exists() and d not in slugs and (ROOT / "ventures/_shop_paid" / d / "tool.html").exists():
        slugs[d] = (None, None)
out = []
for slug, (plink, amount) in sorted(slugs.items()):
    h = (ROOT / f"ventures/_shop/{slug}/index.html").read_text(encoding="utf-8")
    title = re.sub("<[^>]+>", "", re.search(r"<h1>(.*?)</h1>", h).group(1))
    o = old.get(slug, {})
    rec = {
        "slug": slug, "name": title, "price_jpy": amount if amount else o.get("price_jpy"), "payment_link": plink,
        "status": o.get("status") or ("販売中" if plink else "販売準備中"),
        "developed": o.get("developed", "未取得"), "published": o.get("published", "未取得"),
        "channels": o.get("channels") or (["自社ストア"] if plink else []),
        "demo": (ROOT / f"ventures/_shop/{slug}/demo.html").exists(),
        "views_14d": pages.get(f"/{slug}/", 0) if m else "未取得",
        "demo_views_14d": pages.get(f"/{slug}/demo.html", 0) if m else "未取得",
        "demo_use_14d": evs.get(f"demo_use /{slug}/demo.html", 0) if m else "未取得",
        "buy_clicks_14d": "未取得（12/12 から計測）" if not any(k.startswith("buy ") for k in evs) else evs.get(f"buy /{slug}/", 0),
        "sales": o.get("sales", {"orders": 0, "buyers": 0, "revenue_jpy": 0, "fees_jpy": 0, "refunds_jpy": 0, "as_of": "未取得"}),
        "grade": o.get("grade", "未検証"), "seasons": o.get("seasons", []), "sets": o.get("sets", []),
        "inventory": o.get("inventory", ""), "notes": o.get("notes", ""),
    }
    out.append(rec)
d = {"_note": __doc__.splitlines()[0], "updated": datetime.date.today().isoformat(), "count_selling": sum(1 for r in out if r["status"] == "販売中"), "products": out}
PJ.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"{len(out)} 商品（販売中 {d['count_selling']}）→ {PJ.relative_to(ROOT)}")
if sys.argv[1:] == ["md"]:
    L = ["# 商品台帳（自動生成：python3 ops/hq/products.py md）", "", f"更新 {d['updated']}。販売中 {d['count_selling']} 本。区分：未検証／需要兆候／初期成功（独立した購入者3人以上）／成長候補（10人以上）／重点／主力", "",
         "| 商品 | 価格 | 状態 | 区分 | 経路 | 閲覧14日 | お試し閲覧 | 購入（独立した購入者） | 棚卸し | 季節 | セット |", "|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in out:
        s = r["sales"]
        L.append(f"| [{r['name']}](../../ventures/_shop/{r['slug']}/index.html) | {r['price_jpy'] or '未定'}円 | {r['status']} | {r['grade']} | {'・'.join(r['channels']) or '—'} | {r['views_14d']} | {r['demo_views_14d']} | {s['orders']}（{s['buyers']}） | {r['inventory']} | {'・'.join(r['seasons'])} | {'・'.join(r['sets'])} |")
    (ROOT / "ops/hq/products.md").write_text("\n".join(L) + "\n", encoding="utf-8"); print("ops/hq/products.md")
