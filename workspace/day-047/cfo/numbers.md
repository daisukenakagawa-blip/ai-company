# 47日目 主要指標（2027-01-02 朝 7時台 JST。自己テスト・自分の操作は除外）
| 指標 | 値 | 出所 |
|---|---|---|
| 前回の日報（1/1 朝）以降の売上 | **1件 980円**：はがき宛名（1/1 17:34、gs-msstore＝Store から入れたアプリ）。新しい購入者 | Stripe Charges・Checkout Sessions（実測） |
| 1月の売上（01-02 朝） | 980円（1件） | Stripe（実測） |
| 12月の売上（確定） | 24,020円（25件） | Stripe（実測） |
| 累計の売上 | 25,000円（26件：はがき宛名 25件 24,500円・封筒の宛名 1件 500円） | Stripe（実測） |
| 独立した有料顧客 | 24人（26件のうち同じ人の2回目が2件：12/11・12/13） | Stripe のメールの突き合わせ（実測。メールは記録しない） |
| 返金・異議 | 0・0（依頼も無し） | Stripe Refunds・Disputes（実測） |
| 決済手数料 | 今朝 48円を記帳（決済 39、Radar 12/31 分 9）。累計 1,295円 | Stripe balance_transaction（実測） |
| AI API 費用 | 1月 21.8円（上限 5,000円の 0.4%、自動の分析）。今日の作業は有料 API 未使用 | budget.py status（実測） |
| 1月の収支（01-02 朝） | 980 − 48 − 21.8 ＝ 約 +910円 | 計算 |
| 決済画面（1/1） | はがき宛名 支払い1（17:34 msstore）、未払い3（06:22 msstore・06:25 app-site は期限切れ、21:02 app-direct は開いたまま） | Stripe Checkout Sessions（実測） |
| 店の計測 1/1（19:17 まで） | 閲覧109・入口79・購入ボタン3 | metrics-latest.json（実測） |
| 14日の流入 | 直接・不明 697・ref:msstore 506・buy.stripe.com 24・platform 16・ref:x 15・Google 10 | metrics-latest.json（実測） |
| 14日の購入ボタン（経路別） | はがき宛名 msstore 26・app-direct 17・app-site 6・site 1・direct 1、封筒の宛名 app-site 1、ごみ出しカレンダー direct 1（自分の確認の owner-check・selftest は除外） | metrics-latest.json の buy_sources（実測） |
| KeyRelay | 登録0・利用0 | /stats（実測） |
| Apify | 外部の利用者0 | DASHBOARD.md |
