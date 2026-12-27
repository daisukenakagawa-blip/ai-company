// node ventures/shoujou/test-node.js
const S = require("../_shop/shoujou/shoujou.js");
let pass = 0, fail = 0;
function eq(n, a, b) { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : " → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); }
eq("漢数字", ["1", "10", "15", "20", "100", "111", "2026", "0", "12345", "007"].map(S.intKanji), ["一", "十", "十五", "二十", "百", "百十一", "二千二十六", "〇", "一二三四五", "七"]);
eq("文の漢数字", S.toKanji("第15回 100m 12.34秒 令和８年3月20日"), "第十五回 百m 十二・三四秒 令和八年三月二十日");
let r = S.parseRoster("氏名,種目,順位\n山田 太郎,100m走,第1位\n\n\"佐藤,花子\",走り幅跳び,第2位\n,空行,x");
eq("名簿（見出しあり）", [r.rows.length, r.rows[0]["氏名"], r.rows[1]["氏名"], r.rows[1]["種目"]], [2, "山田 太郎", "佐藤,花子", "走り幅跳び"]);
r = S.parseRoster("山田太郎\t3年\n鈴木一郎\t2年");
eq("名簿（見出しなし・タブ）", [r.hasHeader, r.rows.length, r.rows[1]["氏名"], r.rows[1]["列2"]], [false, 2, "鈴木一郎", "2年"]);
let miss = [];
eq("差し込み", S.fill("{種目}　{順位}｛賞｝", { 種目: "100m走", 順位: "第1位" }, miss), "100m走　第1位");
eq("無い見出し", miss, ["賞"]);
eq("名前の大きさ", [S.fitSize("山田太郎", 20, 150, 8), S.fitSize("ジョン・スミス・ウィリアムズ", 20, 150, 8), S.fitSize("あ".repeat(40), 20, 150, 8)], [20, 9.6, 8]);
const sh = S.sheet({ 氏名: "山田 太郎", 種目: "100m走", 順位: "第1位" }, { title: "賞状", head: "{種目}\n{順位}", body: "第3回大会において", honor: "殿", date: "令和8年3月20日", giver: "○○会\n会長 鈴木一郎", vertical: true, kanji: true }, []);
eq("1枚分（縦書き・漢数字）", [sh.head, sh.body, sh.date, sh.giver], [["百m走", "第一位"], "第三回大会において", "令和八年三月二十日", ["○○会", "会長 鈴木一郎"]]);
const sh2 = S.sheet({ 氏名: "A" }, { title: "賞状", head: "{種目}", body: "第3回", vertical: false, kanji: true, date: "2026年" }, []);
eq("横書きは数字のまま・空の頭書は省く", [sh2.head, sh2.body, sh2.date], [[], "第3回", "2026年"]);
eq("用紙", [S.sheetSize("A4", true), S.sheetSize("B5", false)], [{ w: 297, h: 210 }, { w: 182, h: 257 }]);
const rb = S.parseRoster("名前,賞,チーム,成績\n例 三郎,優勝,B,620（1位）\n例 夏子,ハイゲーム 女性の部,C,151");
const pb = S.PRESETS["ボウリング大会の入賞"], shb = S.sheet(rb.rows[1], Object.assign({ date: "令和9年1月16日", giver: "", vertical: true, kanji: true }, pb), []);
eq("ボウリング大会の賞の一覧 CSV を読む", [rb.rows.length, shb.head, shb.name || rb.rows[1]["氏名"]], [2, ["ハイゲーム 女性の部"], "例 夏子"]);
console.log(pass + " PASS / " + fail + " FAIL"); if (fail) process.exit(1);
