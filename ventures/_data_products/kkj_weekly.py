"""実証C（2026-11-28 オーナー承認）：BOOTH 用「業種別の入札情報 週まとめ」を作る。
出典：官公需情報ポータルサイト 検索API（https://www.kkj.go.jp/、公式 API のみ。画面は取得しない）。
利用規約（第3条：出典の明記とリンク・過負荷の禁止）に従う。1回ずつ間を空けて問い合わせる。
使い方：python3 ventures/_data_products/kkj_weekly.py 清掃・警備 [日数=7]
出力：ventures/_data_products/out/kkj-<業種>-<開始>_<終了>/（CSV〔Excel 用 BOM 付き〕・README.txt・summary.md）
"""
import csv, datetime, os, sys, time, urllib.parse, urllib.request, xml.etree.ElementTree as ET

SEGMENTS = {"清掃・警備": ["清掃", "警備"], "翻訳・通訳": ["翻訳", "通訳"], "イベント・会議運営": ["イベント", "催事", "運営業務"]}
HERE = os.path.dirname(os.path.abspath(__file__))
FIELDS = [("issued", "公告日"), ("deadline", "入札書の提出期限"), ("pref", "都道府県"), ("org", "機関"), ("name", "件名"),
          ("cat", "種別"), ("proc", "手続きの種類"), ("url", "公告の URL（各機関のページ）"),
          ("pref_guess", "都道府県（元が空欄のとき件名・機関名から推定）")]

PREFS = ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都",
         "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府",
         "大阪府", "兵庫県", "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県",
         "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]
# 県庁所在地・政令指定都市・東京の区など、件名に出やすい地名（2026-12-02 追加。推定であることを列名で明示する）
PLACES = {"札幌": "北海道", "釧路": "北海道", "函館": "北海道", "旭川": "北海道", "仙台": "宮城県", "盛岡": "岩手県", "水戸": "茨城県",
          "宇都宮": "栃木県", "前橋": "群馬県", "さいたま": "埼玉県", "千葉市": "千葉県", "銀座": "東京都", "新宿": "東京都", "渋谷": "東京都",
          "池袋": "東京都", "浅草": "東京都", "後楽園": "東京都", "錦糸町": "東京都", "汐留": "東京都", "立川": "東京都", "八王子": "東京都",
          "横浜": "神奈川県", "川崎": "神奈川県", "相模原": "神奈川県", "伊勢佐木": "神奈川県", "甲府": "山梨県", "石和": "山梨県",
          "金沢": "石川県", "名古屋": "愛知県", "浜松": "静岡県", "静岡市": "静岡県", "津市": "三重県", "大津": "滋賀県", "梅田": "大阪府",
          "道頓堀": "大阪府", "難波": "大阪府", "堺": "大阪府", "神戸": "兵庫県", "姫路": "兵庫県", "米子": "鳥取県", "松江": "島根県",
          "岡山市": "岡山県", "倉敷": "岡山県", "広島": "広島県", "福山": "広島県", "小郡": "山口県", "下関": "山口県", "高松": "香川県",
          "松山": "愛媛県", "博多": "福岡県", "北九州": "福岡県", "福岡市": "福岡県", "熊本": "熊本県", "八代": "熊本県", "那覇": "沖縄県"}


def guess_pref(it):
    """元データの都道府県が空のときだけ、件名・機関名に出る地名から推定する。1つに決まらなければ空欄"""
    if it.get("pref"):
        return ""
    text = it.get("name", "") + " " + it.get("org", "")
    found = {p for p in PREFS if p in text or p.rstrip("都府県") + "県" in text}
    found |= {v for k, v in PLACES.items() if k in text}
    return found.pop() if len(found) == 1 else ""


