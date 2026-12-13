#!/usr/bin/env python3
"""お試し版（ventures/_shop/koden-chou/demo.html）と製品版（ventures/_shop_paid/koden-chou/tool.html）を同じ元から書き出す。
直したら `python3 ventures/koden-chou/build.py && python3 ventures/_shop_paid/embed.py`。"""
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
tr.need td{background:#f0fdfa}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}@media (max-width:760px){.three{grid-template-columns:1fr}}
.scroll{overflow-x:auto}#list th,#list td{white-space:nowrap}"""
BODY = """<main>
<h1 class="noprint">香典帳の集計と香典返しの一覧{tag}</h1>
<p class="lead noprint">葬儀・法要でいただいた香典の記録（香典帳）から、<b>合計・関係別・金額別の集計</b>と、<b>半返しの目安に合わせた香典返しの一覧</b>（誰に・いくらの品を・何個）を作ります。入力はこのブラウザの中だけで処理し、送信しません。</p>
{banner}
<div class="card noprint">
<p style="margin:0 0 10px"><button id="sampleBtn" style="font-size:16px;padding:11px 18px">まず見本で試す</button></p>
<h2>1. 香典帳</h2>
<div class="row"><label class="mf"><span>表題（印刷用）</span><input id="title" placeholder="例：故 山田太郎 葬儀" style="width:16em"></label>
<label class="mf"><span>CSV・テキストのファイル</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<textarea id="book" rows="9" placeholder="1行に1件。先頭行に見出し（名前・金額・関係・郵便番号・住所・備考）を付けると、その列で読みます。&#10;見出しが無いときは「名前, 金額, 関係, 住所」の順。&#10;例）山田 太郎,5000,会社,東京都千代田区…&#10;Excel の香典帳から、見出しごと範囲をコピーして貼り付けられます。"></textarea>
<p class="note">金額は「5000」「5,000円」「1万円」「1万5千円」と書けます。金額が無い行（供花・供物・連名など）は「金額なし」として一覧に残します。</p>
<h2>2. 香典返しの決まり</h2>
<div class="row">
<label class="mf"><span>返しの目安</span><select id="ratio"><option value="0.5" selected>半返し（2分の1）</option><option value="0.3333333333">3分の1返し</option><option value="0.25">4分の1</option></select></label>
<label class="mf"><span>当日返しの品の額（無ければ空欄）</span><input id="sameDay" inputmode="numeric" placeholder="例：2500" style="width:9em"></label>
<label class="mf"><span>この額以下の香典は当日返しで済ませる</span><input id="sameDayMax" inputmode="numeric" placeholder="例：10000" style="width:9em"></label>
<label class="mf"><span>品物の選び方</span><select id="mode"><option value="under" selected>目安以下で一番近い価格帯</option><option value="near">目安に一番近い価格帯</option></select></label>
</div>
<label class="mf" style="margin-top:6px"><span>品物の価格帯（カタログの価格。空白か読点で区切る）</span><input id="tiers" style="width:100%"></label>
<p class="note">当日返しがある場合、後返しの目安は「香典 × 返しの割合 − 当日返しの額」です。差額が一番安い価格帯の半分に満たない人は、当日返しで済みとします。目安が一番安い価格帯より低いときは、一番安い価格帯にします。決まりはこのブラウザに保存されます。<button class="sub small" id="resetBtn">最初の設定に戻す</button></p>
<p><button id="runBtn" style="font-size:16px;padding:11px 22px">集計する</button></p>
</div>

<div id="result" style="display:none">
<div class="card">
<ul class="notice noprint" id="warn" style="display:none"></ul>
<h2 id="ptitle" class="print-only" style="font-size:20px"></h2>
<p id="sum" style="font-size:16px;margin:0 0 8px"></p>
<div class="three"><div><h3>関係別</h3><div id="rels"></div></div><div><h3>金額別</h3><div id="amts"></div></div><div><h3>香典返しの品の数</h3><div id="tierBox"></div></div></div>
<p class="row noprint"><button id="printBtn">一覧を印刷</button><button class="sub" id="csvAll">全件を CSV で保存</button><button class="sub" id="csvNeed">後返しの送り先だけ CSV で保存</button></p>
<p class="note noprint">「後返しの送り先」の CSV は、<a href="../atena-hagaki/">はがきの宛名印刷</a>・<a href="../fuutou-atena/">封筒の宛名印刷</a>・<a href="../atena-label/">宛名ラベルの面付け印刷</a> でそのまま読み込めます（お礼状・送り状の宛名に）。</p>
<h3>一覧（色付きの行が後返し）</h3><div id="list" class="scroll"></div>
</div>
</div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>"""
def page(limit):
    demo = limit > 0
    tag = " お試し版" if demo else ""
    banner = (f'<p class="notice noprint"><b>お試し版</b>：すべての機能を使えます。集計は<b>先頭 {limit} 件</b>までです。全件を集計するには <a href="./">製品版（{PRICE}円・買い切り）</a> をご購入ください。</p>' if demo else "")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'' if demo else '<meta name="robots" content="noindex">'}
<title>香典帳の集計と香典返しの一覧{tag}</title>
<style>
{CSS}
</style>
</head>
<body>
{BODY.replace('{tag}', tag).replace('{banner}', banner)}
<script>window.KODEN_LIMIT={limit};</script>
<script src="koden.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "ventures/_shop/koden-chou/demo.html").write_text(page(LIMIT), encoding="utf-8")
(ROOT / "ventures/_shop_paid/koden-chou/tool.html").write_text(page(0), encoding="utf-8")
print("demo.html と tool.html を書き出しました")
