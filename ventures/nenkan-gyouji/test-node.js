// node ventures/nenkan-gyouji/test-node.js
const G = require("../_shop/nenkan-gyouji/gyouji.js");
let pass = 0, fail = 0;
function eq(n, a, b) { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : " → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); }
eq("年度の月", G.monthsOf(2027, 4).map(m => m.m), [4,5,6,7,8,9,10,11,12,1,2,3]);
eq("1月は翌年", G.monthsOf(2027, 4)[9].y, 2028);
const ev = G.parseEvents("4/6 始業式\n4/7、入学式\n2027/5/20 運動会\n7/21〜8/31 夏休み\n1/8(金) 3学期始業式\nあいう\n2/30 存在しない", 2027, 4);
eq("読めた行事", ev.events.length, 5);
eq("読めない行", ev.bad.length, 2);
const m = G.build(2027, 4, ev.events);
eq("4/6", m.rows[5][0].events.map(e => e.title), ["始業式"]);
eq("曜日 2027/4/6", m.rows[5][0].wd, "火");
eq("祝日 4/29", m.rows[28][0].holiday, "昭和の日");
eq("4/31 なし", m.rows[30][0].exists, false);
eq("夏休みの初日", m.rows[20][3].events[0].title, "夏休み（〜8/31）");
eq("夏休みの続き", m.rows[0][4].events[0].title, "｜");
eq("1/8 は2028年", m.rows[7][9].events[0].title, "3学期始業式");
eq("月ごとの件数", m.counts.slice(0, 5), [2, 1, 0, 1, 0]);
eq("1月始まり", G.build(2027, 1, []).months[0].m, 1);
eq("期間外", G.build(2027, 4, G.parseEvents("2026/4/1 前の年", 2027, 4).events).outside, 1);
eq("2月29日（2028 はうるう年）", G.build(2027, 4, []).rows[28][10].exists, true);
eq("CSV の行数（365＋見出し、2027年度は366日）", G.toCsvRows(G.build(2027, 4, [])).length, 367);
console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(fail ? 1 : 0);
