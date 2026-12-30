// node ventures/gazou-pdf/test-node.js
const K = require("../_shop/gazou-pdf/core.js"), assert = require("assert");
let n = 0; function t(name, f) { f(); n++; console.log("PASS", name); }
const near = (a, b, e = 0.05) => assert.ok(Math.abs(a - b) < e, a + " != " + b);
const A4W = 210 * K.PT, A4H = 297 * K.PT;
t("縦長の写真：A4 縦・余白10mm・全体を収める・中央", () => {
  const p = K.place(3000, 4000, 0, { size: "a4", orient: "auto", margin: 10, fill: "contain" });
  near(p.pw, A4W); near(p.ph, A4H); near(p.w, 190 * K.PT);   // 幅で決まる（190/3000 < 277/4000）
  near(p.h, 190 * 4 / 3 * K.PT); near(p.x, 10 * K.PT); near(p.y, (297 - 190 * 4 / 3) / 2 * K.PT);
});
t("横長の画像：自動で A4 横、すべて縦置きなら縦", () => {
  const a = K.place(1600, 900, 0, { size: "a4", margin: 0 }); near(a.pw, A4H); near(a.ph, A4W);
  const b = K.place(1600, 900, 0, { size: "a4", orient: "portrait", margin: 0 }); near(b.pw, A4W); near(b.w, A4W);
  const c = K.place(900, 1600, 0, { size: "b5", orient: "landscape", margin: 0 }); near(c.pw, 257 * K.PT); near(c.ph, 182 * K.PT);
});
t("回転 90° で縦横が入れ替わる", () => {
  const p = K.place(1600, 900, 90, { size: "a4", margin: 0 }); near(p.pw, A4W); near(p.ph, A4H);
  assert.deepStrictEqual(K.rotated(10, 20, 270), [20, 10]); assert.deepStrictEqual(K.rotated(10, 20, 180), [10, 20]);
});
t("用紙いっぱい（cover）は用紙より大きく、中央", () => {
  const p = K.place(1000, 1000, 0, { size: "a4", margin: 0, fill: "cover" });
  near(p.h, A4H); near(p.w, A4H); near(p.x, (A4W - A4H) / 2); near(p.y, 0);
});
t("画像の縦横比のまま：長い辺 297mm＋余白", () => {
  const p = K.place(2000, 1000, 0, { size: "fit", margin: 5 }); near(p.pw, 307 * K.PT); near(p.ph, (148.5 + 10) * K.PT); near(p.x, 5 * K.PT);
  const q = K.place(1000, 3000, 0, { size: "fit", margin: 0 }); near(q.ph, 297 * K.PT); near(q.pw, 99 * K.PT);
});
t("はがき・レター・A3・A5", () => {
  near(K.place(100, 148, 0, { size: "hagaki", margin: 0 }).pw, 100 * K.PT); near(K.place(8, 11, 0, { size: "letter", margin: 0 }).pw, 612, 0.1);
  near(K.place(1, 2, 0, { size: "a3" }).ph, 420 * K.PT); near(K.place(1, 2, 0, { size: "a5" }).pw, 148 * K.PT);
});
t("縮める大きさ：長い辺まで・大きくはしない", () => {
  assert.deepStrictEqual(K.target(4032, 3024, "std"), { w: 2200, h: 1650, q: 0.85 });
  assert.deepStrictEqual(K.target(800, 600, "small"), { w: 800, h: 600, q: 0.72 });
  assert.strictEqual(K.target(3024, 4032, "high").h, 3200); assert.strictEqual(K.target(100, 100, "?").q, 0.85);
});
t("ファイル名の順", () => {
  const a = ["IMG_10.jpg", "IMG_2.jpg", "img_1.JPG", "スキャン (3).png", "スキャン (12).png"].sort(K.natCmp);
  assert.deepStrictEqual(a, ["img_1.JPG", "IMG_2.jpg", "IMG_10.jpg", "スキャン (3).png", "スキャン (12).png"]);
});
t("画像の判定", () => { assert.ok(K.isImage("image/jpeg", "a")); assert.ok(K.isImage("", "a.HEIC")); assert.ok(!K.isImage("application/pdf", "a.pdf")); assert.ok(!K.isImage("", "a.txt")); });
t("ファイル名", () => { const u = {}; assert.strictEqual(K.outName("IMG_1.JPG", u), "IMG_1.pdf"); assert.strictEqual(K.outName("IMG_1.jpeg", u), "IMG_1 (2).pdf"); assert.strictEqual(K.outName("領収:12月", {}), "領収_12月.pdf"); assert.strictEqual(K.outName("", {}), "画像.pdf"); });
t("ZIP の形", () => { const z = K.zip([{ name: "あ.pdf", data: new Uint8Array([1, 2, 3]) }]); assert.strictEqual(z[0], 0x50); assert.strictEqual(z[1], 0x4b); assert.strictEqual(K.crc32(new Uint8Array([49, 50, 51])), 0x884863d2); });
console.log(n, "PASS");
