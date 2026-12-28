const A=require("../_shop/album-keisai/core.js"),C=require("../_factory/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
const R=A.parseRoster(C.parseTable("番号,名前,ふりがな,クラス\n1,山田 太郎,やまだ たろう,1組\n2,佐藤 花子,さとう はなこ,1組\n3,鈴木 一郎,すずき いちろう,2組\n4,髙橋 健,たかはし けん,2組\n5,田中 春,たなか はる,2組\n6,田中 夏,たなか なつ,1組"));
eq("名簿",[R.list.length,R.hasCls,R.list[0].sei,R.list[0].mei,R.list[3].key],[6,true,"山田","太郎","高橋健"]);
const P=A.parsePhotos(C.parseTable("写真,写っている人,種類\n1,山田太郎、佐藤 花子,\n2,たろうくん・鈴木,\n3,高橋 健、田中,\n4,山田 太郎 佐藤 花子,\n5,やまだ たろう,\n6,佐藤花子、鈴本一郎、謎の人,\n7,山田太郎、佐藤花子、鈴木一郎、高橋健、田中春、田中夏,集合"),R);
eq("一致",P.photos.map(p=>p.who.slice().sort()),[[0,1],[0,2],[3],[0,1],[0],[1],[0,1,2,3,4,5]]);
eq("名字が2人＝あいまい",P.photos[2].amb.map(a=>[a[0],a[1]]),[["田中",[4,5]]]);
eq("名簿にない名前",P.photos[5].unk,["鈴本一郎","謎の人"]);
const S=A.count(R,P,{group:0,min:""});
eq("回数",S.per.map(x=>[x.n,x.g]),[[4,1],[3,1],[1,1],[1,1],[0,1],[0,1]]);
eq("集合写真は別",S.groups,1);
eq("載っていない",S.zero.map(x=>x.p.name),["田中 春","田中 夏"]);
eq("少ないの目安＝平均の半分",[Math.round(S.avg*100)/100,S.min],[1.5,2]);
eq("書き間違いの候補",S.unk.find(u=>u.t==="鈴本一郎").sug,["鈴木 一郎"]);
eq("ゆるい一致を知らせる",S.loose.map(l=>[l.t,l.to,l.how]).sort(),[["たろうくん","山田 太郎","mei"],["やまだ たろう","山田 太郎","kana"],["鈴木","鈴木 一郎","sei"]].sort());
eq("あいまいの一覧",S.amb.map(a=>[a.t,a.who]),[["田中",["田中 春","田中 夏"]]]);
eq("クラスごと",S.classes.map(c=>[c.cls,c.n,c.sum,c.zero]),[["1組",3,7,1],["2組",3,2,1]]);
const S2=A.count(R,P,{group:5,min:2});
eq("人数で集合写真",S2.groups,1);eq("目安を指定",S2.few.map(x=>x.p.name),["鈴木 一郎","髙橋 健"]);
// 見出しなし・番号なし・1列
const R2=A.parseRoster(C.parseTable("あおい\nゆうと\nはると"));
eq("見出しなしの名簿",R2.list.map(p=>p.name),["あおい","ゆうと","はると"]);
const P2=A.parsePhotos(C.parseTable("あおい、ゆうと\nP12: はると、あおい\n運動会の玉入れ,ゆうと,はると"),R2);
eq("番号の読み方",P2.photos.map(p=>p.id),["1行目","P12","運動会の玉入れ"]);
eq("見出しなしの回数",A.count(R2,P2,{}).per.map(x=>x.n),[2,2,2]);
eq("同じ写真に2回書いても1回",A.count(R2,A.parsePhotos(C.parseTable("1,あおい、あおいちゃん"),R2),{}).per[0].n,1);
eq("同じ名前の名簿を知らせる",A.parseRoster(C.parseTable("名前\nあおい\nあおい")).warn.length,1);
eq("写真の番号の重複",A.parsePhotos(C.parseTable("1,あおい\n1,ゆうと"),R2).warn.length,1);
const csv=A.csv(S);eq("CSV",[csv.startsWith("\ufeff番号,クラス,名前"),csv.includes("5,2組,田中 春,0,1,載っていない,,7")],[true,true]);
// 大きな名簿
const big=A.parseRoster(C.parseTable("名前,クラス\n"+Array.from({length:300},(_,i)=>"児童"+i+","+(i%5+1)+"組").join("\n")));
const bp=A.parsePhotos(C.parseTable(Array.from({length:800},(_,j)=>(j+1)+","+[0,1,2,3].map(k=>"児童"+((j*7+k*31)%300)).join("、")).join("\n")),big);
const bs=A.count(big,bp,{group:10});eq("300人・800枚",[bs.total,bs.unk.length],[3200,0]);
console.log(pass+" PASS, "+fail+" FAIL");process.exit(fail?1:0);
