// node ventures/meisai-shukei/test-node.js
const M = require("../_shop/meisai-shukei/meisai.js");
let pass = 0, fail = 0;
function eq(name, a, b) { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + name + (ok ? "" : " → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); }

eq("日付 2026/11/03", M.parseDate("2026/11/03"), "2026-11-03");
eq("日付 2026年1月5日", M.parseDate("2026年1月5日"), "2026-01-05");
eq("日付 20261231", M.parseDate("20261231"), "2026-12-31");
eq("年なしの日付：1月に読んだ12月は前の年", [M.parseDate("12/25",{y:2027,m:1}), M.parseDate("1/5",{y:2027,m:1}), M.parseDate("12/25",{y:2026,m:12}), M.parseDate("12/25",2026)], ["2026-12-25","2027-01-05","2026-12-25","2026-12-25"]);
eq("日付 26/02/01", M.parseDate("26/02/01"), "2026-02-01");
eq("日付 年なし", M.parseDate("11/03", 2026), "2026-11-03");
eq("日付 読めない", M.parseDate("合計"), "");
eq("金額 1,234", M.parseAmount("1,234"), 1234);
eq("金額 ¥ 円", M.parseAmount("￥2,000円"), 2000);
eq("金額 ▲", M.parseAmount("▲500"), -500);
eq("金額 全角", M.parseAmount("１２３"), 123);
eq("金額 空", M.parseAmount(""), null);

// カードの明細（先頭に案内の行があり、その下に見出し）
const card = M.parseCsv("お客様名,テスト様\nカード,****\n利用日,利用店名・商品名,利用者,支払方法,利用金額,手数料,支払総額\n2026/11/01,ABCスーパー 駅前店,本人,1回払い,\"3,210\",0,\"3,210\"\n2026/11/02,カフェ モカ,本人,1回払い,640,0,640\n2026/12/03,東都電力,本人,1回払い,\"8,000\",0,\"8,000\"\n2026/12/05,ABCスーパー 駅前店,本人,1回払い,-500,0,-500\n2026/12/06,ふしぎ商店,本人,1回払い,1200,0,1200\n");
const h = M.findHeader(card);
eq("見出しの行", h, 2);
const g = M.guessColumns(card, h);
eq("列の推定", [g.date, g.desc, g.amount], [0, 1, 4]);
const ex = M.extract(card, g, { headerIdx: h, file: "a.csv" });
eq("明細の件数", ex.items.length, 5);
const rules = M.parseRules(M.DEFAULT_RULES);
const s = M.summarize(ex.items, rules);
eq("月", s.months, ["2026-11", "2026-12"]);
eq("合計（返品を差し引く）", s.total, 12550);
eq("食費", s.grid.find(x => x.cat === "食費").byMonth, [3210, -500]);
eq("未分類", s.uncategorized.map(u => [u.key, u.amount]), [["ふしぎ商店", 1200]]);
eq("月の合計", s.monthTotals, [3850, 8700]);

// 見出しの無い明細（日付・店・金額の3列）
const nohead = M.parseCsv("2026/10/01,コンビニA,300\n2026/10/02,ガソリンスタンド,4500\n2026/10/03,本の店,1500\n");
const h2 = M.findHeader(nohead); eq("見出しなし", h2, -1);
const g2 = M.guessColumns(nohead, h2); eq("見出しなしの列", [g2.date, g2.desc, g2.amount], [0, 1, 2]);

// 銀行（出金・入金の列）。入金は既定で入れない
const bank = M.parseCsv("日付,摘要,お引出し,お預入れ,残高\n2026/11/25,給与,,300000,350000\n2026/11/26,カード,50000,,300000\n2026/11/27,ガス料金,4000,,296000\n");
const hb = M.findHeader(bank), gb = M.guessColumns(bank, hb);
eq("銀行の列", [gb.date, gb.desc, gb.amount, gb.income], [0, 1, 2, 3]);
const eb = M.extract(bank, gb, { headerIdx: hb });
eq("銀行：入金は除く", [eb.items.length, eb.income], [2, 1]);
eq("銀行：入金を差し引く", M.extract(bank, gb, { headerIdx: hb, incomeMode: "subtract" }).items.map(x => x.amount), [-300000, 50000, 4000]);

// 決まりを足す
const r2 = M.addRule(rules, "趣味", "ふしぎ商店");
eq("決まりを足す", M.categorize("ふしぎ商店 本店", r2), "趣味");
eq("既存の費目に足す", M.categorize("モカ珈琲", M.addRule(rules, "外食", "モカ")), "外食");
eq("決まりの書き戻し", M.parseRules(M.rulesToText(r2)).length, rules.length + 1);
eq("キーワード", M.keywordOf("ABCスーパー 駅前店 0123"), "ABCスーパー");

// 別々のファイルの同じ明細
const a = [{ date: "2026-11-01", desc: "X", amount: 100, file: "1" }, { date: "2026-11-01", desc: "X", amount: 100, file: "1" }, { date: "2026-11-01", desc: "X", amount: 100, file: "2" }];
eq("ファイルをまたぐ重複", M.crossFileDuplicates(a).length, 1);

// Shift_JIS
const sj = new Uint8Array([0x93, 0xfa, 0x95, 0x74]); // 日付
eq("Shift_JIS", M.decodeBytes(sj.buffer), "日付");
console.log(`\n${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
