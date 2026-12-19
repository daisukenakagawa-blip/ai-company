# 卒業式の呼名の台本と読み方の確認表（komei-daihon）— 販売中（2026-12-20）

- 開発・公開：2026-12-20（Ver.5.0）。価格 500円・買い切り。Stripe：prod_VqC2S59nMxk3Lm／plink_1UoVe4KA1rNhuXonUbh9jdQX（https://buy.stripe.com/aFa3cwgpiemf6vO4461gs1d）、戻り先 /api/unlock?p=komei-daihon、metadata.slug あり
- なぜ：2〜3月の卒業式・修了式・卒園式の先回り。名前の読み間違いは式で避けたい失敗で、名簿（Excel）からの手作業が多い。賞状・式次第・横断幕と同じ「式典」の買い手に届く
- 点数（AI の主観）：48点（低コストの試作で需要を検証）。道具への支払いは未確認。判断 2027-03-31
- 既存との重複：shoujou は賞状への名前入れ、shiki-shidai は式の項目、nafuda は名札。名簿から読み上げ用の台本（ふりがなを主に）と読み方の確認表を作る機能は既存に無い
- 中身：`ventures/_shop/komei-daihon/`（core.js・app.js）。`python3 ventures/komei-daihon/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：`node ventures/komei-daihon/test-node.js` 11 PASS（見出し・列の順・2〜3列・ひらがな/カタカナ・点検・番号の抜け・時間）。画面試験 `python3 ventures/_factory/ui_test.py komei-daihon <出力先>` ALL PASS（PC 1100px／スマホ 390px・印刷 PDF の枚数と A4）。111人・3組・長い読み（ちよのじょうざえもん等）・1枚8/12/20人・大きなふりがな・長い見出しの総当たりではみ出しなし（字の間の分を見込んでいなかったため直した）
- お試し版は全機能・最初の10人まで

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（ふりがなの自動付与はしないこと、縦書きが無いことを明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate 51 PASS・shop_tools_sync OK）。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。見出しと設定だけ localStorage（名簿は保存しない） |
| 著作権・商標 | ○（見本の名前は架空） |
| 未確認 | 紙への実物の印刷（PDF の大きさ・ページ数で確認） |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
