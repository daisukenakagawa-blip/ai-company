#!/usr/bin/env python3
"""お試し版（ventures/_shop/meisai-shukei/demo.html）と製品版（ventures/_shop_paid/meisai-shukei/tool.html）を同じ元から書き出す。
直したら `python3 ventures/meisai-shukei/build.py && python3 ventures/_shop_paid/embed.py`。"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
PRICE, LIMIT = 500, 30
CSS = """:root{--bg:#f7f7f5;--card:#fff;--ink:#1f2937;--sub:#6b7280;--line:#e5e7eb;--accent:#0f766e}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:var(--bg);color:var(--ink);line-height:1.6}
main{max-width:1080px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:22px;margin:0 0 4px}.lead{color:var(--sub);margin:0 0 16px;font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:16px}
h2{font-size:16px;margin:0 0 10px}h3{font-size:15px;margin:18px 0 6px}
.drop{border:2px dashed var(--line);border-radius:10px;padding:16px;text-align:center;color:var(--sub);font-size:14px}
.drop.over{border-color:var(--accent);background:#f0fdfa}.drop input{max-width:100%}
button{background:var(--accent);color:#fff;border:0;border-radius:8px;padding:9px 14px;font-size:14px;cursor:pointer}
button.sub{background:#fff;color:var(--accent);border:1px solid var(--accent)}button.small{padding:3px 10px;font-size:12px}
textarea,input[type=text],input[type=month],input[type=number],input.kw{font-size:14px;font-family:inherit;max-width:100%}
textarea{width:100%}select{font-size:14px;max-width:100%}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:14px;margin:8px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px 14px;margin-top:6px}
.mf{display:flex;flex-direction:column;font-size:13px}.mf span{color:var(--sub)}
.file{border:1px solid var(--line);border-radius:8px;padding:10px;margin:8px 0;background:#fcfcfb}
.note{font-size:12px;color:var(--sub)}.wtxt{color:#b45309}
.notice{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 12px;font-size:14px}
ul.notice{padding-left:28px}
.scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
table.res{border-collapse:collapse;width:100%;font-size:13px;background:#fff}table.res th,table.res td{border:1px solid var(--line);padding:5px 8px;text-align:left;white-space:nowrap}
table.res .num{text-align:right}input.kw{width:14em}
@media print{.noprint{display:none!important}body{background:#fff}main{padding:0;max-width:none}.card{border:0;padding:0}table.res{font-size:10px}}"""
BODY = """<main>
<h1>カード・銀行明細の費目別集計{tag}</h1>
<p class="lead">クレジットカードや銀行の明細（CSV・Excel）を読み込んで、<b>費目ごと・月ごとの支出の表</b>を作ります。何枚ものカード・口座の明細をまとめて集計できます。明細はこのブラウザの中だけで処理し、どこにも送信・保存しません。</p>
{banner}
<div class="card noprint">
<p style="margin:0 0 10px"><button id="sampleBtn" style="font-size:16px;padding:11px 18px">まず見本の明細で試す（ファイル不要）</button></p>
<h2>1. 明細のファイルを読み込む（何枚でも）</h2>
<div class="drop" id="drop">カード会社・銀行のサイトから保存した明細（CSV・Excel）をここに置くか、選んでください<br><input type="file" id="file" multiple accept=".csv,.txt,.xlsx,.xls"></div>
<details style="margin-top:8px"><summary class="note">表を貼り付ける</summary><textarea id="pasteText" rows="4" placeholder="日付,店名,金額（1行目は見出しでも、なしでも可）"></textarea><button class="sub" id="pasteBtn">貼り付けた表を読み込む</button></details>
<div id="files"></div>
<p class="note">見出しの行（「利用日」「金額」など）と、日付・店名・金額の列は自動で選びます。違っていたら選び直してください。文字コード（UTF-8・Shift_JIS）は自動で判定します。</p>
<div class="row">
<label class="mf"><span>年が書かれていない日付の年（空欄＝今日から見て直近の日付）</span><input type="number" id="year" min="2000" max="2100" style="width:7em" placeholder="自動"></label>
<label class="mf"><span>集計する期間（月、空欄＝すべて）</span><span><input type="month" id="from"> 〜 <input type="month" id="to"></span></label>
<label class="mf"><span>入金の行（銀行の給与など）</span><select id="incomeMode"><option value="skip">集計に入れない</option><option value="subtract">支出から差し引く</option></select></label>
<label class="mf"><span>&nbsp;</span><span><input type="checkbox" id="dropDup" style="vertical-align:middle"> 別ファイルの同じ明細は1件にする</span></label>
</div>
<h2 style="margin-top:16px">2. 費目の決まり</h2>
<textarea id="rules" rows="8"></textarea>
<p class="note">1行に「費目：言葉、言葉…」。店名・摘要にその言葉を含む明細を、その費目にします（上の行が優先）。集計の後、未分類の店から費目を選ぶと、ここに自動で書き足されます。決まりはこのブラウザに保存され、次回もそのまま使えます（明細は保存しません）。<button class="sub small" id="resetRules">最初の決まりに戻す</button></p>
<p class="row"><button id="runBtn" style="font-size:16px;padding:11px 22px">集計する</button></p>
</div>

<div id="result" style="display:none">
<div class="card">
<p class="notice" id="cut" style="display:none"></p>
<ul class="notice" id="warn" style="display:none"></ul>
<p id="sum" style="font-size:16px;margin:0 0 8px"></p>
<p class="row noprint"><button id="csvGrid">集計表を CSV で保存</button><button class="sub" id="csvDetail">明細を CSV で保存（費目つき）</button><button class="sub" id="printBtn">集計表を印刷</button></p>
<h3>費目別・月別の支出</h3><div id="grid"></div>
<div class="noprint"><h3>未分類の店（費目を選ぶと、決まりに足して集計し直します）</h3><div id="uncat"></div>
<h3>明細</h3><div id="detail"></div></div>
<p class="note">金額は明細のとおり（返品・取消のマイナスは差し引き）。分割払い・リボ払いの手数料、ポイント払いなどは、明細に載っている金額のまま集計します。</p>
</div>
</div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>"""
def page(limit):
    demo = limit > 0
    tag = " お試し版" if demo else ""
    banner = (f'<p class="notice noprint"><b>お試し版</b>：すべての機能を使えます。集計は日付の古い順に<b>先頭 {limit} 件の明細</b>までです。全部を集計するには <a href="./">製品版（{PRICE}円・買い切り）</a> をご購入ください。</p>' if demo else "")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'' if demo else '<meta name="robots" content="noindex">'}
<title>カード・銀行明細の費目別集計{tag}</title>
<style>
{CSS}
</style>
</head>
<body>
{BODY.replace('{tag}', tag).replace('{banner}', banner)}
<script>window.MEISAI_LIMIT={limit};</script>
<script src="vendor/xlsx.full.min.js"></script>
<script src="meisai.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "ventures/_shop/meisai-shukei/demo.html").write_text(page(LIMIT), encoding="utf-8")
(ROOT / "ventures/_shop_paid/meisai-shukei/tool.html").write_text(page(0), encoding="utf-8")
print("demo.html と tool.html を書き出しました")
