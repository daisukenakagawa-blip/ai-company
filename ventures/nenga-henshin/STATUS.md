# 年賀状の返信チェック（nenga-henshin）— 販売中（2026-12-12）

- 開発：2026-12-12（Ver.5.0 の最初の新商品）。価格 300円・買い切り（簡易ツール 100〜300円の帯）
- なぜ：12/11 に「はがきの宛名印刷」が第三者に売れた（同じ人の2件）。同じ年賀状の作業の次の困りごと（届いた年賀状への返事の出し忘れ）を、住所録をそのまま使って解く。需要は1月1日〜7日に集中（推測）。店の55本に同じ機能は無い（csv-sabun は汎用の差分で、敬称・連名・旧字をそろえない）
- 点数（Ver.5.0、AI の主観）：約50点 → 45〜59「低コストの試作で需要検証」。支払いの証拠は未確認、到達は店のトップ・はがき宛名からの関連リンク・Microsoft Store の利用者が候補
- 中身：`ventures/_shop/nenga-henshin/`（henshin.js＝照合、app.js＝画面、demo.html＝お試し版 先頭20件ずつ）、製品版 `ventures/_shop_paid/nenga-henshin/tool.html`。両方を `python3 ventures/nenga-henshin/build.py` で同じ元から書き出す
- 試験：`node ventures/nenga-henshin/test-node.js`（17 PASS：連名・旧字・敬称・名字だけ一致・喪中の除外・CSV・Shift_JIS）。Playwright で PC（1100px）とスマホ（390px）の画面を操作：見本で照合・件数・CSV 保存・お試し版の20件の制限・横スクロールなし・JS エラーなし（12/12）

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能 | ○（手元の Playwright） |
| 説明と機能の一致 | ○（できないことも明記：写真の読み取り不可・読みでの照合なし・要確認は人が判断） |
| 無料版 | ○（全機能・先頭20件ずつ） |
| 購入→解錠→別端末の開き直し | 本番で確認（12/12）：未購入は製品版に入れない・存在しない決済は 403・開き直しは「見つかりません」・購入ボタンは /api/buy 経由で Stripe へ。実際の決済→解錠は実課金になるため未実施（同じ仕組みで はがき宛名の実購入の解錠を確認済み） |
| 外部送信 | なし（読み込み・照合・保存はブラウザ内。計測の数だけ店の共通の仕組み） |
| スマホ | ○（390px で崩れなし） |
| 著作権・商標 | ○（他社名なし。SheetJS は Apache-2.0、ライセンス文を同梱） |

## 法務チェック
- 禁止事項（賭け・情報商材・医療法律投資の助言・アダルト・他社の名前・個人情報の収集）：該当なし。住所録は送信・保存しない
- 誇大表現なし、体験談・実績の数字なし。「1月8日以降は寒中見舞いが一般的」「松の内は地域で異なる」は一般的な慣習の説明
- 返金：説明どおりに動かない場合7日以内（特商法表記のとおり）

## 公開の手順（Payment Link ができたら）
1. Stripe（GPT自動・本番）で 商品「年賀状の返信チェック」・価格 300円（一回払い）・Payment Link を作る。完了後の動作＝リダイレクト `https://genhayl-shop.pages.dev/api/unlock?p=nenga-henshin&session_id={CHECKOUT_SESSION_ID}`、メタデータ slug=nenga-henshin
2. `python3 ops/hq/publish_product.py publish nenga-henshin <plink_id> <https://buy.stripe.com/...> 300 "届いた年賀状の差出人と住所録を照合して、返事を出していない人を一覧に。連名・敬称・旧字（髙・﨑など）も自動でそろえます。"`
3. 試験3本 → push → 本番で鍵を確認 → はがき宛名の商品ページから関連リンク

## 公開（2026-12-12 夜）
- Stripe：商品 prod_VnS8OQIJEGvPEU・価格 300円・Payment Link plink_1UlrDwKA1rNhuXon3kJgXEpB（https://buy.stripe.com/4gMdRa8WQ7XR6vObwy1gs0T）、完了後の戻り先 /api/unlock?p=nenga-henshin、metadata.slug あり
- 店のトップの年末年始の枠・はがき宛名の商品ページから関連リンク
