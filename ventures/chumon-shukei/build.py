#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/3cI7sM5KE7XR3jC4461gs1e"
build(dict(slug="chumon-shukei", name="クラスT・ユニフォームの注文の集計と注文書", price=500, limit=10, buy=BUY,
title="クラスT・部活のユニフォームの注文をサイズ別に集計｜注文書・背番号の重複チェック・集金表・配布表",
desc="氏名・所属・品目・サイズ・数・背番号・ネームの一覧（Excel の貼り付け・CSV）から、品目×サイズの数の注文書、背番号とネームの一覧、1人ずつの金額の集金表、クラス・チームごとの配布の確認表を A4 で作成。背番号の重複・サイズの抜けを知らせます。クラスT・部活のジャージ・チームのユニフォーム・おそろいのパーカーに。500円・買い切り、お試し版あり。",
lead="注文の一覧から、<b>品目×サイズの数の注文書</b>、<b>背番号・ネームの一覧</b>、<b>集金表</b>、<b>配布の確認表</b>を作ります。",
demo_note="お試し版はすべての機能を使えて、集計できるのは最初の10件までです。",
css=""".pg{position:absolute;inset:0;padding:12mm 14mm;font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif}.h1{font-weight:700;white-space:nowrap;line-height:1.35}.h2{white-space:nowrap;color:#333;margin:0 0 3mm;line-height:1.4}.h3{font-weight:700;font-size:4.6mm;margin:5mm 0 1.5mm}
.pg table{border-collapse:collapse;width:100%;table-layout:fixed;margin:0 0 4mm}.pg th,.pg td{border:.25mm solid #777;height:8mm;padding:0 1.2mm;font-size:4.2mm;white-space:nowrap;overflow:hidden;text-align:left}.pg th{background:#f1f3f5;font-size:3.2mm;height:7mm;text-align:center}
.pg td.n{text-align:center}.pg td.b{font-weight:700}.pg tr.sum td{background:#f8fafc;font-weight:700}.pg table.ot{width:auto;min-width:60%}.pg table.am{width:120mm}.pg table.am th:nth-child(2){width:18mm}.pg table.am th:nth-child(3){width:40mm}
.pg table.nt th:nth-child(1){width:30mm}.pg table.nt th:nth-child(2){width:16mm}.pg table.nt th:nth-child(3){width:16mm}.pg table.nt th:nth-child(5){width:32mm}.pg table.nt th:nth-child(6){width:24mm}.pg table.nt td{height:7mm}
.pg table.mt th:nth-child(1){width:34mm}.pg table.mt th:nth-child(2){width:24mm}.pg table.mt th:nth-child(4){width:24mm}.pg table.mt th:nth-child(5){width:18mm}
.pg table.ht th:nth-child(1){width:46mm}.pg table.ht th:nth-child(3){width:20mm}.pg table.ht th:nth-child(4){width:12mm}.pg table.ht th:nth-child(5){width:18mm}.pg table.ht th:nth-child(6){width:18mm}
""",
form="""<h2>1. 注文の一覧</h2>
<textarea id="list" rows="9" placeholder="1行に1件。氏名,所属,品目,サイズ,数,背番号,ネーム の順（Excel・Google フォームの回答からそのまま貼り付けられます）&#10;例）青木 陽向,2年1組,クラスT,M,1,1,HINATA&#10;1行目に「氏名」「サイズ」などの見出しがあれば、列の順は自由です。数が空なら1"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 値段表（集金表に使います。無くても注文書は作れます）</h2>
<textarea id="prices" rows="3" placeholder="1行に1品目。品目,値段 または 品目,サイズ,値段（大きいサイズだけ値段が違うとき）&#10;例）クラスT,1800&#10;　　クラスT,3L,2000"></textarea>
<h2>3. 作るもの</h2>
<div class="row"><label class="mf"><span>団体・クラスの名前</span><input id="org" style="width:14em" placeholder="例：〇〇中学校 2年"></label><label class="mf"><span>注文日</span><input id="date" style="width:9em" placeholder="例：5月10日"></label><label class="mf"><span>連絡先（注文書に）</span><input id="contact" style="width:16em" placeholder="例：担当 山田"></label></div>
<div class="row"><label><input type="checkbox" id="kOrder" checked> 注文書（サイズ別の数・背番号とネームの一覧）</label><label><input type="checkbox" id="kMoney" checked> 集金表</label><label><input type="checkbox" id="kHand" checked> 配布の確認表（所属ごと）</label></div>
<div class="row"><label class="mf"><span>集金表・配布表の並べ方</span><select id="sortBy"><option value="input">一覧の順</option><option value="team">所属でまとめる</option></select></label></div>
<p class="note">団体の名前と設定だけ、このブラウザに保存されます。注文の一覧（氏名など）は保存しません。</p>""",
run_label="集計する",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><button id="csvBtn" class="sub">サイズ別の集計を CSV で保存</button><span class="note" id="count"></span></div>""",
intro="クラスT・部活のジャージ・チームのユニフォームなど、<b>おそろいの注文の取りまとめ</b>のためのツールです。集めた注文の一覧から、業者に伝える<b>品目×サイズの数</b>と<b>背番号・ネームの一覧</b>、1人ずつの金額の<b>集金表</b>、届いた後の<b>配布の確認表</b>を一度に作ります。背番号の重複やサイズの抜けも知らせます。",
shot_alt="注文書の例。品目とサイズ別の数の表、金額、背番号とネームの一覧",
shots=[("screenshot-money.png", "同じ一覧から作る集金表の例。1人ずつの内容・金額・受け取りの欄")],
when=["Google フォームで集めたサイズの回答を、業者の注文書の形に数え直すのが大変","背番号が重なっていないか、注文の前に確かめたい","大きいサイズだけ値段が違い、1人ずつの集金額の計算が面倒","届いたユニフォームを配るとき、誰に何を渡したか確かめたい"],
can=["<b>サイズ別の数</b>：品目ごとに、子ども（110〜160）→ S・M・L・LL・3L など大人 → フリー の順に数えます。CSV でも保存できます","<b>背番号・ネームの一覧</b>：品目と背番号の順に並べ、同じ所属・同じ品目で<b>背番号の重複</b>を知らせます","<b>集金表</b>：値段表（品目ごと、サイズで違う値段も）から1人ずつの金額と合計を出し、受け取りの欄つきで","<b>配布の確認表</b>：クラス・チームごとに、氏名・品目・サイズ・数・渡した の欄","<b>点検</b>：サイズの抜け、順番の分からないサイズ（書き方の違い）、長いネーム、値段表に無い品目を知らせます","1人が複数の品目を頼んでも、集金表では1行にまとめます"],
cannot=["業者への発注・送信はしません。印刷または CSV で業者に伝えてください（業者の決まった注文用紙がある場合は、その数を書き写す形になります）","デザイン・プリントの見本は作りません","サイズ表（身長と服の大きさの対応）は業者によって違うため、入っていません","支払いの受け付け・入金の管理はできません（集金表を印刷して手で記入する形です）"],
faq=[("Google フォームの回答を使えますか？","はい。回答のスプレッドシートから、氏名・サイズなどの列を選んでコピーし、貼り付けてください。1行目の見出しに「氏名」「サイズ」があれば、列の順は自由です。"),("表計算ソフトのピボットテーブルとどう違いますか？","ピボットテーブルでもサイズ別の数は出せます。このツールは、サイズの並べ方（S・M・L の順）、背番号の重複の点検、集金表・配布表まで一度に作る手間を省くためのものです。"),("O サイズ・LL・2XL などが混ざっていても大丈夫ですか？","そのままの表記で数えます。書き方が違うものは別のサイズとして数えるため、点検の知らせを見て、表記をそろえてください。")],
related='会費・集金の管理は <a href="../kaihi-nounyu/">会費・月謝の納入状況の一覧</a>、チームの名札は <a href="../nafuda/">名札・席札の一括印刷</a>、大会の組み合わせは <a href="../taisen-hyou/">総当たりの対戦表</a> があります。'))
