#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="gazou-pdf", name="画像・写真を PDF にまとめる", price=500, limit=3, buy=BUY, scripts=["pdf-lib.min.js"], pwa="#7c3aed",
title="画像・写真を PDF にまとめる｜スマホで撮った書類・JPEG・PNG を A4 の PDF 1つに。並べ替え・回転・余白・画質。送信なし",
desc="スマートフォンで撮った書類の写真や JPEG・PNG の画像を、好きな順に1つの PDF にまとめます。A4・B5・A5・A3・はがき・レターの大きさ、縦横の自動合わせ、余白、回転、画質（ファイルの軽さ）を選べます。画像はブラウザの中だけで処理し、どこにも送信しません。インストール不要、500円・買い切り、お試し版あり。",
lead="スマートフォンで撮った書類の写真や JPEG・PNG を、<b>好きな順に1つの PDF</b>にまとめます。<b>A4 などの用紙の大きさ</b>・<b>余白</b>・<b>回転</b>・<b>画質</b>を選べます。",
demo_note="お試し版はすべての機能を使えて、PDF にするのは先頭の3枚までです。",
css="""#drop{border:2px dashed #c4b5fd;border-radius:10px;padding:18px;text-align:center;background:#faf7ff}#drop.on{background:#ede9fe;border-color:#7c3aed}
table.rs{width:100%;border-collapse:collapse;font-size:14px;background:#fff}table.rs th,table.rs td{border:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:middle;word-break:break-all}
table.rs td.nb{white-space:nowrap}table.rs button{padding:5px 9px;font-size:13px;margin:0 2px 2px 0}table.rs select{font-size:14px}
td.th{width:64px;text-align:center}td.th img{max-width:56px;max-height:56px;display:block;margin:auto}
.warnc{color:#b45309;font-size:12px}
@media (max-width:600px){table.fl,table.fl tbody,table.fl tr,table.fl td{display:block;width:auto}table.fl thead{display:none}table.fl tr{border:1px solid #e5e7eb;margin-bottom:8px}table.fl td{border:0}td.th img{margin:0}}
""",
form="""<h2>1. 画像を選ぶ（上から順に1枚1ページ）</h2>
<div id="drop"><p style="margin:0 0 6px">ここに画像（何枚でも）をドラッグするか、</p><input type="file" id="file" multiple accept="image/*,.heic,.heif"><p class="note" id="picked" style="margin:6px 0 0">画像が選ばれていません</p></div>
<div class="tblw" id="ftbl" style="display:none"><table class="rs fl"><thead><tr><th>順</th><th>画像</th><th>ファイル</th><th>回転</th><th>並べ替え</th></tr></thead><tbody id="flist"></tbody></table>
<p class="note"><button type="button" id="sortBtn" class="sub" style="padding:4px 8px;font-size:12px">ファイル名の順に並べる</button> <button type="button" id="clearBtn" class="sub" style="padding:4px 8px;font-size:12px">全部外す</button>　IMG_2 は IMG_10 より前になります。</p></div>
<h2>2. 作り方</h2>
<div class="row"><label class="mf"><span>用紙の大きさ</span><select id="size"><option value="a4">A4（210×297mm）</option><option value="b5">B5（182×257mm）</option><option value="a5">A5（148×210mm）</option><option value="a3">A3（297×420mm）</option><option value="hagaki">はがき（100×148mm）</option><option value="letter">レター（8.5×11インチ）</option><option value="fit">画像の縦横比のまま（長い辺 297mm）</option></select></label>
<label class="mf"><span>向き</span><select id="orient"><option value="auto">画像に合わせる（横長の画像は横置き）</option><option value="portrait">すべて縦置き</option><option value="landscape">すべて横置き</option></select></label>
<label class="mf"><span>余白</span><select id="margin"><option value="0">なし</option><option value="5">5mm</option><option value="10" selected>10mm</option><option value="15">15mm</option><option value="20">20mm</option></select></label>
<label class="mf"><span>置き方</span><select id="fill"><option value="contain">画像の全体を収める</option><option value="cover">用紙いっぱいに（はみ出しは切る）</option></select></label></div>
<div class="row"><label class="mf"><span>画質（ファイルの重さ）</span><select id="quality"><option value="high">高い（長い辺 3200 画素まで）</option><option value="std" selected>ふつう（2200 画素まで・おすすめ）</option><option value="small">軽く（1500 画素まで・メールに添付）</option></select></label>
<label class="mf"><span>できあがり</span><select id="mode"><option value="one">1つの PDF にまとめる</option><option value="each">1枚ずつ別の PDF に</option></select></label>
<label class="mf"><span>保存する名前（空欄なら自動）</span><input id="oname" style="width:14em" placeholder="例）領収書_12月"></label></div>
<p class="note" id="fitNote" style="display:none">「画像の縦横比のまま」は、画像ごとにページの大きさが変わります（余白は外側に足します）。</p>
<p class="note">写真の向き（スマートフォンで横にして撮ったなど）は自動で直します。それでも横を向いているときは、画像ごとに「回転」で直してください。画像は保存も送信もしません（作り方の設定だけこのブラウザに保存します）。</p>""",
run_label="PDF を作る",
result="""<div class="row noprint"><button id="zipBtn" disabled>まとめて ZIP で保存</button><span class="note" id="count"></span></div>
<div class="tblw"><table class="rs"><thead><tr><th>できた PDF</th><th></th></tr></thead><tbody id="list"></tbody></table></div>""",
print_note="できた PDF は画像を貼り付けたものです。文字の検索・コピー（OCR）はできません。透明な部分は白になります。",
intro="<b>画像・写真を PDF にまとめる</b>ツールです。スマートフォンで撮った申請書類・領収書・ホワイトボード・手書きのプリント、スキャナーで取り込んだ JPEG・PNG を、<b>好きな順に1つの PDF</b>にまとめます。<b>A4・B5 などの用紙の大きさ</b>、<b>縦横の自動合わせ</b>、<b>余白</b>、<b>回転</b>、<b>画質（ファイルの軽さ）</b>を選べます。画像はお使いのパソコン・スマートフォンのブラウザの中だけで処理し、どこにも送りません。",
shot_alt="見本の画像3枚（図・領収書・会議メモ）を A4 の PDF 1つにまとめた結果。できた PDF のページ数と大きさ、保存のボタン",
shots=[("screenshot-files.png", "まとめる画像の一覧の例。画像の小さな表示・回転・並べ替え")],
when=["申請・応募で「書類を PDF で提出」と言われたが、手元にあるのはスマートフォンで撮った写真だけ","領収書・レシートの写真を、月ごとに1つの PDF にまとめて経理に送りたい","スキャナーが JPEG で保存してしまい、何枚もの画像を1つの PDF にしたい","写真が重くてメールに添付できない。軽い PDF にまとめたい","個人情報の入った書類の写真を、インターネットの変換サイトにアップロードしたくない"],
can=["JPEG・PNG・WebP・GIF・BMP の画像を、何枚でも好きな順に1つの PDF にまとめます（↑↓・ファイル名の順）","用紙：A4・B5・A5・A3・はがき・レター、または画像の縦横比のまま。横長の画像は自動で横置きに（すべて縦置き・横置きも選べます）","余白（なし〜20mm）、画像の全体を収める／用紙いっぱいに（はみ出しは切る）","画像ごとに右に 90°・180°・270° 回します。スマートフォンの写真の向きの情報は自動で反映します","画質を3段階から選べます（「軽く」ならメールに添付しやすい大きさに）","1枚ずつ別の PDF にして ZIP でまとめて保存することもできます","画像はお使いのブラウザの中だけで処理し、アップロードしません。開いた後はインターネットにつながっていなくても動きます"],
cannot=["文字の読み取り（OCR）はしません。できた PDF の文字は検索・コピーできません","写真の傾き・ゆがみの補正（台形補正）、影や背景を消す処理はしません","HEIC（iPhone の標準の写真の形式）は、Safari 以外のブラウザでは読めません（iPhone の設定で「互換性優先」にするか、JPEG に変えてからお使いください）","PDF・Word・Excel のファイルは読めません（PDF どうしをまとめるのは別の道具です）","透明な部分は白になります。画像は JPEG として入れ直すため、「高い」でもわずかに画質が変わります","とても多くの画像（数百枚）・とても大きな画像は、端末によっては時間がかかるか、途中で止まることがあります"],
faq=[("無料の変換サイトと何が違いますか？","多くの無料サイトは画像をサーバーにアップロードして変換します。このツールは画像をお使いのブラウザの中だけで処理し、どこにも送らないので、免許証・保険証・給与明細などの写真でも使えます。枚数の制限もありません。"),("パソコンの「Microsoft Print to PDF」でできませんか？","1枚ずつなら可能です。このツールは、何枚もの画像の並べ替え・回転・用紙の大きさ・余白・画質をまとめて決めて、1つの PDF にできます。"),("スマートフォンでも使えますか？","使えます。写真のアプリから画像を選んで PDF にし、そのまま保存できます（保存先は端末によって違います）。"),("PDF をまとめたり分けたりもできますか？","この道具は画像から PDF を作るものです。できた PDF を別の PDF とまとめる・分けるのは「PDF の結合・分割」でできます。")],
related='できた PDF をほかの PDF とまとめる・分けるのは <a href="../pdf-ketsugo/">PDF の結合・分割・ページの抜き出し</a>、写真を小さくするのは <a href="../gazou-shukusho/">画像の一括縮小・圧縮</a>、書類を送る封筒は <a href="../fuutou-atena/">封筒の宛名印刷</a> にあります。できた PDF にページ番号を入れるのは <a href="../pdf-bangou/">PDF にページ番号・文字・スタンプを入れる</a>。逆に PDF を画像にするのは <a href="../pdf-gazou/">PDF を画像（PNG・JPEG）に変換</a>、写真に日付・文字を入れるのは <a href="../gazou-moji/">画像に文字・日付・ロゴを一括で入れる</a>。'))
