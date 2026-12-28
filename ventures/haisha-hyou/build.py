#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="haisha-hyou", name="遠征・送迎の配車表（少年団・部活・子ども会）", price=300, limit=10, buy=BUY, scripts=[],
title="遠征・送迎の配車表｜運転する人と乗れる人数、乗る子どもの一覧から、きょうだいは同じ車・自分の子は自分の車・帰りはなるべく同じ車で割り振り、A4 と連絡用の文に",
desc="スポーツ少年団・部活・子ども会・サークルの遠征や試合の送迎に。車を出せる保護者と乗れる人数、乗る子どもの一覧を貼るだけで、きょうだいは同じ車、運転する人の子はその車、行きだけ・帰りだけの車、帰りはなるべく行きと同じ車で割り振り、配車表を A4 に、LINE に貼れる連絡の文も。300円・買い切り、お試し版あり。",
lead="車を出せる人と乗れる人数、乗る人の一覧から、<b>きょうだいは同じ車</b>・<b>自分の子は自分の車</b>で割り振り、<b>配車表</b>と<b>連絡用の文</b>を作ります。",
demo_note="お試し版はすべての機能を使えて、割り振るのは乗る人の最初の10人まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 12mm;font-size:3.5mm;line-height:1.45}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:2mm}.hd b{font-size:6mm}.hd span{font-size:3.6mm;color:#444;white-space:nowrap}
.inf{font-size:4mm;margin-bottom:2mm}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.4mm}.ng{color:#b91c1c}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.car{border:.4mm solid #333;border-radius:2mm;padding:2mm 3mm;height:56mm;overflow:hidden}
.dr{font-size:4.6mm;font-weight:700;display:flex;justify-content:space-between;gap:2mm;border-bottom:.2mm solid #bbb;padding-bottom:1mm}.dr span{white-space:nowrap}.cp{font-size:3.4mm;font-weight:400;color:#444}
.mm{font-size:3.1mm;color:#555}
.car ul{list-style:none;margin:1.2mm 0 0;padding:0;font-size:4mm;columns:1}.car li{padding:.5mm 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.car li.em{color:#bbb}.car ul.c2{columns:2;font-size:3.6mm}.car ul.c3{columns:3;font-size:3mm}.car ul.c3 li{padding:.2mm 0}.g{font-size:3mm;color:#555;margin-left:2mm}
table.lt{width:100%;border-collapse:collapse;font-size:3.5mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1.2mm 1.5mm;text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}table.lt th{background:#f1f1f1}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
#msg{font-size:14px}
""",
form="""<h2>1. 車を出せる人</h2>
<p class="note">1行に1台。見出しの行に「運転する人」「乗れる人数」（運転する人を<b>除いた</b>数）と、あれば「行き帰り」（往復・行きだけ・帰りだけ・×）「家族」（その家の子どもの家族の欄と同じ言葉）「メモ」（車の色・車種など）。</p>
<textarea id="cars" rows="5" placeholder="運転する人,乗れる人数,行き帰り,家族,メモ&#10;山田（父）,4,往復,山田,白のワゴン&#10;佐藤,3,行きだけ,佐藤,"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="cfile" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 乗る人</h2>
<p class="note">1行に1人。見出しの行に「名前」と、あれば「家族」（きょうだいなど同じ車にする人に同じ言葉）「指定の車」（運転する人の名前）「行き帰り」（帰りだけ・欠席など）「学年」。</p>
<textarea id="people" rows="7" placeholder="名前,家族,指定の車,行き帰り,学年&#10;山田 一郎,山田,,,6年&#10;山田 二郎,山田,,,4年&#10;鈴木 蓮,,佐藤,,5年&#10;田中 葵,,,帰りだけ,5年"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="pfile" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>3. 割り振り方</h2>
<div class="row"><label class="mf"><span>車の使い方</span><select id="mode"><option value="even">どの車も同じくらいに</option><option value="few">使う車をなるべく少なく</option></select></label>
<label><input type="checkbox" id="split"> 家族を別々の車にしてもよい（まとまって乗れる車がないときだけ）</label></div>
<div class="row"><label class="mf"><span>題名（空欄なら「配車表」）</span><input id="title" style="width:20em" placeholder="例）1月11日 練習試合（〇〇グラウンド）"></label>
<label class="mf"><span>集合・出発の案内（配車表の上に1行で）</span><input id="info" style="width:22em" placeholder="例）集合 7:40 学校の正門・出発 7:50"></label></div>""",
run_label="配車を決める",
result="""<div class="row noprint"><button id="printBtn">配車表を印刷する</button><button id="againBtn" class="sub">別の組み合わせにする</button><button id="csvBtn" class="sub">CSV で保存</button><span class="note" id="count"></span></div>
<div class="noprint"><h2>連絡用の文（LINE・メールに貼る）</h2><textarea id="msg" rows="8" readonly></textarea><div class="row"><button id="copyBtn" class="sub">文を写す</button><span class="note" id="copied" aria-live="polite"></span></div></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」。1ページに8台まで、行きと帰りで車が違うときは別のページです。最後のページは乗る人ごとの一覧（だれがどの車か）です。",
intro="スポーツ少年団・部活・子ども会・サークルの<b>遠征や試合の送迎の配車</b>を決めるツールです。車を出せる保護者と<b>乗れる人数</b>、乗る子どもの一覧を貼ると、<b>きょうだいは同じ車</b>、<b>運転する人の子はその車</b>、指定の車、<b>行きだけ・帰りだけ</b>の車を守って、乗れる人数を超えないように割り振ります。帰りはなるべく行きと同じ車にします。車ごとの<b>配車表</b>を A4 に印刷し、LINE・メールに貼れる<b>連絡用の文</b>も作ります。",
shot_alt="練習試合の配車表（行き）の例。車ごとに運転する人・乗れる人数・乗る人の名前と空き席",
shots=[("screenshot-list.png", "乗る人ごとの一覧の例。名前・学年と、行きの車・帰りの車")],
when=["毎週の練習試合・大会の送迎の配車を、当番の保護者が手で組んでいる","きょうだいを同じ車に、自分の子は自分の車に、と条件を考えると時間がかかる","行きだけ・帰りだけ車を出せる人がいて、帰りの割り振りが別に必要","決まった配車を LINE のグループに分かりやすく流したい"],
can=["車：運転する人・乗れる人数（運転する人を除く）・行き帰り（往復・行きだけ・帰りだけ・×）・家族・メモ（車の色など）。見出しの言葉から列を自動で見分けます","乗る人：名前・家族（同じ言葉の人は同じ車）・指定の車・行き帰り（帰りだけ・欠席）・学年","運転する人の家族の子は、その人の車に先に乗せます（車の「家族」の欄か、運転する人の名字で判断）","乗れる人数を超えないように割り振り、どの車も同じくらいにするか、使う車をなるべく少なくするかを選べます。「別の組み合わせにする」で1人で乗る人の入れ方を変えられます","行きと帰りで車が違うときは2つの配車表を作り、帰りはなるべく行きと同じ車にします","乗る車が決まらない人（家族がまとまって乗れる車がない・席が足りない）を知らせます。家族を別々の車にしてもよい設定もあります","車ごとの配車表（空き席つき、1ページに8台）と乗る人ごとの一覧を A4 に印刷、LINE・メールに貼れる連絡用の文、CSV で保存"],
cannot=["地図・道順・到着の時刻の計算はしません","チャイルドシート・ジュニアシートの数、座席の位置（前・後ろ）は割り振りません（必要なら「指定の車」で決めてください）","ガソリン代・高速代の精算はしません（当店の 傾斜つき割り勘と集金表 をお使いください）","LINE などへの自動の送信はしません（連絡用の文を写して、ご自分で貼ってください）","乗車の人数の決まり（乗車定員）を確かめるのは運転する人の責任です。乗れる人数は車検証の乗車定員を超えないように書いてください"],
faq=[("乗れる人数には運転する人を入れますか？","入れません。運転する人を除いた、子どもや同乗者が座れる数を書いてください（5人乗りの車なら4）。助手席に子どもを乗せないなど、ご自分の決まりがあれば、その分を引いた数にしてください。"),("同じ家族の子が多くて1台に入りません","まとまって乗れる車がないときは、その家族を「まだ決まっていない人」として知らせます。「家族を別々の車にしてもよい」をオンにすると、別の車に分けて乗せます。"),("毎週使えますか？","使えます。車と乗る人の一覧はこの画面に貼るだけなので、Excel などで名簿を持っておき、その週に車を出せる人・参加する人だけを貼ってください。入力した名簿はどこにも保存しません（割り振り方の設定だけをこのブラウザに保存します）。"),("スマホでも使えますか？","使えます。連絡用の文を写して、そのまま LINE に貼れます。")],
related='ガソリン代・会費の割り勘は <a href="../warikan-keisha/">傾斜つき割り勘と集金表</a>、班分けは <a href="../han-wake/">班分け・グループ分け</a>、当番の順番は <a href="../touban/">当番表の自動作成</a>、試合の組み合わせは <a href="../tournament/">トーナメント表の作成</a>・<a href="../taisen-hyou/">総当たりの対戦表づくり</a> にあります。'))
