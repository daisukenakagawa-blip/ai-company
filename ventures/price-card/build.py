#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
build(dict(slug="price-card", name="プライスカード（値札）の一括印刷", price=500, limit=8, buy="https://buy.stripe.com/fZu4gAb4Yfqj3jCgQS1gs13",
title="プライスカード・値札を商品の一覧から一括印刷（税込を自動計算・8%と10%）",
desc="Excel の商品の一覧を貼り付けるだけで、プライスカード（値札）を A4 にまとめて印刷。税抜から税込を自動計算（8%・10%、端数処理を選択）、名刺サイズ・棚札・A6・A5 の5種類、値下げの札、産地や説明、枚数の指定に対応。小さなお店・直売所・バザーに。500円・買い切り、お試し版あり。",
lead="商品の一覧（Excel・CSV）を貼り付けると、<b>税込の価格を自動で計算したプライスカード（値札・棚札）</b>を A4 にまとめて印刷できます。",
demo_note="お試し版はすべての機能を使えて、作れるのは先頭8枚までです。",
css=""".pc{position:absolute;display:flex;flex-direction:column;overflow:hidden;background:#fff;line-height:1.2}
.pc.cut{outline:.1mm dashed #9aa1ab;outline-offset:-.05mm}
.pc>*{flex:none}.nm{font-weight:700;white-space:nowrap}.nm.two{white-space:normal;display:block;max-height:2.4em;overflow:hidden;line-height:1.2}
.nt{color:#444;white-space:nowrap;margin-top:.15em}
.tg{align-self:flex-start;color:#fff;border-radius:.3em;padding:.1em .6em;margin-bottom:.25em;font-weight:700;white-space:nowrap}
.pr{margin-top:auto;text-align:right;white-space:nowrap}.pr .l{text-align:left;color:#333}.pr .od{color:#333}
.v{font-weight:800;line-height:1.05;font-variant-numeric:tabular-nums}.v small{font-size:.42em;font-weight:700}.v i{font-style:normal;font-size:.72em;font-weight:400;color:#333}
.sp{color:#666;text-align:left;margin-top:.1em}
.mincho .sheet{font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif}.maru .sheet{font-family:"Hiragino Maru Gothic ProN","BIZ UDGothic","Yu Gothic","Noto Sans JP",sans-serif}
""",
form="""<h2>1. 商品の一覧</h2>
<textarea id="items" rows="7" placeholder="Excel の表を、見出しごとコピーして貼り付けてください。&#10;使える見出し：商品名、税抜価格、税込価格、税率、単位、説明（産地）、通常価格（税込で）、区分、枚数&#10;例）商品名,税抜価格,税率&#10;例）有機にんじん,185,8%"></textarea>
<div class="row"><label class="mf"><span>CSV・テキストのファイル</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 価格の読み方</h2>
<div class="row">
<label class="mf"><span>見出しが「価格」だけのとき</span><select id="base"><option value="ex">税抜として読む</option><option value="inc">税込として読む</option></select></label>
<label class="mf"><span>税率の列が無いとき</span><select id="rate"><option value="10">10%</option><option value="8">8%（軽減税率）</option></select></label>
<label class="mf"><span>税込の1円未満</span><select id="round"><option value="floor">切り捨て</option><option value="round">四捨五入</option><option value="ceil">切り上げ</option></select></label>
</div>
<h2>3. 札の見た目</h2>
<div class="row">
<label class="mf"><span>大きさ</span><select id="size"><option value="91x55">名刺サイズ 91×55mm（A4 に10枚）</option><option value="62x40">棚札 62×40mm（21枚）</option><option value="45x28">小 45×28mm（40枚）</option><option value="97x140">A6 くらい 97×140mm（4枚）</option><option value="194x140">A5 くらい 194×140mm（2枚）</option></select></label>
<label class="mf"><span>色</span><select id="color"><option value="#111111">黒</option><option value="#0f766e">緑</option><option value="#1d4ed8">青</option><option value="#b45309">茶</option><option value="#b91c1c">赤</option></select></label>
<label class="mf"><span>書体</span><select id="font"><option value="gothic">ゴシック</option><option value="maru">丸ゴシック</option><option value="mincho">明朝</option></select></label>
<label class="mf"><span>お店の名前（無くても可）</span><input id="shop" style="width:12em"></label>
<label class="mf"><span>空ける枚数（使いかけの用紙）</span><input id="skip" type="number" min="0" value="0" style="width:5em"></label>
</div>
<div class="row"><label><input type="checkbox" id="showEx" checked> 税抜の価格も小さく入れる</label><label><input type="checkbox" id="cut" checked> 切り取り線を印刷する</label></div>
<p class="note">一覧は保存しません（設定だけ、このブラウザに保存されます）。説明は棚札以上、区分（おすすめ・新入荷など）は全部の大きさに入ります。</p>""",
run_label="札を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="小さなお店・直売所・マルシェ・バザー向けに、Excel の商品の一覧から<b>プライスカード（値札・棚札）</b>をまとめて作って印刷するツールです。<b>税抜の価格から税込を計算</b>し、8% と 10% が混ざっていても1度に作れます。",
shot_alt="名刺サイズのプライスカードを A4 に並べた例。税込の価格が大きく、税抜・単位・説明が小さく入っている",
when=["値札を1枚ずつ Word や手書きで作っていて、価格が変わるたびに作り直している","食品（8%）と雑貨（10%）が混ざっていて、税込の計算を間違えないか不安","棚札・カウンターの大きな札など、同じ商品を違う大きさで作りたい","値上げ・値下げで、たくさんの札を一度に替えたい"],
can=["<b>一覧から一度に</b>：Excel の表を見出しごと貼り付けるか、CSV を読み込みます。列の順は自由で、「商品名」「税抜価格」「税率」「単位」「説明」などの見出しで見分けます","<b>税込の計算</b>：商品ごとに 8%・10% を分けて計算。1円未満は切り捨て・四捨五入・切り上げを選べます。税込の列もある表では、計算と違う行をお知らせします","<b>税込を大きく表示</b>：税込の価格を大きく、税抜は小さく（消すこともできます）","<b>5種類の大きさ</b>：名刺サイズ（10枚）・棚札（21枚）・小（40枚）・A6 くらい（4枚）・A5 くらい（2枚）","<b>値下げの札</b>：「通常価格」（税込で書きます）の列があると、元の価格に線を引いて赤い札にします。「おすすめ」「新入荷」などの印も入れられます","商品名が長いときは2行にして、自動で小さくします。商品ごとの枚数、使いかけの用紙の途中からの印刷にも対応"],
cannot=["バーコード・QR コード・写真・ロゴは入れられません","レジや在庫のソフトとはつながりません","Excel のファイル（.xlsx）を直接は読みません。表をコピーして貼り付けるか、CSV で保存してください","税率が 8% か 10% かの判断はしません。商品ごとの税率は一覧に書いてください","札立て・用紙は付きません。市販の用紙に合わせるときは、普通紙で大きさを確かめてください"],
faq=[("無料のテンプレートと何が違いますか？","数枚なら無料のテンプレートで足ります。このツールは、一覧から一度に作る・税率の違う商品の税込を計算する・価格が変わったら貼り直すだけで作り直せる、という点が違います。"),("税込価格だけの一覧でも使えますか？","使えます。見出しを「税込価格」にすると、そのまま印刷します（税抜は入りません）。"),("値下げの札で気をつけることは？","「通常価格」には、実際にその値段で売っていた価格を書いてください。売った実績の無い価格と比べると、景品表示法の不当な二重価格表示になるおそれがあります。")],
related='飲食店のメニューの短冊・お品書きは <a href="../oshinagaki/">お品書き・メニューの短冊を印刷</a>、値上げの計算には <a href="../kakaku-kaitei/">価格改定の一括計算</a>、棚卸しには <a href="../tanaoroshi/">棚卸の記入用シート印刷</a>、商品コードの確認には <a href="../code-kensa/">商品コードの検査</a> もあります。'))
