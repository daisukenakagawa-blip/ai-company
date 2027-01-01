#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
POS = '<option value="bc">下の中央</option><option value="br">下の右</option><option value="bl">下の左</option><option value="tc">上の中央</option><option value="tr">上の右</option><option value="tl">上の左</option>'
COL = '<option value="black">黒</option><option value="gray">灰色</option><option value="red">赤</option><option value="blue">青</option>'
build(dict(slug="pdf-bangou", name="PDF にページ番号・文字・スタンプを入れる", price=500, limit=3, buy=BUY, scripts=["pdf-lib.min.js", "range.js"], pwa="#1d4ed8",
title="PDF にページ番号・文字・スタンプを入れる｜通し番号・「社外秘」などの透かし・日付。複数の PDF にまとめて。送信なし",
desc="PDF にページ番号（1 / 10、- 1 -、P. 1 など）を入れ、表紙を飛ばす・何番から始める・複数の PDF に通し番号も。「社外秘」「複製禁止」「控え」などの文字を、斜めの透かし・枠で囲んだスタンプで。PDF はブラウザの中だけで処理し、送信しません。500円・買い切り、お試し版あり。",
lead="PDF に<b>ページ番号</b>と、「社外秘」「控え」「2027年1月提出」などの<b>文字・スタンプ</b>をまとめて入れます。",
demo_note="お試し版はすべての機能を使えて、できる PDF は最初のファイルの最初の3ページまでです。",
css="""#drop{border:2px dashed #93c5fd;border-radius:10px;padding:18px;text-align:center;background:#f8fbff}#drop.on{background:#dbeafe;border-color:#1d4ed8}
table.rs{width:100%;border-collapse:collapse;font-size:14px;background:#fff}table.rs th,table.rs td{border:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top;word-break:break-all}
table.rs td.nb{white-space:nowrap}table.rs button{padding:5px 9px;font-size:13px;margin:0 2px 2px 0}
.warnc{color:#b45309;font-size:12px}.chk{display:flex;gap:6px;align-items:center;font-size:15px;font-weight:600;margin:10px 0 2px}.opt{border-left:3px solid #bfdbfe;padding:2px 0 2px 12px;margin:4px 0 8px}
input.n{width:5.5em}
""",
form=f"""<h2>1. PDF を選ぶ</h2>
<div id="drop"><p style="margin:0 0 6px">ここに PDF（何個でも）をドラッグするか、</p><input type="file" id="file" multiple accept=".pdf,application/pdf"><p class="note" id="picked" style="margin:6px 0 0">PDF が選ばれていません</p></div>
<div class="tblw" id="ftbl" style="display:none"><table class="rs"><thead><tr><th>順</th><th>ファイル</th><th></th></tr></thead><tbody id="flist"></tbody></table>
<p class="note">ファイルごとに、番号を入れた PDF を作ります（1つにまとめるのは <a href="../pdf-ketsugo/">PDF の結合・分割</a>）。「通し番号」にすると、上のファイルから順に番号が続きます。<button type="button" id="clearBtn" class="sub" style="padding:4px 8px;font-size:12px">全部外す</button></p></div>
<h2>2. 入れるもの</h2>
<label class="chk"><input type="checkbox" id="numOn" checked> ページ番号を入れる</label>
<div class="opt" id="numBox">
<div class="row"><label class="mf"><span>書き方</span><select id="fmt"><option value="plain">1</option><option value="dash">- 1 -</option><option value="slash">1 / 10</option><option value="p">P. 1</option><option value="page">1 ページ</option><option value="pageof">1 / 10 ページ</option></select></label>
<label class="mf"><span>位置</span><select id="npos">{POS}</select></label>
<label class="mf"><span>文字の大きさ（pt）</span><input id="nsize" class="n" value="10" inputmode="decimal"></label>
<label class="mf"><span>端からの距離（mm）</span><input id="nmargin" class="n" value="10" inputmode="decimal"></label>
<label class="mf"><span>色</span><select id="ncolor">{COL}</select></label></div>
<div class="row"><label class="mf"><span>最初の番号</span><input id="start" class="n" value="1" inputmode="numeric"></label>
<label class="mf"><span>番号を入れない先頭のページ数（表紙など）</span><input id="skip" class="n" value="0" inputmode="numeric"></label>
<label class="mf"><span>桁</span><select id="digits"><option value="0">そろえない（1, 2…）</option><option value="2">2桁（01）</option><option value="3">3桁（001）</option><option value="4">4桁（0001）</option></select></label></div>
<div class="row"><label><input type="checkbox" id="countSkip"> 番号を入れないページも数える（表紙を1として、2ページ目に「2」）</label></div>
<div class="row"><label><input type="checkbox" id="cont"> 複数のファイルで通し番号にする</label></div>
<div class="row"><label class="mf"><span>前に付ける文字（例：資料1-）</span><input id="prefix" style="width:10em"></label><label class="mf"><span>後ろに付ける文字</span><input id="suffix" style="width:8em"></label><span class="note" id="fmtEx"></span></div>
</div>
<label class="chk"><input type="checkbox" id="stOn"> 文字・スタンプを入れる（「社外秘」「控え」など）</label>
<div class="opt" id="stBox" style="display:none">
<div class="row"><label class="mf"><span>入れる文字</span><input id="stText" style="width:16em" placeholder="例）社外秘／控え／複製禁止／2027年1月10日 提出"></label>
<label class="mf"><span>位置</span><select id="spos"><option value="tr">上の右</option><option value="tl">上の左</option><option value="tc">上の中央</option><option value="br">下の右</option><option value="bl">下の左</option><option value="bc">下の中央</option><option value="c">真ん中</option><option value="c45">真ん中・斜め 45°</option><option value="diag">真ん中・対角線（透かし）</option></select></label>
<label class="mf"><span>文字の大きさ（pt）</span><input id="ssize" class="n" value="24" inputmode="decimal"></label>
<label class="mf"><span>色</span><select id="scolor"><option value="red">赤</option>{COL.replace('<option value="red">赤</option>', '')}</select></label>
<label class="mf"><span>濃さ</span><select id="sop"><option value="100">100%</option><option value="60">60%</option><option value="30">30%（透かし）</option><option value="15">15%（薄い透かし）</option></select></label></div>
<div class="row"><label><input type="checkbox" id="sbox" checked> 枠で囲む（ハンコ風）</label><label><input type="checkbox" id="sbold" checked> 太字</label>
<label class="mf"><span>入れるページ</span><select id="swhich"><option value="all">全部のページ</option><option value="first">最初のページだけ</option><option value="range">ページを指定</option></select></label>
<label class="mf"><span>&nbsp;</span><input id="srange" style="width:10em;display:none" placeholder="例）1-3, 5"></label></div>
</div>
<div class="row"><label class="mf"><span>保存する名前の後ろに付ける文字</span><input id="suffixName" style="width:10em" value="_番号付き"></label></div>
<p class="note">元の PDF は変わりません。PDF は保存も送信もしません（入れ方の設定だけこのブラウザに保存します）。</p>""",
run_label="PDF を作る",
result="""<div class="row noprint"><button id="zipBtn" disabled>まとめて ZIP で保存</button><span class="note" id="count"></span></div>
<div class="tblw"><table class="rs"><thead><tr><th>できた PDF</th><th></th></tr></thead><tbody id="list"></tbody></table></div>""",
print_note="「開いて確かめる」で、番号の位置・大きさを確かめてから保存してください。日本語の文字は、きれいに印刷できる細かさの画像として入ります（PDF の文字の検索・コピーの対象にはなりません）。",
intro="<b>PDF にページ番号を入れる</b>ツールです。会議の資料・申請書類・報告書・論文・見積書などの PDF に、<b>1 / 10、- 1 -、P. 1 などのページ番号</b>を入れます。<b>表紙には入れない</b>、<b>何番から始める</b>、<b>複数の PDF に通し番号</b>もできます。あわせて「<b>社外秘</b>」「<b>控え</b>」「<b>複製禁止</b>」「<b>2027年1月10日 提出</b>」などの文字を、<b>枠で囲んだスタンプ</b>や<b>斜めの透かし</b>で入れられます。PDF はお使いのパソコンのブラウザの中だけで処理し、どこにも送りません。",
shot_alt="見本の PDF の表紙の次のページに、下の中央に「1 / 4」のページ番号、右上に赤い枠の「社外秘」を入れたところ",
shots=[("screenshot-form.png", "入れ方の設定：ページ番号の書き方・位置・表紙を飛ばす・通し番号、スタンプの文字・位置・濃さ")],
when=["会議の資料・配布資料に、ページ番号を入れ忘れて PDF にしてしまった","Word・Excel・スキャンで作ったいくつもの PDF に、通しのページ番号を入れて「資料一式」にしたい","表紙には番号を入れずに、2ページ目から「1」にしたい","社外に出さない資料に「社外秘」、手元に残す書類に「控え」、提出日を入れたい","PDF をインターネットのサイトにアップロードして加工するのは、社外秘・個人情報が入っていて避けたい"],
can=["ページ番号の書き方：1／- 1 -／1 / 10／P. 1／1 ページ／1 / 10 ページ。前後に「資料1-」などの文字、01・001 のように桁をそろえることも","位置（下・上の中央・右・左）、文字の大きさ、端からの距離、色（黒・灰色・赤・青）","表紙など先頭の何ページかに番号を入れない（その分を数えるか数えないかを選べます）、何番から始めるか","複数の PDF をまとめて処理し、ファイルごとに1から、または通し番号に。ZIP でまとめて保存","文字・スタンプ：好きな文字を、枠で囲んだハンコ風・真ん中・斜め 45°・対角線の透かしで。濃さ（100%〜15%）、全部のページ・最初のページだけ・指定のページ","横向きのページ・回転しているページでも、見たときの向きで正しい位置に入れます。元の文字や画像の画質は落ちません"],
cannot=["パスワードや編集の制限がかかった PDF は読めません","元から入っているページ番号を消すことはできません（重なる場合は位置を変えてください）","日本語の文字は細かい画像として入るため、PDF の中の文字として検索・コピーはできません（英数字の番号は文字として入ります）","画像のハンコ（印影）・ロゴの画像を貼ること、文字の字体を選ぶことはできません","画面の中にページの小さな一覧（サムネイル）は出ません。「開いて確かめる」でブラウザの PDF の画面を開いて確かめてください","電子署名のある PDF に入れると、署名は無効になります"],
faq=[("無料のページ番号のサイトと何が違いますか？","多くの無料サイトは PDF をサーバーにアップロードして処理します。このツールは PDF をお使いのパソコンのブラウザの中だけで処理し、どこにも送らないので、社外秘・個人情報の入った書類でも使えます。ファイルの数・ページ数の制限もありません。"),("Word で番号を入れてから PDF にするのと何が違いますか？","元の Word・Excel が手元にない PDF、スキャンした PDF、いくつかのソフトで作った PDF をまとめるときに便利です。表紙を飛ばす・通し番号・スタンプを、PDF のまま入れられます。"),("できた PDF の画質は落ちますか？","落ちません。元のページの上に番号と文字を書き足すだけです。"),("スマートフォンでも使えますか？","使えます。ただし多くのファイルや大きな PDF を扱うときは、パソコンの方が快適です。")],
related='PDF を1つにまとめる・分けるのは <a href="../pdf-ketsugo/">PDF の結合・分割・ページの抜き出し</a>、写真から PDF を作るのは <a href="../gazou-pdf/">画像・写真を PDF にまとめる</a>、送付状は <a href="../soufujou/">送付状の作成</a> にあります。PDF を画像にするのは <a href="../pdf-gazou/">PDF を画像（PNG・JPEG）に変換</a>、写真に文字・透かしを入れるのは <a href="../gazou-moji/">画像に文字・日付・ロゴを一括で入れる</a>。'))
