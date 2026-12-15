const T=require("../_shop/renban-ticket/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
let r=T.parseKinds("券,枚数,金額\n焼きそば,40枚,300円\nかき氷,２０,100円\n抽選券,abc");
eq("種類の読み込み（見出し・全角・枚・読めない行）",[r.kinds.map(k=>[k.name,k.count,k.prefix]),r.bad.length],[[["焼きそば",40,"A-"],["かき氷",20,"B-"]],1]);
eq("1種類なら頭なし",T.parseKinds("抽選券,200").kinds[0].prefix,"");
eq("頭の指定",T.parseKinds("a,10,,X\nb,10").kinds.map(k=>k.prefix),["X","B-"]);
for(const [n,per] of [[40,10],[43,10],[1,10],[200,21],[10,10]]){const p=T.pages(n,per,"stack");const piles=[];for(let j=0;j<per;j++)p.forEach(a=>{if(a[j]>=0)piles.push(a[j]);});eq("切って重ねると番号順 "+n+"枚/"+per,[piles.length,piles.every((v,i)=>v===i),p.length],[n,true,Math.ceil(n/per)]);}
eq("ページの中で番号順",T.pages(12,10,"row"),[[0,1,2,3,4,5,6,7,8,9],[10,11,-1,-1,-1,-1,-1,-1,-1,-1]]);
eq("けた数",[T.digits([{count:40}],1),T.digits([{count:1500}],1),T.digits([{count:10}],995)],[3,4,4]);
const o={start:1,digits:3},ks=r.kinds;
const a=T.assign("担当,券,枚数\n山田,焼きそば,20\n佐藤,焼きそば,15\n鈴木,かき氷,30\n林,やきとり,5",ks,o);
eq("番号の割り当て",a.rows.map(x=>[x.who,x.from,x.to,x.n]),[["山田","A-001","A-020",20],["佐藤","A-021","A-035",15],["鈴木","B-001","B-020",20]]);
eq("残り・超過・無い券",[a.left.map(x=>[x.from,x.to,x.n]),a.msgs.length],[[["A-036","A-040",5]],2]);
eq("1種類は2列で",T.assign("山田,50",T.parseKinds("抽選券,200").kinds,o).rows[0].to,"050");
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
