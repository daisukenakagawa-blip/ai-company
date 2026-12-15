const S=require("../_shop/onamae-seal/core.js"),C=require("../_shop/onamae-seal/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
const k=S.parseKids("名前,ひらがな,組\n山田 さくら,やまだ さくら,1ねん2くみ\n\n田中 蓮");
eq("名前の読み込み（見出し・空行・1列だけ）",k,[{name:"山田 さくら",kana:"やまだ さくら",cls:"1ねん2くみ"},{name:"田中 蓮",kana:"",cls:""}]);
eq("タブ区切り",S.parseKids("山田 さくら\tやまだ さくら").length,1);
const c={};S.SIZES.forEach(z=>c[z.id]=z.n);
const li=S.items(k,c),pg=S.layout(li);
eq("枚数の合計（2人分）",li.length,2*S.SIZES.reduce((a,z)=>a+z.n,0));
eq("全部の札が並ぶ",pg.reduce((a,p)=>a+p.length,0),li.length);
let out=0,ov=0,mix=0;pg.forEach(p=>{p.forEach((a,i)=>{if(a.x<7.99||a.y<7.99||a.x+a.w>202.01||a.y+a.h>288.41)out++;if(a.kid!==p[0].kid)mix++;p.slice(i+1).forEach(b=>{if(a.x<b.x+b.w-.01&&b.x<a.x+a.w-.01&&a.y<b.y+b.h-.01&&b.y<a.y+a.h-.01)ov++;});});});
eq("紙の外・重なり・子どもの混在が無い",[out,ov,mix],[0,0,0]);
eq("お試しの上限",S.items(k.slice(0,1),c,2).length,12);
let bad=0;["やま","ウィリアムズ・ジョンソン けんたろう","山田 さくら"].forEach(n=>S.SIZES.forEach(z=>{const it={z,w:z.w,h:z.h,mark:true,kid:{name:n,kana:n,cls:"1ねん2くみ"}};const t=S.text(it,"both"),q=S.sizes(it,t,z.cls?"1ねん2くみ":"");if(q.pad*2+(q.mark?q.mark+q.pad:0)+C.em(t.main)*q.main>z.w+.01)bad++;if((q.main+q.sub+q.cls)*1.12>z.h)bad++;}));
eq("文字が札に収まる（短い・長い名前）",bad,0);
eq("小さい札は下の名前だけ",[S.text({h:5,kid:k[0]},"kana",true).main,S.text({h:18,kid:k[0]},"kana",true).main,S.text({h:5,kid:{name:"さくら",kana:""}},"kanji",true).main],["さくら","やまだ さくら","さくら"]);
eq("ふりがなは中以上だけ",[S.text({h:18,kid:k[0]},"both").sub,S.text({h:8,kid:k[0]},"both").main],["やまだ さくら","やまだ さくら"]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
