#!/usr/bin/env python3
"""お試し版（ventures/_shop/kaikei-houkoku/demo.html）と製品版（ventures/_shop_paid/kaikei-houkoku/tool.html）を同じ元から書き出す。
直したら `python3 ventures/kaikei-houkoku/build.py && python3 ventures/_shop_paid/embed.py`。"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
PRICE, LIMIT = 500, 10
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
@media print{.noprint{display:none!important}.print-only{display:block}body{background:#fff}main{padding:0;max-width:none}.card{border:0;padding:0}}
table.rep{border-collapse:collapse;width:100%;font-size:14px;background:#fff;margin-bottom:8px}table.rep th,table.rep td{border:1px solid #9ca3af;padding:5px 8px;text-align:left}
table.rep .num{text-align:right;white-space:nowrap}table.rep tr.tot td{font-weight:700;background:#f3f4f6}table.rep th.k{width:45%}
#report h2.rt{font-size:20px;text-align:center;margin:0}#report .pd{text-align:center;margin:2px 0 14px;font-size:14px}#report h3{font-size:15px;margin:14px 0 4px}
#report .sign{margin:6px 0 0 2em}h4{font-size:14px;margin:10px 0 4px}#rDetail table.rep{table-layout:fixed}#rDetail th:nth-child(1){width:15%}#rDetail th:nth-child(2){width:45%}.chk{font-size:14px}
@media print{#report{font-size:12pt}table.rep{font-size:11pt}#detailWrap{break-before:page}}"""
BODY = """<main>
<h1 class="noprint">会計報告書（収支決算書）の作成{tag}</h1>
<p class="lead noprint">PTA・町内会・子ども会・サークル・同窓会などの<b>1年分の収支の明細（出納帳）</b>から、総会に出す<b>収支決算書</b>（収入の部・支出の部・予算との差異・次年度繰越金・監査の署名欄）と科目ごとの内訳を作ります。入力はこのブラウザの中だけで処理し、送信しません。</p>
{banner}
<div class="card noprint">
<p style="margin:0 0 10px"><button id="sampleBtn" style="font-size:16px;padding:11px 18px">まず見本で試す</button></p>
<h2>1. 団体と期間</h2>
<div class="row">
<label class="mf"><span>団体名</span><input id="org" placeholder="例：○○町内会" style="width:12em"></label>
<label class="mf"><span>年度</span><input id="year" placeholder="例：令和7年度" style="width:8em"></label>
<label class="mf"><span>期間</span><input id="period" placeholder="例：令和7年4月1日〜令和8年3月31日" style="width:20em"></label>
</div>
<h2>2. 収支の明細（出納帳）</h2>
<div class="row"><label class="mf"><span>CSV・テキストのファイル</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label>
<label class="mf"><span>前年度繰越金（空欄なら明細の「前年度繰越金」の行）</span><input id="carry" inputmode="numeric" placeholder="例：52340" style="width:10em"></label></div>
<textarea id="book" rows="9" placeholder="1行に1件。先頭行の見出し（日付・科目・摘要・収入・支出）で列を決めます。&#10;「収支」「金額」の2列（収支に 収入／支出）の形も読めます。&#10;例）4/20,会費,4月分,90000,&#10;例）5/10,事務費,コピー用紙,,2380&#10;Excel の出納帳から、見出しごと範囲をコピーして貼り付けられます。"></textarea>
<h2>3. 予算（任意）</h2>
<textarea id="budget" rows="6" placeholder="1行に「収入 科目 金額」「支出 科目 金額」。書くと予算額と差異の列が付きます。&#10;例）収入 会費 90000&#10;例）支出 事務費 10000"></textarea>
<div class="row">
<label class="mf"><span>会計の名前（署名欄）</span><input id="treasurer" placeholder="空欄なら手書き用の空白" style="width:12em"></label>
<label class="mf"><span>監査の名前（読点で区切る）</span><input id="auditors" placeholder="例：山田、佐藤" style="width:14em"></label>
<label class="chk"><input type="checkbox" id="withDetail" checked> 科目ごとの内訳も印刷する</label>
</div>
<p class="note">団体名・年度・期間・予算・名前はこのブラウザに保存されます（明細は保存しません）。</p>
<p><button id="runBtn" style="font-size:16px;padding:11px 22px">決算書を作る</button></p>
</div>

<div id="result" style="display:none">
<ul class="notice noprint" id="warn" style="display:none"></ul>
<p class="row noprint"><button id="printBtn">印刷する（A4 縦）</button><button class="sub" id="csvBtn">決算書を CSV で保存</button></p>
<div class="card" id="report">
<h2 class="rt" id="rTitle"></h2><p class="pd" id="rPeriod"></p>
<h3>収入の部</h3><div id="rInc"></div>
<h3>支出の部</h3><div id="rExp"></div>
<p id="rNext" style="font-size:15px;margin:10px 0"></p>
<div id="rSign" style="margin-top:20px;font-size:14px"></div>
<p class="note">金額の単位：円。△はマイナス（予算より少ない）。</p>
</div>
<div class="card" id="detailWrap"><h3 style="margin-top:0">科目ごとの内訳</h3><div id="rDetail"></div></div>
</div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>"""
def page(limit):
    demo = limit > 0
    tag = " お試し版" if demo else ""
    banner = (f'<p class="notice noprint"><b>お試し版</b>：すべての機能を使えます。明細は<b>先頭 {limit} 件</b>まで使えます。全件で作るには <a href="./">製品版（{PRICE}円・買い切り）</a> をご購入ください。</p>' if demo else "")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'' if demo else '<meta name="robots" content="noindex">'}
<title>会計報告書（収支決算書）の作成{tag}</title>
<style>
{CSS}
</style>
</head>
<body>
{BODY.replace('{tag}', tag).replace('{banner}', banner)}
<script>window.KAIKEI_LIMIT={limit};</script>
<script src="kaikei.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "ventures/_shop/kaikei-houkoku/demo.html").write_text(page(LIMIT), encoding="utf-8")
(ROOT / "ventures/_shop_paid/kaikei-houkoku/tool.html").write_text(page(0), encoding="utf-8")
print("demo.html と tool.html を書き出しました")
