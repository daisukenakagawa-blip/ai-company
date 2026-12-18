# 受付名簿を五十音で窓口に分ける（案内札・受付表・集計）（uketsuke-meibo）— 販売中（2026-12-19）

- 開発・公開：2026-12-19（Ver.5.0）。価格 500円・買い切り。Stripe：plink_1Uo9OBKA1rNhuXon2jyAEu1V、戻り先 /api/unlock?p=uketsuke-meibo、metadata.slug あり
- なぜ：1〜3月の新年会・総会・同窓会・式典の受付。窓口を「あ〜か行」で決めると人数が偏るため、名簿の実際の人数で区切りを選ぶ点が手作業との違い。名札（nafuda）・座席表と同じ名簿を使える
- 点数（AI の主観）：52点
- 既存との重複：nafuda は名札・席札、zaseki-hyou は席の割り当て、meibo-choufuku は重複の点検。受付の窓口分け・案内札・受付表・会費の集計は既存に無い
- 中身：`ventures/_shop/uketsuke-meibo/`。`python3 ventures/uketsuke-meibo/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 9 PASS（濁点・カタカナ・半角、ふりがな無しの扱い、分け方の最適、200人×窓口1〜6×3方式で全員が1回ずつ・札の範囲が隙間なし）、画面試験 ALL PASS、900人・長い会の名前・区分で別の窓口・ふりがな無し・1人の11通りで文字のはみ出し・重なりなし。見出しの会の名前がはみ出す不具合を公開前に修正。`node ventures/uketsuke-meibo/test-node.js`、`python3 ventures/_factory/ui_test.py uketsuke-meibo <出力先>`
- お試し版は全機能・名簿の最初の10人まで

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（できないこと・無料の代替を商品ページに明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate・shop_tools_sync）○。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。見た目の設定だけ localStorage（入力した文字・名簿・品名は保存しない） |
| 著作権・商標 | ○（他社名・他社の絵柄なし。文例は自作） |
| 未確認 | 紙への実物の印刷（PDF の大きさ・ページ数で確認） |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
