const S=require("../_shop/gazou-shukusho/core.js"),zlib=require("zlib"),fs=require("fs"),cp=require("child_process"),os=require("os"),path=require("path");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
eq("サイズの読み取り",["1MB","500KB","500k","2.5MB","300","１ＭＢ以下","200 KB","5KB","abc","1m"].map(S.parseSize),[1048576,512000,512000,2621440,307200,1048576,204800,null,null,1048576]);
eq("表示",[S.fmtSize(500),S.fmtSize(512000),S.fmtSize(2621440)],["500 B","500 KB","2.5 MB"]);
eq("長い辺",S.targetDims(4000,3000,{mode:"long",value:1600}),{w:1600,h:1200,scale:0.4});
eq("縦長の長い辺",S.targetDims(3000,4000,{mode:"long",value:1600}),{w:1200,h:1600,scale:0.4});
eq("幅・高さ・割合",[S.targetDims(4000,3000,{mode:"width",value:1000}).h,S.targetDims(4000,3000,{mode:"height",value:600}).w,S.targetDims(4000,3000,{mode:"percent",value:25}).w],[750,800,1000]);
eq("拡大しない",S.targetDims(800,600,{mode:"long",value:1600}),{w:800,h:600,scale:1});
eq("変えない",S.targetDims(800,600,{mode:"none",value:10}).w,800);
const u={};eq("ファイル名",[S.outName("IMG_0001.HEIC","image/jpeg","_小",u),S.outName("IMG_0001.jpg","image/jpeg","_小",u),S.outName("a:b?.png","image/webp","",u),S.outName("","image/png","_小",u)],["IMG_0001_小.jpg","IMG_0001_小 (2).jpg","a_b_.webp","画像_小.png"]);
eq("CRC32",S.crc32(Buffer.from("123456789")),0xCBF43926);
// 品質の二分探索：大きさ＝品質×1000 の偽の書き出し
const enc=q=>Promise.resolve({size:Math.round(q*1000)});
(async()=>{
 let r=await S.searchQuality(enc,700,0.4,0.92);eq("収まる最も高い品質",[r.ok,r.blob.size<=700,r.q>0.66],[true,true,true]);
 r=await S.searchQuality(enc,300,0.4,0.92);eq("下限でも大きい",[r.ok],[false]);
 r=await S.searchQuality(enc,5000,0.4,0.92);eq("最初から収まる",[r.ok,r.q],[true,0.92]);
 // ZIP を unzip で展開して中身を確かめる
 const files=[{name:"写真_小.jpg",data:new Uint8Array(Buffer.from("JPEGDATA".repeat(100)))},{name:"b.png",data:new Uint8Array([1,2,3])}];
 const z=S.zip(files,new Date(2026,11,28,10,0,0)),dir=fs.mkdtempSync(path.join(os.tmpdir(),"z"));fs.writeFileSync(path.join(dir,"t.zip"),z);
 let ok=false;try{cp.execSync("python3 -c \"import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print('|'.join(z.namelist()))\" "+path.join(dir,"t.zip")).toString().trim()==="写真_小.jpg|b.png"&&(ok=true);}catch(e){console.log(e.message)}
 eq("ZIP（日本語の名前・CRC）",ok,true);
 console.log(pass+" PASS, "+fail+" FAIL");process.exit(fail?1:0);
})();
