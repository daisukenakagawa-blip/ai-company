#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/aFa00kb4Yemf5rK7gi1gs1i"
build(dict(slug="bingo-card", name="ビンゴカードの印刷（数字・言葉）", price=300, limit=3, buy=BUY,
title="ビンゴカードの印刷（数字・言葉）｜新年会・授業・子ども会の人数分を、全部違う並びで A4 に",
desc="新年会・歓送迎会・授業の英単語や漢字・子ども会のビンゴのカードを、人数分すべて違う並びで作って A4 に1・2・4枚ずつ印刷。数字（1〜75 の B・I・N・G・O）でも、好きな言葉の一覧でも。3×3・4×4・5×5、真ん中の FREE、カードの番号、読み上げ用のチェック表と、抽選の道具の代わりの読み上げる順番の表つき。300円・買い切り、お試し版あり。",
lead="人数分の<b>ビンゴカード</b>を、<b>全部違う並び</b>で作って A4 に印刷します。<b>数字</b>でも<b>好きな言葉</b>（英単語・名前・くだもの など）でも作れます。",
demo_note="お試し版はすべての機能を使えて、作れるカードは3枚までです。",
css=""".pg{position:absolute;inset:0;padding:12mm 14mm}
.cards{display:flex;flex-wrap:wrap;align-content:flex-start;justify-content:space-between}.cards.c1,.cards.c2{flex-direction:column;align-items:center}
.slot{display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}.slot.cut{outline:.25mm dashed #aaa;outline-offset:-.2mm}
.tt{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:2mm;white-space:nowrap}.tt b{overflow:hidden}.tt .no{font-size:3.2mm;color:#444;font-family:"Helvetica Neue",Arial,sans-serif}
table{border-collapse:collapse;table-layout:fixed}.bg td,.bg th{border:.5mm solid #111;text-align:center;vertical-align:middle;padding:0;overflow:hidden;white-space:nowrap}.bg th{background:#0f766e;color:#fff;font-family:"Helvetica Neue",Arial,sans-serif}.bg td span{display:inline-block;font-weight:700}.bg td .fr{color:#0f766e;letter-spacing:.05em}
.bg td{font-family:"Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP",sans-serif}
.hd{border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:4mm;display:flex;justify-content:space-between;align-items:baseline;white-space:nowrap}.hd b{font-size:5.5mm;overflow:hidden}.hd span{font-size:3.2mm;color:#444}
.ck,.od{width:182mm}.ck td,.od td{border:.25mm solid #999;height:9.6mm;white-space:nowrap;overflow:hidden;padding:0 1.2mm}.ck i{font-style:normal;font-size:4mm;margin-right:1.5mm;color:#666}.od td{height:8.8mm}.od em{display:inline-block;width:10mm;font-style:normal;font-size:3mm;color:#666}
""",
form="""<h2>1. カードの中身</h2>
<div class="row"><label class="mf"><span>種類</span><select id="mode"><option value="num">数字</option><option value="word">言葉の一覧</option></select></label>
<label class="mf"><span>マスの数</span><select id="size"><option value="5">5×5</option><option value="4">4×4</option><option value="3">3×3</option></select></label>
<label class="mf" id="maxBox"><span>数字の範囲（1〜）</span><input id="max" value="75" style="width:5em" inputmode="numeric"></label>
<label><input type="checkbox" id="free" checked> 真ん中を FREE にする（5×5・3×3）</label></div>
<div id="wordsBox" style="display:none"><textarea id="words" rows="8" placeholder="1行に1つ（カンマ・読点で区切っても可）&#10;例）apple&#10;例）たなか さん"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<p class="note">マスの数より多めに（目安は1.5倍以上）入れると、カードごとの違いが大きくなります。</p></div>
<h2>2. 枚数と印刷</h2>
<div class="row"><label class="mf"><span>カードの枚数</span><input id="count" value="30" style="width:5em" inputmode="numeric"></label>
<label class="mf"><span>A4 1枚に</span><select id="per"><option value="1">1枚（大きく）</option><option value="2" selected>2枚</option><option value="4">4枚</option></select></label>
<label class="mf"><span>カードの見出し</span><input id="title" value="ビンゴ" style="width:12em"></label>
<label class="mf"><span>合言葉（同じなら同じカードを作り直せます）</span><span style="display:flex;gap:6px"><input id="seed" style="width:7em"><button type="button" id="newSeed" class="sub">変える</button></span></label></div>
<div class="row"><label><input type="checkbox" id="kCall" checked> 読み上げ用のチェック表</label><label><input type="checkbox" id="kOrder"> 読み上げる順番の表（抽選の道具の代わり）</label></div>
<p class="note">設定だけ、このブラウザに保存されます。言葉の一覧は保存しません。</p>""",
run_label="カードを作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="新年会・歓送迎会・授業・子ども会などで使う<b>ビンゴカード</b>を、人数分<b>すべて違う並び</b>で作り、A4 に1・2・4枚ずつ印刷するツールです。<b>数字</b>（5×5 なら B＝1〜15 … O＝61〜75）でも、<b>好きな言葉の一覧</b>（英単語・漢字・社員やクラスの名前・くだもの など）でも作れます。読み上げ用のチェック表と、抽選の道具が無いときの読み上げる順番の表も付けられます。",
shot_alt="言葉のビンゴカードの例。4×4 のマスに、くだものの名前がカードごとに違う並びで入り、見出しとカードの番号つき",
shots=[("screenshot-num.png", "数字のビンゴカードの例。5×5・B I N G O の見出し・真ん中は FREE")],
when=["新年会・忘年会・歓送迎会のビンゴを、参加者の人数分だけ用意したい","授業で英単語・漢字・都道府県のビンゴをしたい（クラスの人数分）","社員やクラスの名前でビンゴをして、顔と名前を覚えるきっかけにしたい","子ども会・地域の行事で、抽選の道具が無くてもビンゴをしたい"],
can=["<b>全部違う並び</b>のカードを1〜300枚（同じ並びのカードは作りません）","<b>数字</b>：1〜75（範囲は変えられます）。5×5 は列ごとに B・I・N・G・O の範囲から選びます","<b>言葉</b>：一覧を貼り付けるだけ。長い言葉は2行に分けて、マスに収まる大きさにします","3×3・4×4・5×5、真ん中の FREE、カードの番号（No.001〜）、見出し","A4 に1枚（大きく）・2枚・4枚。切り取り線つき","<b>読み上げ用のチェック表</b>と、<b>読み上げる順番の表</b>（抽選の道具の代わり）","<b>合言葉</b>を同じにすれば、同じカードをあとで作り直して印刷できます"],
cannot=["当たりの判定・景品の管理・画面での抽選の演出はしません","写真や絵をマスに入れることはできません（文字だけです）","1枚のカードに同じ言葉を2回入れることはしません","オンラインで配るカード（スマホの画面で遊ぶビンゴ）ではありません。紙に印刷して使います"],
faq=[("人数分すべて違うカードになりますか？","はい。同じ並びのカードは作りません。ただし言葉の数がマスの数とほぼ同じだと、どのカードにも同じ言葉が並ぶため、同時にビンゴが出やすくなります。言葉はマスの数の1.5倍以上がおすすめです。"),("抽選の道具（ビンゴマシン）がありません","「読み上げる順番の表」を付けると、上から順に読み上げるだけで抽選の代わりになります。読み上げたものは「読み上げ用のチェック表」に印を付けてください。"),("無料のビンゴカードとどう違いますか？","数字のカードだけなら無料のものもあります。このツールは、好きな言葉の一覧で人数分の違う並びを作ること、1枚に2・4枚の割り付け、読み上げ用の表を一度に作る手間を省くためのものです。")],
related='新年会の寸志・心付けの袋は <a href="../pochi-bukuro/">ポチ袋の名入れ印刷</a>、抽選券・食券の番号入りの印刷は <a href="../renban-ticket/">連番つき抽選券・食券の印刷</a>、班分けは <a href="../han-wake/">班分け・グループ分け</a>、総当たりの対戦表は <a href="../taisen-hyou/">総当たりの対戦表づくり</a> があります。'))
