// 店の自社計測（Ver.2.5 第3条）。プライバシーに配慮した最小限の集計だけを KV（UNLOCKS）に日ごとに保存する
// 保存するもの：ページごとの閲覧数、外部からの入口（流入元のドメイン・ref= の値）、国、購入ボタン・お試しの利用のクリック数
// 保存しないもの：IP アドレス、端末の識別子、Cookie による追跡、URL の検索語。来訪者に Cookie は付けない（オーナーの除外用 Cookie だけ）
// ボット・自分の操作：ボットらしい User-Agent は保存しない。オーナーは /?owner=1 を一度開くと以降「オーナー」として別に数える
// 計測の失敗はページの表示に影響させない（すべて try/catch）

import { isProduct } from "./shop_license.js";
export const DAY_CAP = 800; // KV の無料枠（1日1,000回の書き込み）を超えないよう、1日の記録はここまで
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link|whatsapp|telegram|discord|slack|skype|preview|headless|phantom|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|python|curl|wget|httpclient|go-http|java\/|okhttp|axios|node-fetch|undici|libwww|scrapy|feedfetcher|validator|semrush|ahrefs|mj12|dotbot|petal|yandex|baidu|bytespider|gptbot|chatgpt|oai-searchbot|claude|anthropic|perplexity|ccbot|applebot|amazonbot|duckduckbot/i;

export function jstDate(ms = Date.now()) { return new Date(ms + 9 * 3600e3).toISOString().slice(0, 10); }
export function isBot(ua) { return !ua || ua.length < 20 || BOT.test(ua); }
export function isOwner(request) { return /(?:^|;\s*)gs_owner=1(?:;|$)/.test(request.headers.get("Cookie") || ""); }

// 閲覧として数えるパス：HTML のページだけ（/、/x/、/x/demo.html、/guide/x.html など）。/api と画像・JS は数えない
export function pagePath(u) {
  const p = u.pathname;
  if (p.startsWith("/api/")) return null;
  // 店に実在するページだけ（/.git/・/wp-content/ などの脆弱性探しのアクセスは数えない。2026-11-27）
  const seg = p.split("/")[1] || "";
  if (!(p === "/" || p === "/tokushoho.html" || seg === "guide" || isProduct(seg))) return null;
  if (p.endsWith("/") || p.endsWith(".html")) return p.length > 120 ? null : p;
  if (/^\/[a-z0-9-]+\/tool$/.test(p)) return p + ".html";
  return null;
}
export function source(request, u) {
  const ref = u.searchParams.get("ref");
  if (ref && /^[a-z0-9_.-]{1,30}$/i.test(ref)) return "ref:" + ref.toLowerCase();
  const r = request.headers.get("Referer") || "";
  if (!r) return "（直接・不明）";
  try { const h = new URL(r).hostname; return h === u.hostname ? null : h.slice(0, 80); } catch (e) { return "（不明）"; }
}

async function bump(env, date, fn) {
  const kv = env.UNLOCKS; if (!kv) return false;
  const key = `m:${date}`;
  let d = null; try { d = JSON.parse((await kv.get(key)) || "null"); } catch (e) { }
  d = d || { n: 0, pv: {}, entry: {}, src: {}, cc: {}, sc: {}, ev: {}, own: 0, over: 0 };
  if (d.n >= DAY_CAP) { return false; }
  d.n++; fn(d);
  await kv.put(key, JSON.stringify(d), { expirationTtl: 400 * 86400 });
  return true;
}
const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };

// ページの閲覧（middleware から呼ぶ）
export async function recordView(request, env) {
  try {
    if (request.method !== "GET") return false;
    const u = new URL(request.url), path = pagePath(u);
    if (!path || isBot(request.headers.get("User-Agent"))) return false;
    if (isOwner(request)) return await bump(env, jstDate(), d => { d.own++; });
    const src = source(request, u), cc = (request.cf && request.cf.country) || "??";
    return await bump(env, jstDate(), d => {
      inc(d.pv, path);
      if (src) { inc(d.src, src); inc(d.entry, path); inc(d.cc, cc); d.sc = d.sc || {}; inc(d.sc, src + " " + cc); }
    });
  } catch (e) { return false; }
}

