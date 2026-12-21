#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/14A3cw4GA91V07q7gi1gs1h"
build(dict(slug="furusato-onestop", name="ふるさと納税の寄附の一覧とワンストップ特例のチェック表", price=300, limit=5, buy=BUY,
title="ふるさと納税の寄附の一覧とワンストップ特例のチェック表｜寄附先の数・申請がまだの寄附・1月10日の期限を1枚に",
desc="複数のサイトで寄附したふるさと納税の一覧（寄附日・自治体・金額・申請の状態）を貼り付けると、寄附先の自治体の数（5団体以内か）、寄附の合計、ワンストップ特例の申請がまだの寄附、受領証明書の有無を集計し、1月10日の期限までのチェック表を A4 で印刷。住所が変わったときの変更届出書の欄も。300円・買い切り、お試し版あり。",
lead="ふるさと納税の寄附の一覧から、<b>寄附先の自治体の数</b>（5団体以内か）と、<b>ワンストップ特例の申請がまだの寄附</b>を数え、<b>1月10日の期限までのチェック表</b>を作ります。",
demo_note="お試し版はすべての機能を使えて、作れるのは最初の5件までです。",
css=""".pg{position:absolute;inset:0;padding:12mm 14mm}.hd{border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:4mm}.ht{font-weight:700;white-space:nowrap;line-height:1.3}.hs{font-size:3.4mm;color:#444;white-space:nowrap}
.sm{display:flex;gap:3mm;margin:0 0 3mm}.sm div{flex:1;border:.35mm solid #0f766e;border-radius:1.5mm;padding:2mm 3mm;overflow:hidden}.sm span{display:block;font-size:3mm;color:#444;white-space:nowrap}.sm b{display:block;white-space:nowrap;color:#0f766e}.sm div.ng{border-color:#c62828}.sm div.ng b{color:#c62828}
.al{font-size:3.4mm;line-height:1.5;margin:0 0 3mm;padding:2mm 3mm;background:#eef6f5;border-radius:1.5mm}.al.ng{background:#fdecec;color:#b71c1c;font-weight:700}
h3{font-size:4mm;margin:3mm 0 1.5mm}
table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border:.25mm solid #888;padding:0 1.2mm;white-space:nowrap;overflow:hidden}th{background:#eef6f5;font-size:3mm;height:7mm}
.pt td{height:8.4mm;font-size:4mm}.pt th:nth-child(1){width:70mm}
.lt td{height:8.6mm;font-size:3.6mm}.lt th:nth-child(1){width:22mm}.lt th:nth-child(2){width:56mm}.lt th:nth-child(3){width:26mm}.lt th:nth-child(4){width:13mm}.lt th:nth-child(5){width:12mm}.lt th:nth-child(6){width:14mm}
td.n{text-align:right;font-family:"Helvetica Neue",Arial,"Noto Sans JP",sans-serif}td.c{text-align:center}td.ngt{color:#c62828;font-weight:700}
.ft{font-size:3mm;color:#444;line-height:1.55;margin-top:3mm}
""",
form="""<h2>1. 寄附の一覧</h2>
<textarea id="list" rows="9" placeholder="1行に1つ。寄附日,自治体,金額,申請,受領証明書,メモ の順（Excel からそのまま貼り付けられます）&#10;例）2026/8/3,○○市,15000,済,あり&#10;例）2026/12/18,△△町,20000,まだ"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<p class="note">複数のサイトで寄附した分も、1つの一覧にまとめて貼り付けてください。申請の欄は「済」「まだ」「不要」（確定申告をするなど）。空欄は「まだ」として数えます。受領証明書の欄は「あり」か空欄。1行目に「寄附日」「自治体」「金額」などの見出しがあれば、列の順は自由です。</p>
<h2>2. 作り方</h2>
<div class="row"><label class="mf"><span>寄附した年</span><input id="year" style="width:6em" inputmode="numeric"></label>
<label class="mf"><span>見出し</span><input id="title" value="ふるさと納税の寄附の一覧" style="width:14em"></label></div>
<div class="row"><label><input type="checkbox" id="kPlace" checked> 寄附先ごとの集計とチェック</label><label><input type="checkbox" id="kList" checked> 寄附ごとの一覧</label><label><input type="checkbox" id="moved"> 申請の後に住所・氏名などが変わった（変更届出書の欄を入れる）</label></div>
<p class="note">設定だけ、このブラウザに保存されます。寄附の一覧は保存しません。</p>""",
run_label="チェック表を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><button id="csvBtn" class="sub">一覧を CSV で保存（Excel で開けます）</button><span class="note" id="count"></span></div>""",
intro="ふるさと納税の寄附の一覧（寄附日・自治体・金額・申請の状態）を貼り付けると、<b>寄附先の自治体の数</b>（ワンストップ特例の条件の5団体以内か）、寄附の合計、<b>ワンストップ特例の申請がまだの寄附</b>、受領証明書の有無を集計し、<b>翌年1月10日の期限までのチェック表</b>を A4 で印刷するツールです。複数のサイトで寄附した分をまとめて確かめられます。",
shot_alt="ふるさと納税のチェック表の例。寄附の合計・寄附先の自治体の数・申請がまだの寄附・申請の期限と、寄附先ごとの回数・合計・申請の状態",
shots=[("screenshot-list.png", "同じ一覧から作る寄附ごとの一覧の例。寄附日・自治体・金額・申請・送付と証明書のチェック欄")],
when=["年末に駆け込みで寄附して、どこに申請書を出したか分からなくなった","いくつかのサイトで寄附したので、寄附先が5団体を超えていないか確かめたい","1月10日の期限までに、申請がまだの寄附をまとめて片付けたい","引っ越しの後、変更届出書を出す自治体を確かめたい","確定申告に備えて、受領証明書がそろっているかを見たい"],
can=["<b>寄附先の数え方</b>：同じ自治体への複数回の寄附は1団体と数え、5団体を超えたら赤字で知らせます","<b>申請がまだの寄附</b>を数え、期限の翌年1月10日（必着）までの残りの日数を表示","<b>寄附先ごとの集計</b>：回数・寄附の合計・申請の済とまだ・受領証明書のチェック欄","<b>寄附ごとの一覧</b>：寄附日の順に、送付と証明書の□の欄つきで印刷","申請の後に住所・氏名などが変わったときの、<b>変更届出書</b>を出す自治体の欄","「北海道 ○○町」と「○○町」のように、同じかもしれない名前を知らせます","指定した年（1〜12月）の寄附だけを数えます","一覧を CSV で保存して、Excel で続きを管理できます"],
cannot=["控除の上限額・控除される税額の計算はしません。税の判断や助言もしません","ふるさと納税のサイトからの自動の読み込みはしません（各サイトの寄附の履歴を、表計算ソフトなどでまとめて貼り付けてください）","申請書の記入・提出・オンライン申請の代行はしません","確定申告が必要かどうかの判定はしません（条件は表の下に書いています）"],
faq=[("ワンストップ特例の条件は？","確定申告の必要がない給与所得者等で、1年間（1月〜12月）の寄附先が5団体以内の方が使えます。申請書は寄附した年の翌年1月10日（必着）までに寄附先へ。確定申告をすると特例の申請は無効になり、申告には特例を申請した分も含めてすべての寄附を書きます（国税庁・各自治体の案内による）。"),("同じ自治体に2回寄附したら？","寄附先の数では1団体と数えます。申請書の出し方は、寄附先の自治体の案内に従ってください。この表では寄附ごとに申請の状態を管理できます。"),("表計算ソフトで作るのとどう違いますか？","表計算ソフトでも作れます。このツールは、自治体ごとの数え直し・申請がまだの寄附の抜き出し・期限までの日数・印刷の体裁を一度に作る手間を省くためのものです。")],
related='一覧の重複を確かめるなら <a href="../meibo-choufuku/">名簿の重複チェック</a>、期限の管理は <a href="../kigen-ichiran/">期限の一覧</a>、毎月ではない支出の積立は <a href="../tokubetsuhi/">特別費の年間積立表</a> があります。'))
