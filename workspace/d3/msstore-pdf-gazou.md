# Microsoft Store の提出物：PDF を画像（PNG・JPEG）に変換（2027-01-02 準備、承認待ち）

- 商品ページ：https://genhayl-shop.pages.dev/pdf-gazou/ （アプリから開くと `?ref=msstore`。manifest・何もしない sw.js・アイコンあり）
- なぜ：Store の日本のトップ有料に単機能のファイル道具（画像・PDF）が並ぶ（順位であって売上ではない）。PDF のチラシを SNS・LINE に載せる、資料に貼る、画像しか受け付けないフォームは通年（推定・未確認）
- 手順は賞状・画像の縮小と同じ：Partner Center で名前を予約 → https://www.pwabuilder.com に上の URL → Windows 用を作る（**App name を予約名と同じに**）→ 提出（約30分）
- 価格：無料（製品版は当店の Stripe で 500円）／カテゴリ：仕事効率化／プライバシーポリシー：https://genhayl-shop.pages.dev/privacy.html ／年齢区分：前回と同じ（デジタル商品の購入「はい」）
- 画像：`workspace/d3/msstore/pdf-gazou-1.png`・`pdf-gazou-2.png`（1366×768）、`pdf-gazou-box-1080.png`・`pdf-gazou-box-300.png`
- 同梱のライブラリ：pdf.js 5.4.530（Mozilla、Apache License 2.0。LICENSE を同梱し商品ページからリンク）・OpenJPEG／QCMS の wasm（各 LICENSE 同梱）
- 費用：0円

## 名前
PDF を画像（PNG・JPEG）に変換

## 説明
PDF をページごとの画像（PNG・JPEG・WebP）にします。
・解像度は 72〜600dpi、または長い辺・幅のピクセル（例：1600px）で
・変換するページを選べます（1-3, 5, 8- ／最後／奇数・偶数）
・いくつもの PDF をまとめて変換し、1枚ずつか ZIP で保存（名前_p01.png）
・日本語の PDF、写真やスキャンの PDF にも対応
・PDF はお使いのパソコンの中だけで処理し、どこにも送信しません
パスワードが必要な PDF と、印刷・コピーが制限された PDF は変換しません。
無料のお試し版で、すべての機能を3ページまで試せます。制限なしで使うには製品版（500円・買い切り）。

## 検索語（キーワード）
PDF 画像 変換, PDF PNG, PDF JPEG, 画像化, dpi, ページ, オフライン, ZIP
