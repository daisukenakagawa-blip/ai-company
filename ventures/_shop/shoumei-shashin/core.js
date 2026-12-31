/* 証明写真：サイズの一覧・用紙への並べ方・画素数の計算。画像の加工（canvas）は app.js。ブラウザと Node の両方で動く。データは送信しない */
(function (root) {
  "use strict";
  // 写真の大きさ（mm）。用途は目安（提出先の決まりを優先してください）
  var SIZES = [
    { id: "30x40", w: 30, h: 40, name: "30×40mm（履歴書・エントリーシート・受験の願書など）" },
    { id: "35x45", w: 35, h: 45, name: "35×45mm（パスポート・マイナンバーカード・在留カードの申請など）" },
    { id: "24x30", w: 24, h: 30, name: "24×30mm（運転免許・資格の申請など）" },
    { id: "25x30", w: 25, h: 30, name: "25×30mm（資格・社員証など）" },
    { id: "40x50", w: 40, h: 50, name: "40×50mm" },
    { id: "45x45", w: 45, h: 45, name: "45×45mm" },
    { id: "51x51", w: 51, h: 51, name: "51×51mm（2インチ四方）" }
  ];
  // 用紙（mm、縦向き）
  var PAPERS = [
    { id: "L", w: 89, h: 127, name: "L判（89×127mm・写真のプリント）" },
    { id: "2L", w: 127, h: 178, name: "2L判（127×178mm）" },
    { id: "KG", w: 102, h: 152, name: "KG・はがき大（102×152mm）" },
    { id: "A4", w: 210, h: 297, name: "A4（家庭のプリンター）" }
  ];
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  // 用紙に同じ写真を何枚並べられるか。gap：写真の間（mm）、margin：用紙の端（mm）。縦横の向きのうち多く入る方
  // 戻り値 { pw, ph（用紙の向きを決めた後の大きさ）, cols, rows, n, cells:[{x,y}]（左上、mm）}
  function layout(paper, pw0, ph0, gap, margin) {
    gap = +gap || 0; margin = +margin || 0;
    function fitOn(W, H) {
      var cols = Math.max(0, Math.floor((W - 2 * margin + gap) / (pw0 + gap))), rows = Math.max(0, Math.floor((H - 2 * margin + gap) / (ph0 + gap)));
      return { pw: W, ph: H, cols: cols, rows: rows, n: cols * rows };
    }
    var a = fitOn(paper.w, paper.h), b = fitOn(paper.h, paper.w), r = b.n > a.n ? b : a;
    var bw = r.cols * pw0 + Math.max(0, r.cols - 1) * gap, bh = r.rows * ph0 + Math.max(0, r.rows - 1) * gap;
    var x0 = (r.pw - bw) / 2, y0 = (r.ph - bh) / 2;
    r.cells = [];
    for (var j = 0; j < r.rows; j++) for (var i = 0; i < r.cols; i++) r.cells.push({ x: x0 + i * (pw0 + gap), y: y0 + j * (ph0 + gap) });
    return r;
  }
  function px(mm, dpi) { return Math.round(mm / 25.4 * dpi); }
  // 画像を枠いっぱいに置く倍率（枠を覆う最小の倍率）
  function cover(iw, ih, W, H) { return Math.max(W / iw, H / ih); }
  // 明るさ・コントラストの補正（Uint8ClampedArray の RGBA をその場で）。b：-100〜100、c：-100〜100
  function adjust(data, b, c) {
    b = (+b || 0) * 2.55; c = +c || 0; if (!b && !c) return data;
    var f = (259 * (c + 255)) / (255 * (259 - c));
    for (var i = 0; i < data.length; i += 4) for (var k = 0; k < 3; k++) data[i + k] = f * (data[i + k] - 128) + 128 + b;
    return data;
  }
  // 頭の上・あごの目安の線（写真の上からの割合）。35×45mm のパスポートの目安（頭の上の余白 約4mm・顔の長さ 約34mm）を基準に
  function guides(size) {
    if (size.w === size.h) return { top: 0.12, chin: 0.70 };
    return { top: 4 / 45, chin: 38 / 45 };
  }
  var api = { SIZES: SIZES, PAPERS: PAPERS, find: find, layout: layout, px: px, cover: cover, adjust: adjust, guides: guides };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Photo = api;
})(this);
