#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/14AcN6a0Ugun6vOcAC1gs18"
build(dict(slug="shiki-shidai", name="式次第の印刷（壁の掲示・配布・めくり・進行表）", price=500, limit=6, buy=BUY, scripts=["tate.js"],
title="式次第を縦書きで大きく印刷｜A4 を貼り合わせる壁の掲示・配布用・めくり・進行表（卒業式・総会）",
desc="卒業式・入学式・総会・入社式・祝賀会の式次第を、家庭や学校の A4 プリンターで壁に貼る大きさに印刷。縦書き・横書き、漢数字の番号、文字の大きさは自動。同じ内容から、配布用の A4・A5、めくり、時刻つきの進行表も作れます。文例8種類。500円・買い切り、お試し版あり。",
lead="項目を1行ずつ入れるだけで、<b>壁に貼る大きな式次第</b>を A4 の貼り合わせで印刷できます。<b>配布用・めくり・進行表</b>も同じ内容から作れます。",
demo_note="お試し版はすべての機能を使えて、作れるのは項目の最初の6行分までです。",
css=""".mincho .sheet,.mincho .cv{font-family:"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif}
.gothic .sheet,.gothic .cv{font-family:"Hiragino Sans","Yu Gothic","YuGothic","Noto Sans CJK JP","Noto Sans JP","MS PGothic",sans-serif}
.kyoukasho .sheet,.kyoukasho .cv{font-family:"YuKyokasho","UD デジタル 教科書体 NK-R","UD Digi Kyokasho NK-R","Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP",serif}
.cv{position:relative;background:#fff;color:#111;overflow:hidden;transform-origin:0 0}
.ch{position:absolute;writing-mode:vertical-rl;line-height:1;display:flex;align-items:center;justify-content:center}
.hl{position:absolute;display:flex;align-items:center;white-space:nowrap;line-height:1}.k-t{font-weight:700}
.fr{position:absolute;border:var(--bw) solid var(--c,#333)}.fr.double{border-style:double;border-width:calc(var(--bw)*4)}
.tile{position:absolute;inset:0}.win{position:absolute;left:10mm;top:9.7mm;width:190mm;height:277mm;overflow:hidden}
.m{position:absolute;width:0;height:6mm;border-left:.2mm solid #888}.m.h{width:6mm;height:0;border-left:0;border-top:.2mm solid #888}
.tn{position:absolute;left:14mm;right:14mm;bottom:2.4mm;font:2.8mm/1.3 sans-serif;color:#666;text-align:center;white-space:nowrap}
.a5{position:absolute;left:0;top:0}.cutl{position:absolute;left:0;right:0;top:148.2mm;border-top:.1mm dashed #aaa}
.mc{position:absolute;inset:0;padding:12mm 12mm;font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif}.mt{white-space:nowrap;line-height:1.4}.ms{font-size:3.6mm;margin:1mm 0 3mm;min-height:5mm;white-space:nowrap}
.mc table{border-collapse:collapse;width:100%;table-layout:fixed}.mc th,.mc td{border:.2mm solid #666;height:9.6mm;padding:0 1.5mm;text-align:left;white-space:nowrap;overflow:hidden;font-size:3.9mm;line-height:1.2}.mc th{background:#f1f3f5;font-size:3mm;height:7mm}
.mc th:nth-child(1){width:15mm}.mc th:nth-child(2){width:10mm}.mc th:nth-child(3){width:55mm}.mc th:nth-child(4){width:37mm}.mc th:nth-child(5){width:10mm}
.wh{margin:0 auto 18px;box-shadow:0 2px 8px rgba(0,0,0,.25);overflow:hidden}
""",
form="""<h2>1. 内容</h2>
<div class="row"><label class="mf"><span>文例（選ぶと下の題と項目が入れ替わります）</span><select id="tpl"></select></label></div>
<label class="mf"><span>題（改行できます）</span><textarea id="title" rows="2"></textarea></label>
<label class="mf" style="margin-top:6px"><span>項目（1行に1つ。項目,担当,時間（分） の順。担当と時間は無くてもかまいません。行の頭を空けると、前の項目の内訳になります）</span><textarea id="items" rows="11"></textarea></label>
<div class="row"><label class="mf" style="flex:1 1 16em"><span>日時・会場（無くてもかまいません）</span><textarea id="sub" rows="2"></textarea></label>
<label class="mf" style="flex:1 1 16em"><span>主催・学校名など（最後に入ります）</span><textarea id="org" rows="2"></textarea></label></div>
<h2>2. 作るもの</h2>
<div class="row"><label><input type="checkbox" id="kPos" checked> 壁に貼る掲示用</label><label class="mf"><span>掲示用の大きさ（A4 の枚数）</span><select id="pos"><option value="2x1">横2枚（38×28cm）</option><option value="3x1">横3枚（57×28cm）</option><option value="4x1">横4枚（76×28cm）</option><option value="2x2">4枚（38×55cm）</option><option value="3x2" selected>6枚（57×55cm）</option><option value="4x2">8枚（76×55cm）</option><option value="5x2">10枚（95×55cm）</option><option value="6x2">12枚（114×55cm）</option><option value="3x3">9枚（57×83cm）</option><option value="4x3">12枚（76×83cm）</option><option value="5x3">15枚（95×83cm）</option></select></label></div>
<div class="row"><label><input type="checkbox" id="kHand" checked> 配布用</label><label class="mf"><span>配布用の大きさ</span><select id="hand"><option value="a4">A4 1枚</option><option value="a5">A5（A4 に2枚、切って使う）</option></select></label>
<label><input type="checkbox" id="kMek"> めくり（1項目を1枚に大きく）</label>
<label><input type="checkbox" id="kMC" checked> 司会・係用の進行表</label><label class="mf"><span>開始の時刻</span><input id="start" value="10:00" style="width:6em"></label></div>
<h2>3. 見た目</h2>
<div class="row"><label class="mf"><span>向き</span><select id="dir"><option value="v">縦書き</option><option value="h">横書き</option></select></label>
<label class="mf"><span>番号</span><select id="num"><option value="kanji">一、二、三…</option><option value="arab">1、2、3…</option><option value="hito">全部「一」</option><option value="maru">○</option><option value="none">なし</option></select></label>
<label class="mf"><span>書体</span><select id="font"><option value="mincho">明朝体</option><option value="kyoukasho">教科書体</option><option value="gothic">ゴシック体</option></select></label>
<label class="mf"><span>枠</span><select id="frame"><option value="none">なし</option><option value="single">1本の線</option><option value="double">二重の線</option></select></label>
<label class="mf"><span>枠の色</span><input type="color" id="color" value="#333333" style="width:60px;height:32px"></label>
<label><input type="checkbox" id="zen"> 縦書きでも数字を漢数字に直さない</label></div>
<p class="note">見た目の設定だけ、このブラウザに保存されます。内容は保存しません。</p>""",
run_label="式次第を作る",
result="""<div class="noprint" id="whole"></div>
<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="卒業式・入学式・総会・入社式・祝賀会などの<b>式次第</b>を作るツールです。ふつうの A4 プリンターで印刷して貼り合わせると、壁やホワイトボードに貼れる大きな縦書きの掲示になります。大判のプリンターや、模造紙への手書きが要りません。",
shot_alt="縦書きの式次第の掲示の例。A4 6枚を貼り合わせた仕上がり",
shots=[("screenshot-tile.png", "印刷する1枚の例。四すみの線にそって切り、並べて貼る。段と順番がふってある"), ("screenshot-mc.png", "同じ内容から作る、時刻つきの進行表の例")],
when=["会場の壁に貼る式次第を、模造紙に手書きしているか、小さな紙のままで後ろの席から読めない","Word の縦書きで作ると、担当者の名前の位置がそろわず、数字が横に寝てしまう","掲示・配布・司会の進行表を別々に作っていて、順番が変わるたびに全部直している","大きく印刷してくれるお店に出す時間がない"],
can=["<b>壁の掲示</b>：A4 2〜15枚の貼り合わせで、最大 95×83cm（15枚）・114×55cm（12枚）まで。文字の大きさは、紙いっぱいになるように自動で決まります。作る前に仕上がりの全体を画面で確かめられます","<b>切る線と順番</b>：どの紙にも、切る位置の印と「上から1段目・左から2枚目」の番号が入ります","<b>縦書きと横書き</b>：縦書きでは、日付や号数を漢数字に直します（直さない設定もできます）。番号は「一、二、三」「1、2、3」「全部 一」「○」「なし」から選べます","<b>担当の名前は下にそろえて</b>、内訳（第1号議案など）は一段下げて小さく並べます","<b>配布用</b>（A4・A5）、<b>めくり</b>（1項目を1枚に大きく）、<b>進行表</b>（開始時刻と「分」から項目ごとの時刻を計算、メモ欄つき）も同じ内容から作れます","<b>文例8種類</b>：卒業式・入学式・表彰式・定期総会・入社式・祝賀会・竣工式・お別れの会。選んで直すだけです"],
cannot=["文例は一般的な形です。順番・呼び方・国歌や校歌の扱いなどは、学校・団体・地域の決まりに合わせて直してください。神事・仏事の次第は入れていません","筆の手書きのような書体は入っていません（お使いのパソコンにある明朝体・教科書体・ゴシック体で印刷します）","紙を切って貼り合わせる作業は必要です","写真・校章・ロゴは入れられません","曲目や出演者の多い発表会のプログラムは <a href=\"../happyokai-program/\">発表会のプログラムと時刻表</a> が向いています","A4 のプリンター用です。A3 で直接印刷する設定はありません"],
faq=[("無料のテンプレートとどこが違いますか？","配布用の1枚だけなら、Word などの無料のテンプレートでも作れます。このツールは、壁に貼る大きさに自動で分けて印刷できること、掲示・配布・めくり・進行表が1回の入力でそろうことが違いです。"),("どのくらい遠くから読めますか？","会場の明るさや見る人によって変わります。画面に「項目の文字は約 4.2cm」のように大きさが出るので、枚数を選ぶ目安にしてください。大きくしたいときは、枚数を増やすか、担当の名前を省くと文字が大きくなります。"),("きれいに貼るコツはありますか？","左右の片側だけを線で切り、となりの紙の余白に重ねてのり付けすると、すき間が目立ちません。")],
related='1行の大きな文字の横断幕・垂れ幕は <a href="../oudanmaku/">横断幕・垂れ幕の印刷</a>、手持ちの PDF を大きく印刷する無料の方法は <a href="../guide/a4-hariawase-insatsu.html">A4 の貼り合わせ印刷のガイド</a> にまとめました。卒業式の呼名には <a href="../komei-daihon/">呼名の台本と読み方の確認表</a>、式典の賞状は <a href="../shoujou/">賞状・修了証の名前入れ</a>、宴会の席は <a href="../sekiji-hyou/">席次表の作成</a>、総会の案内は <a href="../oufuku-hagaki/">往復はがきの印刷</a>、決算の資料は <a href="../kaikei-houkoku/">会計報告書の作成</a> があります。'))
