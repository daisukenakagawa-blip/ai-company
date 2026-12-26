#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="marathon-juni", name="マラソン大会・記録会の順位表（学年・男女別、同タイム、途中棄権）", price=300, limit=15, buy=BUY, scripts=[],
title="マラソン大会・記録会の順位表｜タイムの表から、学年・男女・部門ごとの順位、同タイムの同順位、途中棄権・欠場、入賞者、クラスごとの完走率を A4 に",
desc="校内マラソン大会・持久走・町内のロードレース・記録会の集計に。名前とタイム（12:34・12分34秒・1:05:20、またはスタートとゴールの時刻）の表から、学年・男女・部門ごとの順位と総合の順位、同タイムの同順位、途中棄権・欠場、入賞者の一覧（賞状用の CSV）、クラスごとの完走率と平均を A4 で。300円・買い切り、お試し版あり。",
lead="名前とタイムの表から、<b>学年・男女・部門ごとの順位</b>と<b>総合の順位</b>、<b>入賞者</b>、<b>クラスごとの完走率</b>を A4 の順位表にします。",
demo_note="お試し版はすべての機能を使えて、順位を出せるのは15人まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 12mm;font-size:3.5mm;line-height:1.4}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:6mm}.hd span{font-size:3.6mm;color:#444}
table.lt{width:100%;border-collapse:collapse;font-size:3.4mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1.3mm 1.5mm;text-align:left;vertical-align:top;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}table.lt th{background:#f1f1f1}
table.rt th:nth-child(1){width:13mm}table.rt th:nth-child(2){width:20mm}table.rt th:nth-child(4){width:30mm}table.rt th:nth-child(5){width:24mm}table.rt th:nth-child(6){width:14mm}
table.rt tr.pz td{background:#fef3c7}table.rt tr.pz td.rk{font-weight:700}table.rt tr.ot td{color:#666}td.tm{font-variant-numeric:tabular-nums}
table.pzl th:nth-child(2){width:16mm}table.pzl th:nth-child(5){width:24mm}
table.og th:nth-child(1){width:30mm}table.lt th{white-space:normal}
td.c{text-align:center!important}.sm{font-size:2.9mm;color:#444}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.4mm}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. 参加者とタイムの表</h2>
<p class="note">1行に1人。見出しの行に「名前」「タイム」と、あれば「ゼッケン」「学年」「性別」「クラス」「備考」（途中棄権・欠場）。タイムの代わりに「スタート」「ゴール」の時刻（9:05:12 など）でも数えます。タイムは 12:34・12分34秒・1:05:20・12'34" などで書けます。Excel から貼り付けるか、CSV を読み込みます。</p>
<textarea id="table" rows="7" placeholder="ゼッケン,名前,学年,性別,クラス,タイム,備考&#10;101,山田,5年,男子,5-1,9:58,&#10;102,佐藤,5年,女子,5-2,,途中棄権"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 部門と順位の決め方</h2>
<div class="row" id="cats"><span class="note">表を読み込むと、部門に使う列（学年・性別など）を選べます。</span></div>
<div class="row"><label class="mf"><span>同じタイムのとき</span><select id="tie"><option value="same">同じ順位にする（1位・1位・3位）</option><option value="order">表の上の人を先にする（着順）</option></select></label>
<label class="mf"><span>「12.34」のような書き方</span><select id="dot"><option value="ms">12分34秒</option><option value="s">12.34秒</option></select></label>
<label class="mf"><span>入賞（各部門 何位まで）</span><input id="prize" type="number" min="0" max="50" value="3" style="width:5em"></label></div>
<div class="row"><label><input type="checkbox" id="overall"> 総合の順位の列も付ける（全員が同じ距離のとき）</label><label><input type="checkbox" id="orgs" checked> クラス（所属）ごとの完走率と平均のページを付ける</label></div>
<div class="row"><label class="mf"><span>題名（空欄なら「順位表」）</span><input id="title" style="width:18em" placeholder="例）第20回 校内マラソン大会"></label></div>
<p class="note">順位の決め方の設定だけ、このブラウザに保存されます。名前・タイムは保存しません。</p>""",
run_label="順位表を作る",
result="""<div class="row noprint"><button id="printBtn">印刷する</button><button id="csvBtn" class="sub">順位表を CSV で保存</button><button id="prizeBtn" class="sub">入賞者を CSV で保存（賞状用）</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」「背景のグラフィック オン」（入賞者に色が付きます）。部門ごとに1ページ（多ければ続き）、その後に入賞者の一覧とクラスごとの表です。",
intro="校内マラソン大会・持久走大会・町内のロードレース・陸上の記録会などの<b>順位表</b>を作るツールです。名前とタイムの表を貼ると、<b>学年・男女・部門ごとの順位</b>と<b>総合の順位</b>を出し、<b>同じタイム</b>は同じ順位（または着順）に、<b>途中棄権・欠場</b>は順位の下に分けて並べます。タイムは 12:34・12分34秒・1:05:20 など書き方がばらばらでも読み、<b>スタートとゴールの時刻</b>からも計算します。<b>入賞者の一覧</b>（賞状に読み込める CSV）と、<b>クラスごとの完走率・平均タイム・平均順位</b>も A4 にまとめます。",
shot_alt="5年男子の順位表の例。同じタイムの2人が同じ1位、入賞者に色、途中棄権は順位の下",
shots=[("screenshot-list.png", "クラスごとの完走率・平均タイム・部門内の平均順位の表の例")],
when=["校内マラソン大会・持久走大会のあと、学年・男女別の順位を Excel で並べ替えて、同じタイムや途中棄権の扱いで毎回迷う","記録の係から「9'58&quot;」「10分21秒」「11:05」と書き方の違うタイムが集まって、並べ替えがおかしくなる","時差スタート（学年ごとに出発の時刻が違う）で、スタートとゴールの時刻からタイムを出したい","入賞者に賞状を出したい、クラス対抗で完走率や平均順位を比べたい"],
can=["表（Excel からの貼り付け・CSV）の見出しから、名前・ゼッケン・タイム・スタート・ゴール・学年・性別・クラス・備考の列を自動で見分けます","タイムの書き方：12:34／12分34秒／1:05:20／1時間5分20秒／12'34&quot;／12:34.5（小数の秒）。「12.34」は 12分34秒 か 12.34秒 かを選べます","スタートとゴールの時刻（9:05:12 など）からタイムを計算します","部門は、学年・性別・部門・コースなどの列から選んで組み合わせます（例：5年・男子）。選ばなければ全体で1つの順位です","同じタイムは同じ順位（1位・1位・3位）か、表の順（着順）。途中棄権・欠場・タイムの空欄は順位から外して下に並べます","入賞者（各部門 何位まで）に色を付け、入賞者の一覧を A4 と CSV（賞状・修了証の名前入れ一括印刷 に読み込める形）で","クラス（所属）ごとの出走・完走・完走率・平均タイム・部門内の平均順位・欠場の表。順位表は CSV でも保存できます"],
cannot=["タイムの計測（ストップウォッチ・計測器との連動）はしません。計った後のタイムの表を読みます","ネットタイム（号砲から自分のスタートまでを引く）の計算は、スタートの時刻の列があるときだけです","駅伝の区間のタイムの合計・チームの順位は出しません","年齢から年代別の部門を自動で作ることはしません（部門の列を表に入れてください）","公認記録かどうかや、大会の規則の判断はしません"],
faq=[("Excel の並べ替え（RANK 関数）とどう違いますか？","Excel で並べ替えるには、タイムの書き方をそろえ、学年・男女ごとに分け、途中棄権を外し、同じタイムの順位を決める手間があります。このツールは書き方がばらばらのタイムのまま貼るだけで、部門ごとの順位表・入賞者・クラスごとの表まで作ります。"),("同じタイムの人がいるときは？","「同じ順位にする」なら 1位・1位・3位 のように、「表の上の人を先にする」なら表の順（ゴールした順に並べてあれば着順）になります。どちらにしたかは画面に表示します。"),("賞状も作れますか？","「入賞者を CSV で保存」で保存したファイルを、当店の 賞状・修了証の名前入れ一括印刷 に読み込むと、名前と「第1位」「5年・男子」などを入れた賞状を一度に印刷できます（賞状は別の商品です）。")],
related='入賞の賞状は <a href="../shoujou/">賞状・修了証の名前入れ一括印刷</a>、1人ずつの自己ベストと伸びは <a href="../kiroku-best/">記録の自己ベストと伸び</a>、勝ち抜き戦は <a href="../tournament/">トーナメント表の作成</a>、総当たりは <a href="../taisen-hyou/">総当たりの対戦表づくり</a> にあります。'))
