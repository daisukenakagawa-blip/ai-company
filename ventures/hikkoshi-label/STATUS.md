# 引っ越しの箱ラベルと荷物の一覧（hikkoshi-label）— 販売中（2026-12-18）

- 開発・公開：2026-12-18（Ver.5.0）。価格 300円・買い切り。Stripe：plink_1UnmloKA1rNhuXonbpFuELb8、戻り先 /api/unlock?p=hikkoshi-label、metadata.slug あり
- なぜ：3月の引っ越しの先回り。同じ困りごとの箱の管理アプリが App Store に ¥300 で出ている（Moving Van、2026-12-18 確認。販売数は未確認）。手書き・無料テンプレートが強く、低コストの試作として公開
- 点数（AI の主観）：48点
- 既存との重複：onamae-seal は持ち物の名前、renban-ticket は半券つきの券、atena-label は宛名。箱の番号・部屋の色・荷物の一覧は既存に無い
- 中身：`ventures/_shop/hikkoshi-label/`。`python3 ventures/hikkoshi-label/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 8 PASS、画面試験 ALL PASS（PC 1100px／スマホ 390px、印刷 PDF）。長い部屋名・中身・注意・4桁の番号で、4つの大きさ×白黒/色の8通りではみ出し・重なりなし。CSV の保存を確認。`node ventures/hikkoshi-label/test-node.js`、`python3 ventures/_factory/ui_test.py hikkoshi-label <出力先> --paper 210x297`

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
