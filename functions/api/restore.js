// 購入済みの人が、別の端末・ブラウザで製品版を開き直す（2026-12-12 オーナー承認）
// POST /api/restore（p=商品, email=決済のときに入力したメールアドレス）
// Stripe でその商品の支払い済みの決済を探し、メールアドレスが一致して返金・取り消しが無ければ、製品版を開く印（Cookie）を渡す。
// Fail Closed：キーが無い・Stripe に確かめられない場合は開かない。メールアドレスは保存しない・記録しない。
// 使い回しの制限：1件の購入で開ける端末は unlock と合わせて MAX_DEVICES 台まで。全体の試行は1日 DAY_LIMIT 回まで
import { makeToken, verifyPurchase, cookieHeader, isProduct, linksFor, page, withStripeKey } from "../../lib/shop_license.js";
import { jstDate } from "../../lib/shop_metrics.js";
export const MAX_DEVICES = 3;
export const DAY_LIMIT = 200;
const NOTFOUND = slug => page(404, "購入が見つかりませんでした", `<p>この商品の、そのメールアドレスでの支払い済みの購入が見つかりませんでした。決済のときに入力したメールアドレス（Stripe の決済画面で入力したもの）を、もう一度お確かめください。</p><p><a href="/restore.html?p=${slug}">もう一度試す</a>　<a href="/${slug}/">商品ページへ</a></p><p>それでも開けない場合は、特定商取引法に基づく表記のお問い合わせ先までご連絡ください。</p>`);

async function findSessions(env, slug, email) {
  const f = env.STRIPE_FETCH || fetch, hit = [];
  for (const pl of linksFor(slug)) {
    let after = "";
    for (let i = 0; i < 5; i++) {
      const q = `payment_link=${pl}&status=complete&limit=100${after ? "&starting_after=" + after : ""}`;
      const r = await f(`https://api.stripe.com/v1/checkout/sessions?${q}`, { headers: { Authorization: `Bearer ${env.STRIPE_KEY}` } });
      if (!r.ok) { let m = ""; try { m = String(((await r.json()).error || {}).message || "").replace(/[^ -~]/g, "").slice(0, 120); } catch (e) { } throw new Error(String(r.status) + (m ? " " + m : "")); }
      const j = await r.json();
      for (const s of j.data || []) {
        const e = ((s.customer_details && s.customer_details.email) || s.customer_email || "").trim().toLowerCase();
        if (e && e === email && s.payment_status === "paid") hit.push(s);
      }
      if (!j.has_more || !(j.data || []).length) break;
      after = j.data[j.data.length - 1].id;
    }
  }
  return hit.sort((a, b) => (b.created || 0) - (a.created || 0));
}

export async function onRequestPost({ request, env }) {
  env = withStripeKey(env);
  let form; try { form = await request.formData(); } catch (e) { form = new FormData(); }
  const slug = String(form.get("p") || ""), email = String(form.get("email") || "").trim().toLowerCase();
  if (!/^[a-z0-9-]{2,40}$/.test(slug) || !isProduct(slug) || !/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email))
    return page(400, "入力を確かめてください", `<p>商品とメールアドレスを確かめて、<a href="/restore.html">もう一度</a>お試しください。</p>`);
  if (!env.STRIPE_KEY) return page(503, "購入の確認ができません", "<p>ただいま購入の確認ができない状態です。お手数ですが、特定商取引法に基づく表記のお問い合わせ先までご連絡ください。</p>");
  if (env.UNLOCKS) {
    const k = `r:${jstDate()}`, n = parseInt((await env.UNLOCKS.get(k)) || "0", 10);
    if (n >= DAY_LIMIT) return page(429, "しばらくしてからお試しください", "<p>本日の受付が上限に達しました。明日もう一度お試しいただくか、お問い合わせ先までご連絡ください。</p>");
    await env.UNLOCKS.put(k, String(n + 1), { expirationTtl: 3 * 86400 });
  }
  let hits;
  try { hits = await findSessions(env, slug, email); }
  catch (e) { const c = /^\d{3}/.test(String(e && e.message)) ? `（コード ${String(e.message).replace(/[<>&"]/g, "")}）` : ""; return page(502, "購入の確認に失敗しました", `<p>決済サービスへの問い合わせがうまくいきませんでした${c}。少し待ってから、もう一度お試しください。</p>`); }
  let full = false;
  for (const s of hits) {
    const v = await verifyPurchase(env, slug, s.id); // 返金・取り消し・金額・商品を確かめ直す（72時間の制限は掛けない）
    if (!v.ok) continue;
    if (env.UNLOCKS) {
      const k = `u:${s.id}`, n = parseInt((await env.UNLOCKS.get(k)) || "0", 10);
      if (n >= MAX_DEVICES) { full = true; continue; }
      await env.UNLOCKS.put(k, String(n + 1), { expirationTtl: 400 * 86400 });
    }
    return new Response(null, { status: 303, headers: {
      Location: `/${slug}/tool.html`, "Set-Cookie": cookieHeader(slug, await makeToken(env.STRIPE_KEY, slug, s.id)), "Cache-Control": "no-store" } });
  }
  if (full) return page(403, "開ける端末の上限に達しました", `<p>1件の購入で製品版を開けるのは ${MAX_DEVICES} 台までです。別の端末で開く必要がある場合は、特定商取引法に基づく表記のお問い合わせ先までご連絡ください。</p>`);
  return NOTFOUND(slug);
}
