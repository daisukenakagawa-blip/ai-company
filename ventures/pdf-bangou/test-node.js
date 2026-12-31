// node ventures/pdf-bangou/test-node.js
const B = require("../_shop/pdf-bangou/core.js"), K = require("../_shop/pdf-bangou/range.js"), assert = require("assert");
let n = 0; function t(name, f) { f(); n++; console.log("PASS", name); }
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + " != " + b);
t("書き方", () => { assert.strictEqual(B.label("slash", 3, 12), "3 / 12"); assert.strictEqual(B.label("dash", 1), "- 1 -"); assert.strictEqual(B.label("pageof", 2, 5, "資料1-"), "資料1-2 / 5 ページ"); assert.strictEqual(B.label("x", 4), "4"); });
t("番号：そのまま", () => { const p = B.plan([3], {}); assert.deepStrictEqual(p[0].map(x => x.n), [1, 2, 3]); assert.strictEqual(p[0][0].N, 3); });
t("番号：表紙を飛ばす（数えない）", () => { const p = B.plan([4], { skip: 1 }); assert.strictEqual(p[0][0], null); assert.deepStrictEqual(p[0].slice(1).map(x => x.n), [1, 2, 3]); assert.strictEqual(p[0][1].N, 3); });
t("番号：表紙を飛ばす（数える）", () => { const p = B.plan([4], { skip: 1, countSkip: true }); assert.strictEqual(p[0][0], null); assert.deepStrictEqual(p[0].slice(1).map(x => x.n), [2, 3, 4]); assert.strictEqual(p[0][1].N, 4); });
t("番号：最初の番号", () => { const p = B.plan([2], { start: 11 }); assert.deepStrictEqual(p[0].map(x => x.n), [11, 12]); assert.strictEqual(p[0][0].N, 12); });
t("番号：通し番号", () => { const p = B.plan([2, 3], { cont: true, skip: 1 }); assert.deepStrictEqual(p.map(f => f.map(x => x && x.n)), [[null, 1], [null, 2, 3]]); assert.strictEqual(p[1][2].N, 3); });
t("番号：ファイルごと", () => { const p = B.plan([2, 3], {}); assert.deepStrictEqual(p[1].map(x => x.n), [1, 2, 3]); assert.strictEqual(p[0][1].N, 2); });
t("番号：桁", () => { const p = B.plan([2], { digits: 3 }); assert.strictEqual(p[0][1].n, "002"); assert.strictEqual(p[0][1].N, "002"); });
const A4 = { x: 0, y: 0, w: 595, h: 842 };
t("位置：回転なし", () => { let p = B.place(A4, 0, 20, 10, "bc", 28, 0); near(p.x, 287.5); near(p.y, 28); assert.strictEqual(p.rotate, 0); p = B.place(A4, 0, 20, 10, "tr", 10, 0); near(p.x, 565); near(p.y, 822); });
t("位置：箱のずれ（CropBox）", () => { const p = B.place({ x: 100, y: 50, w: 595, h: 842 }, 0, 20, 10, "bl", 10, 0); near(p.x, 110); near(p.y, 60); });
// 回転したページ：見た目の座標に戻して確かめる
function toVisual(box, rot, x, y) { x -= box.x; y -= box.y; if (rot === 0) return [x, y]; if (rot === 90) return [y, box.w - x]; if (rot === 180) return [box.w - x, box.h - y]; return [box.h - y, x]; }
[90, 180, 270].forEach(r => t("位置：回転 " + r, () => {
  const p = B.place(A4, r, 20, 10, "br", 10, 0), v = toVisual(A4, r, p.x, p.y), W = r % 180 ? 842 : 595;
  near(v[0], W - 10 - 20); near(v[1], 10); assert.strictEqual(p.rotate, r);
}));
t("位置：斜め 45° の中心", () => {
  const p = B.place(A4, 0, 100, 20, "c", 0, 45), a = Math.PI / 4;
  near(p.x + 50 * Math.cos(a) - 10 * Math.sin(a), 297.5); near(p.y + 50 * Math.sin(a) + 10 * Math.cos(a), 421); assert.strictEqual(p.rotate, 45);
});
t("対角線の角度", () => { near(B.diagAngle(A4, 0), Math.atan2(842, 595) * 180 / Math.PI); near(B.diagAngle(A4, 90), Math.atan2(595, 842) * 180 / Math.PI); });
t("半角だけか", () => { assert.ok(B.ascii("1 / 10")); assert.ok(!B.ascii("1 ページ")); assert.ok(!B.ascii("社外秘")); });
t("スタンプのページ", () => { assert.deepStrictEqual(B.stampPages(3, "all").pages, [0, 1, 2]); assert.deepStrictEqual(B.stampPages(3, "first").pages, [0]); assert.deepStrictEqual(B.stampPages(5, "range", "2, 4-", K.parseRange).pages, [1, 3, 4]); });
console.log(n, "PASS");
