const Y=require("../_shop/yakuin-point/core.js"),C=require("../_factory/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
const O={kind:"sho",req:3,perKid:false,def:1,next:true,points:Y.DEFAULT_POINTS};
const R=Y.pointTable(Y.DEFAULT_POINTS).rules;
eq("長い名前から当てる（副委員長は2、委員長は3、広報委員は1）",["副委員長","広報委員長","広報委員","会長","副会長","学級委員","書記"].map(r=>Y.pointOf(r,R,1).pt),[2,3,1,3,3,1,2]);
eq("ポイント表の読めない行",Y.pointTable("委員長=3\n委員 2\nおやじの会=1点").warn.length,1);
eq("学年",[Y.grade("小3","sho"),Y.grade("3年","sho"),Y.grade("６","sho"),Y.grade("7","sho"),Y.grade("年中","en"),Y.grade("中2","chu"),Y.grade("","sho")],[3,3,6,null,2,2,null]);
eq("履歴の読み取り",Y.hist("2024 広報委員; 令和7年度：学級委員長、ベルマーク係").map(h=>[h.y,h.role]),[[2024,"広報委員"],[2025,"学級委員長"],[null,"ベルマーク係"]]);
eq("なし",Y.hist("なし").length,0);
const T=`家庭,学年,子の人数,経験した役職,免除,メモ
青木,小5,1,,,
井上,小2,1,2024 広報委員,,
上田,小5,1,2023 委員長,,
江藤,小6,1,,,
小野,小3,2,2025 学級委員,○,
加藤,小1,1,,,
木村,小2,1,"2024 学級委員; 2025 書記",,
久保,小5,1,2024 図書ボランティア,,`;
const P=Y.parse(C.parseTable(T),O);
eq("列",Y.columns(C.parseTable(T)[0]),{years:[],name:0,grade:1,kids:2,hist:3,exempt:4,memo:5});
eq("8家庭・知らせは未知の役職だけ",[P.list.length,P.unknown],[8,["図書ボランティア"]]);
const L=Y.rank(P.list);
eq("区分",L.map(x=>x.name+":"+x.st),["青木:last","久保:last","井上:todo","加藤:todo","上田:done","木村:done","江藤:grad","小野:exempt"]);
eq("候補の順は未達の家庭だけ",L.filter(x=>x.no).map(x=>x.no+x.name),["1青木","2久保","3井上","4加藤"]);
eq("残りの年数（来年度から）",L.map(x=>x.left),[1,1,4,5,1,4,0,3]);
eq("今年度に決めるときは今年度を含める",Y.rank(Y.parse(C.parseTable(T),Object.assign({},O,{next:false})).list).find(x=>x.name==="江藤").st,"last");
eq("子の人数を掛ける",Y.parse(C.parseTable(T),Object.assign({},O,{perKid:true})).list.find(x=>x.name==="小野").need,6);
eq("同じ残り年数なら足りないポイントの多い順（青木0点→久保1点）",L.slice(0,2).map(x=>x.pts),[0,1]);
const yr=`氏名,学年,2023年度,2024年度,令和7年度
A,小4,,広報委員,
B,小4,委員長,,
C,小4,,,副会長`;
const YP=Y.parse(C.parseTable(yr),O);
eq("年度の列",YP.list.map(x=>x.pts),[1,3,3]);
eq("年度の列の年",YP.list[2].hist[0].y,2025);
const lo=Y.lottery(L,"todo",2,"1225");
eq("くじは同じ番号なら同じ結果",JSON.stringify(Y.lottery(L,"todo",2,"1225").picked.map(x=>x.name)),JSON.stringify(lo.picked.map(x=>x.name)));
eq("くじの対象（未達4家庭）・2家庭",[lo.pool.length,lo.picked.length],[4,2]);
eq("くじの対象：未経験",Y.lottery(L,"never",9,"x").pool.map(x=>x.name),["青木","江藤"].filter(n=>n!=="江藤").concat(["加藤"]));
eq("くじの対象：最後の年",Y.lottery(L,"last",5,"x").pool.map(x=>x.name),["青木","久保"]);
// 番号を変えると偏りなく選ばれる（1000回で各家庭が選ばれる回数）
const cnt={};for(let i=0;i<1000;i++)Y.lottery(L,"todo",1,"s"+i).picked.forEach(x=>cnt[x.name]=(cnt[x.name]||0)+1);
eq("偏りが小さい（各 180〜320 回）",Object.values(cnt).every(v=>v>180&&v<320)&&Object.keys(cnt).length===4,true);
eq("二重の登録の知らせ",Y.parse(C.parseTable("名前,学年\nA,小1\nA,小2"),O).warn.some(w=>/2 行/.test(w)),true);
eq("名前の列が無い",Y.parse(C.parseTable("x,学年\nA,小1"),O).warn.length>=1,true);
eq("CSV",Y.csv(L).split("\r\n")[1],"1,青木,小5,1,0,3,3,,最後の年・未達,");
console.log(pass+" PASS / "+fail+" FAIL");process.exit(fail?1:0);
