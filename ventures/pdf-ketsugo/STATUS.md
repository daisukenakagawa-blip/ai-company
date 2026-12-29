# PDF の結合・分割・ページの抜き出し（pdf-ketsugo）— 販売中（2026-12-30）

- 開発・公開：2026-12-30（Ver.5.0）。500円・買い切り。点数 58（Microsoft Store の売れ筋の単機能ファイル道具。通年。無料のサイトとの差は「アップロードしない」）
- 既存との重複：店の商品に PDF の加工は無い（gazou-shukusho は画像だけ）
- 機能：複数の PDF の結合（↑↓で順）、ファイルごとに使うページ／除くページ（1-3, 5, 8-／5-1 の逆順／奇数・偶数・最後）、回転（元の角度に足す）、1つに・1ページずつ・Nページずつ・指定のページ（1-3 / 4-6 / 7-）で分割、ZIP で保存。パスワード付き・壊れた PDF は知らせて飛ばす。お試し版は全機能、作る PDF は合計6ページまで
- 中身：pdf-lib 1.17.1（MIT、`ventures/_shop/pdf-ketsugo/pdf-lib.min.js`、著作権表示を先頭に。ネットワークへのアクセスなし）。core.js（ページ指定の読み取り・分け方・回転・名前・無圧縮 ZIP）、app.js（読み込み・copyPages・保存）
- 試験：`node ventures/pdf-ketsugo/test-node.js`（13 PASS）。Playwright（scratchpad の pk.py、ALL PASS）：PC/スマホでお試し・製品版の見本（5ページ、2つ目は逆順・90°）、10ページの PDF とパスワード付き・壊れたファイル、1ページずつ15個と ZIP の中身、元から回っていたページの角度、除く＋180°＋指定のページで分割、お試しの6ページの制限、横スクロールなし、JS エラーなし、外部への通信なし。できた PDF を pypdf でページ数・回転・文字の順まで検査
- Stripe：prod_VtwIbSvWi7TQff／price_1Us8QKKA1rNhuXoneTnKRzSA／plink_1Us8QRKA1rNhuXontWwf0Lhv（https://buy.stripe.com/3cIbJ2b4Yba36vO4461gs1w）、戻り先 /api/unlock?p=pdf-ketsugo&session_id={CHECKOUT_SESSION_ID}、metadata.slug あり
- Microsoft Store：提出物 `workspace/d3/msstore-pdf-ketsugo.md`（提出はオーナー作業、承認待ち）

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（サムネイルなし・パスワード付き不可・しおり/フォーム/電子署名は引き継がれないことがある、を明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（shop_gate 58 PASS・shop_tools_sync OK）、開き直しの選択肢に追加。本番で未購入の製品版 302（?locked=1）・偽の決済番号の解錠 400・開き直しの選択肢・購入ボタン（/api/buy 経由）を確認（2026-12-30）。実際の決済→解錠は実課金になるため未実施 |
| 外部送信 | なし。作り方の設定だけ localStorage |
| 著作権・商標 | ○（pdf-lib は MIT で表示を保持。見本の PDF はその場で作る。他社の名前なし） |

## 法務チェック
- 禁止事項に当たらない。個人情報を集めない・送信しない。PDF の保護（パスワード・制限）を外す機能は持たない。電子署名が無効になることを明記。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内
