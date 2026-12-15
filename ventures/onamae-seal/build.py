#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
build(dict(slug="onamae-seal", name="入園・入学のお名前シール印刷", price=500, limit=2, buy="https://buy.stripe.com/14AaEYflece7cUc4461gs11",
title="お名前シールを自宅で印刷（入園・入学・算数セット）A4 のシール用紙に大小まとめて",
desc="名前を入れるだけで、かばん用の特大から算数セット用の極小まで、6種類の大きさのお名前シールを A4 のシール用紙にまとめて並べて印刷。大きさごとの枚数、ひらがな・漢字、組の名前、マークと色を選べ、兄弟姉妹や組の全員分も一度に作れます。500円・買い切り、お試し版あり。",
lead="名前を入れると、<b>かばん用の特大から算数セット用の極小まで6種類の大きさ</b>のお名前シールを、A4 のシール用紙に並べて印刷できます。",
demo_note="お試し版はすべての機能を使えて、作れるのは1人分・大きさごとに2枚までです。",
css=""".lb{position:absolute;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff}
.lb.cut{outline:.1mm dashed #b6bcc4;outline-offset:-.05mm}
.tx{text-align:center;line-height:1.12;white-space:nowrap;min-width:0}.mn{font-weight:700}.sb{color:#333}
.mk{flex:none}
.maru .sheet{font-family:"Hiragino Maru Gothic ProN","BIZ UDGothic","Yu Gothic","Noto Sans JP",sans-serif}
.gothic .sheet{font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif}
.kyoukasho .sheet{font-family:"YuKyokasho","UD デジタル 教科書体 NK-R","UD Digi Kyokasho NK-R","Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif}
#sizes{border-collapse:collapse;font-size:14px}#sizes th,#sizes td{border-bottom:1px solid var(--line);padding:5px 8px;text-align:left}#sizes .sz{white-space:nowrap}
@media print{.lb.cut{outline-color:#c3c8ce}}
""",
form="""<h2>1. 名前</h2>
<textarea id="kids" rows="4" placeholder="1行に1人。名前,ひらがな,組 の順（ひらがなと組は無くてもかまいません）&#10;例）山田 さくら,やまだ さくら,1ねん2くみ&#10;例）山田 はると,やまだ はると,ひよこぐみ"></textarea>
<div class="row"><label class="mf"><span>名簿のファイル（CSV・テキスト。組の全員分を作るとき）</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 大きさと枚数（1人あたり）</h2>
<div class="tblw"><table id="sizes"><tbody id="sizeRows"></tbody></table></div>
<h2>3. 見た目</h2>
<div class="row">
<label class="mf"><span>文字</span><select id="style"><option value="kana">ひらがな</option><option value="both">漢字＋ふりがな（特大・大・中）、ほかはひらがな</option><option value="kanji">漢字</option></select></label>
<label class="mf"><span>マーク</span><select id="mark"><option>なし</option><option>星</option><option>ハート</option><option>花</option><option>さかな</option><option>くるま</option><option>葉っぱ</option></select></label>
<label class="mf"><span>マークの色</span><select id="color"><option value="#e0567a">ピンク</option><option value="#2f7fd1">青</option><option value="#2f9e62">緑</option><option value="#e08a1e">オレンジ</option><option value="#7a5cc0">むらさき</option><option value="#333333">黒</option></select></label>
<label class="mf"><span>書体</span><select id="font"><option value="maru">丸ゴシック</option><option value="gothic">ゴシック</option><option value="kyoukasho">教科書体</option></select></label>
<label><input type="checkbox" id="showCls" checked> 特大・大に組を入れる</label>
<label><input type="checkbox" id="given"> 小・細長・極小は下の名前だけにする</label>
<label><input type="checkbox" id="cut" checked> 切り取り線を印刷する</label>
</div>
<p class="note">名前は保存しません（枚数と見た目の設定だけ、このブラウザに保存されます）。丸ゴシック・教科書体は、お使いの端末に入っていないときは近い書体になります。</p>""",
run_label="シールを並べる",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>
<p class="note noprint" id="room"></p>""",
intro="保育園・幼稚園・小学校の持ち物に貼る<b>お名前シール</b>を、家のプリンターで作るツールです。名前を入れると、かばん用の大きなものから<b>算数セットの数え棒に貼る小さなもの</b>まで、6種類の大きさを A4 のシール用紙にまとめて並べます。",
shot_alt="お名前シールを A4 に並べた例。特大・大・中・小・細長・極小の6種類の大きさと花のマーク",
when=["入園・入学の前に、持ち物の全部に名前を書かなければならない","算数セットの数え棒やカードに貼る、とても小さい名前シールがたくさん要る","進級で組が変わったので、組の名前が入ったシールだけ作り直したい","兄弟姉妹の分、または組の子ども全員の分を一度に作りたい"],
can=["<b>6種類の大きさ</b>：特大 90×28mm、大 62×18mm、中 45×13mm、小 30×8mm、細長 36×5mm（えんぴつ用）、極小 14×5mm（算数セット用）。大きさごとに枚数（0〜500枚）を決められます","<b>文字の大きさは自動</b>：長い名前も、札の幅に収まる大きさにします。小さくなりすぎるときはお知らせし、小さい札だけ下の名前にすることもできます","<b>文字</b>：ひらがな・漢字・漢字＋ふりがな。特大と大には組の名前も入れられます","<b>見た目</b>：星・ハート・花・さかな・くるま・葉っぱのマークと6色、丸ゴシック・ゴシック・教科書体","<b>何人分でも</b>：1行に1人ずつ書くか、名簿（CSV・Excel からの貼り付け）を読み込むと、子どもごとにページを分けて並べます","<b>用紙を無駄にしない</b>：最後のページの空きに、あと何枚入るかのめやすを表示します"],
cannot=["シール用紙は付きません。A4 の<b>切れ目の無いシール用紙（ノーカットのラベル用紙）</b>を用意し、はさみやカッターで切り離してください。切れ目の入った用紙には合いません","ふつうの用紙に印刷したシールは水に弱いため、コップ・お弁当箱などには耐水のフィルムラベルを選ぶか、上から透明なテープを貼ってください。アイロンで付ける布用の用紙は左右を逆にする印刷が要るものがあり、このツールは左右を逆にする印刷には対応していません","マークは6種類の簡単な図形だけです。キャラクターや写真は入れられません","大きさは上の6種類だけです（mm の指定はできません）","組（クラス）の全員分を作るときは、名簿の取り扱いについて園や学校の決まりに従ってください"],
faq=[("印刷済みのお名前シールを買うのと、どちらがよいですか？","1人分を1回だけで、水や洗濯に強いものが要るなら、お店で買うほうが手軽です。枚数を自分で決めたいとき、進級で組の名前が変わるとき、兄弟姉妹や組の全員分を作るときは、何度でも印刷できるこのツールが向いています。"),("無料のテンプレートと何が違いますか？","テンプレートは大きさごとに名前を打ち直したり、1枚ずつ文字の大きさを直したりします。このツールは名前を1回入れるだけで、6種類の大きさに合わせた文字の大きさにして1枚の用紙に詰めます。"),("スマートフォンでも使えますか？","作成と確認はできます。印刷は倍率 100% を選べるパソコンをおすすめします。")],
related='会や催しの名札には <a href="../nafuda/">名札・席札の一括印刷</a>、卒園・修了の時期には <a href="../shoujou/">賞状・修了証の名前入れ一括印刷</a> もあります。'))
