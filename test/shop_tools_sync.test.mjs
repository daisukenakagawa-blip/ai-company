// 製品版の埋め込み（lib/shop_tools.js）が ventures/_shop_paid と一致し、静的な置き場所に製品版が無いことを確かめる
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { TOOLS } from "../lib/shop_tools.js";
let bad = 0; const t = (n, ok) => { console.log((ok ? "OK  " : "NG  ") + n); if (!ok) bad++; };
const paid = readdirSync("ventures/_shop_paid", { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(`ventures/_shop_paid/${d.name}/tool.html`)).map(d => d.name);
t(`埋め込みの件数（${paid.length}）`, Object.keys(TOOLS).length === paid.length);
t("中身が一致（embed.py の実行忘れなし）", paid.every(s => TOOLS[s] === readFileSync(`ventures/_shop_paid/${s}/tool.html`, "utf8")));
const leaked = readdirSync("ventures/_shop", { withFileTypes: true }).filter(d => d.isDirectory() && (existsSync(`ventures/_shop/${d.name}/tool.html`) || existsSync(`ventures/_shop/${d.name}/tool/index.html`))).map(d => d.name);
t(`静的な置き場所に製品版が無い${leaked.length ? "：" + leaked.join(",") : ""}`, leaked.length === 0);
if (bad) process.exit(1);
const routes = JSON.parse(readFileSync("ventures/_shop/_routes.json", "utf8"));
const LINKS = JSON.parse(readFileSync("lib/shop_links.json", "utf8"));
const slugs = [...new Set(Object.values(LINKS).map(v => v.slug))];
t("全商品の道で関数が動く（製品版の鍵）", slugs.every(s => routes.include.includes(`/${s}/*`)) && routes.include.includes("/api/*") && routes.include.length <= 100);
if (bad) process.exit(1);
