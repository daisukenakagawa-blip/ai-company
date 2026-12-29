// node ventures/dageki-seiseki/test-node.js
const D = require("../_shop/dageki-seiseki/core.js"), C = require("../_factory/common.js");
let pass = 0, fail = 0; function eq(n, a, b) { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : " → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); }
const T = "日付,相手,背番号,名前,打数,安打,二塁打,三塁打,本塁打,打点,得点,四球,死球,犠打,犠飛,三振,盗塁\n1/11,北,1,山田 太郎,3,2,1,0,0,1,1,0,0,0,0,0,1\n1/11,北,2,佐藤 次郎,2,0,0,0,0,0,0,1,1,1,0,1,0\n1/18,南,1,山田　太郎,4,2,0,0,1,3,2,1,0,0,1,1,2\n1/18,南,3,鈴木 花子,3,1,0,1,0,0,1,0,0,0,0,0,0";
const P = D.parse(C.parseTable(T));
const y = P.players[0];
eq("同じ名前（空白の違い）を1人に", P.players.map(p => p.name), ["山田 太郎", "佐藤 次郎", "鈴木 花子"]);
eq("通算", [y.g, y.ab, y.h, y.d2, y.hr, y.rbi, y.r, y.bb, y.sf, y.sb], [2, 7, 4, 1, 1, 4, 3, 1, 1, 3]);
eq("打席（列なし→計算）", [y.pa, P.players[1].pa], [9, 5]);
eq("塁打", y.tb, 4 + 1 + 3);
eq("打率・出塁率・長打率", [D.rate(y.avg), D.rate(y.obp), D.rate(y.slg)], [".571", ".556", "1.143"]);
eq("打数0の打率は −", D.rate(D.parse(C.parseTable("名前,打数,安打,四球\nA,0,0,2")).players[0].avg), "−");
eq("チームの試合数", P.games, 2);
eq("規定打席", [D.qualify(2, 2), D.qualify(5, 3.1), D.qualify(5, 0), D.qualify(null, 2)], [4, 15, 0, 0]);
const T2 = D.titles(P.players, 4);
eq("タイトル（規定4：佐藤5・鈴木3）", T2.map(t => t.label + ":" + t.names.join("・") + ":" + t.value), ["首位打者（打率）:山田 太郎:.571", "最多安打:山田 太郎:4", "本塁打:山田 太郎:1", "打点:山田 太郎:4", "盗塁:山田 太郎:3", "得点:山田 太郎:3", "最高出塁率:山田 太郎:.556"]);
const tie = D.parse(C.parseTable("名前,打数,安打,盗塁\nA,4,2,3\nB,4,2,3\nC,4,1,0"));
eq("同じ記録はみな1位", D.titles(tie.players, 0).map(t => t.names.join("・")), ["A・B", "A・B", "A・B", "A・B"]);
eq("並べ方：打率（規定に届かない人は後ろ）", D.sort(P.players, "avg", 4).map(p => p.name), ["山田 太郎", "佐藤 次郎", "鈴木 花子"]);
eq("並べ方：背番号", D.sort(P.players, "no", 0).map(p => p.no), ["1", "2", "3"]);
const W = D.parse(C.parseTable("名前,打数,安打,二塁打,本塁打\nA,2,3,0,0\nB,4,1,1,1\nC,x,1,0,0"));
eq("食い違いと数でない値の注意", W.warn.length, 4);
const S = D.parse(C.parseTable("選手,試合数,AB,H,2B,HR,RBI,BB,SB\nA,10,30,12,3,2,9,5,4"));
eq("英字の見出し・シーズン合計", [S.players[0].g, S.players[0].ab, S.players[0].h, S.players[0].hr, S.players[0].sb, D.rate(S.players[0].avg)], [10, 30, 12, 2, 4, ".400"]);
eq("名前の列なし", D.parse(C.parseTable("打数,安打\n3,1")).warn.length, 1);
const tm = D.team(P.players); eq("チーム合計", [tm.ab, tm.h, D.rate(tm.avg)], [12, 5, ".417"]);
console.log(pass + " PASS / " + fail + " FAIL"); process.exit(fail ? 1 : 0);
