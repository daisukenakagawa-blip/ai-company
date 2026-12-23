#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/cNi8wQ5KEce79I0eIK1gs1j"
build(dict(slug="noshi-gami", name="のし紙の名入れ印刷（表書き・名前・連名）", price=300, limit=2, buy=BUY, scripts=["tate.js"],
title="のし紙の名入れ印刷｜御年賀・内祝・御礼・志の表書きと名前を縦書きで A4・短冊に",
desc="御年賀・御歳暮・内祝・御礼・寸志・快気祝・志などののし紙を、表書きと名前（連名・会社名・ふりがな）を入れて縦書きで印刷。表書きを選ぶと水引（紅白の蝶結び・結び切り、黒白・黄白）とのしの有無を合わせます。A4 横・A4 縦・短冊（A4 から3本）、一覧から何種類も一度に。300円・買い切り、お試し版あり。",
lead="<b>のし紙</b>に、<b>表書き</b>と<b>名前</b>を縦書きで入れて印刷します。表書きを選ぶと、<b>水引</b>の結び方・色と<b>のし</b>の有無を合わせます。",
demo_note="お試し版はすべての機能を使えて、作れるのは2枚まで、紙の上に「お試し版」の文字が入ります。",
css=""".ns{position:absolute;overflow:hidden;background:#fff}.ns.cut{outline:.25mm dashed #aaa;outline-offset:-.2mm}
.ns svg.mz{position:absolute;left:0;top:0}
.ch{position:absolute;writing-mode:vertical-rl;text-orientation:upright;line-height:1;display:flex;align-items:center;justify-content:center;white-space:nowrap;color:#111}
.ch.fu{color:#333}
.wm{position:absolute;left:0;right:0;top:42%;text-align:center;color:rgba(200,16,46,.28);font-weight:700;transform:rotate(-24deg);font-family:sans-serif;letter-spacing:.1em;pointer-events:none}
""",
form="""<h2>1. 表書き</h2>
<div class="row"><label class="mf"><span>一覧から選ぶ</span><select id="omoteSel"></select></label>
<label class="mf"><span>表書き（直接入力もできます）</span><input id="omote" value="御礼" style="width:12em"></label></div>
<p class="note" id="presetNote">お祝い・お礼（紅白・蝶結び・のし付き）</p>
<h2>2. 名前</h2>
<div class="row"><label class="mf" style="flex:1;min-width:14em"><span>名前（連名は1行に1人、右から書く順。4人以上は代表者と「外一同」）</span><textarea id="names" rows="3" placeholder="例）山田 太郎"></textarea></label></div>
<div class="row"><label class="mf"><span>会社名・肩書き（名前の右に小さく。無ければ空欄）</span><input id="company" style="width:16em"></label>
<label class="mf"><span>ふりがな（出産内祝など。名前が1人のときだけ）</span><input id="furi" style="width:10em"></label></div>
<h2>3. 水引・用紙</h2>
<div class="row"><label class="mf"><span>水引の結び方</span><select id="musubi"><option value="cho">蝶結び（何度あってもよいこと）</option><option value="kiri">結び切り（一度きりにしたいこと）</option></select></label>
<label class="mf"><span>水引の色</span><select id="color"><option value="kohaku">紅白</option><option value="kokubyaku">黒白（弔事）</option><option value="kibyaku">黄白（弔事・主に関西）</option></select></label>
<label><input type="checkbox" id="noshi" checked> 右上に「のし」を付ける</label></div>
<div class="row"><label class="mf"><span>用紙</span><select id="kind"></select></label>
<label class="mf"><span>枚数（1種類あたり）</span><input id="copies" value="1" style="width:4em" inputmode="numeric"></label>
<label class="mf"><span>書体（端末に入っているもの）</span><select id="font"><option value="mincho">明朝体</option><option value="kyokasho">教科書体（Windows など）</option><option value="kaisho">楷書体（Office の入った Windows など）</option></select></label></div>
<details><summary>一覧から何種類も一度に作る（任意）</summary>
<p class="note">1行に1枚「表書き,名前,会社名」。連名は名前の中を「／」で区切ります。Excel からの貼り付け（タブ区切り）もできます。ここに入れると、上の表書き・名前は使いません。水引とのしは表書きに合わせます。</p>
<textarea id="list" rows="5" placeholder="御年賀,山田 太郎,株式会社例&#10;内祝,山田 陽翔&#10;寸志,山田／佐藤"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div></details>
<p class="note">設定だけ、このブラウザに保存されます。表書き・名前は保存しません。</p>""",
run_label="のし紙を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」、「背景のグラフィック」をオンに。A4 横ののし紙は、縦の紙に横向きに印刷されます（印刷した紙を横にして使います）。まず1枚目を普通紙に印刷して、位置を確かめてください。",
intro="お歳暮・お年賀・内祝・お礼・寸志・快気祝い・法事のお返しなどに掛ける<b>のし紙</b>を、<b>表書き</b>と<b>名前</b>（連名・会社名・ふりがな）を入れて、縦書きで印刷するツールです。表書きを選ぶと、<b>水引</b>（紅白の蝶結び・結び切り、黒白・黄白）と<b>のし</b>の有無を一般的な組み合わせに合わせます。A4 横・A4 縦・短冊（A4 から3本）。一覧を貼り付ければ、表書きや名前の違うのし紙を一度に作れます。",
shot_alt="A4 横ののし紙の例。紅白の蝶結びの水引、右上にのし、上に「御年賀」、下に名前と会社名",
shots=[("screenshot-tanzaku.png", "短冊ののし紙の例。A4 から3本、表書きと名前の違う短冊")],
when=["お年賀・お歳暮・内祝の品に、自分でのし紙を掛けたい（お店に頼む時間がない）","会社の挨拶回りの品に、会社名と名前を入れたのし紙をそろえたい","出産内祝に、赤ちゃんの名前とふりがなを入れたい","法事のお返し（志・粗供養）や寸志・御餞別など、表書きの違うのし紙を何枚か作りたい"],
can=["<b>表書き</b>：御年賀・御年始・寒中御見舞（松の内を過ぎてから立春の前まで）・御歳暮・御中元・御礼・御祝・内祝・出産内祝・入学内祝・祝御入学・祝御卒業・御挨拶・粗品・寸志・御餞別・寿・御結婚御祝・結婚内祝・快気祝・快気内祝・御見舞・志・御供・粗供養・満中陰志から選ぶか、自由に入力","表書きを選ぶと、水引（紅白の<b>蝶結び</b>／<b>結び切り</b>、<b>黒白</b>・<b>黄白</b>）と、右上の<b>のし</b>の有無を一般的な組み合わせに合わせます（変えることもできます）","<b>名前</b>：1人・連名（右から書く順）・代表者と「外一同」、<b>会社名・肩書き</b>（名前の右に小さく）、<b>ふりがな</b>","文字の大きさは、水引の結び目にかからない最大の大きさに自動で合わせます。数字は漢数字に直します","<b>A4 横</b>（大きな箱）・<b>A4 縦</b>・<b>短冊</b>（A4 から3本、切り取り線つき）、同じのし紙を何枚でも","<b>一覧</b>（表書き,名前,会社名）を貼り付けて、違うのし紙を一度に作れます","書体：明朝体、または端末に入っていれば教科書体・楷書体"],
cannot=["包装紙・のし袋（お金を入れる袋）・香典袋の印刷はしません。紙ののし紙だけです","B4・A3 など A4 より大きな用紙、ロール紙には対応していません（大きな箱は A4 横を使ってください）","水引・のしは印刷の絵です。本物の水引ではありません","地域や家のしきたりの違い（関西の黄白など）は自動では判断しません。迷うときは贈り先の地域の習慣をお確かめください","毛筆の手書きの文字ではありません。書体は端末に入っているものを使います"],
faq=[("無料ののし紙のテンプレートとどう違いますか？","表書きと名前を入れた無料のテンプレートや、お店のサービスもあります。このツールは、表書きに合った水引を選ぶこと、連名・会社名・ふりがなの配置、水引に文字がかからない大きさの調整、表書きや名前の違うのし紙を一覧から一度に作る手間を省くためのものです。"),("どの紙に印刷すればよいですか？","普通の白い A4 のコピー用紙・上質紙で使えます。少し厚めの上質紙や和紙風の紙だと、より改まった仕上がりになります。プリンターの対応する紙をお使いください。"),("内のし・外のしはどうすればよいですか？","どちらにも使えます。品物に直接掛けて包装紙で包むのが内のし、包装紙の上から掛けるのが外のしです。")],
related='お年玉の袋は <a href="../pochi-bukuro/">ポチ袋の名入れ印刷</a>、はがきの宛名は <a href="../atena-hagaki/">はがきの宛名印刷（縦書き）</a>、香典の集計とお返しの一覧は <a href="../koden-chou/">香典帳の集計と香典返しの一覧</a>、賞状・修了証は <a href="../shoujou/">賞状・修了証の名前入れ一括印刷</a> があります。'))
