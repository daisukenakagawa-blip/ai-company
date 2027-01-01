#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="pdf-ketsugo", name="PDF の結合・分割・ページの抜き出し", price=500, limit=6, buy=BUY, scripts=["pdf-lib.min.js"], pwa="#b91c1c",
title="PDF の結合・分割・ページの抜き出し｜複数の PDF を1つに、1ページずつ・指定のページで分割、ページの削除・並べ替え・回転。送信なし",
desc="複数の PDF を好きな順に1つにまとめ、1ページずつ・Nページずつ・指定のページで分割。ページの抜き出し・削除・逆順の並べ替え・回転も。PDF はお使いのパソコンのブラウザの中だけで処理し、どこにも送信しません。インストール不要、500円・買い切り、お試し版あり。",
lead="複数の PDF を<b>1つにまとめる</b>、<b>ページごとに分ける</b>、<b>要るページだけ抜き出す</b>・<b>要らないページを消す</b>・<b>回す</b>をまとめて行います。",
demo_note="お試し版はすべての機能を使えて、作る PDF は合計6ページまでです。",
css="""#drop{border:2px dashed #fca5a5;border-radius:10px;padding:18px;text-align:center;background:#fffafa}#drop.on{background:#fee2e2;border-color:#b91c1c}
table.rs{width:100%;border-collapse:collapse;font-size:14px;background:#fff}table.rs th,table.rs td{border:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top;word-break:break-all}
table.rs td.nb{white-space:nowrap}table.rs button{padding:5px 9px;font-size:13px;margin:0 2px 2px 0}table.rs input{width:13em;font-size:14px;margin-top:3px}table.rs select{font-size:14px}
.warnc{color:#b45309;font-size:12px}
@media (max-width:600px){table.fl,table.fl tbody,table.fl tr,table.fl td{display:block;width:auto}table.fl thead{display:none}table.fl tr{border:1px solid #e5e7eb;margin-bottom:8px}table.fl td{border:0}}
""",
form="""<h2>1. PDF を選ぶ（上から順につなぎます）</h2>
<div id="drop"><p style="margin:0 0 6px">ここに PDF（何個でも）をドラッグするか、</p><input type="file" id="file" multiple accept=".pdf,application/pdf"><p class="note" id="picked" style="margin:6px 0 0">PDF が選ばれていません</p></div>
<div class="tblw" id="ftbl" style="display:none"><table class="rs fl"><thead><tr><th>順</th><th>ファイル</th><th>ページ</th><th>回転</th><th>並べ替え</th><th></th></tr></thead><tbody id="flist"></tbody></table>
<p class="note">ページの書き方：「1-3, 5, 8-」（8ページから最後まで）、「5-1」（逆の順）、「奇数」「偶数」「最後」。「除くページ」にすると、書いたページを消して残りを使います。<button type="button" id="clearBtn" class="sub" style="padding:4px 8px;font-size:12px">全部外す</button></p></div>
<h2>2. 作り方</h2>
<div class="row"><label class="mf"><span>できあがり</span><select id="mode"><option value="one">1つの PDF にまとめる</option><option value="each">1ページずつの PDF に分ける</option><option value="every">決まったページ数ずつに分ける</option><option value="ranges">指定のページで分ける</option></select></label>
<label class="mf"><span>&nbsp;</span><input id="val" style="width:14em;display:none"></label>
<label class="mf"><span>保存する名前（空欄なら自動）</span><input id="oname" style="width:14em" placeholder="例）申請書類一式"></label></div>
<p class="note">分けるときは「名前_1-3.pdf」のように、つないだ後のページ番号が付き、ZIP でまとめて保存できます。元の PDF は変わりません。PDF は保存も送信もしません（作り方の設定だけこのブラウザに保存します）。</p>""",
run_label="PDF を作る",
result="""<div class="row noprint"><button id="zipBtn" disabled>まとめて ZIP で保存</button><span class="note" id="count"></span></div>
<div class="tblw"><table class="rs"><thead><tr><th>できた PDF</th><th></th></tr></thead><tbody id="list"></tbody></table></div>""",
print_note="できた PDF は、元の PDF とは別のファイルとして保存されます。しおり（目次）・リンク・入力欄（フォーム）は、できた PDF には引き継がれないことがあります。",
intro="<b>PDF の結合・分割</b>のツールです。申請書類・見積書・スキャンした書類など<b>複数の PDF を好きな順に1つにまとめる</b>、<b>1ページずつ・決まったページ数ずつ・指定のページで分ける</b>、<b>要るページだけ抜き出す</b>・<b>要らないページを消す</b>、<b>逆の順に並べ替える</b>、<b>横向きのページを回す</b>を、まとめて行います。PDF はお使いのパソコンのブラウザの中だけで処理し、どこにも送りません。",
shot_alt="見本の PDF 2つ（3ページと2ページ）を1つにまとめた結果。できた PDF のページ数と大きさ、保存のボタン",
shots=[("screenshot-files.png", "結合する PDF の一覧の例。ファイルごとに使うページ・回転・並べ替え")],
when=["申請・応募で「書類を1つの PDF にまとめて提出」と言われたが、スキャンした PDF がばらばら","まとめてスキャンした PDF を、1人分・1枚ずつのファイルに分けたい","大きな PDF から必要なページだけを抜き出して、人に送りたい","白紙のページ・要らないページを消したい、横向きのページを正しい向きに回したい","PDF をインターネットのサイトにアップロードして加工するのは、個人情報が入っていて避けたい"],
can=["何個の PDF でも、好きな順に1つにまとめます（↑↓で並べ替え）","ファイルごとに、使うページ（例：1-3, 5, 8-）か除くページを指定。「5-1」で逆の順、「奇数」「偶数」「最後」も使えます","ファイルごとに右に 90°・180°・270° 回します（元の向きに足して回します）","1ページずつ、決まったページ数ずつ（例：2ページずつ）、指定のページ（例：1-3 / 4-6 / 7-）で分けて、ZIP でまとめて保存","保存する名前を決められます。分けたファイルには「名前_1-3.pdf」のようにページ番号が付きます","PDF はお使いのパソコンのブラウザの中だけで処理し、アップロードしません。開いた後はインターネットにつながっていなくても動きます"],
cannot=["パスワードや編集の制限がかかった PDF は読めません","ページの中身（文字・画像）の書き換え、文字の検索（OCR）、PDF の圧縮はしません","ページの見た目の小さな一覧（サムネイル）は出ません。ページ番号で指定してください","しおり（目次）・リンク・入力欄（フォーム）・電子署名は、できた PDF に引き継がれないことがあります（電子署名のある PDF を結合すると署名は無効になります）","Word・Excel・画像から PDF を作ることはできません（Word・Excel は「PDF として保存」、写真・画像は <a href=\"../gazou-pdf/\">画像・写真を PDF にまとめる</a> をお使いください）","とても大きな PDF（数百 MB・数千ページ）は、パソコンによっては時間がかかるか、途中で止まることがあります"],
faq=[("無料の PDF 結合サイトと何が違いますか？","多くの無料サイトは PDF をサーバーにアップロードして処理します。このツールは PDF をお使いのパソコンのブラウザの中だけで処理し、どこにも送らないので、個人情報・社外秘の書類でも使えます。ファイルの数の制限もありません。"),("パソコンに最初から入っているアプリでできませんか？","PDF を見るアプリによっては、ページの削除や結合ができるものもあります。このツールは、何個のファイルの結合、1ページずつ・指定のページでの分割と ZIP での保存、逆の順、ファイルごとの回転まで、1つの画面でまとめて行えます。"),("できた PDF の画質は落ちますか？","落ちません。ページをそのまま写して新しい PDF にするので、文字や画像は元のままです。"),("スマートフォンでも使えますか？","使えます。ただし多くのファイルや大きな PDF を扱うときは、パソコンの方が快適です。")],
related='写真を小さくするのは <a href="../gazou-shukusho/">画像の一括縮小・圧縮</a>、書類を送る封筒は <a href="../fuutou-atena/">封筒の宛名印刷</a>、送付状は <a href="../soufujou/">送付状の作成</a> にあります。ページ番号・「社外秘」の印を入れるのは <a href="../pdf-bangou/">PDF にページ番号・文字・スタンプを入れる</a>。PDF をページごとの画像にするのは <a href="../pdf-gazou/">PDF を画像（PNG・JPEG）に変換</a>。'))
