#!/usr/bin/env python3
"""店のトップの一覧に、分類（data-c）・検索の欄・購入済みの方の入口を付ける（2026-12-18）。何度実行しても同じ結果になる。
新しい商品を一覧に足したら CAT に slug を入れて実行する（入れ忘れると止まる）。JavaScript が動かない環境では、今までどおり全部が並ぶ"""
import re, pathlib
P = pathlib.Path(__file__).resolve().parents[1] / "_shop/index.html"
CAT = {
 "はがき・宛名": "atena-hagaki hagaki-bunmen oufuku-hagaki nenga-henshin fuutou-atena atena-label soufujou",
 "行事・式典": "oudanmaku uketsuke-meibo sekiji-hyou shiki-shidai shoujou nafuda zaseki-hyou shiken-fuda renban-ticket happyokai-program warikan-keisha koden-chou taisen-hyou han-wake nenkan-gyouji mendan-wariate",
 "学校・教室・塾": "oudanmaku onamae-seal shiken-fuda lesson-jikanwari koushu-nittei lesson-kaisu gessha-seikyu happyokai-program furikae-nokori kiroku-best kaihi-nounyu shusseki-ritsu zaiseki-suii shoujou mendan-wariate dankai-hyouka",
 "町内会・団体": "uketsuke-meibo oufuku-hagaki haifu-busuu kaikei-houkoku nenkan-gyouji kaihi-nounyu renban-ticket touban shiki-shidai",
 "仕事・勤務": "kibou-kyuu shift-tenken jikantai-ninzu jikan-goukei eigyoubi eigyo-calendar soufujou fukusu-sentaku yoyaku-kasanari touban hikkoshi-label dankai-hyouka",
 "お店・受注・在庫": "oshinagaki price-card juchu-jikan irisu-kansan kakaku-kaitei pikkingu nyuka-kenpin buhin-keisan kigen-ichiran hacchu-sho code-kensa tanaoroshi",
 "暮らし": "hikkoshi-label onamae-seal meisai-shukei warikan-keisha nenga-henshin koden-chou atena-hagaki",
 "名簿・CSV の整理": "meibo-choufuku jusho-bunkatsu shimei-bunkatsu renrakusaki mail-tenken csv-seikei csv-sabun csv-ketsugo csv-bunkatsu csv-tenken mojicode-henkan bangou-fukugen tate-yoko json-csv retsu-soroe renban-check",
}
# 検索で見つかるようにする別の言い方（商品の機能と合うものだけ）
WORD = {"shoujou": "卒業 表彰 免状 認定証", "sekiji-hyou": "結婚 宴会 卒業 円卓 座席", "nafuda": "結婚 席札 ネームプレート 宴会", "onamae-seal": "名前シール 入学 新学期 記名", "kaikei-houkoku": "決算 総会", "fuutou-atena": "招待状 長3 角2", "atena-hagaki": "年賀状 喪中 寒中見舞い", "hikkoshi-label": "引越 荷物 移転 段ボール", "shiki-shidai": "プログラム 看板 入社式", "warikan-keisha": "幹事 飲み会 宴会", "meisai-shukei": "家計簿 確定申告", "soufujou": "添え状 送り状", "renban-ticket": "チケット くじ 整理券", "price-card": "値札 ポップ", "touban": "当番表 掃除", "oudanmaku": "看板 ポスター 応援 歓迎 卒業 大きな文字 拡大", "oshinagaki": "メニュー 品書き 居酒屋 飲食店 文化祭 屋台 値段表", "uketsuke-meibo": "受付 五十音 総会 新年会 同窓会 芳名 名簿", "koden-chou": "葬儀 香典返し"}
of = {}
for i, (c, ss) in enumerate(CAT.items()):
    for s in ss.split(): of.setdefault(s, []).append(str(i))
t = P.read_text(encoding="utf-8")
seen = []
def item(m):
    s = m[2]; seen.append(s); assert s in of, f"分類が無い商品：{s}"
    return f'<div class="item" data-c="{" ".join(of[s])}"{f' data-w="{WORD[s]}"' if s in WORD else ""}><a href="{s}/">'
