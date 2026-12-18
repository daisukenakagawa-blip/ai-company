const S=require("../_shop/oudanmaku/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("行の読み取り（空行・全角空白・5行目以降）",S.parse("祝　ご卒業\n\n a \n3\n4\n5"),{lines:["祝 ご卒業","a","3","4"],cut:true});
eq("1文字1枚：空白は空の紙、前後の空白は除く",S.single(["祝 卒業"," おめでとう "]),["祝","","卒","業","","お","め","で","と","う"]);
// 字が幕の中（余白の内側）に収まる・重ならない
let bad=[];
for(const lines of [["祝 ご卒業"],["歓迎","新入生のみなさん"],["A"],["ようこそ東京都立〇〇高等学校第50回卒業式会場へお越しくださいました皆様"],["新年会会場","〇〇町内会","2027年1月10日","午後6時から"]])
 for(const [c,r] of [[1,1],[6,1],[12,1],[3,2],[12,4],[1,5],[2,3]])
  for(const vert of [false,true]) for(const sub of [false,true]) for(const sp of [false,true]){
   const W=c*S.TW,H=r*S.TH,L=S.layout(lines,W,H,vert,sub,sp),m=L.mg*0.99;
   for(const g of L.glyphs){ if(g.x<m-0.01||g.y<m-0.01||g.x+g.w>W-m+0.01||g.y+g.f>H-m+0.01) {bad.push([lines[0],c,r,vert,sub,sp,g]);break;} }
   const gs=L.glyphs; for(let i=1;i<gs.length;i++){const a=gs[i-1],b=gs[i]; if(vert? (a.x===b.x&&b.y<a.y+a.f-0.01) : (a.y===b.y&&b.x<a.x+a.w-0.01)) {bad.push(["重なり",lines[0],c,r,vert]);break;}}
   if(!(vert&&/\d/.test(lines.join("")))&&gs.length!==lines.join("").replace(/ /g,"").length) bad.push(["字の数",lines,vert]);
  }
eq("全部の字が余白の内側に収まり、重ならず、落ちない",bad.slice(0,3),[]);
let L=S.layout(["祝 ご卒業"],6*S.TW,S.TH,false,true,true);
eq("横6枚・1行：字の大きさは高さで決まる（20cm 以上）",L.fs>200,true);
eq("字の間を広げると、左右の余白がそろう",Math.abs((L.glyphs[0].x)-(6*S.TW-L.glyphs.at(-1).x-L.glyphs.at(-1).w))<0.01,true);
L=S.layout(["第50回 全国大会出場"],S.TW,5*S.TH,true,false,false);
eq("縦書きは数字を漢数字に",L.glyphs.map(g=>g.c).join(""),"第五十回全国大会出場");
eq("縦書きの列は右から（2列目が左）",(()=>{const L2=S.layout(["祝","卒業"],2*S.TW,4*S.TH,true,true,false);return L2.glyphs[0].x>L2.glyphs[1].x})(),true);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
