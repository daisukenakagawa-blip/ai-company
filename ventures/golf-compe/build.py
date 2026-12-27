#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = sys.argv[1] if len(sys.argv) > 1 else (pathlib.Path(__file__).parent / "BUY").read_text().strip()
build(dict(slug="golf-compe", name="ゴルフコンペの成績表（新ペリア・ペリアのハンディ計算と順位・賞）", price=500, limit=4, buy=BUY, scripts=[],
title="ゴルフコンペの成績表｜18ホールのスコアから新ペリア・ペリアのハンディ、ネット、順位、ブービー・ベスグロ・飛び賞を A4 に",
desc="参加者の18ホールのスコア（Excel・CSV・貼り付け）から、新ペリア（隠し12ホール）・ペリア（隠し6ホール）のハンディとネットを計算し、順位・優勝・ブービー・ベスグロ・飛び賞の成績表と、隠しホールに色を付けたホールごとのスコア表を A4 と CSV に。隠しホールはくじでも選べます。500円・買い切り、お試し版あり。",
lead="18ホールの<b>スコアの表</b>から、<b>新ペリア・ペリア</b>の<b>ハンディ</b>と<b>ネット</b>を計算し、<b>順位と賞</b>（優勝・ブービー・ベスグロ・飛び賞）の成績表を作ります。<b>隠しホールはくじ</b>でも選べます。",
demo_note="お試し版はすべての機能を使えて、作れるのは4人（1組）まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 12mm;font-size:3.4mm;line-height:1.4}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:6mm}.hd span{font-size:3.4mm;color:#444}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.4mm}.ck .sm{font-size:2.9mm;color:#444}.sm2{font-size:2.9mm;color:#444;margin:0 0 2mm}
table.lt{width:100%;border-collapse:collapse;font-size:3.3mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1.2mm 1.3mm;text-align:left;vertical-align:top;overflow:hidden;word-break:break-all}table.lt th{background:#f1f1f1}
table.lt th:nth-child(1){width:11mm}table.lt th:nth-child(2){width:38mm}table.lt th:nth-child(3),table.lt th:nth-child(4),table.lt th:nth-child(5),table.lt th:nth-child(6){width:13mm}table.lt th:nth-child(7),table.lt th:nth-child(8){width:16mm}
td.c{text-align:center!important}td.b{font-weight:700}tr.top td{background:#fef9c3;font-weight:700}tr.gr td{color:#9ca3af}
.mn{margin-top:4mm;font-size:3.4mm;border-top:.2mm solid #bbb;padding-top:2mm}
table.hs{width:100%;border-collapse:collapse;font-size:2.9mm;table-layout:fixed}table.hs th,table.hs td{border:.2mm solid #bbb;padding:.9mm .3mm;text-align:center;overflow:hidden;white-space:nowrap}table.hs th{background:#f1f1f1}table.hs th:first-child{width:27mm}table.hs td:first-child{text-align:left;padding-left:1mm}
table.hs .h{background:#ccfbf1}table.hs th.h{background:#5eead4}table.hs tr.par td{color:#555;background:#fafafa}table.hs tr.par td.h{background:#ccfbf1}table.hs td.u{color:#b91c1c;font-weight:700}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. スコアの表</h2>
<p class="note">1行に1人。見出しの行に「名前」と「1」〜「18」（ホールの番号）、あれば「年齢」「組」。Excel のスコアの集計表から貼り付けるか、CSV を読み込みます。</p>
<textarea id="table" rows="6" placeholder="名前,年齢,1,2,3,…,18&#10;山田,52,5,4,3,…"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. コースとハンディの決まり</h2>
<label class="mf"><span>コースのパー（1番〜18番、空白で区切る）</span><input id="pars" style="width:100%"></label>
<div class="row"><label class="mf"><span>方式</span><select id="method"><option value="shin">新ペリア（隠し12ホール・×1.5）</option><option value="peria">ペリア（隠し6ホール・×3）</option></select></label>
<label class="mf"><span>隠しホール</span><select id="hidMode"><option value="lot">くじで選ぶ</option><option value="num">番号を入力する</option></select></label></div>
<div class="row" id="lotBox"><label class="mf"><span>くじの番号（空欄なら自動で決めます）</span><input id="seed" style="width:9em" placeholder="例）2027"></label><button id="redraw" class="sub" type="button">別の番号で引き直す</button></div>
<div class="row" id="numBox"><label class="mf"><span>隠しホールの番号（例：1,3,4,6,7,9,10,12,13,15,16,18）</span><input id="hidden" style="width:22em"></label></div>
<p class="note" id="hidOut"></p>
<div class="row"><label><input type="checkbox" id="cap"> ハンディの計算で、各ホールのスコアをダブルパーまでにする</label><label><input type="checkbox" id="floor0" checked> マイナスのハンディは 0 にする</label></div>
<div class="row"><label class="mf"><span>ハンディの上限（空欄なら無し）</span><input id="max" type="number" min="0" step="0.1" style="width:6em" placeholder="例）36"></label>
<label class="mf"><span>同じネットのとき上にする人</span><select id="tie"><option value="hdcp">ハンディの少ない人（次に年齢の高い人）</option><option value="age">年齢の高い人（次にハンディの少ない人）</option><option value="same">同じ順位にする</option></select></label>
<label class="mf"><span>飛び賞の順位（例：5,10）</span><input id="tobi" style="width:8em"></label></div>
<div class="row"><label class="mf"><span>題名（空欄なら「ゴルフコンペ 成績表」）</span><input id="title" style="width:18em" placeholder="例）第12回 新春コンペ"></label></div>
<p class="note">コースのパーとハンディの決まりだけ、このブラウザに保存されます。名前とスコアは保存しません。</p>""",
run_label="成績表を作る",
result="""<div class="row noprint"><button id="printBtn">印刷する</button><button id="csvBtn" class="sub">成績を CSV で保存</button><button id="prizeBtn" class="sub">賞の一覧を CSV で保存（賞状用）</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」、色を付けるときは「背景のグラフィック」をオンに。1ページ目からが成績表（ドラコン・ニアピンの記入欄つき）、続いてホールごとのスコア表です。ハンディの決まり（上限・ダブルパー・同じネットの扱い）は、コンペの決まりに合わせてお確かめください。",
intro="ゴルフコンペの幹事が、参加者の<b>18ホールのスコア</b>の表から、<b>新ペリア</b>（隠し12ホール）・<b>ペリア</b>（隠し6ホール）の<b>ハンディ</b>と<b>ネット</b>を計算し、<b>順位</b>と<b>賞</b>（優勝・準優勝・3位・飛び賞・ブービー・ブービーメーカー・ベスグロ）を入れた成績表を A4 で印刷・CSV で保存するツールです。<b>隠しホール</b>は前半・後半からパー3・パー4・パー5の数をそろえて<b>くじ</b>で選ぶか、決めた番号を入れます。",
shot_alt="8人の成績表の例。順位・グロス・隠しホールの合計・ハンディ・ネット・賞",
shots=[("screenshot-score.png", "ホールごとのスコア表の例。隠しホールの列に色、パーより少ないスコアは赤い太字")],
when=["会社・取引先・仲間内のゴルフコンペの幹事になり、表彰の前の短い時間で順位を出したい","新ペリアのハンディの計算（隠しホールの合計×1.5−パー）×0.8 を電卓や Excel で1人ずつしている","隠しホールを公平に決めたい（前半・後半からパー3・4・5の数をそろえて）","ブービー・ベスグロ・飛び賞を間違えずに決めたい"],
can=["スコアの表（Excel からの貼り付け・CSV）の見出しから、名前・1〜18番・年齢・組の列を自動で見分けます","新ペリア：（隠し12ホールの合計 × 1.5 − コースのパー）× 0.8。ペリア：（隠し6ホールの合計 × 3 − パー）× 0.8。小数第1位まで","隠しホールのくじ：前半・後半から同じ数ずつ、各半分でパー3を1・パー5を1・残りをパー4（新ペリアならパーの合計 48）。同じ番号なら誰が引いても同じ。決めた番号を入れることもできます","決まりを選べます：ハンディの上限、各ホールのダブルパーまで（ハンディの計算だけ）、マイナスは0、同じネットのときの順（ハンディの少ない人・年齢の高い人・同順位）","賞：優勝・準優勝・3位・飛び賞（順位を指定）・ブービー・ブービーメーカー（5人以上）・ベスグロ（同じグロスは全員）。ドラコン・ニアピンの記入欄","成績表と、隠しホールに色を付けたホールごとのスコア表を A4 で。CSV でも保存。スコアの空欄の人は知らせて順位から外します"],
cannot=["スコアの入力はホールごとに表で行います（スマホでの組ごとのスコアの入力・集計の共有はしません）","JGA のハンディキャップ（HDCP インデックス）やダブルペリアなど、ほかの方式の計算はしません","ドラコン・ニアピンの判定、賞品の割り当て、会費の計算はしません","コースのパーは入力した値を使います（ゴルフ場のデータは持っていません）"],
faq=[("Excel の新ペリアのテンプレートとどう違いますか？","テンプレートは隠しホールを自分で決め、セルの式に合わせてスコアを入れ、賞を自分で数えます。このツールは、スコアの表を貼るだけで、隠しホールのくじ・ハンディとネット・同じネットの順・賞までをまとめて出し、成績表とスコア表をそのまま印刷できます。"),("隠しホールはいつ決めればよいですか？","参加者に知られないよう、全員のスコアがそろってから、その場で番号を決めてくじを引くのがおすすめです。同じ番号なら同じ隠しホールになるので、あとから確かめられます。"),("小数のハンディの扱いは？","ハンディとネットは小数第1位まで（第2位を四捨五入）で計算します。上限やマイナスの扱いは、コンペの決まりに合わせて選んでください。"),("入力したスコアはどこかに送られますか？","送られません。表の読み取り・計算・印刷は、すべてお使いのブラウザの中で行います。")],
related='賞状は「賞の一覧を CSV で保存」から <a href="../shoujou/">賞状・修了証の名前入れ一括印刷</a>（文面の見本「ゴルフコンペの入賞」）、会費の集金は <a href="../warikan-keisha/">傾斜つき割り勘と集金表</a>、組み合わせの勝ち抜き戦は <a href="../tournament/">トーナメント表の作成</a>、名札は <a href="../nafuda/">名札・席札の一括印刷</a> にあります。'))
