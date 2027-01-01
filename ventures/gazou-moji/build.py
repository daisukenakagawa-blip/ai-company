#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
POS = '<option value="tl">左上</option><option value="tc">上の中央</option><option value="tr">右上</option><option value="ml">左の中央</option><option value="mc">真ん中</option><option value="mr">右の中央</option><option value="bl">左下</option><option value="bc">下の中央</option><option value="br" selected>右下</option>'
def pre(label, **kv):
    import json
    return f"<button type=\"button\" class=\"sub\" data-preset='{json.dumps(kv, ensure_ascii=False)}'>{label}</button>"
build(dict(slug="gazou-moji", name="画像に文字・日付・ロゴを一括で入れる（透かし・撮影日）", price=500, limit=3, buy=BUY, scripts=[], pwa="#0369a1",
title="画像に文字・日付・ロゴを一括で入れる｜写真に撮影日・「©」・「見本」の透かし・ロゴをまとめて入れて ZIP で保存",
desc="写真・画像にまとめて文字を入れるツール。撮影日（Exif）を「'27 01 02」「2027年1月2日」「令和9年1月2日」などの書き方で入れる、「© 店名」「見本」「社外秘」の文字や斜めに繰り返す透かし、ロゴの画像を右下などに。位置・大きさ・色・濃さ・縁取り・帯、ファイル名・番号の差し込み、ZIP で保存。ブラウザの中だけで処理し、画像は送信しません。500円・買い切り、お試し版あり。",
lead="写真をまとめて、<b>撮影日</b>・<b>「© 店名」「見本」などの文字</b>・<b>斜めの透かし</b>・<b>ロゴ</b>を同じ位置に入れ、<b>ZIP でまとめて保存</b>します。",
demo_note="お試し版はすべての機能を使えて、一度に作れるのは3枚までです。",
css="""#drop{border:2px dashed #93c5fd;border-radius:10px;padding:18px;text-align:center;background:#f8fbff}#drop.on{background:#e0f2fe;border-color:#0369a1}
.pre{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.pre button{font-size:13px;padding:6px 10px}
table.rs{width:100%;border-collapse:collapse;font-size:14px;background:#fff}table.rs th,table.rs td{border:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top;word-break:break-all}table.rs td:last-child{width:5em;white-space:nowrap}table.rs td:first-child{width:250px}
img.th{max-width:240px;max-height:240px;display:block;border:1px solid #e5e7eb}
@media (max-width:600px){table.rs td:first-child{width:130px}img.th{max-width:120px;max-height:160px}}
.warnc{color:#b45309;font-size:12px}
""",
form=f"""<h2>1. 画像を選ぶ</h2>
<div id="drop"><p style="margin:0 0 6px">ここに画像（何枚でも）をドラッグするか、</p><input type="file" id="file" multiple accept="image/*,.heic,.heif"><p class="note" id="picked" style="margin:6px 0 0">画像が選ばれていません</p></div>
<p class="note">JPEG・PNG・WebP・GIF・BMP。スマートフォンの写真の向き（縦・横）はそのまま保ちます。</p>
<h2>2. 入れる文字</h2>
<div class="pre"><span class="note" style="align-self:center">よく使う設定：</span>
{pre("撮影日（フィルム風・右下）", text="{撮影日}", dateFmt="film", pos="br", color="#ff8c1a", style="shadow", size="5", opacity="100", font="sans", bold=True)}
{pre("「© 店名」を右下に小さく", text="© 店名", pos="br", color="#ffffff", style="shadow", size="3", opacity="85", font="sans", bold=False)}
{pre("「見本」の斜めの透かし", text="見本", pos="tile", color="#ffffff", style="outline", size="8", opacity="35", font="sans", bold=True)}
{pre("工事・点検の写真（日付と番号・左上に帯）", text="{撮影日}\nNo.{番号3}", dateFmt="slash", pos="tl", color="#ffffff", style="band", size="4", opacity="100", font="sans", bold=True)}
{pre("「社外秘」を対角線に大きく", text="社外秘", pos="diag", color="#dc2626", style="outline", size="8", opacity="30", font="sans", bold=True)}</div>
<div class="row"><label class="mf" style="flex:1;min-width:16em"><span>文字（改行で2行以上も）。{{撮影日}}・{{ファイル名}}・{{番号}}・{{番号3}}（3桁）を差し込めます</span><textarea id="text" rows="2">{{撮影日}}</textarea></label></div>
<div class="row"><label class="mf"><span>日付の元</span><select id="dateSrc"><option value="exif">撮影日（無ければファイルの日付）</option><option value="exif-only">撮影日だけ（無ければ入れない）</option><option value="fixed">指定の日付</option></select></label>
<label class="mf" id="fixedWrap"><span>指定の日付</span><input id="fixedDate" type="date"></label>
<label class="mf"><span>日付の書き方</span><select id="dateFmt"><option value="film">'27 01 02（フィルム風）</option><option value="slash">2027/01/02</option><option value="dot">2027.01.02</option><option value="kanji">2027年1月2日</option><option value="wareki">令和9年1月2日</option><option value="time">2027/01/02 14:05（時刻つき）</option></select></label></div>
<h2>3. 位置と見た目</h2>
<div class="row"><label class="mf"><span>位置</span><select id="pos">{POS}<option value="tile">斜めに繰り返す（透かし）</option><option value="diag">対角線に大きく1つ</option></select></label>
<label class="mf"><span>大きさ（短い辺の %）</span><input id="size" type="number" min="0.5" max="30" step="0.5" value="5" style="width:5em"></label>
<label class="mf"><span>色</span><input id="color" type="color" value="#ff8c1a"></label>
<label class="mf"><span>濃さ（%）</span><input id="opacity" type="number" min="5" max="100" step="5" value="100" style="width:5em"></label>
<label class="mf"><span>飾り</span><select id="style"><option value="shadow">影</option><option value="outline">縁取り</option><option value="band">黒い帯の上に</option><option value="plain">なし</option></select></label>
<label class="mf"><span>書体</span><select id="font"><option value="sans">ゴシック</option><option value="serif">明朝</option></select></label>
<label class="mf" style="flex-direction:row;gap:4px;align-items:center"><input id="bold" type="checkbox" checked><span>太字</span></label>
<label class="mf"><span>端からの余白（%）</span><input id="margin" type="number" min="0" max="20" step="0.5" value="3" style="width:5em"></label></div>
<h2>4. ロゴの画像（任意）</h2>
<div class="row"><label class="mf"><span>ロゴ（透明な PNG がおすすめ）</span><input type="file" id="logo" accept="image/*"></label><button type="button" class="sub" id="logoClear">ロゴを外す</button><span class="note" id="logoPicked">ロゴは使わない</span></div>
<div class="row"><label class="mf"><span>ロゴの位置</span><select id="logoPos">{POS.replace(' selected', '').replace('value="bl"', 'value="bl" selected')}</select></label>
<label class="mf"><span>ロゴの幅（画像の幅の %）</span><input id="logoSize" type="number" min="2" max="80" value="15" style="width:5em"></label></div>
<h2>5. 保存のしかた</h2>
<div class="row"><label class="mf"><span>大きさ</span><select id="longMax"><option value="0">元のまま</option><option value="3000">長い辺 3000px 以下</option><option value="1920">長い辺 1920px 以下</option><option value="1280">長い辺 1280px 以下</option><option value="800">長い辺 800px 以下</option></select></label>
<label class="mf"><span>形式</span><select id="fmt"><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option><option value="same">元と同じ</option></select></label>
<label class="mf"><span>画質（30〜100）</span><input id="quality" type="number" min="30" max="100" value="92" style="width:5em"></label>
<label class="mf"><span>ファイル名の後ろ</span><input id="suffix" value="_文字入り" style="width:7em"></label>
<label class="mf"><span>{{番号}}の始まり</span><input id="startNo" type="number" min="0" value="1" style="width:5em"></label></div>
<p class="note">元の画像は変わりません（別のファイルとして保存します）。設定だけこのブラウザに保存されます。画像は保存も送信もしません。</p>""",
run_label="文字を入れる",
result="""<div class="row noprint"><button id="zipBtn" disabled>まとめて ZIP で保存</button><span class="note" id="count"></span></div>
<div class="tblw"><table class="rs"><thead><tr><th>できあがり</th><th>ファイル</th><th></th></tr></thead><tbody id="list"></tbody></table></div>""",
print_note="文字を入れた画像は、元の画像とは別のファイルとして保存されます。写真の位置情報・撮影した機種などの情報（Exif）は、作った画像には入りません（日付は文字として画像に入ります）。",
intro="写真や画像に<b>まとめて文字を入れる</b>ツールです。<b>撮影日</b>（写真に記録された日時）を「'27 01 02」「2027/01/02」「令和9年1月2日」などの書き方で右下に、ネットショップ・ブログの写真に「<b>© 店名</b>」、見本・下書きの画像に<b>斜めに繰り返す「見本」の透かし</b>、<b>ロゴの画像</b>を隅に。位置・大きさ・色・濃さ・影・縁取り・帯を選べ、何枚でも同じ位置に入れて<b>ZIP でまとめて保存</b>できます。画像はお使いのパソコンのブラウザの中だけで処理し、どこにも送りません。",
shot_alt="見本の写真に、撮影日をフィルム風（オレンジの文字）で右下に入れた例",
shots=[("screenshot-tile.png","「見本」・ファイル名・番号・撮影日を斜めに繰り返す透かしで入れ、左下にロゴを入れた例"),("screenshot-list.png","見本の写真2枚に撮影日を入れた結果の一覧（1枚ずつ、または ZIP で保存）")],
when=["スマホで撮った写真に、撮影した日付を入れてから印刷したい・アルバムにしたい","ネットショップ・フリマ・ブログに載せる商品写真に「© 店名」やロゴを入れて、無断転載を防ぎたい","見本・下書き・校正用の画像に「見本」「SAMPLE」の透かしを斜めに入れてから渡したい","点検・工事・現場の写真に、日付と番号（No.001…）をまとめて入れたい","学校・サークルの行事の写真に、行事名と日付を入れて配りたい"],
can=["何枚でもまとめて同じ位置・同じ見た目で入れます（ドラッグ＆ドロップか、ファイルを選ぶ）","写真に記録された撮影日（Exif）を読み、6つの書き方（フィルム風・2027/01/02・年月日・令和・時刻つきなど）で入れます。撮影日が無い写真はファイルの日付か、指定の日付に","文字に {ファイル名}・{番号}・{番号3}（001・002…）を差し込めます。2行以上の文字も","位置は四隅・上下左右の中央・真ん中、斜めに繰り返す透かし、対角線に大きく1つ。大きさ・色・濃さ・影・縁取り・黒い帯・ゴシック/明朝・太字","ロゴの画像（透明な PNG など）を、文字とは別の位置に入れられます","保存は JPEG・PNG・WebP・元と同じ、大きさは元のまま・長い辺 3000〜800px。1枚ずつ、または ZIP でまとめて"],
cannot=["iPhone の HEIC 形式は、Windows の Chrome・Edge では読めません（iPhone の設定で「互換性優先」にすると JPEG で撮れます）","写真ごとに違う位置や違う文字（別々の説明文）を入れることはできません（ファイル名・番号・撮影日の差し込みだけ）","すでに入っている日付や文字を消すことはできません","動画・PDF には入れられません（PDF は <a href=\"../pdf-bangou/\">PDF にページ番号・文字・スタンプを入れる</a>）","写真の情報（Exif）は、作った画像には残りません","透かしは画像の加工で防ぐものなので、無断転載を完全に防ぐものではありません"],
faq=[("撮影日はどこから読むのですか？","JPEG の写真に記録されている撮影日時（Exif の DateTimeOriginal）を読みます。スクリーンショットや、送る途中で写真の情報が消えた画像には撮影日が無いので、そのときはファイルの日付（更新日時）か、指定の日付を入れます。どちらを使ったかは結果の一覧に表示します。"),("写真はどこかに送られますか？","送られません。画像の読み込み・文字入れ・保存は、すべてお使いのブラウザの中で行います。"),("文字の大きさは写真ごとに変わりますか？","短い辺に対する割合で決めるので、大きな写真でも小さな写真でも同じ見た目の割合になります。横長と縦長の写真が混ざっても、右下なら右下に入ります。"),("スマートフォンでも使えますか？","使えます。ただし多くの写真を一度に作るときや ZIP の保存は、パソコンの方が快適です。")],
related='写真を小さくするのは <a href="../gazou-shukusho/">画像の一括縮小・圧縮</a>、写真を1つの PDF にするのは <a href="../gazou-pdf/">画像・写真を PDF にまとめる</a>、PDF に番号・「社外秘」を入れるのは <a href="../pdf-bangou/">PDF にページ番号・文字・スタンプを入れる</a>、証明写真は <a href="../shoumei-shashin/">証明写真のサイズに切り抜き</a> にあります。'))
