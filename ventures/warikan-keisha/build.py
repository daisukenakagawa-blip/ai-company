#!/usr/bin/env python3
"""お試し版（ventures/_shop/warikan-keisha/demo.html）と製品版（ventures/_shop_paid/warikan-keisha/tool.html）を同じ元から書き出す。
直したら `python3 ventures/warikan-keisha/build.py && python3 ventures/_shop_paid/embed.py`。"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
PRICE, LIMIT = 300, 8
CSS = """:root{--bg:#f7f7f5;--card:#fff;--ink:#1f2937;--sub:#6b7280;--line:#e5e7eb;--accent:#0f766e}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:var(--bg);color:var(--ink);line-height:1.6}
main{max-width:980px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:22px;margin:0 0 4px}.lead{color:var(--sub);margin:0 0 16px;font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:16px}
h2{font-size:16px;margin:0 0 10px}h3{font-size:15px;margin:18px 0 6px}
button{background:var(--accent);color:#fff;border:0;border-radius:8px;padding:9px 14px;font-size:14px;cursor:pointer}
button.sub{background:#fff;color:var(--accent);border:1px solid var(--accent)}button.small{padding:3px 10px;font-size:12px}
textarea,input,select{font-size:15px;font-family:inherit;max-width:100%}textarea{width:100%}
.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;font-size:14px;margin:8px 0}
.mf{display:flex;flex-direction:column;font-size:13px}.mf span{color:var(--sub)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media (max-width:760px){.two{grid-template-columns:1fr}}
.note{font-size:12px;color:var(--sub)}.wtxt{color:#b45309}
.notice{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 12px;font-size:14px}ul.notice{padding-left:28px}
table.res{border-collapse:collapse;width:100%;font-size:14px;background:#fff}table.res th,table.res td{border:1px solid var(--line);padding:6px 8px;text-align:left}
table.res .num{text-align:right;white-space:nowrap}
.print-only{display:none}
@media print{.noprint{display:none!important}.print-only{display:block}body{background:#fff}main{padding:0;max-width:none}.card{border:0;padding:0}}"""
BODY = """<main>
<h1 class="noprint">傾斜つき割り勘と集金表{tag}</h1>
<p class="lead noprint">新年会・忘年会・歓送迎会の会費を、<b>上司は多め・お酒を飲まない人は少なめ</b>のように区分ごとの倍率で割り振り、100円単位などに丸めて、<b>名前入りの集金表</b>を作ります。入力はこのブラウザの中だけで処理し、送信しません。</p>
{banner}
<div class="card noprint">
<p style="margin:0 0 10px"><button id="sampleBtn" style="font-size:16px;padding:11px 18px">まず見本で試す</button></p>
<div class="row">
<label class="mf"><span>会の名前</span><input id="title" placeholder="例：新年会" style="width:12em"></label>
<label class="mf"><span>合計金額（円）</span><input id="total" inputmode="numeric" placeholder="例：52000" style="width:9em"></label>
<label class="mf"><span>端数の単位</span><select id="unit"><option value="1">1円</option><option value="10">10円</option><option value="100" selected>100円</option><option value="500">500円</option><option value="1000">1,000円</option></select></label>
<label class="mf"><span>丸め方</span><select id="mode"><option value="up">切り上げ（足りなくならない）</option><option value="nearest">四捨五入</option><option value="down">切り捨て</option></select></label>
</div>
<div class="two">
<div>
<h2>参加者 <span class="note" id="count"></span></h2>
<textarea id="people" rows="10" placeholder="1行に1人。「名前,区分」または名前だけ（区分は一番上の区分）&#10;例）山田,上司・先輩&#10;例）鈴木"></textarea>
<div class="row"><label class="mf"><span>名簿のファイル（CSV・テキスト）から</span><input type="file" id="pfile" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<p class="note">Excel の名簿から「名前」「区分」の2列をコピーして貼り付けるか、CSV を読み込めます（1行目が「名前」「氏名」の見出しなら飛ばします）。</p>
</div>
<div>
<h2>区分と倍率</h2>
<textarea id="groups" rows="6"></textarea>
<p class="note">1行に「区分：倍率」（一般を1として何倍か）か「区分：固定 金額」（例：幹事：固定 0、学生：固定 2000）。固定の人の分を先に引き、残りを倍率で割ります。区分はこのブラウザに保存されます。<button class="sub small" id="resetGroups">最初の例に戻す</button></p>
</div>
</div>
<div class="row">
<label class="mf"><span>端数（余り・不足）を調整する人</span><select id="adjust"></select></label>
<button id="runBtn" style="font-size:16px;padding:11px 22px">計算する</button>
</div>
</div>

<div id="result" style="display:none">
<div class="card">
<p class="notice noprint" id="cut" style="display:none"></p>
<ul class="notice noprint" id="warn" style="display:none"></ul>
<h2 id="ptitle" class="print-only" style="font-size:20px"></h2>
<p id="sum" style="font-size:16px;margin:0 0 8px"></p>
<h3>区分ごとの金額</h3><div id="groupTable"></div>
<p class="row noprint"><button id="printBtn">集金表を印刷</button><button class="sub" id="csvBtn">集金表を CSV で保存</button></p>
<h3>集金表</h3><div id="list"></div>
<div class="noprint"><h3>案内文（メール・チャットに貼り付け）</h3><textarea id="msg" rows="6"></textarea><p><button class="sub" id="copyBtn">案内文をコピー</button></p></div>
</div>
</div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>"""
def page(limit):
    demo = limit > 0
    tag = " お試し版" if demo else ""
    banner = (f'<p class="notice noprint"><b>お試し版</b>：すべての機能を使えます。計算は<b>先頭 {limit} 人</b>までです。全員で計算するには <a href="./">製品版（{PRICE}円・買い切り）</a> をご購入ください。</p>' if demo else "")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'' if demo else '<meta name="robots" content="noindex">'}
<title>傾斜つき割り勘と集金表{tag}</title>
<style>
{CSS}
</style>
</head>
<body>
{BODY.replace('{tag}', tag).replace('{banner}', banner)}
<script>window.WARIKAN_LIMIT={limit};</script>
<script src="warikan.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "ventures/_shop/warikan-keisha/demo.html").write_text(page(LIMIT), encoding="utf-8")
(ROOT / "ventures/_shop_paid/warikan-keisha/tool.html").write_text(page(0), encoding="utf-8")
print("demo.html と tool.html を書き出しました")
