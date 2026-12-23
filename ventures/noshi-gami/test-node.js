const N=require("../_shop/noshi-gami/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("表書きから水引を選ぶ",["御歳暮","内祝","寿","快気祝","御見舞","志","満中陰志","ご自由に"].map(w=>{const p=N.preset(w);return p?[p.musubi,p.color,p.noshi]:null}),
 [["cho","kohaku",true],["cho","kohaku",true],["kiri","kohaku",true],["kiri","kohaku",true],["kiri","kohaku",false],["kiri","kokubyaku",false],["kiri","kibyaku",false],null]);
eq("年始の表書き",["御年始","寒中御見舞"].map(w=>{const p=N.preset(w);return p?[p.musubi,p.color,p.noshi]:null}),[["cho","kohaku",true],["cho","kohaku",true]]);
eq("全角・空白の混じった表書き",N.preset(" 御 歳暮 ").musubi,"cho");
eq("一覧の読み取り",N.parseList("表書き,名前,会社名\n御年賀,山田／佐藤,株式会社例\n内祝,例田 陽翔\n\n志"),[{omote:"御年賀",names:["山田","佐藤"],company:"株式会社例",furi:""},{omote:"内祝",names:["例田 陽翔"],company:"",furi:""},{omote:"志",names:[],company:"",furi:""}]);
eq("外一同",[N.isGaiichido("外一同"),N.isGaiichido("他社員一同"),N.isGaiichido("山田")],[true,true,false]);
// 総当たり：紙の形×水引×表書き×名前で、はみ出し・重なり・水引との重なりがないこと
const OM=["寒中御見舞","寿","内祝","御歳暮","御結婚御祝","祝御卒業","満中陰志","御年賀御挨拶"],NM=[[],["山田"],["例田 陽翔"],["山田太郎","花子"],["山田 太郎","佐藤 花子","鈴木 一郎"],["代表 山田太郎","外一同"],["長い名前の会社の代表取締役社長 山田太郎"]];
let n=0,out=0,ov=0,hit=0,warn=0,small=[];
for(const kind of Object.keys(N.KINDS))for(const musubi of ["cho","kiri"])for(const omote of OM)for(const names of NM)for(const company of ["","株式会社例示商事 営業部"])for(const furi of ["","はると"]){
 n++;const L=N.layout({omote,names,company,furi},{kind,musubi,noshi:true});if(L.warn.length)warn++;
 const B=N.boxes(L),o=L.cord,pts=N.cordPoints(o),r=o.rw/2+0.8;
 B.forEach((a,i)=>{ if(a.x<-0.01||a.y<-0.01||a.x+a.w>L.W+0.01||a.y+a.h>L.H+0.01)out++;
  B.slice(i+1).forEach(b=>{if(a.x<b.x+b.w-.01&&b.x<a.x+a.w-.01&&a.y<b.y+b.h-.01&&b.y<a.y+a.h-.01)ov++;});
  // 水引の帯・結び目・輪・足
  const band=a.y<o.by+o.bt/2&&a.y+a.h>o.by-o.bt/2, knot=a.x<o.knot.x+o.knot.w&&o.knot.x<a.x+a.w&&a.y<o.knot.y+o.knot.h&&o.knot.y<a.y+a.h;
  if(band||knot||pts.some(p=>{const dx=Math.max(a.x-p[0],0,p[0]-a.x-a.w),dy=Math.max(a.y-p[1],0,p[1]-a.y-a.h);return Math.hypot(dx,dy)<r;})){hit++;if(hit<4)console.log("  水引と重なる",kind,musubi,omote,names.join("/"),company,a.k);}
  if(L.noshi){const s=L.noshi,nw=s.h*0.38;if(a.x<s.x+nw/2&&s.x-nw/2<a.x+a.w&&a.y<s.y+s.h/2&&s.y-s.h/2<a.y+a.h){hit++;}}
  if((a.k==="om"||a.k==="nm")&&B.length&&L.cols[i].fs<4)small.push(kind+omote+names.join("/"));
 });
}
eq(`総当たり ${n} 通りで、紙からのはみ出し・文字どうしの重なりなし`,[out,ov],[0,0]);
eq("文字が水引・のしに重ならない",hit,0);
console.log("  知らせが出る組み合わせ",warn,"／小さな文字",[...new Set(small)].length,[...new Set(small)].slice(0,4));
const a=N.layout({omote:"御歳暮",names:["山田"],company:"",furi:""},{kind:"yoko",musubi:"cho",noshi:true});
eq("A4 横の御歳暮は大きく（20mm 以上）",a.cols[0].fs>=20,true);
eq("名前は表書きより小さい",a.cols[1].fs<a.cols[0].fs,true);
const r=N.layout({omote:"内祝",names:["山田","佐藤","鈴木"],company:"",furi:""},{kind:"yoko",musubi:"cho",noshi:false});
eq("連名は書いた順に右から",r.cols.filter(c=>c.k==="nm").map(c=>c.s),["山田","佐藤","鈴木"]);
eq("連名の1人目が一番右",r.cols[1].x>r.cols[2].x&&r.cols[2].x>r.cols[3].x,true);
eq("数字は漢数字",N.layout({omote:"祝 50周年",names:[],company:""},{kind:"tate",musubi:"cho"}).cols[0].s,"祝五十周年");
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