def search(q, since, until=""):
    url = "https://www.kkj.go.jp/api/?" + urllib.parse.urlencode({"Query": q, "CFT_Issue_Date": f"{since}/{until}", "Count": 500})
    for i in range(5):  # 通信の切断・504（相手のサーバーの混雑）に備えて、間を空けて5回まで
        try:
            with urllib.request.urlopen(url, timeout=120) as r:
                root = ET.fromstring(r.read())
            break
        except Exception:  # 切断・途中で切れた応答（IncompleteRead）など
            if i == 4: raise
            time.sleep(30 * (i + 1))
    for x in root.iter("SearchResult"):
        g = lambda t: (x.findtext(t) or "").strip()
        yield {"key": g("Key"), "name": g("ProjectName"), "org": g("OrganizationName"), "pref": g("PrefectureName"),
               "cat": g("Category"), "proc": g("ProcedureType"), "issued": g("CftIssueDate")[:10],
               "deadline": g("TenderSubmissionDeadline")[:10], "url": g("ExternalDocumentURI")}


def main():
    seg = sys.argv[1] if len(sys.argv) > 1 else "清掃・警備"
    days = int(sys.argv[2]) if len(sys.argv) > 2 else 7
    end = datetime.date.today() - datetime.timedelta(days=1)
    start = end - datetime.timedelta(days=days - 1)
    seen, missing = {}, []
    for w in SEGMENTS[seg]:
        for k in range(days):  # 応答が大きいと途中で切れるので、1日ずつ問い合わせる
            d = (start + datetime.timedelta(days=k)).isoformat()
            try:
                found = list(search(w, d, d))
            except Exception as e:
                missing.append(f"{d}（{w}）"); print("取得できない", d, w, e); continue
            for it in found:
                if w in it["name"] and start.isoformat() <= it["issued"] <= end.isoformat():
                    seen.setdefault(it["key"] or it["url"], it)
            time.sleep(3)
    if len(missing) > len(SEGMENTS[seg]) * days // 2:
        print("取得できない日が多すぎるので作らない:", missing); sys.exit(1)
    rows = sorted(seen.values(), key=lambda i: (i["issued"], i["pref"]), reverse=True)
    out = os.path.join(HERE, "out", f"kkj-{seg}-{start}_{end}")
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, f"入札_{seg}_{start}_{end}.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow([j for _, j in FIELDS])
        for r in rows:
            r["pref_guess"] = guess_pref(r)
            w.writerow([r[k] for k, _ in FIELDS])
    prefs = {}
    for r in rows: prefs[r["pref"] or "不明"] = prefs.get(r["pref"] or "不明", 0) + 1
    summ = [f"# {seg}の入札情報 週まとめ（公告日 {start}〜{end}）", "", f"- 件数：{len(rows)}件（件名に「{'」「'.join(SEGMENTS[seg])}」を含む案件。重複を除いた数）",
            "- 都道府県別：" + "、".join(f"{k} {v}" for k, v in sorted(prefs.items(), key=lambda x: -x[1])),
            f"- 元が空欄で、件名・機関名から都道府県を推定できた件数：{sum(1 for r in rows if r.get('pref_guess'))}"]
    open(os.path.join(out, "summary.md"), "w", encoding="utf-8").write("\n".join(summ) + "\n")
    readme = f"""{seg}の入札情報 週まとめ（公告日 {start}〜{end}）

出典：官公需情報ポータルサイト（中小企業庁） https://www.kkj.go.jp/
この一覧は、官公需情報ポータルサイトの検索 API で取得した情報を、件名に「{'」「'.join(SEGMENTS[seg])}」を含む案件に絞り、重複を除いて並べ替えたものです（GENHAYL が加工して作成）。
内容は各機関の公告が正です。入札に参加する前に、必ず「公告の URL」から各機関の公告・仕様書を確かめてください。
官公需情報ポータルサイトに載っていない案件は含まれません。件名に該当の語を含まない案件も含まれません。
提出期限が空欄の案件は、元のデータに期限がないものです。
「都道府県」が空欄の案件は、元のデータに都道府県がないものです。最後の列に、件名・機関名に出る地名から推定した都道府県を入れています（推定です。1つに決まらないものは空欄）。
{"取得できなかった日（相手のサーバーの混雑）：" + "、".join(missing) if missing else ""}

ファイル：入札_{seg}_{start}_{end}.csv（Excel でそのまま開けます。UTF-8）
列：{'・'.join(j for _, j in FIELDS)}
"""
    open(os.path.join(out, "README.txt"), "w", encoding="utf-8").write(readme)
    print(out, len(rows), prefs)


if __name__ == "__main__":
    main()
