# クラスT・ユニフォームの注文の集計と注文書（chumon-shukei）— 販売中（2026-12-20）

- 開発・公開：2026-12-20（Ver.5.0）。価格 500円・買い切り。Stripe：prod_VqC5TE6zvd77lu／plink_1UoVhpKA1rNhuXon7LqcrssN（https://buy.stripe.com/3cI7sM5KE7XR3jC4461gs1e）、戻り先 /api/unlock?p=chumon-shukei、metadata.slug あり
- なぜ：3〜4月の部活の新年度（ジャージ・ユニフォーム）、5〜9月の体育祭・文化祭のクラスT。取りまとめ役が Google フォームの回答を業者の注文書の形に数え直し、背番号の重複・集金を手で確かめている
- 点数（AI の主観）：45点（低コストの試作）。クラスT 業者の無料の注文フォームがあるため、需要は反応で判断。判断 2027-05-31
- 既存との重複：kaihi-nounyu は会費の納入状況、warikan-keisha は割り勘、fukusu-sentaku は複数選択の回答の分割。品目×サイズの数（サイズの順）・背番号の重複・サイズ別の値段の集金表・配布表は既存に無い
- 中身：`ventures/_shop/chumon-shukei/`。`python3 ventures/chumon-shukei/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：`node ventures/chumon-shukei/test-node.js` 9 PASS（見出しの列の順・全角/小文字のサイズ・サイズの順・値段表・背番号の重複〔07＝7〕・1人ずつの金額・読めない数）。画面試験 ALL PASS。400件・13種のサイズ・長い品目名と所属名の総当たりではみ出しなし（金額の表の品目名を直した）
- お試し版は全機能・最初の10件まで

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（業者への送信・サイズ表・入金管理はしないことを明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験 51 PASS・同期 OK。本番の確認は日報に記載。実際の決済は未実施（実課金） |
| 外部送信 | なし。団体名と設定だけ localStorage（注文の一覧は保存しない） |
| 著作権・商標 | ○（業者名・ブランド名なし。見本は架空） |
| 未確認 | 紙への実物の印刷 |

## 法務チェック
- 禁止事項：該当なし。返金：説明どおりに動かない場合7日以内
