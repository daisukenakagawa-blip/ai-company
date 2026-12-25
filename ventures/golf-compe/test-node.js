const G=require("../_shop/golf-compe/core.js"),C=require("../_factory/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
const pars=G.parsePars(G.DEFAULT_PARS).pars;
eq("パー72",pars.reduce((a,b)=>a+b,0),72);
eq("パーの数の知らせ",G.parsePars("4 4 3").warn.length,1);
eq("隠しホールの番号",G.parseHidden("1,3, 5、18 19 3"),[0,2,4,17]);
const h=G.drawHidden(pars,"shin","2027");
eq("新ペリアのくじ：12ホール・パー48・前後半6ずつ",[h.length,G.hiddenPar(pars,h),h.filter(i=>i<9).length],[12,48,6]);
eq("同じ番号なら同じ",G.drawHidden(pars,"shin","2027"),h);
eq("番号で変わる",JSON.stringify(G.drawHidden(pars,"shin","1"))!==JSON.stringify(h),true);
const hp=G.drawHidden(pars,"peria","x");eq("ペリア：6ホール・パー24",[hp.length,G.hiddenPar(pars,hp)],[6,24]);
// 各半分でパー3を1・パー5を1
eq("前半のパー3・パー5は1つずつ",[h.filter(i=>i<9&&pars[i]===3).length,h.filter(i=>i<9&&pars[i]===5).length],[1,1]);
// パー3が無いコースでも6ずつ選ぶ
const odd=Array(18).fill(4);eq("パー4だけのコース",G.drawHidden(odd,"shin","a").length,12);
// 偏り：各ホールが選ばれる回数（パー4の前半の5ホールから4つ → 80%）
const c={};for(let i=0;i<1000;i++)G.drawHidden(pars,"shin","s"+i).forEach(x=>c[x]=(c[x]||0)+1);
eq("パー4のホールが選ばれる割合 約8割（720〜880）",[0,1,4,5,7].every(i=>c[i]>720&&c[i]<880),true);
const hid=[0,1,3,5,6,7,9,10,11,12,13,16];
const row=(n,age,s)=>[n,age].concat(s.split(" ")).join(",");
const T="名前,年齢,"+Array.from({length:18},(_,i)=>i+1).join(",")+"\n"+[row("A",50,"4 4 3 5 4 4 3 4 5 4 4 3 5 4 4 3 4 5"),row("B",60,"5 5 4 6 5 5 4 5 6 5 5 4 6 5 5 4 5 6"),row("C",40,"6 6 4 7 6 6 5 6 7 6 6 4 7 6 6 5 6 7"),row("D",70,"5 5 4 6 5 5 4 5 6 5 5 4 6 5 5 4 5 6"),row("E",30,"9 9 6 10 9 9 6 9 10 9 9 6 10 9 9 6 9 10")].join("\n");
const P=G.parse(C.parseTable(T));
eq("5人",P.list.length,5);
const O={method:"shin",pars,hid,cap:false,floor0:true,max:null,tie:"hdcp",tobi:[]};
const R=G.calc(P.list,O);
const B=R.list.find(x=>x.name==="B");
// B：隠し12ホールの合計 = 各ホール パー+1 → 48+12=60 → (60*1.5-72)*0.8=14.4
eq("新ペリアのハンディ",[B.hidSum,B.hdcp,B.gross,B.net],[60,14.4,90,75.6]);
const A=R.list.find(x=>x.name==="A");eq("パーどおりの人はハンディ 0（マイナスにしない）",[A.hidSum,A.hdcp],[48,0]);
eq("マイナスのまま",G.calc(P.list,Object.assign({},O,{floor0:false})).list.find(x=>x.name==="A").hdcp,-0);
eq("上限",G.calc(P.list,Object.assign({},O,{max:20})).list.find(x=>x.name==="E").hdcp,20);
// ダブルパーカット：E は各ホール パーの倍以上？（10>パー5×2=10 は同じ）→ 9>8 のパー4 は 8 に
const Ec=G.calc(P.list,Object.assign({},O,{cap:true})).list.find(x=>x.name==="E"),En=R.list.find(x=>x.name==="E");
eq("ダブルパーまで（ハンディの計算だけ、グロスはそのまま）",[En.hidSum,Ec.hidSum,Ec.gross===En.gross],[104,96,true]);
const pe=G.calc(P.list,Object.assign({},O,{method:"peria",hid:[0,1,3,6,9,12]})).list.find(x=>x.name==="B");
eq("ペリア：（6ホールの合計×3−72）×0.8",[pe.hidSum,pe.hdcp],[31,16.8]);
// 同じネット：B と D はスコアが同じ → ハンディも同じ → 年齢の高い D が上
eq("同じネットは年齢の高い人が上（ハンディが同じとき）",R.ok.filter(x=>x.name==="B"||x.name==="D").map(x=>x.name),["D","B"]);
eq("同順位にする",(()=>{const r=G.calc(P.list,Object.assign({},O,{tie:"same"}));return r.ok.filter(x=>x.name==="B"||x.name==="D").map(x=>x.rank);})(),[2,2].map((_,i)=>G.calc(P.list,Object.assign({},O,{tie:"same"})).ok.find(x=>x.name==="D").rank));
eq("ブービー・ブービーメーカー・ベスグロ",[R.ok[3].awards.includes("ブービー"),R.ok[4].awards.includes("ブービーメーカー"),R.ok.find(x=>x.name==="A").awards.includes("ベスグロ")],[true,true,true]);
eq("優勝は1人",R.ok.filter(x=>x.awards.includes("優勝")).length,1);
// 空欄
const P2=G.parse(C.parseTable(T.replace("A,50,4","A,50,")));
eq("空欄は知らせて順位から外す",[P2.warn.length,G.calc(P2.list,O).ng.length],[1,1]);
eq("見出しなし（名前＋18列）",G.parse(C.parseTable("山田,4,4,3,5,4,4,3,4,5,4,4,3,5,4,4,3,4,5")).list[0].sc.length,18);
eq("見出しの不足を知らせる",G.parse(C.parseTable("名前,1,2\nA,4,4")).warn.length,1);
eq("CSV",G.csv(R).split("\r\n")[1].split(",").slice(0,9).join(","),R.ok[0].rank+","+R.ok[0].name+","+R.ok[0].out+","+R.ok[0].inn+","+R.ok[0].gross+","+R.ok[0].hidSum+","+R.ok[0].hdcp+","+R.ok[0].net+","+R.ok[0].awards.join("・"));
console.log(pass+" PASS / "+fail+" FAIL");process.exit(fail?1:0);
