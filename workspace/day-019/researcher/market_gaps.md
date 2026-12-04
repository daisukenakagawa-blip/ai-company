# 19日目 Market Gap Engine・入札朝刊・毎日の事業発掘（2026-12-05）

## Gap Engine（`python3 ventures/_gap/scan.py 14`、979件、失敗0）
- 上位は昨日までと同じ：OSSInsight の終了（81リポジトリ、12/2 に C 判定済み・README の無料ウィジェットで払う主体なし）、OSS 代替の一斉起票（Anil-matcha/awesome-open-source-saas-alternatives など、宣伝目的で需要の証拠にしない）
- Google Programmable Search（Custom Search JSON API）の置き換え Issue（Keenable の提案が3件）：11/27 判定済み（C、2027-01-01 移行期限、受け皿が多く当社に資産がない）。同じ会社による一斉提案で、需要の増加とは数えない
- Last.fm API の有料化（12/1）：11/28 判定済み（C）
- 新しい有望な機会：なし

## Radar
- 12/5 5:23 JST の AI 分析（ai-paid.yml）は 6:55 JST の時点で GitHub の予定実行がまだ動いていない（GitHub の予定実行の遅れ）。新しい分析なし。費用0円

## 入札朝刊（`kkj_digest.py 1`、社内検証・外部に出さない）
- 翻訳・通訳 1件、イベント・会議運営 1件、Web・システム（小規模）2件。検証は 12/9 まで継続

## 毎日の事業発掘：個人・小規模事業者の年末年始（年賀状の宛名）× 既存の売り場（Google Workspace Marketplace）
昨日の学び（法定義務型は3日続けて無料の公的雛形に負けた）から、法律以外で「既に買い手が集まる売り場の中の需要」を調べた。
1. お金の流れ：年賀はがき（2027年用 当初発行 約5億5,600万枚、**前年比25.7%減**、16年連続減。熊本日日新聞 2026-08-31 の日本郵便発表の報道）。宛名は手書き・宛名ソフト（買い切り）・印刷サービスの宛名印刷・日本郵便の無料ソフトで作られる
2. 払う人：住所録をスプレッドシートで持つ個人・小さな事業者・PTA や町内会の世話役
3. 理由：縦書きの宛名・漢数字・連名の配置を自分で整えるのが面倒
4. 不満：PC の宛名ソフトを持っていない／スプレッドシートの住所録をそのまま使いたい（推測）
5. 参加：可能。当社の店に「はがきの宛名印刷」（980円）があり、Microsoft Store にも出ている
6. 到達：Google Workspace Marketplace の検索。**株式会社NEXS が 2026-11-20 に同じ用途のアドオンを掲載**（宛名印刷は Pro 月額500円・年額1,500円、レビュー0件、インストール数は未確認＝ページに無ラベルの「9」があるが何の数か不明）
7. 自動化：L4（Marketplace は課金を代行しないので自前の Stripe。納品はアドオンの有料機能の解放）
8. 利益：原価ほぼ0円だが、公開には Google Cloud のプロジェクト・OAuth 同意画面・Marketplace SDK の設定と審査（オーナーの Google アカウント）が要る。締切（12/27 投函目安）までに審査が通る見込みは低い
9. 継続：毎年12月だけ。市場は毎年縮む
- 採点（Ver.4.0）：支払い需要8／到達10／自動化13／純利益6／継続3／優位3／初期費用5／拡大2 ＝ **46点・L4・短期**
- **判定：今季は不採用**。kb：`opp-2026-12-05-nenga-atena-workspace`。既存の宛名印刷は Microsoft Store と店で続ける（新しい商品は作らない）
- 学び：売り場があっても「季節もの×縮小市場×無料の公的手段（日本郵便）」は弱い。Workspace Marketplace は通年の事務の道具（名簿・CSV の整理）なら再評価の余地。ただし作り直しとオーナーの Google 作業が要る点は 11/26 の評価と同じ

出典：
- https://kumanichi.com/articles/2030915
- https://workspace.google.com/marketplace/app/%E5%B9%B4%E8%B3%80%E7%8A%B6%E3%83%BB%E5%AE%9B%E5%90%8D%E5%8D%B0%E5%88%B7_%E2%80%93_%E5%90%8D%E7%B0%BF%E3%83%BB%E5%AE%9B%E5%90%8D%E3%83%84%E3%83%BC%E3%83%AB_nexs/921240768308
- https://mailmeteor.com/blog/monetize-google-workspace-addon
- https://developers.google.com/workspace/add-ons/concepts/editor-scopes
