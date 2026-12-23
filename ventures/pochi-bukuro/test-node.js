const P=require("../_shop/pochi-bukuro/core.js"),C=require("../_shop/pochi-bukuro/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("金額を漢数字に",["3000","5,000円","10000","五千円",""].map(P.kingaku),["金三千円","金五千円","金一万円","五千円",""]);
eq("一覧の読み取り（見出しを飛ばす）",P.parseList("宛名,差出人,金額,表書き\nはるとくんへ,祖母より,3000\nけんた,山田,,お祝い",C.parseTable),[{to:"はるとくんへ",from:"祖母より",kin:"3000",omote:""},{to:"けんた",from:"山田",kin:"",omote:"お祝い"}]);
// 総当たり：大きさ×表書き×宛名×差出人×金額で、文字が袋の面からはみ出さない・重ならない・札の中に表書き
const TO=["","けんへ","はるとくんへ","さくらちゃんへ","山田 陽翔くんへ","とても長い名前の子どもの宛名さんへ"],FR=["","祖母より","おじいちゃんとおばあちゃんより","株式会社例示商事 営業部一同"],KN=["","3000","10000","123456"];
let n=0,out=0,ov=0,lab=0,small=0;
for(const size of Object.keys(P.SIZES))for(const omote of P.OMOTE.concat(["ご入学おめでとう"]))for(const to of TO)for(const from of FR)for(const kin of KN){
 n++;const L=P.layout({to,from,kin,omote},{size});const B=P.boxes(L);
 B.forEach((a,i)=>{const pan=a.k==="om"||a.k==="to"?L.front:L.back;
  if(a.x<pan.x+1.5-1e-6||a.y<pan.y+1.5-1e-6||a.x+a.w>pan.x+pan.w-1.5+1e-6||a.y+a.h>pan.y+pan.h-1.5+1e-6){out++;if(out<4)console.log("  はみ出し",size,omote,to,from,kin,a.k,a);}
  if(a.k==="om"){const lb=L.label;if(a.x<lb.x||a.y<lb.y||a.x+a.w>lb.x+lb.w||a.y+a.h>lb.y+lb.h)lab++;}
  if(a.k==="to"){const lb=L.label;if(a.x<lb.x+lb.w)lab++;}
  if(a.fs<2.5)small++;
  B.slice(i+1).forEach(b=>{if(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h){ov++;if(ov<4)console.log("  重なり",size,omote,to,from,kin,a.k,b.k);}});
 });
}
eq(`総当たり ${n} 通りで、はみ出し・重なり・札からのはみ出しなし`,[out,ov,lab],[0,0,0]);
console.log("  2.5mm 未満の文字",small);
for(const size of Object.keys(P.SIZES)){const pos=P.perPage(size),L=P.layout({omote:"お年玉"},{size});
 eq(size+"：A4 に2枚、紙の端から4mm 以上・重ならない",[pos.length,pos.every(p=>p.x>=4&&p.y>=4&&p.x+L.W<=P.PAGE_W-4&&p.y+L.H<=P.PAGE_H-4),pos[1].y>=pos[0].y+L.H],[2,true,true]);}
const s=P.layout({to:"はるとくんへ",from:"祖母より",kin:"3000",omote:"おとしだま"},{size:"std"});
eq("標準の表書きは 9mm 以上、宛名は 4mm 以上",[s.cols[0].fs>=9,s.cols[1].fs>=4],[true,true]);
eq("千円札を三つ折り（50×76mm）が入る",[s.size.W>=50+8,s.size.H>=76+8],[true,true]);
eq("二つ折り（75×76mm）が大きめに入る",[P.SIZES.wide.W>=75+8,P.SIZES.wide.H>=76+8],[true,true]);
console.log(pass+" PASS / "+fail+" FAIL");process.exit(fail?1:0);
