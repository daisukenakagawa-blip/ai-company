# AgentMint Factory ダッシュボード（2026-12-25）

## 費用0円の見張り

- 判定：**OK**（2026-12-25T02:37:39+00:00）
- Apify：プラン FREE、今月の利用 $0.029958728735186034 / 上限 $5（0.006）
- GitHub：公開リポジトリ=True
- 外部への支払い：0円

## 商品別の損益（売上・手数料・計算費は Console の Analytics の書き出しが無ければ「未確認」）

外部＝公開の統計から自分（オーナー・AI の試験）の実行を引いた数。自分の試験は実績に数えない。

| 商品 | 状態 | 外部の利用者（30日） | 外部の実行（30日） | 自分の実行（30日） | 失敗率 | 有料利用者 | 売上 USD | 手数料 USD | 計算費 USD | 純利益 USD | 自分の試験費 USD（無料枠） |
|---|---|---|---|---|---|---|---|---|---|---|---|
| preponderant_swift/dataset-merge-dedup | 公開 2026-11-27 8:14 JST（Pay per event $0.20/1,000件、本人確認は審査中） | 0 | 0 | 10 |  | 未確認 | 未確認 | 未確認 | 未確認 | 未確認 | 0 |
| preponderant_swift/image-convert-compress | private・開発停止中（2026-11-27 オーナー方針） | 0 | 0 | 0 |  | 未確認 | 未確認 | 未確認 | 未確認 | 未確認 | 0 |
| preponderant_swift/pdf-text-extract | private・開発停止中（2026-11-27 オーナー方針） | 0 | 0 | 0 |  | 未確認 | 未確認 | 未確認 | 未確認 | 未確認 | 0 |

## 料金設定の確認（二重課金の防止）

| 商品 | Apify 上の設定 | 問題 |
|---|---|---|
| dataset-merge-dedup | apify-actor-start $5e-05, apify-default-dataset-item $0.0002 | なし |
| image-convert-compress | 未設定（無料。公開しても誰にも課金されない） | なし |
| pdf-text-extract | 未設定（無料。公開しても誰にも課金されない） | なし |

## 競合（公開 API）

| Actor | 30日利用者 | 30日実行 | 失敗率 |
|---|---|---|---|
| lukaskrivka/dedup-datasets-limited-permissions | 567 | 1397 | 0.611 |
| humble-echidna/dataset-transform | 86 | 557 | 0.005 |
| rl1987/jq-helper | 176 | 367 | 0.003 |
| nerolabs/dataset-filter-transform | 22 | 212 | 0.009 |
| saliga/dataset-merge-dedupe | 45 | 243 | 0.008 |
| tidydata/merge-dedupe-datasets | 78 | 828 | 0.007 |
| marielise.dev/image-converter | 149 | 1937 | 0.076 |
| gazidev/base64-file-converter | 126 | 525 | 0.002 |
| memo23/pdf-text-extractor | 118 | 4269 | 0.001 |
| automation-lab/pdf-text-extractor | 177 | 1961 | 0.009 |
