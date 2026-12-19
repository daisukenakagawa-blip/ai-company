// 静的なページ（トップ・お試し版）の閲覧の知らせ（/gs.js から）。数だけを保存し、個人を特定する情報は保存しない（lib/shop_metrics.js）
import { recordViewFrom } from "../../lib/shop_metrics.js";
export async function onRequestGet({ request, env, waitUntil }) {
  const u = new URL(request.url), q = u.searchParams;
  const p = recordViewFrom(request, env || {}, q.get("p"), q.get("ref"), q.get("r")); if (waitUntil) waitUntil(p); else await p;
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
