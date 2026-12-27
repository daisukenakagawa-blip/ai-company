#!/usr/bin/env python3
"""お試し版（ventures/_shop/shoujou/demo.html）と製品版（ventures/_shop_paid/shoujou/tool.html）を同じ元から書き出す。
直したら `python3 ventures/shoujou/build.py && python3 ventures/_shop_paid/embed.py`。"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
PRICE, LIMIT = 500, 3
CSS = """:root{--bg:#f7f7f5;--card:#fff;--ink:#1f2937;--sub:#6b7280;--line:#e5e7eb;--accent:#0f766e}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:var(--bg);color:var(--ink);line-height:1.6}
main{max-width:980px;margin:0 auto;padding:24px 16px 64px}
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
#sheets{width:100%}
.pv{margin:0 auto 14px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.15);background:#fff}
.sheet{position:relative;background:#fff;color:#111;transform-origin:0 0}
.sheet .in{position:absolute;display:flex;flex-direction:column;overflow:hidden}
.sheet.v .in{writing-mode:vertical-rl}
.sheet .t{text-align:center;letter-spacing:.6em;padding-inline-start:.6em;margin-block-end:.55em;font-weight:700;white-space:nowrap}
.sheet .hd{padding-inline-start:1.2em;line-height:1.5;white-space:nowrap}
.sheet .nm{text-align:end;padding-inline-end:.6em;margin-block:.35em .5em;white-space:nowrap;line-height:1.3;font-weight:700}
.sheet .nm .hon{margin-inline-start:.9em;font-size:.8em;font-weight:400}
.sheet .bd{line-height:1.85;text-indent:1em;text-align:justify}
.sheet .sp{flex:1 1 auto;min-block-size:.6em}
.sheet .dt{padding-inline-start:1.5em;line-height:1.7;white-space:nowrap}
.sheet .gv{text-align:end;padding-inline-end:.8em;line-height:1.6;white-space:nowrap}
.sheet.h .t{margin-block-end:.4em}.sheet.h .nm{text-align:center;margin-block:.6em}.sheet.h .hd{padding-inline-start:0;text-align:center}
@media print{
 body{background:#fff}main{padding:0;max-width:none}.noprint{display:none!important}.card{border:0;padding:0;margin:0;background:none}
 #sheets .pv{margin:0;box-shadow:none;width:auto!important;height:auto!important;overflow:hidden}
 #sheets .pv+.pv{break-before:page;page-break-before:always}
 html,body{height:auto}
 #sheets .sheet{transform:none!important}
 body.first-only #sheets .pv:not(:first-child){display:none}
}"""
BODY = """<main>
<div class="noprint">
<h1>賞状・修了証の名前入れ一括印刷{tag}</h1>
<p class="lead">名簿（氏名・種目・順位など）を貼り付けると、<b>1人1枚の賞状・修了証・感謝状</b>を縦書き（または横書き）で作り、まとめて印刷できます。市販の賞状用紙（A4・B5・B4・A3）にそのまま印刷できます。入力はこのブラウザの中だけで処理し、送信しません。</p>
{banner}
<div class="card">
<p style="margin:0 0 10px"><button id="sampleBtn" style="font-size:16px;padding:11px 18px">まず見本で試す</button></p>
<h2>1. 名簿</h2>
<div class="row"><label class="mf"><span>CSV・テキストのファイル</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<textarea id="roster" rows="7" placeholder="1行に1人。1行目に見出し（氏名・種目・順位 など）を書くと、文面の {種目} {順位} に差し込めます。&#10;例）氏名,種目,順位&#10;例）山田 太郎,50m走,第1位&#10;Excel の名簿から、見出しごと範囲をコピーして貼り付けられます。"></textarea>
<h2 style="margin-top:14px">2. 文面</h2>
<div class="row">
<label class="mf"><span>種類（文面の見本）</span><select id="kind"><option>賞状</option><option>修了証</option><option>感謝状</option><option>表彰状</option><option>卒業証書（教室・習い事）</option><option>皆勤賞</option><option>マラソン大会・記録会の入賞</option><option>ゴルフコンペの入賞</option><option>ボウリング大会の入賞</option></select></label>
<label class="mf"><span>表題</span><input id="title" style="width:7em"></label>
<label class="mf"><span>敬称</span><select id="honor"><option>殿</option><option>様</option><option value="">なし</option></select></label>
</div>
<label class="mf"><span>頭書（名前の前の行。1行ずつ。{見出し} で名簿の値を差し込み。空欄でも可）</span><textarea id="head" rows="2"></textarea></label>
<label class="mf" style="margin-top:8px"><span>本文（{見出し} で名簿の値を差し込めます）</span><textarea id="body" rows="3"></textarea></label>
<div class="row">
<label class="mf"><span>日付</span><input id="date" placeholder="例：令和8年3月20日" style="width:12em"></label>
<label class="mf" style="flex:1 1 16em"><span>授与者（団体名・役職と名前。1行ずつ）</span><textarea id="giver" rows="2" placeholder="例：○○スポーツ少年団&#10;団長　山田 一郎"></textarea></label>
</div>
<h2 style="margin-top:14px">3. 用紙と配置</h2>
<div class="row">
<label class="mf"><span>用紙</span><select id="paper"><option>A4</option><option>B5</option><option>B4</option><option>A3</option></select></label>
<label class="mf"><span>書き方</span><select id="dir"><option value="v">縦書き（用紙は横向き）</option><option value="h">横書き（用紙は縦向き）</option></select></label>
<label class="mf"><span>書体</span><select id="font"><option value="mincho">明朝</option><option value="gothic">ゴシック</option></select></label>
<label class="mf"><span>枠の余白（mm）</span><input id="margin" type="number" value="25" min="5" max="60" style="width:5em"></label>
<label class="mf"><span>位置の調整 右へ（mm）</span><input id="offx" type="number" value="0" step="0.5" style="width:5em"></label>
<label class="mf"><span>下へ（mm）</span><input id="offy" type="number" value="0" step="0.5" style="width:5em"></label>
<label style="font-size:14px"><input type="checkbox" id="kanji" checked> 縦書きでは数字を漢数字にする（15→十五）</label>
</div>
<p class="note">飾り枠のある賞状用紙は、枠の内側に収まるよう「枠の余白」を合わせてください。名簿は保存しません（文面・用紙の設定だけこのブラウザに保存されます）。</p>
<p><button id="runBtn" style="font-size:16px;padding:11px 22px">賞状を作る</button></p>
</div>
</div>
<div id="result" style="display:none">
<ul class="notice noprint" id="warn" style="display:none"></ul>
<p class="notice noprint" id="overWarn" style="display:none"></p>
<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷（位置合わせ用）</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>
<p class="note noprint">印刷の設定は「倍率 100%（実際のサイズ）」「余白 なし」に。用紙の向き・大きさは自動で指定されます。まず普通紙に1枚目を印刷し、賞状用紙と重ねて位置を確かめてください。</p>
<div id="sheets"></div>
</div>
<p class="note noprint"><a href="./">商品ページ</a>　<a href="../tokushoho.html">特定商取引法に基づく表記</a></p>
</main>"""
def page(limit):
    demo = limit > 0
    tag = " お試し版" if demo else ""
    banner = (f'<p class="notice"><b>お試し版</b>：すべての機能を使えます。作れるのは<b>名簿の先頭 {limit} 人分</b>までです。全員分を作るには <a href="./">製品版（{PRICE}円・買い切り）</a> をご購入ください。</p>' if demo else "")
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'' if demo else '<meta name="robots" content="noindex">'}
<title>賞状・修了証の名前入れ一括印刷{tag}</title>
<style>
{CSS}
</style>
<style id="pageStyle">@page{{size:297mm 210mm;margin:0}}</style>
<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#9f1239"><script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js",{{scope:"./"}}).catch(function(){{}});</script>
</head>
<body>
{BODY.replace('{tag}', tag).replace('{banner}', banner)}
<script>window.SHOUJOU_LIMIT={limit};</script>
<script src="shoujou.js"></script>
<script src="app.js"></script>
</body>
</html>
"""
(ROOT / "ventures/_shop/shoujou/demo.html").write_text(page(LIMIT), encoding="utf-8")
(ROOT / "ventures/_shop_paid/shoujou").mkdir(parents=True, exist_ok=True)
(ROOT / "ventures/_shop_paid/shoujou/tool.html").write_text(page(0), encoding="utf-8")
print("demo.html と tool.html を書き出しました")
