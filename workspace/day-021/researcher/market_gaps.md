# 21日目 研究：Market Gap Engine・Radar・入札朝刊・毎日の事業発掘（2026-12-07）

## Market Gap Engine（`scan.py 14`、981件）
- 1位は OSSInsight の終了（80リポジトリ。12/2 に C 判定済み：README の無料ウィジェットで払う主体なし）。2位以下は OSS 代替の一斉起票（Anil-matcha/awesome-open-source-saas-alternatives など、宣伝目的で需要の証拠にしない）と1件ずつの語。**新しい機会なし**
- 単発で目に付いたもの：Codeanywhere のサービス終了（1件）、"API keys are no longer free"（1件）。どちらも1リポジトリで規模の手がかりなし → 記録のみ

## Radar（12/6 分、`ops/agents/out/2026-12-06-radar.md`）
- 2段目で評価された3件（API 標準適合チェック 47点、Copilot 値上げ・移行支援 37点、AI 宛て文言の誤検知 43点）を一次資料で確かめた
  - **Copilot**：GitHub 公式ブログで、全プランが **2026-06-01 に従量課金（AI Credits）へ移行済み**。基本料金は据え置き（Pro $10・Pro+ $39・Business $19・Enterprise $39）、超過分は公開単価。変化は半年前に起きており、受け皿（各社の比較記事・公式の予算機能）も既にある → **C のまま（37点）**。Radar の「値上げ」の手がかりは古い変化の余波
  - API 標準適合チェック：元の Issue は文書の誤りの指摘1件で、支払いの話は無い → C のまま
- 選別が「既に起きた変化」と「EOL」に偏る傾向が続く。12/9 の評価で Radar の有料分析（1回約20円）の費用対効果を見直す材料にする（12月の新しい B 以上は0件）

## 入札朝刊（検証期間、`kkj_digest.py 1`）
- 12/7（月）朝：Web・システム（小規模）1件（重複除去後0）、翻訳・通訳0、イベント・会議運営0。週末明けで件数が少ない。外部には出していない（規約の確認前）

## 毎日の事業発掘（Ver.4.0）：デザイン業界 × 既存の売り場（Figma Community の有料プラグイン）
過去に調べていない業界（デザイン・制作）と売り場。kb の explored で重複なしを確認。最初に売り場の参加条件と AI・自動化の規約を確かめた（昨日の学び）。

| 順 | 項目 | 内容 |
|---|---|---|
| ① お金の流れ | デザイナー・企業が Figma Community でプラグインを買う（買い切り or 月額）。Figma が一律 **15%** を取る | Figma 公式ヘルプ「About selling Community resources」 |
| ② 払う人 | 世界の Figma 利用者（デザイナー・開発者・企業のチーム） | 公式 |
| ③ 理由 | 繰り返しの作業の省力化、Figma に無い機能の補完 | 推測 |
| ④ 不満 | 例：東アジアの縦書きが Figma に無い（公式フォーラムの要望 2024-03〜、閲覧2,826・票13前後）。ただし無料プラグイン（Vertical Text Multilingual、2026-02）が既に出ている | Figma フォーラム |
| ⑤ 参加できるか | プラグインの販売は**承認不要**（Figma サポート 2026-09-28 の回答）。日本は受け取り対象国。ただし Stripe の設定と本人確認はオーナーの作業。2026-03 に「価格欄が押せない」報告が複数あり、運営の回答なし（未解決） | 公式ヘルプ・フォーラム |
| ⑥ AI で改善できるか | プラグインの開発は AI で可能。同じ理由で他社も容易に作れる（無料で代替されやすい） | |
| ⑦ 届く方法 | Figma Community の検索（既に買い手が集まる売り場）。ただし無料プラグインが大半で、有料の売れ行きの数字は公開されていない | 未確認 |
| ⑧ 自動化 | 決済・納品・税は Figma が処理。購入後24時間は自動返金。公開後はほぼ自動 → **L4** | 公式 |
| ⑨ 利益 | 原価ほぼ0、手数料15%。売上が無ければ0 | |
| ⑩ 継続 | プラグインは月額課金も可（値上げは30日に1回・50%以内・16日前告知） | 公式 |

採点（Ver.4.0、100点）：支払い需要 8／到達 12／自動化 12／純利益 8／継続 6／優位性 2／初期費用の低さ 4／拡大 3 ＝ **55点・L4・中期** → **不採用（今は作らない）**
- 不採用の理由：**特定の不満に対する支払いの証拠が無い**（縦書きは票が少なく、無料プラグインが既にある）。新しい商品の開発になり「開発前の合格条件」①③⑦を満たさない。有料販売の開始にもオーナーの Stripe 設定が要る
- 学び：Figma は「売り場の参加は開いている・納品は自動」で条件は良い。弱いのは需要側。次に Figma を見るなら、プラグインの公開の利用者数で「よく使われるのに有料版が無い作業」を探す（数えるだけ、作らない）
- 出典：
  - [Figma Help: About selling Community resources](https://help.figma.com/hc/en-us/articles/12067637274519-About-selling-Community-resources)
  - [Figma Forum: 有料プラグインの申し込み（2026-09-28 サポート回答）](https://forum.figma.com/ask-the-community-7/how-do-i-actually-apply-to-sell-a-paid-plugin-support-chat-pointed-to-a-page-with-no-application-58465)
  - [Figma Forum: 販売の可否（2025〜2026-03 の経緯）](https://forum.figma.com/ask-the-community-7/is-it-currently-impossible-to-sell-a-figma-plugin-yes-or-no-42302)
  - [Figma Forum: East Asian vertical text](https://forum.figma.com/suggest-a-feature-11/east-asian-vertical-text-31111)
  - [GitHub Blog: Copilot is moving to usage-based billing](https://github.blog/news-insights/company-news/github-copilot-is-moving-to-usage-based-billing/)
