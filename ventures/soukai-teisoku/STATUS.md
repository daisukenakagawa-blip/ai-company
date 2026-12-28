# 総会の出欠・委任状・書面の集計と定足数の判定（soukai-teisoku）— 販売中（2026-12-28）

- 開発：2026-12-27（Ver.5.0）。価格 500円・買い切り（予定）。**Stripe の接続が切れていて Payment Link を作れないため、商品ページは「販売の準備中」（購入ボタンなし・noindex）、お試し版は使える**。再接続後に Payment Link（戻り先 /api/unlock?p=soukai-teisoku&session_id={CHECKOUT_SESSION_ID}、metadata.slug=soukai-teisoku）を作り、BUY に URL を書いて build.py → publish_product.py の手順で公開する
- 試験：`node ventures/soukai-teisoku/test-node.js`（PASS）、`python3 ventures/_factory/ui_test.py soukai-teisoku`（ALL PASS：PC/スマホ・印刷 PDF・外部通信なし・JS エラーなし）。見本で Playwright で描いて目で確認
- お試し版は全機能、12人まで、紙に「お試し版」の文字
- 公開：2026-12-28（Stripe 再接続後）。Stripe：prod_VtJ67bLK47KIpu／price_1UrWTtKA1rNhuXon2JxQeLpq／plink_1UrWU4KA1rNhuXonBRVFT0JO（https://buy.stripe.com/5kQ14o1uo7XR2fyfMO1gs1p）、戻り先 /api/unlock?p=soukai-teisoku、metadata.slug あり

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（できないことを商品ページに明記） |
| 購入→解錠→別端末の開き直し | 製品版の埋め込み・鍵の試験（shop_gate 58 PASS・shop_tools_sync OK）。Payment Link が無いため未公開。公開の日に本番で確認する。実課金テストはしない |
| 外部送信 | なし。設定だけ localStorage（名前・タイム・賛否は保存しない） |
| 著作権・商標 | ○（見本は「例 一郎」などの架空の名前） |

## 法務チェック
- 禁止事項に当たらない（賭け・予想・医療・法律・投資の助言なし、個人情報を集めない・送信しない）。総会の有効性・規約や法律の解釈はしないと明記（数を数える道具）。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内
