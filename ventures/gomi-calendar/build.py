#!/usr/bin/env python3
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "_factory"))
from page import build
BUY = "https://buy.stripe.com/dRmbJ2a0U5PJ6vOasu1gs1g"
build(dict(slug="gomi-calendar", name="ごみ出しカレンダーの印刷", price=300, limit=2, buy=BUY,
title="ごみ出しカレンダーを作って印刷｜毎週・第2第4・隔週の収集日から1年分、祝日・年末年始つき",
desc="「燃やすごみ 月・木」「資源 第2・第4 金」「びん 隔週 水」のような収集日の決まりを入れると、祝日入りの1年分のごみ出しカレンダーを、色分けして A4 に1か月1枚（大きな字）か2か月1枚で印刷。年末年始の収集しない日・臨時の収集日も入れられます。冷蔵庫に貼る用・離れて暮らす家族の分にも。300円・買い切り、お試し版あり。",
lead="「燃やすごみ 月・木」「資源 第2・第4 金」のような<b>収集日の決まり</b>から、<b>色分けした1年分のごみ出しカレンダー</b>を作ります。",
demo_note="お試し版はすべての機能を使えて、作れるのは最初の2か月分までです。",
css=""".pg{position:absolute;inset:0;padding:10mm}.hd{position:relative;border-bottom:.5mm solid #111;margin-bottom:2mm;display:flex;align-items:flex-end;gap:5mm;overflow:hidden}.mo{font-size:6mm;white-space:nowrap;line-height:1}.mo b{font-size:15mm;line-height:.9}.ttl{font-weight:700;white-space:nowrap;line-height:1.3;padding-bottom:1mm}
.lg{display:flex;flex-wrap:wrap;gap:0 3mm;margin:0 0 2mm}.li{display:flex;align-items:center;gap:2mm;height:6.4mm;overflow:hidden}.lr{white-space:nowrap;color:#222;overflow:hidden}
.cp{display:block;color:#fff;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;border-radius:1mm;margin:.3mm .5mm 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.li .cp{margin:0;height:5.4mm;line-height:5.4mm;flex:none}.cp.mono{background:#fff;color:#111;border:.3mm solid #111}
.mh{font-size:4.4mm;margin:3mm 0 1mm;white-space:nowrap}.mh b{font-size:6.5mm}
.gd{border-top:.35mm solid #333;border-left:.35mm solid #333}.wk,.wr{display:flex}.wh{text-align:center;font-weight:700;border-right:.35mm solid #333;border-bottom:.35mm solid #333;background:#f1f3f5;display:flex;align-items:center;justify-content:center}
.dc{border-right:.35mm solid #333;border-bottom:.35mm solid #333;overflow:hidden;padding:.4mm .3mm 0}.dc.em{background:#fafafa}.dn{font-weight:700;padding-left:.8mm;white-space:nowrap;overflow:hidden;font-family:"Helvetica Neue",Arial,"Noto Sans JP",sans-serif}.hn{font-weight:400;margin-left:1mm;vertical-align:middle;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif}
.red .dn,.wh.w0{color:#c62828}.blue .dn,.wh.w6{color:#1565c0}.nc{color:#777;text-align:center;white-space:nowrap}
.ft{position:absolute;left:10mm;right:10mm;bottom:6mm;font-size:2.8mm;color:#555;white-space:nowrap;overflow:hidden}
""",
form="""<h2>1. ごみの種類と収集日</h2>
<textarea id="cats" rows="7" placeholder="1行に1つ。種類,収集日,メモ の順&#10;例）燃やすごみ,月・木,朝8時30分までに&#10;例）資源（びん・缶）,第2・第4 金&#10;例）古紙,隔週 水 1/13（隔週は最初の日付も）&#10;例）粗大ごみ,1/20・3/17（日付で）"></textarea>
<p class="note">収集日の書き方：「月・木」（毎週）、「第2・第4 金」（毎月 第何週の何曜日）、「隔週 水 1/13」（2週ごと。最初の収集日も書く）、「1/20・3/17」（日付）。お住まいの自治体の分け方・呼び名のままで書いてください。</p>
<h2>2. 収集しない日・臨時の収集日</h2>
<div class="row"><label class="mf" style="flex:1"><span>収集しない日（「、」か改行で区切る）</span><input id="off" placeholder="例）12/31〜1/3、5/3〜5/5" style="width:100%"></label></div>
<div class="row"><label class="mf" style="flex:1"><span>臨時の収集日（1行に「日付,種類」）</span><textarea id="extra" rows="2" placeholder="例）1/4,燃やすごみ"></textarea></label></div>
<div class="row"><label><input type="checkbox" id="skipHol"> 祝日は収集しない</label></div>
<h2>3. カレンダーの形</h2>
<div class="row"><label class="mf"><span>始まりの年</span><input id="year" style="width:6em" inputmode="numeric"></label>
<label class="mf"><span>始まりの月</span><select id="start"><option value="1">1月（1〜12月）</option><option value="4">4月（4〜翌3月）</option><option value="2">2月</option><option value="3">3月</option><option value="5">5月</option><option value="6">6月</option><option value="7">7月</option><option value="8">8月</option><option value="9">9月</option><option value="10">10月</option><option value="11">11月</option><option value="12">12月</option></select></label>
<label class="mf"><span>1枚に</span><select id="layout"><option value="1">1か月（大きな字）</option><option value="2">2か月</option></select></label>
<label class="mf"><span>週の始まり</span><select id="weekStart"><option value="0">日曜</option><option value="1">月曜</option></select></label></div>
<div class="row"><label class="mf"><span>見出し</span><input id="title" value="ごみ出しカレンダー" style="width:12em"></label><label class="mf"><span>地区の名前（任意）</span><input id="area" placeholder="例）3丁目・A地区" style="width:12em"></label><label><input type="checkbox" id="mono"> 白黒で印刷する（色を使わない）</label></div>
<p class="note">設定だけ、このブラウザに保存されます。</p>""",
run_label="カレンダーを作る",
result="""<div class="row noprint"><button id="print1Btn" class="sub">1枚目だけ試し印刷</button><button id="printBtn">全部を印刷する</button><span class="note" id="count"></span></div>""",
print_note="印刷の設定は「用紙 A4・縦」「倍率 100%（実際のサイズ）」「余白 なし」、色分けを印刷するときは「背景のグラフィック」をオンに。まず1枚目だけを普通紙に印刷して、大きさを確かめてください。",
intro="「燃やすごみ 月・木」「資源 第2・第4 金」「古紙 隔週 水」のような<b>収集日の決まり</b>を入れると、祝日入りの<b>1年分のごみ出しカレンダー</b>を、ごみの種類ごとに色分けして A4 に印刷するツールです。1か月1枚の大きな字と、2か月1枚から選べます。年末年始の収集しない日・臨時の収集日も入れられます。",
shot_alt="ごみ出しカレンダーの例。1か月1枚で、日付のマスにごみの種類が色分けで入り、祝日と年末年始の収集なしが分かる",
shots=[("screenshot-2month.png", "2か月1枚の例")],
when=["自治体の表が小さくて見にくく、冷蔵庫に大きな字で貼りたい","「第2・第4」「隔週」がいつなのか、毎回数えるのが大変","離れて暮らす親の分も、大きな字で作って送りたい","引っ越し先の収集日を、家族に分かる形にしたい"],
can=["<b>決まりから1年分</b>：毎週・第何週の何曜日・隔週・日付の指定から、12か月分の収集日を出します","<b>祝日入り</b>：祝日・振替休日を表示（計算による。祝日は収集する・しないを選べます）","<b>収集しない日・臨時の収集日</b>：年末年始などの休み（「12/31〜1/3」）と、臨時の収集日を入れられます","<b>色分け</b>：ごみの種類ごとに色を分けます。白黒の印刷にも切り替えられます","<b>大きな字</b>：1か月1枚、または2か月1枚。日曜・月曜の始まりを選べます","種類ごとのメモ（「朝8時30分までに」など）を、表の上の説明に出します"],
cannot=["お住まいの自治体の収集日を自動では調べません。自治体の表・お知らせを見て、決まりを入れてください","ごみの分け方（何が何ごみか）の一覧は作りません","祝日は法律の決まりからの計算です（春分・秋分の日は計算式による）。法律の改正などで変わった場合は反映していないことがあります","「第5週は休み」のような細かい例外は、収集しない日として日付で入れてください"],
faq=[("自治体の表と同じになりますか？","入れた決まりのとおりに作ります。自治体が年末年始・祝日の扱いを別に決めていることがあるので、印刷の前に自治体の表と見比べてください。"),("スマホで作れますか？","作れます。印刷はパソコンをおすすめします（スマホのブラウザは大きさが変わることがあります）。"),("毎年作り直せますか？","はい。買い切りなので、来年も年を変えて作り直せます。決まりの一覧は、メモ帳などに残しておくと次が楽です。")],
related='お店の休みの表は <a href="../eigyo-calendar/">営業カレンダーの作成</a>、町内会・PTA の行事は <a href="../nenkan-gyouji/">年間行事予定表</a>、当番の順番は <a href="../touban/">当番表の自動作成</a> があります。'))
