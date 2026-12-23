#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/3cI28s1uo4LF1budEG1gs1k"
build(dict(slug="pochi-bukuro", name="ポチ袋の名入れ印刷（お年玉袋・宛名と差出人入り）", price=300, limit=2, buy=BUY, scripts=["tate.js"],
title="ポチ袋の名入れ印刷｜お年玉袋に子どもの名前と差出人を入れて A4 に2枚ずつ",
desc="お年玉・お祝い・心付けのポチ袋を、宛名（〇〇ちゃんへ）・差出人・金額・表書きを縦書きで入れて、切り取り線と折り線つきの展開図で A4 に2枚ずつ印刷。孫・甥・姪など何人分も一覧から一度に作れます。水玉・市松・青海波の柄と6色。300円・買い切り、お試し版あり。",
lead="<b>ポチ袋</b>（お年玉袋）の展開図に、<b>宛名</b>・<b>差出人</b>・<b>金額</b>・<b>表書き</b>を縦書きで入れて印刷します。切り取って折り、のりで貼れば完成です。",
demo_note="お試し版はすべての機能を使えて、作れるのは2枚まで、ポチ袋の表に「お試し版」の文字が入ります。",
css=""".pb{position:absolute;overflow:hidden}
.vc{position:absolute;writing-mode:vertical-rl;text-orientation:mixed;line-height:1;letter-spacing:0;white-space:nowrap;color:#111}
.vc.om{font-weight:700}
.wm{position:absolute;top:58mm;text-align:center;color:rgba(200,16,46,.35);font-weight:700;font-size:9mm;transform:rotate(-30deg);font-family:sans-serif;pointer-events:none}
""",
form="""<h2>1. 宛名・差出人（1枚だけ作るとき）</h2>
<div class="row"><label class="mf"><span>宛名（表の右上）</span><input id="to" placeholder="例）はるとくんへ" style="width:12em"></label>
<label class="mf"><span>差出人（裏の左下）</span><input id="from" placeholder="例）おばあちゃんより" style="width:12em"></label>
<label class="mf"><span>金額（裏の右上・空欄なら入れない）</span><input id="kin" placeholder="例）3000" style="width:8em" inputmode="numeric"></label></div>
<details><summary>何人分も一度に作る（一覧から）</summary>
<p class="note">1行に1枚「宛名,差出人,金額,表書き」。金額・表書きは省けます（表書きは下の設定）。Excel からの貼り付け（タブ区切り）もできます。ここに入れると、上の宛名・差出人は使いません。</p>
<textarea id="list" rows="5" placeholder="はるとくんへ,おじいちゃんより,3000&#10;さくらちゃんへ,おじいちゃんより,5000&#10;けんたくんへ,山田より,,お祝い"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div></details>
<h2>2. 表書き・柄</h2>
<div class="row"><label class="mf"><span>表書き</span><select id="omoteDef"></select></label>
<label class="mf"><span>色</span><select id="theme"></select></label>
<label class="mf"><span>柄</span><select id="pat"></select></label>
<label class="mf"><span>書体（端末に入っているもの）</span><select id="font"><option value="mincho">明朝体</option><option value="maru">丸ゴシック体</option><option value="kyokasho">教科書体（Windows など）</option></select></label></div>
<div class="row"><label class="mf"><span>大きさ</span><select id="size"></select></label>
<label class="mf"><span>枚数（1人あたり）</span><input id="copies" value="1" style="width:4em" inputmode="numeric"></label></div>
<p class="note">設定だけ、このブラウザに保存されます。宛名・差出人・金額は保存しません。</p>""",
run_label="ポチ袋を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1ページ目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>
<p class="note noprint">作り方：外側の実線で切り取り、<b>印刷した面が外側になるように</b>点線で折ります。①表と裏の間の点線で折る ②左の細いのりしろを内側に折って貼る ③下の底を裏側に折って貼る ④お札を入れて上のふたを裏側に折る（シールや、のりで留めます）。</p>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」、「背景のグラフィック」をオンに。まず1ページ目を普通紙に印刷して、大きさを確かめてください。",
intro="お年玉・お祝い・お礼・心付けを入れる<b>ポチ袋</b>を、<b>宛名</b>（〇〇ちゃんへ）・<b>差出人</b>（〇〇より）・<b>金額</b>・<b>表書き</b>（お年玉・おとしだま・お祝い・寸志など）を縦書きで入れて印刷するツールです。切り取り線と折り線のついた<b>展開図</b>で、A4 に2枚ずつ。孫・甥・姪など何人分も、一覧を貼り付ければ一度に作れます。",
shot_alt="A4 にポチ袋の展開図が2枚。表に「おとしだま」と宛名、裏に差出人と金額、水玉の柄",
shots=[("screenshot-patterns.png", "青海波の青のお年玉袋と、墨の無地の寸志・心付けの袋（大きめ）の例")],
when=["お正月に、孫・甥・姪など何人もの子どもにお年玉を渡す（袋に名前を書く手間を省きたい）","ポチ袋を買い忘れた・足りなくなった（家のプリンターですぐ作りたい）","新年会・忘年会の寸志や、お店・旅館の心付けの袋をそろえたい","入学・卒業・誕生日の小さなお祝いに、名前入りの袋を作りたい"],
can=["<b>宛名</b>（表の右上）・<b>差出人</b>（裏の左下）・<b>金額</b>（裏の右上。「3000」は「金三千円」に直します）を縦書きで","<b>表書き</b>：お年玉・おとしだま・御年玉・お祝い・御祝・おこづかい・お礼・御礼・寸志・心付け・ありがとう・おめでとう","<b>一覧</b>（宛名,差出人,金額,表書き）を貼り付けて、何人分も一度に。CSV・Excel からの貼り付けも","柄は<b>水玉・市松・青海波・無地</b>、色は赤・桃・金茶・青・緑・墨","大きさは<b>標準</b>（仕上がり 幅64×高さ100mm、千円札を三つ折り）と<b>大きめ</b>（幅86×高さ100mm、お札を二つ折り）。どちらも A4 に2枚","切り取り線（実線）と折り線（点線）、のりしろ・底・ふたつき。文字の大きさは名前の長さに合わせて自動"],
cannot=["市販のポチ袋（既製品）への印刷はしません。白い A4 の紙に、展開図ごと印刷します","切り取り・折り・のり付けは手作業です（作り方は画面に出ます）","キャラクター・干支の絵柄は入っていません（柄は水玉・市松・青海波・無地）","お金を入れる正式なのし袋（祝儀袋・香典袋）の代わりにはなりません。小さな金額の袋です","毛筆の手書きの文字ではありません。書体は端末に入っているものを使います"],
faq=[("無料のポチ袋のテンプレートとどう違いますか？","無料の展開図のテンプレートもあります。このツールは、宛名・差出人・金額を入れた袋を、何人分も一覧から一度に作る手間を省くためのものです。名前の長さに合わせて文字の大きさを自動で合わせます。"),("どの紙に印刷すればよいですか？","普通の白い A4 のコピー用紙で作れます。少し厚めの上質紙だと、しっかりした袋になります。プリンターの対応する紙をお使いください。"),("お札は何枚入りますか？","標準の大きさは、千円札を三つ折りにして数枚、大きめは二つ折りにして数枚が目安です。たくさん入れると破れやすくなります。")],
related='のし紙は <a href="../noshi-gami/">のし紙の名入れ印刷</a>、はがきの宛名は <a href="../atena-hagaki/">はがきの宛名印刷（縦書き）</a>、新年会の景品の抽選には <a href="../bingo-card/">ビンゴカードの印刷</a> があります。'))
