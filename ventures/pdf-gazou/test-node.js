const G=require("../_shop/pdf-gazou/core.js"),K=require("../_shop/pdf-gazou/range.js"),fs=require("fs"),cp=require("child_process"),os=require("os"),path=require("path");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
const A4=[595.28,841.89];
eq("150dpi の A4",(({w,h,dpi})=>({w,h,dpi}))(G.outDims(...A4,{mode:"dpi",value:150})),{w:1240,h:1754,dpi:150});
eq("300dpi の A4",(({w,h})=>({w,h}))(G.outDims(...A4,{mode:"dpi",value:300})),{w:2480,h:3508});
eq("長い辺 1600",(({w,h})=>({w,h}))(G.outDims(...A4,{mode:"long",value:1600})),{w:1131,h:1600});
eq("横の A4 の幅 1200",(({w,h})=>({w,h}))(G.outDims(841.89,595.28,{mode:"width",value:1200})),{w:1200,h:848});
const big=G.outDims(2383.94,3370.39,{mode:"dpi",value:600});eq("A0 600dpi は上限で縮める",[big.capped,big.w*big.h<=16777216],[true,true]);
eq("1辺の上限",G.outDims(10000,100,{mode:"dpi",value:300}).w<=16384,true);
eq("dpi の空欄は 150",G.outDims(...A4,{mode:"dpi",value:0}).dpi,150);
const u={};eq("ファイル名",[G.pageName("資料.pdf",1,9,"image/png",u),G.pageName("資料.PDF",12,120,"image/jpeg",u),G.pageName("資料.pdf",1,9,"image/png",u),G.pageName("a:b",3,3,"image/webp",u)],["資料_p01.png","資料_p012.jpg","資料_p01 (2).png","a_b_p03.webp"]);
eq("権限",[G.allowed(null),G.allowed([4,16,8]),G.allowed([4]),G.allowed([16])],[true,true,false,false]);
eq("ページの指定",K.parseRange("1-2, 最後",3).pages,[0,1,2]);
// 見本の PDF を pdfinfo・pdftoppm で確かめる
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"pg")),p=path.join(dir,"s.pdf");fs.writeFileSync(p,G.samplePdf(),"latin1");
try{const info=cp.execSync("pdfinfo "+p+" 2>&1").toString();eq("見本の PDF は3ページ・エラーなし",[/Pages:\s+3/.test(info),!/Syntax (Error|Warning)/.test(info)],[true,true]);
 cp.execSync("pdftoppm -r 20 -png "+p+" "+path.join(dir,"o")+" 2>&1");eq("見本を描ける",fs.readdirSync(dir).filter(f=>f.endsWith(".png")).length,3);}catch(e){console.log("poppler なし："+e.message.slice(0,80));}
console.log(pass+" PASS, "+fail+" FAIL");process.exit(fail?1:0);
