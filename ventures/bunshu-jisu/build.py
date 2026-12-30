#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="bunshu-jisu", name="卒業文集の原稿の字数チェック・ページ割り付け", price=300, limit=3, buy=BUY,
title="卒業文集の原稿の字数チェック｜原稿用紙（20字×20行）で何行・何枚かを全員分まとめて判定、未提出・名前の書き間違い・ページの割り付け",
desc="卒業文集・記念文集の原稿を全員分まとめて貼り付けると、原稿用紙（20字×20行など）に書いたときの行数・枚数を数え、上限を超えた人・足りない人、未提出の人、名前の書き間違いの候補、かっこの閉じ忘れ・半角カタカナを一覧に。ページの割り付けと CSV も。インストール不要、原稿は送信しません。300円・買い切り、お試し版あり。",
lead="卒業文集の原稿を<b>全員分まとめて</b>貼り付けると、<b>原稿用紙で何行・何枚か</b>を数え、<b>多すぎる人・足りない人</b>、<b>未提出の人</b>、<b>ページの割り付け</b>を一覧にします。",
demo_note="お試し版はすべての機能を使えて、結果は先頭の3人分までです。",
css="""textarea{font-size:14px}table.rs{width:100%;border-collapse:collapse;font-size:13px;background:#fff}table.rs th,table.rs td{border:1px solid #e5e7eb;padding:5px 7px;text-align:left;vertical-align:top}
td.n{text-align:right;white-space:nowrap}td.ok{color:#047857;white-space:nowrap}td.ng{color:#b91c1c;font-weight:700;white-space:nowrap}td.nt{font-size:12px;color:#92400e;min-width:10em}
table.rs button{padding:4px 8px;font-size:12px;white-space:nowrap}
.gkw{overflow-x:auto}.gk{display:grid;gap:0;border-top:1px solid #f9a8a8;border-left:1px solid #f9a8a8;width:max-content;background:#fff}
.gk div{height:1.6em;border-right:1px solid #f9a8a8;border-bottom:1px solid #f9a8a8;text-align:center;font-size:15px;line-height:1.6em;font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif}
.gk .ln{font-size:10px;color:#9ca3af;font-family:sans-serif}.gk .hang{background:#fafafa;border-right-color:#e5e7eb}.gk .over{background:#fee2e2}.gk .sh{border-top:3px solid #ef4444}
.pt{padding:12mm 10mm}.ph{font-size:9.5pt}.ph p{margin:0 0 2mm}.ph ul{margin:0 0 3mm;padding-left:5mm}.pt h3{font-size:15px;margin:0 0 4mm}table.pl{width:100%;border-collapse:collapse;font-size:9.5pt}table.pl th,table.pl td{border:1px solid #999;padding:1.2mm 1.5mm;text-align:left;vertical-align:top}table.pl td.n{text-align:right}table.pl td:not(.nt),table.pl th{white-space:nowrap}table.pl td.nt{font-size:8pt}
""",
form="""<h2>1. 原稿（1人ごとに「■名前」の行から）</h2>
<p class="note" style="margin:0 0 4px">「■名前」の次の行に「題名：〜」と書くと題名になります。Word の原稿は本文をコピーして貼り付けてください。テキストファイル（.txt）は何個でも選べます（ファイル名が名前になります）：<input type="file" id="file" multiple accept=".txt,text/plain"> <span id="picked"></span></p>
<textarea id="src" rows="12" placeholder="■見本 花子&#10;題名：六年間の思い出&#10;　わたしが一番心に残っているのは…&#10;&#10;■見本 太郎&#10;題名：サッカー&#10;　ぼくは…"></textarea>
<h2>2. 名簿（なくても使えます）</h2>
<p class="note" style="margin:0 0 4px">1行に1人。Excel からの貼り付け（組・番号・名前の列）なら、いちばん右の列を名前として読みます。未提出の人と名前の書き間違いの候補を出し、名簿の順に並べます。</p>
<textarea id="ros" rows="4" placeholder="6年1組,1,見本 花子&#10;6年1組,2,見本 太郎"></textarea>
<h2>3. 原稿用紙と決まり</h2>
<div class="row"><label class="mf"><span>1行の字数</span><input id="cols" type="number" min="5" max="40" value="20" style="width:5em"></label>
<label class="mf"><span>1枚の行数</span><input id="lines" type="number" min="5" max="40" value="20" style="width:5em"></label>
<label class="mf"><span>上限の枚数（0＝なし）</span><input id="maxSheets" type="number" min="0" max="20" step="0.5" value="2" style="width:6em"></label>
<label class="mf"><span>下限</span><select id="minRate"><option value="0">なし</option><option value="0.5">上限の半分以上</option><option value="0.7">7割以上</option><option value="0.8">8割以上</option><option value="0.9">9割以上</option></select></label>
<label class="mf"><span>題名と名前の行</span><select id="headLines"><option value="0">数えない</option><option value="1">1行を足す</option><option value="2" selected>2行を足す（題名1行・名前1行）</option></select></label></div>
<div class="row"><label><input type="checkbox" id="hang" checked> 行頭に来た「、」「。」「」」は前の行の外にぶら下げる</label><label><input type="checkbox" id="halfPair" checked> 半角の英数字は2字で1マス</label><label><input type="checkbox" id="needTitle"> 題名がない原稿を知らせる</label></div>
<h2>4. ページの割り付け</h2>
<div class="row"><label class="mf"><span>文集の1ページの行数（空欄＝原稿用紙1枚）</span><input id="pageLines" type="number" min="1" max="200" style="width:7em" placeholder="例）40"></label>
<label class="mf"><span>最初のページ番号</span><input id="start" type="number" min="1" value="1" style="width:5em"></label>
<label class="mf"><span>1人の最低ページ数</span><input id="minPages" type="number" min="1" max="10" value="1" style="width:5em"></label>
<label class="mf"><span>並べる順</span><select id="by"><option value="roster">名簿の順（名簿がなければ原稿の順）</option><option value="input">原稿の順</option></select></label></div>
<div class="row"><label><input type="checkbox" id="even"> 1人ずつ偶数ページから始める（見開きにそろえる。間に白いページが入ります）</label></div>""",
run_label="字数を調べる",
result="""<div id="summary" class="noprint"></div>
<div class="row noprint"><button id="csvBtn" disabled>CSV で保存（Excel で開けます）</button><button id="printBtn" class="sub">一覧を印刷する</button></div>
<div class="tblw noprint"><table class="rs"><thead><tr><th>順</th><th>名前・題名</th><th>字数</th><th>行数</th><th>枚数</th><th>判定</th><th>ページ</th><th>注意</th><th></th></tr></thead><tbody id="tbody"></tbody></table></div>
<div id="gk" class="noprint"></div>""",
print_note="印刷するのは一覧（A4・1枚24人）です。字数は空白と改行を除いた数、行数は原稿用紙に書いたときの行の数（段落の始まりは新しい行、空いた行も1行）です。",
intro="<b>卒業文集・記念文集の原稿の字数チェック</b>のツールです。集まった原稿を<b>全員分まとめて</b>貼り付けると、<b>原稿用紙（20字×20行など）に書いたときに何行・何枚になるか</b>を1人ずつ数え、<b>上限を超えた人・足りない人</b>、<b>名簿と比べて未提出の人</b>、<b>名前の書き間違いの候補</b>、<b>かっこの閉じ忘れ・半角カタカナ</b>などを一覧にします。<b>何ページ目から何ページ目か</b>の割り付けと CSV の保存もできます。原稿はお使いのブラウザの中だけで処理し、どこにも送りません。",
shot_alt="見本の原稿4人分の字数チェックの結果。行数・枚数・判定（多い・少ない）・ページ・注意（丸数字・かっこ）と、名簿で未提出の人・名前の書き間違いの候補",
shots=[("screenshot-genkou.png", "1人の原稿を原稿用紙のマスで見た例。上限を超えた行は赤、行頭の句読点は右端にぶら下げ")],
when=["卒業文集の担当になり、集まった原稿が「原稿用紙2枚以内」に収まっているか、1人ずつ数えるのが大変","Word で送られてきた原稿の文字数は分かるが、原稿用紙に書いたときの行数（改行・段落の空き）が分からない","誰の原稿がまだ出ていないか、名前の字が名簿と違っていないかを確かめたい","印刷所に出す前に、かっこの閉じ忘れ・半角カタカナ・丸数字を直しておきたい","何人分で何ページになるか、1人何ページ目からかの割り付けを決めたい"],
can=["全員分の原稿を1つの欄に貼り付け（1人ごとに「■名前」の行から）。テキストファイルなら何個でも読み込めます","原稿用紙の1行の字数・1枚の行数を自由に（20字×20行、10字×20行など）。段落の始まりは新しい行、空いた行も1行に数えます","行頭に来た「、」「。」「」」のぶら下げ、「。」」の1マス、半角の英数字の2字1マスに対応（切り替えられます）","上限の枚数・下限（半分以上・8割以上など）で「○行多い」「あと○行」を判定。題名と名前の行を足して数えることもできます","名簿と突き合わせて、未提出の人、名簿にない名前、1文字違いの書き間違いの候補、同じ名前の原稿の重なりを知らせます","半角カタカナ、丸数字・㈱などの記号、かっこ「」『』（）の数の食い違い、句読点の重なり、半角の「!」「?」を知らせます","1人の原稿を原稿用紙のマスで見て、どこから上限を超えるかを確かめられます","文集の1ページの行数・最初のページ番号・最低ページ数・偶数ページから始めるで、ページを割り付け。一覧の印刷と CSV の保存"],
cannot=["誤字・脱字・文の内容の確認（校正）はしません。漢字の正しさも調べません","Word・PDF・写真の原稿は読めません（本文をコピーして貼り付けてください。手書きの原稿は文字にしてから）","縦書きの文集の版面（レイアウト）そのものは作りません。行数とページの目安を出します","原稿用紙の書き方の細かい決まり（行の最後のかっこ、会話文の改行のしかたなど）は学校・先生によって違うため、ここに書いた決まりで数えます","名前の書き間違いの候補は1文字違いだけを出します。読みの同じ別の漢字などは見つけられないことがあります"],
faq=[("Word の文字数カウントとどう違いますか？","Word の文字数は字の数だけです。原稿用紙では段落ごとに新しい行になり、行の途中で改行すると残りのマスは空くので、字数が同じでも行数・枚数は人によって違います。このツールは原稿用紙に書いたときの行数で判定します。"),("小学校の作文の原稿用紙（20字×20行）以外でも使えますか？","使えます。1行の字数と1枚の行数を変えられます（例：中学校の400字詰め、新聞の文字数、文集の版の1行の字数）。"),("名簿は必要ですか？","なくても字数のチェックはできます。名簿を貼ると、未提出の人と名前の書き間違いの候補が出て、名簿の順に並べられます。"),("児童・生徒の原稿をどこかに送りますか？","送りません。原稿と名簿はお使いのブラウザの中だけで処理し、保存もしません（原稿用紙の設定だけこのブラウザに保存します）。")],
related='卒業式の呼名の台本は <a href="../komei-daihon/">卒業式の呼名の台本と読み方の確認表</a>、アルバムの写真の掲載回数は <a href="../album-keisai/">卒業・卒園アルバムの写真の掲載回数チェック</a>、名札は <a href="../nafuda/">名札・席札の一括印刷</a> にあります。'))
