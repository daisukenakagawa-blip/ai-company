# Microsoft Store の提出物：はがきの文面印刷（寒中見舞い・挨拶状）

- 商品ページ：https://genhayl-shop.pages.dev/hagaki-bunmen/ （アプリから開くと `?ref=msstore` が付き、経路を数えられる）
- 時期：寒中見舞いは1月8日ごろ〜2月3日。審査は通常1〜3日のため、**1月5日までの提出**が目安
- 手順は `pilot-d-msstore.md` の 2〜4 と同じ（登録と本人確認は済み。約30分）：名前を予約 → 製品 ID の3つを控える → https://www.pwabuilder.com に上の URL を入れて Windows 用を作る → 提出
- 価格：無料（製品版は当店の Stripe で 500円）／カテゴリ：仕事効率化／プライバシーポリシー：https://genhayl-shop.pages.dev/privacy.html ／年齢区分：前回と同じ（デジタル商品の購入「はい」）
- 画像：`workspace/d3/msstore/hagaki-bunmen-1.png`・`-2.png`（1366×768）、`hagaki-bunmen-box-1080.png`・`-box-300.png`
- 費用：0円

## 名前
はがきの文面印刷（寒中見舞い・挨拶状）

## 説明
寒中見舞い・余寒見舞い・喪中はがき・引っ越しや転勤の挨拶・お礼状の文面（裏面）を、縦書きではがきに印刷します。
・12種類の文例から選んで直すだけ。文字の大きさと折り返しは自動でそろいます
・住所録の「一言」の列から、宛先ごとに違うひとことを入れられます
・絵柄（雪の結晶・梅・桜など）や、手持ちの写真1枚を入れられます
・入力した内容はお使いのパソコンの中だけで処理し、どこにも送信しません
無料のお試し版で、すべての機能と先頭2枚の印刷を試せます（「お試し版」の文字が入ります）。全部の印刷は製品版（500円・買い切り）。宛名面は別のアプリ「はがきの宛名印刷（縦書き）」をお使いください。

## 実施記録
- 2026-12-21 21:20〜21:35 JST：オーナーが Partner Center で名前「はがきの文面印刷（寒中見舞い・挨拶状）」を予約（Store ID 9MTPPKS3DZQF、下書き段階）。製品の ID：Package/Identity/Name genhayl.2413836F4E7F1、Publisher CN=C7E5E72C-841A-45C0-B07E-4DD6C83A9CB1、PublisherDisplayName genhayl（Publisher は はがき宛名と同じアカウント）
- PWABuilder の Windows のパッケージ作成が「Failed to fetch / We couldn't package your PWA for the store」で失敗（Chrome・シークレット・Edge のどれでも）。当店の manifest・アイコン・sw.js は 200 で取得でき、合格済みの atena-hagaki と同じ形のため、PWABuilder のパッケージ作成サーバー側の不調と判断（推定）
- 残り：ステップ3（PWABuilder でパッケージ作成）から再開 → ステップ4（提出）。1月5日まで
- 2026-12-22 15:35 JST ごろ：オーナーが PWABuilder で再実行し、Windows のパッケージ（zip）の作成に成功（レポートはエラー0・警告3）。残り：ステップ4（Partner Center で提出）
- 2026-12-23 0:52 JST ごろ：Partner Center へのパッケージのアップロードで「マニフェスト（Package/Properties/DisplayName）では予約していない表示名が使用されています：はがき文面」のエラー。PWABuilder の App name が manifest の short_name（はがき文面）になっていたため。PWABuilder の Windows の設定で App name を予約名「はがきの文面印刷（寒中見舞い・挨拶状）」にして作り直す（次の商品でも同じ点に注意）
