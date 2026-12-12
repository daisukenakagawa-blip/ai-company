// 一時的な確認用（2026-12-12）：どの名前のシークレットが正しい Stripe のキーかを調べる。値は返さない（結果だけ）
export async function onRequestGet({ env }) {
  const out = {};
  for (const name of Object.keys(env).filter(k => /^STRIPE_KEY/.test(k)).sort()) {
    const v = String(env[name] || "");
    let status = "empty";
    if (v) { try { const r = await fetch("https://api.stripe.com/v1/checkout/sessions?limit=1", { headers: { Authorization: `Bearer ${v.trim()}` } }); status = r.status; } catch (e) { status = "error"; } }
    out[name] = { status, prefix_ok: v.trim().startsWith("rk_live_") || v.trim().startsWith("sk_live_"), has_space: v !== v.trim() };
  }
  return new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
