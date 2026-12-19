const S=require("../_shop/komei-daihon/core.js"),C=require("../_shop/komei-daihon/common.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
let r=S.parse("組,番号,氏名,ふりがな\n1組,2,山田　太郎,やまだ たろう\n1組,1,佐藤 花,さとう はな\n2組,1,鈴木一,スズキ ハジメ");
eq("見出しつき・全角空白をそろえる",r.list.map(p=>[p.kumi,p.no,p.name,p.kana]),[["1組",2,"山田　太郎","やまだ　たろう"],["1組",1,"佐藤　花","さとう　はな"],["2組",1,"鈴木一","スズキ　ハジメ"]]);
eq("組ごと・番号の順",S.groups(r.list,true).map(g=>[g.kumi,g.list.map(p=>p.no)]),[["1組",[1,2]],["2組",[1]]]);
eq("名簿の順のまま",S.groups(r.list,false)[0].list.map(p=>p.no),[2,1]);
eq("列の順が違う見出し",S.parse("ふりがな\t氏名\t番号\nあべ\t阿部\t3").list.map(p=>[p.no,p.name,p.kana]),[[3,"阿部","あべ"]]);
eq("2列・3列",[S.parse("阿部,あべ").list[0].kana,S.parse("5,阿部,あべ").list[0].no],["あべ",5]);
eq("ひらがな・カタカナ",[S.kanaFor("スズキ　ハジメ","hira"),S.kanaFor("さとう","kata"),S.kanaFor("ヴァ","as")],["すずき　はじめ","サトウ","ヴァ"]);
let w=S.check(S.parse("1組,1,山田 太郎,\n1組,1,佐藤 花,さとう花\n1組,2,田中 一,たなか一郎\n2組,3,山田 太郎,やまだ たろう\n2組,4,山田 太郎,やまだ たお").list);
eq("点検：抜け・漢字・区切り・重複・同姓同名",[w.some(x=>/ふりがながありません/.test(x)),w.some(x=>/かな以外/.test(x)),w.some(x=>/区切り/.test(x)),w.some(x=>/1 番が2人/.test(x)),w.some(x=>/同じ氏名「山田太郎」が 3 人います（読み方が違います）/.test(x))],[true,true,false,true,true]);
eq("区切りの食い違い",S.check(S.parse("1組,1,田中 一,たなかはじめ").list).some(x=>/区切り/.test(x)),true);
eq("番号の抜け",S.gaps(S.groups(S.parse("1組,1,a,あ\n1組,4,b,い\n1組,2,c,う").list,true)[0]),[3]);
eq("氏名なしの行",S.parse("1組,1,,あ\n1組,2,b,い").bad.length,1);
eq("時間",[S.mmss(6*32),S.mmss(45),S.mmss(120)],["3分12秒","45秒","2分"]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
