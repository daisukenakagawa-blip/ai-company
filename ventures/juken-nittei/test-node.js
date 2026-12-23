const J=require("../_shop/juken-nittei/core.js"),C=require("../_factory/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
const f=s=>J.dates(s,2027).map(t=>t.y+"/"+t.m+"/"+t.d);
eq("日付の読み取り",[f("1/15"),f("2027/1/15"),f("1月15日(金)"),f("令和9年2月1日"),f("12/20"),f("2/1・2/2"),f("2/1・2"),f("2/1〜3"),f("２／１０"),f("2/30"),f("未定")],
 [["2027/1/15"],["2027/1/15"],["2027/1/15"],["2027/2/1"],["2026/12/20"],["2027/2/1","2027/2/2"],["2027/2/1","2027/2/2"],["2027/2/1","2027/2/2","2027/2/3"],["2027/2/10"],[],[]]);
const T=`学校名,志望順位,出願締切,試験日,合格発表,入学手続締切,入学金
A中学校,1,1/20,2/1,2/3,2/6,250000
B中学校,2,1/20,2/1,2/2,2/3,200000
C中学校,3,1/10,1/15,1/17,1/22,100000
D中学校,,1/25,2/4・5,2/6,2/8,`;
const P=J.parse(C.parseTable(T),2027);
eq("列の読み取り",J.columns(C.parseTable(T)[0]),{name:0,rank:1,apply:2,exam:3,result:4,pay:5,fee:6});
eq("4校を読む・知らせなし",[P.schools.length,P.warn],[4,[]]);
const ch=J.checks(P.schools,{y:2027,m:1,d:5});
eq("同じ日の試験（2/1 A・B）",ch.filter(c=>c.k==="clash").map(c=>c.msg.slice(0,20)),["2/1（月）：A中学校・B中学校 の試験"]);
eq("入学手続の締切が上位校の発表より前（B 2/3 と A 2/3 は同じ日で前ではない）",ch.filter(c=>c.k==="pay").map(c=>c.msg.split("（")[0]),["C中学校"]);
eq("Cの比べる相手は第一志望のA",/A中学校（第1志望）/.test(ch.find(c=>c.k==="pay").msg),true);
eq("入学金の合計",ch.find(c=>c.k==="fee").msg,"発表の前に払う可能性のある入学金の合計：100,000円（C中学校）");
eq("出願締切まで7日以内（C 1/10 は5日）",ch.filter(c=>c.k==="soon").map(c=>c.msg),["C中学校：出願の締切 1/10（日） まであと 5 日です。"]);
const B2=J.parse(C.parseTable(T.replace("B中学校,2,1/20,2/1,2/2,2/3","B中学校,2,1/20,2/1,2/2,2/2")),2027);
eq("前日なら知らせる",J.checks(B2.schools).filter(c=>c.k==="pay").map(c=>c.msg.split("（")[0]),["B中学校","C中学校"]);
const ev=J.events(P.schools);
eq("日付順で、同じ校は出願→試験→発表",ev.slice(0,3).map(e=>[e.school,e.k]),[["C中学校","apply"],["C中学校","exam"],["C中学校","result"]]);
eq("2日間の試験",ev.filter(e=>e.school==="D中学校"&&e.k==="exam").map(e=>e.label),["試験（1日目）","試験（2日目）"]);
eq("カレンダーは予定のある月（1月・2月）",J.months(ev).map(m=>m.m+":"+m.cells.length%7),["1:0","2:0"]);
eq("日付の前後のおかしさ",J.checks(J.parse(C.parseTable("学校,試験日,合格発表\nE,2/10,2/5"),2027).schools).map(c=>c.k),["order"]);
eq("読めない日付の知らせ",J.parse(C.parseTable("学校,試験日\nF,そのうち\nG,-"),2027).warn.length,1);
eq("CSV",J.csv(ev).split("\r\n")[1],"2027/1/10,日,C中学校,出願締切,");
eq("見出しの別名",J.columns(["志望校","第何志望","出願期間の締切","入試日","結果発表","入学金納入期限","入学金（円）","集合時間"]),{name:0,rank:1,apply:2,exam:3,result:4,pay:5,fee:6,memo:7});
console.log(pass+" PASS / "+fail+" FAIL");process.exit(fail?1:0);
