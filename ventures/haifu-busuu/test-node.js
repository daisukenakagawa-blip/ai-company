// node ventures/haifu-busuu/test-node.js
const H = require("../_shop/haifu-busuu/haifu.js");
let pass = 0, fail = 0;
function eq(n, a, b) { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : " → " + JSON.stringify(a) + " ≠ " + JSON.stringify(b))); }
const BOOK = "班,世帯名,住所,役,配布\n2班,山田,1-10,,\n1班,佐藤,2-3,班長,\n1班,鈴木,2-1,,\n10班,高橋,5-1,,\n1班,田中,2-10,,×\n2班,伊藤,1-2,班長,\n,空,1,,\n1班,渡辺,2-2,,";
let p = H.parse(BOOK);
eq("読み取り", [p.rows.length, p.bad, p.rows[4].excluded], [7, [8], true]);
eq("見出しなし", H.parse("a,b\n1,2").err, "header");
let it = H.parseItems("広報誌 世帯 1\n回覧板 班 1\nごみカレンダー,世帯,2部\n変な行");
eq("配布物", [it.items.map(x => [x.name, x.per, x.n]), it.bad], [[["広報誌", "household", 1], ["回覧板", "han", 1], ["ごみカレンダー", "household", 2]], ["変な行"]]);
let r = H.calc(p.rows, it.items, { spare: 1, order: "list" });
eq("班の順（自然順）", r.table.map(t => t.han), ["1班", "2班", "10班"]);
eq("1班の世帯数と除外", [r.table[0].households, r.table[0].excluded, r.table[0].excludedNames], [3, 1, ["田中"]]);
eq("1班の部数（予備1）", r.table[0].counts, [4, 1, 7]);
eq("合計", [r.total.households, r.total.counts], [6, [9, 3, 15]]);
eq("回覧順（名簿の順）", r.table[0].route.map(x => x.name), ["佐藤", "鈴木", "渡辺"]);
r = H.calc(p.rows, it.items, { order: "addr" });
eq("回覧順（番地順）", r.table[0].route.map(x => x.name), ["鈴木", "渡辺", "佐藤"]);
r = H.calc(p.rows, it.items, { order: "addr", leaderFirst: true });
eq("班長から", [r.table[0].route.map(x => x.name), r.table[1].route.map(x => x.name), r.table[0].leader], [["佐藤", "鈴木", "渡辺"], ["伊藤", "山田"], ["佐藤"]]);
eq("組・世帯主の見出し", H.parse("組,世帯主\n1組,A").rows.length, 1);
eq("CSV", H.toCsv([["班", "a,b"]]), "﻿班,\"a,b\"\r\n");
console.log(pass + " PASS / " + fail + " FAIL"); if (fail) process.exit(1);