// 静的な商品ページからの閲覧（2026-12-20）。ボットらしいアクセスが1日10万件を超えて無料枠を使い切り、関数が止まったため、
// 商品ページ・トップを静的にし、閲覧はブラウザの小さなスクリプト（/gs.js）が知らせる形に変えた（JavaScript の動くブラウザだけを数える）
// p＝ページの道、ref＝?ref= の値、r＝document.referrer のホスト名（自分の店なら同じホスト）
export function viewPath(p) {
  p = String(p || "");
  if (/^\/[a-z0-9-]+\/demo$/.test(p)) p += ".html";
  try { return pagePath(new URL("https://x" + p)); } catch (e) { return null; }
}
export function clientSource(ref, rhost, host) {
  if (ref && /^[a-z0-9_.-]{1,30}$/i.test(ref)) return "ref:" + String(ref).toLowerCase();
  if (!rhost) return "（直接・不明）";
  rhost = String(rhost).toLowerCase().slice(0, 80);
  if (!/^[a-z0-9.-]{1,80}$/.test(rhost)) return "（不明）";
  return rhost === host ? null : rhost;
}
export async function recordViewFrom(request, env, p, ref, rhost) {
  try {
    const path = viewPath(p); if (!path || isBot(request.headers.get("User-Agent"))) return false;
    if (isOwner(request)) return await bump(env, jstDate(), d => { d.own++; });
    const src = clientSource(ref, rhost, new URL(request.url).hostname), cc = (request.cf && request.cf.country) || "??";
    return await bump(env, jstDate(), d => {
      inc(d.pv, path);
      if (src) { inc(d.src, src); inc(d.entry, path); inc(d.cc, cc); d.sc = d.sc || {}; inc(d.sc, src + " " + cc); }
    });
  } catch (e) { return false; }
}

// ブラウザからの出来事（/api/ev）：buy＝購入ボタンのクリック、demo_use＝お試し版で操作した
const EVENTS = { buy: 1, demo_use: 1 };
export async function recordEvent(request, env) {
  try {
    if (isBot(request.headers.get("User-Agent"))) return false;
    const body = JSON.parse((await request.text()).slice(0, 500) || "{}");
    const t = String(body.t || ""), p = String(body.p || "");
    // Cloudflare Pages は /x/demo.html を /x/demo に転送するので、両方を受け付けて demo.html にそろえる（2026-12-05）
    if (!EVENTS[t] || !/^\/[a-z0-9-]+\/(?:demo(?:\.html)?|index\.html)?$/.test(p)) return false;
    const key = p.endsWith("/demo") ? p + ".html" : p;
    if (isOwner(request)) return await bump(env, jstDate(), d => { d.own++; });
    return await putEvent(env, jstDate(), t, key, "");
  } catch (e) { return false; }
}

// 出来事は1件ごとに別のキーで保存する（2026-12-12）。日ごとの1つのキーを読み書きすると、KV の読み出しの
// キャッシュ（約60秒）のせいで、直後の閲覧の書き込みに上書きされて消えることがある。
// 実例：12/11 の購入2件の直前の購入ボタンのクリックが0件と記録された（決済の直後に製品版の閲覧が続くため）
export async function putEvent(env, date, t, key, src) {
  const kv = env.UNLOCKS; if (!kv) return false;
  const rand = Math.random().toString(36).slice(2, 10);
  await kv.put(`e:${date}:${t}|${key}|${src || ""}|${rand}`, "1", { expirationTtl: 400 * 86400 });
  return true;
}
async function listEvents(env, date) {
  const kv = env.UNLOCKS, out = [];
  if (!kv || typeof kv.list !== "function") return out;
  let cursor;
  for (let i = 0; i < 5; i++) {
    const r = await kv.list({ prefix: `e:${date}:`, cursor });
    for (const k of r.keys || []) { const [t, key, src] = k.name.slice(`e:${date}:`.length).split("|"); out.push({ t, key, src }); }
    if (r.list_complete || !r.cursor) break; cursor = r.cursor;
  }
  return out;
}

// 購入ボタン（/api/buy）：サーバーの側で数える。JavaScript・sendBeacon が動かない環境（アプリの中など）でも漏れない
export const cleanRef = r => { r = String(r || "").toLowerCase().replace(/^ref:/, ""); return /^[a-z0-9_.-]{1,40}$/.test(r) ? r : "direct"; };
export async function recordBuy(request, env, slug, ref) {
  try {
    if (isBot(request.headers.get("User-Agent"))) return false;
    if (isOwner(request)) return await bump(env, jstDate(), d => { d.own++; });
    return await putEvent(env, jstDate(), "buy", `/${slug}/`, cleanRef(ref));
  } catch (e) { return false; }
}
// 商品ページの購入ボタン（buy.stripe.com への直リンク）を /api/buy 経由に書き換える。src は来た経路
export function buyHref(href, slug, src) {
  if (!/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]{6,64}$/.test(href || "")) return null;
  if (!/^[a-z0-9-]{2,40}$/.test(slug || "")) return null;
  const ref = src === null ? "site" : /^（/.test(src || "") ? "direct" : cleanRef(src);
  return `/api/buy?p=${slug}&ref=${encodeURIComponent(ref)}&to=${encodeURIComponent(href)}`;
}

