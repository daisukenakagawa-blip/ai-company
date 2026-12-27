#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="chusen-kai", name="抽選会の進行と当選者の一覧（新年会・忘年会・送別会・お楽しみ会）", price=300, limit=15, buy=BUY, scripts=[],
title="抽選会の進行と当選者の一覧｜名簿と景品の一覧から、重ならないくじ、会場の画面で1つずつ発表、不在の人の引き直し、受け渡しの表を A4 に",
desc="新年会・忘年会・送別会・社内イベント・子ども会のお楽しみ抽選会に。参加者の名簿と景品の一覧を貼るだけで、欠席・幹事を外し、同じ人が2回当たらないように、下の賞から特賞の順に1つずつ会場の画面に大きく発表。不在の人は引き直し、当選者の一覧と受け渡しの表を A4 で。300円・買い切り、お試し版あり。",
lead="参加者の名簿と景品の一覧から、<b>重ならないくじ</b>で当選者を決め、<b>会場の画面で1つずつ発表</b>し、<b>当選者の一覧</b>を A4 にします。",
demo_note="お試し版はすべての機能を使えて、抽選の対象は名簿の最初の15人まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 12mm;font-size:3.5mm;line-height:1.4}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:6mm}.hd span{font-size:3.6mm;color:#444}
table.lt{width:100%;border-collapse:collapse;font-size:3.6mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1.6mm 1.5mm;text-align:left;vertical-align:top;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}table.lt th{background:#f1f1f1;white-space:normal}
table.wt th:nth-child(1){width:10mm}table.wt th:nth-child(3){width:15mm}table.wt th:last-child{width:12mm}table.wt.og th:nth-child(4){width:42mm}table.wt.og th:nth-child(5){width:30mm}table.wt:not(.og) th:nth-child(4){width:60mm}
table.wt tr.em td{color:#999}td.bx{font-size:4.5mm}
table.ab th:nth-child(2){width:15mm}
td.c{text-align:center!important}.sm{font-size:2.9mm;color:#444}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.4mm}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
#stage{position:fixed;inset:0;z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;gap:2vh;background:#0f2a3d;color:#fff;text-align:center;padding:24px}
#stPrize{font-size:clamp(22px,5vw,56px);font-weight:700;color:#fde68a;max-width:95vw;overflow-wrap:anywhere}
#stName{font-size:clamp(40px,11vw,140px);font-weight:800;line-height:1.15;max-width:95vw;overflow-wrap:anywhere;min-height:1.2em}
#stSub{font-size:clamp(16px,3vw,32px);color:#cbd5e1;min-height:1.3em}#stNext{font-size:clamp(14px,2.2vw,22px);color:#94a3b8}
#stage .bt{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:2vh}#stage button{font-size:clamp(16px,2.4vw,24px);padding:12px 24px}#stage button:disabled{opacity:.4;cursor:default}
#stage button.sub{background:transparent;color:#fff;border:1px solid #94a3b8}#stage .note{color:#94a3b8}
""",
form="""<h2>1. 参加者の名簿</h2>
<p class="note">1行に1人。見出しの行に「名前」と、あれば「番号」（受付番号・名札の番号）「所属」（部署・クラス・テーブル）「出欠」（欠席・× の人は外します）「備考」（幹事・対象外 の人は外します）。名前だけを1列に並べても使えます。Excel から貼り付けるか、CSV を読み込みます。</p>
<textarea id="table" rows="7" placeholder="番号,名前,部署,出欠,備考&#10;1,山田,営業部,出席,&#10;2,佐藤,総務部,欠席,&#10;3,鈴木,総務部,出席,幹事"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 景品の一覧</h2>
<p class="note">1行に1つ、「景品の名前,数」（数を書かなければ1つ）。上の行ほど良い賞にすると、下の行の景品から引いて、最後に1行目の特賞を発表します。</p>
<textarea id="prizes" rows="5" placeholder="特賞 温泉の宿泊券,1&#10;1等 体重計,1&#10;2等 図書カード,3&#10;お楽しみ賞 お菓子,10"></textarea>
<h2>3. 引き方</h2>
<div class="row"><label class="mf"><span>発表の順</span><select id="order"><option value="up">下の行の景品から（最後に特賞）</option><option value="down">上の行の景品から</option></select></label></div>
<div class="row"><label><input type="checkbox" id="once" checked> 1人1回まで（当たった人は次から外す）</label><label><input type="checkbox" id="showOrg" checked> 会場の画面に番号・所属も出す</label><label><input type="checkbox" id="spin" checked> 名前が切り替わる演出（約1秒）</label></div>
<div class="row"><label class="mf"><span>題名（空欄なら「抽選会」）</span><input id="title" style="width:18em" placeholder="例）2027年 新年会 お楽しみ抽選会"></label></div>
<p class="note">くじはこのブラウザの中の暗号用の乱数（crypto.getRandomValues）で引き、だれが当たりやすいということはありません。引き方の設定はこのブラウザに、引いた途中の結果はこのタブを閉じるまで保存します（ページを読み込み直しても続きから。名簿・景品は保存しません）。</p>
<div id="stage" role="dialog" aria-label="会場の画面"><div id="stPrize"></div><div id="stName"></div><div id="stSub"></div><div id="stNext"></div>
<div class="bt"><button id="stGo">引く</button><button id="stRe" class="sub">不在のため引き直す</button><button id="stClose" class="sub">一覧に戻る</button></div>
<p class="note">スペース・Enter キーで「引く」、Esc キーで一覧に戻ります。プロジェクター・テレビにつないで、ブラウザを全画面（F11）にすると見やすくなります。</p></div>""",
run_label="抽選の準備をする",
result="""<div class="row noprint"><button id="stageBtn" class="big">会場の画面で1つずつ発表する</button><button id="allBtn" class="sub">残りをまとめて全部引く</button><button id="resetBtn" class="sub">最初からやり直す</button></div>
<div class="row noprint"><button id="printBtn">一覧を印刷する</button><button id="csvBtn" class="sub">当選者を CSV で保存</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」。引く前に印刷すると、景品の順と空欄の受け渡しの表になります。引いた後なら当選者の一覧（受取の□つき）と、不在で引き直した人の表です。",
intro="新年会・忘年会・送別会・社内イベント・子ども会・町内会のお楽しみ会の<b>抽選会</b>を進めるツールです。参加者の名簿と景品の一覧を貼ると、<b>欠席の人・幹事</b>を外し、<b>同じ人が2回当たらない</b>ように、<b>下の賞から特賞の順</b>に1つずつ引きます。プロジェクター・テレビに映す<b>会場の画面</b>に景品と当選者の名前を大きく出し、その場にいない人は<b>引き直し</b>ます。終わったら（または始める前に）<b>当選者の一覧と受け渡しの表</b>を A4 に印刷し、CSV でも保存できます。",
shot_alt="新年会の抽選会の当選者の一覧の例。景品ごとに番号・当選者・部署と受取の□",
shots=[("screenshot-stage.png", "会場の画面の例。景品の名前と当選者の名前を大きく表示し、「引く」「不在のため引き直す」のボタン")],
when=["新年会・忘年会のビンゴの代わりに、受付番号の名簿から景品の当選者を決めたい","くじ引きの箱と紙を用意する時間がない、同じ人が何度も当たらないようにしたい","当たった人がトイレや席を外していて、引き直しを公平にしたい","幹事・司会者は抽選から外したい、だれに何が当たったかを後で景品の受け渡しに使いたい"],
can=["名簿（Excel からの貼り付け・CSV）の見出しから、名前・番号・所属・出欠・備考の列を自動で見分けます。名前だけの1列でも使えます","出欠が「欠席」「×」の人、備考が「幹事」「対象外」「スタッフ」の人を抽選から外し、外した人を画面に表示します","景品は「景品の名前,数」を1行に1つ。下の行の景品から引いて最後に特賞（または上から）","1人1回まで（当たった人は次から外す）か、同じ人が何回でも当たるかを選べます","会場の画面：景品の名前・当選者の名前（と番号・所属）を大きく表示。スペースキーで次を引き、不在の人はボタン1つで同じ景品を引き直し（その人はその後の対象から外します）","途中で止めて「残りをまとめて全部引く」、ページを読み込み直しても同じタブなら続きから","当選者の一覧（受取の□つき）・不在で引き直した人の表を A4 に印刷、CSV で保存。同じ名前・番号の重複を知らせます"],
cannot=["ビンゴカードやくじの券の印刷はしません（当店の ビンゴカードの印刷・連番つき抽選券の印刷 をお使いください）","当日の受付・出欠の入力の画面はありません（名簿の「出欠」の列を直してから読み込んでください）","お金を賭ける、参加費の多い人ほど当たりやすくする、などの使い方には対応しません","会場の画面のための音楽・効果音は出しません","インターネットでの配信・参加者のスマホとの連動はしません"],
faq=[("Excel の RAND 関数でくじを作るのとどう違いますか？","Excel でも乱数で並べ替えはできますが、欠席・幹事の除外、1人1回まで、景品の数ごとの割り当て、不在の人の引き直し、会場での1つずつの発表を自分で組み立てる必要があります。このツールは名簿と景品を貼るだけで、会場の画面と当選者の一覧まで用意します。"),("くじは公平ですか？","ブラウザの暗号用の乱数（crypto.getRandomValues）で、まだ当たっていない対象者から等しい確率で1人を選びます。演出で名前が切り替わる間も、当たる人は最初に決まっていて、演出によって変わることはありません。"),("途中でページを閉じてしまったら？","同じタブで読み込み直せば、引いた結果の続きから始まります。タブを閉じると消えるので、念のため「当選者を CSV で保存」をおすすめします。"),("パソコンが無くても使えますか？","スマホ・タブレットでも動きます。会場に映すときは、パソコンをプロジェクター・テレビにつなぐのがおすすめです。")],
related='ビンゴの景品の当選は <a href="../bingo-card/">ビンゴカードの印刷</a>、番号つきの抽選券は <a href="../renban-ticket/">連番つき抽選券・食券の印刷</a>、会費の集金は <a href="../warikan-keisha/">傾斜つき割り勘と集金表</a>、名札は <a href="../nafuda/">名札・席札の一括印刷</a> にあります。'))
