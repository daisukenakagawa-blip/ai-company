#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="bowling-compe", name="ボウリング大会の成績表（ハンデ・女性ハンデ・ハイゲーム・ブービー・チーム順位）", price=300, limit=12, buy=BUY, scripts=[],
title="ボウリング大会の成績表｜ゲームごとのスコアから、ハンデ込みの順位、ハイゲーム・ハイシリーズ・ブービー・飛び賞、チームの順位を A4 に",
desc="新年会・忘年会・社内レクリエーション・町内会・PTA のボウリング大会の集計に。名前と1G・2G・3G のスコアの表から、アベレージから計算するハンデ・表のハンデ・女性ハンデを足した順位、同点の扱い、ハイゲーム・ハイシリーズ（男女別も）・ブービー・飛び賞、チームの順位を A4 の成績表に。300円・買い切り、お試し版あり。",
lead="名前と1G・2G・3G のスコアの表から、<b>ハンデ込みの順位</b>、<b>ハイゲーム・ブービー・飛び賞</b>、<b>チームの順位</b>を A4 の成績表にします。",
demo_note="お試し版はすべての機能を使えて、集計できるのは12人まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 11mm;font-size:3.4mm;line-height:1.4}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:6mm}.hd span{font-size:3.6mm;color:#444}
table.lt{width:100%;border-collapse:collapse;font-size:3.3mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1.3mm 1.2mm;text-align:left;vertical-align:top;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}table.lt th{background:#f1f1f1;white-space:normal;text-align:center}
td.n{text-align:right;font-variant-numeric:tabular-nums}td.c{text-align:center!important}td.tt{font-weight:700}td.hgc{text-decoration:underline}table.lt td.pz{font-size:2.8mm;white-space:normal;line-height:1.25;padding:.8mm 1mm}td.b{font-weight:700}
table.sc th:nth-child(1){width:10mm}table.sc th:nth-child(2){width:26mm}table.sc.tm th:nth-child(3){width:14mm}table.sc th:last-child{width:32mm}
table.sc tr.on td{background:#fef3c7}table.sc tr.ot td{color:#777}
table.zt th:nth-child(1){width:46mm}table.zt th:nth-child(4){width:30mm}
table.tt2 th:nth-child(1){width:12mm}table.tt2 th:nth-child(2){width:24mm}table.tt2 th:nth-child(3){width:12mm}table.tt2 th:nth-child(4){width:22mm}table.tt2 th:nth-child(5){width:20mm}table.tt2 td:last-child{white-space:normal}
h3{font-size:4.2mm;margin:5mm 0 2mm}.sm{font-size:2.9mm;color:#444}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.3mm}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. 参加者とスコアの表</h2>
<p class="note">1行に1人。見出しの行に「名前」と、ゲームごとのスコア「1G」「2G」「3G」（「1ゲーム」「第1ゲーム」でも）。あれば「性別」「チーム」「アベレージ」「ハンデ」「備考」（欠席）。Excel から貼り付けるか、CSV を読み込みます。</p>
<textarea id="table" rows="7" placeholder="名前,性別,チーム,アベレージ,1G,2G,3G&#10;山田,男,A,150,152,140,168&#10;佐藤,女,A,120,118,131,125"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. ハンデ（1ゲームあたり）</h2>
<div class="row"><label class="mf"><span>ハンデの決め方</span><select id="mode"><option value="avg">アベレージから計算する</option><option value="table">表の「ハンデ」の列を使う</option><option value="none">なし（スクラッチ）</option></select></label>
<label class="mf"><span>女性ハンデ（1ゲームに足す点）</span><input id="lady" type="number" min="0" max="100" value="10" style="width:5em"></label></div>
<div class="row" id="avgBox"><label class="mf"><span>基準点</span><input id="base" type="number" min="100" max="300" value="200" style="width:5em"></label><label class="mf"><span>割合（%）</span><input id="pct" type="number" min="0" max="100" value="80" style="width:5em"></label><label class="mf"><span>上限（空欄なら上限なし）</span><input id="cap" type="number" min="0" max="200" value="" style="width:6em"></label><span class="note">（基準点 − アベレージ）× 割合、小数は切り捨て、マイナスは 0。</span></div>
<h2>3. 順位と賞</h2>
<div class="row"><label class="mf"><span>同じ合計のとき</span><select id="tie"><option value="hg">ハンデの少ない人 → ハイゲームの高い人を上に</option><option value="same">同じ順位にする</option></select></label>
<label class="mf"><span>上位の賞（何位まで）</span><input id="top" type="number" min="0" max="10" value="3" style="width:5em"></label>
<label class="mf"><span>飛び賞の順位（カンマ区切り）</span><input id="tobi" style="width:8em" placeholder="例）5,10,15"></label></div>
<div class="row"><label><input type="checkbox" id="booby" checked> ブービー賞（下から2番目）・ブービーメーカー賞（最下位）</label><label><input type="checkbox" id="hg" checked> ハイゲーム・ハイシリーズ</label><label><input type="checkbox" id="bySex" checked> ハイゲームは男女別</label><label><input type="checkbox" id="teamAvg"> チームは1人あたりの平均で比べる</label></div>
<div class="row"><label class="mf"><span>題名（空欄なら「ボウリング大会」）</span><input id="title" style="width:18em" placeholder="例）2027年 新年ボウリング大会"></label></div>
<p class="note">ハンデと賞の設定だけ、このブラウザに保存されます。名前・スコアは保存しません。</p>""",
run_label="成績表を作る",
result="""<div class="row noprint"><button id="printBtn">印刷する</button><button id="csvBtn" class="sub">成績表を CSV で保存</button><button id="prizeBtn" class="sub">賞の一覧を CSV で保存（賞状用）</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」「背景のグラフィック オン」（入賞者に色が付きます）。成績表（多ければ続き）の後に、賞の一覧とチームの順位です。",
intro="新年会・忘年会・社内レクリエーション・町内会・PTA・サークルの<b>ボウリング大会の成績表</b>を作るツールです。名前と1G・2G・3G のスコアの表を貼ると、<b>アベレージから計算するハンデ</b>（または表のハンデ）と<b>女性ハンデ</b>を足した<b>順位</b>を出し、<b>同じ合計</b>の扱いを選べます。<b>優勝〜3位・ブービー・飛び賞</b>、<b>ハイゲーム・ハイシリーズ</b>（男女別も）、<b>チームの順位</b>まで A4 にまとめ、賞の一覧は賞状に読み込める CSV でも保存できます。",
shot_alt="ボウリング大会の成績表の例。ゲームごとのスコア・ハンデ・合計・アベレージ・賞、入賞者に色",
shots=[("screenshot-prize.png", "賞の一覧とチームの順位の表の例")],
when=["新年会・忘年会のボウリング大会の幹事で、スコアの紙を集めて Excel で合計と順位を出すのに毎回手間がかかる","上手な人と初めての人の差を、アベレージからのハンデや女性ハンデでならしたい","ブービー賞・飛び賞・ハイゲームを、同点のときも含めて間違えずに決めたい","部署・テーブル対抗のチームの順位も出したい、入賞者に賞状を出したい"],
can=["表（Excel からの貼り付け・CSV）の見出しから、名前・性別・チーム・アベレージ・ハンデ・1G〜の列を自動で見分けます（ゲームの数は自由）","ハンデ：（基準点 − アベレージ）× 割合（上限も）／表の「ハンデ」の列／なし。女性ハンデ（1ゲームに足す点）も選べます","合計＝スコアの計＋ハンデ×投げたゲーム数。同じ合計はハンデの少ない人→ハイゲームの高い人を上にするか、同じ順位に","欠席の人は外し、ゲームの途中までの人は順位の下に「途中」として並べます。0〜300 でないスコアは知らせます","賞：優勝〜何位まで・飛び賞（順位を指定）・ブービー賞・ブービーメーカー賞（最下位が同点でも正しく）・ハイゲーム・ハイシリーズ（男女別も）","チームの順位（メンバーの合計か、1人あたりの平均）","成績表・賞の一覧・チームの順位を A4 に印刷、成績表と賞の一覧（賞状用）を CSV で保存"],
cannot=["1フレームずつのスコア（ストライク・スペアの点数の計算）はしません。ゲームの合計点の表を読みます","ボウリング場のスコアの機械・アプリとの連動はしません","公式の大会（協会の規則）のハンデの計算・平均の認定には対応しません","年齢による年代別のハンデは自動では付けません（表の「ハンデ」の列に入れれば使えます）"],
faq=[("Excel で SUM と RANK を使うのとどう違いますか？","Excel でもできますが、ハンデの計算式、女性ハンデ、欠席・途中までの人、同点の決め方、ブービー（最下位が同点のとき）、ハイゲームの男女別、チームの合計を毎回組み立てる必要があります。このツールはスコアの表を貼るだけで、成績表と賞の一覧まで作ります。"),("ハンデの計算はどうなっていますか？","「アベレージから計算する」なら（基準点 − アベレージ）× 割合 を1ゲームあたりのハンデにします（小数は切り捨て、マイナスは0、上限を決められます）。例：基準点 200・80%・アベレージ 150 なら 40 点。3ゲームなら合計に 120 点を足します。"),("アベレージが分からない人は？","アベレージの列が空の人はハンデ 0 になります（画面で知らせます）。前回の大会のアベレージや自己申告の数を入れるか、表の「ハンデ」の列に幹事が決めた数を入れて「表のハンデの列を使う」にしてください。"),("賞状も作れますか？","「賞の一覧を CSV で保存」したファイルを、当店の 賞状・修了証の名前入れ一括印刷 に読み込むと、名前と賞を入れた賞状を一度に印刷できます（賞状は別の商品です）。")],
related='ゴルフは <a href="../golf-compe/">ゴルフコンペの成績表</a>、景品の抽選は <a href="../chusen-kai/">抽選会の進行と当選者の一覧</a>、賞状は <a href="../shoujou/">賞状・修了証の名前入れ一括印刷</a>、会費は <a href="../warikan-keisha/">傾斜つき割り勘と集金表</a> にあります。'))
