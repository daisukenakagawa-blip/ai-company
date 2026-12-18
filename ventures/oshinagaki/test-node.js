const S=require("../_shop/oshinagaki/core.js");
let pass=0,fail=0;function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);ok?pass++:fail++;console.log((ok?"PASS ":"FAIL ")+n+(ok?"":" → "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)));}
let r=S.parse("品名,値段\n【焼き物】\n焼き鳥,780,五本\nほっけ，６８０円\n# 飲み物\n生ビール,¥550\nまぐろ,時価\n刺身,12OO\n,300");
eq("見出し・全角・円・¥・時価",r.items.map(x=>x.head?["h",x.head]:[x.name,x.v,x.raw,x.note,x.sec]),[["h","焼き物"],["焼き鳥",780,"","五本","焼き物"],["ほっけ",680,"","","焼き物"],["h","飲み物"],["生ビール",550,"","","飲み物"],["まぐろ",null,"時価","","飲み物"],["刺身",null,"12OO","","飲み物"]]);
eq("読めない値段と品名の無い行を知らせる",[r.bad.length,r.count],[2,5]);
eq("税込の計算（10%・8%・端数）",[S.tax(780,10,"floor"),S.tax(455,10,"floor"),S.tax(455,10,"round"),S.tax(455,10,"ceil"),S.tax(455,8,"floor"),S.tax(500,0)],[858,500,501,501,491,500]);
eq("税込：小数の誤差で1円ずれない（100×1.1=110）",[S.tax(100,10,"ceil"),S.tax(1000,8,"ceil")],[110,1080]);
eq("値段の書き方",[S.price({v:780},true,"kanji"),S.price({v:1280},true,"kanji"),S.price({v:780},true,"num"),S.price({v:12800},false,"yen"),S.price({v:12800},false,""),S.price({v:null,raw:"時価"},true)],["七百八十円","千二百八十円","７８０円","¥12,800","12,800円","時価"]);
eq("長い品名の分け方（空白で）",[S.cols("焼き鳥　盛り合わせ",8),S.cols("ほっけの開き",8),S.cols("季節の野菜の天ぷら盛り合わせ",8)],[["焼き鳥","盛り合わせ"],["ほっけの開き"],["季節の野菜の天","ぷら盛り合わせ"]]);
console.log(pass+" PASS / "+fail+" FAIL");if(fail)process.exit(1);
