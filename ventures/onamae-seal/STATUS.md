# 入園・入学のお名前シール印刷（onamae-seal）— 販売中（2026-12-16）

- 開発・公開：2026-12-16（Ver.5.0）。価格 500円・買い切り。Stripe：plink_1Un3nIKA1rNhuXonFkwMBK4T、戻り先 /api/unlock?p=onamae-seal、metadata.slug あり
- なぜ：3〜4月の入園・入学・進級（1〜2月に準備）の先回り。売れた『名前を紙に印刷する道具』の横展開
- 点数（AI の主観）：66点。需要の証拠：印刷済みのお名前シールは楽天で 1,600円・レビュー17件の商品がある（実在の有料需要、2026-12-16 確認。売れた数は未確認）。自宅で印刷する道具への支払いは未確認
- 既存との重複：なし（nafuda は名札・席札の寸法、atena-label は住所の宛名。大小6種類の混ぜ並べ・組の差し替えは既存に無い）
- 中身：`ventures/_shop/onamae-seal/`（common.js は `ventures/_factory/common.js` の写し、core.js＝計算・割り付け、app.js＝画面）。`python3 ventures/onamae-seal/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 9 PASS（`node ventures/onamae-seal/test-node.js`）、画面 `python3 ventures/_factory/ui_test.py onamae-seal` ALL PASS（お試し版・製品版・商品ページを PC 1100px／スマホ 390px：見本の作成・文字のはみ出しなし・印刷 PDF のページ数と A4・横スクロールなし・JS エラーなし・外部への通信なし）。大きさ・設定を切り替えてもはみ出しなし

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（ノーカットのシール用紙が要る・耐水でない・アイロン用の反転なしを明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate・shop_tools_sync）○。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。見た目の設定だけ localStorage |
| 著作権・商標 | ○（他社名なし。マーク・見本は自作） |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
