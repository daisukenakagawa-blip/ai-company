# 試験会場の番号札と教室割の掲示（shiken-fuda）— 販売中（2026-12-17）

- 開発・公開：2026-12-17（Ver.5.0）。価格 300円・買い切り。Stripe：plink_1UnQPfKA1rNhuXonaXsehV3S、戻り先 /api/unlock?p=shiken-fuda、metadata.slug あり
- なぜ：1〜2月の模試・検定・入試の会場準備。共通基盤で短時間に作れるため低コストの試作として公開
- 点数（AI の主観）：48点。需要の証拠は弱い：番号札・座席表の無料テンプレートが複数ある（2026-12-17 確認）。有料の専用の道具は見つけていない
- 既存との重複：nafuda は名前の札、zaseki-hyou は席の図、renban-ticket は半券つきの券。教室ごとの範囲・欠番・教室割と入口の掲示・確認表の一式は既存に無い
- 中身：`ventures/_shop/shiken-fuda/`。`python3 ventures/shiken-fuda/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：node 9 PASS（`node ventures/shiken-fuda/test-node.js`）、画面 `python3 ventures/_factory/ui_test.py shiken-fuda <出力先> --paper 210x297` ALL PASS（お試し版・製品版・商品ページ、PC 1100px／スマホ 390px）。長い教室名・長い番号・30教室×6種類の大きさ（24通り）ではみ出し0

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（名前入りの札・席の図は別の道具と明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate・shop_tools_sync）○。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。試験の名前と見た目の設定だけ localStorage |
| 著作権・商標 | ○（他社名・他社の絵柄なし。文例・図形は自作） |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
