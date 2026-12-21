#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/eVq00k4GA91V6vO3021gs1c"
build(dict(slug="uketsuke-meibo", name="受付名簿を五十音で窓口に分ける（案内札・受付表・集計）", price=500, limit=10, buy=BUY,
title="受付名簿を五十音順に並べて窓口ごとに分ける｜案内札・チェック欄つき受付表・会費の集計（総会・新年会・同窓会）",
desc="参加者の名簿（氏名・ふりがな）を貼り付けるだけで、五十音順に並べ、人数がそろうように受付の窓口（「あ・か行」「あ〜し」など）に分けます。窓口の案内札、受付と会費受領のチェック欄つきの受付表、集計表、どの窓口かを引く全員の一覧を A4 で印刷。来賓は別の窓口に。500円・買い切り、お試し版あり。",
lead="名簿（氏名・ふりがな）から、<b>五十音で人数がそろうように受付の窓口を分け</b>、<b>案内札・受付表・集計表</b>をまとめて作ります。",
demo_note="お試し版はすべての機能を使えて、作れるのは名簿の最初の10人分までです。",
css=""".sg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif;text-align:center}
.st{position:absolute;top:24mm;left:15mm;right:15mm;white-space:nowrap;color:#333}.sn{font-size:22mm;font-weight:700;background:#0f766e;color:#fff;padding:3mm 12mm;border-radius:4mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sl{font-weight:800;margin:14mm 0 6mm;white-space:nowrap;line-height:1.1}.ss{font-size:8mm;color:#333}
.ls{position:absolute;inset:0;padding:11mm 12mm;font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif}.lh{font-size:4.4mm;margin-bottom:2.5mm;white-space:nowrap;overflow:hidden;display:flex;gap:2mm}.lh .tl{color:#333;align-self:center}.lh .pg{margin-left:auto;font-size:3.4mm;color:#555}
.ls table{border-collapse:collapse;width:100%;table-layout:fixed}.ls th,.ls td{border:.2mm solid #777;height:8.2mm;padding:0 1.3mm;font-size:3.4mm;line-height:1.15;white-space:nowrap;overflow:hidden;text-align:left}.ls th{background:#eef2f1;height:7mm;font-size:2.8mm;text-align:center}
.t th:nth-child(1){width:10mm}.t th:nth-child(2){width:47mm}.t th:nth-child(3){width:41mm}.t.k th:nth-child(4){width:18mm}
.t td:nth-child(1){text-align:right;color:#555}.t th:nth-last-child(-n+3):not(:last-child){width:11mm}.t.f th:nth-last-child(-n+3):not(:last-child){width:11mm}.t td:nth-last-child(2),.t.f td:nth-last-child(3){text-align:center}
.t.f.k th:nth-child(5),.t.f:not(.k) th:nth-child(4){width:17mm}.t.f.k td:nth-child(5),.t.f:not(.k) td:nth-child(4){text-align:right}
.lf{margin-top:3mm;font-size:3.6mm;white-space:nowrap}
.sm td{height:11mm;font-size:4.2mm}.sm .tt td{font-weight:700;background:#f7f7f5}.sn2{font-size:3.4mm;color:#444;margin-top:4mm}
.al{columns:4;column-gap:3mm;font-size:3.4mm}.ai{display:flex;align-items:baseline;gap:1.4mm;height:5.6mm;white-space:nowrap;overflow:hidden;break-inside:avoid;border-bottom:.1mm solid #ddd}.ai b{display:inline-block;width:5mm;text-align:center;background:#0f766e;color:#fff;border-radius:.8mm;font-size:3mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}.ai .ak{color:#666}
""",
form="""<h2>1. 名簿</h2>
<textarea id="list" rows="9" placeholder="1行に1人。氏名,ふりがな,区分,会費 の順。区分と会費は無くてもかまいません&#10;例）山田 太郎,やまだ たろう,会員,5000&#10;Excel の表をそのまま貼り付けても読めます"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label>
<label class="mf"><span>会の名前（札・表の上に）</span><input id="title" style="width:16em" placeholder="例：〇〇会 新年会"></label>
<label class="mf"><span>会費（名簿に無い人の分）</span><input id="fee" style="width:7em" inputmode="numeric" placeholder="例：5000"></label></div>
<h2>2. 窓口の分け方</h2>
<div class="row"><label class="mf"><span>窓口の数</span><select id="n"><option value="1">1</option><option value="2">2</option><option value="3" selected>3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option></select></label>
<label class="mf"><span>分け方</span><select id="mode"><option value="auto">おまかせ（人数がそろう方）</option><option value="row">行の単位（あ・か行）</option><option value="char">字の単位（あ〜し）</option></select></label>
<label class="mf"><span>窓口の呼び方</span><select id="dname"><option value="abc">A・B・C</option><option value="num">1・2・3</option></select></label>
<label class="mf"><span>別の窓口にする区分（無くてもかまいません）</span><input id="sep" style="width:8em" placeholder="例：来賓"></label></div>
<h2>3. 作るもの</h2>
<div class="row"><label><input type="checkbox" id="kSign" checked> 窓口の案内札</label><label><input type="checkbox" id="kSheet" checked> 窓口ごとの受付表</label><label class="mf"><span>受付表の最後の空いた行</span><input id="spare" value="5" style="width:5em" inputmode="numeric"></label><label><input type="checkbox" id="kSum" checked> 集計表</label><label><input type="checkbox" id="kAll" checked> 全員の一覧（どの窓口かを引く）</label></div>
<p class="note">会の名前と見た目の設定だけ、このブラウザに保存されます。名簿は保存しません。</p>""",
run_label="受付の表を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="総会・新年会・同窓会・説明会・式典の<b>受付</b>の準備をするツールです。参加者の名簿（氏名とふりがな）を貼り付けると、五十音順に並べ、<b>人数がそろうように受付の窓口を分け</b>、窓口の前に出す<b>案内札</b>、受付と会費受領のチェック欄がついた<b>受付表</b>、<b>集計表</b>を A4 でまとめて印刷します。",
shot_alt="窓口ごとの受付表の例。五十音順で、受付と会費受領のチェック欄つき",
shots=[("screenshot-sign.png", "窓口の前に出す案内札の例"), ("screenshot-sum.png", "集計表の例。窓口ごとの予定の人数と会費")],
when=["参加者が多く、受付を2〜6か所に分けたいが、「あ〜か行」で分けると窓口の人数が偏ってしまう","名簿を五十音順に並べ直し、窓口ごとに印刷する作業を毎回手でしている","会費を受け取ったかどうかを、窓口ごとにチェックして最後に合計したい","来賓だけ別の窓口にしたい"],
can=["<b>五十音順に並べる</b>：ふりがなの順（濁点・カタカナ・半角も同じに扱う）。ふりがなの無い人は最後の窓口の後ろへ","<b>窓口の分け方</b>：窓口の数（1〜6）に合わせて、いちばん人数の多い窓口ができるだけ少なくなるように分けます。「あ・か行」の行の単位、「あ〜し」の字の単位、人数がそろう方を自動で選ぶ設定。札の範囲は名簿にいない字も含めてつながるので、当日来た人も迷いません","<b>区分で別の窓口</b>：「来賓」など、指定した区分の人だけ別の窓口にできます","<b>案内札</b>：「受付 A」と「あ〜しの方」を大きく","<b>受付表</b>：番号・氏名・ふりがな・区分・会費と、受付・会費受領のチェック欄、メモ欄。最後に当日の飛び入り用の空いた行と、予定の人数・会費の合計","<b>集計表</b>と、<b>全員の一覧</b>（五十音順で、どの窓口かが分かる表。案内係用）"],
cannot=["漢字の氏名から読み（ふりがな）を自動で付けることはできません。ふりがなの列がある名簿を使ってください（ふりがなが無い名簿は、名簿の順に人数で分けます）","受付をその場でパソコン・スマートフォンに入力して集計する道具ではありません。紙の受付表を作る道具です","QR コードでの受付・メールでの案内の送信はできません","同じ人が名簿に2回入っているかどうかは調べません（<a href=\"../meibo-choufuku/\">名簿の重複チェック</a> をお使いください）"],
faq=[("「あ〜か行」で分けるのと何が違いますか？","名字の読みは「さ行」「た行」などに偏りがあるため、行で決めて分けると窓口の人数に差が出ます。このツールは名簿の実際の人数を数えて、窓口の人数がそろう区切りを選びます。"),("ふりがながカタカナでも大丈夫ですか？","大丈夫です。カタカナ・ひらがな・半角カナのどれでも同じ順に並べます。"),("スマートフォンだけで使えますか？","作成と確認はできます。印刷は、倍率 100% を選べるパソコンをおすすめします。")],
related='名札・席札は <a href="../nafuda/">名札・席札の印刷</a>、席の割り当ては <a href="../zaseki-hyou/">座席表の作成</a>、会の案内と出欠は <a href="../oufuku-hagaki/">往復はがきの印刷</a>、名簿の重複は <a href="../meibo-choufuku/">名簿の重複チェック</a> があります。新年会のビンゴのカードは <a href="../bingo-card/">ビンゴカードの印刷</a>。'))
