#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/7sY4gA8WQba32fy9oq1gs1a"
build(dict(slug="oudanmaku", name="横断幕・垂れ幕・1文字1枚の掲示を A4 で印刷", price=500, limit=1, buy=BUY, scripts=["tate.js"],
title="横断幕・垂れ幕を家庭の A4 プリンターで印刷｜貼り合わせで最大2m超・縦書き・1文字1枚（卒業式・歓迎・新年会）",
desc="「祝 ご卒業」「歓迎」などの文字を入れるだけで、横断幕・垂れ幕を A4 の貼り合わせで印刷。紙の枚数（横12枚・4段まで）に合わせて文字の大きさは自動、縦書きの垂れ幕、1文字1枚の掲示、白抜き・縁取り（インク少なめ）にも対応。全体図と貼る順番つき。500円・買い切り、お試し版あり。",
lead="文字を入れて紙の枚数を選ぶだけで、<b>横断幕・垂れ幕・1文字1枚の掲示</b>を、ふつうの A4 プリンターで印刷できる形に分けます。",
demo_note="お試し版はすべての機能を使えますが、印刷するどのページにも「お試し版」の文字が入ります。",
css=""".bn{position:relative;overflow:hidden;color:#111}.gl{position:absolute;display:flex;align-items:center;justify-content:center;line-height:1;white-space:nowrap;font-weight:800}.gl,.one,.ov span{paint-order:stroke fill}.gl.v{writing-mode:vertical-rl;text-orientation:upright}
.fr{position:absolute;border-style:solid}
.tile{position:absolute;inset:0;overflow:hidden}.win{position:absolute;left:10mm;top:9.7mm;width:190mm;height:277mm;overflow:hidden;background:#fff}
.one{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;line-height:1;font-weight:800;white-space:nowrap}
.hole{position:absolute;width:5mm;height:5mm;margin:-2.5mm 0 0 -2.5mm;border:.3mm dashed #888;border-radius:50%;background:#fff}
.m{position:absolute;width:0;height:6mm;border-left:.2mm solid #888}.m.h{width:6mm;height:0;border-left:0;border-top:.2mm solid #888}
.tn{position:absolute;left:14mm;right:14mm;bottom:2.4mm;font:2.8mm/1.3 sans-serif;color:#666;text-align:center;white-space:nowrap;overflow:hidden}
.oh{position:absolute;left:15mm;top:14mm;right:15mm;font:5mm/1.4 sans-serif;white-space:nowrap}.ohs{position:absolute;left:15mm;top:22mm;right:15mm;font:3.4mm/1.5 sans-serif;color:#444}
.ov{position:absolute;left:15mm;right:15mm;top:34mm}.ovb{position:absolute;top:34mm;outline:.3mm solid #666;overflow:hidden}.ovh{position:absolute;left:15mm;right:15mm;bottom:40mm;font:3.6mm/1.6 sans-serif}.ovh ol{margin:0;padding-left:6mm}
.gx{position:absolute;border-left:.3mm dashed #e11d48}.gy{position:absolute;border-top:.3mm dashed #e11d48}.gn{position:absolute;transform:translate(-50%,-50%);font:700 4.4mm/1 sans-serif;color:#e11d48;background:rgba(255,255,255,.85);padding:.6mm 1.4mm;border-radius:1mm}
.ovn{position:absolute;left:15mm;right:15mm;bottom:20mm;font:3.4mm/1.6 sans-serif;color:#444}
.wm{position:absolute;font:700 16mm/1 sans-serif;color:rgba(120,120,120,.22);transform:rotate(-24deg);white-space:nowrap;pointer-events:none}
.how{font-size:14px}
""",
form="""<h2>1. 文字</h2>
<div class="row"><label class="mf"><span>文例（選ぶと下の文字と形が入れ替わります）</span><select id="tpl"></select></label></div>
<label class="mf"><span>幕に入れる文字（1行が1行・縦書きでは1列。4行まで。字の間をあけたいところは空白を入れます）</span><textarea id="text" rows="3" placeholder="例）祝　ご卒業&#10;　　令和8年度 卒業生のみなさん"></textarea></label>
<h2>2. 形と大きさ</h2>
<div class="row"><label class="mf"><span>形</span><select id="shape"><option value="yoko">横断幕（横書き）</option><option value="tate">垂れ幕（縦書き）</option><option value="hitomoji">1文字1枚</option></select></label>
<span id="sizeRow" class="row" style="margin:0"><label class="mf"><span>横に並べる紙</span><select id="cols"></select></label><label class="mf"><span>縦に重ねる紙</span><select id="rows"></select></label></span>
<label class="mf"><span>書体</span><select id="font"><option value="gothic">ゴシック体（太字）</option><option value="mincho">明朝体</option></select></label>
<label class="mf"><span>色</span><select id="style"><option value="k">黒い字・白い地</option><option value="r">赤い字・白い地</option><option value="n">紺の字・白い地</option><option value="g">緑の字・白い地</option><option value="o">黒の縁取り（中は白。インク少なめ）</option><option value="or">赤の縁取り（中は白。インク少なめ）</option><option value="wr">白抜き・赤い地</option><option value="wn">白抜き・紺の地</option><option value="wg">白抜き・緑の地</option><option value="wk">白抜き・黒い地</option></select></label></div>
<div class="row"><label id="subLab"><input type="checkbox" id="sub" checked> 2行目から小さく</label><label id="spreadLab"><input type="checkbox" id="spread" checked> 1行目の字の間を広げて紙いっぱいに</label><label><input type="checkbox" id="frame"> 外枠の線</label><label id="holeLab"><input type="checkbox" id="holes"> ひもを通す穴の印</label><label><input type="checkbox" id="overview" checked> 1ページ目に全体図と貼る順番</label></div>
<p class="note">見た目の設定だけ、このブラウザに保存されます。入れた文字は保存しません。紙はすべて A4 縦で、1枚に 19 × 27.7 cm を印刷します（まわりの白い余白は切り落とします）。</p>""",
run_label="幕を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1ページ目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>
<div class="noprint" id="howBox"></div>""",
intro="卒業式・入学式の「祝 ご卒業」、新入生や来客の「歓迎」、新年会や総会の会場の案内、大会の応援などの<b>横断幕・垂れ幕</b>を、家庭や学校・職場の <b>A4 プリンターで印刷して貼り合わせて作る</b>ツールです。文字を入れて紙の枚数を選ぶと、文字の大きさを自動で決め、1枚ずつに分けて、切る位置の印と貼る順番の番号を入れます。",
shot_alt="横断幕の全体図の例。A4 6枚の区切りと貼る順番の番号",
shots=[("screenshot-tile.png", "印刷する1枚の例。四すみの線の印で切り、番号の順に突き合わせて貼る"), ("screenshot-one.png", "1文字1枚の例。字を紙いっぱいに大きく")],
when=["卒業式・謝恩会・入学式で「祝 ご卒業」「歓迎」の幕を張りたいが、業者に頼むほどではない（1回だけ使う・すぐ欲しい）","新年会・総会・説明会の会場の入口に、遠くから読める大きな案内を出したい","部活・スポーツ少年団の大会で、応援の横断幕や出場の垂れ幕を作りたい","教室の黒板や壁に「おめでとう」を1文字ずつ大きく貼りたい","手書きでは字の大きさや間がそろわない"],
can=["<b>横断幕（横書き）</b>：A4 を横に1〜12枚、縦に1〜4段。最大で約 2.3 m × 1.1 m。1段6枚で約 114 × 28 cm です","<b>垂れ幕（縦書き）</b>：縦書きで、数字は漢数字に直します（「第50回」→「第五十回」）","<b>1文字1枚</b>：1文字を A4 1枚いっぱいに。空白を入れると、何も書かない紙で字の間をあけます。ひもを通す穴の印も入れられます","<b>文字の大きさは自動</b>：紙の枚数と行の数から、入るいちばん大きな大きさにします。1行目の字の間を広げて幅いっぱいにする設定、2行目からを小さくする設定もあります","<b>色</b>：黒・赤・紺・緑の字、白抜き（地に色）、縁取りだけ（インクを節約）","<b>全体図と貼る順番</b>：1ページ目に仕上がりの全体と紙の区切り、番号が入ります。どの紙にも、切る位置の印と「上から1段目・左から2枚目」が入ります","文例：卒業・入学の歓迎・新年会の会場・大会出場・応援・受付・謹賀新年"],
cannot=["布や防水の素材には印刷できません。紙の幕なので、屋外で雨や風に当たる場所には向きません（透明のテープで表面を覆うと少し強くなります）","写真・校章・ロゴ・イラストは入れられません。文字だけです","紙を切って貼り合わせる作業は必要です。まわりの白い余白を切り落とすため、1枚あたり 19 × 27.7 cm を使います","筆で書いたような書体は入っていません（お使いのパソコンのゴシック体・明朝体で印刷します）","プリンターの「ポスター印刷（拡大して分けて印刷）」の機能や、表計算ソフトでも、手間をかければ同じような印刷ができます。このツールは、文字の大きさの調整・縦書き・切る印と順番を自動で行う点が違います"],
faq=[("どのくらいの大きさにできますか？","A4 を横に12枚、縦に4段まで並べられます。横12枚で幅約 2.3 m、4段で高さ約 1.1 m です。紙の枚数が多いほど、切って貼る手間も増えます。"),("インクが心配です。","黒い字・白い地なら、字の部分だけにインクを使います。さらに減らしたいときは「縁取り」を選ぶと、字の中が白になります。地に色を付ける「白抜き」は、インクを多く使います。"),("スマートフォンだけで使えますか？","作成と確認はできます。印刷は、倍率 100%（実際のサイズ）を選べるパソコンをおすすめします。"),("貼り合わせるときのコツは？","四すみの線の印にそって白い余白を切り落とし、番号の順に、すき間なく突き合わせて裏からテープで留めます。大きいものは、裏に新聞紙や模造紙を貼ると丈夫になります。")],
related='項目の多い式次第は <a href="../shiki-shidai/">式次第の印刷</a>、手持ちの PDF を大きく印刷する無料の方法は <a href="../guide/a4-hariawase-insatsu.html">A4 の貼り合わせ印刷のガイド</a>、式典の賞状は <a href="../shoujou/">賞状・修了証の名前入れ</a>、宴会の席は <a href="../sekiji-hyou/">席次表の作成</a> があります。'))
