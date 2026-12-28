#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="album-keisai", name="卒業・卒園アルバムの写真の掲載回数チェック", price=300, limit=15, buy=BUY, scripts=[],
title="卒業・卒園アルバムの写真の掲載回数チェック｜名簿と写真ごとに写っている人の一覧から、1人ずつの回数、載っていない子・少ない子、クラスごとの偏りを A4 に",
desc="卒業アルバム・卒園アルバム・部活や少年団の記念アルバムの編集に。名簿と「写真ごとに写っている人」の一覧を貼るだけで、1人ずつの掲載回数（集合写真は別に）、載っていない子・少ない子・多い子、クラスごとの平均、名簿にない名前の書き間違いの候補を A4 に。300円・買い切り、お試し版あり。",
lead="名簿と「写真ごとに写っている人」の一覧から、<b>1人ずつの掲載回数</b>と<b>載っていない子・少ない子</b>を数えます。",
demo_note="お試し版はすべての機能を使えて、数えるのは名簿の最初の15人まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 12mm;font-size:3.5mm;line-height:1.45}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:6mm}.hd span{font-size:3.6mm;color:#444}
.pg h3{font-size:4.2mm;margin:4mm 0 1.2mm;border-left:1.2mm solid #0f766e;padding-left:2mm}.nl{margin:0 0 1mm;font-size:3.6mm;max-height:34mm;overflow:hidden}
table.lt{width:100%;border-collapse:collapse;font-size:3.4mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1.1mm 1.4mm;text-align:left;vertical-align:top;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}table.lt th{background:#f1f1f1;white-space:normal}
table.ls th:nth-child(1){width:10mm}table.ls th:nth-child(2){width:22mm}table.ls th:nth-child(3){width:36mm}table.ls th:nth-child(4){width:11mm}table.ls th:nth-child(5){width:24mm}table.ls th:nth-child(6){width:11mm}table.ls th:nth-child(7){width:20mm}
table.ls tr.lo td{background:#fff1f2}table.ls td.n{font-weight:700}td.ids{font-size:2.9mm;color:#444}
.br{display:block;height:2.6mm;background:#f1f5f9;margin-top:.6mm}.br i{display:block;height:100%;background:#0f766e}
table.uk th:nth-child(1){width:40mm}table.uk th:nth-child(2){width:40mm}table.uk td{white-space:normal}
td.c{text-align:center!important}.sm{font-size:2.9mm;color:#444;margin-top:3mm}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:2mm;font-size:3.4mm}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. 名簿</h2>
<p class="note">1行に1人。見出しの行に「名前」と、あれば「番号」「ふりがな」「クラス」（組・学級・班）。名前だけを1列に並べても使えます。Excel から貼り付けるか、CSV を読み込みます。</p>
<textarea id="roster" rows="6" placeholder="番号,名前,ふりがな,クラス&#10;1,山田 太郎,やまだ たろう,さくら組&#10;2,佐藤 花子,さとう はなこ,さくら組"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="rfile" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 写真ごとに写っている人</h2>
<p class="note">1行に写真1枚。「写真の番号（ページ・場面）, 写っている人」。写っている人は「、」「・」で区切るか、列に分けます。名字だけ・下の名前だけ・ふりがな・「くん」「ちゃん」付きでも、名簿で1人に決まれば数えます（その書き方は画面でお知らせします）。3列目に「集合」と書いた写真は回数に入れず別に数えます。</p>
<textarea id="photos" rows="7" placeholder="写真,写っている人,種類&#10;P4 遠足,山田 太郎、佐藤花子、たろうくん,&#10;P6 運動会,佐藤、鈴木 一郎,&#10;P12 クラス写真,山田、佐藤、鈴木…,集合"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="pfile" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>3. 数え方</h2>
<div class="row"><label class="mf"><span>集合写真とみなす人数（0＝人数では決めない）</span><input id="group" type="number" min="0" value="10" style="width:7em"></label>
<label class="mf"><span>「少ない」の目安（空欄＝平均の半分）</span><input id="min" type="number" min="0" placeholder="例）3" style="width:9em"></label>
<label class="mf"><span>一覧の並び</span><select id="sort"><option value="roster">名簿の順</option><option value="few">回数の少ない順</option></select></label></div>
<div class="row"><label class="mf"><span>題名（空欄なら「アルバムの掲載回数」）</span><input id="title" style="width:18em" placeholder="例）2027年 卒園アルバム"></label></div>""",
run_label="掲載回数を数える",
result="""<div class="row noprint"><button id="printBtn">一覧を印刷する</button><button id="csvBtn" class="sub">CSV で保存</button><span class="note" id="count"></span></div>""",
intro="卒業アルバム・卒園アルバム・部活や少年団の記念アルバムを編集するときに、<b>だれが何回写っているか</b>を数えるツールです。名簿と「写真ごとに写っている人」の一覧を貼ると、1人ずつの<b>掲載回数</b>（集合写真は別に）、<b>載っていない子・少ない子・多い子</b>、<b>クラスごとの平均</b>を A4 にまとめ、写真の一覧の<b>名簿にない名前</b>には書き間違いの候補を出します。写真を選び直すたびに貼り直して、偏りが無くなるまで確かめられます。",
shot_alt="卒園アルバムの掲載回数のまとめの例。載っていない人・少ない人・多い人、クラスごとの平均、名簿にない名前の候補",
shots=[("screenshot-list.png", "1人ずつの掲載回数の一覧の例。回数の棒、集合写真の回数、少ない人の色分け、載っている写真の番号")],
when=["卒業アルバム・卒園アルバムの委員で、全員が同じくらい載っているかを確かめたい","「うちの子が1枚しか載っていない」と言われないように、印刷所に出す前に点検したい","写真の候補を選び直すたびに、少ない子を探すのに手で正の字を数えている","部活・少年団・教室の記念アルバムや卒業の記念動画の写真選びにも"],
can=["名簿（Excel からの貼り付け・CSV）の見出しから、名前・番号・ふりがな・クラスの列を自動で見分けます。名前だけの1列でも使えます","写真の一覧は1行に1枚。写っている人を「、」「・」で区切るか、列に分けます。見出しが無くても、最初の列が番号・場面なら写真の番号として読みます","名前の書き方のゆれ：空白の有無、全角・半角、カタカナとひらがな、髙と高・﨑と崎、「くん」「ちゃん」「さん」付き、名字だけ・下の名前だけ・ふりがなでも、名簿で1人に決まれば数えます（判断した書き方を画面でお知らせ）","名字だけで2人以上が当てはまるときは数えずに知らせ、名簿にない名前には書き間違いの候補（1文字違い）を出します","集合写真（種類の列に「集合」、または写っている人が決めた人数以上）は回数に入れず別に数えます","まとめ：載っていない人・少ない人（目安は自分で決めるか平均の半分）・多い人（平均の2倍以上で、平均より3回以上多い）、クラスごとの人数・平均・いちばん少ない回数・0回の人数","1人ずつの一覧（名簿の順か少ない順、回数の棒、載っている写真の番号）を A4 に印刷、CSV で保存。同じ写真に同じ人を2回書いても1回と数えます"],
cannot=["写真の画像から顔を見分けることはしません（だれが写っているかは一覧に書いてください）","写真の大きさ・顔の大きさ・写り方の違いは数えません（目安としてお使いください）","アルバムのページの割り付け・デザイン・印刷所への入稿はしません","名簿に同じ名前の人が2人いると区別できません（名前の後ろにクラスなどを付けてください）","インターネット上の写真の共有サービスとの連携はしません"],
faq=[("Excel の COUNTIF で数えるのとどう違いますか？","1つのセルに「、」で何人も書いてあると COUNTIF では数えにくく、名字だけ・「くん」付き・空白の有無などの書き方のゆれでも数がずれます。このツールは書き方のゆれを名簿で1人に決め、決められない名前と書き間違いの候補を知らせ、集合写真を分けて数えます。"),("写真の一覧はどう作ればいいですか？","候補の写真を見ながら、1行に「写真の番号（ページや場面の名前）, 写っている人」を書きます。Excel で1列目に番号、2列目以降に1人ずつでも、2列目に「、」で区切ってまとめて書いても構いません。"),("子どもの名前を入れても大丈夫ですか？","入力した名簿・写真の一覧はお使いのブラウザの中だけで処理し、どこにも送信・保存しません（数え方の設定だけをこのブラウザに保存します）。"),("スマホでも使えますか？","使えます。名簿と一覧の貼り付けと印刷はパソコンの方が楽です。")],
related='卒業式の呼名の台本は <a href="../komei-daihon/">卒業式の呼名の台本と読み方の確認表</a>、名簿の重複は <a href="../meibo-choufuku/">名簿の重複チェック</a>、謝恩会の席次は <a href="../sekiji-hyou/">席次表の作成</a>、記念品の集金は <a href="../warikan-keisha/">傾斜つき割り勘と集金表</a> にあります。'))
