#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="pdf-gazou", name="PDF を画像（PNG・JPEG）に変換", price=500, limit=3, buy=BUY, scripts=["range.js"], pwa="#0369a1",
title="PDF を画像（PNG・JPEG）に変換｜ページごとに画像にして ZIP で保存。解像度（dpi）・ページの指定・複数の PDF",
desc="PDF をページごとに画像（PNG・JPEG・WebP）にするツール。解像度は 72〜600dpi か長い辺・幅のピクセルで指定、変換するページ（1-3, 5 など）を選べ、複数の PDF もまとめて ZIP で保存。日本語の PDF にも対応。PDF はブラウザの中だけで処理し、送信しません。500円・買い切り、お試し版あり。",
lead="PDF を<b>ページごとに画像（PNG・JPEG）</b>にして、<b>ZIP でまとめて保存</b>します。解像度（dpi）とページを選べます。",
demo_note="お試し版はすべての機能を使えて、変換できるのは最初の3ページまでです。",
css="""#drop{border:2px dashed #93c5fd;border-radius:10px;padding:18px;text-align:center;background:#f8fbff}#drop.on{background:#e0f2fe;border-color:#0369a1}
.pre{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.pre button{font-size:13px;padding:6px 10px}
table.rs{width:100%;border-collapse:collapse;font-size:14px;background:#fff}table.rs th,table.rs td{border:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top;word-break:break-all}table.rs td:last-child{width:5em;white-space:nowrap}table.rs td:first-child{width:110px}
img.th{max-width:100px;max-height:120px;display:block;border:1px solid #e5e7eb}
.warnc{color:#b45309;font-size:12px}
""",
form="""<h2>1. PDF を選ぶ</h2>
<div id="drop"><p style="margin:0 0 6px">ここに PDF（いくつでも）をドラッグするか、</p><input type="file" id="file" multiple accept="application/pdf,.pdf"><p class="note" id="picked" style="margin:6px 0 0">PDF が選ばれていません</p></div>
<h2>2. 画像の細かさと形式</h2>
<div class="pre"><span class="note" style="align-self:center">よく使う設定：</span>
<button type="button" class="sub" data-preset="dpi|150|image/png">資料・スライドに貼る（150dpi・PNG）</button>
<button type="button" class="sub" data-preset="dpi|300|image/png">印刷・細かい文字（300dpi・PNG）</button>
<button type="button" class="sub" data-preset="long|1600|image/jpeg">LINE・メール・SNS に送る（長い辺 1600px・JPEG）</button>
<button type="button" class="sub" data-preset="width|1200|image/jpeg">ホームページ・ブログ（幅 1200px・JPEG）</button></div>
<div class="row"><label class="mf"><span>大きさの決め方</span><select id="mode"><option value="dpi">解像度（dpi）</option><option value="long">長い辺のピクセル</option><option value="width">幅のピクセル</option></select></label>
<label class="mf"><span>値（dpi なら 72〜600）</span><input id="value" type="number" min="16" step="1" value="150" style="width:7em"></label>
<label class="mf"><span>形式</span><select id="fmt"><option value="image/png">PNG（文字・図がくっきり）</option><option value="image/jpeg">JPEG（写真・小さいファイル）</option><option value="image/webp">WebP</option></select></label>
<label class="mf"><span>画質（JPEG・WebP、30〜100）</span><input id="quality" type="number" min="30" max="100" value="90" style="width:5em"></label></div>
<h2>3. 変換するページ</h2>
<div class="row"><label class="mf" style="flex:1;min-width:14em"><span>空欄なら全部。例）1-3, 5, 8-　最後　奇数　偶数</span><input id="pages" placeholder="全部"></label></div>
<p class="note">A4 の1ページは、150dpi で 1240×1754、300dpi で 2480×3508 ピクセルになります。設定だけこのブラウザに保存されます。PDF は保存も送信もしません。</p>""",
run_label="画像に変換する",
result="""<div class="row noprint"><button id="zipBtn" disabled>まとめて ZIP で保存</button><span class="note" id="count"></span></div>
<div class="tblw"><table class="rs"><thead><tr><th>画像</th><th>ファイル</th><th></th></tr></thead><tbody id="list"></tbody></table></div>""",
print_note="画像のファイル名は「元の PDF の名前_p01.png」のように、ページの番号が付きます。元の PDF は変わりません。",
intro="PDF を<b>ページごとの画像（PNG・JPEG・WebP）</b>にするツールです。資料やチラシの PDF を<b>スライド・Word・LINE・SNS・ホームページに貼る</b>、印刷用に<b>300dpi</b>の画像にする、<b>1ページ目だけ</b>を画像にする、といったときに。解像度は <b>72〜600dpi</b> か<b>長い辺・幅のピクセル</b>で決められ、<b>変換するページ</b>（1-3, 5 など）を選べ、<b>いくつもの PDF をまとめて</b>変換して <b>ZIP で保存</b>できます。日本語の PDF にも対応。PDF はお使いのパソコンのブラウザの中だけで処理し、どこにも送りません。",
shot_alt="見本の PDF（3ページ）を 150dpi の PNG に変換した結果の一覧",
when=["PDF のチラシ・案内を、LINE・SNS・ホームページに画像で載せたい","PDF の資料の1ページを、PowerPoint・Word・Excel に画像として貼りたい","PDF を受け付けないフォームに、画像（JPEG・PNG）で出す必要がある","印刷用に、PDF を 300dpi・600dpi の画像にしたい","たくさんの PDF の1ページ目（表紙）だけを、まとめて画像にしたい"],
can=["PDF をページごとに PNG・JPEG・WebP の画像にします。いくつもの PDF をまとめて変換できます","大きさは解像度（72〜600dpi）か、長い辺・幅のピクセル（例：1600px）で決められます","変換するページを選べます（1-3, 5, 8- ／最後／奇数・偶数）","日本語の PDF（明朝・ゴシックの文字を含む）、写真やスキャンした PDF も画像にします","1枚ずつ保存するか、ZIP にまとめて保存。ファイル名は「元の名前_p01.png」","背景は白で書き出します（JPEG・PNG とも）"],
cannot=["開くのにパスワードが必要な PDF は変換できません。作成者が印刷かコピーを制限している PDF も変換しません","画像から PDF にするのは逆の道具です（<a href=\"../gazou-pdf/\">画像・写真を PDF にまとめる</a>）","文字を読み取ってテキストや Excel にする機能（OCR）はありません","PDF の入力欄に入れた文字・注釈は、PDF の作り方によっては画像に出ないことがあります","とても大きなページ（ポスターなど）を高い解像度にすると、ブラウザで扱える大きさ（約1,670万画素）まで縮めます","何百ページを一度に変換すると、パソコンによっては時間がかかるか、途中で止まることがあります（ページを分けて変換してください）"],
faq=[("無料の変換サイトと何が違いますか？","多くの無料サイトは PDF をサーバーに送って変換します。このツールは PDF をどこにも送らず、お使いのブラウザの中だけで変換するので、社外に出せない資料や個人情報の入った書類にも使えます。回数やファイルの大きさの制限もありません（パソコンの性能の範囲）。"),("どの解像度を選べばよいですか？","画面で見る・資料に貼るなら 150dpi、印刷する・細かい文字を読むなら 300dpi が目安です。LINE やメールで送るなら「長い辺 1600px」の JPEG にするとファイルが小さくなります。"),("PNG と JPEG はどちらがよいですか？","文字や線の多い資料は PNG がくっきりします。写真の多いチラシや、ファイルを小さくしたいときは JPEG を選んでください。"),("スマートフォンでも使えますか？","使えます。ただしページ数の多い PDF や高い解像度は、パソコンの方が快適です。")],
related='画像を PDF にまとめるのは <a href="../gazou-pdf/">画像・写真を PDF にまとめる</a>、PDF をまとめる・分けるのは <a href="../pdf-ketsugo/">PDF の結合・分割・ページの抜き出し</a>、PDF にページ番号を入れるのは <a href="../pdf-bangou/">PDF にページ番号・文字・スタンプを入れる</a>、画像を小さくするのは <a href="../gazou-shukusho/">画像の一括縮小・圧縮</a> にあります。同梱の pdf.js は Mozilla の Apache License 2.0 のソフトです（<a href="pdfjs/LICENSE.txt">使用許諾</a>）。'))
