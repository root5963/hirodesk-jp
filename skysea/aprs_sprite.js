// 乗り物は前が上（y=0）。家・建物は真上から見た屋根。SVG で描いて画像にして貼る。
(function () {
"use strict";
function hsh(v) { var h = 2166136261, t = String(v == null ? "" : v); for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function f1(n) { return Math.round(n * 10) / 10; }
function at(o) { o = o || {}; return (o.rx ? ' rx="' + o.rx + '"' : "") + (o.st ? ' stroke="' + o.st + '" stroke-width="' + (o.sw || 1) + '" stroke-linejoin="round"' : "") + (o.op != null ? ' opacity="' + o.op + '"' : "") + (o.tf ? ' transform="' + o.tf + '"' : ""); }
function R(x, y, w, h, fill, o) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" fill="' + fill + '"' + at(o) + "/>"; }
function C(x, y, r, fill, o) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '"' + at(o) + "/>"; }
function E(x, y, rx, ry, fill, o) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="' + fill + '"' + at(o) + "/>"; }
function Ln(x1, y1, x2, y2, col, w, o) { o = o || {}; return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"' + (o.op != null ? ' opacity="' + o.op + '"' : "") + "/>"; }
function P(d, fill, o) { return '<path d="' + d + '" fill="' + fill + '"' + at(o) + "/>"; }
function shade(hex, f) {
  var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f >= 1) { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); } else { r *= f; g *= f; b *= f; }
  return "#" + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1);
}
var GRAD = '<defs><linearGradient id="sx" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>' +
  '<radialGradient id="gl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
var CARCOL = ["#f4f5f7", "#c3c8cf", "#1c1f24", "#b3202a", "#1f4f9a", "#5b636e", "#e9e2d0", "#2f6b4a"];

// ---- 乗り物の部品 ----
// 車の胴体（幅 W、長さ 1000）。r は角の丸み
function body(W, col, r, shoulder) {
  var s = "";
  s += R(W * 0.02, 0, W * 0.96, 1000, col, { rx: r, st: "rgba(0,0,0,.8)", sw: 6 });
  s += R(W * 0.02, 0, W * 0.96, 1000, "url(#sx)", { rx: r });
  if (shoulder) s += R(W * 0.1, 40, W * 0.8, 920, "none", { rx: r * 0.8, st: "rgba(0,0,0,.18)", sw: 4 });
  return s;
}
function wheelsCar(W, yF, yR, wl) {   // はみ出して見えるタイヤ
  var s = "", ww = W * 0.12, wh = wl || 150;
  [yF, yR].forEach(function (y) { s += R(-W * 0.02, y - wh / 2, ww, wh, "#121417", { rx: 14 }) + R(W * 1.02 - ww, y - wh / 2, ww, wh, "#121417", { rx: 14 }); });
  return s;
}
function lightsCar(W, hasLed) {
  return R(W * 0.12, 6, W * 0.2, 22, "#fff6d6", { rx: 8 }) + R(W * 0.68, 6, W * 0.2, 22, "#fff6d6", { rx: 8 }) +
    R(W * 0.1, 970, W * 0.22, 22, "#d4252f", { rx: 8 }) + R(W * 0.68, 970, W * 0.22, 22, "#d4252f", { rx: 8 });
}
function mirrors(W, y) { return E(-W * 0.04, y, W * 0.07, 28, "#22262b") + E(W * 1.04, y, W * 0.07, 28, "#22262b"); }
var GLASS = "#1b2a3a";

