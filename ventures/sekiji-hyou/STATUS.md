# 席次表の作成（披露宴・謝恩会・祝賀会）（sekiji-hyou）— 販売中（2026-12-18）

- 開発・公開：2026-12-18（Ver.5.0）。価格 980円・買い切り。Stripe：plink_1UnmlnKA1rNhuXonJRiSHf11、戻り先 /api/unlock?p=sekiji-hyou、metadata.slug あり
- なぜ：3〜6月の謝恩会・披露宴の先回り。席次表は外注の有料需要が実在：1部あたりの平均は会場に依頼 709円・外部業者 312円・すべて手作り 138円（ゼクシィ結婚トレンド調査2024 首都圏、zexy.net の記事で 2026-12-18 確認）。無料の代替（Canva・Word のテンプレート・席を画面で動かす無料サイト）も多いため、価格と差は商品ページで正直に書いた。自分で作る道具への支払いは未確認
- 点数（AI の主観）：62点
- 既存との重複：zaseki-hyou は四角い机・教室形式で『円卓は作れない』と明記していた。nafuda は札。円卓・長テーブルの左右に肩書きと氏名を割り付ける図と、受付・会場の一覧は既存に無い
- 中身：`ventures/_shop/sekiji-hyou/`。`python3 ventures/sekiji-hyou/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 14 PASS（卓の数×人数×用紙×形の168通りではみ出しなし）、画面試験 ALL PASS（--paper 297x210、PC 1100px／スマホ 390px、印刷 PDF のページ数・用紙の大きさ）。名札・席札に同じ名簿を貼り付けて26枚作れることを確認。`node ventures/sekiji-hyou/test-node.js`、`python3 ventures/_factory/ui_test.py sekiji-hyou <出力先> --paper 297x210`

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（できないこと・無料の代替を商品ページに明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate・shop_tools_sync）○。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。見た目の設定だけ localStorage（名簿・項目・箱の一覧は保存しない） |
| 著作権・商標 | ○（他社名・他社の絵柄なし。文例・図形は自作） |
| 未確認 | 紙への実物の印刷（PDF の大きさ・ページ数で確認） |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
