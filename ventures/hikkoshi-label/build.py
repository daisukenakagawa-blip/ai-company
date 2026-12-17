#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/dRm14o0qk2Dx4nGdEG1gs19"
build(dict(slug="hikkoshi-label", name="引っ越しの箱ラベルと荷物の一覧", price=300, limit=4, buy=BUY,
title="引っ越しの段ボールに貼るラベルを印刷｜番号・部屋の色分け・中身の一覧つき（家・オフィスの移転）",
desc="部屋・中身・箱の数を入れるだけで、引っ越しの段ボールに貼るラベルを番号つき・部屋ごとの色分けで A4 にまとめて印刷。荷物の一覧（積んだ・届いた・開けたの確認欄つき）と、新居の部屋の入口に貼る紙も作れます。手書き用の空のラベルも。オフィスの移転にも。300円・買い切り、お試し版あり。",
lead="部屋・中身・箱の数を入れると、<b>番号つき・部屋ごとに色分けした箱のラベル</b>と、<b>荷物の一覧</b>、<b>新居の部屋の入口に貼る紙</b>を作ります。",
demo_note="お試し版はすべての機能を使えて、作れるのは最初の4箱分までです。",
css=""".lb{position:absolute;overflow:hidden;background:#fff;font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif}.lb.cut{outline:.1mm dashed #b6bcc4;outline-offset:-.05mm}
.rmb{display:flex;align-items:center;justify-content:center;font-weight:700;white-space:nowrap;line-height:1.1;overflow:hidden}
.nr{display:flex;align-items:center;justify-content:space-between;border-bottom:.2mm solid #bbb;margin-bottom:1.5mm}.bn{font-weight:700;line-height:1;font-family:"Helvetica Neue",Arial,"Noto Sans JP",sans-serif}.bt{text-align:right;line-height:1.3;color:#333;white-space:nowrap}
.wt{line-height:1.35;font-weight:600;white-space:nowrap}.nt{position:absolute;border:.7mm solid;border-radius:1.5mm;font-weight:700;text-align:center;line-height:1.25;padding:1mm;white-space:nowrap}
.nm2{position:absolute;bottom:2mm;line-height:1.2;color:#333;white-space:nowrap}
.dr{position:absolute;inset:0}.db{position:absolute;left:105mm;top:140mm;width:277mm;height:150mm;margin:-75mm 0 0 -138.5mm;transform:rotate(90deg);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;white-space:nowrap;border-radius:4mm;font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif}.dt{position:absolute;left:16mm;top:140mm;width:200mm;margin:-5mm 0 0 -100mm;height:10mm;transform:rotate(90deg);text-align:center;font-size:7mm;line-height:10mm;white-space:nowrap}
.li{position:absolute;inset:0;padding:10mm 13mm}.lh{font-size:4.6mm;line-height:1.4;white-space:nowrap}.ls{white-space:nowrap;margin:1mm 0 2mm;height:5mm;line-height:1.4;color:#333}
.li table{border-collapse:collapse;width:100%;table-layout:fixed}.li th,.li td{border:.2mm solid #888;height:7mm;padding:0 1.2mm;font-size:3.6mm;line-height:1.2;text-align:left;white-space:nowrap;overflow:hidden}.li th{background:#f1f3f5;font-size:2.9mm;height:6mm}
.li th:nth-child(1){width:12mm}.li th:nth-child(2){width:28mm}.li th:nth-child(4){width:35mm}.li th:nth-child(n+5){width:11.5mm}.li td:nth-child(1){font-weight:700;text-align:right}.li td:nth-child(n+5){text-align:center}
""",
form="""<h2>1. 箱の一覧</h2>
<textarea id="boxes" rows="9" placeholder="1行に1種類。運び先の部屋,中身,注意,箱の数 の順。注意と数は無くてもかまいません（数が空なら1箱）&#10;例）台所,食器・グラス,ワレモノ,3&#10;　　寝室,冬の服,,4"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label>
<label class="mf"><span>始めの番号（追加で作るとき）</span><input id="start" value="1" style="width:6em" inputmode="numeric"></label>
<label class="mf"><span>名前・部署など（全部のラベルに小さく）</span><input id="name" style="width:16em" placeholder="例：見本　／　総務課"></label></div>
<p class="note">オフィスの移転では、部屋の代わりに「3階 総務課」のように、新しい場所の名前を入れてください。</p>
<h2>2. 作るもの</h2>
<div class="row"><label><input type="checkbox" id="kLabel" checked> 箱のラベル</label>
<label class="mf"><span>大きさ（切った後）</span><select id="size"><option value="2">A4 に2枚（210×148mm）</option><option value="4" selected>A4 に4枚（105×148mm）</option><option value="6">A4 に6枚（105×99mm）</option><option value="8">A4 に8枚（105×74mm）</option></select></label>
<label class="mf"><span>1箱に貼る枚数</span><select id="copies"><option value="1">1枚</option><option value="2">2枚（上と横）</option></select></label>
<label class="mf"><span>手書き用の空のラベル（枚）</span><input id="blank" value="0" style="width:5em" inputmode="numeric"></label></div>
<div class="row"><label><input type="checkbox" id="kList" checked> 荷物の一覧</label><label class="mf"><span>一覧の最後に足す空の行</span><input id="spare" value="5" style="width:5em" inputmode="numeric"></label>
<label><input type="checkbox" id="kDoor" checked> 部屋の入口に貼る紙（1部屋1枚）</label></div>
<div class="row"><label><input type="checkbox" id="total" checked> 「全○箱」を入れる</label><label><input type="checkbox" id="bw"> 白黒で印刷する</label><label><input type="checkbox" id="cut" checked> 切り取り線を印刷する</label></div>
<p class="note">名前と見た目の設定だけ、このブラウザに保存されます。箱の一覧は保存しません。CSV で残しておくと、あとで読み込めます。</p>""",
run_label="ラベルを作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><button id="csvBtn" class="sub">荷物の一覧を CSV で保存</button><span class="note" id="count"></span></div>""",
intro="引っ越しの段ボールに貼る<b>ラベル</b>と、<b>荷物の一覧</b>をまとめて作るツールです。箱に番号と運び先の部屋の色が付くので、新居で「この箱はどこ？」と聞かれる回数が減り、番号で箱の数を確かめられます。家の引っ越しにも、オフィスや教室の移転にも使えます。",
shot_alt="箱のラベルの例。部屋の色の帯、大きな番号、中身、注意",
shots=[("screenshot-list.png", "同じ入力から作る荷物の一覧の例。積んだ・届いた・開けたの確認欄つき")],
when=["箱の横に手書きしていて、運ぶ人に部屋が伝わらず、違う部屋に積まれてしまう","届いた箱が全部そろっているか、数で確かめたい","すぐに使う物がどの箱に入っているか分からなくなる","オフィスや教室の移転で、部署ごと・階ごとに箱を分けて運んでもらいたい"],
can=["<b>番号は自動</b>：「食器 3箱」のように数を入れると、1箱ごとに続きの番号と「同じ中身 1／3」が入ります。あとから足すときは、始めの番号を変えて追加分だけ作れます","<b>部屋ごとの色分け</b>：ラベルの帯と、部屋の入口に貼る紙が同じ色になります（8色。白黒で印刷する設定もあります）","<b>注意の言葉</b>：「ワレモノ」「上積み禁止」「すぐ開ける」など、書いた言葉を枠つきで大きく入れます","<b>大きさ</b>：A4 に 2・4・6・8枚。1箱に2枚（上と横）貼る分も作れます","<b>手書き用の空のラベル</b>：当日に増えた箱のために、枠だけのラベルを足せます","<b>荷物の一覧</b>：番号・部屋・中身・注意に、積んだ・届いた・開けたの確認欄つき。CSV でも保存できます"],
cannot=["スマートフォンで箱の写真を撮って探すアプリではありません。紙のラベルと一覧を作る道具です","シール用紙の切れ目には合わせていません。紙に印刷して切り、幅の広い透明のテープで貼ってください","QRコード・バーコードは入りません","引っ越し会社によっては、専用のラベルや荷札を使う決まりがあります。その場合は会社の案内に従ってください","見積もり・住所変更の手続き・料金の計算はできません"],
faq=[("手書きや無料のテンプレートではだめですか？","箱が10個くらいまでなら、手書きで十分です。このツールは、箱が多いとき、家族や運ぶ人に部屋を色で伝えたいとき、番号で数を確かめたいときに向いています。"),("荷造りをしながら使えますか？","先に番号だけのラベル（手書き用）を貼っておき、中身をあとで一覧に入れる使い方もできます。一覧の最後には空の行を足せます。"),("スマートフォンだけで使えますか？","作成と確認はできます。印刷は、倍率 100% を選べるパソコンをおすすめします。")],
related='引っ越しの挨拶状は <a href="../hagaki-bunmen/">はがきの文面印刷</a>、宛名は <a href="../atena-hagaki/">はがきの宛名印刷</a>、子どもの持ち物は <a href="../onamae-seal/">お名前シール印刷</a> があります。'))
