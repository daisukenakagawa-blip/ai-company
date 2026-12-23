# ポチ袋の名入れ印刷（お年玉袋・宛名と差出人入り）（pochi-bukuro）— 販売中（2026-12-24）

- 開発・公開：2026-12-24（Ver.5.0）。価格 300円・買い切り。Stripe：prod_Vrh1iHngqBQTMx／price_1UpxdZKA1rNhuXonY7h3P6RK／plink_1UpxddKA1rNhuXonwrNF9RQF（https://buy.stripe.com/3cI28s1uo4LF1budEG1gs1k）、戻り先 /api/unlock?p=pochi-bukuro、metadata.slug あり
- なぜ：買っているのは年末に家で印刷する人（はがき宛名、独立した購入者10人・Microsoft Store 経由）。同じ人が正月に困る「孫・甥・姪へのお年玉袋」に横展開。新年会の寸志・旅館の心付け・入学祝いで1〜4月も
- 点数（AI の主観）：46点。無料のポチ袋の展開図・市販品が多く、需要の根拠は季節の慣習だけ（道具への支払いの証拠は無い）。差は「宛名・差出人・金額を入れた袋を一覧から何人分も一度に」「名前の長さに合わせた文字の大きさ」。作る費用がほぼ無いため実証。判断 2027-01-31（閲覧20未満なら集客は未検証）
- 既存との重複：noshi-gami（品物に掛けるのし紙）・nafuda・onamae-seal とは紙・用途が違う。袋の展開図は既存に無い
- 中身：`ventures/_shop/pochi-bukuro/`（core.js＝寸法・文字の配置、app.js＝SVG の展開図・柄・描画）。`python3 ventures/pochi-bukuro/build.py && python3 ventures/_shop_paid/embed.py && python3 ventures/_marketing/add_jsonld.py`
- 試験：`node ventures/pochi-bukuro/test-node.js`（8 PASS。2,496 通りで文字が面からはみ出さない・重ならない・表書きが札の中、A4 に2枚で紙の端から4mm 以上、お札の三つ折り・二つ折りが入る大きさ）。`python3 ventures/_factory/ui_test.py pochi-bukuro`（お試し版・製品版を PC/スマホで見本の作成・はみ出し・横スクロール・外部通信・印刷 PDF の枚数と大きさ。JS エラーは手元のサーバーに /gs.js・/api が無い分だけで、既存商品と同じ）
- お試し版は全機能・2枚まで、表に「お試し版」の文字

## 品質の最低基準（Ver.5.0 19）
| 項目 | 結果 |
|---|---|
| 起動・主要機能・無料版・スマホ | ○ |
| 説明と機能の一致 | ○（市販の袋への印刷はしない・切り取りと折りは手作業・キャラクターや干支の絵柄なし・祝儀袋の代わりにはならないことを明記） |
| 購入→解錠→別端末の開き直し | 鍵の試験（test/shop_gate 58 PASS・shop_tools_sync OK）、開き直しの選択肢に追加。本番の確認は日報。**実際の決済→解錠は実課金になるため未実施** |
| 外部送信 | なし。設定だけ localStorage（宛名・差出人・金額は保存しない） |
| 著作権・商標 | ○（柄は伝統文様〔水玉・市松・青海波〕を自前の SVG で。書体は端末のもの） |
| 未確認 | 紙への実物の印刷と、折って袋になるかの実物の確認（展開図の寸法は試験で確認） |

## 法務チェック
- 禁止事項に当たらない（賭け・情報商材・医療／法律／投資の助言・他社の名前やロゴ・個人情報の収集なし）。体験談・実績の数字なし。見本の名前は架空。返金：説明どおりに動かない場合7日以内
