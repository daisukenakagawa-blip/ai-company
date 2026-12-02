# 店の製品版が未購入で開けた欠陥の修正（2026-12-03）

## 何が起きたか（実測）
- 2026-12-02 17:00 UTC ごろから、`/api/metrics` `/api/unlock` などが関数ではなくトップページの HTML を返す。KeyRelay（同じ Cloudflare アカウント）は `error code: 1027`＝**Workers 無料枠の1日10万件を超過**
- Pages Functions は無料枠を超えると既定で **fail open**（関数を飛ばして静的ファイルを配信）。製品版は `ventures/_shop/<商品>/tool.html` という静的ファイルだったため、21:48 UTC に未購入で `https://genhayl-shop.pages.dev/kibou-kyuu/tool` を開くと製品版がそのまま表示された（shift-tenken も同じ。リポジトリの tool.html と同一の中身を確認）
- 無料枠は毎日 0:00 UTC（9:00 JST）に戻るため、欠陥が出るのは「その日の枠が尽きてから9時まで」。いつから枠が尽き始めたかは当社から見えない（12/1 19:56 UTC の計測までは正常）

## 直したこと（a6de8dd・9d2fce7、push で公開）
1. 製品版 55 件を `ventures/_shop_paid/<商品>/tool.html` に移し、静的な置き場所から外した。関数は `lib/shop_tools.js`（`python3 ventures/_shop_paid/embed.py` で生成）から製品版を返す。**関数が止まっても製品版は配信されない**（Fail Closed）
2. `_routes.json` を全経路 `/*` から「トップ・`/api/*`・55 商品の `/<商品>/*`」の 57 規則に絞った。存在しないパスを探るボット（/.git/・/wp-admin など）では関数が動かない＝無料枠を食わない
3. 試験：`node test/shop_gate.test.mjs` 32/32、`node test/shop_metrics.test.mjs` 29/29、新しい `node test/shop_tools_sync.test.mjs`（埋め込みの食い違い・静的な置き場所への製品版の残り・経路の漏れを検出）合格

## 本番での確認（22:00〜22:05 UTC、関数はまだ止まっている時間帯）
- `/nafuda/tool`・`/atena-hagaki/tool`・`/shift-tenken/tool?x=…` → 製品版ではなくトップページ（＝開かない）。**確認済み**
- `/kibou-kyuu/tool`（クエリなし）は、修正前に当社が開いたときの応答が Cloudflare の一部の拠点のキャッシュに残り、まだ製品版が返る（cf-cache-status: HIT）。当社からキャッシュは消せない。9:00 JST に関数が戻れば、関数がキャッシュより先に動く想定（**未確認**）

## 残る問題（未解決）
- **無料枠を何が使い切ったかは不明**（当社の Cloudflare の接続は別アカウント〔dadayop999〕で、genhayl-shop・KeyRelay の使用量を読めない）。店の人の閲覧は1日10件前後なので、店の通常の利用ではない。ボットの大量アクセス、または同じアカウントの別の Worker の可能性
- 枠が尽きている間は、**購入しても製品版の受け取り（/api/unlock）が動かない**。決済は通るのに商品が開けない状態になりうる
- 構造上の限界（お試しと製品版が同じ app.js を使う）は以前のまま（`workspace/ops/shop-audit.md`）

## オーナーにお願い（2〜5分）
Cloudflare（genhayl-shop のアカウント）→ Workers & Pages → 概要の「使用量」で、12/2 にどの Worker・Pages が何件使ったかを見て、inbox に1行（例「使用量 genhayl-shop 9万」）。今回の修正で製品版の誤配信は止まったので、Fail closed への切り替えは不要（切り替えると枠切れの間は商品ページもエラーになり、売り場が閉じる）
