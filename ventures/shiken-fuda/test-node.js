const S=require("../_shop/shiken-fuda/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
const N=S.parseSkip("");
eq("番号の読み取り",[S.parseNo("Ａ１００１"),S.parseNo("001"),S.parseNo("A-12"),S.parseNo("abc")],[{pre:"A",n:1001,d:4},{pre:"",n:1,d:3},{pre:"A-",n:12,d:2},null]);
let k=S.parseSkip("1007、1040-1041, A-5〜A-7 x");
eq("欠番",[k.has("",1007),k.has("",1041),k.has("",1042),k.has("A-",6),k.has("",6),k.bad,k.count],[true,true,false,true,false,["x"],6]);
let r=S.parseRooms("教室,始めの番号,終わりの番号,場所\n第1教室,1001,1010,本館\n第2教室,1011,1020",null,S.parseSkip("1001、1005"));
eq("範囲で割り当て＋欠番（始めの番号も詰まる）",r.rooms.map(x=>[x.name,x.from,x.to,x.nos.length,x.note]),[["第1教室","1002","1010",8,"本館"],["第2教室","1011","1020",10,""]]);
r=S.parseRooms("A室,3\nB室,2人,2階\nC室,1","A001",S.parseSkip("A002"));
eq("人数で割り当て（欠番を飛ばして続き）",r.rooms.map(x=>[x.nos,x.note]),[[["A001","A003","A004"],""],[["A005","A006"],"2階"],[["A007"],""]]);
r=S.parseRooms("第1,1001,1010\n第2,1010,1020\n第3,1030,1025\n第4,あ,い",null,N);
eq("重なり・逆・読めない行を知らせる",[r.err.length,r.rooms.length,/1010/.test(r.err[0])],[3,2,true]);
eq("見出しが無い1行目を捨てない",S.parseRooms("第1教室,1,5",null,N).rooms.length,1);
eq("桁数を保つ（098〜102）",S.parseRooms("a,098,102",null,N).rooms[0].nos,["098","099","100","101","102"]);
const g=S.grid("8"),rm=S.parseRooms("第1,1,20\n第2,21,23",null,N).rooms;
const st=S.tags(rm,g,"stack");
eq("切って重ねると番号順",(()=>{const o=[];for(let c=0;c<8;c++)for(let p=0;p<3;p++)if(st[p][c])o.push(+st[p][c].no);return o;})(),Array.from({length:20},(_,i)=>i+1));
eq("教室が替わると次のページ・全部そろう",[st.length,st.flat().filter(Boolean).length,S.tags(rm,g,"page").flat().filter(Boolean).map(x=>+x.no).join()],[4,23,Array.from({length:23},(_,i)=>i+1).join()]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
