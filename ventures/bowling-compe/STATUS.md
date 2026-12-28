# ボウリング大会の成績表（bowling-compe）— 販売中（2026-12-28）

- 開発：2026-12-28（Ver.5.0）。価格 300円・買い切り（予定）。点数 46（新年会・忘年会・社内レク、1月・12月）。**Stripe のコネクタが再接続待ちで Payment Link を作れないため、商品ページは「販売の準備中」（購入ボタンなし・noindex）、お試し版は使える**。再接続後に Payment Link（戻り先 /api/unlock?p=bowling-compe&session_id={CHECKOUT_SESSION_ID}、metadata.slug=bowling-compe）を作り、BUY に URL を書いて build.py → publish_product.py の手順で公開する
- 既存との違い（水増しでない理由）：golf-compe（新ペリア・隠しホール）とは計算が別（アベレージからのハンデ・女性ハンデ・ハイゲーム・ハイシリーズ・チームの合計）。名前と色を変えた複製ではない
- 試験：`node ventures/bowling-compe/test-node.js`（24 PASS：スコアの読み、ハンデ3種と上限、欠席・途中まで、同点の2通り、賞〔最下位が同点のブービー・飛び賞・男女別のハイゲーム〕、チームの合計と平均、CSV、500人、見出しの書き方）、`python3 ventures/_factory/ui_test.py bowling-compe`（ALL PASS）。Playwright で成績表・賞とチームのページを目で確認（賞の列の切れを直した）
- お試し版は全機能、12人まで、紙に「お試し版」の文字
- 公開：2026-12-28（Stripe 再接続後）。Stripe：prod_VtJ6Q2Z0USMyDr／price_1UrWUlKA1rNhuXonbyd62U2s／plink_1UrWUwKA1rNhuXonBFeBrX9X（https://buy.stripe.com/bJe00kdd6dibg6o1VY1gs1r）、戻り先 /api/unlock?p=bowling-compe、metadata.slug あり

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（できないことを商品ページに明記） |
| 購入→解錠→別端末の開き直し | 製品版の埋め込み・鍵の試験（shop_gate・shop_tools_sync）。Payment Link が無いため未公開。公開の日に本番で確認する。実課金テストはしない |
| 外部送信 | なし。設定だけ localStorage（名前・スコアは保存しない） |
| 著作権・商標 | ○（見本は架空の名前。ボウリング場・協会の名前は使わない） |

## 法務チェック
- 賭けに当たらない（スコアの集計だけ。賞の決め方の補助）。禁止事項に当たらない。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内
