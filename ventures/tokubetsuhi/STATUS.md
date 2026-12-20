# 特別費の年間積立表（tokubetsuhi）— 販売中（2026-12-21）

- 開発・公開：2026-12-21（Ver.5.0）。価格 300円・買い切り。Stripe：prod_VqZGFnbhLCVAaH／plink_1Uos8NKA1rNhuXonrS7pf155（https://buy.stripe.com/fZu4gA8WQ4LF3jC58a1gs1f）、戻り先 /api/unlock?p=tokubetsuhi、metadata.slug あり
- なぜ：1月の家計・年間計画の先回り（Ver.5.0 の季節表）。5月の自動車税・年払いの保険・2年ごとの車検など、毎月ではない支出で家計が赤字になる月を、毎月の積立にならす
- 点数（AI の主観）：46点（低コストの試作で需要を検証）。表計算ソフトの無料のひな形が多く、道具への支払いは未確認。判断 2027-02-28
- 既存との重複：meisai-shukei は使った額の集計（明細の読み込み）、kigen-ichiran は期限の管理。特別費の時期（年に数回・数年ごと）から積立額と月ごとの残高を出す機能は既存に無い
- 中身：`ventures/_shop/tokubetsuhi/`（core.js・app.js）。`python3 ventures/tokubetsuhi/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：`node ventures/tokubetsuhi/test-node.js` 19 PASS（時期の読み取り：月・複数月・毎月・2年ごと・隔年・読めない書き方、1年あたり、積立の切り上げ、2年ごとの年の判定、4月始まり、最初に必要な残高、CSV）。画面試験 `python3 ventures/_factory/ui_test.py tokubetsuhi <出力先>` ALL PASS（PC 1100px／スマホ 390px・印刷 PDF の枚数と A4）。60件・億単位の額・長い名前・長い見出し・1円/1,000円単位・4月始まりの総当たりで、はみ出しなし（大きな額の数字が欄で切れていたため直した）
- お試し版は全機能・最初の5件まで

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（明細の読み込み・金利や税金の計算・家計の助言はしないこと、「4〜6月」の幅は読めないことを明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate 58 PASS・shop_tools_sync OK）。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。設定だけ localStorage（一覧は保存しない） |
| 著作権・商標 | ○（見本の項目は一般名詞、他社の名前なし） |
| 未確認 | 紙への実物の印刷（PDF の大きさ・ページ数で確認） |

## 法務チェック
- 禁止事項：該当なし（投資・税の助言はしない。計算の方法を表の下に明記）。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
