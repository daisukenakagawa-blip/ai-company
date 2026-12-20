// 店の鍵（Fail Closed）の試験。Stripe は偽物の応答で置き換える。実行：node test/shop_gate.test.mjs
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import url from "node:url";
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gate-"));
fs.mkdirSync(path.join(tmp, "lib")); fs.mkdirSync(path.join(tmp, "functions/api"), { recursive: true });
fs.copyFileSync(path.join(root, "lib/shop_links.json"), path.join(tmp, "lib/shop_links.json"));
const fix = s => s.replace(/from "(.*shop_links\.json)";/, 'from "$1" with { type: "json" };');
fs.writeFileSync(path.join(tmp, "lib/shop_license.js"), fix(fs.readFileSync(path.join(root, "lib/shop_license.js"), "utf8")));
fs.copyFileSync(path.join(root, "lib/shop_metrics.js"), path.join(tmp, "lib/shop_metrics.js"));
fs.copyFileSync(path.join(root, "lib/shop_tools.js"), path.join(tmp, "lib/shop_tools.js"));
fs.copyFileSync(path.join(root, "functions/_middleware.js"), path.join(tmp, "functions/_middleware.js"));
fs.copyFileSync(path.join(root, "functions/api/unlock.js"), path.join(tmp, "functions/api/unlock.js"));
fs.copyFileSync(path.join(root, "functions/api/restore.js"), path.join(tmp, "functions/api/restore.js"));
fs.copyFileSync(path.join(root, "functions/api/buy.js"), path.join(tmp, "functions/api/buy.js"));
const L = await import(path.join(tmp, "lib/shop_license.js"));
const MW = await import(path.join(tmp, "functions/_middleware.js"));
const UN = await import(path.join(tmp, "functions/api/unlock.js"));
const RS = await import(path.join(tmp, "functions/api/restore.js"));
const LINKS = JSON.parse(fs.readFileSync(path.join(root, "lib/shop_links.json")));
const [plink, info] = Object.entries(LINKS).find(([, v]) => v.slug === "nafuda");
const [plink2] = Object.entries(LINKS).find(([, v]) => v.slug !== "nafuda");
const now = () => Math.floor(Date.now() / 1000);
const SID = "cs_live_aaaaaaaaaaaaaaaa";
let sessions = {};
const good = (o = {}) => ({ payment_link: plink, status: "complete", payment_status: "paid", mode: "payment", livemode: true, currency: "jpy", amount_total: info.amount, created: now() - 60,
  payment_intent: { status: "succeeded", latest_charge: { refunded: false, amount_refunded: 0, disputed: false } }, ...o });
const stripeFetch = async (u) => { const id = u.split("/sessions/")[1].split("?")[0]; const s = sessions[id];
  if (s === "error") return new Response("x", { status: 500 }); if (!s) return new Response("{}", { status: 404 }); return new Response(JSON.stringify(s), { status: 200 }); };
const ENV = { STRIPE_KEY: "rk_test_dummy", STRIPE_FETCH: stripeFetch };
const nextOK = async () => new Response("TOOL", { status: 200 });
const mw = (p, env = ENV, cookie = "") => MW.onRequest({ request: new Request("https://x.dev" + p, { headers: cookie ? { Cookie: cookie } : {} }), env, next: nextOK });
const un = (q, env = ENV) => UN.onRequestGet({ request: new Request("https://x.dev/api/unlock?" + q), env });
const cookieOf = r => (r.headers.get("Set-Cookie") || "").split(";")[0];
let pass = 0, failN = 0;
const t = (name, cond) => { if (cond) pass++; else failN++; console.log((cond ? "PASS " : "FAIL ") + name); };

