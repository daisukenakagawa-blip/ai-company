# AgentMint Factory ダッシュボード（2026-11-29）

## 費用0円の見張り

- 判定：**OK**（2026-11-29T03:04:01+00:00）
- Apify：プラン FREE、今月の利用 $0.025939327978690196 / 上限 $5（0.0052）
- GitHub：公開リポジトリ=True
- 外部への支払い：0円

## 商品別の損益（売上・手数料・計算費は Console の Analytics の書き出しが無ければ「未確認」）

外部＝公開の統計から自分（オーナー・AI の試験）の実行を引いた数。自分の試験は実績に数えない。

| 商品 | 状態 | 外部の利用者（30日） | 外部の実行（30日） | 自分の実行（30日） | 失敗率 | 有料利用者 | 売上 USD | 手数料 USD | 計算費 USD | 純利益 USD | 自分の試験費 USD（無料枠） |
|---|---|---|---|---|---|---|---|---|---|---|---|
| preponderant_swift/dataset-merge-dedup | 公開 2026-11-27 8:14 JST（Pay per event $0.20/1,000件、本人確認は審査中） | 0 | 0 | 11 |  | 未確認 | 未確認 | 未確認 | 未確認 | 未確認 | 0.00164 |
| preponderant_swift/image-convert-compress | private・開発停止中（2026-11-27 オーナー方針） | 0 | 0 | 2 |  | 未確認 | 未確認 | 未確認 | 未確認 | 未確認 | 0.0003 |
| preponderant_swift/pdf-text-extract | private・開発停止中（2026-11-27 オーナー方針） | 0 | 0 | 1 |  | 未確認 | 未確認 | 未確認 | 未確認 | 未確認 | 0.00018 |

## 料金設定の確認（二重課金の防止）

| 商品 | Apify 上の設定 | 問題 |
|---|---|---|
| dataset-merge-dedup | apify-actor-start $5e-05, apify-default-dataset-item $0.0002 | なし |
| image-convert-compress | 未設定（無料。公開しても誰にも課金されない） | なし |
| pdf-text-extract | 未設定（無料。公開しても誰にも課金されない） | なし |

## 競合（公開 API）

| Actor | 30日利用者 | 30日実行 | 失敗率 |
|---|---|---|---|
| lukaskrivka/dedup-datasets-limited-permissions | 601 | 1882 | 0.657 |
| humble-echidna/dataset-transform | 107 | 1078 | 0.009 |
| rl1987/jq-helper | 78 | 149 | 0.007 |
| nerolabs/dataset-filter-transform | 60 | 757 | 0.098 |
| saliga/dataset-merge-dedupe | 60 | 355 | 0.014 |
| tidydata/merge-dedupe-datasets | 63 | 801 | 0.004 |
| marielise.dev/image-converter | 111 | 1013 | 0.115 |
| gazidev/base64-file-converter | 31 | 138 | 0.0 |
| memo23/pdf-text-extractor | 167 | 21527 | 0.001 |
| automation-lab/pdf-text-extractor | 128 | 1157 | 0.007 |
