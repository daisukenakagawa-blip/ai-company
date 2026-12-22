const B=require("../_shop/hagaki-bunmen/core.js"),T=require("../_shop/hagaki-bunmen/tate.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("漢数字",["令和9年1月","2027年3月14日 18:30","会費5,000円","12,500円","20日10時","第45回","1-2-3","03-1234-5678"].map(s=>T.vtext(s)),["令和九年一月","二〇二七年三月十四日　十八時三十分","会費五千円","一万二千五百円","二十日十時","第四十五回","一ー二ー三","〇三ー一二三四ー五六七八"]);
eq("数字そのまま",T.vtext("令和9年1月","zen"),"令和９年１月");
eq("大きい数",[T.kanjiNum(0),T.kanjiNum(10),T.kanjiNum(110),T.kanjiNum(1000),T.kanjiNum(10000),T.kanjiNum(20305)],["〇","十","百十","千","一万","二万三百五"]);
const w=T.wrap("本日は、お忙しいところ（誠に）ありがとうございました。",8);
eq("禁則：行頭に句読点・小書き、行末に始めかっこが来ない",w.some((l,i)=>i&&/^[、。）ーっゃゅょ]/.test(l)||/[（「]$/.test(l)),false);
eq("折り返しで文字が減らない",w.join(""),"本日は、お忙しいところ（誠に）ありがとうございました。");
const k=B.TEMPLATES.find(t=>t.id==="kanchu"),mo=B.TEMPLATES.find(t=>t.id==="mochu"),sh=B.TEMPLATES.find(t=>t.id==="shochu"),hi=B.TEMPLATES.find(t=>t.id==="hikkoshi");
eq("日付：12月に作る寒中見舞いは翌年1月",[B.dateText(k,new Date(2026,11,17)),B.dateText(k,new Date(2027,0,8)),B.dateText(mo,new Date(2026,11,1)),B.dateText(sh,new Date(2027,6,1)),B.dateText(hi,new Date(2027,3,3))],["令和9年1月","令和9年1月","令和8年12月","令和9年7月","令和9年4月"]);
eq("一言の一覧（見出しあり・姓名別・見出しなし・タブ）",[B.parsePeople("郵便番号,氏名,一言\n1000001,例田 さくら,\"元気、ですか\""),B.parsePeople("姓\t名\tメッセージ\n例田\tさくら\tまた今度"),B.parsePeople("例田 さくら,また今度\n試田 健一"),B.parsePeople("")],[[{name:"例田 さくら",msg:"元気、ですか"}],[{name:"例田 さくら",msg:"また今度"}],[{name:"例田 さくら",msg:"また今度"},{name:"試田 健一",msg:""}],[]]);
let out=0,ov=0,ng=0,n=0,small=[];
for(const t of B.TEMPLATES)for(const pic of B.PICS)for(const size of ["S","M","L"])for(const num of ["kanji","zen"])for(const photo of ["","x"]){
 if(photo&&pic!==B.PICS[0])continue; n++;
 const d={title:t.title,body:t.body,date:"令和9年1月",pic,size,num,photo,zip:"100-0001",addr1:"東京都千代田区千代田1-2-3",addr2:"サンプルマンション1203",tel:"03-1234-5678",name:"見本 太郎",names:"花子、一郎"};
 const L=B.card(d,{name:"例田 さくら",msg:"春になったら、またお食事をご一緒しましょう。"});
 if(!L.ok){ng++;continue;} if(L.fs<2.8)small.push(t.id+pic+(photo?"写真":""));
 L.items.forEach((a,i)=>{if(a.x<7.99||a.x+a.w>92.01||a.y<(photo?65.9:10.9)||a.y+a.h>138.02)out++;L.items.slice(i+1).forEach(b=>{if(a.x<b.x+b.w-.01&&b.x<a.x+a.w-.01&&a.y<b.y+b.h-.01&&b.y<a.y+a.h-.01)ov++;});});
}
eq(`全部の文例×絵柄×大きさ（${n}通り）で、はみ出し・重なりなし`,[out,ov],[0,0]);
console.log("  入りきらない組み合わせ（画面で知らせる）",ng,"／文字が小さい",[...new Set(small)].length);
const jn=B.TEMPLATES.find(t=>t.id==="jimai-nenga");
eq("年賀状じまい：12月に作ると翌年の元旦",[B.dateText(jn,new Date(2026,11,23)),B.dateText(jn,new Date(2027,0,2))],["令和9年　元旦","令和9年　元旦"]);
const d={title:k.title,body:k.body,date:"",size:"M",num:"kanji",name:"見本 太郎"};
const c=B.cards(d,[{name:"a",msg:"短い。"},{name:"b",msg:"とても長い一言。".repeat(12)}]);
eq("全員の文字の大きさがそろう",Math.abs(c[0].fs-c[1].fs)<.051,true);
eq("{名前}の差し込み",B.card({...d,body:"{名前}様、お元気ですか"},{name:"例田 さくら",msg:""}).items.some(x=>x.s.startsWith("例田　さくら様、")),true);
eq("長すぎる文章は ok=false",B.card({...d,body:"あ".repeat(1500)},null).ok,false);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
