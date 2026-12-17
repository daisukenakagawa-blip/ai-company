const S=require("../_shop/shiki-shidai/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
let r=S.parse("一、開式の辞,教頭,2\n2．議事，議長\n　第1号議案　事業報告\n・決算\n\n十　閉式の辞,,3分\n一同起立");
eq("項目・番号を取る・内訳・全角カンマ",r.items.map(x=>[x.no,x.s,x.who,x.min,x.sub]),[[1,"開式の辞","教頭",2,false],[2,"議事","議長",null,false],[0,"第1号議案 事業報告","",null,true],[0,"決算","",null,true],[3,"閉式の辞","",3,false],[4,"一同起立","",null,false]]);
eq("読めない時間",S.parse("祝辞,来賓,少し").bad,["祝辞"]);
eq("番号",[S.label(11,"kanji",true),S.label(3,"arab",true),S.label(12,"arab",true),S.label(5,"hito",true),S.label(5,"maru"),S.label(5,"none"),S.label(0,"kanji")],["十一","３","12","一","○","",""]);
eq("進行表の時刻",S.times(S.parse("a,,5\nb,,60\nc").items,"９：５８"),{list:["9:58","10:03","11:03"],end:"11:03",miss:1});
eq("時刻が無い・読めない",[S.times(S.parse("a").items,"10:00"),S.times(S.parse("a,,5").items,"朝"),S.times(S.parse("a,,5").items,"25:00")],[null,null,null]);
eq("掲示の大きさ",S.poster("3x2"),{cols:3,rows:2,w:570,h:554});
// 総当たり：紙の外に出ない・重ならない
const T=["開式の辞,教頭","卒業証書授与,校長","国歌・校歌斉唱","在校生代表による送別のことば,在校生代表　例田 さくら","議事,議長","　第1号議案　事業報告","　第2号議案　決算報告ならびに監査報告の承認について,会計"];
let bad=[];
for(const n of [1,3,7,12,20,30]) for(const v of [true,false]) for(const num of ["kanji","arab","none"]) for(const id of S.POSTER.map(p=>p[0]).concat(["a4","a5"])){
 const P=id==="a4"?{w:210,h:296.4}:id==="a5"?{w:210,h:148.2}:S.poster(id),items=S.parse(Array.from({length:n},(_,i)=>T[i%T.length]).join("\n")).items;
 const L=S.layout({title:"見本小学校\n第52回卒業証書授与式　式次第",sub:"令和9年3月18日　午前10時",org:"見本小学校",items,num},P.w,P.h,v),A=v?P.h:P.w,D=v?P.w:P.h;
 for(const o of L.items) if(o.a<-.01||o.a+o.len>A+.01||o.c<-.01||o.c+o.h>D+.01||o.fs>o.h+.01){bad.push([n,v,num,id,o.s]);break;}
 // 同じ行の中で、項目と担当が重ならない
 const by={};L.items.forEach(o=>(by[o.c.toFixed(3)]=by[o.c.toFixed(3)]||[]).push(o));
 for(const k in by){const a=by[k].sort((x,y)=>x.a-y.a);for(let i=1;i<a.length;i++)if(a[i].a<a[i-1].a+a[i-1].len-.01){bad.push(["重なり",n,v,num,id,a[i-1].s,a[i].s]);break;}}
}
eq("468通りではみ出し・重なりなし",bad.slice(0,5),[]);
let mb=[];for(const s of ["乾杯","開式の辞","卒業証書授与","在校生代表による送別のことば","第1号議案　事業報告ならびに決算報告の件"])for(const who of ["","校長","在校生代表 例田 さくら"])for(const v of [true,false]){const L=S.mekuri({s,who},210,296.4,v);for(const o of L.items){const l=(v?Array.from(o.s).length:require("../_shop/shiki-shidai/common.js").em(o.s))*o.fs;if(o.a<0||o.a+l>(v?296.4:210)+.01||o.c<0||o.c+o.h>(v?210:296.4)+.01)mb.push([s,who,v,o.s,o.a,l]);}}
eq("めくりが紙に入る",mb,[]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