// 集計の読み出し（/api/stats?days=14）。数字だけで、個人を特定できる情報は持っていない
export async function readStats(env, days = 14, now = Date.now()) {
  const out = { days: [], total: { pv: 0, entries: 0, buy: 0, demo_use: 0, owner: 0 }, pages: {}, sources: {}, countries: {}, entry_pages: {}, source_country: {}, events: {}, buy_sources: {}, note: "" };
  if (!env.UNLOCKS) { out.note = "KV（UNLOCKS）が紐づいていないため計測していません"; return out; }
  for (let i = days - 1; i >= 0; i--) {
    const date = jstDate(now - i * 86400e3);
    let d = null; try { d = JSON.parse((await env.UNLOCKS.get(`m:${date}`)) || "null"); } catch (e) { }
    let evs = []; try { evs = await listEvents(env, date); } catch (e) { }
    d = d || { n: 0, pv: {}, src: {}, ev: {}, own: 0 };
    d.ev = { ...(d.ev || {}) };
    for (const e of evs) { inc(d.ev, e.t + " " + e.key); if (e.t === "buy") inc(out.buy_sources, (e.src || "?") + " " + e.key); }
    const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
    const ev = k => Object.entries(d.ev || {}).filter(([x]) => x.startsWith(k + " ")).reduce((a, [, v]) => a + v, 0);
    const row = { date, pv: sum(d.pv), entries: sum(d.src), buy: ev("buy"), demo_use: ev("demo_use"), owner: d.own || 0, capped: d.n >= DAY_CAP };
    out.days.push(row);
    for (const k of ["pv", "entries", "buy", "demo_use", "owner"]) out.total[k] += row[k];
    for (const [k, v] of Object.entries(d.pv || {})) out.pages[k] = (out.pages[k] || 0) + v;
    for (const [k, v] of Object.entries(d.src || {})) out.sources[k] = (out.sources[k] || 0) + v;
    for (const [k, v] of Object.entries(d.cc || {})) out.countries[k] = (out.countries[k] || 0) + v;
    for (const [k, v] of Object.entries(d.ev || {})) out.events[k] = (out.events[k] || 0) + v;
    // 入口のページ・流入元×国（2026-12-11 追加。Microsoft Store の審査など自動のアクセスと人の来訪を見分けるため。個人は特定しない）
    for (const [k, v] of Object.entries(d.entry || {})) out.entry_pages[k] = (out.entry_pages[k] || 0) + v;
    for (const [k, v] of Object.entries(d.sc || {})) out.source_country[k] = (out.source_country[k] || 0) + v;
  }
  const top = o => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 60));
  out.pages = top(out.pages); out.sources = top(out.sources); out.countries = top(out.countries); out.events = top(out.events); out.entry_pages = top(out.entry_pages); out.source_country = top(out.source_country); out.buy_sources = top(out.buy_sources);
  out.note = "ボットらしいアクセスとオーナーの閲覧は除外（オーナーは owner に件数だけ）。entries＝外部・直接から来た最初のページ。KV の性質上、同時のアクセスで少なめに数えることがある（最低値として扱う）。1日 " + DAY_CAP + " 件で記録を止める（capped）。buy は 2026-12-12 から /api/buy でサーバー側で数える（buy_sources＝経路 商品）";
  return out;
}

// 商品ページ・お試し版に差し込む小さなスクリプト（購入ボタンのクリックと、お試し版での最初の操作だけを送る）
export const BEACON = `<script>(function(){function s(t){try{var b=JSON.stringify({t:t,p:location.pathname});if(navigator.sendBeacon)navigator.sendBeacon("/api/ev",b);else fetch("/api/ev",{method:"POST",body:b,keepalive:true})}catch(e){}}var u=0;document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target:null;if(!el)return;var a=el.closest("a");if(a&&/\\/api\\/buy\\?/.test(a.href)){try{if(matchMedia("(display-mode: standalone),(display-mode: window-controls-overlay)").matches&&a.href.indexOf("&app=1")<0)a.href+="&app=1"}catch(x){}return}if(a&&/^https:\\/\\/buy\\.stripe\\.com\\//.test(a.href)){s("buy");return}if(!u&&/\\/demo(\\.html)?$/.test(location.pathname)&&el.closest("button,input[type=file]")){u=1;s("demo_use")}},true)})();</script>`;
export function wantsBeacon(u) { return /^\/[a-z0-9-]+\/(?:index\.html|demo(?:\.html)?)?$/.test(u.pathname) && u.pathname !== "/guide/"; }
