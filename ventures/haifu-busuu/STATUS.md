# 町内会の班別 配布部数表と回覧の順（haifu-busuu）— 販売中（2026-12-15）

- 開発・公開：2026-12-15（Ver.5.0）。価格 300円・買い切り。Stripe：Payment Link plink_1UmhHqKA1rNhuXonzjqxG59n（https://buy.stripe.com/7sY8wQdd6a5Z2fyeIK1gs10）、完了後の戻り先 /api/unlock?p=haifu-busuu、metadata.slug あり
- なぜ：4月の新年度（班長の交代・名簿の更新）の先回り。12/14 の会計報告書（kaikei-houkoku）と同じ町内会の役員が買い手
- 点数（Ver.5.0、AI の主観）：約44点 → 45点未満だが、費用ほぼ0・短時間で作れるため低コストで実証（Ver.5.0 の例外）。支払いの証拠は未確認
- 既存との重複：なし（han-wake は班を新しく作る道具、touban は当番の割り当て。配布部数・回覧表は既存に無い）
- 中身：`ventures/_shop/haifu-busuu/`（haifu.js＝読み取りと集計、app.js＝画面、demo.html＝お試し版 先頭20世帯）、製品版 `ventures/_shop_paid/haifu-busuu/tool.html`。`python3 ventures/haifu-busuu/build.py && python3 ventures/_shop_paid/embed.py`
- 試験：`node ventures/haifu-busuu/test-node.js`（12 PASS）。Playwright で PC・スマホ：見本の集計を手計算と照合（配布世帯17・広報誌17・回覧板4・除外1）・回覧表4班＝印刷 PDF 4ページ・CSV 保存・横スクロールなし・JS エラーなし（12/15）

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能 | ○ |
| 説明と機能の一致 | ○（名簿の管理・班分けはしないことを明記） |
| 無料版 | ○（全機能・先頭20世帯） |
| 購入→解錠→別端末の開き直し | 本番で確認（未購入で製品版に入れない・開き直しの選択肢）。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。配布物・設定だけ localStorage |
| スマホ | ○（390px、表は横スクロールの枠の中） |
| 著作権・商標 | ○ |

## 法務チェック
- 禁止事項：該当なし。名簿（個人情報）はブラウザの外に出さない。誇大表現なし。返金：説明どおりに動かない場合7日以内
