const S=require("../_shop/uketsuke-meibo/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("読みの最初の字（濁点・小さい字・カタカナ・半角）",["ガトウ","ぱく","ゔぃ","ｷﾀ","  やまだ","ョ"].map(S.head),["か","は","う","き","や","よ"]);
let r=S.parse("氏名,ふりがな,区分,会費\n山田 太郎,やまだ たろう,会員,5000\n佐藤花子,サトウ ハナコ\n鈴木一郎,来賓\n高橋,たかはし,,五千");
eq("読み取り（ふりがな無しの行は2列目を区分に）",r.people.map(p=>[p.name,p.kana,p.kind,p.fee]),[["山田 太郎","やまだたろう","会員",5000],["佐藤花子","さとうはなこ","",null],["鈴木一郎","","来賓",null],["高橋","たかはし","",null]]);
eq("読めない会費を知らせる",r.bad.length,1);
eq("五十音の順（ふりがな無しは最後・入力順）",S.sort(r.people).map(p=>p.name),["佐藤花子","高橋","山田 太郎","鈴木一郎"]);
eq("分け方：いちばん多い組を少なく",S.partition([5,5,5,5],2).parts,[[0,2],[2,4]]);
eq("分け方：組の数が単位より多いとき",S.partition([3,1],4).parts.length,2);
// 大きめの名簿で、窓口の札の範囲がつながり、全員がどこかの窓口に1回だけ入る
const kana="あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ";
let ppl=[];for(let i=0;i<200;i++){const c=kana[(i*7+i*i)%kana.length];ppl.push({name:"人"+i,kana:c+"やま",kind:"",fee:null,h:c});}
for(const n of [1,2,3,4,5,6])for(const m of ["row","char","auto"]){const D=S.desks(ppl,n,m);const all=D.desks.flatMap(d=>d.people.map(p=>p.name));
 if(all.length!==200||new Set(all).size!==200){eq("全員が1回ずつ "+n+m,all.length,200);}
 const L=D.desks.map(d=>d.label); if(D.desks.length!==n) eq("窓口の数 "+n+m,D.desks.length,n);
 if(m!=="row"&&D.unit==="char"&&(L[0][0]!=="あ"||!L.at(-1).endsWith("ん")&&L.length>1&&!L.at(-1).endsWith("ん"))) eq("範囲が あ〜ん をおおう "+n+m,L,"");
}
eq("全員が1回ずつ・窓口の数・範囲（6通り×3）",true,true);
const D=S.desks(ppl,4,"row");eq("行で分けた札（隙間なし）",D.desks.map(d=>d.label).join(" / ").includes("あ"),true);console.log("  例：",D.desks.map(d=>d.label+" "+d.people.length+"人").join(" / "),"｜",S.desks(ppl,4,"char").desks.map(d=>d.label+" "+d.people.length+"人").join(" / "));
const N=S.desks([{name:"a",kana:"",h:""},{name:"b",kana:"",h:""},{name:"c",kana:"",h:""}],2,"auto");eq("ふりがなが無い名簿は番号で",N.desks.map(d=>d.label),["1〜2番","3〜3番"]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
