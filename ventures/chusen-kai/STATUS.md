# 抽選会の進行と当選者の一覧（chusen-kai）— 販売中（2026-12-28）

- 開発：2026-12-28（Ver.5.0）。価格 300円・買い切り（予定）。点数 52（新年会・送別会・お楽しみ会の季節、1月・3月・12月）。**Stripe のコネクタが再接続待ちで Payment Link を作れないため、商品ページは「販売の準備中」（購入ボタンなし・noindex）、お試し版は使える**。再接続後に Payment Link（戻り先 /api/unlock?p=chusen-kai&session_id={CHECKOUT_SESSION_ID}、metadata.slug=chusen-kai）を作り、BUY に URL を書いて build.py → publish_product.py の手順で公開する
- 既存との違い（水増しでない理由）：bingo-card（カードの印刷）・renban-ticket（券の印刷）・han-wake（班分け）・yakuin-point（役員のくじ）と機能が重ならない。名簿と景品から当選者を決め、会場で1つずつ発表し、不在の引き直しと受け渡しの表を作る
- 試験：`node ventures/chusen-kai/test-node.js`（19 PASS：列の見分け、欠席・幹事の除外、重複、景品の書き方、発表の順、1人1回、足りない枠、引き直し、CSV、乱数の偏り 40000回、2000人から300人）、`python3 ventures/_factory/ui_test.py chusen-kai`（ALL PASS：PC/スマホ・印刷 PDF・外部通信なし・JS エラーなし）。Playwright で会場の画面（PC 1280×720・スマホ 390）を操作：スペースで10回引く・不在の引き直し・Esc・同じタブでの読み込み直しで続きから
- お試し版は全機能、名簿の最初の15人まで、紙に「お試し版」の文字
- 公開：2026-12-28（Stripe 再接続後）。Stripe：prod_VtJ7djuBnx0Nkj／price_1UrWUmKA1rNhuXonIAbOTbC7／plink_1UrWUwKA1rNhuXoncgjfWiMs（https://buy.stripe.com/7sY5kEc92ba33jC7gi1gs1s）、戻り先 /api/unlock?p=chusen-kai、metadata.slug あり

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（できないことを商品ページに明記） |
| 購入→解錠→別端末の開き直し | 製品版の埋め込み・鍵の試験（shop_gate 58 PASS・shop_tools_sync OK）。Payment Link が無いため未公開。公開の日に本番で確認する。実課金テストはしない |
| 外部送信 | なし。設定は localStorage、引いた途中の結果は sessionStorage（タブを閉じると消える）。名簿・景品は保存しない |
| 著作権・商標 | ○（見本は「例 一郎」などの架空の名前） |

## 法務チェック
- 賭けに当たらない：参加者に景品を配る抽選の進行だけ。お金を賭ける・参加費で当たりやすくする使い方には対応しないと明記。景品表示法の懸賞の上限は利用者側の景品の話で、当店の道具は景品を出さない
- 禁止事項に当たらない（医療・法律・投資の助言なし、個人情報を集めない・送信しない）。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内