var SPR = {
  car: function (v) {        // 乗用車（セダン）
    var W = 420, col = CARCOL[v % CARCOL.length], s = wheelsCar(W, 210, 790);
    s += P("M" + f1(W * 0.06) + ",120 C" + f1(W * 0.06) + ",30 " + f1(W * 0.2) + ",0 " + W / 2 + ",0 C" + f1(W * 0.8) + ",0 " + f1(W * 0.94) + ",30 " + f1(W * 0.94) + ",120 L" + f1(W * 0.96) + ",900 C" + f1(W * 0.96) + ",970 " + f1(W * 0.85) + ",1000 " + W / 2 + ",1000 C" + f1(W * 0.15) + ",1000 " + f1(W * 0.04) + ",970 " + f1(W * 0.04) + ",900 Z", col, { st: "rgba(0,0,0,.85)", sw: 6 });
    s += P("M" + f1(W * 0.06) + ",120 L" + f1(W * 0.04) + ",900 L" + f1(W * 0.96) + ",900 L" + f1(W * 0.94) + ",120 Z", "url(#sx)");
    s += Ln(W * 0.3, 40, W * 0.34, 280, "rgba(0,0,0,.18)", 4) + Ln(W * 0.7, 40, W * 0.66, 280, "rgba(0,0,0,.18)", 4);   // ボンネットの線
    s += P("M" + f1(W * 0.14) + ",330 Q" + W / 2 + ",280 " + f1(W * 0.86) + ",330 L" + f1(W * 0.8) + ",440 L" + f1(W * 0.2) + ",440 Z", GLASS);   // 前の窓
    s += R(W * 0.17, 440, W * 0.66, 300, shade(col, 0.93), { rx: 30 }) + R(W * 0.17, 440, W * 0.66, 300, "url(#gl)", { rx: 30 });   // 屋根
    s += P("M" + f1(W * 0.2) + ",740 L" + f1(W * 0.8) + ",740 L" + f1(W * 0.84) + ",820 Q" + W / 2 + ",850 " + f1(W * 0.16) + ",820 Z", GLASS);   // 後ろの窓
    s += R(W * 0.1, 460, W * 0.06, 260, GLASS, { rx: 10 }) + R(W * 0.84, 460, W * 0.06, 260, GLASS, { rx: 10 });   // 横の窓
    s += mirrors(W, 400) + lightsCar(W);
    return { W: W, svg: s };
  },
  suv: function (v) {
    var W = 440, col = CARCOL[(v + 3) % CARCOL.length], s = wheelsCar(W, 200, 800, 170);
    s += body(W, col, 70, true);
    s += Ln(W * 0.3, 30, W * 0.32, 230, "rgba(0,0,0,.2)", 5) + Ln(W * 0.7, 30, W * 0.68, 230, "rgba(0,0,0,.2)", 5);
    s += P("M" + f1(W * 0.12) + ",270 Q" + W / 2 + ",230 " + f1(W * 0.88) + ",270 L" + f1(W * 0.83) + ",380 L" + f1(W * 0.17) + ",380 Z", GLASS);
    s += R(W * 0.15, 380, W * 0.7, 520, shade(col, 0.92), { rx: 26 }) + R(W * 0.15, 380, W * 0.7, 520, "url(#gl)", { rx: 26 });
    s += Ln(W * 0.22, 400, W * 0.22, 880, "#8a9099", 10) + Ln(W * 0.78, 400, W * 0.78, 880, "#8a9099", 10);   // ルーフレール
    s += R(W * 0.18, 905, W * 0.64, 60, GLASS, { rx: 14 });
    s += R(W * 0.08, 400, W * 0.06, 470, GLASS, { rx: 10 }) + R(W * 0.86, 400, W * 0.06, 470, GLASS, { rx: 10 });
    s += mirrors(W, 330) + lightsCar(W);
    return { W: W, svg: s };
  },
  jeep: function (v) {
    var W = 470, col = ["#4b5b3a", "#1c1f24", "#b3202a", "#e9e2d0"][v % 4], s = wheelsCar(W, 190, 790, 190);
    s += body(W, col, 30, false);
    s += R(W * 0.18, 20, W * 0.64, 40, "#2a2d31", { rx: 6 });   // グリル
    s += R(W * 0.1, 300, W * 0.8, 70, GLASS, { rx: 6 });
    s += R(W * 0.1, 370, W * 0.8, 560, "#25282c", { rx: 18 }) + R(W * 0.1, 370, W * 0.8, 560, "url(#gl)", { rx: 18 });   // 黒い幌
    s += C(W / 2, 975, 80, "#16181b", { st: "#3a3e44", sw: 10 });   // 背中のスペアタイヤ
    s += mirrors(W, 290) + R(W * 0.12, 4, W * 0.16, 30, "#fff6d6", { rx: 15 }) + R(W * 0.72, 4, W * 0.16, 30, "#fff6d6", { rx: 15 });
    return { W: W, svg: s };
  },
  van: function (v, camper) {
    var W = 400, col = camper ? "#f2f0ea" : CARCOL[(v + 1) % CARCOL.length], s = wheelsCar(W, 150, 820);
    s += body(W, col, 60, false);
    s += P("M" + f1(W * 0.1) + ",120 Q" + W / 2 + ",80 " + f1(W * 0.9) + ",120 L" + f1(W * 0.86) + ",230 L" + f1(W * 0.14) + ",230 Z", GLASS);
    s += R(W * 0.1, 240, W * 0.8, 730, shade(col, 0.95), { rx: 24 }) + R(W * 0.1, 240, W * 0.8, 730, "url(#gl)", { rx: 24 });
    if (camper) { s += R(W * 0.3, 380, W * 0.4, 140, "#c9ccd1", { rx: 10, st: "#9097a0", sw: 4 }) + R(W * 0.25, 620, W * 0.5, 200, "#25406b", { rx: 6 }) + Ln(W * 0.25, 720, W * 0.75, 720, "#9fb4d4", 3); s += R(W * 0.02, 430, W * 0.06, 400, "#b07a3a", { rx: 8 }); }   // 換気口・太陽光パネル・横の帯
    else for (var i = 0; i < 4; i++) s += Ln(W * 0.16, 330 + i * 150, W * 0.84, 330 + i * 150, "rgba(0,0,0,.12)", 6);
    s += mirrors(W, 200) + lightsCar(W);
    return { W: W, svg: s };
  },
  truck: function (v) {      // トラック（運転台＋荷台の箱）
    var W = 330, cab = ["#f4f5f7", "#1f4f9a", "#b3202a", "#2f6b4a", "#e3b21b"][v % 5], s = "";
    [100, 560, 700, 840].forEach(function (y) { s += R(-W * 0.03, y - 50, W * 0.12, 100, "#121417", { rx: 10 }) + R(W * 0.91, y - 50, W * 0.12, 100, "#121417", { rx: 10 }); });
    s += R(W * 0.04, 0, W * 0.92, 200, cab, { rx: 40, st: "rgba(0,0,0,.85)", sw: 5 }) + R(W * 0.04, 0, W * 0.92, 200, "url(#sx)", { rx: 40 });
    s += R(W * 0.12, 20, W * 0.76, 46, GLASS, { rx: 12 }) + R(W * 0.16, 80, W * 0.68, 100, shade(cab, 0.9), { rx: 14 }) + R(W * 0.3, 100, W * 0.4, 50, "#7b828b", { rx: 8 });   // 窓・屋根・風よけ
    s += mirrors(W, 60);
    s += R(0, 215, W, 785, "#000", { op: 0.25, tf: "translate(10,10)" });
    s += R(0, 215, W, 785, v % 2 ? "#e9ebee" : "#c9ced4", { rx: 8, st: "rgba(0,0,0,.8)", sw: 5 }) + R(0, 215, W, 785, "url(#sx)", { rx: 8 });   // 荷台の箱
    for (var i = 1; i < 8; i++) s += Ln(W * 0.04, 215 + i * 98, W * 0.96, 215 + i * 98, "rgba(0,0,0,.1)", 5);
    s += R(W * 0.08, 985, W * 0.84, 15, "#d4252f");
    return { W: W, svg: s };
  },
  bus: function (v) {
    var W = 250, col = ["#f4f5f7", "#1f6f8b", "#2f6b4a", "#e3b21b"][v % 4], s = "";
    [170, 760, 860].forEach(function (y) { s += R(-W * 0.04, y - 45, W * 0.14, 90, "#121417", { rx: 10 }) + R(W * 0.9, y - 45, W * 0.14, 90, "#121417", { rx: 10 }); });
    s += body(W, col, 50, false);
    s += R(W * 0.1, 8, W * 0.8, 40, GLASS, { rx: 16 });
    s += R(W * 0.04, 70, W * 0.08, 860, GLASS, { rx: 10 }) + R(W * 0.88, 70, W * 0.08, 860, GLASS, { rx: 10 });   // 横の窓の列
    s += R(W * 0.25, 260, W * 0.5, 130, "#d8dce1", { rx: 12, st: "#9aa1aa", sw: 4 }) + R(W * 0.25, 600, W * 0.5, 130, "#d8dce1", { rx: 12, st: "#9aa1aa", sw: 4 });   // 屋根のエアコン
    s += R(W * 0.3, 450, W * 0.4, 80, "#9aa1aa", { rx: 8 });
    s += mirrors(W, 40);
    return { W: W, svg: s };
  },
  moto: function (v) {       // バイク（真上から：前輪・ハンドル・タンク・ヘルメット・後輪）
    var W = 380, col = ["#b3202a", "#1c1f24", "#1f4f9a", "#e3b21b", "#f4f5f7"][v % 5], s = "";
    s += R(W * 0.42, 0, W * 0.16, 260, "#121417", { rx: 30 }) + R(W * 0.42, 740, W * 0.16, 260, "#121417", { rx: 30 });   // タイヤ
    s += Ln(W * 0.05, 250, W * 0.95, 250, "#3a3e44", 26) + C(W * 0.05, 250, 22, "#22262b") + C(W * 0.95, 250, 22, "#22262b");   // ハンドル
    s += E(W / 2, 200, W * 0.12, 60, "#fff6d6");
    s += E(W / 2, 400, W * 0.2, 130, col, { st: "rgba(0,0,0,.7)", sw: 5 }) + E(W / 2, 380, W * 0.12, 80, "url(#gl)");   // タンク
    s += R(W * 0.34, 520, W * 0.32, 260, "#2a2d31", { rx: 40 });   // シート
    s += E(W / 2, 560, W * 0.42, 110, "#3a4556", { st: "#1b222c", sw: 5 });   // 肩（乗っている人）
    s += C(W / 2, 520, W * 0.19, "#e8eaed", { st: "#555", sw: 5 }) + E(W / 2, 470, W * 0.12, 30, GLASS);   // ヘルメット
    s += R(W * 0.36, 880, W * 0.28, 30, "#d4252f", { rx: 10 });
    return { W: W, svg: s };
  },
  bicycle: function (v) {
    var W = 300, s = "";
    s += R(W * 0.45, 0, W * 0.1, 300, "#16181b", { rx: 20 }) + R(W * 0.45, 700, W * 0.1, 300, "#16181b", { rx: 20 });
    s += Ln(W / 2, 150, W / 2, 850, ["#b3202a", "#1f4f9a", "#2f6b4a"][v % 3], 30) + Ln(W * 0.1, 280, W * 0.9, 280, "#3a3e44", 22);
    s += E(W / 2, 520, W * 0.45, 110, "#3a6e9a", { st: "#1b2c3d", sw: 5 }) + C(W / 2, 480, W * 0.18, "#f0c419", { st: "#7a5c00", sw: 5 });
    return { W: W, svg: s };
  },
  person: function (v) {     // 歩く人（真上から：肩と頭）
    var W = 700, s = "";
    s += E(W / 2, 600, W * 0.46, 250, ["#3a6e9a", "#b3202a", "#2f6b4a", "#5b636e"][v % 4], { st: "#1b222c", sw: 12 }) + E(W / 2, 600, W * 0.3, 160, "url(#gl)");
    s += C(W / 2, 560, W * 0.22, "#2a1d14", { st: "#120c08", sw: 10 }) + E(W / 2, 420, W * 0.1, 40, "#e2b48c");   // 頭と顔の向き
    return { W: W, svg: s };
  },
  ambulance: function () {
    var W = 420, s = wheelsCar(W, 160, 820);
    s += body(W, "#f6f7f8", 60, false);
    s += P("M" + f1(W * 0.1) + ",120 Q" + W / 2 + ",80 " + f1(W * 0.9) + ",120 L" + f1(W * 0.86) + ",220 L" + f1(W * 0.14) + ",220 Z", GLASS);
    s += R(W * 0.12, 240, W * 0.76, 60, "#2a2d31", { rx: 20 }) + R(W * 0.14, 250, W * 0.34, 40, "#ff2d2d", { rx: 14 }) + R(W * 0.52, 250, W * 0.34, 40, "#ff2d2d", { rx: 14 });   // 赤色灯
    s += R(W * 0.04, 330, W * 0.06, 640, "#d4252f") + R(W * 0.9, 330, W * 0.06, 640, "#d4252f");
    s += R(W * 0.4, 520, W * 0.2, 260, "#d4252f") + R(W * 0.26, 590, W * 0.48, 120, "#d4252f");   // 屋根の赤十字
    s += mirrors(W, 200) + lightsCar(W);
    return { W: W, svg: s };
  },
  fire: function () {
    var W = 340, s = "";
    [130, 680, 820].forEach(function (y) { s += R(-W * 0.03, y - 55, W * 0.13, 110, "#121417", { rx: 10 }) + R(W * 0.9, y - 55, W * 0.13, 110, "#121417", { rx: 10 }); });
    s += body(W, "#c8161e", 40, false);
    s += R(W * 0.1, 15, W * 0.8, 55, GLASS, { rx: 14 }) + R(W * 0.12, 90, W * 0.76, 40, "#2a2d31", { rx: 14 }) + R(W * 0.14, 96, W * 0.32, 28, "#ff4a4a", { rx: 10 }) + R(W * 0.54, 96, W * 0.32, 28, "#ff4a4a", { rx: 10 });
    s += R(W * 0.22, 200, W * 0.56, 760, "#b8bec6", { rx: 8 }) + R(W * 0.22, 200, W * 0.56, 760, "url(#sx)", { rx: 8 });   // はしご
    for (var i = 0; i < 18; i++) s += Ln(W * 0.24, 230 + i * 40, W * 0.76, 230 + i * 40, "#7d848d", 6);
    s += Ln(W * 0.26, 200, W * 0.26, 960, "#e5e8ec", 8) + Ln(W * 0.74, 200, W * 0.74, 960, "#e5e8ec", 8);
    s += mirrors(W, 60);
    return { W: W, svg: s };
  },
  police: function () {
    var W = 420, s = wheelsCar(W, 210, 790);
    s += P("M" + f1(W * 0.06) + ",120 C" + f1(W * 0.06) + ",30 " + f1(W * 0.2) + ",0 " + W / 2 + ",0 C" + f1(W * 0.8) + ",0 " + f1(W * 0.94) + ",30 " + f1(W * 0.94) + ",120 L" + f1(W * 0.96) + ",900 C" + f1(W * 0.96) + ",970 " + f1(W * 0.85) + ",1000 " + W / 2 + ",1000 C" + f1(W * 0.15) + ",1000 " + f1(W * 0.04) + ",970 " + f1(W * 0.04) + ",900 Z", "#16181b", { st: "#000", sw: 6 });
    s += R(W * 0.14, 300, W * 0.72, 470, "#f4f5f7", { rx: 30 }) + R(W * 0.14, 300, W * 0.72, 470, "url(#gl)", { rx: 30 });   // 白い屋根
    s += P("M" + f1(W * 0.14) + ",330 Q" + W / 2 + ",280 " + f1(W * 0.86) + ",330 L" + f1(W * 0.8) + ",430 L" + f1(W * 0.2) + ",430 Z", GLASS);
    s += R(W * 0.16, 520, W * 0.68, 70, "#2a2d31", { rx: 24 }) + R(W * 0.18, 530, W * 0.3, 50, "#ff2d2d", { rx: 18 }) + R(W * 0.52, 530, W * 0.3, 50, "#ff2d2d", { rx: 18 });
    s += P("M" + f1(W * 0.2) + ",740 L" + f1(W * 0.8) + ",740 L" + f1(W * 0.84) + ",820 Q" + W / 2 + ",850 " + f1(W * 0.16) + ",820 Z", GLASS);
    s += mirrors(W, 400) + lightsCar(W);
    return { W: W, svg: s };
  },
  train: function () {       // 電車（2 両。屋根のパンタグラフ・空調）
    var W = 150, s = "", car = function (y0, len, front) {
      var t = R(0, y0, W, len, "#e8eaed", { rx: front ? 60 : 14, st: "rgba(0,0,0,.85)", sw: 4 }) + R(0, y0, W, len, "url(#sx)", { rx: front ? 60 : 14 });
      t += R(W * 0.06, y0 + 10, W * 0.06, len - 20, "#2c7d4f") + R(W * 0.88, y0 + 10, W * 0.06, len - 20, "#2c7d4f");   // 帯
      t += R(W * 0.28, y0 + len * 0.3, W * 0.44, 50, "#b6bcc3", { rx: 8, st: "#8a9199", sw: 2 }) + R(W * 0.28, y0 + len * 0.62, W * 0.44, 50, "#b6bcc3", { rx: 8, st: "#8a9199", sw: 2 });
      if (front) t += R(W * 0.16, y0 + 8, W * 0.68, 26, GLASS, { rx: 12 });
      return t;
    };
    s += car(0, 490, true) + car(510, 490, false);
    s += Ln(W * 0.2, 160, W * 0.8, 240, "#3a3e44", 4) + Ln(W * 0.8, 160, W * 0.2, 240, "#3a3e44", 4) + Ln(W * 0.15, 200, W * 0.85, 200, "#5c636c", 6);   // パンタグラフ
    s += R(W * 0.3, 488, W * 0.4, 24, "#3a3e44");
    return { W: W, svg: s };
  },
  plane: function () {       // 軽飛行機（上翼）
    var W = 1000, s = "";
    s += P("M500,0 C540,0 556,60 556,140 L556,640 L540,900 L460,900 L444,640 L444,140 C444,60 460,0 500,0 Z", "#f4f5f7", { st: "#333", sw: 8 });
    s += R(20, 250, 960, 120, "#f4f5f7", { rx: 40, st: "#333", sw: 8 }) + R(20, 250, 960, 120, "url(#sx)", { rx: 40 });   // 主翼
    s += R(30, 330, 110, 40, "#d4252f", { rx: 10 }) + R(860, 330, 110, 40, "#2fbf57", { rx: 10 });
    s += R(300, 830, 400, 90, "#f4f5f7", { rx: 24, st: "#333", sw: 8 }) + R(480, 760, 40, 200, "#1f4f9a", { rx: 10 });   // 尾翼
    s += R(470, 170, 60, 70, GLASS, { rx: 20 }) + Ln(400, 20, 600, 20, "#3a3e44", 14);   // 窓・プロペラ
    return { W: W, svg: s };
  },
  heli: function () {
    var W = 1000, s = "";
    s += E(500, 360, 150, 240, "#1f4f9a", { st: "#111", sw: 8 }) + E(500, 300, 110, 150, GLASS) + R(480, 560, 40, 420, "#1f4f9a", { rx: 18 }) + R(400, 920, 200, 30, "#333", { rx: 10 });
    s += C(500, 430, 430, "#cfd5db", { op: 0.18 }) + Ln(150, 230, 850, 630, "#2a2d31", 22) + Ln(850, 230, 150, 630, "#2a2d31", 22) + C(500, 430, 30, "#555");   // 回転翼
    return { W: W, svg: s };
  },
  balloon: function () {
    var W = 1000, s = "", cols = ["#d4252f", "#f4f5f7", "#e3b21b", "#1f4f9a"];
    for (var i = 0; i < 12; i++) { var a0 = i * Math.PI / 6, a1 = a0 + Math.PI / 6; s += P("M500,500 L" + f1(500 + 480 * Math.cos(a0)) + "," + f1(500 + 480 * Math.sin(a0)) + " A480,480 0 0 1 " + f1(500 + 480 * Math.cos(a1)) + "," + f1(500 + 480 * Math.sin(a1)) + " Z", cols[i % 4]); }
    s += C(500, 500, 480, "url(#gl)", { st: "#333", sw: 8 }) + C(500, 500, 70, "#8a5a2b", { st: "#3e2a14", sw: 6 });
    return { W: W, svg: s };
  },
  // ---- 建物（真上から見た屋根） ----
  house: function (v) {      // 家：寄棟の屋根（4 面の明るさを変える）＋煙突＋屋根のアンテナ
    var W = 1000, rc = ["#4a4f57", "#8d3b2a", "#3c5a74", "#5b6b4a", "#6b5a48"][v % 5], s = "";
    s += R(60, 140, 900, 760, "#000", { op: 0.3, tf: "translate(36,36)" });
    s += P("M60,140 L940,140 L700,520 L300,520 Z", shade(rc, 1.18)) + P("M940,140 L940,900 L700,520 Z", shade(rc, 0.78)) +
      P("M940,900 L60,900 L300,520 L700,520 Z", shade(rc, 0.62)) + P("M60,900 L60,140 L300,520 Z", shade(rc, 1.02));
    s += Ln(300, 520, 700, 520, shade(rc, 1.4), 12) + Ln(60, 140, 300, 520, "rgba(255,255,255,.25)", 6) + Ln(940, 140, 700, 520, "rgba(0,0,0,.25)", 6) + Ln(940, 900, 700, 520, "rgba(0,0,0,.3)", 6) + Ln(60, 900, 300, 520, "rgba(255,255,255,.12)", 6);
    for (var i = 1; i < 6; i++) s += Ln(60 + i * 40, 140 + i * 63, 940 - i * 40, 140 + i * 63, "rgba(0,0,0,.08)", 4);   // 瓦の列
    s += R(160, 640, 90, 90, "#7a6a5c", { st: "#333", sw: 6 }) + R(175, 655, 60, 60, "#2a2a2a");   // 煙突
    s += Ln(620, 230, 620, 470, "#c8ccd0", 12) + Ln(540, 270, 700, 270, "#c8ccd0", 8) + Ln(560, 330, 680, 330, "#c8ccd0", 8) + Ln(580, 390, 660, 390, "#c8ccd0", 8) + C(620, 470, 16, "#9aa0a6");   // 無線のアンテナ（八木）
    return { W: W, svg: s };
  },
  building: function (v, cross) {   // 学校・病院・消防署など：平らな屋根＋屋上の機械
    var W = 1000, s = "", rc = cross ? "#e9ecef" : ["#c9ced4", "#b8b0a2", "#a8b4bf"][v % 3];
    s += R(40, 120, 920, 780, "#000", { op: 0.3, tf: "translate(36,36)" });
    s += R(40, 120, 920, 780, rc, { st: "#555", sw: 10 }) + R(70, 150, 860, 720, "none", { st: "rgba(0,0,0,.18)", sw: 12 });
    s += R(120, 200, 180, 140, "#8d949c", { st: "#555", sw: 6 }) + C(210, 270, 50, "#5c636c") + R(330, 200, 180, 140, "#8d949c", { st: "#555", sw: 6 }) + C(420, 270, 50, "#5c636c");   // 屋上の空調
    s += R(700, 650, 200, 180, "#7d858d", { st: "#555", sw: 6 });
    if (cross) s += R(440, 380, 120, 380, "#d4252f") + R(310, 510, 380, 120, "#d4252f");
    else s += C(760, 300, 90, "none", { st: "#f0f0f0", sw: 14 }) + R(570, 420, 120, 360, "#5e7f9a", { rx: 10 });
    return { W: W, svg: s };
  },
  tower: function (v) {      // 中継局：鉄塔（三角の骨組み）とアンテナ
    var W = 1000, s = "";
    s += R(150, 150, 700, 700, "#6f7a73", { rx: 30, st: "#3d453f", sw: 8 }) + R(150, 150, 700, 700, "url(#gl)", { rx: 30 });   // 敷地
    s += P("M500,240 L760,700 L240,700 Z", "none", { st: "#d9dde1", sw: 22 });
    s += Ln(500, 240, 500, 700, "#b9bfc5", 10) + Ln(370, 470, 630, 470, "#b9bfc5", 10) + Ln(240, 700, 630, 470, "#b9bfc5", 8) + Ln(760, 700, 370, 470, "#b9bfc5", 8);
    s += C(500, 520, 40, "#e8ecef", { st: "#555", sw: 6 }) + Ln(500, 520, 500, 90, "#f4f5f7", 14) + Ln(420, 130, 580, 130, "#f4f5f7", 10) + Ln(440, 180, 560, 180, "#f4f5f7", 10);   // アンテナ
    s += C(500, 520, 14, "#ff3b30");
    s += R(200, 760, 220, 70, "#c9ced4", { rx: 8, st: "#555", sw: 4 });   // 無線機の小屋
    return { W: W, svg: s };
  },
  weather: function () {     // 気象観測：柱・風速計（3 つのお椀）・風向計・太陽光パネル
    var W = 1000, s = "";
    s += R(200, 200, 600, 600, "#7c8a7a", { rx: 20, st: "#3f4a3e", sw: 8 });
    s += R(260, 600, 260, 150, "#203a66", { st: "#c9ced4", sw: 6 }) + Ln(260, 675, 520, 675, "#6f8fc4", 3) + Ln(390, 600, 390, 750, "#6f8fc4", 3);   // 太陽光パネル
    s += C(560, 450, 26, "#e9ecef", { st: "#333", sw: 6 });
    for (var i = 0; i < 3; i++) { var a = i * 2.094 - 1.57, x = 560 + Math.cos(a) * 190, y = 450 + Math.sin(a) * 190; s += Ln(560, 450, x, y, "#c9ced4", 12) + C(x, y, 52, "#f4f5f7", { st: "#333", sw: 6 }) + C(x - 12, y - 12, 18, "#fff"); }   // 風速計
    s += Ln(560, 450, 820, 330, "#e3b21b", 14) + P("M820,330 l40,-60 l30,90 Z", "#e3b21b") + C(300, 300, 50, "#f4f5f7", { st: "#333", sw: 6 });   // 風向計・雨量計
    return { W: W, svg: s };
  },
  lighthouse: function () {
    var W = 1000, s = "";
    s += C(500, 500, 420, "#cfd5db", { st: "#555", sw: 10 }) + C(500, 500, 300, "#f4f5f7", { st: "#555", sw: 8 }) + C(500, 500, 170, "#d4252f", { st: "#333", sw: 8 }) + C(500, 500, 70, "#fff6b0") + C(500, 500, 420, "url(#gl)");
    return { W: W, svg: s };
  },
  pin: function () {         // その他：目印のピン（上から見た丸い頭）
    var W = 1000, s = "";
    s += C(500, 500, 380, "#e5e7eb", { st: "#2a2d31", sw: 30 }) + C(500, 500, 180, "#2a2d31") + C(420, 400, 120, "url(#gl)");
    return { W: W, svg: s };
  }
};
var RATIO = { car: 0.42, suv: 0.44, jeep: 0.47, van: 0.4, camper: 0.4, truck: 0.33, bus: 0.25, moto: 0.38, bicycle: 0.3, person: 0.7, ambulance: 0.42, fire: 0.34, police: 0.42, train: 0.15, plane: 1, heli: 1, balloon: 1, house: 1, building: 1, tower: 1, weather: 1, lighthouse: 1, pin: 1 };
var LEN = { car: 4.6, suv: 4.8, jeep: 4.3, van: 5, camper: 6.5, truck: 11, bus: 11, moto: 2.1, bicycle: 1.8, person: 0.7, ambulance: 5.5, fire: 9, police: 4.8, train: 40, plane: 11, heli: 12, balloon: 18, house: 12, building: 35, tower: 10, weather: 4, lighthouse: 10, pin: 6 };
var TURN = { house: 0, building: 0, tower: 0, weather: 0, lighthouse: 0, pin: 0, balloon: 0 };   // 回さない物
// APRS の種類名（日本語）から絵を選ぶ
function apSprite(kind, cat) {
  var k = kind || "";
  if (/救急車/.test(k)) return "ambulance";
  if (/消防車/.test(k)) return "fire";
  if (/^警察$/.test(k)) return "police";
  if (/病院|赤十字|救護|消防署|指令|緊急対策|シェルター/.test(k)) return "cross";
  if (/キャンピングカー/.test(k)) return "camper";
  if (/バン/.test(k)) return "van";
  if (/SUV/.test(k)) return "suv";
  if (/ジープ|作業車|農作業車|ローバー/.test(k)) return "jeep";
  if (/バス/.test(k)) return "bus";
  if (/トラック/.test(k)) return "truck";
  if (/バイク|スノーモービル/.test(k)) return "moto";
  if (/自転車/.test(k)) return "bicycle";
  if (/人|馬|車いす/.test(k)) return "person";
  if (/列車/.test(k)) return "train";
  if (/ヘリ/.test(k)) return "heli";
  if (/気球/.test(k)) return "balloon";
  if (/飛行機|小型機|グライダー|ロケット|シャトル/.test(k)) return "plane";
  if (/灯台|航路標識/.test(k)) return "lighthouse";
  if (/気象|竜巻|もや|ハリケーン|太陽光/.test(k)) return "weather";
  if (/学校|ホテル|放送/.test(k)) return "building";
  if (cat === "digi") return "tower";
  if (cat === "home") return "house";
  if (cat === "car") return "car";
  if (/車/.test(k)) return "car";
  return "pin";
}
var CACHE = {}, LV = [32, 64, 128, 256];
function sprite(key, vr, H) {
  var ck = key + "_" + vr, e = CACHE[ck];
  if (!e) {
    var out = key === "camper" ? SPR.van(vr, true) : key === "cross" ? SPR.building(vr, true) : SPR[key](vr);
    e = CACHE[ck] = { W: out.W, img: null, lv: {} };
    var im = new Image(); im.onload = function () { e.img = im; };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (key === "person" ? "0 250 " + out.W + " 600" : "-30 -10 " + (out.W + 60) + " 1020") + '" width="' + (out.W + 60) + '" height="1020" overflow="visible">' + GRAD + out.svg + "</svg>");
  }
  if (!e.img) return null;
  var lv = LV[LV.length - 1];
  for (var i = 0; i < LV.length; i++) if (LV[i] >= H) { lv = LV[i]; break; }
  if (!e.lv[lv]) { var cv = document.createElement("canvas"); cv.height = lv; cv.width = Math.max(2, Math.round(lv * (e.W + 60) / 1020)); cv.getContext("2d").drawImage(e.img, 0, 0, cv.width, cv.height); e.lv[lv] = cv; }
  return e.lv[lv];
}
// g: 描く先, x,y: 画面の位置, st: {id, kind, cat, crs 向き, spd km/h}, mpp: 1 ピクセルが何 m か, minPx: いちばん小さく描く大きさ
function draw(g, x, y, st, mpp, minPx, ring) {
  var key = apSprite(st.kind, st.cat), seed = hsh(st.id), vr = seed % 5;
  var real = (LEN[key === "cross" ? "building" : key] || 6) / Math.max(0.01, mpp), H = Math.max(minPx * (key === "train" ? 1.8 : key === "person" || key === "bicycle" ? 0.7 : 1), Math.min(260, real));
  var gate = st.cat === "digi"; if (gate) H = Math.max(H, minPx * 1.7);   // 中継局・ゲートウェイは一回り大きく
  var ratio = RATIO[key === "cross" ? "building" : key] || 1, Wd = H * ratio, turn = TURN[key] === undefined && TURN[key === "cross" ? "building" : key] === undefined;
  var CV = { car: ["cars2_00", "cars2_01", "cars2_02", "cars2_03", "cars2_04", "cars2_05"], suv: ["cars2_06"], jeep: ["vehicles_04"], van: ["cars2_07"], camper: ["vehicles_06"], truck: ["cars2_08", "cars2_09"], bus: ["cars2_10"], moto: ["vehicles_09"], ambulance: ["vehicles_10"], fire: ["vehicles_11"],
    police: ["objects_00"], house: ["buildings2_00", "buildings2_01"], cross: ["buildings2_05"], building: ["buildings2_02", "buildings2_03", "buildings2_04"], tower: ["buildings2_08"], weather: ["buildings2_09"], lighthouse: ["buildings2_10"], train: ["objects_08"], plane: ["objects_09"], heli: ["objects_10"], balloon: ["objects_11"] }[key];
  var im2 = CV && window.SkyShapes && SkyShapes.spImg ? SkyShapes.spImg(CV[seed % CV.length]) : null;   // 2026-11-22 Canva の絵があればそれを使う
  var dpr = window.devicePixelRatio || 1, cv = im2 || sprite(key, vr, H * dpr * 1.25);
  g.save(); g.translate(x, y);
  if (ring && !/^(car|suv|jeep|van|camper|truck|bus|moto|ambulance|fire|police)$/.test(key)) { g.beginPath(); g.arc(0, 0, Math.max(H, Wd) * 0.62 + 2, 0, 6.2832); g.fillStyle = ring; g.globalAlpha = 0.28; g.fill(); g.globalAlpha = 1; }
  if (gate) {   // 電波が広がる輪（2 秒でひと回り）
    var gt = ((Date.now() / 1000 + (seed % 50) / 25) % 2) / 2;
    for (var gi = 0; gi < 2; gi++) { var gp = (gt + gi * 0.5) % 1; g.beginPath(); g.arc(0, -H * 0.3, H * (0.45 + gp * 0.95), 0, 6.2832); g.strokeStyle = "rgba(216,200,255," + (0.85 * (1 - gp)) + ")"; g.lineWidth = 2; g.stroke(); }
  }
  if (turn && st.crs != null) g.rotate(st.crs * Math.PI / 180);
  if (H >= 18) { g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 3; g.shadowOffsetX = 1.5; g.shadowOffsetY = 1.5; }   // LIGHT4 2026-11-24 小さい時は影のぼかしを省く（軽くする）
  var NT = window.SKY_NIGHT || 0, LP = window.SkyShapes && SkyShapes.lamp, T = Date.now() / 1000 + (seed % 89) / 37;
  var bld = key === "house" || key === "building" || key === "cross";
  if (bld && NT > 0.15 && LP) {   // 夜の家：窓の暖かい灯り（家ごとに時々点いたり消えたり）
    var onH = (hsh(st.id + "_" + Math.floor(T / 75)) % 10) < 7;
    if (onH) { var wg = g.createRadialGradient(0, 0, 0, 0, 0, H * 0.95); wg.addColorStop(0, "rgba(255,190,90," + (0.42 * NT) + ")"); wg.addColorStop(1, "rgba(255,190,90,0)"); g.beginPath(); g.arc(0, 0, H * 0.95, 0, 6.2832); g.fillStyle = wg; g.fill(); }
  }
  if (cv) { var ww = H * ((cv.naturalWidth || cv.width) / (cv.naturalHeight || cv.height)); g.imageSmoothingQuality = "high"; g.drawImage(cv, -ww / 2, -H / 2, ww, H); }
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  var wv = cv ? H * ((cv.naturalWidth || cv.width) / (cv.naturalHeight || cv.height)) : Wd, rr = Math.max(1, Math.min(2.6, H * 0.06));
  if (LP && H >= 12) {
    var veh = /^(car|suv|jeep|van|camper|truck|bus|moto|ambulance|fire|police)$/.test(key);
    if (veh) {   // 車：前の白いライト（走っている時か夜）・後ろの赤いランプ
      var hx = key === "moto" ? 0 : wv * 0.28, ha = st.mv || NT > 0.3 ? 0.95 : 0.25;
      if (hx) { LP(g, -hx, -H * 0.47, rr, "255,244,214", ha); LP(g, hx, -H * 0.47, rr, "255,244,214", ha); } else LP(g, 0, -H * 0.47, rr, "255,244,214", ha);
      var ta = 0.35 + 0.5 * NT + (st.mv ? 0.15 : 0);
      if (hx) { LP(g, -hx, H * 0.47, rr * 0.9, "255,40,40", ta); LP(g, hx, H * 0.47, rr * 0.9, "255,40,40", ta); } else LP(g, 0, H * 0.47, rr * 0.9, "255,40,40", ta);
      if (key === "ambulance" || key === "fire" || key === "police") {   // 赤い回転灯（左右が交互に光る）
        var ph = (T * 2.5) % 1, ry = key === "fire" ? -H * 0.36 : -H * 0.12;
        LP(g, -wv * 0.22, ry, rr * 1.3, "255,30,30", ph < 0.5 ? 1 : 0.15); LP(g, wv * 0.22, ry, rr * 1.3, "255,30,30", ph < 0.5 ? 0.15 : 1);
      }
    } else if (key === "tower") {   // 鉄塔のてっぺんの赤い点滅
      LP(g, 0, -H * 0.46, rr * 1.2, "255,40,40", (T % 1.5) < 0.6 ? 1 : 0.1);
    } else if (key === "lighthouse") {   // 灯台：ゆっくり回る光の帯
      var LY = -H * 0.34, an = (T / 8) * 6.2832, BL = H * (3 + 3 * NT), bg = g.createRadialGradient(0, LY, 0, 0, LY, BL);
      bg.addColorStop(0, "rgba(255,246,200," + (0.55 + 0.3 * NT) + ")"); bg.addColorStop(1, "rgba(255,246,200,0)");
      for (var b2 = 0; b2 < 2; b2++) { var a0 = an + b2 * Math.PI; g.beginPath(); g.moveTo(0, LY); g.arc(0, LY, BL, a0 - 0.13, a0 + 0.13); g.closePath(); g.fillStyle = bg; g.fill(); }
      LP(g, 0, LY, rr * 1.4, "255,246,200", 1);
    } else if (key === "heli") {
      LP(g, 0, -H * 0.06, rr * 1.2, "255,40,40", (T % 1.0) < 0.3 ? 1 : 0.12);
    } else if (key === "plane") {
      var on = (T % 1.2) < 0.15; LP(g, -wv * 0.48, -H * 0.2, rr, on ? "255,255,255" : "255,59,48", 0.9); LP(g, wv * 0.48, -H * 0.2, rr, on ? "255,255,255" : "52,227,107", 0.9);
    }
  }
  else { g.fillStyle = ring || "#cbd5e1"; g.fillRect(-Wd / 2, -H / 2, Wd, H); }
  g.restore();
  return H;
}
window.ApShapes = { draw: draw, apSprite: apSprite, KINDS: Object.keys(SPR).concat(["camper", "cross"]) };
})();
