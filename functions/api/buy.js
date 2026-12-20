// 購入ボタンの入口：/api/buy?p=<商品>&ref=<来た経路>&to=<Stripe の Payment Link>（2026-12-12）
// 押された数をサーバーの側で数えてから、Stripe の決済画面へ移す。どの経路から来た購入かを Stripe で確かめられるよう、
// client_reference_id に経路だけを付ける（個人を特定する情報は付けない・保存しない）
import { recordBuy, cleanRef, isBot } from "../../lib/shop_metrics.js";
import { isProduct } from "../../lib/shop_license.js";
const STRIPE = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]{6,64}$/;

export async function onRequestGet({ request, env, waitUntil }) {
  const u = new URL(request.url);
  const slug = u.searchParams.get("p") || "", to = u.searchParams.get("to") || "";
  if (!/^[a-z0-9-]{2,40}$/.test(slug) || !isProduct(slug) || !STRIPE.test(to))
    return new Response("リンクが正しくありません", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" } });
  // ボットらしいアクセスは決済画面へ移さない（2026-12-20）。12/20 に、ボットが購入ボタンのリンクをたどって
  // 支払いの無い決済画面を20分で10件作った。人のブラウザは今までどおり移す。万一人が当たっても、下のリンクから進める
  if (isBot(request.headers.get("User-Agent")))
    return new Response(`<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>決済画面へ</title><p>決済画面（Stripe）へ進むには、<a href="${to}" rel="nofollow">こちら</a>を押してください。</p>`, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  let ref = cleanRef(u.searchParams.get("ref"));
  if (u.searchParams.get("app") === "1") ref = ref === "msstore" ? "msstore" : `app-${ref}`.slice(0, 40);
  try { const p = recordBuy(request, env || {}, slug, ref); if (waitUntil) waitUntil(p); else await p; } catch (e) { }
  const crid = `gs-${ref}`.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 200);
  return new Response(null, { status: 302, headers: { Location: `${to}?client_reference_id=${crid}`, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
