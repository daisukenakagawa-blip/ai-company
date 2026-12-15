const P=require("../_shop/price-card/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("税込の計算",[P.tax(580,8,"floor"),P.tax(185,8,"floor"),P.tax(185,8,"round"),P.tax(181,8,"ceil"),P.tax(100,10,"ceil"),P.tax(1200,10,"floor"),P.tax(98.5,8,"floor"),P.tax(50,8,"ceil")],[626,199,200,196,110,1320,106,54]);
let bad=0;for(let e=1;e<=20000;e++)for(const t of [8,10]){const n=e*(100+t);if(P.tax(e,t,"floor")!==Math.floor(n/100)||P.tax(e,t,"ceil")!==Math.ceil(n/100)||P.tax(e,t,"round")!==Math.floor((n+50)/100))bad++;}
eq("1〜20,000円×8%・10%×3つの端数処理（整数の計算と一致）",bad,0);
const o={rate:10,base:"ex",round:"floor"};
let r=P.parse("商品名\t税抜価格\t税率\t通常価格\t枚数\nジャム\t580\t8%\t\t2\n\"バッグ, 大\"\t1,500円\t\t1980\t\nなし\t—\t8%\n\t300",o);
eq("一覧（タブ・円・枚数・読めない価格・商品名なし）",[r.items.map(i=>[i.name,i.inc,i.old]),r.msgs.length],[[["ジャム",626,null],["ジャム",626,null],["バッグ, 大",1650,1980]],2]);
eq("見出しが価格だけ・税込で読む",P.parse("品名,価格\nA,108",{rate:8,base:"inc",round:"floor"}).items[0].inc,108);
r=P.parse("商品名,税抜価格,税込価格,税率\nA,100,108,8\nB,100,110,0.08",o);eq("税込が計算と違う行を知らせる",[r.items.map(i=>i.inc),r.msgs.length],[[108,110],1]);
eq("見出しなし",P.parse("りんご,100,1個",{rate:8,base:"ex",round:"floor"}).items[0],{name:"りんご",inc:108,ex:100,rate:8,unit:"1個",note:"",old:null,tag:""});
eq("通常価格が売価以下なら出さない",P.parse("商品名,税込価格,通常価格\nA,500,500",o).items[0].old,null);
eq("税率の読み方",["8%","８","軽減","10","0.1","","5%"].map(x=>P.rateOf(x,10)),[8,8,8,10,10,10,null]);
eq("3けた区切り",[P.yen(1234567),P.yen(98)],["1,234,567","98"]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