// キーが無い
t("キー無し：製品版は商品ページへ", (await mw("/nafuda/tool", {})).status === 302);
t("キー無し：unlock は開かない", (await un(`p=nafuda&session_id=${SID}`, {})).status === 503);
// 印なし・不明な商品
t("印なし：商品ページへ", (await mw("/nafuda/tool.html")).headers.get("Location").endsWith("/nafuda/?locked=1"));
t("存在しない商品の tool：開かない", (await mw("/nosuch/tool")).status === 302);
// 正しい購入
sessions[SID] = good();
let r = await un(`p=nafuda&session_id=${SID}`);
t("正しい購入：製品版へ進み印が出る", r.status === 302 && r.headers.get("Location") === "/nafuda/tool.html" && cookieOf(r).startsWith("gs_nafuda="));
const ck = cookieOf(r);
const TOOLS = (await import(path.join(tmp, "lib/shop_tools.js"))).TOOLS;
const opened = await mw("/nafuda/tool", ENV, ck);
t("印あり：製品版が開く（埋め込みの製品版。静的ファイルは使わない）", (await opened.text()) === TOOLS.nafuda && TOOLS.nafuda.length > 100 && opened.headers.get("Cache-Control") === "private, no-store");
// 改ざん
const raw = decodeURIComponent(ck.split("=")[1]); const parts = raw.split(".");
const forged = `gs_nafuda=${encodeURIComponent([parts[0], String(+parts[1] + 999999), parts[2], parts[3]].join("."))}`;
t("印の期限を書き換え：開かない", (await mw("/nafuda/tool", ENV, forged)).status === 302);
t("署名を書き換え：開かない", (await mw("/nafuda/tool", ENV, `gs_nafuda=${encodeURIComponent(parts.slice(0, 3).join(".") + ".AAAA")}`)).status === 302);
t("別の鍵で署名された印：開かない", (await mw("/nafuda/tool", { ...ENV, STRIPE_KEY: "other" }, ck)).status === 302);
// 別の商品
const other = Object.values(LINKS).find(v => v.slug !== "nafuda").slug;
t("nafuda の印で別の商品：開かない", (await mw(`/${other}/tool`, ENV, ck.replace("gs_nafuda", "gs_" + other))).status === 302);
t("nafuda の決済で別の商品を unlock：開かない", (await un(`p=${other}&session_id=${SID}`)).status === 403);
// 決済の中身
const cases = { "未払い": { payment_status: "unpaid" }, "未完了": { status: "open" }, "金額違い": { amount_total: 1 }, "通貨違い": { currency: "usd" },
  "テスト決済": { livemode: false }, "別の Payment Link": { payment_link: plink2 }, "Payment Link 無し": { payment_link: null },
  "返金済み": { payment_intent: { status: "succeeded", latest_charge: { refunded: true, amount_refunded: info.amount } } },
  "一部返金": { payment_intent: { status: "succeeded", latest_charge: { refunded: false, amount_refunded: 100 } } },
  "異議申し立て": { payment_intent: { status: "succeeded", latest_charge: { disputed: true, amount_refunded: 0 } } },
  "支払い情報なし": { payment_intent: null } };
for (const [k, o] of Object.entries(cases)) { sessions[SID] = good(o); t(`${k}：unlock で開かない`, (await un(`p=nafuda&session_id=${SID}`)).status >= 400); }
sessions[SID] = good({ created: now() - (L.UNLOCK_HOURS * 3600 + 60) });
t("期限切れの決済ID（使い回し）：開かない", (await un(`p=nafuda&session_id=${SID}`)).status === 403);
sessions[SID] = "error"; t("Stripe 障害：開かない", (await un(`p=nafuda&session_id=${SID}`)).status === 502);
t("存在しない決済：開かない", (await un(`p=nafuda&session_id=cs_live_bbbbbbbbbbbbbbbb`)).status === 403);
t("決済ID の形が不正：開かない", (await un(`p=nafuda&session_id=bad`)).status === 400);
// 確かめ直し（返金後）
const stale = await L.makeToken("rk_test_dummy", "nafuda", SID, Date.now() - (L.RECHECK_DAYS + 1) * 86400000);
const sc = `gs_nafuda=${encodeURIComponent(stale)}`;
sessions[SID] = good({ created: now() - 30 * 86400 });
r = await mw("/nafuda/tool", ENV, sc);
t("確かめ直し・正常（72時間を過ぎていても）：開き、印を更新", (await r.text()) === TOOLS.nafuda && (r.headers.get("Set-Cookie") || "").startsWith("gs_nafuda="));
sessions[SID] = good({ payment_intent: { status: "succeeded", latest_charge: { refunded: true, amount_refunded: info.amount } } });
t("確かめ直し・返金後：開かない", (await mw("/nafuda/tool", ENV, sc)).status === 403);
sessions[SID] = "error"; t("確かめ直し・Stripe 障害：開かない", (await mw("/nafuda/tool", ENV, sc)).status === 502);
// 正規購入者の復旧（72時間以内なら、同じリンクで別の端末でも開ける）
sessions[SID] = good();
t("正規購入者：72時間以内は同じリンクで別端末も開ける", (await un(`p=nafuda&session_id=${SID}`)).status === 302);
// 決済ID の使い回し（KV あり）：3台まで
{ const store = new Map(); const KV = { get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } };
  const E = { ...ENV, UNLOCKS: KV }; sessions[SID] = good();
  const codes = []; for (let i = 0; i < 4; i++) codes.push((await un(`p=nafuda&session_id=${SID}`, E)).status);
  t("KV あり：同じ決済IDは3台まで、4台目は開かない", codes.join(",") === "302,302,302,403"); }
