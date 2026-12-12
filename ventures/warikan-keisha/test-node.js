// node ventures/warikan-keisha/test-node.js
const W = require("../_shop/warikan-keisha/warikan.js");
let pass = 0, fail = 0;
function eq(n, a, b) { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : " → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); }

const G = W.parseGroups(W.DEFAULT_GROUPS);
eq("区分の読み取り", G.groups.map(g => [g.name, g.mode, g.value]), [["一般", "weight", 1], ["上司・先輩", "weight", 1.5], ["お酒を飲まない", "weight", 0.7], ["途中参加", "weight", 0.5], ["幹事", "fixed", 0]]);
eq("区分の誤り", W.parseGroups("一般：1\nあいう").errors.length, 1);
eq("円で固定", W.parseGroups("学生：2000円").groups[0].mode, "fixed");
const P = W.parsePeople("山田,上司・先輩\n佐藤\n鈴木 お酒を飲まない\n田中,幹事\n高橋,社長", G.groups);
eq("参加者", P.people.map(p => p.group), ["上司・先輩", "一般", "お酒を飲まない", "幹事", "一般"]);
eq("知らない区分", P.unknown, ["高橋,社長"]);
eq("名前に空白", W.parsePeople("山田 太郎", G.groups).people[0].name, "山田 太郎");
eq("切り上げ", W.roundTo(3333.3, 100, "up"), 3400);
eq("四捨五入", W.roundTo(3349, 100, "nearest"), 3300);
eq("切り捨て", W.roundTo(3399, 100, "down"), 3300);

// 合計 30,000 円、一般3人・上司1人・幹事1人（無料）→ 倍率の合計 4.5 → 1人 6,666.6…
const people = [{ name: "A", group: "一般" }, { name: "B", group: "一般" }, { name: "C", group: "一般" }, { name: "D", group: "上司・先輩" }, { name: "E", group: "幹事" }];
let r = W.calc(30000, G.groups, people, { unit: 100, mode: "up" });
eq("一般", r.perGroup["一般"], 6700);
eq("上司", r.perGroup["上司・先輩"], 10000);
eq("集まる額と余り", [r.collected, r.diff], [30100, 100]);
r = W.calc(30000, G.groups, people, { unit: 100, mode: "up", adjustIndex: 4 });
eq("幹事で調整（余りを引けないとマイナス→警告）", [r.people[4].amount, !!r.warn], [-100, true]);
r = W.calc(30000, G.groups, people, { unit: 100, mode: "up", adjustIndex: 3 });
eq("上司で調整", [r.people[3].amount, r.collected, r.diff], [9900, 30000, 0]);
eq("固定が多すぎ", W.calc(1000, W.parseGroups("一般：1\n来賓：固定 2000").groups, [{ name: "x", group: "来賓" }]).ok, false);
eq("全員固定で端数あり", W.calc(5000, W.parseGroups("会員：固定 2000").groups, [{ name: "x", group: "会員" }]).ok, false);
eq("1円単位", W.calc(10000, G.groups, [{ name: "a", group: "一般" }, { name: "b", group: "一般" }, { name: "c", group: "一般" }], { unit: 1, mode: "up" }).perGroup["一般"], 3334);
console.log(`\n${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
