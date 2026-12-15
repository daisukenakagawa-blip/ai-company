# プライスカード（値札）の一括印刷（price-card）— 販売中（2026-12-16）

- 開発・公開：2026-12-16（Ver.5.0）。価格 500円・買い切り。Stripe：plink_1Un3nJKA1rNhuXonGQMXHQZm、戻り先 /api/unlock?p=price-card、metadata.slug あり
- なぜ：通年（小売・直売所）。店に少なかった小売の買い手を広げる
- 点数（AI の主観）：55点。需要の証拠：Shopify の値札ラベルのアプリに月 $3.99 の有料プランがある（レビュー0件＝売れている証拠にはならない）。数枚なら無料のテンプレートで足りる
- 既存との重複：なし（kakaku-kaitei は価格の計算だけで札は作らない。互いにリンク）
- 中身：`ventures/_shop/price-card/`（common.js は `ventures/_factory/common.js` の写し、core.js＝計算・割り付け、app.js＝画面）。`python3 ventures/price-card/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 9 PASS（税込の計算は 1〜20,000円×8%/10%×3つの端数処理を整数の計算と照合）（`node ventures/price-card/test-node.js`）、画面 `python3 ventures/_factory/ui_test.py price-card` ALL PASS（お試し版・製品版・商品ページを PC 1100px／スマホ 390px：見本の作成・文字のはみ出しなし・印刷 PDF のページ数と A4・横スクロールなし・JS エラーなし・外部への通信なし）。大きさ・設定を切り替えてもはみ出しなし

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（税率の判断はしない。通常価格の併記は景品表示法の注意を画面と商品ページに表示） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate・shop_tools_sync）○。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。見た目の設定だけ localStorage |
| 著作権・商標 | ○（他社名なし。マーク・見本は自作） |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