// 開き直し（購入時のメールアドレス、2026-12-12）
{
  const store = new Map(); const KV = { get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } };
  const SID2 = "cs_live_restoreaaaaaaaaaa";
  const listed = [{ id: SID2, created: now() - 10 * 86400, payment_status: "paid", customer_details: { email: "Buyer@Example.com" } },
                  { id: "cs_live_otherbuyeraaaaaaa", created: now() - 86400, payment_status: "paid", customer_details: { email: "other@example.com" } }];
  let listCalls = 0;
  const f = async (u) => {
    if (u.includes("/sessions?")) { listCalls++; if (sessions.__listerr) return new Response("x", { status: 500 });
      const pl = new URL(u).searchParams.get("payment_link"); return new Response(JSON.stringify({ data: pl === plink ? listed : [], has_more: false }), { status: 200 }); }
    return stripeFetch(u); };
  const E = { STRIPE_KEY: "rk_test_dummy", STRIPE_FETCH: f, UNLOCKS: KV };
  const rs = (p, email, env = E) => { const fd = new FormData(); fd.set("p", p); fd.set("email", email); return RS.onRequestPost({ request: new Request("https://x.dev/api/restore", { method: "POST", body: fd }), env }); };
  sessions[SID2] = good({ created: now() - 10 * 86400 });
  let r1 = await rs("nafuda", " buyer@example.COM ");
  t("開き直し：メールが一致（大文字小文字・空白は無視）、72時間を過ぎていても開く", r1.status === 303 && r1.headers.get("Location") === "/nafuda/tool.html" && cookieOf(r1).startsWith("gs_nafuda="));
  t("開き直しの印で製品版が開く", (await (await mw("/nafuda/tool", ENV, cookieOf(r1))).text()) === TOOLS.nafuda);
  t("開き直し：メールが違えば開かない", (await rs("nafuda", "nobody@example.com")).status === 404);
  t("開き直し：別の商品では開かない", (await rs(other, "buyer@example.com")).status === 404);
  t("開き直し：入力が不正なら 400", (await rs("nafuda", "not-an-email")).status === 400 && (await rs("nosuch", "buyer@example.com")).status === 400);
  sessions[SID2] = good({ payment_intent: { status: "succeeded", latest_charge: { refunded: true, amount_refunded: info.amount } } });
  t("開き直し：返金済みなら開かない", (await rs("nafuda", "buyer@example.com")).status === 404);
  sessions[SID2] = good();
  const codes = []; for (let i = 0; i < 3; i++) codes.push((await rs("nafuda", "buyer@example.com")).status);
  t("開き直し：unlock と合わせて3台まで", codes.join(",") === "303,303,403");
  t("開き直し：キー無しは開かない", (await rs("nafuda", "buyer@example.com", { UNLOCKS: KV })).status === 503);
  sessions.__listerr = 1; t("開き直し：Stripe 障害は開かない", (await rs("nafuda", "buyer@example.com")).status === 502); delete sessions.__listerr;
  t("開き直し：メールアドレスを保存しない", ![...store.keys(), ...store.values()].some(x => /example/i.test(String(x))));
  store.set("r:" + (await import(path.join(tmp, "lib/shop_metrics.js"))).jstDate(), String(RS.DAY_LIMIT));
  t("開き直し：1日の上限", (await rs("nafuda", "buyer@example.com")).status === 429);
}
// 別名のキー（2026-12-12）：STRIPE_KEY が Stripe のキーでなければ、STRIPE_KEY5 などの正しい形のキーを使う
{ const E = { STRIPE_KEY: "cdgw-pzdxxxxxxxxerej", STRIPE_KEY5: "rk_test_dummykey123", STRIPE_FETCH: stripeFetch }; sessions[SID] = good();
  const W = L.withStripeKey(E);
  t("別名のキー：正しい形の方を選ぶ", W.STRIPE_KEY === "rk_test_dummykey123" && L.withStripeKey({ STRIPE_KEY: "rk_live_aaaaaaaaaaaa" }).STRIPE_KEY === "rk_live_aaaaaaaaaaaa" && L.withStripeKey({}).STRIPE_KEY === undefined);
  t("別名のキー：unlock で開く", (await un(`p=nafuda&session_id=${SID}`, E)).status === 302);
  t("どれも正しい形でなければ差し替えない（Stripe が断るので開かない）", L.withStripeKey({ STRIPE_KEY: "cdgw-x", STRIPE_KEY3: "nope" }).STRIPE_KEY === "cdgw-x"); }
