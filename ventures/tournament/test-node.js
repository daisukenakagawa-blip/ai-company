const T=require("../_shop/tournament/core.js"),C=require("../_factory/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("シードの位置 8",T.seedOrder(8),[1,8,4,5,2,7,3,6]);
eq("シードの位置 16 の上位",T.seedOrder(16).slice(0,4),[1,16,8,9]);
eq("枠の数",[2,3,5,8,9,33,64].map(T.pow2),[2,4,8,8,16,64,64]);
const mk=(n,f)=>Array.from({length:n},(_,i)=>Object.assign({name:"P"+(i+1),org:"",seed:null,row:i+2},f?f(i):{}));
function check(n){const P=T.place(mk(n),{draw:"order"}),B=T.bracket(P,{});return [P.S-n,B.matches.length,B.matches[B.matches.length-1].label];}
eq("試合の数＝人数−1・1回戦なしの数",[2,3,5,8,10,17,64].map(check),[[0,1,"決勝"],[1,2,"決勝"],[3,4,"決勝"],[0,7,"決勝"],[6,9,"決勝"],[15,16,"決勝"],[0,63,"決勝"]]);
// 1回戦なしは強いシードから
const P10=T.place(mk(10),{draw:"order"});const byes=[];for(let i=0;i<16;i+=2){const a=P10.slots[i],b=P10.slots[i+1];if(!a||!b)byes.push((a||b).name);}
eq("10人の1回戦なしは表の上から6人",byes.sort(),["P1","P2","P3","P4","P5","P6"]);
// シード1と2は決勝まで当たらない（別の半分）
const half=s=>P10.slots.findIndex(x=>x&&x.name===s)<8?"上":"下";
eq("シード1と2は別の半分",[half("P1"),half("P2")],["上","下"]);
// 3位決定戦
const B8=T.bracket(T.place(mk(8),{draw:"order"}),{third:true});
eq("3位決定戦は決勝の前",B8.matches.slice(-2).map(m=>m.label),["3位決定戦","決勝"]);
eq("3位決定戦の相手",[T.sideText(B8.third.a),T.sideText(B8.third.b)],["第5試合の敗者","第6試合の敗者"]);
eq("回戦の名前",B8.matches.map(m=>m.label),["1回戦","1回戦","1回戦","1回戦","準決勝","準決勝","3位決定戦","決勝"]);
eq("16人の準々決勝",T.bracket(T.place(mk(16),{draw:"order"}),{}).matches.filter(m=>m.label==="準々決勝").length,4);
eq("2人なら3位決定戦なし",T.bracket(T.place(mk(2),{draw:"order"}),{third:true}).matches.length,1);
// 明示のシード
const sd=mk(6,i=>i===5?{seed:1}:i===4?{seed:2}:{});const Ps=T.place(sd,{draw:"order"});
eq("シード1の人が一番上",Ps.slots[0].name,"P6");
// くじ：同じ番号なら同じ
const org=mk(12,i=>({org:"ABC"[i%3]}));
const s1=T.place(org,{draw:"lot",seedText:"2027",avoid:true}).slots.map(x=>x&&x.name).join(),s2=T.place(org,{draw:"lot",seedText:"2027",avoid:true}).slots.map(x=>x&&x.name).join();
eq("くじは同じ番号なら同じ",s1,s2);
eq("くじは番号で変わる",s1!==T.place(org,{draw:"lot",seedText:"9",avoid:true}).slots.map(x=>x&&x.name).join(),true);
eq("同じ所属の1回戦を避ける（12人・3所属）",T.place(org,{draw:"lot",seedText:"2027",avoid:true}).sameOrg,0);
const same=mk(8,i=>({org:i<6?"A":"B"}));
eq("避けきれない数を知らせる（8人中6人が同じ所属）",T.place(same,{draw:"lot",seedText:"1",avoid:true}).sameOrg,2);
// 偏り：くじで1回戦なしにならない人（シードなしの8人を16枠に…）各人の位置の偏り
const cnt={};for(let i=0;i<800;i++){const P=T.place(mk(8),{draw:"lot",seedText:"s"+i});cnt[P.slots[0].name]=(cnt[P.slots[0].name]||0)+1;}
eq("一番上の枠に入る人の偏りが小さい（8人×800回、各 60〜140）",Object.values(cnt).every(v=>v>60&&v<140)&&Object.keys(cnt).length===8,true);
// 読み取り
const R=T.parse(C.parseTable("名前,所属,シード\nA,東,1\nB,西,\nA,東,\nC,,x\n,,\nD,北,1"));
eq("4人目までの読み取りと知らせ",[R.list.length,R.warn.length],[5,3]);
eq("名前だけの1列",T.parse(C.parseTable("山田\n佐藤\n鈴木")).list.map(x=>x.name),["山田","佐藤","鈴木"]);
eq("見出しなし2列は名前と所属",T.parse(C.parseTable("山田,東\n佐藤,西")).list[1].org,"西");
eq("65人目からは作らない",T.parse(C.parseTable(Array.from({length:70},(_,i)=>"P"+i).join("\n"))).list.length,64);
// 時刻とコート
const B6=T.bracket(T.place(mk(6),{draw:"order"}),{third:true});const sc=T.schedule(B6,{courts:2,start:"9:00",dur:20,gap:5});
eq("予定時刻（前の試合の後・試合の間5分）",B6.matches.map(m=>m.time),["9:00","9:00","9:25","9:25","9:50","9:50"]);
eq("終わりの目安",sc.endText,"10:10");
eq("1コートなら順に",(T.schedule(B6,{courts:1,start:"13:30",dur:15}),B6.matches.map(m=>m.time)),["13:30","13:45","14:00","14:15","14:30","14:45"]);
eq("CSV",T.csv(B6).split("\r\n")[1],"1,1回戦,1,13:30,P4,P5,,");
console.log(pass+" PASS / "+fail+" FAIL");process.exit(fail?1:0);
