const M=require("../_shop/chusen-kai/core.js"),C=require("../_factory/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
function seq(){let k=0;return n=>(k++)%n;} // 決まった順に引く
const T="番号,名前,部署,出欠,備考\n1,A,営業,出席,\n2,B,営業,欠席,\n3,C,総務,,幹事\n4,D,総務,○,\n5,E,開発,,\n6,F,開発,×,\n2,B,営業,欠席,\n7,G,開発,,";
const P=M.parse(C.parseTable(T));
eq("列と人数",[P.hasNo,P.hasOrg,P.list.length],[true,true,7]);
eq("欠席・対象外",P.list.map(p=>p.out?p.name+":"+p.out:"").filter(Boolean),["B:欠席","C:抽選の対象外（幹事）","F:欠席"]);
eq("重複を知らせる",P.warn.length===1&&P.warn[0].includes("8 行目"),true);
const P0=M.parse(C.parseTable("佐藤\n鈴木\n高橋"));
eq("見出しなしの名前だけ",P0.list.map(p=>p.name),["佐藤","鈴木","高橋"]);
const Z=M.parsePrizes("特賞 温泉旅行券 1\nビール券,5\nお菓子 ×10\n3等 図書カード 3本\n参加賞\nゼロ 0");
eq("景品",Z.list.map(p=>[p.name,p.n]),[["特賞 温泉旅行券",1],["ビール券",5],["お菓子",10],["3等 図書カード",3],["参加賞",1]]);
eq("数0は外す",Z.warn.length,1);
const sl=M.slots(M.parsePrizes("特賞,1\n1等,2\n2等,3").list,"up");
eq("下の賞から（最後が特賞）",sl.map(s=>s.prize),["2等","2等","2等","1等","1等","特賞"]);
eq("上から",M.slots(M.parsePrizes("特賞,1\n1等,2").list,"down").map(s=>s.prize),["特賞","1等","1等"]);
// 対象者は A,D,E,G の4人。枠6つ：1人1回なら4つで止まる
let S=M.all(M.start(P.list,sl,{once:true}),seq());
eq("1人1回・重ならない",S.res.filter(x=>x!=null).length,4);
eq("当選者は対象者だけ",S.res.filter(x=>x!=null).map(id=>P.list[id].name).sort(),["A","D","E","G"]);
eq("足りない枠は未抽選",S.res.slice(4),[null,null]);
let S2=M.all(M.start(P.list,sl,{once:false}),seq());
eq("重複ありなら全部の枠",S2.res.every(x=>x!=null),true);
// 引き直し：直前の人が不在 → 外して同じ枠を引き直す。その人は二度と当たらない
let S3=M.start(P.list,M.slots(M.parsePrizes("1等,1\n2等,2").list,"up"),{});
M.next(S3,()=>0); const first=S3.res[0];
eq("引き直し",M.redraw(S3,null,()=>0),true);
eq("別の人",S3.res[0]!==first,true);
M.all(S3,()=>0);
eq("不在の人は当たらない",S3.res.includes(first),false);
eq("不在の記録",S3.absent.map(a=>P.list[a.id].name),[P.list[first].name]);
const csv=M.csv(S3);
eq("CSV",[csv.startsWith("\ufeff発表の順,景品,番号,名前,所属"),csv.includes("不在,2等")],[true,true]);
// 公平さ：crypto の乱数で 4人から 1人を 40000 回 → それぞれ 25% ±1.5%
const cnt=[0,0,0,0];for(let i=0;i<40000;i++)cnt[M.rnd(4)]++;
eq("乱数の偏りなし",cnt.every(c=>Math.abs(c/40000-0.25)<0.015),true);
// 大人数
const big=M.parse(C.parseTable("名前\n"+Array.from({length:2000},(_,i)=>"P"+i).join("\n")));
const SB=M.all(M.start(big.list,M.slots([{name:"賞",n:300}],"up"),{}));
eq("2000人から300人・重複なし",new Set(SB.res).size,300);
console.log(pass+" PASS, "+fail+" FAIL");process.exit(fail?1:0);