// 購入済みの表示（2026-12-14）：印がある端末では、商品ページの購入ボタンを「製品版を開く」に替える
{ sessions[SID] = good(); const c = cookieOf(await un(`p=nafuda&session_id=${SID}`));
  const req = (p, ck) => new Request("https://x.dev" + p, { headers: ck ? { Cookie: ck } : {} }), U = p => new URL("https://x.dev" + p);
  t("購入済み：印があれば商品ページで購入済みと分かる", await MW.ownedOn(req("/nafuda/", c), ENV, U("/nafuda/")) === true);
  t("購入済み：印が無ければ購入済みにしない", await MW.ownedOn(req("/nafuda/"), ENV, U("/nafuda/")) === false);
  t("購入済み：別の商品の印では購入済みにしない", await MW.ownedOn(req(`/${other}/`, c.replace("gs_nafuda", "gs_" + other)), ENV, U(`/${other}/`)) === false);
  t("購入済み：キーが無ければ購入済みにしない", await MW.ownedOn(req("/nafuda/", c), {}, U("/nafuda/")) === false);
  t("購入済みの表示：製品版への案内と開き直しの案内", MW.ownedBanner("nafuda").includes("/nafuda/tool.html") && MW.restoreLink("nafuda").includes("/restore.html?p=nafuda")); }
// 製品版以外は鍵の対象外
t("商品ページ・お試しは鍵なしで見られる", (await (await mw("/nafuda/demo.html")).text()) === "TOOL" && (await (await mw("/nafuda/")).text()) === "TOOL");
// 静的な商品ページからの問い合わせ（2026-12-20）：購入の印の有無だけを返し、製品版の中身は返さない
{ const own = async (cookie) => { const r = await mw("/nafuda/tool.html?owned=1&p=%2Fnafuda%2F", ENV, cookie); return [r.status, (r.headers.get("Content-Type") || ""), await r.text()]; };
  sessions[SID] = good(); const c = cookieOf(await un(`p=nafuda&session_id=${SID}`));
  const [s1, ct1, b1] = await own(""), [s2, , b2] = await own(c);
  t("印の問い合わせ：印なし→ owned false・中身を返さない", s1 === 200 && ct1.includes("json") && JSON.parse(b1).owned === false && !b1.includes("<"));
  t("印の問い合わせ：印あり→ owned true・中身を返さない", s2 === 200 && JSON.parse(b2).owned === true && !b2.includes("<"));
  const [, , b3] = await (async () => { const r = await mw("/nafuda/tool.html?owned=1", {}, c); return [r.status, "", await r.text()]; })();
  t("印の問い合わせ：キーが無ければ owned false", JSON.parse(b3).owned === false);
  const M = await import(path.join(tmp, "lib/shop_metrics.js"));
  t("閲覧の道の正規化", M.viewPath("/nafuda/demo") === "/nafuda/demo.html" && M.viewPath("/nafuda/") === "/nafuda/" && M.viewPath("/api/x") === null && M.viewPath("/wp-admin/") === null);
  t("流入元（ブラウザから）", M.clientSource("msstore", "", "x.dev") === "ref:msstore" && M.clientSource("", "", "x.dev") === "（直接・不明）" && M.clientSource("", "x.dev", "x.dev") === null && M.clientSource("", "www.bing.com", "x.dev") === "www.bing.com" && M.clientSource("", "<b>", "x.dev") === "（不明）"); }
// 購入ボタンの入口：人は決済画面へ、ボットは移さない（2026-12-20）
{ const BY = await import(path.join(tmp, "functions/api/buy.js")), to = "https://buy.stripe.com/abcdef123456";
  const go = ua => BY.onRequestGet({ request: new Request(`https://x.dev/api/buy?p=nafuda&ref=msstore&to=${encodeURIComponent(to)}`, { headers: ua ? { "User-Agent": ua } : {} }), env: {} });
  const h = await go("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0");
  t("購入の入口：人は決済画面へ（経路つき）", h.status === 302 && h.headers.get("Location") === to + "?client_reference_id=gs-msstore");
  const b1 = await go("Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"), b2 = await go("");
  t("購入の入口：ボット・UA なしは移さない", b1.status === 200 && !b1.headers.get("Location") && b2.status === 200 && (await b1.text()).includes("noindex")); }
console.log(`\n${pass} PASS / ${failN} FAIL`); fs.rmSync(tmp, { recursive: true }); process.exit(failN ? 1 : 0);
