// node ventures/koden-chou/test-node.js
const K = require("../_shop/koden-chou/koden.js");
let pass = 0, fail = 0;
function eq(n, a, b) { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : " → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); }

eq("金額の読み取り", ["5,000", "5000円", "¥10,000", "1万円", "1万5千円", "3千円", "５０００", "なし", ""].map(K.num), [5000, 5000, 10000, 10000, 15000, 3000, 5000, null, null]);
let p = K.parse("名前,金額,関係,住所\n山田 太郎,5000,会社,東京都千代田区1-1\n\"佐藤, 花子\",\"10,000\",親戚,\n鈴木,,友人,");
eq("見出しあり", [p.header, p.rows.length, p.rows[1].name, p.rows[1].amount, p.rows[2].amount], [true, 3, "佐藤, 花子", 10000, null]);
p = K.parse("山田 太郎\t5000\t会社\t東京都\n佐藤 3000 近所");
eq("見出しなし（タブ・空白）", p.rows.map(r => [r.name, r.amount, r.rel]), [["山田 太郎", 5000, "会社"], ["佐藤", 3000, "近所"]]);
eq("名前の空白を保つ（空白区切り）", K.parse("山田 太郎 1万円 親戚").rows[0].name, "山田 太郎");
eq("価格帯", K.parseTiers("3000, 2000、5000 3000"), [2000, 3000, 5000]);
const T = K.parseTiers(K.DEFAULT_TIERS);
eq("目安以下で一番近い", [K.pickTier(2500, T), K.pickTier(5000, T), K.pickTier(1200, T)], [2000, 5000, 2000]);
eq("一番近い", [K.pickTier(2600, T, "near"), K.pickTier(2500, T, "near")], [3000, 2000]);

// 半返し・当日返しなし
let r = K.calc(K.parse("A 5000\nB 10000\nC 3000\nD なし 親戚").rows, { ratio: 0.5, tiers: T });
eq("合計・件数・平均", [r.total, r.count, r.withAmount, r.noAmount, r.average], [18000, 4, 3, 1, 6000]);
eq("後返しの品", r.list.map(x => x.gift), [2000, 5000, 2000, 0]);
eq("安い香典は一番安い価格帯（当日返しなし）", r.list[2].status, "後返し");
r = K.calc(K.parse("A 5000\nB 10000\nC 3000").rows, { ratio: 0.5, tiers: T });
eq("後返しの件数と予算", [r.need, r.giftBudget, r.tiers], [3, 9000, [{ price: 2000, count: 2 }, { price: 5000, count: 1 }]]);

// 当日返し 2,500円・1万円以下は当日返しで済み
r = K.calc(K.parse("A 5000\nB 10000\nC 30000\nD 50000\nE 20000").rows, { ratio: 0.5, sameDay: 2500, sameDayMax: 10000, tiers: T });
eq("当日返しで済む人", r.list.map(x => x.status), ["当日返しで済み", "当日返しで済み", "後返し", "後返し", "後返し"]);
eq("差額の目安と品", r.list.slice(2).map(x => [x.target, x.gift]), [[12500, 10000], [22500, 20000], [7500, 7000]]);
eq("当日返しの数", r.sameDayBudget, 12500);
// 当日返しあり・上限なし：差額が一番安い価格帯の半分未満なら後返し不要
r = K.calc(K.parse("A 5000\nB 6000").rows, { ratio: 0.5, sameDay: 2000, tiers: T });
eq("差額が小さい", r.list.map(x => [x.target, x.status]), [[500, "当日返しで済み（差額が小さい）"], [1000, "後返し"]]);
eq("3分の1返し", K.calc(K.parse("A 30000").rows, { ratio: 1 / 3, tiers: T }).list[0].gift, 10000);
eq("関係別", K.calc(K.parse("A 5000 会社\nB 3000 会社\nC 10000 親戚").rows, { tiers: T }).rels, [{ rel: "親戚", count: 1, total: 10000 }, { rel: "会社", count: 2, total: 8000 }]);
const csv = K.toCSV(K.calc(K.parse("名前,金額,住所\n\"山田, 太郎\",30000,東京都").rows, { tiers: T }), true);
eq("CSV（後返しのみ・カンマを囲む）", csv.split("\r\n")[1], '"山田, 太郎",,30000,,15000,15000,後返し,,東京都,');
console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail ? 1 : 0);
