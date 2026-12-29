#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="dageki-seiseki", name="少年野球・ソフトボールの個人打撃成績（打率・出塁率・タイトル）", price=300, limit=8, buy=BUY, scripts=[],
title="少年野球・ソフトボールの個人打撃成績表｜試合ごとの記録から通算の打率・出塁率・長打率、規定打席、首位打者・打点・盗塁などのタイトルを A4 に",
desc="少年野球・ソフトボール・草野球の試合ごとの打撃の記録（打数・安打・打点・四球・盗塁など）を Excel から貼るだけで、1人ずつの通算と打率・出塁率・長打率、規定打席、首位打者・最多安打・本塁打・打点・盗塁・得点・最高出塁率のタイトルを A4 の成績表に。卒団式・納会の表彰の準備に。300円・買い切り、お試し版あり。",
lead="試合ごとの打撃の記録から、1人ずつの<b>通算の成績</b>と<b>打率・出塁率・長打率</b>、<b>タイトル</b>（首位打者・打点・盗塁など）を出します。",
demo_note="お試し版はすべての機能を使えて、成績を出すのは表の最初の8人まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 12mm;font-size:3.4mm;line-height:1.4}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:4mm;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:5.4mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hd span{font-size:3.2mm;color:#444;white-space:nowrap}
table.lt{width:100%;border-collapse:collapse;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #999;padding:.8mm .6mm;overflow:hidden;white-space:nowrap}table.lt th{background:#f1f1f1;font-size:2.6mm;line-height:1.05;font-weight:700}
table.st td{font-size:3.1mm;height:6.6mm}table.st th:nth-child(1){width:8mm}table.st th:nth-child(2){width:24mm}table.st th:nth-child(n+19){width:10.5mm}
.c{text-align:center}.nm{text-overflow:ellipsis}.b{font-weight:700}tr.nq td{color:#888}tr.tt td{font-weight:700;background:#f6f6f6;border-top:.5mm solid #333}
table.ti td{font-size:4.6mm;height:11mm}table.ti th{font-size:3.4mm}table.ti th:nth-child(1){width:52mm}table.ti th:nth-child(3){width:28mm}.tl{font-weight:700}.nm2{white-space:normal!important;line-height:1.3}
.sm{font-size:2.9mm;color:#444;margin-top:2mm;line-height:1.5}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. 打撃の記録の表</h2>
<p class="note">1行に「1試合・1人」（シーズンの合計を1人1行でも可）。見出しの行に「名前」と、数える項目（<b>打数・安打</b>・二塁打・三塁打・本塁打・打点・得点・四球・死球・犠打・犠飛・三振・盗塁、あれば打席）。「日付」「相手」「試合」の列があれば試合の数を数えます。<b>安打には二塁打・三塁打・本塁打も含めて</b>書いてください。</p>
<textarea id="table" rows="9" placeholder="日付,相手,背番号,名前,打数,安打,二塁打,三塁打,本塁打,打点,得点,四球,死球,犠打,犠飛,三振,盗塁&#10;1/11,北少年団,1,山田 太郎,3,2,1,0,0,1,1,0,0,0,0,0,1&#10;1/11,北少年団,2,佐藤 次郎,2,0,0,0,0,0,0,1,0,1,0,1,0"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 出し方</h2>
<div class="row"><label class="mf"><span>題名</span><input id="title" style="width:22em" placeholder="例）2026年度 〇〇少年野球クラブ 個人打撃成績"></label>
<label class="mf"><span>並べ方</span><select id="sortBy"><option value="avg">打率の高い順（規定打席に届いた人から）</option><option value="no">背番号の順</option><option value="as">表の順</option></select></label></div>
<div class="row"><label class="mf"><span>規定打席＝チームの試合数 ×</span><input id="qk" value="2" style="width:5em" inputmode="decimal"></label>
<label class="mf"><span>チームの試合数（空欄なら表から数える）</span><input id="games" style="width:6em" inputmode="numeric"></label></div>
<p class="note">規定打席は、打率・出塁率のタイトルの対象を決める打席の数です（プロ野球は試合数×3.1。少年野球はチームの決まりに合わせてください。0 で規定なし）。設定だけこのブラウザに保存され、記録は保存しません。</p>""",
run_label="成績を出す",
result="""<div class="row noprint"><button id="printBtn">成績表を印刷する</button><button id="csvBtn" class="sub">成績を CSV で保存</button><button id="ttlBtn" class="sub">タイトルを CSV で保存（賞状用）</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」。1枚に30人まで、最後の行はチームの合計、最後のページはタイトルの一覧です。",
intro="少年野球・ソフトボール・草野球の<b>個人打撃成績</b>をまとめるツールです。試合ごとの打撃の記録（打数・安打・打点・四球・盗塁など）を Excel から貼ると、1人ずつの<b>通算</b>と<b>打率・出塁率・長打率</b>を計算し、<b>規定打席</b>に届いた人から<b>首位打者</b>・最多安打・本塁打・打点・盗塁・得点・最高出塁率の<b>タイトル</b>を選んで、A4 の成績表にします。卒団式・納会・保護者会の表彰の準備に。",
shot_alt="個人打撃成績表の例。背番号・名前・試合・打席・打数・安打から盗塁までと、打率・出塁率・長打率。規定打席に届かない人は灰色、最後の行はチーム合計",
shots=[("screenshot-title.png", "タイトルの一覧の例。首位打者・最多安打・本塁打・打点・盗塁・得点・最高出塁率と名前・記録")],
when=["スコアブックから試合ごとの記録を Excel に写しているが、通算の打率や出塁率の計算が面倒","卒団式・納会で首位打者・打点王・盗塁王などを表彰したい","規定打席に届いた人だけで打率の順位を出したい","保護者会や選手に配る成績表を A4 1枚にまとめたい"],
can=["試合ごと（1試合・1人で1行）の記録も、シーズンの合計（1人1行）も読めます。見出しの言葉（打数・安打・2塁打・HR・RBI など）から列を自動で見分けます","打率・出塁率・長打率（.333 の形）、塁打、打席（列が無ければ 打数＋四球＋死球＋犠打＋犠飛）を計算","「日付」「相手」「試合」の列から、1人ずつの出場試合数とチームの試合数を数えます","規定打席（チームの試合数×係数）に届いた人だけを打率・出塁率のタイトルの対象に。届かない人は灰色で表示","タイトル：首位打者（打率）・最多安打・本塁打・打点・盗塁・得点・最高出塁率。同じ記録の人はみな同じタイトル","打率の高い順・背番号の順・表の順で A4 の成績表を印刷、チームの合計つき。成績とタイトルを CSV で保存（タイトルは賞状の名前入れにそのまま使えます）","記録の食い違い（安打が打数より多い、長打が安打より多いなど）を知らせます"],
cannot=["スコアブックの写真やアプリのデータの読み取りはしません。試合ごとの数を表にしてください","投手の成績（防御率・奪三振など）・守備の成績は出しません","打席ごとの結果（「左安」「三振」などの記号）から数えることはしません（試合ごとの数の表を使います）","公式の記録の規則のすべて（打撃妨害・失策出塁の扱いなど）には対応していません。打率・出塁率・長打率は上の式で計算します"],
faq=[("Excel で計算できませんか？","できます。SUMIF で1人ずつ合計し、打率などの式を書けば作れます。このツールは、列の見分け・試合数の数え方・規定打席・同じ記録のタイトル・A4 の成績表と賞状用の CSV を、貼るだけで一度に作る手間を省くためのものです。"),("安打の数に二塁打や本塁打は入れますか？","入れてください。安打は「ヒットの合計」（単打＋二塁打＋三塁打＋本塁打）として書きます。塁打は 安打＋二塁打＋三塁打×2＋本塁打×3 で計算します。"),("規定打席はいくつにすればよいですか？","チームや大会の決まりに合わせてください。決まりが無い場合は、係数を小さめ（例：2）にすると、多くの子がタイトルの対象になります。0 にすると規定なしで、全員が対象です。"),("ソフトボールや草野球でも使えますか？","使えます。数える項目は野球と同じです。")],
related='賞状は <a href="../shoujou/">賞状・修了証の名前入れ一括印刷</a>、試合の送迎は <a href="../haisha-hyou/">遠征・送迎の配車表</a>、大会の組み合わせは <a href="../tournament/">トーナメント表の作成</a>・<a href="../taisen-hyou/">総当たりの対戦表づくり</a>、会費の集金は <a href="../kaihi-nounyu/">会費・月謝の納入状況の一覧</a> にあります。'))
