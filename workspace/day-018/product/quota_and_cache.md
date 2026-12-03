# 無料枠の2日連続の超過と、キャッシュに残った製品版（2026-12-04）

## 実測
- 12/3 01:07 UTC：/api/metrics 正常（GitHub Actions の保存）。12/3 21:09 UTC：計測不能。21:48 UTC：KeyRelay `/stats` は `error code: 1027`、`/api/metrics` はトップページの HTML
- → 12/3 UTC の日も 10万件を使い切った。12/3 の対策（関数の経路を「トップ・/api/*・55商品」に絞る）では止まらない
- `/kibou-kyuu/tool`・`/shift-tenken/tool`（クエリなし）：`cf-cache-status: HIT`、`age: 86392`、`cache-control: public, s-maxage=604800`。中身は `ventures/_shop_paid/<商品>/tool.html` と **完全に同一＝製品版**。`/atena-hagaki/tool`・`/kibou-kyuu/tool.html`・`?nocache=` 付きは製品版を返さない
  - 原因：12/2 21:48 UTC（修正前・枠切れ中）に当社が確認で開いた応答が、この拠点のキャッシュに7日の期限で残った。12/3 の再デプロイでも消えていない（Cloudflare の文書は「デプロイまでキャッシュ」とあるが、実際には残った）
  - 影響：この URL を知っていて、同じ拠点を通る人だけ。期限は最長 12/9 21:48 UTC。当社の Cloudflare 接続は別アカウントで、キャッシュを消せない

## 当社から切り分けられたこと
- 当社のリポジトリの GitHub Actions は、店・KeyRelay を1日数回しか呼ばない（shop-growth 3回、x402 は週1回で別のサイト）。自己参照の無限ループは関数のコードに無い（_middleware.js・api/*.js を確認）
- Cloudflare の文書：無料枠は Workers と Pages Functions の **アカウント合計** 10万件/日（0:00 UTC に戻る）。枠切れ時、Pages は既定で fail open、Workers は 1027
- 残る候補（当社からは区別できない）：①KeyRelay への大量アクセス（ボット）②同じアカウントの別の Worker ③店への大量アクセス（店の計測はボットを数えないので見えない）

## オーナーにお願い（3分）
Cloudflare（genhayl-shop のアカウント）→ Workers & Pages →「使用量」で、12/3 にどの Worker・Pages が何件使ったかを inbox に1行。分かれば、そのアクセスだけを止める修正を当社で行う
- ついでに、genhayl-shop の「Caching → Purge」相当の操作ができれば `/kibou-kyuu/tool` と `/shift-tenken/tool` を消してほしい（pages.dev ではできない場合は不要。12/9 に自然に切れる）
