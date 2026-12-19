const S=require("../_shop/chumon-shukei/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
let r=S.parse("サイズ,氏名,品目,数\nl,山田,T,２枚\nＭ,佐藤,T,\n,鈴木,T,1\n150,田中,T,1\nF,田中,タオル,3");
eq("見出しの列の順・全角・小文字・数の省略",r.list.map(o=>[o.name,o.size,o.qty]),[["山田","L",2],["佐藤","M",1],["鈴木","",1],["田中","150",1],["田中","F",3]]);
let T=S.tally(r.list);
eq("サイズの順",T.sizes,["150","M","L","F","（なし）"]);
eq("品目ごとの数",T.items.map(t=>[t.item,t.total,t.by]),[["T",5,{"L":2,"M":1,"（なし）":1,"150":1}],["タオル",3,{"F":3}]]);
eq("並べ方",S.sortSizes(["3L","LL","XS","110","フリー","S","ABC","XL"]),["110","XS","S","LL","XL","3L","フリー","ABC"]);
let pr=S.prices("T,1800\nT,3L,2000\nタオル,900");
eq("サイズ別の値段",[pr.get("T","M"),pr.get("T","3l"),pr.get("タオル","F"),pr.get("帽子","F")],[1800,2000,900,null]);
let L=S.parse("佐藤,1組,T,M,1,7,A\n鈴木,1組,T,L,1,07,B\n高橋,2組,T,L,1,7,C\n伊藤,1組,T,XXXXL,1,,あいうえおかきくけこさしすせ\n伊藤,1組,帽子,F").list,w=S.check(L,pr);
eq("背番号の重複（同じ所属・品目のみ、07＝7）",w.filter(x=>/背番号/.test(x)).length,1);
eq("知らない大きさ・長いネーム・値段表に無い品目",[w.some(x=>/XXXXL/.test(x)),w.some(x=>/長め/.test(x)),w.some(x=>/帽子/.test(x))],[true,true,true]);
let P=S.people(S.parse("佐藤,1組,T,M,1\n佐藤,1組,タオル,F,2\n鈴木,1組,T,3L,1\n高橋,1組,帽子,F,1").list,pr);
eq("1人ずつの金額",P.map(p=>[p.name,p.amount,p.unknown,p.lines.join("、")]),[["佐藤",3600,false,"T M、タオル F×2"],["鈴木",2000,false,"T 3L"],["高橋",0,true,"帽子 F"]]);
eq("数の0は除き、読めない数は1",[S.parse("a,,T,M,0").list.length,S.parse("a,,T,M,たくさん").list[0].qty,S.parse("a,,T,M,たくさん").bad.length],[0,1,1]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
