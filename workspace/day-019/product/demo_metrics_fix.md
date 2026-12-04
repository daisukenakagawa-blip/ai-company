# お試し版の利用が60日間 0件だった原因と修正（2026-12-05）

## 実測
- `/api/metrics?days=60`：閲覧133・入口91・**お試し0・購入ボタン0**。一方 12/2 にははがきの宛名印刷の決済開始が1件あり、購入ボタンの押下は少なくとも1回あった（枠切れ中で記録できなかった可能性）
- 本番で `https://genhayl-shop.pages.dev/atena-hagaki/demo.html` を開くと、Cloudflare Pages が `/atena-hagaki/demo` に転送する（拡張子なしの URL にそろえる標準の動き）
- 転送後の `/atena-hagaki/demo` の HTML には計測の印（/api/ev へ送るスクリプト）が **入っていない**（商品ページ `/atena-hagaki/` には入っている）

## 原因
- `lib/shop_metrics.js` の `wantsBeacon` が `/x/` と `/x/demo.html` だけに印を入れ、`/x/demo` を対象外にしていた
- 印のスクリプト自身も `location.pathname` が `/demo.html` で終わるときだけ「お試しの利用」を送る作りだった。`/api/ev` 側も `demo.html` のパスしか受け付けなかった
- → お試し版で何をしても記録されない。11/25 の実装時に「本番での動作は未確認」と書かれていたもの

## 修正（`lib/shop_metrics.js`、push で本番に反映）
- 印を入れる先・スクリプトの判定・/api/ev の受け付けの3か所で `/x/demo` も対象にした。記録のキーは今までどおり `/x/demo.html` にそろえる（集計の形は変えない）
- 試験：`node test/shop_metrics.test.mjs` 32件・`node test/shop_gate.test.mjs` 32件すべて合格（追加：転送後の /x/demo の差し込みと記録、差し込むスクリプトの文法）
- 閲覧数の数え方は変えない（`/x/demo.html` への最初の要求で1回数えていて、転送後を足すと二重になるため）
- 個人情報・Cookie の扱いは変えない

## 確認（明日）
- 本番の `/atena-hagaki/demo` に `/api/ev` の印が入ったこと（デプロイ後）。自分の操作で記録を作らないため、お試し版のボタンは押さない
- **本番で確認済み（12/5 7:05 JST ごろ）**：転送後の `/atena-hagaki/demo` に /api/ev の印が入った。製品版の鍵（/kibou-kyuu/tool は 302）は変わらず
