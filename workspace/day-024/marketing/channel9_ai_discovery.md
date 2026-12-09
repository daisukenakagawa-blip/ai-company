# 経路9「AI エージェントによる発見」の評価（2026-12-10）

## 何を確かめたか
- 店には llms.txt（`ventures/_shop/llms.txt`）・構造化データ（JSON-LD）・sitemap.xml が既にあり、robots.txt は全体を許可（/api/ だけ除外）。11/25 から稼働
- AI の検索・チャット（chatgpt.com・perplexity.ai・claude.ai・copilot.microsoft.com・gemini.google.com など）から人が来たかを、店の自社計測の流入元で数えた

## 結果（実測、`/api/metrics?days=14`、11/27〜12/10）
| 流入元 | 件数 |
|---|---|
| 直接・不明 | 116 |
| ref:msstore | 31 |
| www.google.com／www.google.co.jp | 8／2 |
| ref:x | 2 |
| Microsoft の審査用ドメイン（azurewebsites） | 1（審査の自動確認で、利用者ではない） |
| **AI の検索・チャット** | **0** |

- 注意：チャット AI の多くは Referer を付けないので、「直接・不明」に混ざっている可能性は否定できない（未確認）。少なくとも Referer で識別できる流入は0
- AI のクローラーが llms.txt を読んだかは、店の計測がボットを数えない設計のため不明（Cloudflare のログは未取得）

## 評価（channels.md の項目）
- 到達：0（実測）。**経路として未成立**。llms.txt を置くだけでは人が来ない
- 費用：0円（既に実装済み、維持費なし）
- 改善の余地：AI に「名前で推薦される」には、AI が参照する外部の場（Q&A・比較記事・公式ディレクトリ）での言及が要る。これは外部への投稿で、量産・宣伝目的の書き込みは禁止。今は追加の作業をしない
- 結論：**維持（追加投資なし）**。llms.txt・構造化データはそのまま残し、流入元に AI のドメインが出たら記録する。主力の経路は引き続き「既に買い手がいる売り場」（Microsoft Store は 14日で31人を運んだ唯一の経路）
