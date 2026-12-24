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
# 上限は 100 規則（include＋exclude）。2026-12-25 に製品版の道を /*/tool.html の1規則にまとめ、商品数に関係なくなった
links = json.loads((ROOT / "lib/shop_links.json").read_text(encoding="utf-8"))
slugs = sorted({v["slug"] for v in links.values()})
# 2026-12-20：商品ページ・お試し版・トップも静的にした（ボットらしいアクセスが1日10万件を超え、2日続けて関数が止まったため）。
# 関数が動くのは /api/*（購入・解錠・開き直し・計測）と製品版の道（/<商品>/tool.html）だけ。/<商品>/tool は _redirects で tool.html へ
# 2026-12-25：規則が 94/100 になったため、製品版の道をワイルドカード1つ（/*/tool.html）にまとめる。
# 段階1（WILDCARD_ONLY=False）：個別の規則を残したままワイルドカードを足し、存在しない商品の道で関数が動く（302）ことを本番で確かめる
# 段階2（True）：個別の規則を外す。関数は商品でない道を locked（Fail Closed）で返すので、ワイルドカードで開く物は増えない
WILDCARD_ONLY = True
include = ["/api/*", "/*/tool.html"] + ([] if WILDCARD_ONLY else [f"/{s}/tool.html" for s in slugs])
# 画像・スクリプトなどの静的なファイルでは関数を呼ばない（2026-12-19）。12/18（UTC）にアカウントの無料枠（1日10万件）を使い切り、
# 関数が止まった（購入後の解錠ができない状態）。商品ページ1回の表示で画像・JS の分も関数が呼ばれていたのを減らす。
# 製品版は TOOLS の中だけにあり、静的な置き場所に無いので、ここで外しても製品版は配信されない
exclude = [f"/*.{x}" for x in ("png", "jpg", "svg", "ico", "js", "css", "webmanifest", "txt", "xml")]
assert len(include) + len(exclude) <= 100, "routes の規則が 100 を超える"
(ROOT / "ventures/_shop/_routes.json").write_text(json.dumps({"version": 1, "include": include, "exclude": exclude}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"_routes.json：{len(include)} 規則")

# 開き直しのページ（/restore.html）の商品の選択肢を、売っている全商品にそろえる（2026-12-14）
# 12/13 に公開した4商品が選択肢に無く、その商品の購入者が開き直せない状態だった
import html as _html, re as _re
rp = ROOT / "ventures/_shop/restore.html"
rs = rp.read_text(encoding="utf-8")
opts = []
for s in slugs:
    ip = ROOT / "ventures/_shop" / s / "index.html"
    m = _re.search(r"<h1>(.*?)</h1>", ip.read_text(encoding="utf-8"), _re.S) if ip.exists() else None
    name = _html.unescape(_re.sub("<.*?>", "", m.group(1))).strip() if m else s
    opts.append(f'<option value="{s}">{_html.escape(name)}</option>')
new = _re.sub(r'(<select id="p" name="p" required>\n)(?:<option[^\n]*\n)+', lambda m: m.group(1) + "\n".join(opts) + "\n", rs, count=1)
assert new.count("<option") == len(slugs), "restore.html の選択肢を書き換えられない"
rp.write_text(new, encoding="utf-8")
print(f"restore.html：選択肢 {len(slugs)} 件")

# 静的な商品ページの仕上げ（2026-12-20）：以前は関数（middleware）がその場で行っていたことを、公開前にページに焼き込む
# ・購入ボタン（buy.stripe.com への直リンク）→ /api/buy?p=<商品>&ref=direct&to=…（来た経路は /gs.js が書き換える）
# ・購入ボタンの横に「購入済みの方（製品版を開く）」 ・/gs.js（閲覧の数・購入済みの表示・製品版を開けなかったときの案内）
from urllib.parse import quote as _q
GS = '<script src="/gs.js" defer></script>'
def _bake(fp, slug=None):
    t = fp.read_text(encoding="utf-8"); o = t
    if slug:
        t = _re.sub(r'href="(https://buy\.stripe\.com/[A-Za-z0-9]{6,64})"', lambda m: f'href="/api/buy?p={slug}&amp;ref=direct&amp;to={_q(m.group(1), safe="")}" rel="nofollow"', t)
        rl = f'<a class="try" href="/restore.html?p={slug}">購入済みの方（製品版を開く）</a>'
        if rl not in t:
            t, n = _re.subn(r'(<a [^>]*id="buy"[^>]*>.*?</a>)', lambda m: m.group(1) + rl, t, count=1, flags=_re.S)
            assert n == 1, f"{fp}: 購入ボタンが見つからない"
    if GS not in t: t = t.replace("</body>", GS + "\n</body>", 1)
    assert GS in t, f"{fp}: </body> が無い"
    if t != o: fp.write_text(t, encoding="utf-8")
    return t != o
nb = 0
for s in slugs:
    nb += _bake(ROOT / "ventures/_shop" / s / "index.html", s)
    d = ROOT / "ventures/_shop" / s / "demo.html"
    if d.exists(): nb += _bake(d)
nb += _bake(ROOT / "ventures/_shop/index.html")
(ROOT / "ventures/_shop/_redirects").write_text("# 製品版の道の別名（関数は tool.html だけで動く。2026-12-20）\n/:slug/tool /:slug/tool.html 302\n", encoding="utf-8")
print(f"静的なページの仕上げ：{nb} ページを更新")
