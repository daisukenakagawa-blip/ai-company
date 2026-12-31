# 46日目 集客
- 実測：14日の流入は 直接・不明 660・ref:msstore 463（Store から入れたアプリ）・buy.stripe.com 23・ref:x 15・platform 14・Google 10。経路の分かる購入はほぼ Store から入れたアプリの中
- 「platform」の確認：functions/api/buy.js は、インストールしたアプリの表示（standalone）から押された購入ボタンに「app-」を付ける。「platform」自体は流入元として記録された値（Referer のホスト名か ?ref= の値、lib/shop_metrics.js）で、どこのリンクから来たかは未確認のまま（14日で14回）。次回、/api/metrics の source_country と入口のページで手がかりを探す
- 実行：Store の提出物2本（pdf-bangou・shoumei-shashin）を用意し承認依頼。店のトップの季節の欄を1〜3月の並びに。IndexNow は shop-growth が push のたびに自動送信
- 外部への投稿はなし
