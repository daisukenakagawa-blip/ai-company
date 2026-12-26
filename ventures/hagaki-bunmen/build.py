#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
build(dict(slug="hagaki-bunmen", name="はがきの文面印刷（寒中見舞い・挨拶状）", price=500, limit=2, buy="https://buy.stripe.com/fZu4gA4GAgunbQ86ce1gs14", scripts=["tate.js"], pwa="#6d28d9",
title="はがきの文面を縦書きで印刷（寒中見舞い・喪中・引っ越し・お礼状）宛先ごとの一言も",
desc="寒中見舞い・余寒見舞い・年賀状じまい・喪中はがき・引っ越しや転勤の挨拶・お礼状の文面を、文例から選んで縦書きではがきに印刷。文字の大きさと折り返しは自動、住所録の「一言」の列から宛先ごとに違うひとことを添えられます。写真・絵柄も。インストール不要、Mac・Windows 対応。500円・買い切り、お試し版あり。",
lead="文例を選んで直すだけで、はがきの<b>文面（裏面）</b>を縦書きで印刷できます。宛先ごとに違う<b>一言</b>も入れられます。",
demo_note="お試し版はすべての機能を使えて、作れるのは先頭2枚（2人分）まで、下の端に小さく「お試し版」の文字が入ります。",
print_note="印刷の設定は、用紙「はがき（100×148mm）」、倍率「100%（実際のサイズ）」、余白「なし」、色や絵柄を付けるときは「背景のグラフィック」をオンに。まず1枚目だけを、はがきの大きさの普通紙に印刷して確かめてください。",
css=""".sheet{width:100mm;height:147.6mm}
.mincho .sheet{font-family:"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif}
.gothic .sheet{font-family:"Hiragino Sans","Yu Gothic","YuGothic","Noto Sans CJK JP","Noto Sans JP","MS PGothic",sans-serif}
.kyoukasho .sheet{font-family:"YuKyokasho","UD デジタル 教科書体 NK-R","UD Digi Kyokasho NK-R","Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP",serif}
.ch{position:absolute;writing-mode:vertical-rl;line-height:1;display:flex;align-items:center;justify-content:center}
.pic{position:absolute;left:0;top:0;width:100mm;height:32mm}.photo{position:absolute;left:8mm;top:8mm;width:84mm;height:54mm;object-fit:cover}
.trial{position:absolute;left:3mm;bottom:2mm;font:3mm/1 "Noto Sans JP",sans-serif;color:#888}
#sheets{display:flex;flex-wrap:wrap;gap:14px}#sheets .pv{margin:0}
@media print{#sheets{display:block}}
@page{size:100mm 148mm;margin:0}
""",
form="""<h2>1. 文例を選んで、文章を直す</h2>
<div class="row"><label class="mf"><span>文例</span><select id="tpl"></select></label><span class="note" id="when"></span></div>
<label class="mf"><span>題（無くてもかまいません）</span><input id="title" style="width:100%"></label>
<label class="mf" style="margin-top:6px"><span>本文（改行で段落が変わります。行の頭に &gt; を付けると下にそろえます。{名前} と書くと宛先の名前に替わります）</span><textarea id="body" rows="7"></textarea></label>
<div class="row"><label class="mf"><span>日付</span><input id="date" style="width:10em"></label></div>
<h2>2. 差出人（宛名面に印刷するときは空でかまいません）</h2>
<div class="row">
<label class="mf"><span>郵便番号</span><input id="zip" style="width:7em" inputmode="numeric" placeholder="100-0001"></label>
<label class="mf"><span>住所</span><input id="addr1" style="width:20em" placeholder="東京都千代田区千代田1-2-3"></label>
<label class="mf"><span>建物名</span><input id="addr2" style="width:12em"></label>
<label class="mf"><span>電話</span><input id="tel" style="width:9em"></label>
<label class="mf"><span>氏名</span><input id="name" style="width:9em" placeholder="山田 太郎"></label>
<label class="mf"><span>連名（「、」で区切る）</span><input id="names" style="width:10em" placeholder="花子、一郎"></label>
</div>
<h2>3. 宛先ごとの一言（使わないときは空）</h2>
<textarea id="people" rows="4" placeholder="1行に1人。氏名,一言 の順。Excel の「氏名」「一言」の列を、見出しごとコピーして貼り付けることもできます&#10;例）例田 さくら,春になったら、またお会いしましょう。"></textarea>
<div class="row"><label class="mf"><span>住所録のファイル（CSV。「氏名」と「一言」の列を使います）</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>4. 見た目</h2>
<div class="row">
<label class="mf"><span>絵柄</span><select id="pic"></select></label>
<label class="mf"><span>絵柄の色</span><input type="color" id="color" value="#7fa9cf" style="width:60px;height:32px"></label>
<label class="mf"><span>書体</span><select id="font"><option value="mincho">明朝体</option><option value="kyoukasho">教科書体</option><option value="gothic">ゴシック体</option></select></label>
<label class="mf"><span>文字の大きさ（入らないときは自動で小さく）</span><select id="size"><option value="M">ふつう</option><option value="L">大きめ</option><option value="S">小さめ</option></select></label>
<label class="mf"><span>数字</span><select id="num"><option value="kanji">漢数字</option><option value="zen">そのまま（１２３）</option></select></label>
<label class="mf"><span>写真（絵柄の代わりに上に入れます）</span><input type="file" id="photoFile" accept="image/*"></label><button class="sub" id="photoOff" style="display:none">写真をやめる</button>
</div>
<p class="note">差出人と見た目の設定は、このブラウザに保存されます。本文・宛先・写真は保存しません。</p>""",
run_label="はがきを作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>
<p class="note noprint" id="order"></p>""",
intro="寒中見舞い・喪中はがき・引っ越しのお知らせ・お礼状などの<b>文面（裏面）</b>を、縦書きではがきに印刷するツールです。14種類の文例から選んで直すだけで、文字の大きさと折り返しは自動でそろいます。住所録に「一言」の列を作っておけば、<b>宛先ごとに違うひとこと</b>を添えて全員分をまとめて作れます。",
shot_alt="寒中見舞いの文面の例。雪の結晶の絵柄、縦書きの本文、宛先ごとの一言、日付と差出人",
when=["年賀状の返事が松の内に間に合わなかったので、寒中見舞いで返したい","喪中に年賀状をくださった方へ、挨拶を返したい","引っ越し・転勤・退職の挨拶を、縦書きのきちんとした形で出したい","全員同じ文面ではさびしいので、ひとことだけ相手ごとに変えたい"],
can=["<b>文例15種類</b>：寒中見舞い（返事が遅れたとき・自分が喪中・喪中の方へ・喪中と知らずに年賀状を出したお詫び）、年賀状じまい（最後の年賀状・寒中見舞いで伝える）、余寒見舞い、喪中はがき（年賀欠礼）、引っ越し、転勤・異動、退職、贈り物のお礼、入学祝いのお礼、暑中見舞い、残暑見舞い。出す時期のめやすも表示します。文章は自由に書き替えられます","<b>組版は自動</b>：はがきに入る最大の文字の大きさを選び、句読点が行の頭に来ないように折り返します。日付・番地・時刻の数字は漢数字に直します（そのままも選べます）","<b>宛先ごとの一言</b>：「氏名」「一言」の一覧（Excel からの貼り付け・CSV）から、1人1枚ずつ、違うひとことを入れて作ります。順番は一覧のとおりなので、同じ住所録で刷った宛名とそろいます","<b>差出人</b>：郵便番号・住所・電話・氏名・連名","<b>絵柄と写真</b>：雪の結晶・梅・桜・若葉・波・蓮（色は自由）、または手持ちの写真1枚を上に","明朝体・教科書体・ゴシック体、文字の大きさ3段階"],
cannot=["<b>文面（裏面）だけ</b>です。宛名面は <a href=\"../atena-hagaki/\">はがきの宛名印刷（縦書き）</a>（別売り 980円）をお使いください","縦書き・はがきの縦長だけです。横書き、横長、封書の便せんには対応していません","絵柄は7種類（無地を含む）の簡単な図形です。イラスト集や年賀状のデザインは入っていません","写真は1枚を上の帯に入れるだけで、位置の細かな調整や切り抜きはできません（中央を使います）","喪中・お悔やみの文の言い回しは、地域や宗派で習慣が違います。印刷の前に、ご家族などと確かめてください","教科書体は、お使いの端末に入っていないときは近い書体になります"],
faq=[("無料のテンプレートとどこが違いますか？","日本郵便などが、絵柄つきの無料のテンプレートを配っています。1種類の文面を全員に出すなら、それで足ります。このツールは、文章の長さに合わせて文字の大きさと折り返しを自動で直すことと、宛先ごとに違う一言を住所録から入れられることが違いです。"),("寒中見舞いはいつ出せばよいですか？","松の内（1月7日ごろ。地域により15日）が明けてから、立春の前日までに届くように出すのが一般的です。立春を過ぎたら余寒見舞いにします。"),("はがきの両面を印刷できますか？","文面を印刷して乾かしてから、裏返して宛名を印刷します。一覧の順番が同じなので、一言と宛名の組み合わせがずれないよう、重ねた順のまま裏返してください。"),("何度でも使えますか？","はい。製品版は枚数・回数の制限がなく、暑中見舞いや翌年の喪中はがきにも同じ画面で使えます。")],
related='宛名は <a href="../atena-hagaki/">はがきの宛名印刷（縦書き）</a>、出欠の返事をもらう案内は <a href="../oufuku-hagaki/">往復はがきの印刷</a>、年賀状の返事もれの確認は <a href="../nenga-henshin/">年賀状の返信チェック</a> があります。'))
