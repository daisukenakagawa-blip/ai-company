#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/8x24gAeha5PJg6o6ce1gs1b"
build(dict(slug="oshinagaki", name="お品書き・メニューの短冊を印刷（縦書き・値段つき）", price=500, limit=5, buy=BUY, scripts=["tate.js"],
title="お品書き・壁に貼るメニューの短冊を縦書きで印刷｜品名と値段の一覧から（居酒屋・食堂・模擬店・屋台）",
desc="品名と値段の一覧を貼り付けるだけで、壁に貼るメニューの短冊（A4 に2〜4本）、縦書きのお品書き、横書きの卓上メニューをまとめて印刷。値段は漢数字にも、税抜から税込の計算（10%・8%、端数処理を選択）にも対応。見出しで分類、ひとことの添え書き。500円・買い切り、お試し版あり。",
lead="品名と値段の一覧から、<b>壁に貼るメニューの短冊</b>・<b>縦書きのお品書き</b>・<b>横書きの卓上メニュー</b>をまとめて作ります。",
demo_note="お試し版はすべての機能を使えて、作れるのは最初の5品までです。",
css=""".ch{position:absolute;writing-mode:vertical-rl;text-orientation:upright;line-height:1;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.mincho .sheet{font-family:"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP",serif}
.gothic .sheet{font-family:"Hiragino Sans","Yu Gothic","YuGothic","Noto Sans CJK JP","Noto Sans JP",sans-serif}
.kyoukasho .sheet{font-family:"YuKyokasho","UD デジタル 教科書体 NK-R","UD Digi Kyokasho NK-R","Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP",serif}
.sheet .nm,.sheet .tt,.sheet .hd{font-weight:700}.sheet .pr{color:#c62828}.sheet .nt,.sheet .sh{color:#444}.sheet .hd{color:#7a2e0e}
.tz{position:absolute;top:0;height:296.4mm}.tf{position:absolute;inset:6mm 3mm;border:.5mm solid #333;outline:.2mm solid #333;outline-offset:-1.4mm}
.cl{position:absolute;top:0;height:296.4mm;border-left:.1mm dashed #aaa}
.lf{position:absolute;inset:8mm;border:.6mm solid #333;outline:.2mm solid #333;outline-offset:-1.6mm}.pg{position:absolute;left:14mm;top:12mm;font:3mm sans-serif;color:#666}
.mt{position:absolute;left:14mm;right:14mm;top:16mm;text-align:center;font-weight:700;letter-spacing:.3em;white-space:nowrap}
.mc{position:absolute;top:38mm;line-height:1.75}.mh{font-weight:700;color:#7a2e0e;border-bottom:.3mm solid #7a2e0e;margin:.35em 0 .25em;line-height:1.5}
.mr{display:flex;align-items:baseline;gap:1.5mm;white-space:nowrap}.mn{white-space:nowrap}.md{flex:1;border-bottom:.35mm dotted #888;transform:translateY(-.3em)}.mp{white-space:nowrap;font-weight:700}
.mo{color:#555;line-height:1.3;margin:-.25em 0 .35em 1em;white-space:nowrap}
.mf2{position:absolute;left:14mm;right:14mm;bottom:13mm;text-align:center;font-size:3.6mm;color:#444;white-space:nowrap}
""",
form="""<h2>1. 品名と値段</h2>
<textarea id="items" rows="10" placeholder="1行に1品。品名,値段,ひとこと の順。ひとことは無くてもかまいません&#10;見出しは【焼き物】のように書きます&#10;例）【焼き物】&#10;　　焼き鳥 盛り合わせ,780,五本&#10;　　ほっけの開き,680"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label>
<label class="mf"><span>題（お品書き・卓上メニュー）</span><input id="title" value="お品書き" style="width:10em"></label>
<label class="mf"><span>店の名前（無くてもかまいません）</span><input id="shop" style="width:14em" placeholder="例：〇〇食堂　／　3年2組 模擬店"></label></div>
<h2>2. 値段の書き方</h2>
<div class="row"><label class="mf"><span>入力した値段</span><select id="tax"><option value="0">税込（そのまま出す）</option><option value="10">税抜 → 税込 10% に直す</option><option value="8">税抜 → 税込 8% に直す</option></select></label>
<label class="mf"><span>1円未満の端数</span><select id="round"><option value="floor">切り捨て</option><option value="round">四捨五入</option><option value="ceil">切り上げ</option></select></label>
<label class="mf"><span>縦書きの値段</span><select id="pstyle"><option value="kanji">漢数字（七百八十円）</option><option value="num">数字（７８０円）</option></select></label>
<label><input type="checkbox" id="taxLab" checked> 卓上メニューに「税込」と書く</label></div>
<h2>3. 作るもの</h2>
<div class="row"><label><input type="checkbox" id="kTan" checked> 壁に貼る短冊（1品1本）</label><label class="mf"><span>A4 1枚に</span><select id="tanN"><option value="2">2本（幅 10.5cm）</option><option value="3" selected>3本（幅 7cm）</option><option value="4">4本（幅 5.2cm）</option></select></label><label><input type="checkbox" id="cut" checked> 切る線</label></div>
<div class="row"><label><input type="checkbox" id="kList" checked> 縦書きのお品書き（A4）</label><label><input type="checkbox" id="kMenu" checked> 横書きの卓上メニュー（A4）</label></div>
<div class="row"><label class="mf"><span>書体</span><select id="font"><option value="mincho">明朝体</option><option value="kyoukasho">教科書体（筆に近い）</option><option value="gothic">ゴシック体</option></select></label><label><input type="checkbox" id="red" checked> 値段を赤で</label><label><input type="checkbox" id="frame" checked> 枠の線</label></div>
<p class="note">題・店の名前と見た目の設定だけ、このブラウザに保存されます。品名の一覧は保存しません。</p>""",
run_label="お品書きを作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="品名と値段の一覧から、居酒屋・食堂・喫茶店の<b>壁に貼るメニューの短冊</b>と、<b>縦書きのお品書き</b>、<b>横書きの卓上メニュー</b>を A4 でまとめて印刷するツールです。値段を変えたときは一覧を直して印刷し直すだけで、全部の紙がそろいます。文化祭の模擬店・お祭りの屋台・バザーにも使えます。",
shot_alt="壁に貼るメニューの短冊の例。縦書きの品名と漢数字の値段",
shots=[("screenshot-list.png", "同じ一覧から作る縦書きのお品書きの例"), ("screenshot-menu.png", "同じ一覧から作る横書きの卓上メニューの例。見出しと点線つき")],
when=["値上げや季節の入れ替えのたびに、短冊やメニューを手書きし直している","壁の短冊・お品書き・卓上メニューで、値段が食い違ってしまう","税抜の値段表から、税込の値段を計算して書き直すのが手間","文化祭の模擬店・お祭りの屋台で、見やすい品書きをすぐに用意したい"],
can=["<b>短冊</b>：A4 に2・3・4本。品名は縦書きで、長い品名は2列に分け、文字の大きさは短冊の幅に合わせて自動。値段は下にまとめ、ひとこと（「おすすめ」「二個」など）を小さく添えます","<b>縦書きのお品書き</b>：右から題・見出し・品名と値段を並べます。品数が多いときは次のページへ","<b>横書きの卓上メニュー</b>：見出しごとに、品名と値段を点線でつなぎます。品数に合わせて文字の大きさと1段・2段を自動で決めます","<b>値段</b>：漢数字（七百八十円）か数字。税抜の値段から税込（10%・8%）に直す計算と、端数の処理（切り捨て・四捨五入・切り上げ）。「時価」などの文字もそのまま出せます","書体（明朝・教科書体・ゴシック）、値段を赤で、枠の線、店の名前","Excel の一覧を貼り付けるか、CSV を読み込めます"],
cannot=["写真・イラスト・ロゴは入れられません。文字だけの品書きです","筆で書いたような書体は入っていません（お使いのパソコンの明朝体・教科書体・ゴシック体で印刷します。教科書体が無いパソコンでは明朝体になります）","木札・ラミネートなどの加工はできません。紙に印刷して、必要ならラミネートしてください","軽減税率（持ち帰り 8%・店内 10%）の両方の値段を1枚に並べる表示には対応していません。どちらかの率で作ってください","税込の表示のしかた（総額表示）の決まりは、お店の責任でご確認ください"],
faq=[("無料のテンプレートとの違いは？","1品ずつ文字を打ち込んで大きさを調整する代わりに、一覧から全部の短冊・お品書き・卓上メニューを同じ値段で作れる点です。品数が少なく、変更もめったに無いなら、無料のテンプレートで十分です。"),("短冊の大きさは？","A4 の縦の長さ（29.7cm）で、幅は 3本なら 7cm、4本なら約 5.2cm、2本なら 10.5cm です。もっと大きな短冊は、A3 の用紙に拡大して印刷してください。"),("スマートフォンだけで使えますか？","作成と確認はできます。印刷は、倍率 100% を選べるパソコンをおすすめします。")],
related='店頭の値札は <a href="../price-card/">プライスカード（値札）の印刷</a>、食券・引換券は <a href="../renban-ticket/">連番つき抽選券・食券の印刷</a>、店の休みの案内は <a href="../eigyo-calendar/">営業日カレンダー</a> があります。'))
