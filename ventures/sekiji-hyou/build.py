#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/eVq7sM0qk6TNbQ8dEG1gs17"
build(dict(slug="sekiji-hyou", name="席次表の作成（披露宴・謝恩会・祝賀会）", price=980, limit=12, buy=BUY,
title="席次表を自分で作って印刷｜円卓・長テーブル、肩書きと敬称も自動で配置（披露宴・謝恩会）",
desc="名簿（卓・氏名・肩書き）を貼り付けるだけで、披露宴・謝恩会・祝賀会の席次表を A4・B4・A3 で印刷。円卓と長テーブル、氏名の均等割り付け、家族の敬称、全員がそろう文字の大きさを自動で決めます。受付と会場に渡す備考つきの一覧も同じ名簿から。980円・買い切り、お試し版あり。",
lead="名簿（卓・氏名・肩書き）を貼り付けると、円卓や長テーブルの<b>席次表</b>と、<b>受付・会場に渡す一覧</b>を作ります。",
demo_note="お試し版はすべての機能を使えて、作れるのは名簿の先頭12人までです。",
print_note="印刷の設定は、選んだ用紙（A4・B4・A3）の「横」、倍率「100%（実際のサイズ）」、余白「なし」、「背景のグラフィック」をオンに。家のプリンターが A4 までのときは、PDF に保存して、コンビニの印刷サービスやお店で A3・B4 に印刷できます。まず1枚目を普通紙に印刷して、名前の字と位置を確かめてください。",
css=""".mincho .sheet{font-family:"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif}
.gothic .sheet{font-family:"Hiragino Sans","Yu Gothic","YuGothic","Noto Sans CJK JP","Noto Sans JP","MS PGothic",sans-serif}
.sheet{width:297mm;height:209.4mm;--c:#8a6d3b}
.mp{position:absolute;inset:0;overflow:hidden}.mp>div{position:absolute;white-space:nowrap;line-height:1}
.ln{left:0;right:0;text-align:center;display:flex;align-items:center;justify-content:center}.tt{letter-spacing:.08em}.sb,.ft{color:#444}
.hd{border:.35mm solid var(--c);border-radius:2mm;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly}
.tb{border:.4mm solid var(--c);border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--c)}.tb.lg{border-radius:1.5mm}
.tl{color:#333;display:flex;align-items:center}.nm{display:flex;align-items:center}.nm.r{justify-content:flex-end}
.nj{display:inline-flex;justify-content:space-between}.nj i{font-style:normal}.nl{display:inline-block;text-align:left}.nl b{display:inline-block;font-weight:400;transform-origin:0 50%}.hn{display:inline-block;text-align:right}
.fr{inset:4.5mm;border:.35mm solid var(--c)}.fr.double{outline:.2mm solid var(--c);outline-offset:-1.6mm}
.fr.corner{border:0;background:linear-gradient(var(--c),var(--c)) 0 0/16mm .4mm,linear-gradient(var(--c),var(--c)) 0 0/.4mm 16mm,linear-gradient(var(--c),var(--c)) 100% 0/16mm .4mm,linear-gradient(var(--c),var(--c)) 100% 0/.4mm 16mm,linear-gradient(var(--c),var(--c)) 0 100%/16mm .4mm,linear-gradient(var(--c),var(--c)) 0 100%/.4mm 16mm,linear-gradient(var(--c),var(--c)) 100% 100%/16mm .4mm,linear-gradient(var(--c),var(--c)) 100% 100%/.4mm 16mm;background-repeat:no-repeat}
.lp{position:absolute;left:0;top:0;width:297mm;height:209mm;padding:9mm 10mm;transform-origin:0 0;font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif}.lt{font-size:4mm;margin-bottom:2mm;white-space:nowrap}
.lg2{display:grid;grid-template-columns:1fr 1fr;gap:7mm;align-items:start}.lg2 table{border-collapse:collapse;width:100%;table-layout:fixed}.lg2 th,.lg2 td{border:.2mm solid #999;height:5.7mm;padding:0 1.2mm;white-space:nowrap;overflow:hidden;font-size:3.4mm;line-height:1.2;text-align:left}.lg2 th{background:#f1f3f5;font-size:3mm}
.lg2 th:nth-child(1){width:9mm}.lg2 th:nth-child(2){width:44mm}.lg2 th:nth-child(3){width:19mm}.lg2 th:nth-child(4){width:9mm}.lg2 td:nth-child(1),.lg2 td:nth-child(4){text-align:center}
""",
form="""<h2>1. 名簿（席の順に、1行に1人）</h2>
<textarea id="people" rows="8" placeholder="卓,氏名,肩書き,敬称,備考 の順。Excel の表を見出しごとコピーして貼り付けることもできます（見出し：卓・氏名・肩書き・敬称・ふりがな・備考）&#10;例）A,例田 誠一,新郎上司 株式会社みほん商事／営業部 部長&#10;　　E,山田 正,新郎父"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label>
<label><input type="checkbox" id="noFamily" checked> 父・母・兄弟姉妹・祖父母には敬称を付けない</label></div>
<p class="note">敬称は、空なら「様」になります。「くん」「ちゃん」「先生」など別の敬称や、付けない人（「なし」）は、敬称の列に書いてください。肩書きの中の「／」で2行に分かれます。</p>
<h2>2. 書くこと</h2>
<div class="row"><label class="mf"><span>題</span><input id="title" style="width:24em" placeholder="例：山田家・佐藤家　結婚披露宴　御席表"></label>
<label class="mf"><span>日付・会場など</span><input id="sub" style="width:18em"></label></div>
<div class="row"><label class="mf"><span>前の席の呼び方</span><input id="head" value="高砂" style="width:8em" placeholder="高砂・ステージ・来賓席"></label>
<label class="mf"><span>前の席の名前（無くてもかまいません）</span><input id="pair" style="width:18em" placeholder="例：新郎　太郎　　新婦　花子"></label></div>
<label class="mf"><span>下に入れる一文（無くてもかまいません）</span><input id="foot" style="width:100%" value="ご芳名・お席順に誤りがございましたら、慶びの席に免じてお許しくださいますようお願い申し上げます"></label>
<h2>3. 卓の並びと見た目</h2>
<div class="row"><label class="mf" style="flex:1 1 16em"><span>卓の並べ方（空なら自動。前の列から1行ずつ）</span><textarea id="rows" rows="3" placeholder="例）&#10;A B&#10;C D E&#10;F G"></textarea></label>
<label class="mf"><span>自動のとき、横に並べる卓</span><select id="per"><option value="0">おまかせ</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label></div>
<div class="row"><label class="mf"><span>卓の形</span><select id="shape"><option value="round">円卓</option><option value="long">長テーブル</option></select></label>
<label class="mf"><span>席の順（名簿の順に）</span><select id="order"><option value="lr">左右交互（1番が左上、2番が右上）</option><option value="side">左を上から、次に右を上から</option></select></label>
<label class="mf"><span>用紙（横）</span><select id="paper"><option>A4</option><option>B4</option><option>A3</option></select></label>
<label class="mf"><span>書体</span><select id="font"><option value="mincho">明朝体</option><option value="gothic">ゴシック体</option></select></label>
<label class="mf"><span>線の色</span><input type="color" id="color" value="#8a6d3b" style="width:60px;height:32px"></label>
<label class="mf"><span>枠</span><select id="frame"><option value="double">二重の線</option><option value="corner">四すみだけ</option><option value="none">なし</option></select></label></div>
<div class="row"><label><input type="checkbox" id="kMap" checked> 席次表</label><label><input type="checkbox" id="kList" checked> 受付・会場の確認用の一覧（備考つき）</label></div>
<p class="note">題・見た目の設定だけ、このブラウザに保存されます。名簿は保存しません。画面を閉じる前に、名簿は Excel などに残してください。</p>""",
run_label="席次表を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ印刷する</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="結婚披露宴・謝恩会・祝賀会・周年の宴会などの<b>席次表</b>を、名簿から作るツールです。卓・氏名・肩書きの表を貼り付けると、円卓や長テーブルの左右に名前を並べ、全員の文字の大きさがそろうように自動で割り付けます。席の変更は、名簿の行を直して作り直すだけです。",
shot_alt="席次表の例。高砂の下に円卓が6つ並び、左右に肩書きと氏名が入っている",
shots=[("screenshot-list.png", "同じ名簿から作る、受付・会場の確認用の一覧の例。ふりがな順に、卓・席と料理の備考がつく")],
when=["Word や Excel のテンプレートで席次表を作っているが、人数や肩書きが変わるたびに図形と文字の位置を直している","肩書きの長い人がいて、1人だけ文字が小さくなったり、隣の卓にはみ出したりする","席の変更が直前まで続き、受付の名簿や会場に渡す一覧と食い違いそう","謝恩会・祝賀会・周年の宴会で、円卓の席の案内を人数分印刷したい"],
can=["<b>名簿から自動で配置</b>：Excel の表をコピーして貼り付けるか、CSV を読み込みます。見出し（卓・氏名・肩書き・敬称・ふりがな・備考）の順番は問いません","<b>円卓と長テーブル</b>：卓の並びは「A B」「C D E」のように前の列から自由に決められます。空きの場所（-）も作れます","<b>文字の大きさは自動</b>：いちばん人数の多い卓に合わせて、全員が同じ大きさでそろう最大の文字にします。氏名は5字分の幅に均等に割り付け、長い名前と長い肩書きだけを詰めます","<b>敬称</b>：「様」を自動で付け、父・母・兄弟姉妹・祖父母は付けない設定にできます。「くん」「ちゃん」「先生」や、付けない人も1人ずつ決められます","<b>間違いのお知らせ</b>：同じ氏名が2回ある、卓の書き忘れ、並べ方と名簿の食い違い、(株) などの略した書き方を知らせます","<b>受付・会場の一覧</b>：同じ名簿から、受付の確認欄・卓・席・備考（料理やアレルギー、介助など）のついた一覧を作ります。ふりがながあれば五十音順です","A4・B4・A3 の横。明朝体とゴシック体、線の色、枠を選べます"],
cannot=["<b>縦書き</b>の席次表、写真・イラスト・プロフィール・お料理の献立の面は作れません。席次表の面だけです","円卓の周りを丸く囲む配置ではなく、卓の左右に名前を並べる形です","席順を自動で決めることや、席次・肩書きの正しさの判断はしません。席の上座・下座や敬称の習慣は、地域や会場で違うことがあります。会場の担当の方にもお確かめください","「髙」「﨑」などの字は、お使いのパソコンの書体にあるものだけ印刷できます","会場によっては席次表の持ち込みに決まりや料金があります。先に会場にお確かめください","人数が多いと A4 では文字が小さくなります（見本は6卓・26名）。B4 か A3 をお使いください"],
faq=[("無料のテンプレートや無料のサイトでも作れますか？","はい。Word・Canva などの無料のテンプレートや、席を画面で動かして作る無料のサイトもあります。凝ったデザインや写真を入れたいときはそちらが向いています。このツールは、席や肩書きの変更を名簿の側だけで直せること、全員の文字の大きさがそろうこと、受付・会場の一覧が同じ名簿から出ることが違いです。"),("家のプリンターは A4 までです","用紙で A3 や B4 を選び、印刷の画面で「PDF に保存」を選ぶと、その大きさの PDF になります。コンビニや印刷のお店で印刷できます。"),("席札も作れますか？","席札は <a href=\"../nafuda/\">名札・席札の一括印刷</a> で、同じ名簿（卓の列つき）から作れます。"),("名簿は保存されますか？","保存しません。題と見た目の設定だけをブラウザに残します。")],
related='四角い机・教室形式の席は <a href="../zaseki-hyou/">座席表の作成</a>、席札は <a href="../nafuda/">名札・席札の一括印刷</a>、会の進行は <a href="../shiki-shidai/">式次第の印刷</a>、招待の宛名は <a href="../fuutou-atena/">封筒の宛名印刷</a> があります。'))
