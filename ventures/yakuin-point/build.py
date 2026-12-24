#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/8x200keha7XRaM49oq1gs1m"
build(dict(slug="yakuin-point", name="PTA・子ども会の役員ポイントの集計と候補の一覧（くじつき）", price=500, limit=10, buy=BUY, scripts=[],
title="PTA・子ども会の役員ポイントの集計｜経験した役職からポイントを数え、残りの年数と合わせて役員の候補の順に並べる、くじつき",
desc="家庭ごとの経験した役職（Excel・CSV・貼り付け、年度の列にも対応）から、役職ごとのポイントを数え、卒業までの残りの年数と必要なポイントと合わせて、来年度の役員の候補を順に並べた一覧を A4 と CSV に。最後の年で未達の家庭・未経験の家庭がひと目で分かり、皆で確かめられるくじも引けます。500円・買い切り、お試し版あり。",
lead="家庭ごとの<b>経験した役職</b>の表から<b>ポイント</b>を数え、<b>卒業までの残りの年数</b>と合わせて、来年度の<b>役員の候補の順</b>に並べた一覧を作ります。<b>皆で確かめられるくじ</b>も引けます。",
demo_note="お試し版はすべての機能を使えて、作れるのは10家庭まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:13mm 12mm;font-size:3.4mm;line-height:1.4}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:6mm}.hd span{font-size:3.6mm;color:#444}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.4mm}.ck .sm{font-size:2.9mm;color:#444}.rd{color:#b91c1c}
table.lt{width:100%;border-collapse:collapse;font-size:3.2mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:.9mm 1.3mm;text-align:left;vertical-align:top;overflow:hidden;word-break:break-all}table.lt th{background:#f1f1f1}
table.lt th:nth-child(1){width:9mm}table.lt th:nth-child(2){width:27mm}table.lt th:nth-child(3){width:13mm}table.lt th:nth-child(4){width:10mm}table.lt th:nth-child(5){width:15mm}table.lt th:nth-child(7){width:27mm}table.lt th:nth-child(8){width:24mm}
td.c{text-align:center!important}td.hs{font-size:2.8mm}
tr.red td{background:#fef2f2;color:#991b1b;font-weight:700}tr.red td.hs{font-weight:400}tr.ok td{color:#374151}tr.gr td{color:#9ca3af}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. 家庭と経験した役職の表</h2>
<p class="note">1行に1家庭。見出しの行に「家庭（氏名）・学年・子の人数・経験した役職・免除・メモ」（ある列だけで大丈夫です）。役職は「2024 広報委員; 2025 学級委員長」のように区切って1つのセルに書くか、「2023年度」「2024年度」のような年度ごとの列に書きます。学年は「小5」「5年」「年中」など、複数のお子さんがいる家庭は一番下のお子さんの学年を。Excel から貼り付けるか、CSV を読み込みます。</p>
<textarea id="table" rows="7" placeholder="家庭,学年,経験した役職,免除&#10;山田,小5,,&#10;佐藤,小2,2024 広報委員,&#10;鈴木,小3,2025 学級委員長,○"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 会の決まり</h2>
<div class="row"><label class="mf"><span>学校</span><select id="kind"><option value="sho">小学校（6年）</option><option value="chu">中学校（3年）</option><option value="en">幼稚園・保育園（年少〜年長）</option></select></label>
<label class="mf"><span>決める役員</span><select id="when"><option value="next">来年度の役員（今の学年で入力）</option><option value="this">今年度の役員</option></select></label>
<label class="mf"><span>卒業までに必要なポイント</span><input id="req" type="number" min="0" step="1" value="3" style="width:6em"></label>
<label class="mf"><span>表に無い役職の点</span><input id="def" type="number" min="0" step="1" value="1" style="width:6em"></label></div>
<div class="row"><label><input type="checkbox" id="perKid"> 必要なポイントに子の人数を掛ける（「子の人数」の列を使う）</label></div>
<label class="mf"><span>役職ごとのポイント（1行に「役職=点」。長い名前から当てるので「副委員長」と「委員長」を分けて書けます）</span><textarea id="points" rows="6"></textarea></label>
<p><button id="resetPts" class="sub" type="button">ポイント表を初めの例に戻す</button></p>
<div class="row"><label class="mf"><span>題名（空欄なら「役員ポイントの一覧」）</span><input id="title" style="width:18em" placeholder="例）〇〇小 PTA 令和9年度 役員ポイント"></label></div>
<p class="note">会の決まり（学校・必要なポイント・ポイント表）だけ、このブラウザに保存されます。家庭の名前と履歴は保存しません。</p>""",
run_label="一覧を作る",
result="""<div class="row noprint"><button id="printBtn">印刷する</button><button id="csvBtn" class="sub">一覧を CSV で保存</button><span class="note" id="count"></span></div>
<div class="card noprint"><h2 style="margin-top:0">くじを引く（任意）</h2>
<div class="row"><label class="mf"><span>くじの対象</span><select id="pool"><option value="todo">未達の家庭すべて</option><option value="last">最後の年で未達の家庭だけ</option><option value="never">未達で未経験の家庭だけ</option></select></label>
<label class="mf"><span>選ぶ数</span><input id="cnt" type="number" min="1" step="1" value="1" style="width:5em"></label>
<label class="mf"><span>くじの番号（空欄なら自動で決めます）</span><input id="seed" style="width:9em" placeholder="例）1225"></label>
<button id="lotBtn" type="button">くじを引く</button></div>
<p class="note">同じ表・同じ番号なら、誰が引いても同じ結果になります。その場で皆の前で番号を決めて引くと、あとから結果を確かめられます。</p>
<p id="lotOut"></p></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」、色を付けるときは「背景のグラフィック」をオンに。ポイントの数え方と候補の順は、会の決まり（規約・細則）に合っているかを必ずお確かめください。",
intro="PTA・子ども会・保護者会の役員決めで、家庭ごとの<b>経験した役職</b>から<b>ポイント</b>を数え、<b>卒業までの残りの年数</b>と<b>必要なポイント</b>と合わせて、来年度の役員の<b>候補の順</b>に並べた一覧を A4 で印刷・CSV で保存するツールです。<b>最後の年でポイントが足りない家庭</b>、<b>一度も役員をしていない家庭</b>がひと目で分かり、同じ番号なら誰が引いても同じ結果になる<b>くじ</b>も引けます。",
shot_alt="役員ポイントの一覧の例。最後の年で未達の家庭が赤、達成・卒業・免除の家庭が下に並ぶ",
shots=[("screenshot-kuji.png", "くじの結果のページの例。番号と対象の家庭の数、引いた順と当たり")],
when=["PTA・子ども会の選考委員になり、来年度の役員の候補を、過去の役職の記録から公平に選びたい","ポイント制の記録を Excel で付けているが、合計と残りの年数の計算・並べ替えを毎年手でしている","最後の年なのにポイントが足りない家庭、一度も役員をしていない家庭を見落としたくない","候補が多いときに、あとで誰もが確かめられるくじで決めたい"],
can=["表（Excel からの貼り付け・CSV）の見出しから、家庭・学年・子の人数・経験した役職・免除・メモの列を自動で見分けます。「2023年度」「令和7年度」のような年度ごとの列にも対応","役職ごとのポイントを自由に決められます（「委員長=3」「副委員長=2」など。長い名前から当てるので「副委員長」と「委員長」を区別）。表に無い役職は決めた点で数えて知らせます","小学校（6年）・中学校（3年）・幼稚園（年少〜年長）で、来年度から卒業までの残りの年数を数えます。必要なポイントに子の人数を掛けることもできます","区分（最後の年・未達／未達／達成／卒業／免除）と候補の順（最後の年 → 残りの年数の少ない順 → 足りないポイントの多い順 → 経験の少ない順）の一覧を A4 で。CSV でも保存","くじ：対象（未達の家庭すべて・最後の年だけ・未経験だけ）と数を選んで引き、結果のページを足して印刷。同じ表と番号なら結果は同じ","同じ名前の二重の登録・読めない学年を知らせます"],
cannot=["役員を誰にするかは決めません。並べた順とくじの結果は、会の決まりに沿って話し合う材料です","免除の理由は入力しません（「○」だけ）。免除にするかどうかは会の決まりでお決めください","会の規約・細則が正しいか、ポイント制がよいかの判断はしません","名簿の管理・連絡（メール・アプリ）や、アンケートの回収はしません","お子さんが複数の学校にいる場合の、学校をまたいだ合算はしません（学校ごとに作ってください）"],
faq=[("Excel で表を作るのとどう違いますか？","記録を付けるだけなら Excel でもできます。このツールは、セルに書いた役職の名前からポイントを数え、学年から残りの年数を出し、決まった順に並べ替えて区分の色を付けた一覧と、あとで確かめられるくじを、表を貼るだけで作るためのものです。"),("ポイントの付け方が会によって違います","役職ごとのポイントと、卒業までに必要なポイントは自由に変えられます。会の決まりはこのブラウザに保存されるので、次の年も同じ設定で使えます。"),("くじは公平ですか？","番号（種）から決まった手順で家庭を並べ替えます。同じ表・同じ番号なら、誰が引いても同じ結果になるので、その場で番号を決めて引けば、あとから誰でも確かめられます。どの家庭も同じ確率で選ばれることを試験で確かめています。"),("入力した家庭の名前はどこかに送られますか？","送られません。表の読み取り・作成・くじ・印刷は、すべてお使いのブラウザの中で行います。")],
related='当番の順番づくりは <a href="../touban/">当番表の自動作成</a>、班の分け方は <a href="../han-wake/">班分け・グループ分け</a>、会計の報告は <a href="../kaikei-houkoku/">会計報告書（収支決算書）の作成</a>、名簿の重なりは <a href="../meibo-choufuku/">名簿の重複チェック</a> にあります。'))
