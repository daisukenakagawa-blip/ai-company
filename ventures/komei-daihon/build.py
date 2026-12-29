#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/aFa3cwgpiemf6vO4461gs1d"
build(dict(slug="komei-daihon", name="卒業式の呼名の台本と読み方の確認表", price=500, limit=10, buy=BUY,
title="卒業式・修了式の呼名の台本を名簿から作成｜ふりがなを大きく・組ごと・読み方の確認表つき",
desc="組・番号・氏名・ふりがなの名簿（Excel の貼り付け・CSV）から、卒業式・修了式・卒園式で名前を読み上げる人のための台本を、ふりがなを大きくして組ごとに A4 で印刷。ふりがなの抜け・番号の重複・同姓同名を知らせ、本人に配る読み方の確認表と、呼名にかかる時間の目安も作れます。500円・買い切り、お試し版あり。",
lead="組・番号・氏名・ふりがなの名簿から、<b>ふりがなを大きくした呼名の台本</b>（組ごと）と、本人に配る<b>読み方の確認表</b>を作ります。",
demo_note="お試し版はすべての機能を使えて、作れるのは最初の10人分までです。",
css=""".sc{position:absolute;inset:0;padding:12mm 14mm}.hd{border-bottom:.5mm solid #111;margin-bottom:0;position:relative}.ht{font-weight:700;white-space:nowrap;line-height:1.3}.hi{font-size:4mm;color:#333;white-space:nowrap}.hr{font-size:3.6mm;color:#333;white-space:nowrap;margin-top:1mm}
.rw{display:flex;align-items:center;border-bottom:.2mm solid #999;overflow:hidden}.no{width:16mm;flex:none;text-align:center;font-weight:700;color:#333;font-family:"Helvetica Neue",Arial,"Noto Sans JP",sans-serif}
.nm{flex:1;min-width:0;overflow:hidden}.kn{font-weight:700;white-space:nowrap;line-height:1.2;letter-spacing:.04em}.kn.miss{color:#c62828}.kj{white-space:nowrap;color:#444;line-height:1.3}
.ck{width:30mm;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1mm;overflow:hidden}.bx{display:block;border:.35mm solid #333}.mm{white-space:nowrap;color:#c62828;font-weight:700;line-height:1.2}
.cf{position:absolute;inset:0;padding:12mm 14mm}.ch{font-weight:700;white-space:nowrap;line-height:1.4}.cn{font-size:3.4mm;line-height:1.5;margin:1.5mm 0 2.5mm;color:#333}
.rs{position:absolute;inset:0;padding:14mm 14mm}.rt{font-weight:700;text-align:center;white-space:nowrap;height:16mm;line-height:12mm;letter-spacing:.3em}
.rb{display:flex;flex-direction:row-reverse;overflow:hidden}.rc{writing-mode:vertical-rl;white-space:nowrap;overflow:hidden;height:100%;line-height:1;padding-top:1mm;font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;letter-spacing:.08em}.rc.rh{font-weight:700;font-family:inherit}
.cf table{border-collapse:collapse;width:100%;table-layout:fixed}.cf th,.cf td{border:.25mm solid #777;height:10mm;padding:0 1.5mm;font-size:4.2mm;white-space:nowrap;overflow:hidden;text-align:left}.cf th{height:7mm;font-size:3mm;background:#f1f3f5}
.cf th:nth-child(1){width:12mm}.cf th:nth-child(2){width:38mm}.cf th:nth-child(3){width:56mm}.cf th:nth-child(4){width:19mm}.cf td:nth-child(1),.cf td:nth-child(4){text-align:center}
""",
form="""<h2>1. 名簿</h2>
<textarea id="list" rows="9" placeholder="1行に1人。組,番号,氏名,ふりがな,メモ の順（Excel からそのまま貼り付けられます）&#10;例）3年1組,1,青木 陽向,あおき ひなた&#10;1行目に「組」「番号」「氏名」「ふりがな」の見出しがあれば、列の順は自由です。2列なら 氏名,ふりがな、3列なら 番号,氏名,ふりがな として読みます"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<p class="note">姓と名の間に空白を入れると、台本でも区切って表示します。メモの列（「欠席の予定」「読み注意」など）は、台本の右端に赤い字で出ます。</p>
<h2>2. 作るもの</h2>
<div class="row"><label class="mf"><span>見出しの言葉</span><input id="title" value="卒業証書授与" style="width:14em"></label>
<label class="mf"><span>ふりがなの表記</span><select id="kanaMode"><option value="as">名簿のまま</option><option value="hira" selected>ひらがなにそろえる</option><option value="kata">カタカナにそろえる</option></select></label>
<label class="mf"><span>1枚の人数（台本）</span><select id="rows"><option>8</option><option>10</option><option selected>12</option><option>15</option><option>20</option></select></label>
<label class="mf"><span>1人にかかる秒数（目安の計算）</span><input id="sec" value="6" style="width:5em" inputmode="numeric"></label></div>
<div class="row"><label><input type="checkbox" id="kScript" checked> 呼名の台本（組ごと）</label><label><input type="checkbox" id="kCheck" checked> 読み方の確認表（本人・保護者に配る）</label><label><input type="checkbox" id="kRoster"> プログラムに載せる卒業生名簿（縦書き・段組み）</label></div>
<div class="row"><label class="mf"><span>卒業生名簿の題（空欄なら題なし）</span><input id="rTitle" value="卒業生名簿" style="width:12em"></label><label class="mf"><span>卒業生名簿の段の数</span><select id="rDan"><option>2</option><option>3</option><option selected>4</option><option>5</option><option>6</option></select></label></div>
<div class="row"><label><input type="checkbox" id="sortNo" checked> 組の中を番号の順に並べる</label><label><input type="checkbox" id="big"> ふりがなをもっと大きく</label><label><input type="checkbox" id="reader" checked> 「読む人・確かめた人」の欄</label></div>
<p class="note">見出しと設定だけ、このブラウザに保存されます。名簿（名前・ふりがな）は保存しません。</p>""",
run_label="台本を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
intro="卒業式・修了式・卒園式で、名前を読み上げる先生のための<b>呼名の台本</b>を、名簿から組ごとに作るツールです。ふりがなを大きく、漢字の氏名をその下に小さく並べるので、壇上で読み間違えにくくなります。名簿の点検（ふりがなの抜け・番号の重複・同姓同名）と、<b>本人に配る読み方の確認表</b>も同じ名簿から作れます。",
shot_alt="呼名の台本の例。組の見出しと人数・時間の目安、番号、大きなふりがな、その下の氏名、確認の四角",
shots=[("screenshot-check.png", "同じ名簿から作る読み方の確認表の例。このとおり・直すの欄つき")],
when=["名簿の漢字だけを見て読み上げると、読み方を間違えそうで心配","式の前に、子ども・保護者に名前の読み方を確かめてもらいたい","複数の組の担任で、同じ形の台本をそろえたい","呼名にかかる時間を、式の進行表に書きたい"],
can=["<b>ふりがなを大きく</b>：ふりがなを主に、漢字の氏名をその下に。1枚の人数（8〜20人）と、ふりがなの大きさを選べます","<b>組ごと</b>：名簿に組の列があれば、組ごとに新しい紙から始め、番号の順に並べます","<b>名簿の点検</b>：ふりがなの抜け・かな以外の字、姓と名の区切りの食い違い、同じ組の番号の重複、番号の抜け、同姓同名を知らせます","<b>表記をそろえる</b>：ふりがなをひらがな・カタカナにそろえられます","<b>読み方の確認表</b>：本人・保護者に配って「このとおり／直す」に丸をつけてもらう表","<b>時間の目安</b>：1人あたりの秒数から、組ごと・合計の呼名の時間を出します","メモの列（欠席の予定・読み注意など）を台本の右端に赤字で","<b>プログラムに載せる卒業生名簿</b>：同じ名簿から、組の見出しと名前を縦書きの段組み（2〜6段、組ごとに新しい段から）で A4 に。名前の長さに合わせて文字の大きさをそろえ、組の数字は漢数字に。印刷してプログラムに貼るか、画像として切り取って使えます"],
cannot=["漢字からふりがなを自動では付けません。名簿のふりがなを使います（名前の読み方は、本人に確かめるのが確実です）","卒業証書そのものの印刷はできません（名前入れは <a href='../shoujou/'>賞状・修了証の名前入れ</a> をお使いください）","縦書きの台本はありません（台本は横書き。縦書きは卒業生名簿だけです）","卒業生名簿にふりがな・番号は入れません。プログラムの冊子の割り付け（面付け）はしません","式次第・進行表は作りません（<a href='../shiki-shidai/'>式次第の印刷</a> があります）"],
faq=[("Excel の名簿をそのまま使えますか？","はい。組・番号・氏名・ふりがなの列を選んでコピーし、貼り付けてください。CSV ファイルの読み込みもできます（Shift_JIS・UTF-8）。"),("表計算ソフトで作るのとどう違いますか？","表計算ソフトでも作れます。このツールは、組ごとの改ページ、ふりがなの大きさの自動の調整、名簿の点検、確認表と時間の目安を一度に作る手間を省くためのものです。"),("卒業式以外でも使えますか？","修了式・卒園式・入学式の呼名、表彰式・発表会の名前の読み上げにも使えます。見出しの言葉を変えてください。")],
related='卒業アルバムの写真の掲載回数は <a href="../album-keisai/">アルバムの写真の掲載回数チェック</a>、卒業証書・修了証の名前入れは <a href="../shoujou/">賞状・修了証の名前入れ</a>、式の掲示は <a href="../shiki-shidai/">式次第の印刷</a>・<a href="../oudanmaku/">横断幕の印刷</a>、謝恩会の席は <a href="../sekiji-hyou/">席次表の作成</a> があります。'))
