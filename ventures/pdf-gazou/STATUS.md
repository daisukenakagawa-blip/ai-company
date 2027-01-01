# PDF を画像（PNG・JPEG）に変換（pdf-gazou）— 販売中（2027-01-02）

- 開発・公開：2027-01-02（Ver.5.0）。500円・買い切り。点数 52（AI の主観。Store の売れ筋の単機能のファイル道具。通年。無料の変換サイトとの差は「PDF を送らない」・回数と大きさの制限なし・ページの指定・複数の PDF）
- 既存との重複：なし（gazou-pdf は画像→PDF の逆、pdf-ketsugo は結合・分割、pdf-bangou は書き込み）
- 機能：複数の PDF、解像度（dpi）・長い辺・幅のピクセル、PNG/JPEG/WebP・画質、ページの指定（1-3, 5, 8- ／最後／奇数・偶数）、1枚ずつ/ZIP（名前_p01.png）、背景は白、回転したページは見た向き、ブラウザの上限（約1,670万画素・1辺16384）を超えるときは縮めて知らせる。開くのにパスワードが要る PDF と、印刷かコピーが制限された PDF は変換しない。お試し版は全機能・最初の3ページまで
- 中身：pdf.js 5.4.530 の legacy 版（Mozilla、Apache-2.0。`pdfjs/`、拡張子を .js にして置いた。cmaps・standard_fonts・wasm〔OpenJPEG・QCMS、各 LICENSE 同梱〕も同梱し、外部の CDN を使わない）、range.js（pdf-bangou の写し：ページの指定・ZIP）、core.js（大きさ・上限・ファイル名・権限・見本の PDF）、app.js。eval は切ってある（isEvalSupported:false）
- 試験：`node ventures/pdf-gazou/test-node.js`（12 PASS：150/300dpi の A4、長い辺・幅、上限で縮める、ファイル名の桁・重複、権限、見本の PDF を pdfinfo・pdftoppm で検査）。Playwright（scratchpad の pg.py、ALL PASS）：PC/スマホでお試し・製品版の見本3ページ（1240×1754・横 1754×1240）、ZIP に3枚、日本語のフォントを埋め込まない PDF（cmaps を読む）10ページ、パスワード・制限つき・壊れたファイルの知らせ、ページ指定と長い辺 800・JPEG、回転したページが poppler と同じ向き、お試しは3ページまで、横スクロールなし、JS エラーなし、外部通信なし。日本語の文字の描画を目で確認
- Stripe：prod_Vv412JXUwbH7Ko／price_1UtDtvKA1rNhuXonmUtWqvAt／plink_1UtDu5KA1rNhuXonGZ5e5HFh（https://buy.stripe.com/dRm14o5KEemfaM41VY1gs1D）、戻り先 /api/unlock?p=pdf-gazou&session_id={CHECKOUT_SESSION_ID}、metadata.slug あり
- Microsoft Store：提出物 `workspace/d3/msstore-pdf-gazou.md`（提出はオーナー作業、承認待ち）

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（パスワード・制限つきは不可、OCR なし、入力欄の文字は出ないことがある、大きすぎるページは縮める、を明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（shop_gate 58 PASS・shop_tools_sync OK）、開き直しの選択肢に追加。本番の確認は下。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし（PDF はブラウザの中だけ。pdf.js の部品も同じ置き場所から読む） |
| 著作権・ライセンス | ○ pdf.js（Apache-2.0）の LICENSE を同梱し、商品ページから使用許諾へリンク。他社の名前は使用許諾の表記だけ |

## 法務チェック
- 禁止事項に当たらない。PDF の保護（パスワード・印刷/コピーの制限）を回避しない。個人情報を集めない・送信しない。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内
