#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
f = pathlib.Path(__file__).parent / "BUY"
BUY = sys.argv[1] if len(sys.argv) > 1 else (f.read_text().strip() if f.exists() else "#")
build(dict(slug="soukai-teisoku", name="総会の出欠・委任状・書面の集計と定足数の判定", price=500, limit=12, buy=BUY, scripts=[],
title="総会の出欠・委任状・書面の集計と定足数の判定｜会員の表から、出席・委任・書面・未回答を数え、定足数と議案ごとの必要な賛成数を A4 に",
desc="町内会・自治会・マンション管理組合・PTA・同窓会の総会の準備に。会員の表（出欠・委任先・書面の賛否・議決権）から、出席・委任状・書面・欠席・未回答を数え、定足数（過半数・半数以上・3分の2以上など）を満たすか、読み上げの例、受任者ごとの委任の数、議案ごとに可決に必要な賛成の数、未回答の人の一覧を A4 で。500円・買い切り、お試し版あり。",
lead="会員の表から、<b>出席・委任状・書面・未回答</b>を数え、<b>定足数</b>を満たすか、<b>議案ごとに可決に必要な賛成の数</b>と<b>まだ返事のない人</b>を A4 にまとめます。",
demo_note="お試し版はすべての機能を使えて、数えられるのは12人まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:12mm 12mm;font-size:3.5mm;line-height:1.45}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:6mm}.hd span{font-size:3.4mm;color:#444}
.pg h3{font-size:4.2mm;margin:4mm 0 1.5mm}
table.lt{width:100%;border-collapse:collapse;font-size:3.3mm;table-layout:fixed}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1.5mm 1.5mm;text-align:left;vertical-align:top;overflow:hidden;word-break:break-all}table.lt th{background:#f1f1f1}
table.rp th{width:55mm}table.rp tr.tot th,table.rp tr.tot td{font-weight:700;border-top:.5mm solid #111}
table.mo th:nth-child(1){width:40mm}table.mo th:nth-child(4){width:18mm}table.mo th:nth-child(6){width:18mm}table.mo th:nth-child(7){width:16mm}
table.ls tr.nr td{background:#fff7d6}
td.c{text-align:center!important}.sm{font-size:2.9mm;color:#444}
.vd{margin:3mm 0;padding:2.5mm 3mm;border:.5mm solid #111;border-radius:1.5mm;font-size:4.2mm}.vd.ok{border-color:#0f766e}.vd.ng{border-color:#b91c1c}
.ann{border:.3mm dashed #888;border-radius:1.5mm;padding:2.5mm 3mm;font-size:3.6mm;line-height:1.7}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.3mm}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. 会員の表</h2>
<p class="note">1行に1人（1戸・1世帯）。見出しの行に「名前」「出欠」（出席・欠席・委任・書面）と、あれば「委任先」「議決権」、議案ごとの賛否の列（見出しに「議案」「第1号」など。書面の人の 賛成・反対・保留）。出欠が空欄の人は未回答として数えます。議決権の列が無ければ1人1票です。Excel から貼り付けるか、CSV を読み込みます。</p>
<textarea id="table" rows="7" placeholder="氏名,出欠,委任先,第1号議案,第2号議案&#10;山田,出席,,,&#10;佐藤,委任,議長,,&#10;鈴木,書面,,賛成,反対"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 定足数（会の規約に合わせて）</h2>
<div class="row"><label class="mf"><span>定足数</span><select id="quorum"><option value="half-gt">過半数（半数を超える）</option><option value="half-ge">半数以上</option><option value="third-ge">3分の1以上</option><option value="twothird-ge">3分の2以上</option><option value="threequarter-ge">4分の3以上</option><option value="none">定めなし</option></select></label></div>
<div class="row"><label><input type="checkbox" id="countProxy" checked> 委任状を出席に数える</label><label><input type="checkbox" id="countWritten" checked> 書面（議決権行使書）を出席に数える</label><label><input type="checkbox" id="both"> 議決権の列があるとき、人数と議決権の両方で判定する</label></div>
<h2>3. 議案ごとの基準と当日の会場の数（任意）</h2>
<div class="row"><label><input type="checkbox" id="chairYes" checked> 議長への委任（委任先が空欄・議長・理事長・会長）を賛成に数える</label></div>
<div id="motionCfg"><p class="note">表を読み込むと、議案ごとの設定がここに出ます。</p></div>
<div class="row"><label class="mf"><span>題名（空欄なら「総会の出欠の集計」）</span><input id="title" style="width:18em" placeholder="例）第10期 通常総会"></label><label class="mf"><span>日付（任意）</span><input id="date" style="width:10em" placeholder="例）2027年3月14日"></label></div>
<p class="note">定足数・委任状の扱いの設定だけ、このブラウザに保存されます。会員の名前・賛否は保存しません。</p>""",
run_label="集計する",
result="""<div class="row noprint"><button id="printBtn">印刷する</button><button id="csvBtn" class="sub">回答の一覧を CSV で保存</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」。1ページ目が出席の状況と定足数、2ページ目が議案ごとの賛否、その後が回答の一覧（未回答の人は色付き）です。定足数・可決の基準が会の規約に合っているかをお確かめください。",
intro="町内会・自治会・マンション管理組合・PTA・同窓会などの<b>総会</b>の準備に使うツールです。会員の表（出欠・委任先・書面の賛否・議決権）から、<b>出席・委任状・書面（議決権行使書）・欠席・未回答</b>を数え、<b>定足数</b>（過半数・半数以上・3分の2以上など）を満たすかを判定して、総会の冒頭の<b>読み上げの例</b>も作ります。<b>受任者ごとの委任状の数</b>、議案ごとに<b>書面と議長への委任だけで賛成がいくつあり、会場であといくつ賛成があれば可決か</b>、<b>まだ返事のない人の一覧</b>（催促用）を A4 にまとめます。",
shot_alt="12人の会員の表から作った出席の状況。出席・委任状・書面・欠席・未回答の数、定足数の判定、読み上げの例",
shots=[("screenshot-list.png", "議案ごとの賛否の表。書面の賛成・反対・保留、議長への委任、可決に必要な賛成の数")],
when=["総会の前に、出欠票・委任状・議決権行使書が戻ってきて、定足数に足りるかを毎回数え直している","総会の冒頭で「本日の出席者は…よって本総会は成立しました」と読み上げる数を、間違いなく出したい","規約の変更のように4分の3以上が必要な議案が、書面と委任状だけで足りるか、当日あといくつ賛成が要るかを知りたい","まだ出欠を返していない人だけの一覧を作って、催促したい"],
can=["表（Excel からの貼り付け・CSV）の見出しから、名前・出欠・委任先・議決権・議案の列を自動で見分けます。出欠は「出席・欠席・委任・書面」（○・× も可）で読みます","出欠が空欄でも、委任先が書いてあれば委任、議案の賛否が書いてあれば書面として数えます。空欄の人は未回答です","定足数は 過半数（半数を超える）・半数以上・3分の1以上・3分の2以上・4分の3以上・定めなし から選びます。委任状・書面を出席に数えるかを選べます","議決権の列（持分・票数。1/2 のような分数も可）があれば議決権で、なければ人数で数えます。人数と議決権の両方で判定することもできます","受任者ごとの委任状の数（議長・ほかの会員）。議長への委任を賛成に数えるかを選べます","議案ごとに、可決の基準（過半数・3分の2以上・4分の3以上）と分母（出席した議決権・全体の議決権）を選び、書面の賛否と議長への委任から、会場であといくつ賛成が要るかを出します。当日の会場の賛成・反対を入れると、可決・否決を出します","回答の一覧（未回答の人に色）と、未回答の人の名前の一覧。回答の一覧は CSV でも保存できます"],
cannot=["総会の有効性・決議の有効性の判断や、規約・法律の解釈はしません。定足数と可決の基準は、会の規約（管理規約・会則）の条文に合わせて選んでください","出欠票・委任状の用紙を読み取る（スキャン・OCR）ことはできません。表に入力してください","議長以外の人への委任を、その人の票として自動で賛否に数えることはしません（会場の数に含めてください）","当日の受付の入力・集計の画面ではありません（受付表は 受付名簿 の道具があります）","オンラインの出欠の受け付け・メールの送信はしません"],
faq=[("Excel で数えるのとどう違いますか？","COUNTIF で出席や委任を数えることはできますが、「空欄だが委任先が書いてある」「書面なのに賛否の空欄がある」「同じ人が2回ある」の見落とし、過半数（超える）と半数以上の違い、議決権が分数のときの境目、議案ごとに会場であといくつ賛成が要るかを、毎回式で作るのは手間です。このツールは表を貼るだけで、判定・読み上げの例・未回答の一覧まで作ります。"),("「過半数」と「半数以上」はどう違いますか？","100人のとき、過半数は51人以上（半数の50人を超える）、半数以上は50人以上です。会の規約の書き方に合わせて選んでください。"),("マンションの管理組合で使えますか？","使えます。部屋番号・氏名・議決権（持分）の列を入れてください。規約の変更などで「組合員数と議決権の各4分の3以上」のように両方が必要な場合は、「人数と議決権の両方で判定する」を選んでください（議案の判定は議決権で行います。人数の条件は出席の状況の表でお確かめください）。")],
related='総会の案内と出欠の返信はがきは <a href="../oufuku-hagaki/">往復はがきの印刷</a>、当日の受付表は <a href="../uketsuke-meibo/">受付名簿を五十音で窓口に分け</a>、会計報告は <a href="../kaikei-houkoku/">会計報告書（収支決算書）の作成</a>、式次第は <a href="../shiki-shidai/">式次第の印刷</a> にあります。'))
