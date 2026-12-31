#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/00wcN64GAa5ZbQ88km1gs1l"
build(dict(slug="juken-nittei", name="受験の日程表（試験日の重なり・入学金の締切の確かめ）", price=500, limit=3, buy=BUY, scripts=[],
title="受験の日程表｜併願校の出願・試験・合格発表・入学手続の締切を1枚に、試験日の重なりと入学金の締切を確かめる",
desc="併願する学校の出願締切・試験日・合格発表・入学手続の締切の表（Excel・CSV・貼り付け）から、日付順の予定表と月のカレンダーを A4 で印刷。同じ日の試験、第一志望の発表より前に来る併願校の入学金の締切と金額の合計、7日以内の出願締切を知らせます。中学・高校・大学受験に。500円・買い切り、お試し版あり。",
lead="併願する学校の<b>出願・試験・合格発表・入学手続</b>の日付の表から、<b>日付順の予定表</b>と<b>月のカレンダー</b>を作り、<b>同じ日の試験</b>や<b>発表より前に来る入学金の締切</b>を知らせます。",
demo_note="お試し版はすべての機能を使えて、作れるのは3校まで、紙の上に「お試し版」の文字が入ります。",
css=""".pg{position:absolute;inset:0;padding:14mm 13mm;font-size:3.5mm;line-height:1.45}
.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:3mm}.hd b{font-size:6mm}.hd span{font-size:3.6mm;color:#444}
.ck{border:.3mm solid #999;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:3mm;font-size:3.3mm}.ck ul{margin:1mm 0 0;padding-left:5mm}.ck li.red{color:#b91c1c;font-weight:700}.ck li.warn{color:#92400e}
table.lt{width:100%;border-collapse:collapse;font-size:3.4mm}table.lt th,table.lt td{border:.2mm solid #bbb;padding:1mm 1.6mm;text-align:left;vertical-align:top}table.lt th{background:#f1f1f1}td.dt{white-space:nowrap;width:24mm}
table.cal{width:100%;border-collapse:collapse;table-layout:fixed}table.cal th{border:.2mm solid #999;background:#f1f1f1;font-size:3.4mm;padding:.8mm}table.cal td{border:.2mm solid #999;height:36mm;vertical-align:top;padding:.8mm;overflow:hidden}table.cal td.em{background:#fafafa}
.dn{font-weight:700;font-size:3.6mm}.su{color:#b91c1c}.sa{color:#1d4ed8}.ev{font-size:2.7mm;line-height:1.25;border-left:.8mm solid;padding-left:.8mm;margin-top:.6mm;word-break:break-all}.ev span{font-weight:700}
.lg{font-size:3mm;margin-top:2mm}
.wm{position:absolute;left:0;right:0;top:40%;text-align:center;color:rgba(200,16,46,.22);font-size:24mm;font-weight:700;transform:rotate(-24deg);pointer-events:none}
""",
form="""<h2>1. 学校と日程の表</h2>
<p class="note">1行に1校。見出しの行に「学校名・志望順位・出願開始・出願締切・試験日・合格発表・入学手続締切・入学金・メモ」（ある列だけで大丈夫です）。日付は「1/15」「1月15日(金)」「2027/1/15」「令和9年1月15日」、2日間の試験は「2/4・5」。Excel から貼り付けるか、CSV を読み込みます。</p>
<textarea id="table" rows="7" placeholder="学校名,志望順位,出願締切,試験日,合格発表,入学手続締切,入学金&#10;○○中学校,1,1/20,2/1,2/3,2/6,250000&#10;△△中学校,2,1/20,2/1,2/2,2/3,200000"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<h2>2. 年と題名</h2>
<div class="row"><label class="mf"><span>年の書いていない日付の年（9〜12月は前の年として読みます）</span><select id="year"></select></label>
<label class="mf"><span>題名（空欄なら「受験の日程表」）</span><input id="title" style="width:16em" placeholder="例）はるとの受験の日程表"></label></div>
<p class="note">年の設定だけ、このブラウザに保存されます。学校と日程は保存しません。</p>""",
run_label="日程表を作る",
result="""<div class="row noprint"><button id="printBtn">印刷する</button><button id="csvBtn" class="sub">日付順の予定を CSV で保存</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」、色を付けるときは「背景のグラフィック」をオンに。日付は必ず各校の募集要項でお確かめください。",
intro="中学・高校・大学の受験で併願する学校の<b>出願締切・試験日・合格発表・入学手続の締切</b>の表から、<b>日付順の予定表</b>と<b>月ごとのカレンダー</b>を A4 で印刷するツールです。<b>同じ日に2校の試験</b>がある所、<b>第一志望の合格発表より前に来る併願校の入学手続の締切</b>（発表を待たずに入学金を払うかを決める必要がある所）とその入学金の合計、<b>7日以内に来る出願締切</b>を知らせます。",
shot_alt="受験の日程表の例。確かめることの欄に同じ日の試験と入学金の締切、下に日付順の予定の表",
shots=[("screenshot-cal.png", "月のカレンダーの例。出願締切・試験・発表・手続締切を色分け")],
when=["子どもの中学受験・高校受験で、併願校の出願・試験・発表・入学金の締切を1枚にまとめて冷蔵庫に貼りたい","第一志望の発表より前に、併願校の入学金を払う必要があるかを確かめたい","午前・午後の入試を組み合わせていて、同じ日の試験を見落としたくない","塾の先生・家族と、日程を紙や CSV で共有したい"],
can=["表（Excel からの貼り付け・CSV）の見出しから、学校名・志望順位・出願開始・出願締切・試験日・合格発表・入学手続締切・入学金・メモの列を自動で見分けます（ある列だけで作れます）","日付は「1/15」「1月15日(金)」「2027/1/15」「令和9年1月15日」、2日間の「2/4・5」、「2/1〜3」も読みます。年の無い 9〜12月は前の年として読みます","<b>日付順の予定表</b>（日付・曜日・学校・予定・メモ）と、予定のある月の<b>カレンダー</b>（出願締切・試験・発表・手続締切を色分け）を A4 で","知らせ：<b>同じ日の試験</b>／<b>志望順位の高い学校の合格発表より前に来る、入学手続の締切</b>と入学金の合計／<b>7日以内の出願締切</b>・過ぎた締切／発表が試験より前などの<b>日付の書き間違いの疑い</b>","日付順の予定を CSV で保存（カレンダーのアプリや Excel へ）"],
cannot=["学校の日程を調べて入れることはしません。日付は募集要項・学校の公式の案内から入れてください","延納・入学金の返還の制度があるかは判断しません（知らせに「募集要項でお確かめください」と出します）","合否の予想・受験校の選び方の助言はしません","試験の時刻の重なり（午前と午後の移動の時間）は計算しません。同じ日の試験として知らせ、時刻はメモの列に書けます","Web 出願のサイトとの連携や、締切の通知（メール・アプリ）はしません"],
faq=[("Excel で表を作るのとどう違いますか？","表を作るだけなら Excel でもできます。このツールは、日付順の並べ替えとカレンダーへの書き出し、同じ日の試験、志望順位の高い学校の発表より前に来る入学金の締切の見落としを、表を貼るだけで確かめるためのものです。"),("志望順位は必ず入れますか？","入学金の締切の確かめに使います。入れない学校は、ほかの学校との比べる対象になりません。同じ日の試験・出願締切の知らせは順位がなくても出ます。"),("入力した学校の名前はどこかに送られますか？","送られません。表の読み取り・作成・印刷は、すべてお使いのブラウザの中で行います。")],
related='期限の一覧（契約の更新・資格の有効期限など）は <a href="../kigen-ichiran/">期限の一覧</a>、受験番号の札は <a href="../shiken-fuda/">試験会場の番号札と教室割の掲示</a>、入学の準備には <a href="../onamae-seal/">入園・入学のお名前シール印刷</a> があります。願書に貼る写真は <a href="../shoumei-shashin/">証明写真のサイズに切り抜き・L判に並べて印刷</a> で作れます。'))
