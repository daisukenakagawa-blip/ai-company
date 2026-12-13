// node ventures/kaikei-houkoku/test-node.js
const K = require("../_shop/kaikei-houkoku/kaikei.js");
let pass = 0, fail = 0;
function eq(n, a, b) { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : " → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); }
eq("金額", ["1,000", "1000円", "▲500", "(300)", "", "x"].map(K.num), [1000, 1000, -500, -300, null, null]);
const BOOK = "日付,科目,摘要,収入,支出\n4/1,前年度繰越金,,12000,\n4/20,会費,4月分 20人,40000,\n5/10,事務費,コピー用紙,,1200\n6/1,行事費,夏祭り,,15000\n7/1,会費,追加,\"2,000\",\n8/1,雑収入,預金利息,3,\n9/1,事務費,切手,,840";
let p = K.parse(BOOK);
eq("読み取り", [p.rows.length, p.bad.length, p.rows[1].inc, p.rows[4].inc, p.rows[6].exp], [7, 0, 40000, 2000, 840]);
let r = K.calc(p.rows, "", null);
eq("繰越金を明細から", [r.carry, r.carryFrom], [12000, "rows"]);
eq("収入の科目", r.income.lines.map(x => [x.item, x.actual]), [["会費", 42000], ["雑収入", 3]]);
eq("支出の科目", r.expense.lines.map(x => [x.item, x.actual]), [["事務費", 2040], ["行事費", 15000]]);
eq("合計と次年度繰越", [r.incomeTotal, r.expense.actual, r.next], [54003, 17040, 36963]);
eq("予算なしは差異なし", [r.income.budget, r.expense.diff], [null, null]);
r = K.calc(p.rows, "収入 前年度繰越金 12000\n収入 会費 40000\n収入 雑収入 0\n支出 事務費 3000\n支出 行事費 20000\n支出 予備費 5000", 10000);
eq("繰越金を入力で上書き", [r.carry, r.carryFrom, r.incomeTotal], [10000, "input", 52003]);
eq("予算と差異（収入）", r.income.lines.map(x => [x.item, x.budget, x.diff]), [["会費", 40000, 2000], ["雑収入", 0, 3]]);
eq("予算と差異（支出、予算だけの科目も出す）", r.expense.lines.map(x => [x.item, x.budget, x.actual, x.diff]), [["事務費", 3000, 2040, -960], ["行事費", 20000, 15000, -5000], ["予備費", 5000, 0, -5000]]);
eq("支出合計の予算", [r.expense.budget, r.expense.diff], [28000, -10960]);
r = K.calc(p.rows, "会費：40000\n事務費：3000", null);
eq("区分なしの予算は明細の側へ", [r.income.lines[0].budget, r.expense.lines[0].budget], [40000, 3000]);
eq("予算に無い科目", r.unbudgeted, ["雑収入", "行事費"]);
p = K.parse("日付,収支,科目,金額\n4/1,収入,会費,1000\n4/2,支出,印刷,300\n4/3,?,何か,5");
eq("収支・金額の形", [p.rows.map(x => [x.item, x.inc, x.exp]), p.bad.length], [[["会費", 1000, 0], ["印刷", 0, 300]], 1]);
eq("見出しなし", K.parse("4/1\t会費\t4月\t1000\t\n4/2\t印刷\t\t\t300").rows.map(x => [x.item, x.inc, x.exp]), [["会費", 1000, 0], ["印刷", 0, 300]]);
const csv = K.toCSV(K.calc(K.parse(BOOK).rows, "", null)).split("\r\n");
eq("CSV", [csv[0], csv[1], csv[csv.length - 2]], ["区分,科目,予算,決算,差異", "収入,前年度繰越金,,12000,", ",次年度繰越金,,36963,"]);
console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail ? 1 : 0);
