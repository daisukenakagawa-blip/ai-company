# 46日目 主要指標（2027-01-01 朝 7時 JST。自己テスト・自分の操作は除外）
| 指標 | 値 | 出所 |
|---|---|---|
| 前回の日報（12/31 朝）以降の売上 | **1件 980円**：はがき宛名（12/31 11:04、gs-app-direct＝Store から入れたアプリの中）。新しい購入者 | Stripe Charges・Checkout Sessions（実測） |
| 12月の売上（確定） | 24,020円（25件：はがき宛名 24件 23,520円・封筒の宛名 1件 500円） | Stripe（実測） |
| 1月の売上（01-01 朝） | 0円 | Stripe（実測） |
| 累計の売上 | 24,020円 | Stripe（実測） |
| 独立した有料顧客 | 23人（25件のうち同じ人の2回目が2件：12/11・12/13） | Stripe のメールの突き合わせ（実測。メールは記録しない） |
| 返金・異議 | 0・0（依頼も無し） | Stripe Refunds・Disputes（実測） |
| 決済手数料 | 12月 1,247円（今朝 63円を記帳：決済 39、Radar 12/30 分 24） | Stripe balance_transaction（実測） |
| AI API 費用 | 12月 504.5円（上限 5,000円の 10.1%）。今日の作業は有料 API 未使用（自動の分析 0.4円） | budget.py status（実測） |
| 12月の収支 | 24,020 − 1,247 − 504.5 ＝ 約 +22,268円 | 計算 |
| 1月の収支（01-01 朝） | 0円 | 計算 |
| 決済画面（12/31 以降） | はがき宛名 支払い1（12/31 10:51 app-direct）、未払い2（01-01 06:22 msstore・06:25 app-site、開いたまま） | Stripe Checkout Sessions（実測） |
| 店の計測 12/31（18:53 まで） | 閲覧50・入口33・購入ボタン1 | metrics-latest.json（実測） |
| 14日の流入 | 直接・不明 660・ref:msstore 463・buy.stripe.com 23・ref:x 15・platform 14・Google 10。Microsoft の認定の環境（azurewebsites）から1（提出中のアプリの審査とみられる、推定） | metrics-latest.json（実測） |
| KeyRelay | 登録0・利用0 | /stats（実測） |
| Apify | 外部の利用者0 | DASHBOARD.md |
