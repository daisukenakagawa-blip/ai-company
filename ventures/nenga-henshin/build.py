#!/usr/bin/env python3
# 注意（2026-12-17）：商品ページ・お試し版・製品版は、この後に手で直した所がある（お年玉くじ・関連リンク）。作り直すと消えるため、そのまま実行しない
"""お試し版（ventures/_shop/nenga-henshin/demo.html）と製品版（ventures/_shop_paid/nenga-henshin/tool.html）を同じ元から書き出す。
直したら `python3 ventures/nenga-henshin/build.py && python3 ventures/_shop_paid/embed.py`。"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
PRICE = 300
CSS = """:root{--bg:#f7f7f5;--card:#fff;--ink:#1f2937;--sub:#6b7280;--line:#e5e7eb;--accent:#0f766e}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:var(--bg);color:var(--ink);line-height:1.6}
main{max-width:980px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:22px;margin:0 0 4px}.lead{color:var(--sub);margin:0 0 16px;font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:16px}
h2{font-size:16px;margin:0 0 10px}h3{font-size:15px;margin:18px 0 6px}
.drop{border:2px dashed var(--line);border-radius:10px;padding:16px;text-align:center;color:var(--sub);font-size:14px}
.drop.over{border-color:var(--accent);background:#f0fdfa}.drop input{max-width:100%}
button{background:var(--accent);color:#fff;border:0;border-radius:8px;padding:9px 14px;font-size:14px;cursor:pointer}
button.sub{background:#fff;color:var(--accent);border:1px solid var(--accent)}
textarea{width:100%;font-size:14px;font-family:inherit}select{font-size:14px;max-width:100%}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:14px;margin:8px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px 14px}
.mf{display:flex;flex-direction:column;font-size:13px}.mf span{color:var(--sub)}
.note{font-size:12px;color:var(--sub)}.wtxt{color:#b45309;font-size:12px}
.notice{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 12px;font-size:14px}
table.res{border-collapse:collapse;width:100%;font-size:14px;background:#fff}table.res th,table.res td{border:1px solid var(--line);padding:5px 8px;text-align:left}
.box{display:inline-block;width:14px;height:14px;border:1px solid #6b7280;border-radius:2px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media (max-width:760px){.two{grid-template-columns:1fr}}
@media print{.noprint{display:none!important}body{background:#fff}main{padding:0;max-width:none}.card{border:0;padding:0}}"""
BODY = """<main>
<h1>年賀状の返信チェック{tag}</h1>
<p class="lead">届いた年賀状の差出人と、年賀状を出した住所録を照らし合わせて、<b>返事を出していない人</b>の一覧を作ります。データはこのブラウザの中だけで処理し、どこにも送信しません。</p>
{banner}
<div class="card noprint">
<p style="margin:0 0 10px"><button id="sampleBtn" style="font-size:16px;padding:11px 18px">まず見本のデータで試す（ファイル不要）</button></p>
<div class="two">
<div>
<h2>1. 年賀状を出した住所録</h2>
<div class="drop" id="dropBook">Excel（.xlsx）・CSV のファイルをここに置くか、選んでください<br><input type="file" id="fileBook" accept=".csv,.txt,.xlsx,.xls"></div>
<details style="margin-top:8px"><summary class="note">表を貼り付ける</summary><textarea id="bookText" rows="4" placeholder="氏名,郵便番号,住所…（1行目は見出し）"></textarea><button class="sub" id="pasteBook">貼り付けた表を読み込む</button></details>
<p class="note" id="bookInfo">1行目は見出し（「氏名」または「姓」「名」）。はがき宛名印刷の住所録をそのまま使えます。</p>
<div id="cols" style="display:none">
<div class="grid">
<label class="mf"><span>氏名の列</span><select id="c-name"></select></label>
<label class="mf"><span>姓の列</span><select id="c-sei"></select></label>
<label class="mf"><span>名の列</span><select id="c-mei"></select></label>
<label class="mf"><span>連名の列（家族の名前）</span><select id="c-renmei"></select></label>
<label class="mf"><span>今年出した印の列（任意）</span><select id="c-sent"></select></label>
</div>
<label class="note" style="display:block;margin-top:8px"><input type="checkbox" id="onlySent" checked style="vertical-align:middle"> 印の列があれば、印のある人（○など。×・喪中・空欄は除く）だけを「出した人」とする</label>
</div>
</div>
<div>
<h2>2. 届いた年賀状の差出人</h2>
<textarea id="recv" rows="9" placeholder="1行に1枚ずつ、はがきに書かれた名前を入力&#10;例）山田太郎・花子&#10;例）高橋美咲 様"></textarea>
<div class="drop" id="dropRecv" style="margin-top:6px;padding:10px">名前の一覧のファイルからも読み込めます　<input type="file" id="fileRecv" accept=".csv,.txt,.xlsx,.xls"></div>
<p class="note">連名（「山田太郎・花子」）、敬称（様・さん・ご一同様）、空白、旧字（髙・﨑・邊・澤 など）は照合のときに自動でそろえます。名前の後ろに、はがきのお年玉くじの6桁の番号を書くと（例「山田太郎 123456」）、下の当選番号と照合します。</p>
<h2 style="margin-top:12px">3. お年玉くじの当選番号（任意）</h2>
<textarea id="lotto" rows="3" placeholder="1行に「等級 番号」。下の桁で照合します。&#10;例）1等 123456&#10;例）3等 12 34"></textarea>
<p class="note">当選番号は例年1月に日本郵便から発表されます。見本の番号は説明用で、実際の当選番号ではありません。</p>
</div>
</div>
<p class="row"><button id="runBtn" style="font-size:16px;padding:11px 22px">照合する</button></p>
</div>

<div id="result" style="display:none">
<div class="card">
<p class="notice" id="cut" style="display:none"></p>
<p id="sum" style="font-size:16px;margin:0 0 8px"></p>
<p class="row noprint"><button id="csvNeed">返信が必要・要確認の人を CSV で保存</button><button class="sub" id="csvNot">出したが届いていない人を CSV で保存</button><button class="sub" id="printBtn">一覧を印刷（チェック欄つき）</button></p>
<p class="note noprint">保存した CSV に住所を足せば、<a href="../atena-hagaki/" target="_blank">はがきの宛名印刷</a>でそのまま返信の宛名を印刷できます。1月8日以降は寒中見舞いとして出すのが一般的です。「一言」の列にひとことを書いておくと、<a href="../hagaki-bunmen/" target="_blank">はがきの文面印刷（寒中見舞い・挨拶状）</a>（別売り 500円・お試し版あり）で、人ごとに違うひとことを入れた文面も作れます。</p>
<div id="lottoRes" style="display:none;margin-bottom:14px"></div>
<h3>返信が必要（届いたが、住所録に無い人）</h3><div id="t-need"></div>
<h3>要確認（住所録に同じ名字の人がいる）</h3><div id="t-unsure"></div>
<h3>やり取り済み</h3><div id="t-both"></div>
<h3>出したが届いていない（参考：喪中・行き違いの場合もあります）</h3><div id="t-not"></div>
</div>
</div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>"""
def page(limit):
    demo = limit > 0
    tag = " お試し版" if demo else ""
    banner = (f'<p class="notice noprint"><b>お試し版</b>：すべての機能を使えます。照合は住所録と届いた年賀状の<b>先頭 {limit} 件ずつ</b>までです。全部を照合するには <a href="./">製品版（{PRICE}円・買い切り）</a> をご購入ください。</p>' if demo else "")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'' if demo else '<meta name="robots" content="noindex">'}
<title>年賀状の返信チェック{tag}</title>
<style>
{CSS}
</style>
</head>
<body>
{BODY.replace('{tag}', tag).replace('{banner}', banner)}
<script>window.HENSHIN_LIMIT={limit};</script>
<script src="vendor/xlsx.full.min.js"></script>
<script src="henshin.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "ventures/_shop/nenga-henshin/demo.html").write_text(page(20), encoding="utf-8")
(ROOT / "ventures/_shop_paid/nenga-henshin/tool.html").write_text(page(0), encoding="utf-8")
print("demo.html と tool.html を書き出しました")