t = re.sub(r'<div class="item"( data-c="[^"]*")?(?: data-w="[^"]*")?><a href="([a-z0-9-]+)/">', item, t)
assert len(seen) == len(set(seen)), "一覧に同じ商品が2回ある"
miss = set(of) - set(seen); assert not miss, f"一覧に無い商品：{miss}"
box = f"""<!--FIND-->
<p class="own"><b>購入済みの方</b>：<a href="restore.html">購入時のメールアドレスで製品版を開く</a></p>
<div id="find" hidden><label for="q"><b>道具をさがす</b>（全 {len(seen)} 点）</label><input id="q" type="search" placeholder="例：はがき、名簿、卒業、シフト" autocomplete="off">
<div id="cs"><button type="button" data-k="" class="on">すべて</button>{"".join(f'<button type="button" data-k="{i}">{c}</button>' for i, c in enumerate(CAT))}</div><p class="note" id="hit" aria-live="polite"></p></div>
<!--/FIND-->
"""
t = re.sub(r"<!--FIND-->.*?<!--/FIND-->\n", "", t, flags=re.S)
assert "<!--SEASON-->" in t
t = t.replace("<!--SEASON-->", box + "<!--SEASON-->", 1)
css = "/*FIND*/.own{font-size:14px;margin:8px 0}.own a{color:#0f766e;font-weight:700}#q{display:block;width:100%;box-sizing:border-box;font-size:16px;padding:10px 12px;border:1px solid #9ca3af;border-radius:8px;margin:6px 0 10px;font-family:inherit}#cs{display:flex;flex-wrap:wrap;gap:6px}#cs button{font:inherit;font-size:14px;padding:6px 12px;border:1px solid #0f766e;border-radius:999px;background:#fff;color:#0f766e;cursor:pointer}#cs button.on{background:#0f766e;color:#fff}#hit{margin:8px 0 0}/*-FIND*/\n"
t = re.sub(r"/\*FIND\*/.*?/\*-FIND\*/\n", "", t, flags=re.S).replace("</style>", css + "</style>", 1)
js = """<script id="findjs">(function(){var f=document.getElementById("find"),q=document.getElementById("q"),h=document.getElementById("hit"),k="",bs=document.querySelectorAll("#cs button"),se=document.getElementById("season"),it=[].slice.call(document.querySelectorAll(".item[data-c]"));
function n(s){s=s.normalize?s.normalize("NFKC"):s;return s.toLowerCase().replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-96)})}
var tx=it.map(function(e){return n(e.textContent+" "+(e.getAttribute("data-w")||""))});
function go(){var w=n(q.value).split(/\\s+/).filter(Boolean),c=0;it.forEach(function(e,i){var ok=(!k||(" "+e.getAttribute("data-c")+" ").indexOf(" "+k+" ")>=0)&&w.every(function(x){return tx[i].indexOf(x)>=0});e.style.display=ok?"":"none";if(ok)c++});var a=w.length||k;if(se)se.style.display=a?"none":"";h.textContent=a?(c?c+" 点":"見つかりませんでした。別の言葉か、「すべて」でお探しください。"):""}
q.addEventListener("input",go);[].forEach.call(bs,function(b){b.addEventListener("click",function(){k=b.getAttribute("data-k");[].forEach.call(bs,function(x){x.className=x===b?"on":""});go()})});f.hidden=false;if(q.value)go()})();</script>
"""
t = re.sub(r'<script id="findjs">.*?</script>\n', "", t, flags=re.S).replace("</body>", js + "</body>", 1)
t = re.sub(r'<!--SEASON-->\n<div class="item"(?: id="season")?', '<!--SEASON-->\n<div class="item" id="season"', t)
P.write_text(t, encoding="utf-8"); print(f"トップ：{len(seen)} 点・{len(CAT)} 分類")
