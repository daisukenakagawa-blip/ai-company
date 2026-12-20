# ごみ出しカレンダーの印刷（gomi-calendar）— 販売中（2026-12-21）

- 開発・公開：2026-12-21（Ver.5.0）。価格 300円・買い切り。Stripe：prod_VqZLk1eNNp6kV8／plink_1UosD2KA1rNhuXontlEYZuA9（https://buy.stripe.com/dRmbJ2a0U5PJ6vOasu1gs1g）、戻り先 /api/unlock?p=gomi-calendar、metadata.slug あり
- なぜ：新年（来年のカレンダー）と3〜4月の引っ越しの先回り。自治体の表は小さい・「第2・第4」「隔週」を数えるのが手間・離れて暮らす親に大きな字で、という使い道
- 点数（AI の主観）：47点（低コストの試作で需要を検証）。自治体の無料の表・アプリが競合で、道具への支払いは未確認。判断 2027-04-30
- 既存との重複：eigyo-calendar は営業日・休業日の1年分、nenkan-gyouji は行事の一覧。ごみの種類ごとに毎週・第n曜日・隔週・日付の決まりを日に割り当てて色分けする機能は既存に無い（祝日の計算の考え方は eigyo-calendar と同じ）
- 中身：`ventures/_shop/gomi-calendar/`（core.js・app.js）。`python3 ventures/gomi-calendar/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：`node ventures/gomi-calendar/test-node.js` 27 PASS（2027 の祝日・振替休日・国民の休日、毎週・第n・隔週・日付の読み取り、4月始まりの翌年、年またぎの休み、臨時の収集日、祝日の扱い、うるう年）。画面試験 `python3 ventures/_factory/ui_test.py gomi-calendar <出力先>` ALL PASS。1か月1枚・2か月1枚 × 日曜/月曜始まり、12種類・長い名前・長い地区名、毎日たくさん・白黒・祝日なし・4月始まりの総当たりで、ページからのはみ出しなし（2か月1枚で2か月目が紙からはみ出していたため直した）
- お試し版は全機能・最初の2か月分まで

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（自治体の収集日を自動で調べないこと、分別の一覧は作らないこと、祝日は計算によることを明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate 58 PASS・shop_tools_sync OK）。本番の確認は日報に記載。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。設定だけ localStorage |
| 著作権・商標 | ○（自治体の名前・ロゴは使わない。見本の決まりは架空） |
| 未確認 | 紙への実物の印刷・カラー印刷の色味 |

## 法務チェック
- 禁止事項：該当なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
