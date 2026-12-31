// node ventures/shoumei-shashin/test-node.js
const P = require("../_shop/shoumei-shashin/core.js"), assert = require("assert");
let n = 0; function t(name, f) { f(); n++; console.log("PASS", name); }
const L = P.find(P.PAPERS, "L");
t("画素数", () => { assert.strictEqual(P.px(30, 300), 354); assert.strictEqual(P.px(40, 300), 472); assert.strictEqual(P.px(89, 300), 1051); assert.strictEqual(P.px(127, 300), 1500); });
t("L判に 30×40", () => { const r = P.layout(L, 30, 40, 2, 3); console.log("  ", r.cols, r.rows, r.pw, r.ph); assert.ok(r.n >= 4); r.cells.forEach(c => { assert.ok(c.x >= 3 - 1e-9 && c.y >= 3 - 1e-9 && c.x + 30 <= r.pw - 3 + 1e-9 && c.y + 40 <= r.ph - 3 + 1e-9); }); });
t("並べた写真が重ならない", () => { const r = P.layout(P.find(P.PAPERS, "A4"), 35, 45, 2, 3); for (let i = 0; i < r.cells.length; i++) for (let j = i + 1; j < r.cells.length; j++) { const a = r.cells[i], b = r.cells[j]; assert.ok(Math.abs(a.x - b.x) >= 35 + 2 - 1e-9 || Math.abs(a.y - b.y) >= 45 + 2 - 1e-9); } console.log("   A4 35x45", r.n); });
t("入らない大きさ", () => { assert.strictEqual(P.layout(L, 100, 150, 2, 3).n, 0); });
t("枚数の表", () => { ["30x40", "35x45", "24x30", "51x51"].forEach(id => { const s = P.find(P.SIZES, id); console.log("  ", id, P.PAPERS.map(p => p.id + ":" + P.layout(p, s.w, s.h, 2, 3).n).join(" ")); }); });
t("覆う倍率", () => { assert.strictEqual(P.cover(900, 1200, 300, 400), 1 / 3); assert.strictEqual(P.cover(1200, 900, 300, 400), 400 / 900); });
t("明るさ・コントラスト", () => { const d = new Uint8ClampedArray([100, 100, 100, 255]); P.adjust(d, 10, 0); assert.strictEqual(d[0], 126); assert.strictEqual(d[3], 255); const e = new Uint8ClampedArray([200, 50, 128, 255]); P.adjust(e, 0, 0); assert.deepStrictEqual([...e], [200, 50, 128, 255]); });
t("目安の線", () => { const g = P.guides(P.find(P.SIZES, "35x45")); assert.ok(g.top < g.chin && g.chin < 1); });
console.log(n, "PASS");
