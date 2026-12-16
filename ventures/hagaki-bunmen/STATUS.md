# はがきの文面印刷（寒中見舞い・挨拶状）（hagaki-bunmen）— 販売中（2026-12-17）

- 開発・公開：2026-12-17（Ver.5.0）。価格 500円・買い切り。Stripe：plink_1UnQPeKA1rNhuXonQooqbJlu、戻り先 /api/unlock?p=hagaki-bunmen、metadata.slug あり
- なぜ：唯一売れている はがき宛名（独立した購入者2人）の横展開。寒中見舞いは1月8日ごろ〜立春の前日が時期で、3週間後に需要が来る
- 点数（AI の主観）：68点。需要の証拠：寒中見舞いの印刷は楽天の店で有料で売られ、10枚から・文章の差し替え可（実在の有料需要、2026-12-17 確認。販売数・金額は未確認）。反証：日本郵便などの無料テンプレートがある。自宅で印刷する道具への支払いは未確認
- 既存との重複：なし（atena-hagaki は宛名面だけ）
- 中身：`ventures/_shop/hagaki-bunmen/`。`python3 ventures/hagaki-bunmen/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 11 PASS（文例×絵柄×大きさ 576通りではみ出し・重なり0）（`node ventures/hagaki-bunmen/test-node.js`）、画面 `python3 ventures/_factory/ui_test.py hagaki-bunmen <出力先> --paper 100x148` ALL PASS（お試し版・製品版・商品ページ、PC 1100px／スマホ 390px）。写真の差し込み・喪中の文例・CSV の読み込みも操作して確認

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（文面だけ・縦書きだけ・無料テンプレートで足りる場合を明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate・shop_tools_sync）○。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。差出人と見た目の設定だけ localStorage |
| 著作権・商標 | ○（他社名・他社の絵柄なし。文例・図形は自作） |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）。喪中・お悔やみの言い回しは地域・宗派で違うことを明記
