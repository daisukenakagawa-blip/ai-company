const S=require("../_shop/sekiji-hyou/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
let r=S.parse("卓,氏名,肩書き\nA,例田 誠一,上司\n,見本 花子,\nB,山田 正,新郎父\nB,山田 英雄,新郎伯父",{noFamily:true});
eq("見出しつき・卓の省略は上と同じ・家族の敬称",r.tables.map(t=>[t.name,t.guests.map(g=>g.name+g.hon)]),[["A",["例田 誠一様","見本 花子様"]],["B",["山田 正","山田 英雄様"]]]);
eq("見出しの順番は自由（タブ区切り）",S.parse("お名前\tふりがな\tテーブル\t備考\n例田 誠一\tれいだ\t1\tえび不可").tables[0],{name:"1",guests:[{name:"例田 誠一",title:"",hon:"様",kana:"れいだ",memo:"えび不可"}]});
eq("見出しなし",S.parse("A,例田 誠一,上司,先生,肉不可").tables[0].guests[0],{name:"例田 誠一",title:"上司",hon:"先生",kana:"",memo:"肉不可"});
eq("卓の列が無いと知らせる",[S.parse("氏名,肩書き\n例田,上司").total,S.parse("氏名,肩書き\n例田,上司").warn.length],[0,1]);
eq("敬称つきの氏名・なし",S.parse("A,例田 誠一 様\nA,例田 はな,,なし\nA,例田 けん,,くん").tables[0].guests.map(g=>[g.name,g.hon]),[["例田 誠一","様"],["例田 はな",""],["例田 けん","くん"]]);
eq("家族の間柄",["新郎父","新婦 妹","祖母","新郎伯父","新婦従姉","新郎友人","新郎母方祖母"].map(S.isFamily),[true,true,true,false,false,false,false]);
r=S.parse("A,例田 誠一,(株)みほん\nB,例田誠一,㈱みほん");
eq("重複・略した書き方のお知らせ",[r.warn.length,/2回/.test(r.warn[0]),/2 件/.test(r.warn[1])],[2,true,true]);
eq("自動の並び",[S.autoRows(1),S.autoRows(5),S.autoRows(7),S.autoRows(13)],[[1],[2,... [3]].sort((a,b)=>b-a),[3,2,2],[4,3,3,3]]);
const T="ABCDE".split("").map(n=>({name:n,guests:[{name:"x",title:"",hon:"様"}]}));
let a=S.arrange("A B\nC - D\nZ",T);
eq("並び方の指定・空き・無い卓・足りない卓",[a.rows.map(r=>r.map(t=>t&&t.name)),a.warn.length],[[["A","B"],["C",null,"D"],["E"]],2]);
eq("席の順",[S.split([1,2,3,4,5],"lr"),S.split([1,2,3,4,5],"side")],[[[1,3,5],[2,4]],[[1,2,3],[4,5]]]);
eq("肩書きの2行",[S.titleLines("株式会社みほん／営業部 部長",99,2),S.titleLines("新婦上司 みほん市立図書館 館長",30,2.4)],[["株式会社みほん","営業部 部長"],["新婦上司","みほん市立図書館 館長"]]);
// 総当たり：卓の数・人数・用紙・形で、隣の卓や紙の外にはみ出さない
let bad=[];
for(const n of [1,2,5,8,13,20,30]) for(const k of [1,4,8,10]) for(const p of ["A4","B4","A3"]) for(const long of [false,true]){
 const t=Array.from({length:n},(_,i)=>({name:"卓"+i,guests:Array.from({length:k},(_,j)=>({name:"例田 誠一郎",title:j%2?"取引先 株式会社みほん商事 営業本部 部長":"友人",hon:"様"}))}));
 const P=S.PAPER[p],box={x:9,y:38,w:P[0]-18,h:P[1]-54},L=S.layout(S.arrange("",t).rows,box,{order:"lr",long});
 if(!L.ok){if(!(n>=20))bad.push(["入らない",n,k,p,long]);continue;}
 const ps=L.tables.flatMap(o=>o.people.map(q=>({q,o})));
 if(ps.length!==n*k) bad.push(["数",n,k,p]);
 for(const {q,o} of ps){ if(q.x<o.cx-L.cw/2-.01||q.x+q.w>o.cx+L.cw/2+.01||q.ty<o.cy-L.rh/2-.01||q.ny+q.nh>o.cy+L.rh/2+.01||q.x<box.x-.01||q.x+q.w>box.x+box.w+.01){bad.push(["はみ出し",n,k,p,long]);break;} if(6.35*q.fs>q.w+.01){bad.push(["氏名の幅",n,k,p]);break;} }
}
eq("168通りではみ出しなし",bad,[]);
r=S.reception(S.parse("卓,氏名,ふりがな\nA,山田,やまだ\nA,阿部,アベ\nB,佐藤,さとう").tables);
eq("受付の一覧は五十音順・卓と席つき",[r.byKana,r.list.map(x=>x.g.name+x.table+x.seat)],[true,["阿部A2","佐藤B1","山田A1"]]);
eq("ふりがなが欠けると卓の順",S.reception(S.parse("卓,氏名,ふりがな\nA,山田,やまだ\nA,阿部,").tables).byKana,false);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
