#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="shoumei-shashin", name="証明写真のサイズに切り抜き・L判に並べて印刷", price=300, limit=1, buy=BUY, pwa="#0369a1",
title="証明写真を自分で作る｜スマホの写真を 30×40・35×45mm などに切り抜き、L判・2L判・A4 に並べてプリント。写真は送信なし",
desc="スマートフォンで撮った写真を、履歴書の 30×40mm・パスポートやマイナンバーカードの 35×45mm などの大きさに切り抜き、L判・2L判・A4 に何枚も並べた画像にします。コンビニや写真店のプリント、家庭のプリンターで印刷して切るだけ。Web 応募用の1枚の画像も。写真は送信しません。300円・買い切り、お試し版あり。",
lead="スマートフォンの写真を<b>証明写真の大きさに切り抜き</b>、<b>L判などの用紙に並べた画像</b>にします。",
demo_note="お試し版はすべての機能を使えますが、できる画像に「お試し版」の文字が入ります。",
css="""#pvw{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}#pv{border:1px solid #cbd5e1;touch-action:none;cursor:grab;max-width:100%;background:#fff}
.sl{display:grid;grid-template-columns:7.5em 1fr 3.5em;gap:6px;align-items:center;font-size:14px;max-width:420px;margin:4px 0}.sl input{width:100%}
.nudges button{padding:4px 10px;font-size:13px;margin:2px}.outs{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}.outs figure{margin:0;max-width:100%}
.outs img{border:1px solid #cbd5e1;background:#fff;max-width:100%}#sheetImg{max-height:460px}#oneImg{max-height:220px}
""",
form="""<h2>1. 写真を選ぶ</h2>
<p><input type="file" id="file" accept="image/*"> <span class="note" id="picked">写真が選ばれていません</span></p>
<p class="note">明るい無地の壁の前で、正面から、肩まで入るように撮った写真がおすすめです。写真はこのブラウザの中だけで扱い、送信も保存もしません。</p>
<h2>2. 大きさを選んで、位置を合わせる</h2>
<div class="row"><label class="mf"><span>写真の大きさ</span><select id="size" style="max-width:100%"></select></label></div>
<div class="row" id="customBox" style="display:none"><label class="mf"><span>幅（mm）</span><input id="cw" value="30" style="width:5em" inputmode="decimal"></label><label class="mf"><span>高さ（mm）</span><input id="ch" value="40" style="width:5em" inputmode="decimal"></label></div>
<div id="pvw"><div><canvas id="pv" width="300" height="400" aria-label="写真の枠。ドラッグで写真を動かせます"></canvas><p class="note" id="pvInfo" style="max-width:300px"></p></div>
<div style="flex:1;min-width:250px">
<div class="sl"><span>大きさ</span><input type="range" id="zoom" min="100" max="400" value="100"><span id="zoomV"></span></div>
<div class="sl"><span>傾き</span><input type="range" id="rot" min="-15" max="15" step="0.5" value="0"><span id="rotV"></span></div>
<div class="sl"><span>明るさ</span><input type="range" id="bright" min="-50" max="50" value="0"><span id="brightV"></span></div>
<div class="sl"><span>コントラスト</span><input type="range" id="contrast" min="-50" max="50" value="0"><span id="contrastV"></span></div>
<p class="nudges">位置：<button type="button" class="sub nudge" data-d="u">↑</button><button type="button" class="sub nudge" data-d="d">↓</button><button type="button" class="sub nudge" data-d="l">←</button><button type="button" class="sub nudge" data-d="r">→</button><button type="button" class="sub nudge" data-d="c">中央に戻す</button></p>
<p><label><input type="checkbox" id="guide" checked> 目安の線を出す（頭の上・あご・中心。印刷には入りません）</label><br><label><input type="checkbox" id="mono"> 白黒にする</label></p>
<p class="note">目安の線は、パスポートの写真の目安（頭の上の余白 約4mm、頭の上からあごまで 約34mm）をもとにしています。提出先ごとに顔の大きさ・背景などの決まりがあるので、必ず提出先の案内で確かめてください。</p>
</div></div>
<h2>3. 並べる用紙</h2>
<div class="row"><label class="mf"><span>用紙</span><select id="paper"></select></label>
<label class="mf"><span>写真の間（mm）</span><select id="gap"><option value="2">2mm</option><option value="0">すき間なし</option><option value="4">4mm</option></select></label>
<label class="mf"><span>細かさ</span><select id="dpi"><option value="300">300 dpi（ふつう）</option><option value="350">350 dpi</option><option value="600">600 dpi（細かい）</option></select></label></div>
<p><label><input type="checkbox" id="cut" checked> 切り取りの線を入れる（薄い灰色）</label> <span class="note" id="layInfo"></span></p>""",
run_label="証明写真の画像を作る",
result="""<div class="outs"><figure><img id="sheetImg" alt="用紙に並べた証明写真"><figcaption class="note" id="sheetImgL"></figcaption><p><button id="saveSheet" type="button">用紙の画像を保存（JPEG）</button></p></figure>
<figure><img id="oneImg" alt="1枚の証明写真"><figcaption class="note" id="oneImgL"></figcaption><p><button id="saveOne" type="button" class="sub">1枚の画像を保存（JPEG）</button></p></figure></div>""",
print_note="写真店・コンビニのプリントでは、用紙の画像を「L判」などで、<b>ふちなし・画像の補正なし（トリミングしない）</b>で注文してください。家庭のプリンターでは「用紙に合わせる」を切り、写真用紙の大きさ・倍率 100% で印刷します。まず1枚印刷して、写真が指定の大きさ（例：30×40mm）になっているか定規で確かめてください。",
intro="<b>証明写真を自分で作る</b>ための道具です。スマートフォンで撮った写真を、<b>履歴書の 30×40mm</b>、<b>パスポート・マイナンバーカードの 35×45mm</b>、<b>24×30mm</b> などの大きさに切り抜き、<b>L判・2L判・はがき大・A4 に何枚も並べた画像</b>にします。あとはコンビニ・写真店のプリントか家庭のプリンターで印刷して、切り取り線で切るだけ。Web での応募に使う<b>1枚の画像</b>も保存できます。写真はお使いのブラウザの中だけで扱い、どこにも送りません。",
shot_alt="見本のイラストを 30×40mm に切り抜き、L判に並べた画像と、位置を合わせる画面",
shots=[("screenshot-adjust.png", "位置を合わせる画面：写真の枠、頭の上・あごの目安の線、大きさ・傾き・明るさのつまみ")],
when=["就職・アルバイト・受験の願書・資格の申請で、証明写真が何枚も要る","証明写真機は1回数百円〜1,000円ほどかかり、撮り直しもしにくい","スマートフォンで撮った写真を、決まった大きさで印刷したい","Web のエントリーで、決まった縦横の画像を出したい","写真をインターネットのサイトにアップロードして加工したくない"],
can=["大きさ：30×40・35×45・24×30・25×30・40×50・45×45・51×51mm、そのほか mm で指定","写真をドラッグして位置、つまみで大きさ・傾き・明るさ・コントラストを合わせる。白黒にもできる","頭の上・あご・中心の目安の線（画面だけ。印刷には入りません）","L判（89×127mm）・2L判・はがき大・A4 に、入るだけ並べ、切り取りの線も（例：L判に 30×40mm なら6枚、35×45mm なら4枚。多く入る向きに自動で並べます）","300・350・600 dpi の JPEG で保存。1枚だけの画像（例：30×40mm・300dpi で 354×472 画素）も","写真は送信も保存もしません。スマートフォンでも使えます"],
cannot=["背景を消す・色を変える、顔のレタッチ（肌・目など）はしません","提出先の規格（顔の大きさ・背景の色・影・服装・撮影から何か月以内か）に合っているかの判定はしません。提出先の案内で確かめてください","印刷・プリントの注文はしません（できた画像を、写真店・コンビニのプリントや家庭のプリンターでお使いください）","プリントの機械によっては、画像のふちが少し切られることがあります（写真のまわりに余白をとって並べています）","iPhone の HEIC 形式の写真は、パソコンのブラウザによっては読めません（JPEG で書き出してください）","オンラインのパスポート申請など、申請のサイトが写真の条件を細かく確かめるものでは、規格に合わないと受け付けられないことがあります"],
faq=[("証明写真機と比べてどうですか？","証明写真機は規格に合わせた撮影・照明が整っていて、提出先によってはそちらが確実です。この道具は、自分で撮った写真を何枚でも、好きなだけ撮り直して並べられるのが利点です。"),("無料のアプリと何が違いますか？","インストールや会員登録が要らず、写真をどこにも送りません。パソコンでもスマートフォンでも同じように使えます。"),("本当に 30×40mm で印刷されますか？","画像は指定の dpi で、写真の大きさがちょうど 30×40mm になるように作ります。プリントの注文で「ふちなし」「補正なし」を選び、家庭のプリンターでは倍率 100% にしてください。まず1枚で確かめることをおすすめします。"),("顔の大きさが決まっている申請に使えますか？","目安の線に合わせて大きさを調整できますが、規格に合っているかは提出先の案内で確かめてください。")],
related='できた写真を貼る履歴書を送るときは <a href="../fuutou-atena/">封筒の宛名印刷</a>、写真の容量を小さくするのは <a href="../gazou-shukusho/">画像の一括縮小</a>、受験の予定は <a href="../juken-nittei/">受験の日程表</a> にあります。'))
