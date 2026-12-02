#!/usr/bin/env python3
"""製品版（ventures/_shop_paid/<slug>/tool.html）を lib/shop_tools.js に埋め込む。

製品版の HTML を静的な置き場所（ventures/_shop）に置かない理由：
Cloudflare の無料枠（1日10万件）を超えると Pages Functions が止まり、静的ファイルが
そのまま配信される（fail open）。2026-12-02 にこれで未購入者が製品版を開ける状態になった。
関数の中にだけ製品版を持てば、関数が止まっても製品版は配信されない（Fail Closed）。

tool.html を直したら、必ず `python3 ventures/_shop_paid/embed.py` を実行してから push する。
（test/shop_tools_sync.test.mjs が食い違いを検出する）
"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "ventures/_shop_paid"
OUT = ROOT / "lib/shop_tools.js"
tools = {p.parent.name: p.read_text(encoding="utf-8") for p in sorted(SRC.glob("*/tool.html"))}
body = "// 自動生成（ventures/_shop_paid/embed.py）。手で直さない\nexport const TOOLS = " + json.dumps(tools, ensure_ascii=False) + ";\n"
OUT.write_text(body, encoding="utf-8")
print(f"{len(tools)} 件を {OUT.relative_to(ROOT)} に書き出しました（{len(body.encode())} バイト）")

# 関数を呼ぶ道を商品・API・トップだけに絞る（脆弱性探しのボットなどが無料枠を食わないように）。
# 上限は 100 規則。商品が 98 件を超えたら見直す
links = json.loads((ROOT / "lib/shop_links.json").read_text(encoding="utf-8"))
slugs = sorted({v["slug"] for v in links.values()})
include = ["/", "/api/*"] + [f"/{s}/*" for s in slugs]
assert len(include) <= 100, "routes の規則が 100 を超える"
(ROOT / "ventures/_shop/_routes.json").write_text(json.dumps({"version": 1, "include": include, "exclude": []}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"_routes.json：{len(include)} 規則")
