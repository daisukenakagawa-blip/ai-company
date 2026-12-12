#!/usr/bin/env python3
"""お試し版（ventures/_shop/nenkan-gyouji/demo.html）と製品版（ventures/_shop_paid/nenkan-gyouji/tool.html）を同じ元から書き出す。
直したら `python3 ventures/nenkan-gyouji/build.py && python3 ventures/_shop_paid/embed.py`。"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
PRICE, LIMIT = 300, 10
CSS = """:root{--bg:#f7f7f5;--card:#fff;--ink:#1f2937;--sub:#6b7280;--line:#e5e7eb;--accent:#0f766e}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:var(--bg);color:var(--ink);line-height:1.6}
main{max-width:1200px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:22px;margin:0 0 4px}.lead{color:var(--sub);margin:0 0 16px;font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:16px}
h2{font-size:16px;margin:0 0 10px}
button{background:var(--accent);color:#fff;border:0;border-radius:8px;padding:9px 14px;font-size:14px;cursor:pointer}
button.sub{background:#fff;color:var(--accent);border:1px solid var(--accent)}
textarea,input,select{font-size:15px;font-family:inherit;max-width:100%}textarea{width:100%}
.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;font-size:14px;margin:8px 0}
.mf{display:flex;flex-direction:column;font-size:13px}.mf span{color:var(--sub)}
.note{font-size:12px;color:var(--sub)}
.notice{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 12px;font-size:14px}ul.notice{padding-left:28px}
.scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
.ptitle{text-align:center;font-size:18px;margin:0 0 6px}.pfoot{font-size:11px;margin:4px 0 0}
table.cal{border-collapse:collapse;width:100%;min-width:900px;table-layout:fixed;background:#fff;font-size:10.5px;line-height:1.25}
table.cal th,table.cal td{border:1px solid #9ca3af;padding:1px 3px;vertical-align:top;overflow:hidden}
table.cal thead th{background:#f3f4f6;font-size:12px;text-align:center}table.cal .dcol{width:26px;text-align:center;background:#f3f4f6}
table.cal td{height:19px}table.cal td.nx{background:repeating-linear-gradient(45deg,#f3f4f6,#f3f4f6 3px,#fff 3px,#fff 6px)}
table.cal td.sun{background:#fef2f2}table.cal td.sat{background:#eff6ff}
.wd{display:inline-block;width:1.2em;color:#6b7280}td.sun .wd{color:#dc2626}td.sat .wd{color:#2563eb}
.hol{color:#dc2626;font-size:9px;margin-right:2px}.ev{font-weight:600}.ev+.ev:before{content:" / ";font-weight:400}.ev.cont{color:#9ca3af;font-weight:400}
.yr{font-size:9px;color:#6b7280;margin-left:2px}
table.cal tfoot td,table.cal tfoot th{text-align:center;background:#f9fafb}
@media print{.noprint{display:none!important}body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}main{padding:0;max-width:none}.card{border:0;padding:0;margin:0}
.scroll{overflow:visible}table.cal{min-width:0}.sheet.a4 table.cal{font-size:7.5px}.sheet.a4 table.cal td{height:13.5px}.sheet.a4 table.cal thead th{font-size:9px}
.sheet.a3 table.cal{font-size:10px}.sheet.a3 table.cal td{height:20px}}"""
BODY = """<main>
<h1 class="noprint">年間行事予定表{tag}</h1>
<p class="lead noprint">学校・PTA・町内会・部活・教室の行事の一覧から、<b>縦に1〜31日、横に12か月</b>の年間行事予定表を作って、A4・A3 の横1枚に印刷します。曜日・祝日（振替休日を含む）は自動で入ります。入力はこのブラウザの中だけで処理し、送信しません。</p>
{banner}
<div class="card noprint">
<p style="margin:0 0 10px"><button id="sampleBtn" style="font-size:16px;padding:11px 18px">まず見本で試す</button></p>
<div class="row">
<label class="mf"><span>年</span><input type="number" id="year" min="2010" max="2098" style="width:6.5em"></label>
<label class="mf"><span>始まりの月</span><select id="start"><option value="4" selected>4月（年度）</option><option value="1">1月</option><option value="9">9月</option><option value="10">10月</option></select></label>
<label class="mf"><span>題名（空欄なら「2027年度 年間行事予定表」）</span><input id="title" style="width:18em"></label>
<label class="mf"><span>用紙</span><select id="size"><option value="a4">A4 横</option><option value="a3">A3 横</option></select></label>
</div>
<h2>行事の一覧</h2>
<textarea id="events" rows="10" placeholder="1行に1件。「日付 行事」。期間は「7/21〜8/31 夏休み」&#10;例）4/6 始業式&#10;例）2027/5/22 運動会"></textarea>
<p class="note">日付は「4/6」「4月6日」「2027/4/6」のどれでも。月日だけのときは、始まりの月より前の月を翌年として扱います（4月始まりなら1〜3月は翌年）。CSV（日付,行事 または 開始日,終了日,行事）からも読み込めます：<input type="file" id="fileIn" accept=".csv,.txt"></p>
<div class="row">
<label><input type="checkbox" id="showHol" checked> 祝日の名前を入れる</label>
<label><input type="checkbox" id="everyDay"> 期間の行事を毎日の欄に書く（オフなら初日に書き、続きは「｜」）</label>
</div>
<p class="row"><button id="runBtn" style="font-size:16px;padding:11px 22px">予定表を作る</button><button class="sub" id="printBtn">印刷</button><button class="sub" id="csvBtn">1年分を CSV で保存</button></p>
</div>
<p class="notice noprint" id="cut" style="display:none"></p>
<ul class="notice noprint" id="warn" style="display:none"></ul>
<div id="result" class="card" style="display:none"><div id="sheet" class="sheet a4"></div>
<p class="noprint row"><label class="mf" style="flex:1"><span>下の余白に入れる文（任意。連絡先など）</span><input id="footer" style="width:100%"></label></p>
<p class="note noprint">印刷するときは、ブラウザの印刷の設定で「背景のグラフィック」をオンにすると、土日・祝日の色も印刷されます。</p></div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>"""
def page(limit):
    demo = limit > 0
    tag = " お試し版" if demo else ""
    banner = (f'<p class="notice noprint"><b>お試し版</b>：すべての機能を使えます。入れられる行事は<b>先頭 {limit} 件</b>までです。全部を入れるには <a href="./">製品版（{PRICE}円・買い切り）</a> をご購入ください。</p>' if demo else "")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'' if demo else '<meta name="robots" content="noindex">'}
<title>年間行事予定表{tag}</title>
<style>
{CSS}
</style>
<style id="pg">@page{{size:A4 landscape;margin:7mm}}</style>
</head>
<body>
{BODY.replace('{tag}', tag).replace('{banner}', banner)}
<script>window.GYOUJI_LIMIT={limit};</script>
<script src="eigyo.js"></script>
<script src="gyouji.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "ventures/_shop/nenkan-gyouji/demo.html").write_text(page(LIMIT), encoding="utf-8")
(ROOT / "ventures/_shop_paid/nenkan-gyouji/tool.html").write_text(page(0), encoding="utf-8")
print("demo.html と tool.html を書き出しました")
