// オーナーの閲覧を計測から外す印（/?owner=1 を開くと /gs.js がここへ移す。owner=0 で外す）。2026-12-20 にトップが静的になったため移設
export async function onRequestGet({ request }) {
  const u = new URL(request.url), v = u.searchParams.get("v"), to = u.searchParams.get("to") || "/";
  const dest = /^\/[A-Za-z0-9\/._-]{0,120}$/.test(to) && !to.startsWith("//") ? to : "/";
  if (v !== "1" && v !== "0") return new Response(null, { status: 302, headers: { Location: dest } });
  return new Response(null, { status: 302, headers: { Location: dest, "Cache-Control": "no-store",
    "Set-Cookie": v === "1" ? "gs_owner=1; Path=/; Max-Age=34560000; Secure; SameSite=Lax" : "gs_owner=; Path=/; Max-Age=0; Secure; SameSite=Lax" } });
}
