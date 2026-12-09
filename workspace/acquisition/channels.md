# Customer Acquisition Engine：経路の一覧と評価（Ver.2.0 第3条、2026-11-24 開始）

目的：商品を作る前に、購入者が流入する経路を見つけ、実際の顧客獲得につなげる。公開するだけで終わらせず、流入を測る。
測る段階（共通）：訪問 → 登録 → 利用 → 決済開始 → 購入 → 継続利用。自分の操作・自己テストは数えない。

## 評価の項目（1経路ごと）
規約で許されるか／登録・掲載の費用／審査の有無／その経路で探している人の具体的な証拠（一次資料）／流入を測る方法／自動で回るか／自社事業（店・KeyRelay）で使えるか／承認区分（autonomy.md）

## 経路の一覧（状態：未調査＝まだ根拠なし）
| # | 経路 | 例 | 店 | KeyRelay | 状態 |
|---|---|---|---|---|---|
| 1 | 既存サービスの公式アプリストア | Stripe App Marketplace、Shopify App Store、Google Workspace Marketplace | 見送り（作り直し・オーナー作業） | 候補 | 11/26：宛名印刷の同業が Workspace Marketplace に掲載（`workspace/day-013/marketing/channel_workspace_marketplace.md`） |
| 2 | 拡張機能市場 | Chrome Web Store、VS Code Marketplace | 候補 | | 未調査 |
| 3 | 正規のプラグイン市場 | WordPress.org、Figma Community | | | 未調査 |
| 4 | API ディレクトリ | RapidAPI、公開 API 一覧 | | 候補 | 未調査 |
| 5 | 開発者向けパッケージ市場 | npm、PyPI、Packagist（LS 互換クライアント） | 不可 | 効果小 | 評価済み 11/25：単独では不可。個人の drop-in fork は本家の0.1%前後の DL（`workspace/day-012/marketing/channel5_package_registry.md`） |
| 6 | 既存サービスへの連携機能 | LS の移行ドキュメント、Stripe の連携 | | 候補 | 未調査 |
| 7 | 検索需要が確認できる無料ツール | 店の無料お試し、エラー別の解決ページ | 候補 | 候補 | 未調査 |
| 8 | 利用者が他の利用者を呼ぶ仕組み | 印刷物・共有ファイルに出所を表示 | 候補 | | 未調査 |
| 9 | AI エージェントによる発見 | llms.txt、MCP サーバーの公開一覧、OpenAPI | 維持（追加投資なし） | 候補 | 評価済み 12/10：llms.txt・JSON-LD は稼働中だが、14日で AI の検索・チャットからの流入0（実測。Referer なしは識別不可）（`workspace/day-024/marketing/channel9_ai_discovery.md`） |
| 10 | 商品そのものが集客経路 | KeyRelay の受け取りページ、出力ファイル | | 候補 | 未調査 |

## 計測の現状
- 店：訪問・流入元・お試しの操作・購入ボタン＝自社計測 `/api/stats`（2026-11-25〜、`lib/shop_metrics.js`）。Cloudflare Web Analytics（11/24 設定）は実行環境から読めない。決済開始・購入・返金＝Stripe
- 経路の調査と承認依頼案（2026-11-25）：`channels-2026-11-25.md`
- KeyRelay：登録・取り込み・確認 API の回数＝`/stats`。訪問は未計測
