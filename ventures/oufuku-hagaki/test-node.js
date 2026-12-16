const O=require("../_shop/oufuku-hagaki/core.js"),A=require("../_shop/oufuku-hagaki/atena.js"),fs=require("fs");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("宛名の計算は はがき宛名と同じ中身",fs.readFileSync(__dirname+"/../_shop/oufuku-hagaki/atena.js","utf8")===fs.readFileSync(__dirname+"/../_shop/atena-hagaki/atena.js","utf8"),true);
const hit=(a,b)=>a.x<b.x+b.w-.01&&b.x<a.x+a.w-.01&&a.y<b.y+b.h-.01&&b.y<a.y+a.h-.01;
let out=0,ov=0,no=0,n=0,cut=0,nos=[];
const K=O.ITEMS.map(i=>i[0]);
for(let m=0;m<64;m++)for(const ans in O.ANS)for(const ev of ["","新年会","令和九年度見本町内会定期総会ならびに懇親会"])for(const nm of ["","例田 さくら","ウィリアムズ ジョンソンけんたろう"]){
 const items={};K.forEach((k,i)=>{if(m>>i&1)items[k]=1;});n++;
 const R=O.reply({event:ev,ans,items,msg:"近況・ひとこと",num:"kanji"},nm);
 if(!R.ok){no++;nos.push(Object.keys(items).join("+"));continue;}
 R.items.forEach((a,i)=>{if(a.x<107.9||a.x+a.w>192.1||a.y<8.9||a.y+a.h>139.1)out++;R.items.slice(i+1).forEach(b=>{if(hit(a,b))ov++;});R.lines.forEach(l=>{if(l.x>a.x+.2&&l.x<a.x+a.w-.2&&l.y<a.y+a.h&&a.y<l.y+l.h)cut++;});});
 R.lines.concat(R.boxes).forEach(b=>{if(b.x<107.9||b.x+(b.w||0)>192.1)out++;});
}
eq(`返信の記入欄（${n}通り）で、はみ出し・文字の重なり・線との重なりなし`,[out,ov,cut],[0,0,0]);
console.log("  入りきらない組み合わせ（画面で知らせる）:",no,[...new Set(nos)].join(" / "));
O.TEMPLATES.forEach(t=>{const items={};t.items.forEach(k=>items[k]=1);eq("文例「"+t.name+"」は初めの設定で入る",[O.reply({event:t.event,ans:"gozen",items,msg:t.msg},"例田 さくら").ok,O.guide({title:t.title,body:t.body,date:"令和9年4月",from:"見本の会\n幹事　見本 太郎",size:"M"}).ok],[true,true]);});
let go=0;O.TEMPLATES.forEach(t=>["S","M","L"].forEach(size=>["kanji","zen"].forEach(num=>{const G=O.guide({title:t.title,body:t.body,date:"令和9年4月",from:"見本の会\n幹事　見本 太郎",size,num});G.items.forEach((a,i)=>{if(a.x<106.9||a.x+a.w>192.1||a.y+a.h>139.1)go++;G.items.slice(i+1).forEach(b=>{if(hit(a,b))go++;});});})));
eq("案内文のはみ出し・重なりなし",go,0);
const B=O.replyAddr({zip:"１００−０００１",addr1:"東京都千代田区千代田1-2-3",addr2:"",name:"見本 太郎"});
eq("返信の宛名：敬称は「行」・郵便番号7桁",[B.rec.names[0].keisho,B.rec.zip,B.layout.items.filter(i=>i.t==="zip").map(i=>i.s).join("")],["行","1000001","1000001"]);
const B2=O.replyAddr({zip:"1000001",addr1:"東京都千代田区千代田1-2-3",addr2:"",name:"見本町内会事務局"});
eq("会の名前だけでも「行」",B2.layout.items.filter(i=>i.cls==="name").map(i=>i.s),["見本町内会事務局","行"]);
eq("宛名の面は左半分に収まる",Math.max(...B.layout.items.map(i=>i.x+i.w))<=100,true);
eq("長すぎる案内文は ok=false",O.guide({title:"",body:"あ".repeat(2500)}).ok,false);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
