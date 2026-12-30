// node ventures/bunshu-jisu/test-node.js
const B = require("../_shop/bunshu-jisu/core.js"), assert = require("assert");
let n = 0; function t(name, f) { f(); n++; console.log("PASS", name); }
t("切り分け：■・【】・題名", () => {
  const s = B.split("メモ\n■ 見本 花子\n題名：六年間の思い出\n\n　ぼくは。\n\n■見本 太郎\nわたしは\n【例田 一郎】\n題：夢\n本文");
  assert.strictEqual(s.list.length, 3); assert.strictEqual(s.before, 1);
  assert.deepStrictEqual([s.list[0].name, s.list[0].title, s.list[0].body], ["見本 花子", "六年間の思い出", "　ぼくは。"]);
  assert.strictEqual(s.list[1].title, ""); assert.strictEqual(s.list[2].title, "夢"); assert.strictEqual(s.list[2].body, "本文");
});
t("流し込み：20字で折り返し・段落は新しい行・空行も1行", () => {
  const f = B.flow("あ".repeat(45) + "\n\nい", { cols: 20 });
  assert.strictEqual(f.rows.length, 5); assert.deepStrictEqual(f.rows.map(r => r.length), [20, 20, 5, 0, 1]); assert.strictEqual(f.chars, 46);
});
t("行頭の句読点はぶら下げ（行が増えない）・切ると増える", () => {
  const s = "あ".repeat(20) + "。い";
  assert.strictEqual(B.flow(s, { cols: 20 }).rows.length, 2); assert.strictEqual(B.flow(s, { cols: 20 }).rows[0].length, 21);
  assert.strictEqual(B.flow("あ".repeat(20) + "。", { cols: 20 }).rows.length, 1);
  assert.deepStrictEqual(B.flow(s, { cols: 20, hang: false }).rows.map(r => r.length), [20, 2]);
});
t("「。」」は1マス・半角英数字は2字で1マス", () => {
  assert.deepStrictEqual(B.flow("「はい。」", { cols: 20 }).rows[0], ["「", "は", "い", "。」"]);
  assert.strictEqual(B.flow("2026年", { cols: 20 }).rows[0].length, 3); assert.strictEqual(B.flow("2026年", { cols: 20, halfPair: false }).rows[0].length, 5);
  assert.strictEqual(B.flow("ABC", { cols: 20 }).rows[0].length, 2);
});
t("注意：半角カナ・丸数字・かっこ・句読点・半角！？", () => {
  const w = B.notes("ｶﾀｶﾅ①「あ。。『い』(う)!");
  assert.ok(w.some(x => /半角カタカナ/.test(x))); assert.ok(w.some(x => /丸数字/.test(x) && /①/.test(x))); assert.ok(w.some(x => /「」」が 0/.test(x) || /「「」が 1 個/.test(x)));
  assert.ok(w.some(x => /続いて/.test(x))); assert.ok(w.some(x => /半角の「!」/.test(x))); assert.strictEqual(B.notes("「はい。」と言った。").length, 0);
});
t("判定：上限（枚数×行数）・下限・題名と名前の行・空", () => {
  const o = { cols: 20, lines: 20, sheets: 2, minRate: 0.8, headLines: 2 };
  const big = B.check({ name: "a", title: "t", body: "あ".repeat(20 * 39) }, o); assert.strictEqual(big.lines, 41); assert.strictEqual(big.status, "多い"); assert.strictEqual(big.diff, 1);
  const ok = B.check({ name: "a", title: "t", body: "あ".repeat(20 * 38) }, o); assert.strictEqual(ok.status, "OK"); assert.strictEqual(ok.sheets, 2); assert.strictEqual(ok.sheetsUp, 2);
  const few = B.check({ name: "a", title: "t", body: "あ".repeat(20 * 29) }, o); assert.strictEqual(few.status, "少ない"); assert.strictEqual(few.diff, 1);
  assert.strictEqual(B.check({ name: "a", title: "", body: "　" }, o).status, "空");
  assert.ok(B.check({ name: "a", title: "", body: "あ" }, { needTitle: true }).notes.includes("題名がありません"));
});
t("名簿の読み取りと突き合わせ（未提出・重複・1文字違い）", () => {
  const ros = B.roster("氏名\n6年1組,1,見本 花子\n見本 太郎\n例田　一郎\n試田 健\n");
  assert.deepStrictEqual(ros.map(x => x.name), ["見本 花子", "見本 太郎", "例田　一郎", "試田 健"]);
  const m = B.match([{ name: "見本花子" }, { name: "見本 太朗" }, { name: "例田 一郎" }, { name: "例田一郎" }, { name: "別人 名前" }], ros);
  assert.deepStrictEqual(m.missing, ["見本 太郎", "試田 健"]); assert.deepStrictEqual(m.dup, ["例田一郎"]);
  assert.deepStrictEqual(m.unknown, ["見本 太朗", "別人 名前"]); assert.deepStrictEqual(m.candidates, { "見本 太朗": ["見本 太郎"] });
  assert.ok(B.near1("あいう", "あう")); assert.ok(!B.near1("あいう", "うあい"));
});
t("順：名簿の順（名簿にない人は後ろ・原稿の順のまま）", () => {
  const ros = B.roster("C\nA\nB"); const r = B.order([{ name: "A" }, { name: "X" }, { name: "B" }, { name: "C" }, { name: "Y" }], ros, "roster");
  assert.deepStrictEqual(r.map(x => x.name), ["C", "A", "B", "X", "Y"]); assert.deepStrictEqual(B.order([{ name: "A" }], ros, "input").map(x => x.name), ["A"]);
});
t("ページの割り付け：切り上げ・最低ページ・見開き", () => {
  const a = B.assign([{ lines: 40 }, { lines: 41 }, { lines: 5 }], { pageLines: 40, start: 3 });
  assert.deepStrictEqual(a.map(x => [x.from, x.to]), [[3, 3], [4, 5], [6, 6]]);
  const e = B.assign([{ lines: 10 }, { lines: 10 }], { pageLines: 40, start: 1, even: true, minPages: 2 });
  assert.deepStrictEqual(e.map(x => [x.from, x.to, x.blankBefore]), [[2, 3, 1], [4, 5, 0]]);
});
t("CSV：BOM・カンマと引用符", () => { assert.strictEqual(B.toCSV([["a,b", 'c"d'], [1, 2]]), '\uFEFF"a,b","c""d"\r\n1,2\r\n'); });
console.log(n, "PASS");
