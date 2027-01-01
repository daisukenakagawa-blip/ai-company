const M=require("../_shop/gazou-moji/core.js"),fs=require("fs"),cp=require("child_process"),os=require("os"),path=require("path");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
// 最小の JPEG（SOI＋SOS＋EOI の形だけ）に Exif を足して読み戻す
const jpg=new Uint8Array([0xFF,0xD8,0xFF,0xDB,0,4,0,0,0xFF,0xDA,0,2,0xFF,0xD9]);
eq("Exif の撮影日（足して読む）",M.exifDate(M.withExif(jpg,"2026:12:27 10:30:00")),{y:2026,mo:12,d:27,h:10,mi:30});
eq("Exif の無い JPEG",M.exifDate(jpg),null);
eq("JPEG でない",M.exifDate(new Uint8Array([0x89,0x50,0x4E,0x47])),null);
eq("0000 の日付",M.parseExifStr("0000:00:00 00:00:00"),null);
// 大きい側（MM）の TIFF：IFD0 に DateTime だけ
(function(){const s="2025:03:09 08:07:06";const t=[0x4D,0x4D,0,0x2A,0,0,0,8, 0,1, 0x01,0x32, 0,2, 0,0,0,20, 0,0,0,26, 0,0,0,0];for(const c of s)t.push(c.charCodeAt(0));t.push(0);
 const seg=[0xFF,0xE1,0,0,0x45,0x78,0x69,0x66,0,0].concat(t);seg[3]=seg.length-2;const u=new Uint8Array(2+seg.length+2);u.set([0xFF,0xD8]);u.set(seg,2);u.set([0xFF,0xD9],2+seg.length);
 eq("MM の TIFF・IFD0 の DateTime",M.exifDate(u),{y:2025,mo:3,d:9,h:8,mi:7});})();
// 実物の JPEG（Python の PIL で Exif 付きを作れれば）
try{const dir=fs.mkdtempSync(path.join(os.tmpdir(),"m"));const p=path.join(dir,"a.jpg");
 cp.execSync(`python3 -c "from PIL import Image;im=Image.new('RGB',(40,30));e=im.getexif();e[0x0132]='2020:01:01 00:00:00';e.get_ifd(0x8769)[0x9003]='2024:05:01 12:34:56';im.save('${p}',exif=e)"`);
 eq("PIL で作った JPEG の DateTimeOriginal",M.exifDate(new Uint8Array(fs.readFileSync(p))),{y:2024,mo:5,d:1,h:12,mi:34});}catch(e){console.log("PIL なし："+e.message.slice(0,80));}
const d={y:2027,mo:1,d:2,h:14,mi:5};
eq("日付の書き方",["slash","dot","kanji","wareki","film","time"].map(k=>M.DATE_FMT[k](d)),["2027/01/02","2027.01.02","2027年1月2日","令和9年1月2日","'27 01 02","2027/01/02 14:05"]);
eq("令和元年・平成",[M.DATE_FMT.wareki({y:2019,mo:5,d:1}),M.DATE_FMT.wareki({y:2019,mo:4,d:30}),M.DATE_FMT.wareki({y:1989,mo:1,d:8})],["令和元年5月1日","平成31年4月30日","平成元年1月8日"]);
eq("差し込み",M.fill("{撮影日} {ファイル名} No.{番号3} #{番号}",{date:"2027/01/02",name:"IMG_1",no:7}),"2027/01/02 IMG_1 No.007 #7");
eq("知らない差し込みはそのまま",M.fill("{会場}",{}),"{会場}");
eq("位置",[M.place("tl",1000,800,100,50,10),M.place("br",1000,800,100,50,10),M.place("mc",1000,800,100,50,10),M.place("bc",1000,800,100,50,0)],[{x:10,y:10},{x:890,y:740},{x:450,y:375},{x:450,y:750}]);
eq("文字の大きさ",[M.fontPx(4000,3000,5),M.fontPx(3000,4000,5),M.fontPx(100,100,1)],[150,150,8]);
eq("縮小",[M.targetDims(4000,3000,1920),M.targetDims(800,600,1920),M.targetDims(800,600,0)],[{w:1920,h:1440,scale:0.48},{w:800,h:600,scale:1},{w:800,h:600,scale:1}]);
const u={};eq("ファイル名",[M.outName("IMG_1.HEIC","image/jpeg","_文字入り",u),M.outName("IMG_1.jpg","image/jpeg","_文字入り",u),M.outName("a:b.png","image/png","",u)],["IMG_1_文字入り.jpg","IMG_1_文字入り (2).jpg","a_b.png"]);
eq("CRC32",M.crc32(Buffer.from("123456789")),0xCBF43926);
const z=M.zip([{name:"写真_文字入り.jpg",data:new Uint8Array(Buffer.from("X".repeat(99)))}]),dir=fs.mkdtempSync(path.join(os.tmpdir(),"z"));fs.writeFileSync(path.join(dir,"t.zip"),z);
let ok=false;try{ok=cp.execSync("python3 -c \"import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print('|'.join(z.namelist()))\" "+path.join(dir,"t.zip")).toString().trim()==="写真_文字入り.jpg";}catch(e){console.log(e.message)}
eq("ZIP（日本語の名前）",ok,true);
console.log(pass+" PASS, "+fail+" FAIL");process.exit(fail?1:0);
