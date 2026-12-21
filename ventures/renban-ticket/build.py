#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
build(dict(slug="renban-ticket", name="連番つき抽選券・食券の印刷（半券つき）", price=300, limit=20, buy="https://buy.stripe.com/8x2aEYehagun6vO8km1gs12",
title="抽選券・食券・整理券を連番つきで印刷（半券・切って重ねると番号順・番号の管理表）",
desc="抽選券・食券・整理券を、半券と通し番号つきで A4 にまとめて印刷。切って重ねるだけで番号順にそろう並べ方、焼きそば・かき氷など種類ごとの枚数と番号、売る担当ごとの番号の管理表にも対応。お祭り・新年会・バザーに。300円・買い切り、お試し版あり。",
lead="抽選券・食券・整理券を、<b>通し番号と半券つき</b>で A4 にまとめて印刷します。<b>切って重ねると番号順</b>にそろう並べ方と、<b>売る担当ごとの番号の管理表</b>つきです。",
demo_note="お試し版はすべての機能を使えて、作れるのは1種類20枚・番号の管理表は3行までです。",
css=""".tk{position:absolute;display:flex;overflow:hidden;background:#fff}
.tk.cut{outline:.1mm dashed #9aa1ab;outline-offset:-.05mm}
.stb{flex:none;border-right:.25mm dashed #777;display:flex;flex-direction:column;justify-content:space-between;line-height:1.2;white-space:nowrap}
.stb .wr{color:#555;border-top:.1mm solid #aaa;padding-top:.6mm}
.bd{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;justify-content:space-between;line-height:1.2;white-space:nowrap}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:2mm}
.kn{font-weight:700;text-align:center}.no{font-weight:700;font-variant-numeric:tabular-nums}.bd .no{text-align:right}.no small{font-size:.6em;font-weight:400}.ft{color:#444}
.mg{padding:14mm 12mm}.mg h3{font-size:5mm;margin:0 0 4mm}.mg table{width:100%;border-collapse:collapse;font-size:3.5mm}.mg th,.mg td{border:.2mm solid #666;padding:1.6mm 2mm;text-align:left;height:9.500mm}.mg th{background:#f1f3f5;font-size:3mm}.mg .r{text-align:right}
""",
form="""<h2>1. 券の種類と枚数</h2>
<textarea id="kinds" rows="4" placeholder="1行に1種類。券の名前,枚数,金額（無くても可）,番号の頭（無くても可）&#10;例）焼きそば,100,300円&#10;例）抽選券,200"></textarea>
<div class="row">
<label class="mf" style="flex:1 1 16em"><span>催し・お店の名前</span><input id="event" placeholder="例：○○町内会 夏まつり"></label>
<label class="mf" style="flex:2 1 20em"><span>下に入れる注意書き（日時・場所・有効期限など）</span><input id="foot" placeholder="例：当日限り有効・払い戻しはできません"></label>
</div>
<h2>2. 番号と並べ方</h2>
<div class="row">
<label class="mf"><span>最初の番号</span><input id="start" type="number" min="0" value="1" style="width:6em"></label>
<label class="mf"><span>番号のけた数（空欄は自動）</span><input id="digits" type="number" min="1" max="8" style="width:6em"></label>
<label class="mf"><span>A4 1枚あたり</span><select id="per"><option value="10">10枚（97×56mm）</option><option value="8">8枚（97×70mm）</option><option value="5">5枚（横長 194×56mm）</option><option value="16">16枚（97×35mm）</option><option value="21">21枚（65×40mm）</option></select></label>
<label class="mf"><span>並べ方</span><select id="order"><option value="stack">切って重ねると番号順</option><option value="row">ページの中で番号順</option></select></label>
<label class="mf"><span>色</span><select id="color"><option value="#b91c1c">赤</option><option value="#1d4ed8">青</option><option value="#15803d">緑</option><option value="#111111">黒</option></select></label>
</div>
<div class="row">
<label><input type="checkbox" id="stub" checked> 半券（控え）を付ける</label>
<label class="mf"><span>半券に書いてもらう欄</span><input id="stubText" value="氏名" style="width:8em"></label>
<label><input type="checkbox" id="cut" checked> 切り取り線を印刷する</label>
</div>
<h2>3. 売る・配る担当ごとの番号（無くても可）</h2>
<textarea id="who" rows="3" placeholder="1行に1人。担当,枚数（券が1種類のとき）または 担当,券の名前,枚数&#10;例）山田,焼きそば,50"></textarea>
<p class="note">書くと、担当ごとの番号の範囲と、売れた枚数・残り・金額を書き込む「番号の管理表」を最後のページに付けます。</p>""",
run_label="券を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="お祭り・バザー・新年会・商店会の催しで使う<b>抽選券・食券・整理券</b>を、通し番号と半券つきで作って印刷するツールです。売る担当ごとの<b>番号の管理表</b>も一緒に作れます。",
shot_alt="焼きそばの食券を半券・通し番号つきで A4 に10枚並べた例",
when=["抽選券に手書きやスタンプで番号を入れている","食券を何種類も作るので、種類ごとの番号と枚数の管理が大変","切ったあとで、番号順に並べ直すのに時間がかかる","だれに何番から何番を渡したか、売れた枚数と残りを確かめたい"],
can=["<b>通し番号</b>：最初の番号・けた数・頭の文字（A-001 など）。種類が2つ以上なら、自動で A・B・C… を付けて番号が重ならないようにします","<b>切って重ねると番号順</b>：全ページを重ねて切ると、同じ位置の束が続き番号になる並べ方です。束を順に重ねれば、全部が番号順にそろいます","<b>半券（控え）</b>：同じ番号の半券を左に付けられます。氏名などを書いてもらう欄も入れられます","<b>何種類でも</b>：焼きそば 100枚・かき氷 80枚のように、種類・枚数・金額をまとめて入力（1種類 5,000枚まで）","<b>番号の管理表</b>：担当ごとに渡す番号の範囲を自動で割り当て、売れた枚数・残り・金額を書き込む表にします","A4 に 5・8・10・16・21枚。色は赤・青・緑・黒"],
cannot=["ミシン目は付きません。線に合わせて切ってください（市販のミシン目入りの用紙には、寸法が合わないため対応していません）","偽造を防ぐ加工はありません。コピーされて困る券・金券として使う券には、印刷会社の券をご利用ください","QR コード・バーコード・写真・ロゴは入れられません","当たりの番号を決める抽選の機能はありません"],
faq=[("無料の整理券のテンプレートと何が違いますか？","番号だけの整理券なら、無料のテンプレートで足ります。このツールは、半券つき・切って重ねると番号順・種類ごとの番号・担当ごとの番号の管理表が必要なときのものです。"),("「切って重ねると番号順」はどう使いますか？","印刷した順のまま全ページを重ねて切ります。左上の束が1番から、右隣の束がその続き、という順なので、束を順に重ねるだけで番号順になります。"),("用紙は何がよいですか？","普通紙でも使えますが、厚めの紙（お使いのプリンターが対応しているもの）だと扱いやすくなります。種類ごとに色の違う紙に印刷すると見分けやすくなります。")],
related='模擬店・屋台の品書きは <a href="../oshinagaki/">お品書き・メニューの短冊を印刷</a>、会費の集金には <a href="../warikan-keisha/">傾斜つき割り勘と集金表</a>、催しの後の会計には <a href="../kaikei-houkoku/">会計報告書（収支決算書）の作成</a>、スタッフの名札には <a href="../nafuda/">名札・席札の一括印刷</a> もあります。新年会・子ども会のビンゴのカードは <a href="../bingo-card/">ビンゴカードの印刷</a>。'))
