#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
build(dict(slug="shiken-fuda", name="試験会場の番号札と教室割の掲示", price=300, limit=8, buy="https://buy.stripe.com/cNi4gA8WQ2DxcUc0RU1gs16",
title="受験番号の机の札・教室割の掲示をまとめて印刷（模試・検定・塾の試験会場）",
desc="教室ごとの受験番号の範囲を入れるだけで、机に貼る番号札、教室割の掲示、教室の入口の掲示、受付の確認表を A4 でまとめて印刷。欠番を飛ばす、切って重ねると番号順になる並べ方に対応。塾の模試・検定・採用試験・講習会の会場の準備に。300円・買い切り、お試し版あり。",
lead="教室と受験番号の範囲を入れると、<b>机の番号札・教室割の掲示・入口の掲示・受付の確認表</b>をまとめて印刷できます。",
demo_note="お試し版はすべての機能を使えて、作れるのは最初の1教室・8番号分までです。",
css=""".tg{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;overflow:hidden;line-height:1.2;white-space:nowrap}
.tg.cut{outline:.1mm dashed #b6bcc4;outline-offset:-.05mm}.no{font-weight:700;line-height:1.08;font-family:"Helvetica Neue",Arial,"Noto Sans JP",sans-serif;margin:auto}
.sh{position:absolute;inset:0;padding:14mm 14mm 10mm;overflow:hidden;text-align:center}.t1{font-weight:700;line-height:1.3}.t2{font-size:6mm;margin:2mm 0 6mm;min-height:8mm}
.al{border-collapse:collapse;width:100%}.al th,.al td{border:.3mm solid #333;padding:2mm;height:15mm;line-height:1.15;white-space:nowrap}.al th{font-size:5mm;background:#f1f3f5;height:9mm}.al td:first-child{font-weight:700}
.dr{display:flex;flex-direction:column;align-items:center}.rm{font-weight:700;line-height:1.2;white-space:nowrap;margin:8mm 0 10mm}.lb2{font-size:9mm}.rg{font-weight:700;line-height:1.15;white-space:nowrap;margin:4mm 0 auto;font-family:"Helvetica Neue",Arial,"Noto Sans JP",sans-serif}.ar{font-size:.5em;line-height:1.1}.dr .t2{font-size:8mm;min-height:11mm}
.ck{text-align:left;padding:10mm 12mm}.t3{font-size:6mm;line-height:1.3}.t4{font-size:3.6mm;margin:1mm 0 3mm;white-space:nowrap}
.cg{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(25,9.9mm);grid-auto-flow:column;column-gap:4mm}.cc{display:flex;align-items:center;gap:3mm;border-bottom:.15mm solid #bbb;white-space:nowrap}.cc i{width:5.5mm;height:5.5mm;border:.3mm solid #333;flex:none}
""",
form="""<h2>1. 教室と番号</h2>
<textarea id="rooms" rows="6" placeholder="1行に1教室。教室,始めの番号,終わりの番号,場所 の順（場所は無くてもかまいません）&#10;例）第1教室,1001,1030,本館 2階&#10;人数で割り当てるとき：第1教室,30（続きの番号を順に割り当てます）"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label>
<label class="mf"><span>人数で割り当てるときの始めの番号</span><input id="first" value="1001" style="width:8em"></label>
<label class="mf"><span>欠番（札を作らない番号）</span><input id="skip" style="width:15em" placeholder="例：1007、1040-1041"></label></div>
<h2>2. 書くこと</h2>
<div class="row"><label class="mf"><span>試験・催しの名前</span><input id="title" style="width:20em" placeholder="例：冬の公開模試"></label>
<label class="mf"><span>番号の呼び方</span><input id="label" value="受験番号" style="width:8em"></label></div>
<h2>3. 作るもの</h2>
<div class="row"><label><input type="checkbox" id="kAll" checked> 教室割の掲示（全教室の一覧）</label><label><input type="checkbox" id="kDoor" checked> 教室の入口の掲示（1教室1枚）</label><label><input type="checkbox" id="kTag" checked> 机の番号札</label><label><input type="checkbox" id="kCheck" checked> 受付・出欠の確認表</label></div>
<div class="row">
<label class="mf"><span>番号札の大きさ（切った後）</span><select id="size"><option value="2">2枚（210×148mm）</option><option value="4">4枚（105×148mm）</option><option value="8" selected>8枚（105×74mm）</option><option value="10">10枚（105×59mm）</option><option value="18">18枚（70×49mm）</option><option value="24">24枚（70×37mm）</option></select></label>
<label class="mf"><span>番号札の並べ方</span><select id="order"><option value="stack">切って重ねると番号順</option><option value="page">ページごとに番号順</option></select></label>
<label><input type="checkbox" id="showRoom" checked> 札に教室の名前を入れる</label><label><input type="checkbox" id="showTitle"> 札に試験の名前を入れる</label><label><input type="checkbox" id="cut" checked> 切り取り線を印刷する</label>
</div>
<p class="note">試験の名前と見た目の設定だけ、このブラウザに保存されます。</p>""",
run_label="まとめて作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="塾の模試・検定・資格試験・採用試験などの<b>会場の準備</b>に使う紙を、教室と受験番号の範囲からまとめて作るツールです。机に貼る番号札、玄関に貼る教室割、教室の入口の掲示、受付の確認表が、同じ番号でそろいます。",
shot_alt="教室割の掲示の例。受験番号の範囲・教室・場所の一覧",
shots=[("screenshot-tags.png", "机に貼る番号札の例。A4 に8枚、番号を大きく、教室の名前つき")],
when=["模試や検定の会場を引き受けて、机の番号札を人数分作らなければならない","教室割の掲示と、教室の入口の紙を、番号を打ち直して1枚ずつ作っている","欠番が出て、番号札と受付の表を直すのに手間がかかる","番号札を切った後、番号順に並べ直すのが大変"],
can=["<b>4種類を一度に</b>：教室割の掲示（全教室の一覧）、教室の入口の掲示（1教室1枚）、机の番号札、受付・出欠の確認表。要るものだけ選べます","<b>番号の割り当て</b>：教室ごとに始めと終わりの番号を入れるか、人数だけ入れて続きの番号を順に割り当てられます。A1001、001 のような頭の文字や桁数もそのまま使えます","<b>欠番を飛ばす</b>：「1007、1040-1041」のように入れると、番号札・人数・確認表から外します","<b>間違いのお知らせ</b>：ほかの教室と番号が重なっている所、始めと終わりが逆の所を知らせます","<b>番号札</b>：A4 に 2・4・8・10・18・24枚。番号の大きさは札に合わせて自動で決まります。切って重ねると番号順になる並べ方を選べます","番号の呼び方は「受付番号」「整理番号」などに変えられ、研修・講習会・検診などの会場にも使えます"],
cannot=["番号だけの札です。<b>名前入りの札</b>は <a href=\"../nafuda/\">名札・席札の一括印刷</a> をお使いください","教室の中の席の並び（どの机がどの番号か）の図は作りません。<a href=\"../zaseki-hyou/\">座席表の作成</a> をお使いください","写真つきの受験票や、申し込みの受け付けはできません","シール用紙の切れ目には合わせていません。紙に印刷して切り、テープなどで貼ってください","用紙は A4・縦だけです。1つの教室は3,000番号まで","主催者が札や掲示の書き方を決めている試験では、その決まりに従ってください"],
faq=[("無料のテンプレートとどこが違いますか？","番号札だけなら、表計算ソフトの無料のテンプレートでも作れます。このツールは、教室割・入口の掲示・番号札・確認表を1回の入力で同じ番号にそろえることと、欠番を全部に反映することが違いです。"),("「切って重ねると番号順」とは何ですか？","全部のページを重ねたまま切ると、左上の束、その右の束…の順に重ねるだけで番号順になる並べ方です。教室ごとに分かれます。"),("スマートフォンでも使えますか？","作成と確認はできます。印刷は倍率 100% を選べるパソコンをおすすめします。")],
related='受験する側の併願校の日程の整理は <a href="../juken-nittei/">受験の日程表</a>、席の図は <a href="../zaseki-hyou/">座席表の作成</a>、半券つきの番号の券は <a href="../renban-ticket/">連番つき抽選券・食券の印刷</a>、講習会の日程は <a href="../koushu-nittei/">講習会の受講日程表</a> があります。'))
