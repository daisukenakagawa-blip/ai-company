# 画像の一括縮小・圧縮（指定サイズ以下に）（gazou-shukusho）— 販売中（2026-12-28）

- 開発・公開：2026-12-28（Ver.5.0、オーナーの依頼）。価格 500円・買い切り。Stripe：prod_VtJRCYp9jm13Rw／price_1UrWohKA1rNhuXonZmVdiNBK／plink_1UrWoqKA1rNhuXonWvVPjazf（https://buy.stripe.com/bJe6oI5KEa5ZdYgbwy1gs1t）、戻り先 /api/unlock?p=gazou-shukusho、metadata.slug あり
- なぜ：Microsoft Store の日本のトップ有料で、個人開発の単機能の画像ツール（シャキッ・チヂメル 1,000円、画像かんたん圧縮 480円など）が上位（`workspace/acquisition/msstore-genres-2026-12-28.md`）。申し込みフォームの「1MB以下」・メール添付・お便り。Store に出す前提（manifest・何もしない sw.js・アイコンあり）
- 既存との重複：店の商品に画像の縮小・圧縮は無い
- 中身：core.js（サイズの読み取り 1KB＝1024・大きさの計算・ファイル名・品質の二分探索・無圧縮 ZIP）、app.js（createImageBitmap で向きを補正して読み、canvas で段階的に縮小・書き出し。目標サイズに収まらなければ面積から見積もって縮める）
- 試験：`node ventures/gazou-shukusho/test-node.js`（13 PASS：サイズの書き方、縦横・幅・高さ・割合、拡大しない、ファイル名の重複・禁止文字、CRC32、品質の探索、日本語名の ZIP を Python の zipfile で検査）。Playwright（scratchpad の gz.py、ALL PASS）：PC/スマホで見本2枚→500KB以下・長い辺1600以下、ZIP の中身、向き=6 の写真が縦長で正しい向き、位置情報（Exif）が消える、透明な PNG は白、壊れたファイルの知らせ、PNG を 200KB 以下に（大きさを縮めて）、お試しは3枚まで、横スクロールなし、JS エラーなし、外部への通信なし
- お試し版は全機能、一度に3枚まで（画像に文字は入れない）

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（HEIC は Windows の Chrome・Edge で読めない、動画・PDF は不可、Exif は必ず消える、を明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（shop_gate 58 PASS・shop_tools_sync OK）、開き直しの選択肢に追加。本番で未購入 302・偽の解錠 400 を確認。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし（画像は読み込みも書き出しもブラウザの中だけ）。設定だけ localStorage |
| 著作権・商標 | ○（見本の画像はその場で描いた図形。他社の名前なし） |

## 法務チェック
- 禁止事項に当たらない。個人情報を集めない・送信しない。他人の写真の加工を勧める表現なし。体験談・実績の数字なし。返金：説明どおりに動かない場合7日以内
