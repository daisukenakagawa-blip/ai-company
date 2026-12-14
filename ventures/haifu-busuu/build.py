#!/usr/bin/env python3
"""お試し版（ventures/_shop/haifu-busuu/demo.html）と製品版（ventures/_shop_paid/haifu-busuu/tool.html）を同じ元から書き出す。
直したら `python3 ventures/haifu-busuu/build.py && python3 ventures/_shop_paid/embed.py`。"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
PRICE, LIMIT = 300, 20
CSS = """:root{--bg:#f7f7f5;--card:#fff;--ink:#1f2937;--sub:#6b7280;--line:#e5e7eb;--accent:#0f766e}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:var(--bg);color:var(--ink);line-height:1.6}
main{max-width:980px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:22px;margin:0 0 4px}.lead{color:var(--sub);margin:0 0 16px;font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:16px}
h2{font-size:16px;margin:0 0 10px}h3{font-size:16px;margin:0 0 6px}
button{background:var(--accent);color:#fff;border:0;border-radius:8px;padding:9px 14px;font-size:14px;cursor:pointer}
button.sub{background:#fff;color:var(--accent);border:1px solid var(--accent)}
textarea,input,select{font-size:15px;font-family:inherit;max-width:100%}textarea{width:100%}
.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;font-size:14px;margin:8px 0}
.mf{display:flex;flex-direction:column;font-size:13px}.mf span{color:var(--sub)}
.note{font-size:12px;color:var(--sub)}
.notice{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 12px;font-size:14px}ul.notice{padding-left:28px}
.scroll{overflow-x:auto}
table.res{border-collapse:collapse;width:100%;font-size:14px;background:#fff}table.res th,table.res td{border:1px solid #9ca3af;padding:5px 8px;text-align:left}
table.res .num{text-align:right;white-space:nowrap}table.res tr.tot td{font-weight:700;background:#f3f4f6}
table.res .chkc{width:5em}table.res .dc{width:5.5em;text-align:center}
.kp{margin-bottom:22px}.kn{font-size:14px;margin:0 0 6px}.blank{display:inline-block;min-width:12em;border-bottom:1px solid #6b7280}
table.kt td{height:2.1em}
@media print{
 .noprint{display:none!important}body{background:#fff}main{padding:0;max-width:none}.card{border:0;padding:0;margin:0}
 body.p-table #kairanWrap{display:none}body.p-kairan #tableWrap{display:none}
 .kp{break-after:page;page-break-after:always}.kp:last-child{break-after:auto;page-break-after:auto}
 .scroll{overflow:visible}
 @page{size:A4 portrait;margin:14mm}
}"""
BODY = """<main>
<div class="noprint">
<h1>町内会の班別 配布部数表と回覧の順{tag}</h1>
<p class="lead">町内会・自治会・マンション管理組合の<b>世帯の名簿</b>から、班（組）ごとの<b>配布部数表</b>（広報誌・ごみカレンダー・回覧板など）と、班ごとの<b>回覧の順と確認表</b>を作ります。入力はこのブラウザの中だけで処理し、送信しません。</p>
{banner}
<div class="card">
<p style="margin:0 0 10px"><button id="sampleBtn" style="font-size:16px;padding:11px 18px">まず見本で試す</button></p>
<h2>1. 世帯の名簿</h2>
<div class="row"><label class="mf"><span>CSV・テキストのファイル</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label>
<label class="mf"><span>町内会の名前（表題）</span><input id="org" placeholder="例：本町自治会" style="width:12em"></label></div>
<textarea id="book" rows="8" placeholder="1行目に見出し：班（または 組）・世帯名（または 氏名・世帯主）。住所・役・配布 の列は任意。&#10;例）班,世帯名,住所,役,配布&#10;例）1班,佐藤,本町2-3,班長,&#10;例）1班,田中,本町2-10,,不要　← 配布しない世帯（×・不要・空き家 など）&#10;Excel の名簿から、見出しごと範囲をコピーして貼り付けられます。"></textarea>
<h2 style="margin-top:14px">2. 配布物</h2>
<textarea id="items" rows="4" placeholder="1行に「名前 単位 数」。単位は 世帯 か 班。&#10;例）広報誌 世帯 1&#10;例）回覧板 班 1"></textarea>
<div class="row">
<label class="mf"><span>班ごとの予備（世帯ごとの配布物に足す部数）</span><input id="spare" type="number" min="0" value="0" style="width:5em"></label>
<label class="mf"><span>回覧の順</span><select id="order"><option value="list">名簿の順</option><option value="addr">住所（番地）の順</option></select></label>
<label style="font-size:14px"><input type="checkbox" id="leaderFirst" checked> 班長から回し始める（「役」の列に 班長）</label>
<label class="mf"><span>回覧表の名前</span><input id="kairanTitle" value="回覧板" style="width:8em"></label>
</div>
<p class="note">配布物・設定・町内会の名前はこのブラウザに保存されます（名簿は保存しません）。</p>
<p><button id="runBtn" style="font-size:16px;padding:11px 22px">部数表と回覧表を作る</button></p>
</div>
</div>
<div id="result" style="display:none">
<ul class="notice noprint" id="warn" style="display:none"></ul>
<p class="row noprint"><button id="printTBtn">部数表を印刷</button><button id="printKBtn">回覧表を印刷（1班1枚）</button><button class="sub" id="csvBtn">部数表を CSV で保存</button></p>
<div class="card" id="tableWrap"><h3 id="tTitle"></h3><div class="scroll" id="tBody"></div></div>
<div class="card" id="kairanWrap"><div id="kairan"></div></div>
</div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>"""
def page(limit):
    demo = limit > 0
    tag = " お試し版" if demo else ""
    banner = (f'<p class="notice"><b>お試し版</b>：すべての機能を使えます。名簿は<b>先頭 {limit} 世帯</b>まで使えます。全世帯で作るには <a href="./">製品版（{PRICE}円・買い切り）</a> をご購入ください。</p>' if demo else "")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'' if demo else '<meta name="robots" content="noindex">'}
<title>町内会の班別 配布部数表と回覧の順{tag}</title>
<style>
{CSS}
</style>
</head>
<body>
{BODY.replace('{tag}', tag).replace('{banner}', banner)}
<script>window.HAIFU_LIMIT={limit};</script>
<script src="haifu.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "ventures/_shop/haifu-busuu/demo.html").write_text(page(LIMIT), encoding="utf-8")
(ROOT / "ventures/_shop_paid/haifu-busuu").mkdir(parents=True, exist_ok=True)
(ROOT / "ventures/_shop_paid/haifu-busuu/tool.html").write_text(page(0), encoding="utf-8")
print("demo.html と tool.html を書き出しました")
