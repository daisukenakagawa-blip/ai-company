// 照合の試験：node ventures/nenga-henshin/test-node.js
const H = require("../_shop/nenga-henshin/henshin.js");
let pass = 0, fail = 0; const t = (n, c) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + n); };
const book = [
  H.bookPerson(1, { sei: "山田", mei: "太郎", renmei: "花子・一郎" }),
  H.bookPerson(2, { name: "髙橋 美咲" }),
  H.bookPerson(3, { name: "佐藤 健" }),
  H.bookPerson(4, { name: "鈴木 一郎" }),
  H.bookPerson(5, { name: "渡邊 誠" }),
];
const recv = ["山田花子 様", "高橋美咲", "佐藤 裕子", "田中 次郎", "渡辺 誠さん", "", "ヤマダ太郎"];
const r = H.match(book, recv);
t("連名の家族（山田花子）は住所録の山田太郎と一致", r.both.some(x => x.line.startsWith("山田花子") && x.people.includes("山田 太郎")));
t("旧字（髙橋↔高橋）は一致し、表記ゆれの印が付く", r.both.some(x => x.line === "高橋美咲" && x.yure));
t("名字だけ同じ（佐藤裕子）は要確認", r.unsure.some(x => x.line === "佐藤 裕子" && x.candidates.includes("佐藤 健")));
t("住所録に無い人（田中次郎）は返信が必要", r.needReply.some(x => x.line === "田中 次郎"));
t("渡邊↔渡辺・敬称さん を除いて一致", r.both.some(x => x.line.startsWith("渡辺")));
t("出したのに届いていない：鈴木一郎・佐藤健", r.notReceived.map(p => p.name).sort().join() === ["佐藤 健", "鈴木 一郎"].sort().join());
t("空行は無視", r.both.length + r.unsure.length + r.needReply.length === 6);
t("カタカナの名前は要確認か返信（漢字の住所録とは一致させない）", r.unsure.concat(r.needReply).some(x => x.line === "ヤマダ太郎"));
t("連名の区切り：山田太郎・花子 → 山田花子も候補", H.splitReceived("山田太郎・花子", ["山田"]).names.includes("やまだ花子".replace("やまだ", "山田")));
t("敬称を何重でも除く", H.key("山田家ご一同様") === "山田家" && H.key("佐藤先生") === "佐藤");
const g = H.guessColumns(["氏名", "郵便番号", "住所", "連名", "今年送付"]);
t("見出しから列を推定", g.name === 0 && g.renmei === 3 && g.sent === 4 && g.sei === -1);
t("送付の印：○は真、×・喪中は偽", H.truthy("○") && !H.truthy("×") && !H.truthy("喪中") && !H.truthy(""));
t("CSV の往復", JSON.stringify(H.parseCsv(H.toCsv([["a,b", 'x"y'], ["1", "2"]]).slice(1))) === JSON.stringify([["a,b", 'x"y'], ["1", "2"]]));
const sj = new Uint8Array([0x8e, 0x52, 0x93, 0x63]); // 山田（Shift_JIS）
t("Shift_JIS の CSV を読める", H.decodeBytes(sj.buffer) === "山田");
t("保存用の名前：敬称だけ除き空白は残す", H.displayName("小林家ご一同様") === "小林家" && H.displayName("佐藤 裕子 様") === "佐藤 裕子");
t("連名の一致に字の違いの印を付けない", r.both.some(x => x.line.startsWith("山田花子") && !x.yure));
t("渡邊↔渡辺は字の違いあり", r.both.some(x => x.line.startsWith("渡辺") && x.yure));
// お年玉くじ（12/15）
const L = ["山田太郎・花子 123456", "高橋 12組 004567", "佐藤一郎", "鈴木 番号:654321"].map(H.splitLotto);
t("番号を名前から分ける", JSON.stringify(L.map(x => [x.name, x.number])) === JSON.stringify([["山田太郎・花子", "123456"], ["高橋", "004567"], ["佐藤一郎", ""], ["鈴木", "654321"]]));
const LR = H.checkLotto(L, "1等 123456\n2等 4567\n3等 21 99\n読めない");
t("当選の照合（下の桁）", JSON.stringify(LR.hits.map(x => [x.no, x.label])) === JSON.stringify([[1, "1等"], [2, "2等"], [4, "3等"]]) && LR.noNum === 1 && LR.bad.length === 1);
t("番号つきでも名前の照合は同じ", H.match([H.bookPerson(1, { name: "高橋 一郎" })], [H.splitLotto("高橋一郎 様 123456").name]).both.length === 1);
console.log(`${pass} PASS / ${fail} FAIL`); process.exit(fail ? 1 : 0);
