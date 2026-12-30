# 画像・写真を PDF にまとめる（gazou-pdf）— 販売中（2026-12-31）

- 開発・公開：2026-12-31（Ver.5.0）。500円・買い切り。点数 50（Microsoft Store の売れ筋の単機能ファイル道具。通年。無料の変換サイトとの差は「アップロードしない」）
- 既存との重複：pdf-ketsugo は PDF の結合・分割だけで、画像から PDF は作れない（できないことに明記していた）。gazou-shukusho は画像の縮小で PDF を作らない。重ならない
- 機能：JPEG・PNG・WebP・GIF・BMP を何枚でも（HEIC は Safari のみ）、↑↓・ファイル名の自然な順、画像ごとの回転（EXIF の向きはブラウザが反映）、用紙 A4・B5・A5・A3・はがき・レター・画像の縦横比のまま、向き（自動・縦・横）、余白 0〜20mm、全体を収める／用紙いっぱい、画質3段階（長い辺 3200／2200／1500 画素、JPEG）、1つの PDF／1枚ずつ＋ZIP、PDF の題名。お試し版は全機能・3枚まで
- 中身：pdf-lib 1.17.1（MIT、同梱・改変なし）。core.js（ページの組み方・縮める大きさ・順・名前・ZIP）、app.js（canvas で回して JPEG にし embedJpg）。外部通信なし
- 試験：`node ventures/gazou-pdf/test-node.js`（11 PASS）。Playwright（scratchpad の gp.py、ALL PASS）：PC/スマホでお試し・製品版の見本（3枚、A4 縦・縦・横）、実ファイル7個（PDF は飛ばす・壊れた .jpg は知らせる）、名前の順、90°回転、EXIF 向き6の写真が縦長・正しい向き、透明は白、2200 画素への縮小、お試しの3枚の制限、1枚ずつ ZIP 5個、縦横比のまま、題名、横スクロールなし、JS エラーなし、外部への通信なし。できた PDF を pypdf でページの大きさ・画像の画素数・色まで検査
- Stripe：prod_VuJXK3rGrk2yqK／price_1UsUtyKA1rNhuXonZSxeAtGW／plink_1UsUu5KA1rNhuXonirCkk5Wj（https://buy.stripe.com/3cIfZidd67XR4nGasu1gs1y）、戻り先 /api/unlock?p=gazou-pdf&session_id={CHECKOUT_SESSION_ID}、metadata.slug あり
- Microsoft Store：提出物 `workspace/d3/msstore-gazou-pdf.md`（提出はオーナー作業、承認待ち）

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（OCR なし・台形補正なし・HEIC は Safari のみ・透明は白・JPEG で入れ直す、を明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（shop_gate 58 PASS・shop_tools_sync OK）、開き直しの選択肢に追加。本番は push 後に確認。実際の決済→解錠は実課金になるため未実施 |
| 外部送信 | なし。作り方の設定だけ localStorage |
| 著作権・商標 | ○（pdf-lib は MIT で表示を保持。見本の画像はその場で描く。他社の名前は FAQ の「Microsoft Print to PDF」（Windows の標準機能の名前）だけ） |

## 法務チェック
- 禁止事項に当たらない。画像を集めない・送信しない。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内
