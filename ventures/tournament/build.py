#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = sys.argv[1] if len(sys.argv) > 1 else (pathlib.Path(__file__).parent / "BUY").read_text().strip()
build(dict(slug="tournament", name="トーナメント表の作成（シード・くじ・試合番号・コート割り）", price=300, limit=8, buy=BUY, scripts=[],
title="トーナメント表の作成｜参加者の表から、シード・1回戦なし・同じ所属を避けるくじ・試合番号・3位決定戦・コートと時刻の一覧を A4 に",
desc="参加者の名前（Excel・CSV・貼り付け）から、トーナメント表を A4 で作成・印刷。シード、人数が半端なときの1回戦なし（不戦勝）、同じ所属が1回戦で当たらないくじ、試合番号、3位決定戦、コート数と1試合の時間から予定時刻つきの試合の一覧（CSV）も。300円・買い切り、お試し版あり。",
lead="参加者の表から、<b>シード</b>・<b>1回戦なし</b>（人数が半端なとき）・<b>同じ所属を1回戦で当てないくじ</b>で組み合わせを決め、<b>試合番号</b>つきのトーナメント表と、<b>コートと予定時刻</b>の試合の一覧を A4 で作ります。",
demo_note="お試し版はすべての機能を使えて、作れるのは8人（組）まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 12mm;font-size:3.4mm;line-height:1.4}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:2mm}.hd b{font-size:6mm}.hd span{font-size:3.4mm;color:#444}
svg.tr{display:block}svg.tr line{stroke:#111;stroke-width:.35}svg.tr text{fill:#111;font-family:inherit}svg.tr .o{fill:#555}svg.tr .n{fill:#777}svg.tr .mn{fill:#0f766e;font-weight:700}svg.tr .w{font-weight:700}
.ft{font-size:3.4mm;margin-top:1mm;border-top:.2mm solid #bbb;padding-top:1.5mm}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.4mm}.ck .sm{font-size:2.9mm;color:#444}
table.lt{width:100%;border-collapse:collapse;font-size:3.2mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1.6mm 1.3mm;text-align:left;vertical-align:top;overflow:hidden;word-break:break-all}table.lt th{background:#f1f1f1}
table.lt th:nth-child(1){width:10mm}table.lt th:nth-child(2){width:17mm}table.lt th:nth-child(3){width:14mm}table.lt th:nth-child(4){width:13mm}table.lt th:nth-child(7){width:24mm}table.lt th:nth-child(8){width:20mm}
td.c{text-align:center!important}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. 参加者の表</h2>
<p class="note">1行に1人（ダブルス・団体は1組）。見出しの行に「名前・所属・シード」（ある列だけで大丈夫です）。シードは強い順に 1・2・3…。名前だけを1行ずつ貼り付けても作れます。Excel から貼り付けるか、CSV を読み込みます。最大64人（組）。</p>
<textarea id="table" rows="7" placeholder="名前,所属,シード&#10;山田,東クラブ,1&#10;佐藤,西クラブ,2&#10;鈴木,東クラブ,"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 組み合わせ</h2>
<div class="row"><label class="mf"><span>シードでない人の並べ方</span><select id="draw"><option value="order">表の順のまま</option><option value="lot">くじで決める</option></select></label>
<label class="mf"><span>くじの番号（空欄なら自動で決めます）</span><input id="seed" style="width:9em" placeholder="例）2027"></label>
<button id="redraw" class="sub" type="button">別の番号で引き直す</button></div>
<div class="row"><label><input type="checkbox" id="avoid" checked> くじのとき、同じ所属どうしを1回戦で当てない</label><label><input type="checkbox" id="third"> 3位決定戦をする</label></div>
<h2>3. 試合の一覧（任意）</h2>
<div class="row"><label class="mf"><span>コートの数</span><input id="courts" type="number" min="1" max="32" step="1" value="2" style="width:5em"></label>
<label class="mf"><span>開始の時刻</span><input id="start" style="width:6em" placeholder="9:00"></label>
<label class="mf"><span>1試合の時間（分）</span><input id="dur" type="number" min="1" step="1" value="20" style="width:5em"></label>
<label class="mf"><span>試合の間（分）</span><input id="gap" type="number" min="0" step="1" value="0" style="width:5em"></label></div>
<div class="row"><label class="mf"><span>題名（空欄なら「トーナメント表」）</span><input id="title" style="width:18em" placeholder="例）第3回 新春卓球大会"></label></div>
<p class="note">組み合わせと試合の一覧の設定だけ、このブラウザに保存されます。参加者の名前は保存しません。</p>""",
run_label="トーナメント表を作る",
result="""<div class="row noprint"><button id="printBtn">印刷する</button><button id="csvBtn" class="sub">試合の一覧を CSV で保存</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」。1ページ目がトーナメント表、2ページ目からが試合の一覧（勝者とスコアの記入欄つき）です。組み合わせの決め方は、大会の決まり（要項）に合っているかをお確かめください。",
intro="参加者の名前の表から、<b>トーナメント表</b>を A4 で作って印刷するツールです。<b>シード</b>の人は決勝まで当たらない位置に、人数が半端なときは<b>1回戦なし（不戦勝）</b>をシードの人に、シードでない人は<b>表の順</b>か<b>くじ</b>（同じ番号なら誰が引いても同じ結果）で並べ、くじのときは<b>同じ所属どうしが1回戦で当たらない</b>ようにします。<b>試合番号</b>・<b>3位決定戦</b>と、<b>コートの数と1試合の時間</b>から予定時刻を入れた<b>試合の一覧</b>（勝者・スコアの記入欄つき、CSV でも保存）も作ります。",
shot_alt="10人のトーナメント表の例。シードの2人が2回戦から、線の交わる所に試合番号",
shots=[("screenshot-list.png", "試合の一覧の例。試合番号・回戦・コート・予定時刻・対戦と、勝者とスコアの記入欄")],
when=["新年会・社内のレクリエーションで、卓球・ボウリング・ゲームの勝ち抜き戦をしたい","スポーツ少年団・部活・サークルの大会で、シードと1回戦なしの位置を毎回考えて線を引いている","同じクラブ・同じ学校どうしが1回戦で当たらないように組み合わせを決めたい","コートが2面・3面あるとき、どの試合を何時にどこでするかの一覧を作りたい"],
can=["表（Excel からの貼り付け・CSV）の見出しから、名前・所属・シードの列を自動で見分けます。名前だけの1列でも作れます","2〜64人（組）。人数が 2・4・8・16・32・64 でないときは、強いシードの人から1回戦なし（不戦勝）にします","シード 1 と 2 は決勝まで、1〜4 は準決勝まで当たらない、一般的な位置に置きます","シードでない人は、表の順のまま か くじ。くじは番号（例：2027）から決まり、同じ表と番号なら誰が引いても同じ組み合わせ。くじのときは同じ所属どうしの1回戦をできるだけ避けます（避けきれない数を知らせます）","試合番号（1回戦から順に、上から）、回戦の名前（1回戦・2回戦・準々決勝・準決勝・決勝）、3位決定戦（決勝の前）","コートの数・開始の時刻・1試合の時間・試合の間から、前の試合が終わってから次の試合を入れた予定時刻とコートの一覧。勝者・スコアの記入欄つきで A4 に、CSV でも保存"],
cannot=["勝ち上がりの入力（結果を入れて線を延ばす）はしません。結果は印刷した表に書き込んでください","リーグ戦（総当たり）は作りません（総当たりは 対戦表づくり をお使いください）","敗者復活戦・ダブルエリミネーション・予選リーグからの決勝トーナメントの自動の組み合わせはしません","65人（組）以上は作れません（ブロックに分けて作ってください）","大会の要項・競技の規則が正しいかの判断はしません"],
faq=[("無料のトーナメント表のテンプレートとどう違いますか？","テンプレートは線が決まっているので、人数が半端なときの1回戦なしの位置・シードの位置・名前の書き入れを手で行います。このツールは、名前の表を貼るだけで、人数に合った線・シードと1回戦なしの位置・くじ・試合番号・コートと時刻の一覧まで作ります。"),("くじは公平ですか？","番号から決まった手順で並べ替えます。同じ表・同じ番号なら、誰が引いても同じ結果になるので、その場で番号を決めて引けば、あとから確かめられます。同じ所属を避けるときは、避けられる組み合わせの中から、番号で決まった最初のものを選びます。"),("ダブルス・団体戦に使えますか？","使えます。1行に1組（例：「山田・佐藤」）として入れてください。"),("入力した名前はどこかに送られますか？","送られません。表の読み取り・作成・くじ・印刷は、すべてお使いのブラウザの中で行います。")],
related='総当たりのリーグ戦は <a href="../taisen-hyou/">総当たりの対戦表づくり</a>、ビンゴ大会は <a href="../bingo-card/">ビンゴカードの印刷</a>、賞状は <a href="../shoujou/">賞状・修了証の名前入れ一括印刷</a>、班やチームの分け方は <a href="../han-wake/">班分け・グループ分け</a> にあります。'))
