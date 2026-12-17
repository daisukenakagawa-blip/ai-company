const S=require("../_shop/hikkoshi-label/core.js"),C=require("../_shop/hikkoshi-label/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
let r=S.parse("部屋,中身,注意,数\n台所,食器,ワレモノ,３箱\n,鍋,,\n寝室，服，，×2",1);
eq("番号・数・部屋の省略・全角カンマ",r.boxes.map(b=>[b.no,b.room,b.what,b.note,b.of]),[[1,"台所","食器","ワレモノ","1／3"],[2,"台所","食器","ワレモノ","2／3"],[3,"台所","食器","ワレモノ","3／3"],[4,"台所","鍋","",""],[5,"寝室","服","","1／2"],[6,"寝室","服","","2／2"]]);
eq("部屋ごとの数と色・次の番号",[r.rooms.map(x=>[x.name,x.n]),r.rooms[0].color!==r.rooms[1].color,r.next],[[["台所",4],["寝室",2]],true,7]);
eq("始めの番号",S.parse("台所,鍋",41).boxes[0].no,41);
eq("読めない数・部屋なしを知らせる",[S.parse("台所,鍋,,たくさん").boxes.length,S.parse("台所,鍋,,たくさん").bad.length,S.parse(",鍋").boxes.length,S.parse(",鍋").bad.length],[1,1,0,1]);
eq("9部屋目は色が戻る",S.parse(Array.from({length:9},(_,i)=>"部屋"+i+",a").join("\n")).rooms[8].color,S.COLORS[0]);
eq("「部屋1」で始まる1行目を見出しと間違えない",S.parse("部屋1,本\n部屋,本").boxes.length,2);
eq("大きさ",S.SIZES.map(s=>{const g=S.grid(s[0]);return[g.w*g.cols,Math.round(g.h*g.rows*10)/10]}),[[210,296.4],[210,296.4],[210,296.4],[210,296.4]]);
let bad=[];for(const t of ["本","食器・グラス・マグカップ・箸・お弁当箱","当日使う物（やかん・コップ・ごみ袋・ティッシュペーパー・はさみ・カッター・ガムテープ）","ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"])for(const w of [40,97,200])for(const m of [1,2,4]){const L=S.lines(t,w,8,m,2.4);if(L.l.some(x=>C.em(x)*L.f>w+.01)||L.l.length>m||(!L.cut&&L.l.join("")!==t))bad.push([t,w,m,L]);}
eq("折り返しが幅に収まり、字が落ちない",bad,[]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
