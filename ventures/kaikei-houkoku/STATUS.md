# 会計報告書（収支決算書）の作成（kaikei-houkoku）— 販売中（2026-12-14）

- 開発・公開：2026-12-14（Ver.5.0）。価格 500円・買い切り。Stripe：Payment Link plink_1UmKvUKA1rNhuXonZOPZ7AJC（https://buy.stripe.com/9B6fZi0qk7XR07q3021gs0Y）、完了後の戻り先 /api/unlock?p=kaikei-houkoku、metadata.slug あり
- なぜ：3月の年度末（季節の先回り 1〜2か月前の準備）。PTA・町内会・子ども会・サークルの会計係が総会のために毎年作る。買い手は既存の店の利用者層（教室・PTA・町内会向けの道具）と重なる
- 点数（Ver.5.0、AI の主観）：約52点 → 45〜59「低コストの試作で需要検証」。支払いの証拠は未確認（無料の Excel テンプレートが多いことを商品ページの質問で正直に書いた）
- 既存との重複：なし（kaihi-nounyu は会費の納入状況、meisai-shukei はカード明細の費目別集計で、決算書・予算差異・繰越金・署名欄は作らない）
- 中身：`ventures/_shop/kaikei-houkoku/`（kaikei.js＝計算、app.js＝画面、demo.html＝お試し版 明細の先頭10件）、製品版 `ventures/_shop_paid/kaikei-houkoku/tool.html`。`python3 ventures/kaikei-houkoku/build.py && python3 ventures/_shop_paid/embed.py`
- 試験：`node ventures/kaikei-houkoku/test-node.js`（16 PASS）。Playwright で PC（1100px）とスマホ（390px）：見本で実行（合計を手計算と照合：収入 162,344・支出 72,680・繰越 89,664）・お試し版の上限・CSV 保存・印刷の見た目（A4 縦、内訳は次のページ）・横スクロールなし・JS エラーなし（12/14）

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能 | ○（手元の Playwright） |
| 説明と機能の一致 | ○（税務・法人会計の書類ではないこと、帳簿の正しさは確かめないことを明記） |
| 無料版 | ○（全機能・明細の先頭10件） |
| 購入→解錠→別端末の開き直し | 本番で確認（未購入で製品版に入れない・存在しない決済で 403・開き直しの選択肢）。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。団体名・年度・予算・名前だけ localStorage |
| スマホ | ○（390px で崩れなし） |
| 著作権・商標 | ○（他社名なし） |

## 法務チェック
- 禁止事項：該当なし。会計・税務の助言はしない（任意団体の総会資料の形にするだけ）
- 誇大表現なし、体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内（特商法表記のとおり）
