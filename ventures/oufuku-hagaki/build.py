#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
build(dict(slug="oufuku-hagaki", name="往復はがきの印刷（案内状・出欠の返信・宛名）", price=980, limit=2, buy="https://buy.stripe.com/14AcN65KE1zt5rKdEG1gs15", scripts=["tate.js", "atena.js", "vendor/xlsx.full.min.js"],
title="往復はがきの印刷（同窓会・総会の案内、出欠の返信はがき、宛名）住所録から一度に",
desc="同窓会・町内会や自治会の総会・新年会・法事の案内を、往復はがきに縦書きで印刷。往信の宛名（Excel・CSV の住所録から）、案内文、返信の宛名、出欠と委任状の記入欄の4つの面を1つの画面で作ります。インストール不要、Mac・Windows 対応。980円・買い切り、お試し版あり。",
lead="往復はがきの<b>4つの面</b>（往信の宛名・案内文・返信の宛名・出欠の記入欄）を1つの画面で作り、住所録の全員分を印刷できます。",
demo_note="お試し版はすべての機能を使えて、宛名の面は先頭2枚まで、案内の面には小さく「お試し版」の文字が入ります。",
print_note="印刷の設定は、用紙「往復はがき（200×148mm）」（無いときはユーザー定義で幅200mm・高さ148mm）、倍率「100%（実際のサイズ）」、余白「なし」。はじめに A4 の普通紙で、下の「枠と折り目も印刷する」をオンにして試し刷りし、はがきに重ねて位置を確かめてください。画面の赤い枠・点線・灰色の見出しは、試し刷りのとき以外は印刷されません。",
css=""".sheet{width:200mm;height:147.6mm}.mv{position:absolute;left:0;top:0;width:200mm;height:147.6mm}
.mincho .sheet{font-family:"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif}
.gothic .sheet{font-family:"Hiragino Sans","Yu Gothic","YuGothic","Noto Sans CJK JP","Noto Sans JP","MS PGothic",sans-serif}
.ch{position:absolute;writing-mode:vertical-rl;line-height:1;display:flex;align-items:center;justify-content:center}.sm{color:#444}
.zd{position:absolute;text-align:center;font-family:"Helvetica Neue",Arial,"Noto Sans",sans-serif;font-size:5.6mm}.tx{position:absolute;white-space:nowrap}
.zb{position:absolute;border:.3mm solid #e11d48}.fold{position:absolute;left:100mm;top:0;height:100%;border-left:.2mm dashed #9ca3af}
.tag{position:absolute;top:1.5mm;font:700 3mm/1.5 "Noto Sans JP",sans-serif;color:#9ca3af}.trial{position:absolute;right:2mm;bottom:1.5mm;font:3mm/1 "Noto Sans JP",sans-serif;color:#888}
.ln{position:absolute;border-left:.25mm solid #555}.bx{position:absolute;border:.25mm solid #555}
@media print{#sheets:not(.frame) .zb,#sheets:not(.frame) .fold,#sheets:not(.frame) .tag{display:none}
body.only-a #sheets .bk,body.only-b #sheets .pv:not(.bk){display:none}body.only-b #sheets .bk{break-before:auto!important;page-break-before:auto!important}}
@page{size:200mm 148mm;margin:0}
""",
form="""<h2>1. 案内の文章（往信の文面）</h2>
<div class="row"><label class="mf"><span>文例</span><select id="tpl"></select></label></div>
<label class="mf"><span>題（無くてもかまいません）</span><input id="title" style="width:100%"></label>
<label class="mf" style="margin-top:6px"><span>本文（改行で段落が変わり、空の行で少し間があきます。行の頭に &gt; を付けると下にそろえます）</span><textarea id="body" rows="10"></textarea></label>
<div class="row"><label class="mf"><span>日付（無くてもかまいません）</span><input id="date" style="width:10em" placeholder="令和9年3月"></label>
<label class="mf" style="flex:1;min-width:220px"><span>差出人（案内文の終わりに入れる会の名前・役職など。2行まで）</span><textarea id="from" rows="2" placeholder="○○町内会&#10;会長　山田 太郎"></textarea></label></div>
<h2>2. 返信はがきの記入欄</h2>
<div class="row"><label class="mf"><span>催しの名前</span><input id="event" style="width:12em"></label>
<label class="mf"><span>答え方</span><select id="ans"><option value="gozen">ご出席・ご欠席</option><option value="sanka">参加・不参加</option><option value="kibou">申し込む・申し込まない</option></select></label>
<label class="mf"><span>自由に書く欄の見出し</span><input id="msg" style="width:12em"></label></div>
<div class="row" id="items"></div>
<div class="row"><label><input type="checkbox" id="prename"> お名前を先に印刷しておく（宛先の名前。書く手間と、読み取りの間違いを減らせます）</label></div>
<h2>3. 返信先（幹事・事務局の住所）</h2>
<div class="row">
<label class="mf"><span>郵便番号</span><input id="rZip" style="width:7em" inputmode="numeric" placeholder="100-0001"></label>
<label class="mf"><span>住所</span><input id="rAddr1" style="width:20em" placeholder="東京都千代田区千代田1-2-3"></label>
<label class="mf"><span>建物名</span><input id="rAddr2" style="width:12em"></label>
<label class="mf"><span>名前（「行」は自動で付きます）</span><input id="rName" style="width:12em" placeholder="山田 太郎"></label>
<label><input type="checkbox" id="useSender" checked> 往信の宛名の面にも、差出人として印刷する</label>
</div>
<h2>4. 宛先（住所録）</h2>
<textarea id="list" rows="5" placeholder="Excel の住所録を、見出し（氏名・郵便番号・住所・建物名・連名・会社名など）の行ごとコピーして貼り付けます"></textarea>
<div class="row"><label class="mf"><span>住所録のファイル（Excel・CSV）</span><input type="file" id="file" accept=".xlsx,.xlsm,.xls,.csv,.txt,.tsv"></label></div>
<h2>5. 見た目と位置</h2>
<div class="row">
<label class="mf"><span>書体</span><select id="font"><option value="mincho">明朝体</option><option value="gothic">ゴシック体</option></select></label>
<label class="mf"><span>数字</span><select id="num"><option value="kanji">漢数字</option><option value="zen">そのまま（１２３）</option></select></label>
<label class="mf"><span>案内の文字の大きさ</span><select id="size"><option value="M">ふつう</option><option value="L">大きめ</option><option value="S">小さめ</option></select></label>
<label class="mf"><span>敬称</span><select id="keisho"><option>様</option><option>殿</option><option>先生</option></select></label>
<label class="mf"><span>ずれの補正：右へ（mm）</span><input type="number" id="offX" value="0" step="0.5" min="-10" max="10" style="width:5em"></label>
<label class="mf"><span>下へ（mm）</span><input type="number" id="offY" value="0" step="0.5" min="-10" max="10" style="width:5em"></label>
<label><input type="checkbox" id="frame"> 枠と折り目も印刷する（普通紙での試し刷り用）</label>
</div>
<p class="note">返信先と見た目の設定は、このブラウザに保存されます。案内の文章と宛先は保存しません。</p>""",
run_label="往復はがきを作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printA">① 宛名の面を印刷</button><button id="printB">② 案内の面を印刷</button><span class="note" id="count"></span></div>""",
intro="同窓会・総会・新年会・法事などの案内に使う<b>往復はがき</b>を、住所録からまとめて印刷するツールです。往復はがきは、往信の宛名・案内文・返信の宛名・出欠の記入欄の4つの面を、向きを間違えずに両面に刷る必要があります。このツールは1つの画面で4つの面を作り、<b>宛名の面</b>と<b>案内の面</b>の2回に分けて印刷します。",
shot_alt="往復はがきの宛名の面の例。左に往信の宛名、右に出欠・住所・名前・近況の記入欄",
shots=[("screenshot-back.png", "往復はがきの案内の面の例。左に返信先の宛名、右に同窓会の案内文")],
when=["同窓会・OB会の案内を、住所録の全員に往復はがきで出したい","町内会・自治会・管理組合の総会の案内と、出欠・委任状の返信をまとめて作りたい","Word で作ると、宛名と文面で文書を分けて何度も設定することになり、面の向きも分からなくなる","宛名ソフトが Windows 用しかなく、Mac では作れない"],
can=["<b>4つの面を1つの画面で</b>：往信の宛名と返信の記入欄（宛名の面）、返信の宛名と案内文（案内の面）を、往復はがきの決まった並びで作ります","<b>往信の宛名</b>：Excel・CSV の住所録から全員分。見出しから列を自動で選び、番地の漢数字・連名・会社名・建物名に対応。「印刷」の列に × がある人は外します","<b>返信の宛名</b>：幹事・事務局の住所と名前。敬称は「行」にします","<b>返信の記入欄</b>：出席・欠席（参加・不参加、申し込む・申し込まない）、住所・名前・電話・人数・自由に書く欄から選べます。宛先の名前を先に印刷しておくこともできます","<b>総会の委任状</b>：受任者の名前と、委任する方の名前を書く欄を返信はがきに入れられます","<b>案内文の文例5種類</b>：同窓会・総会・新年会や懇親会・法事・講座の申し込み。文章の長さに合わせて、文字の大きさと折り返しを自動で決めます","<b>位置合わせ</b>：普通紙に枠と折り目つきで試し刷りし、0.5mm 単位で直せます"],
cannot=["<b>郵便局の往復はがき（折り目のあるもの・無いもの、200×148mm）用</b>です。私製の用紙に要る「郵便往復はがき」「往信」「返信」の表示や、切手・料金の枠は印刷しません","両面の印刷は、宛名の面と案内の面の<b>2回に分けて</b>行います。往復はがきに対応したプリンターが必要です（折ってある往復はがきは、入らない機種があります）","縦書きだけです。地図・写真・イラストは入れられません","委任状の欄を入れるときは、ほかの記入欄は2つまで（住所と名前など）です。入りきらないときは画面でお知らせします","委任状の文言は一般的な例です。会の規約で書き方・押印・議決権の数などが決まっているときは、それに従ってください（このツールは法律上の有効・無効を判断しません）","返ってきたはがきの集計はしません","ふつうのはがきの宛名は <a href=\"../atena-hagaki/\">はがきの宛名印刷（縦書き）</a> をお使いください"],
faq=[("宛名の面と案内の面で、人の組み合わせがずれませんか？","案内の面は全員同じ内容なので、ずれる心配はありません。人ごとに変わるもの（往信の宛名と、先に印刷しておくお名前）は、同じ宛名の面に入ります。"),("プリンターの用紙の種類に「往復はがき」がありません","ユーザー定義のサイズで、幅200mm・高さ148mm を登録してください。登録できない機種では印刷できません。購入前に、お試し版でご確認ください。"),("先に案内の面を刷ってもよいですか？","どちらが先でもかまいません。必ず1枚だけ両面を試して、上下の向きが合うことを確かめてから、残りを印刷してください。"),("何枚まで印刷できますか？","製品版は枚数の制限はありません。翌年の総会や次の同窓会にも使えます。")],
related='参加者が決まったら <a href="../sekiji-hyou/">円卓の席次表</a>・<a href="../nafuda/">名札・席札の一括印刷</a>・<a href="../zaseki-hyou/">座席表の作成</a>、会費は <a href="../warikan-keisha/">傾斜つき割り勘と集金表</a>、総会の資料は <a href="../kaikei-houkoku/">会計報告書（収支決算書）の作成</a> があります。'))
