#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="gazou-shukusho", name="画像の一括縮小・圧縮（指定サイズ以下に）", price=500, limit=3, buy=BUY, scripts=[], pwa="#0369a1",
title="画像の一括縮小・圧縮｜写真をまとめて「1MB以下」「500KB以下」に。長い辺のピクセル指定・JPEG/WebP・位置情報の削除・ZIP で保存",
desc="写真・画像をまとめて小さくするツール。「1MB以下」「500KB以下」のように目標のファイルサイズを決めると、画質と大きさを自動で調整して収めます。長い辺・幅・高さのピクセル指定、割合、JPEG・WebP・PNG、スマホ写真の向きの自動補正、位置情報などの写真の情報（Exif）の削除、ZIP でまとめて保存。ブラウザの中だけで処理し、画像は送信しません。500円・買い切り、お試し版あり。",
lead="写真をまとめて<b>指定のファイルサイズ以下</b>（例：1MB・500KB）や<b>指定のピクセル</b>に縮め、<b>ZIP でまとめて保存</b>します。",
demo_note="お試し版はすべての機能を使えて、一度に縮められるのは3枚までです。",
css="""#drop{border:2px dashed #93c5fd;border-radius:10px;padding:18px;text-align:center;background:#f8fbff}#drop.on{background:#e0f2fe;border-color:#0369a1}
.pre{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.pre button{font-size:13px;padding:6px 10px}
table.rs{width:100%;border-collapse:collapse;font-size:14px;background:#fff}table.rs th,table.rs td{border:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top;word-break:break-all}table.rs td:last-child{width:5em;white-space:nowrap}
.warnc{color:#b45309;font-size:12px}
""",
form="""<h2>1. 画像を選ぶ</h2>
<div id="drop"><p style="margin:0 0 6px">ここに画像（何枚でも）をドラッグするか、</p><input type="file" id="file" multiple accept="image/*,.heic,.heif"><p class="note" id="picked" style="margin:6px 0 0">画像が選ばれていません</p></div>
<p class="note">JPEG・PNG・WebP・GIF・BMP。スマートフォンの写真の向き（縦・横）はそのまま保ちます。</p>
<h2>2. どこまで小さくするか</h2>
<div class="pre"><span class="note" style="align-self:center">よく使う設定：</span>
<button type="button" class="sub" data-preset="long|1600|1MB|image/jpeg">申し込み・応募の「1MB以下」</button>
<button type="button" class="sub" data-preset="long|1280|500KB|image/jpeg">メールの添付（500KB以下）</button>
<button type="button" class="sub" data-preset="long|1200||image/jpeg">ホームページ・ブログ（長い辺 1200px）</button>
<button type="button" class="sub" data-preset="long|800|200KB|image/jpeg">お便り・資料に貼る（200KB以下）</button></div>
<div class="row"><label class="mf"><span>大きさ（ピクセル）</span><select id="mode"><option value="long">長い辺を</option><option value="width">幅を</option><option value="height">高さを</option><option value="percent">割合（%）で</option><option value="none">変えない</option></select></label>
<label class="mf"><span>この値以下に</span><input id="value" type="number" min="1" step="1" value="1600" style="width:7em"></label>
<label class="mf"><span>目標のファイルサイズ（任意）</span><input id="limit" style="width:8em" placeholder="例）1MB・500KB"></label></div>
<div class="row"><label class="mf"><span>保存の形式</span><select id="fmt"><option value="image/jpeg">JPEG（写真向き）</option><option value="image/webp">WebP（より小さい）</option><option value="image/png">PNG（図・文字、透明を保つ）</option><option value="same">元と同じ</option></select></label>
<label class="mf"><span>画質（目標サイズが無いとき、30〜100）</span><input id="quality" type="number" min="30" max="100" value="85" style="width:5em"></label>
<label class="mf"><span>ファイル名の後ろに付ける文字</span><input id="suffix" value="_小" style="width:6em"></label></div>
<p class="note">目標のファイルサイズを入れると、画質を下げて収め、それでも大きいときは大きさも縮めます。1KB＝1024バイトで数えます（Windows の表示と同じ）。設定だけこのブラウザに保存されます。画像は保存も送信もしません。</p>""",
run_label="縮小する",
result="""<div class="row noprint"><button id="zipBtn" disabled>まとめて ZIP で保存</button><span class="note" id="count"></span></div>
<div class="tblw"><table class="rs"><thead><tr><th>元の画像</th><th>縮小した画像</th><th></th></tr></thead><tbody id="list"></tbody></table></div>""",
print_note="縮めた画像は、元の画像とは別のファイルとして保存されます（元の画像は変わりません）。写真の位置情報・撮影した機種などの情報（Exif）は、縮めた画像には入りません。",
intro="写真や画像を<b>まとめて小さくする</b>ツールです。申し込み・応募のフォームの「<b>1MB以下</b>」、メールの添付、ホームページ・お便りに貼る写真などに、<b>目標のファイルサイズ</b>（例：500KB）を決めるだけで、画質と大きさを自動で調整して収めます。<b>長い辺・幅・高さのピクセル</b>や<b>割合</b>でも縮められ、<b>JPEG・WebP・PNG</b>で保存、<b>ZIP でまとめて</b>ダウンロードできます。スマートフォンの写真の<b>向き</b>はそのまま、<b>位置情報などの写真の情報（Exif）は消えます</b>。画像はお使いのパソコンのブラウザの中だけで処理し、どこにも送りません。",
shot_alt="見本の写真2枚（4000×3000）を、長い辺 1600px・500KB以下に縮めた結果の一覧",
when=["申し込み・応募・申請のフォームに「1枚 1MB以下」「2MB以下」と書いてあり、スマホの写真が大きすぎて送れない","メールに写真を何枚も添付したいが、容量の上限を超えてしまう","ホームページ・ブログ・ネットショップに載せる写真を、同じ大きさにそろえて軽くしたい","学校・PTA・町内会のお便りや資料に貼る写真で、Word・Excel のファイルが重くなる","人に送る写真から、撮影した場所（位置情報）を消してから渡したい"],
can=["何枚でもまとめて縮めます（ドラッグ＆ドロップか、ファイルを選ぶ）。JPEG・PNG・WebP・GIF・BMP に対応","目標のファイルサイズ（例：1MB・500KB・200KB）を決めると、画質を自動で調整し、それでも収まらないときは大きさも縮めて収めます","長い辺・幅・高さを何ピクセル以下に、または割合（%）で縮めます。元より大きくはしません","保存の形式は JPEG・WebP・PNG・元と同じ から選べます。JPEG にするとき、透明な部分は白になります","スマートフォンの写真の向き（縦・横）を保ちます。位置情報・撮影の日時・機種などの写真の情報（Exif）は、縮めた画像には入りません","1枚ずつ保存するか、ZIP にまとめて保存。ファイル名は元の名前＋「_小」（変えられます）"],
cannot=["iPhone の HEIC 形式は、Windows の Chrome・Edge では読めません（iPhone の設定で「互換性優先」にすると JPEG で撮れます）","動画・PDF は縮められません。GIF の動きは最初の1コマだけになります","画像の切り抜き・明るさの補正・文字入れはしません（証明写真の大きさへの切り抜きは <a href=\"../shoumei-shashin/\">証明写真のサイズに切り抜き</a>、日付・文字・ロゴを入れるのは <a href=\"../gazou-moji/\">画像に文字・日付・ロゴを一括で入れる</a>）","撮影の日時などの写真の情報を残したまま縮めることはできません（必ず消えます）","とても大きな画像（1億画素を超えるものなど）や、何百枚を一度に縮めると、パソコンによっては時間がかかるか、途中で止まることがあります"],
faq=[("Windows の「ペイント」や「フォト」でも縮められますが、何が違いますか？","ペイントやフォトは1枚ずつ開いて大きさを変え、保存してファイルサイズを確かめる必要があります。このツールは何枚でもまとめて、「1MB以下」のように目標のファイルサイズに自動で収め、ZIP で保存できます。"),("写真はどこかに送られますか？","送られません。画像の読み込み・縮小・保存は、すべてお使いのブラウザの中で行います。インターネットにつながっていなくても、開いた後は動きます。"),("画質はどのくらい落ちますか？","目標のファイルサイズに収まる範囲で、いちばん高い画質を選びます。結果の一覧に、縮めた後の大きさ・ファイルサイズ・画質（100が最高）を表示しますので、気になる場合は目標のサイズを大きくしてやり直してください。"),("スマートフォンでも使えますか？","使えます。ただし多くの写真を一度に縮めるときや ZIP の保存は、パソコンの方が快適です。")],
related='写真・画像を1つの PDF にするのは <a href="../gazou-pdf/">画像・写真を PDF にまとめる</a>、複数の PDF を1つにまとめる・ページごとに分けるのは <a href="../pdf-ketsugo/">PDF の結合・分割・ページの抜き出し</a>、書類の宛名は <a href="../fuutou-atena/">封筒の宛名印刷</a>、はがきは <a href="../atena-hagaki/">はがきの宛名印刷</a>、写真を入れたはがきの文面は <a href="../hagaki-bunmen/">はがきの文面印刷</a> にあります。証明写真の大きさに切り抜くのは <a href="../shoumei-shashin/">証明写真のサイズに切り抜き</a>。写真に日付・「©」・透かしを入れるのは <a href="../gazou-moji/">画像に文字・日付・ロゴを一括で入れる</a>、PDF を画像にするのは <a href="../pdf-gazou/">PDF を画像に変換</a>。'))
