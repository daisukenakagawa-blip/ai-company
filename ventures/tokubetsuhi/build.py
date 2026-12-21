#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/fZu4gA8WQ4LF3jC58a1gs1f"
build(dict(slug="tokubetsuhi", name="特別費の年間積立表", price=300, limit=5, buy=BUY,
title="特別費の年間積立表｜自動車税・車検・保険の年払いから、毎月の積立額と月ごとの表を作成",
desc="自動車税・車検・保険の年払い・固定資産税・帰省など、毎月ではない支出（特別費）の一覧から、1年あたりの合計、毎月いくら積み立てればよいか、月ごとの支払いと積立の残高の表を作って A4 で印刷。2年ごとの車検にも対応し、残高が足りなくなる月と、最初に必要な残高を知らせます。300円・買い切り、お試し版あり。",
lead="毎月ではない支出（<b>特別費</b>）の一覧から、<b>毎月の積立額</b>と、<b>月ごとの支払いと残高の表</b>を作ります。",
demo_note="お試し版はすべての機能を使えて、計算できるのは最初の5件までです。",
css=""".pg{position:absolute;inset:0;padding:12mm 14mm}.hd{border-bottom:.5mm solid #111;padding-bottom:1.5mm;margin-bottom:4mm}.ht{font-weight:700;white-space:nowrap;line-height:1.3}.hs{font-size:3.6mm;color:#444;white-space:nowrap}
.sm{display:flex;gap:3mm;margin:0 0 5mm}.sm div{flex:1;border:.35mm solid #0f766e;border-radius:1.5mm;padding:2mm 3mm;overflow:hidden}.sm span{display:block;font-size:3.2mm;color:#444;white-space:nowrap}.sm b{display:block;font-size:6mm;white-space:nowrap;color:#0f766e}
table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border:.25mm solid #888;padding:0 1.2mm;white-space:nowrap;overflow:hidden}th{background:#eef6f5;font-size:3mm;height:7mm}
.lt td{height:9mm;font-size:3.8mm}.lt th:nth-child(1){width:42mm}.lt th:nth-child(2){width:24mm}.lt th:nth-child(3){width:34mm}.lt th:nth-child(4){width:24mm}.lt th:nth-child(5){width:22mm}.lt th:nth-child(7){width:8mm}.lt td:nth-child(7){text-align:center}
td.n{text-align:right;font-family:"Helvetica Neue",Arial,"Noto Sans JP",sans-serif}
.mt th,.mt td{padding:0 .6mm}.mt td{height:8.6mm}.mt th{font-size:2.9mm;line-height:1.1}.mt .yy{display:block;font-size:2.3mm;color:#555}.mt th.nm{width:34mm}.mt td.nm{font-size:3.2mm}.mt tr.tt td{background:#f6f7f8;font-weight:700}.mt td.neg{color:#c62828}
.ft{font-size:3.1mm;color:#444;line-height:1.55;margin-top:3mm}
""",
form="""<h2>1. 特別費の一覧</h2>
<textarea id="list" rows="9" placeholder="1行に1つ。項目,金額,時期,メモ の順（Excel からそのまま貼り付けられます）&#10;例）自動車税,36000,5月&#10;例）固定資産税,96000,4月・7月・12月・2月&#10;例）車検,110000,2年ごと 2028年3月"></textarea>
<div class="row"><label class="mf"><span>ファイル（CSV・テキスト）から</span><input type="file" id="file" accept=".csv,.txt,.tsv,text/csv,text/plain"></label></div>
<p class="note">時期の書き方：「5月」（毎年1回）、「3月・9月」（年に数回、払う月を全部）、「2年ごと 2028年3月」（車検など。次に払う年と月）、「毎月」。金額は1回に払う額です。1行目に「項目」「金額」「時期」の見出しがあれば、列の順は自由です。</p>
<h2>2. 期間と計算</h2>
<div class="row"><label class="mf"><span>始まりの年</span><input id="year" style="width:6em" inputmode="numeric"></label>
<label class="mf"><span>始まりの月</span><select id="start"><option value="1">1月（1〜12月）</option><option value="4">4月（4〜翌3月）</option><option value="2">2月</option><option value="3">3月</option><option value="5">5月</option><option value="6">6月</option><option value="7">7月</option><option value="8">8月</option><option value="9">9月</option><option value="10">10月</option><option value="11">11月</option><option value="12">12月</option></select></label>
<label class="mf"><span>積立額の切り上げ</span><select id="round"><option value="1">1円単位</option><option value="100" selected>100円単位</option><option value="1000">1,000円単位</option></select></label>
<label class="mf"><span>始めの月の積立の残高（円）</span><input id="initial" value="0" style="width:8em" inputmode="numeric"></label>
<label class="mf"><span>見出し</span><input id="title" value="特別費の積立表" style="width:12em"></label></div>
<div class="row"><label><input type="checkbox" id="kList" checked> 一覧と毎月の積立額</label><label><input type="checkbox" id="kMonth" checked> 月ごとの支払いと残高の表</label></div>
<p class="note">設定だけ、このブラウザに保存されます。一覧（項目・金額）は保存しません。</p>""",
run_label="積立表を作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><button id="csvBtn" class="sub">表を CSV で保存（Excel で開けます）</button><span class="note" id="count"></span></div>""",
intro="自動車税・車検・保険の年払い・固定資産税・帰省の交通費など、<b>毎月ではない支出（特別費）</b>の一覧から、1年あたりの合計と<b>毎月いくら積み立てればよいか</b>を計算し、<b>月ごとの支払いと積立の残高の表</b>を A4 で印刷するツールです。残高が足りなくなる月と、最初に必要な残高も分かります。",
shot_alt="特別費の積立表の例。1年あたりの特別費・毎月の積立・最初に必要な残高と、項目ごとの金額・時期・1年あたり・毎月の積立の一覧",
shots=[("screenshot-month.png", "同じ一覧から作る月ごとの表の例。月ごとの支払い・積立・月末の残高（足りない月は赤）")],
when=["5月の自動車税や、年払いの保険の月に家計が赤字になる","ボーナスに頼らず、毎月いくら別にしておけばよいか知りたい","2年ごとの車検や数年ごとの出費も、平らにならして考えたい","家族と、1年の大きな出費を1枚の紙で共有したい"],
can=["<b>毎月の積立額</b>：1年あたりの特別費の合計を12で割り、1円・100円・1,000円単位で切り上げます","<b>2年ごと・数年ごと</b>：車検など「2年ごと 2028年3月」と書くと、1年あたりは金額÷年数で計算し、払う年の月にだけ表に入れます","<b>年に数回</b>：固定資産税の4回払いなど、払う月を全部書けます","<b>月ごとの表</b>：12か月の支払い・積立・月末の残高。足りない月は赤字で","<b>最初に必要な残高</b>：途中で残高が足りなくならないための、始めの月の残高の目安","1月始まり・4月始まりなど、始まりの月を選べます","表を CSV で保存して、Excel で続きを管理できます"],
cannot=["銀行・カードの明細の読み込みはしません（使った額の集計は <a href='../meisai-shukei/'>明細の費目別・月別集計</a> があります）","金利・運用・税金の計算や、家計の診断・助言はしません","毎月の生活費の予算は作りません（特別費だけを扱います）","「4〜6月」のような幅のある時期は読めません。払う月を1つに決めて書いてください"],
faq=[("Excel の一覧をそのまま使えますか？","はい。項目・金額・時期の列を選んでコピーし、貼り付けてください。CSV ファイルの読み込みもできます（Shift_JIS・UTF-8）。"),("表計算ソフトで作るのとどう違いますか？","表計算ソフトでも作れます。このツールは、年に数回・2年ごとなどの時期の読み取り、月ごとの表と残高、印刷の体裁を一度に作る手間を省くためのものです。"),("金額が毎年変わるものは？","今年の見込みの額を入れてください。分かった時点で直して、作り直せます。")],
related='使った額の集計は <a href="../meisai-shukei/">明細の費目別・月別集計</a>、更新日や満期の管理は <a href="../kigen-ichiran/">期限の一覧</a> があります。年末のふるさと納税の申請の確認は <a href="../furusato-onestop/">ふるさと納税の寄附の一覧とワンストップ特例のチェック表</a>。'))
