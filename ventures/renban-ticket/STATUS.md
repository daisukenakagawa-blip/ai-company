# 連番つき抽選券・食券の印刷（半券つき）（renban-ticket）— 販売中（2026-12-16）

- 開発・公開：2026-12-16（Ver.5.0）。価格 300円・買い切り。Stripe：plink_1Un3nJKA1rNhuXonejC8w2sd、戻り先 /api/unlock?p=renban-ticket、metadata.slug あり
- なぜ：1月の新年会・町内の催し、通年のバザー
- 点数（AI の主観）：52点。需要の証拠：ナンバリング入りの回数券を有料で印刷する会社が実在（料金は未確認）。番号だけの整理券は無料のテンプレートがある（商品ページに正直に記載）
- 既存との重複：なし（warikan-keisha は集金、haifu-busuu は配布部数。通し番号の券は既存に無い）
- 中身：`ventures/_shop/renban-ticket/`（common.js は `ventures/_factory/common.js` の写し、core.js＝計算・割り付け、app.js＝画面）。`python3 ventures/renban-ticket/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 13 PASS（`node ventures/renban-ticket/test-node.js`）、画面 `python3 ventures/_factory/ui_test.py renban-ticket` ALL PASS（お試し版・製品版・商品ページを PC 1100px／スマホ 390px：見本の作成・文字のはみ出しなし・印刷 PDF のページ数と A4・横スクロールなし・JS エラーなし・外部への通信なし）。大きさ・設定を切り替えてもはみ出しなし

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（ミシン目・偽造防止なし、金券には印刷会社をすすめると明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate・shop_tools_sync）○。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。見た目の設定だけ localStorage |
| 著作権・商標 | ○（他社名なし。マーク・見本は自作） |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
