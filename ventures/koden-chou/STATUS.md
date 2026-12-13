# 香典帳の集計と香典返しの一覧（koden-chou）— 販売中（2026-12-14）

- 開発・公開：2026-12-14（Ver.5.0）。価格 500円・買い切り。Stripe：Payment Link plink_1UmKrqKA1rNhuXonAIJBwxaQ（https://buy.stripe.com/4gM28s3Cwemf6vO4461gs0X）、完了後の戻り先 /api/unlock?p=koden-chou、metadata.slug あり
- なぜ：売れた商品（はがき宛名）の横展開。葬儀・法要のあとの香典帳の集計と香典返しの準備は通年で発生し、送り先の CSV が はがき・封筒・ラベルの宛名印刷にそのままつながる。専用アプリが App Store にある（需要の兆候。売上は未確認）
- 点数（Ver.5.0、AI の主観）：約50点 → 45〜59「低コストの試作で需要検証」。支払いの証拠は未確認（推測）
- 既存との重複：なし（kaihi-nounyu は会費の納入状況、meisai-shukei はカード明細の費目集計）
- 中身：`ventures/_shop/koden-chou/`（koden.js＝計算、app.js＝画面、demo.html＝お試し版 先頭10件）、製品版 `ventures/_shop_paid/koden-chou/tool.html`。両方を `python3 ventures/koden-chou/build.py && python3 ventures/_shop_paid/embed.py` で書き出す
- 試験：`node ventures/koden-chou/test-node.js`（18 PASS）。Playwright で PC（1100px）とスマホ（390px）：見本で実行・お試し版の上限（10件）・製品版は上限なし・送り先 CSV の保存・当日返しの設定・横スクロールなし・JS エラーなし。送り先 CSV を はがき宛名のお試し版に読み込み、11件を読めることを確認（12/14）

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能 | ○（手元の Playwright） |
| 説明と機能の一致 | ○（できないこと：助言はしない・.xlsx は直接読まない・金額なしの行は計算外 を明記） |
| 無料版 | ○（全機能・先頭10件） |
| 購入→解錠→別端末の開き直し | 本番で確認（下の「本番」）。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし（処理はブラウザ内）。返しの決まり・価格帯だけ localStorage |
| スマホ | ○（390px。一覧の表は枠の中で横スクロール） |
| 著作権・商標 | ○（他社名なし） |

## 法務チェック
- 禁止事項：該当なし。冠婚葬祭のしきたりの助言はしない（計算の道具であることを明記）
- 誇大表現なし、体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
