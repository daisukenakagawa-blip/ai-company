# 式次第の印刷（壁の掲示・配布・めくり・進行表）（shiki-shidai）— 販売中（2026-12-18）

- 開発・公開：2026-12-18（Ver.5.0）。価格 500円・買い切り。Stripe：plink_1UnmloKA1rNhuXoncerAedLA、戻り先 /api/unlock?p=shiki-shidai、metadata.slug あり
- なぜ：2〜4月の卒業式・入学式・総会の先回り。毛筆の手書きの式次第が 6,600円で売られている（楽天の筆耕の店、2026-12-18 確認。販売数は未確認）。配布用1枚の無料テンプレートは多い。A4 の貼り合わせで壁に貼る大きさにする点と、めくり・進行表が1回でそろう点を差にした。印刷の道具への支払いは未確認
- 点数（AI の主観）：58点
- 既存との重複：happyokai-program は出演者・曲目の時刻の計算と一覧。shoujou は1人1枚の賞状。縦書きの大きな掲示の分割印刷・めくりは既存に無い。縦書きの共通部品 tate.js を再利用
- 中身：`ventures/_shop/shiki-shidai/`。`python3 ventures/shiki-shidai/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 8 PASS（項目数×向き×番号×大きさの468通りではみ出し・重なりなし、めくり30通り）、画面試験 ALL PASS（PC 1100px／スマホ 390px、印刷 PDF）。`node ventures/shiki-shidai/test-node.js`、`python3 ventures/_factory/ui_test.py shiki-shidai <出力先> --paper 210x297`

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
