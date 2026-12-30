# 市場機会の評価台帳

評価の項目は CLAUDE.md の「市場機会の評価」。根拠のない数値は「未確認」。GitHub の数は利用者数・購入者数として扱わない。

| 日付 | 対象 | 変化 | 判定 | 詳細 |
|---|---|---|---|---|
| 2026-11-24 | Lemon Squeezy | 2027-03-31 にサービス終了。移行先にライセンスキー機能なし | 実験中（KeyRelay） | `ventures/keyrelay/FACTS.md` |

### 追記（2026-11-24 深夜）Hacker News の反応（hn.algolia.com 公式 API、取得日 2026-11-24）
- 終了の投稿は 11/16〜11/17 に4本、最大でも 11 ポイント・コメント3件。反応は小さい（事実）
- ライセンス管理に触れたコメントは1件：「昨日デスクトップアプリ販売のために登録し、ライセンス管理に期待していた。代わりを探す」（https://news.ycombinator.com/item?id=50518944 のスレッド、bbx）（事実）
- そのコメントに競合の LicenseSpring が自社の宣伝で返信済み（同スレッド）（事実）。既存の競合が移行者を取りに来ている
- 解釈（AI の推測）：HN 上の移行需要の表明は今のところ1件。HN 投稿だけでは到達が限られる可能性が高い。競合（LicenseSpring・Keygen など）に対し、KeyRelay の優位は「LS と同じ API で、アプリ側の変更が URL 1か所」である点に絞られる
| 2026-11-25 | Last.fm API | 12/1 から API キーの持ち主に Pro（有料）が必要。持たないキーは停止（公式投稿 11/18 の転載で確認） | 不採用（C） | `workspace/day-012/researcher/market_gaps.md`。公式 Pro が約月5ユーロ（未確認）で、受け皿の単価が取れない。趣味の用途が中心で「止まると売上が止まる」条件にも当たらない |
| 2026-11-25 | npm の未修正パッケージ（extract-zip ほか） | 修正版のない脆弱性 | 不採用（C） | `workspace/day-012/researcher/lts_forks.md`。@keep-lts が同型の fork を無料公開済み、DL は本家の0.1%前後 |
| 2026-11-26 | 国内 SaaS の契約価格（案2 拠出型ベンチマーク） | 大口ほど価格非公開（主要20件中11件が一部・非公開） | 不採用（C） | `workspace/day-013/researcher/market_gaps.md`。マネーフォワード Admina の Vendor プランが3,000件超の価格データで診断・交渉代行を提供済み。当社はデータ・到達の両方で劣る |
| 2026-11-26 | 年賀状の宛名印刷（Google Workspace Marketplace） | 同業アドオンが 11/20 に掲載更新、Pro 月500円 | 記録のみ（経路の候補） | `workspace/day-013/marketing/channel_workspace_marketplace.md`。作り直しとオーナーの Google アカウント作業が必要なため見送り |
| 2026-11-27 | Google Custom Search JSON API | 2027-01-01 までに移行が必要（公式ブログ「Updates to our Web Search Products & Programmable Search Engine Capabilities」2026-01-20：「Your transition to an alternative solution needs to be completed by January 1, 2027.」）。公式の代替は Vertex AI Search（50ドメインまで）・全 Web 検索は問い合わせ | 不採用（C） | `workspace/day-014/researcher/market_gaps.md`。需要は本物（OSS の移行 Issue あり）だが、Brave・Firecrawl・Apify などが移行ガイドで既に受け皿を出している。当社は検索の索引を持たず、Google の結果の取得は規約違反、他社 API の再販は費用発生。止まると売上が止まる API ではあるが、勝てる資産がない |
| 2026-11-28 | Libraries.io API | 11/30 に API 終了（shields.io の公開 Issue #12320 の題名。libraries.io は sonarsource.com に転送） | 不採用（C） | `workspace/day-015/researcher/market_gaps.md`。全パッケージ市場の索引が要り、無料の代替（ecosyste.ms 等、未確認）が先行。払う主体なし |
| 2026-11-28 | Last.fm API（再確認） | 12/1 から Pro 必須（Pro 月 $4.99）。ListenBrainz への移行要望が別々の2リポジトリ | 不採用（C）のまま | 受け皿は無料。払う上限が Pro の額 |
| 2026-12-02 | 住宅宿泊事業（民泊）の定期報告 | 2か月ごとの報告義務（観光庁、届出住宅 44,555件・2026-11-16） | 不採用（C） | `workspace/day-016/researcher/market_gaps.md`。観光庁の無料ソフトが報告用 CSV を作る。払う層は管理業者・PMS が抱える |
| 2026-12-02 | OSSInsight（PingCAP）・Apple Support Community・docxtpl の保守終了 | 終了・保守終了（GitHub Issue の題名） | 不採用（C） | 無料サービスで払う主体なし。docxtpl は同じ文面の一斉起票で需要の数にしない |
| 2026-12-02 | Radar 11/29〜12/1（OpenAI 旧モデル・Redis 8.0・Spring Boot 4.0 の EOL） | ソフトウェアの EOL | C のまま | 移行の代行・診断で、無料の終了通知が先行。選別が EOL に偏っている |
| 2026-12-03 | 運送業の実運送体制管理簿（2025-04 施行、元請の作成義務） | 新しい法定帳簿 | 不採用（C、38点） | `workspace/day-017/researcher/market_gaps.md`。無料の Excel 雛形（ライナロジクス）と TMS 大手の標準機能が先行、到達経路なし |
| 2026-12-03 | Gap Engine 上位（OSSInsight 12/4 終了・OSS 代替の一斉起票） | 終了・移行先さがし | C のまま | OSSInsight は 12/2 判定済み。一斉起票は宣伝で需要の証拠にしない |
| 2026-12-04 | カスハラ防止措置（2026-10-01 施行、全事業主の義務） | 新しい法定措置 | 不採用（C、36点） | `workspace/day-018/researcher/market_gaps.md`。厚労省・自治体の無料マニュアルと社労士・研修会社が先行、到達経路なし |
| 2026-12-04 | Adobe Acrobat Pro 2020 買い切り版の認証停止（Radar 最上位） | ソフトウェアのサポート終了 | 保留（C 寄り） | 受け皿（サブスク・無料の PDF 編集）が多く、当社の道具に払う理由がない。認証回避は扱わない |
| 2026-12-05 | Gap Engine 上位（OSSInsight・OSS 代替の一斉起票・Google CSE の置き換え提案） | 終了・移行先さがし | C のまま | いずれも判定済み。再評価の理由なし |
| 2026-12-05 | 年賀状の宛名印刷 × Google Workspace Marketplace のアドオン | 新しい売り場・季節需要 | 不採用（今季、46点・L4） | `workspace/day-019/researcher/market_gaps.md`。年賀はがき発行 前年比25.7%減、同種のアドオンが11/20に先行、公開にはオーナーの Google の作業と審査が要り締切に間に合わない |
| 2026-12-06 | Gap Engine 上位（Core・Runtime・Gateway など API 廃止の一般語）・Radar 12/5（Ubuntu 22.04・Ansible-core 2.20 の EOL、OSSInsight） | ソフトウェアの EOL・移行先さがし | C のまま | `workspace/day-020/researcher/market_gaps.md`。特定のサービスに結びつかない、または無料の公式移行ガイド・有料延長（ESM）が受け皿 |
| 2026-12-06 | Etsy のデジタルダウンロード（海外の消費者向け売り場） | 売り場の AI 方針の更新（2026-10-22、報道） | 不採用（41点・L2） | `workspace/day-020/researcher/market_gaps.md`。人が関わらないボット生成の出品は削除対象、出品料が売れなくても掛かる、作るのが容易で優位性なし |
| 2026-12-07 | Gap Engine 上位（OSSInsight・OSS 代替の一斉起票・Codeanywhere 終了1件）・Radar 12/6（Copilot の従量課金化、API 標準適合チェック） | 終了・料金体系の変更 | C のまま | `workspace/day-021/researcher/market_gaps.md`。Copilot は 2026-06-01 に移行済み（GitHub 公式）で基本料金は据え置き、受け皿あり |
| 2026-12-07 | Figma Community の有料プラグイン（デザイン業界の既存の売り場） | 売り場の参加条件（プラグイン販売は承認不要、2026-09 サポート回答） | 不採用（今は作らない、55点・L4） | `workspace/day-021/researcher/market_gaps.md`。特定の不満への支払いの証拠なし（縦書きの要望は票が少なく無料プラグインあり） |
| 2026-12-08 | Gap Engine 上位（OSSInsight・OSS 代替の一斉起票・Google CSE の置き換え） | 終了・移行先さがし | C のまま | いずれも判定済み。再評価の理由なし |
| 2026-12-08 | freee アプリストアの有料連携アプリ（会計・バックオフィス） | 売り場の参加条件（審査1〜2か月・Stripe で月額販売） | 不採用（今は作らない、44点・L3） | `workspace/day-022/researcher/market_gaps.md`。特定の不満への支払いの証拠なし、会計データの安全責任が重い |
| 2026-12-09 | Gap Engine 上位（OSSInsight・OSS 代替の一斉起票）・Radar 12/8（docxtpl 開発終了・Claude 値上げの言及・paste 開発終了） | 終了・移行先さがし・値上げ | C のまま | docxtpl は後継 fork の作者自身の一斉提案で独立の需要ではない。値上げは公式発表を確認できず事実扱いしない。`workspace/day-023/researcher/market_gaps.md` |
| 2026-12-09 | Teachers Pay Teachers（教育：教材の売り場） | 売り場の AI 方針（2026-10 に AI 生成教材を禁止する方針、報道） | 不採用（30点・L2） | 合格条件：需要あり／対象明確／支払う理由あり／到達（売り場）あり／自動納品可／収益性検証不可／優位性なし。決め手は AI 生成の禁止。`workspace/day-023/researcher/market_gaps.md` |
| 2026-12-09 | 入札朝刊（官公需 API）14日間の検証の終わり | 公開データの配信 | 終了（外部に出さない） | 重複除去後 イベント32・翻訳4・Web15件、誤分類多・締切全件不明。`workspace/day-023/researcher/market_gaps.md` |
| 2026-12-10 | Gap Engine 上位（OSSInsight・OSS 代替の一斉起票）・Radar 12/9（OpenAI 旧モデルの停止・README ウィジェット・API ドキュメント） | 終了・API の廃止 | C のまま | OpenAI は一次資料で確認（Deprecations：gpt-4o／4o-mini／4.1／4.1-mini の各スナップショットが 2027-01-14 停止、告知 2026-10-14、後継 gpt-6-luna）。受け皿は無料（公式通知・移行記事・grep）で払う主体なし。`workspace/day-024/researcher/market_gaps.md` |
| 2026-12-10 | Unity Asset Store（ゲーム開発：素材・道具の売り場） | 売り場の AI 方針（AI 生成は開示で可、量産は却下対象） | 不採用（今は作らない、47点・L4） | 合格条件：需要△／対象○／理由△／到達○／自動納品○／収益性の検証×（販売数非公開）／優位性×。Unity エディタでの検証が当社の環境でできない。`workspace/day-024/researcher/market_gaps.md` |
| 2026-12-11 | Gap Engine 上位（OSSInsight 78・OSS 代替の一斉起票・API キーの無料終了1件）・Radar 12/10（OpenAI 旧モデル・OSSInsight・Claude/Copilot 値上げの言及） | 終了・移行先さがし・値上げ | C のまま | いずれも判定済みで新しい手がかりなし。12/11 の Radar 分析ファイルは朝の時点で未生成。`workspace/day-025/researcher/market_gaps.md` |
| 2026-12-11 | WordPress.org プラグインディレクトリ（Web 制作・中小企業サイト：無料＋外部の有料アドオン） | 売り場の参加条件（AI 生成の禁止なし・GPL・試用版の禁止） | 不採用（今は作らない、51点・L3） | 合格条件：需要△（WPForms など有料版の市場はあるが日本固有の不満は未確認）／対象○／理由△／到達○（管理画面の検索）／自動納品△（ライセンス管理が別に要る）／収益性の検証×／優位性×。`workspace/day-025/researcher/market_gaps.md` |
| 2026-12-12 | Gap Engine 上位（OSSInsight 79・OSS 代替の一斉起票）・Radar 12/11（OpenAI・Claude・OpenRouter の値上げ・廃止、Rust の保守終了 crate） | 判定済みの題材の繰り返し | 新しい機会なし | `workspace/day-026/researcher/market_gaps.md` |
| 2026-12-12 | ストック素材の売り場（Adobe Stock・PIXTA、AI 生成素材の委託販売） | 公式：PIXTA が AI 生成素材の販売を 2026-05-22 で終了、Adobe Stock は表示すれば可・類似作の量産禁止 | 不採用（34点・L3・短期）。供給過剰・量産が前提・優位性なし | 同上 |
| 2026-12-16 | Gap Engine 上位（OSSInsight 77・OSS 代替の一斉起票） | 判定済みの題材の繰り返し | 新しい機会なし（2位以下は2リポジトリ以下） | `workspace/market-gaps/signals-2026-12-16.md` |
| 2026-12-17 | Gap Engine 上位（OSSInsight 46・ほかは2リポジトリ以下） | 判定済みの題材の繰り返し | 新しい機会なし | `workspace/market-gaps/signals-2026-12-17.md` |
| 2026-12-18 | Gap Engine 上位（Bluetooth 2・ほかは1リポジトリ） | 誤検出と個別の要望 | 新しい機会なし | `workspace/market-gaps/signals-2026-12-18.md` |
| 2026-12-19 | Gap Engine 上位（Google の Content API for Shopping → Merchant API 13リポジトリ・ほかは2以下） | 既知の移行（Google の公式発表済み）の残り作業。当社の店の顧客（事務・行事の世話役）と無関係 | 新しい機会なし | `workspace/market-gaps/signals-2026-12-19.md` |
| 2026-12-26 | Gap Engine 上位（Content API for Shopping → Merchant API 13・Bluetooth 2・SQLite 2・Deezer の公開 API の終了 1） | 既知の移行の残り作業と個別の要望。Deezer は1リポジトリだけで、当社の顧客（事務・行事の世話役）と無関係 | 新しい機会なし。scan.py の「終わらない」は不具合ではなく、検索35回×7秒の待ち（約5分）が 110 秒の打ち切りより長かったため。今日は 500 秒で完走（1,170件） | `workspace/market-gaps/signals-2026-12-26.md` |
| 2026-12-28 | Gap Engine 上位（Content API for Shopping → Merchant API 12・Find／PS5／Access／Dock／ZooKeeper は2〜3リポジトリ・Deezer の公開 API の終了 1） | 既知の移行の残り作業・誤検出（「shutting down」の文脈違い）と個別の要望 | 新しい機会なし | `workspace/market-gaps/signals-2026-12-28.md`。当社の顧客（事務・行事の世話役）と無関係 |
| 2026-12-30 | Gap Engine 上位（Content API for Shopping → Merchant API 11・Vercel／Anthropic の値上げ・PostgreSQL・Request は3リポジトリ・Acrobat の代替を探す1） | 既知の移行の残り作業と個別の要望・誤検出。Acrobat の代替を探す話題は、今日公開した PDF の結合・分割（Windows で PDF をまとめる需要）と同じ方向だが1リポジトリで需要の証拠にならない | 新しい機会なし | `workspace/market-gaps/signals-2026-12-30.md`。scan.py 完走（1,140件） |
| 2026-12-31 | Gap Engine 上位（Content API for Shopping → Merchant API 11・PostgreSQL／Request／ESLint は3リポジトリ・ほかは1〜2で誤検出が多い〔「archived」「shutting down」の文脈違い〕） | 既知の移行の残り作業と個別の要望。当社の顧客（事務・行事の世話役）と無関係 | 新しい機会なし | `workspace/market-gaps/signals-2026-12-31.md` |
