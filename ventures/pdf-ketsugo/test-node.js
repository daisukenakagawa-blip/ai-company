// node ventures/pdf-ketsugo/test-node.js
const K = require("../_shop/pdf-ketsugo/core.js"), assert = require("assert"), cp = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
let n = 0; function t(name, f) { f(); n++; console.log("PASS", name); }
const R = (s, k) => K.parseRange(s, k).pages.map(x => x + 1);
t("空欄・全部", () => { assert.deepStrictEqual(R("", 3), [1, 2, 3]); assert.deepStrictEqual(R("全部", 2), [1, 2]); });
t("範囲・単独・開いた範囲", () => { assert.deepStrictEqual(R("1-3, 5, 8-", 9), [1, 2, 3, 5, 8, 9]); assert.deepStrictEqual(R("-2", 5), [1, 2]); });
t("全角・波ダッシュ・読点", () => { assert.deepStrictEqual(R("１〜３、５ページ", 6), [1, 2, 3, 5]); assert.deepStrictEqual(R("2～4", 6), [2, 3, 4]); });
t("逆順・最後", () => { assert.deepStrictEqual(R("5-1", 5), [5, 4, 3, 2, 1]); assert.deepStrictEqual(R("最後", 7), [7]); assert.deepStrictEqual(R("最後-1", 3), [3, 2, 1]); });
t("奇数・偶数", () => { assert.deepStrictEqual(R("奇数", 5), [1, 3, 5]); assert.deepStrictEqual(R("偶数", 5), [2, 4]); });
t("範囲外と読めない指定", () => { const r = K.parseRange("2-9, x, 0, 12", 4); assert.deepStrictEqual(r.pages.map(x => x + 1), [2, 3, 4]); assert.strictEqual(r.errors.length, 4); });
t("除くページ", () => { assert.deepStrictEqual(K.exclude(5, K.parseRange("2, 4", 5).pages).map(x => x + 1), [1, 3, 5]); });
t("分け方：1つ・1ページずつ・Nページずつ", () => {
  assert.deepStrictEqual(K.splitPlan(3, "one").groups, [[0, 1, 2]]); assert.deepStrictEqual(K.splitPlan(3, "each").groups, [[0], [1], [2]]);
  assert.deepStrictEqual(K.splitPlan(5, "every", "２").groups, [[0, 1], [2, 3], [4]]); assert.ok(K.splitPlan(5, "every", "0").errors.length);
});
t("分け方：指定のページ", () => { const p = K.splitPlan(8, "ranges", "1-3 / 4-6\n7-"); assert.deepStrictEqual(p.groups, [[0, 1, 2], [3, 4, 5], [6, 7]]); assert.ok(K.splitPlan(8, "ranges", "").errors.length); });
t("回転", () => { assert.strictEqual(K.rot(90, 270), 0); assert.strictEqual(K.rot(270, 180), 90); assert.strictEqual(K.rot(-90, 0), 270); });
t("ファイル名", () => { const u = {}; assert.strictEqual(K.outName("申請:書類.pdf", u), "申請_書類.pdf"); assert.strictEqual(K.outName("申請:書類", u), "申請_書類 (2).pdf"); assert.strictEqual(K.outName("", {}), "PDF.pdf"); });
t("ページの名前", () => { assert.strictEqual(K.groupLabel([0]), "1"); assert.strictEqual(K.groupLabel([3, 4, 5]), "4-6"); assert.strictEqual(K.groupLabel([5, 4]), "6ほか2ページ"); });
t("ZIP（日本語名）を Python で検査", () => {
  const z = K.zip([{ name: "結合_1-3.pdf", data: new Uint8Array([37, 80, 68, 70]) }, { name: "b.pdf", data: new Uint8Array(1000).fill(7) }]);
  const f = path.join(os.tmpdir(), "pk-test.zip"); fs.writeFileSync(f, z);
  const out = cp.execFileSync("python3", ["-c", "import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print('|'.join(i.filename+':'+str(i.file_size) for i in z.infolist()))", f]).toString().trim();
  assert.strictEqual(out, "結合_1-3.pdf:4|b.pdf:1000");
});
console.log(n, "PASS");
