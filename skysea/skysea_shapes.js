// 飛行機：機種の記号から「大型4発・大型双発・中型ジェット・小型ジェット・プロペラ機・軽飛行機・ヘリコプター・戦闘機」を見分けて描く。
// 船：AIS の種類番号から「貨物（コンテナ）・タンカー・旅客・漁船・タグ・高速船・ヨット・その他」を描く。
(function () {
"use strict";
var TAU = 6.283185307;
function shade(hex, f) {   // 色を暗く（f<1）／明るく（f>1）
  var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  function c(v) { v = f <= 1 ? v * f : v + (255 - v) * (f - 1); return Math.max(0, Math.min(255, Math.round(v))); }
  return "rgb(" + c(r) + "," + c(g) + "," + c(b) + ")";
}
// ---------- 飛行機の型 ----------
var CLS = {
  heavy4: { k: 1.1, fw: 1.5, nose: -10, tail: 10, wy: -2.6, span: 10.4, sweep: 5.2, root: 5.0, tip: 1.2, eng: [[3.3, -2.3], [6.3, 0.1]], ew: 0.78, el: 2.4, ty: 6.6, tspan: 4.2, tsweep: 1.9, troot: 2.2, ttip: 0.9 },
  wide2: { k: 1.05, fw: 1.42, nose: -10, tail: 10, wy: -2.4, span: 10.0, sweep: 4.9, root: 4.9, tip: 1.1, eng: [[3.7, -2.0]], ew: 1.0, el: 2.9, ty: 6.7, tspan: 4.0, tsweep: 1.8, troot: 2.1, ttip: 0.9 },
  narrow: { k: 1.0, fw: 1.14, nose: -10, tail: 10, wy: -2.0, span: 9.2, sweep: 4.2, root: 4.2, tip: 1.2, eng: [[3.3, -1.5]], ew: 0.8, el: 2.3, ty: 6.7, tspan: 3.8, tsweep: 1.6, troot: 2.0, ttip: 0.9 },
  bizjet: { k: 1.0, fw: 1.0, nose: -10, tail: 10, wy: -0.6, span: 7.8, sweep: 3.4, root: 3.3, tip: 0.9, eng: [[1.75, 4.6]], ew: 0.72, el: 2.5, ty: 8.2, tspan: 3.3, tsweep: 1.2, troot: 1.6, ttip: 0.8, rear: 1 },
  prop2: { k: 1.0, fw: 1.08, nose: -10, tail: 10, wy: -2.2, span: 9.6, sweep: 0.5, root: 2.7, tip: 1.5, eng: [[3.4, -3.3]], ew: 0.7, el: 2.9, ty: 7.4, tspan: 3.6, tsweep: 0.5, troot: 1.8, ttip: 1.1, prop: 2.7 },
  light: { k: 0.9, fw: 0.9, nose: -8, tail: 8.5, wy: -3.4, span: 9.0, sweep: 0.1, root: 2.5, tip: 2.0, eng: [], ew: 0, el: 0, ty: 6.3, tspan: 3.2, tsweep: 0.2, troot: 1.6, ttip: 1.2, nprop: 2.6 },
  fighter: { k: 0.9 },
  heli: { k: 0.9 }
};
var T_HEAVY4 = /^(B74|A38|A34|A124|A225|IL76|IL96|C5|B52|K35|E3|C17|E6|R135)/, T_WIDE = /^(B77|B78|B76|A33|A35|A30|A31|MD11|DC10|IL86|KC76|E767|C2$|KC46|A332|B764)/;
var T_NARROW = /^(B73|B3[789]M|B75|B72|B71|A31[89]|A32|A2[01]N|A19N|BCS|E1[79]|E29|E75|E19|MD8|MD9|C919|ARJ|SU95|P8|P1$|B461|RJ)/;
var T_BIZ = /^(CRJ|CL[236]|GL|GLF|G[1256]|C25|C5[0-9]|C6[58]|C7[05]|LJ|F2TH|F900|FA[5-8]|E13|E14|E35|E45|E50|E55|H25|HDJT|PC24|BE40|PRM|U125|U4$)/;
var T_PROP2 = /^(DH8|AT[4-7]|SF34|SB20|B350|BE[12349]|B190|C130|C30J|P3$|E2$|L410|D228|D328|F27|F50|JS[34]|AN[23]|C295|CN35|YS11|US2|C208|PC12|TBM|DHC6|DA42|PA3[14]|BN2|SW[34]|C4[0-4]|P180|MU2|E120|C27|V22)/;
var T_FIGHT = /^(F1[5-8]|F2$|F22|F35|F4$|F5$|EUFI|RFAL|SU[23]|MIG|T4$|T38|HAWK|A10|M346|F15|F16|T7$)/;
var T_HELI = /^(EC|H1[2-9]|H2|H4|H5|H6|H60|H47|H53|H64|BK17|B4[0-9]|B06|B212|B222|B230|AS[35]|S[5-9][0-9]$|S76|S92|A1[0-9]{2}|AW|R22|R44|R66|MD[569]|EH10|MI[0-9]|KA|CH47|UH|AH|OH|MH|NH90|EXPL|LYNX|B505|G2CA|KMAX|S61|S64|B105)/;
function planeClass(p) {
  var t = (p.t || "").toUpperCase(), c = p.c || "";
  if (t) {
    if (T_HELI.test(t)) return "heli";
    if (T_FIGHT.test(t)) return "fighter";
    if (T_HEAVY4.test(t)) return "heavy4";
    if (T_WIDE.test(t)) return "wide2";
    if (T_NARROW.test(t)) return "narrow";
    if (T_BIZ.test(t)) return "bizjet";
    if (T_PROP2.test(t)) return "prop2";
    if (/^(C1[0-9]{2}|C2[01]|PA[12]|P28|SR2|DA[24]0|BE[23][356]|M20|DR40|AA5|G115|TB[12]|RV|C82|C77|PA4|E300|EXTR|GLID|ULAC|DV20|A5$|T6$|T7A|FA20)/.test(t)) return "light";
  }
  if (c === "A7") return "heli";
  if (c === "A5") return "wide2";
  if (c === "A1" || c === "B1" || c === "B4") return "light";
  if (c === "A2") return "bizjet";
  if (c === "A6") return "fighter";
  return "narrow";
}
function fus(g, d) {
  var fw = d.fw, n = d.nose, t = d.tail;
  g.moveTo(0, n); g.bezierCurveTo(fw * 0.75, n + 0.7, fw, n + 2.2, fw, n + 4.2); g.lineTo(fw, t - 4.5);
  g.quadraticCurveTo(fw * 0.8, t - 1.2, 0.18, t); g.lineTo(-0.18, t); g.quadraticCurveTo(-fw * 0.8, t - 1.2, -fw, t - 4.5);
  g.lineTo(-fw, n + 4.2); g.bezierCurveTo(-fw, n + 2.2, -fw * 0.75, n + 0.7, 0, n); g.closePath();
}
function wings(g, fw, y0, span, sweep, root, tip) {
  for (var s = -1; s <= 1; s += 2) {
    g.moveTo(s * fw * 0.5, y0); g.lineTo(s * span * 0.96, y0 + sweep); g.quadraticCurveTo(s * span, y0 + sweep + tip * 0.3, s * span * 0.97, y0 + sweep + tip);
    g.lineTo(s * fw * 0.5, y0 + root); g.closePath();
  }
}
function nacelle(g, x, y, w, l) {
  g.moveTo(x - w, y + 0.5); g.quadraticCurveTo(x - w, y, x - w * 0.7, y); g.lineTo(x + w * 0.7, y); g.quadraticCurveTo(x + w, y, x + w, y + 0.5);
  g.lineTo(x + w * 0.8, y + l); g.lineTo(x - w * 0.8, y + l); g.closePath();
}
function bodyPath(g, d) {
  g.beginPath();
  wings(g, d.fw, d.wy, d.span, d.sweep, d.root, d.tip);
  wings(g, d.fw, d.ty, d.tspan, d.tsweep, d.troot, d.ttip);
  fus(g, d);
}
function enginesPath(g, d) {
  g.beginPath();
  for (var i = 0; i < d.eng.length; i++) { nacelle(g, d.eng[i][0], d.eng[i][1], d.ew, d.el); nacelle(g, -d.eng[i][0], d.eng[i][1], d.ew, d.el); }
}
function fighterPath(g) {
  g.beginPath();
  g.moveTo(0, -10); g.quadraticCurveTo(0.9, -7.5, 1.0, -4.5); g.lineTo(1.6, -1.5); g.lineTo(7.2, 4.6); g.lineTo(7.2, 6.2); g.lineTo(2.2, 5.6);
  g.lineTo(4.4, 8.6); g.lineTo(4.4, 9.8); g.lineTo(1.3, 9.2); g.lineTo(1.0, 10); g.lineTo(-1.0, 10); g.lineTo(-1.3, 9.2); g.lineTo(-4.4, 9.8); g.lineTo(-4.4, 8.6);
  g.lineTo(-2.2, 5.6); g.lineTo(-7.2, 6.2); g.lineTo(-7.2, 4.6); g.lineTo(-1.6, -1.5); g.lineTo(-1.0, -4.5); g.quadraticCurveTo(-0.9, -7.5, 0, -10); g.closePath();
}
var OUT = "rgba(4,8,14,.9)";
// 航空会社の色（便名の頭 3 文字 → 尾翼の色。body があれば機体の色も変える）
var LIV = { ANA: ["#13448f"], AKX: ["#13448f"], JAL: ["#c8102e"], JTA: ["#c8102e"], JAC: ["#c8102e"], RAC: ["#c8102e"], HAC: ["#c8102e"], APJ: ["#c7007d"], JJP: ["#ff5a00"], JST: ["#ff5a00"], SKY: ["#0a4ea3"], SFJ: ["#111111", "#2a2d33"],
  ADO: ["#59b7e3"], SNJ: ["#9bc31c"], FDA: ["#e60012"], IBX: ["#d6006c"], ORC: ["#1f8a4c"], TZP: ["#2f9e6b"], SJO: ["#4caf50"], NCA: ["#0b5fa5"], TOK: ["#e4572e"],
  KAL: ["#0d4d92", "#9fd3ee"], AAR: ["#6d6e71"], JNA: ["#b5d334"], TWB: ["#d6002a"], JJA: ["#ff6a13"], ABL: ["#0aa0d8"], ASV: ["#3cc7b4"], CCA: ["#c8102e"], CES: ["#c8102e"], CSN: ["#0085ca"], CHH: ["#c8102e"], CQH: ["#4caf50"],
  CPA: ["#006564"], HKE: ["#6a2c91"], EVA: ["#00704a"], CAL: ["#b565a7"], SJX: ["#8a6d3b"], TTW: ["#f5a623"], SIA: ["#1c2f5e"], TGW: ["#ffd400"], THA: ["#5b2c83"], PAL: ["#0038a8"], CEB: ["#f9d000"], HVN: ["#00607a"], VJC: ["#e4002b"], MAS: ["#0a3d7c"],
  UAE: ["#d71921"], QTR: ["#5c0632"], ETD: ["#bd8b13"], THY: ["#c8102e"], UAL: ["#0033a0"], DAL: ["#c8102e"], AAL: ["#0078d2"], HAL: ["#5b2c83"], ACA: ["#d22630"], BAW: ["#1d3c78"], DLH: ["#0a1d3d"], AFR: ["#002157"], KLM: ["#00a1de"], FIN: ["#0b1560"], QFA: ["#e0001b"], ANZ: ["#111111"],
  FDX: ["#4d148c"], UPS: ["#5a3a16", "#f3efe6"], PAC: ["#1b3a6b"], GTI: ["#1b3a6b"], CLX: ["#c8102e"], AHK: ["#d22630"] };
function livery(p) { var k = (p.f || "").slice(0, 3); return LIV[k] || null; }
// g: 描く先  x,y: 画面の位置  p: {t 機種, c 区分, tr 向き, al 高さft, g 地上}  size: 基準の大きさ  col: 高さの色  tsec: 時刻（回る羽根用）
function plane(g, x, y, p, size, col, tsec, style) {
  var cls = planeClass(p), d = CLS[cls], u = Math.max(28, Math.min(600, size * 5.76)) * 0.8 / 2 * d.k / 10, real = style !== "alt", liv = real ? livery(p) : null, altCol = col;
  if (real) col = cls === "fighter" || p.mil ? "#98a3b2" : (liv && liv[1]) || "#f2f5f9";
  var dark = real ? "#77818f" : shade(col, 0.55), lite = real ? "#ffffff" : shade(col, 1.45), fin = real ? (liv ? liv[0] : "#55657d") : dark;
  var OUT = real ? "rgba(6,10,16,.72)" : "rgba(4,8,14,.9)", ph = p.h ? parseInt(p.h.slice(-2), 16) / 255 : 0;
  if (real && !p.g && p.al != null) {   // 高さの色は、機体のまわりのやわらかい光で見せる
    var R = size * d.k * 1.35, rg = g.createRadialGradient(x, y, R * 0.15, x, y, R);
    rg.addColorStop(0, altCol + "88"); rg.addColorStop(1, altCol + "00");
    g.beginPath(); g.arc(x, y, R, 0, TAU); g.fillStyle = rg; g.fill();
  }
  var high = !p.g && p.al != null ? Math.max(0, Math.min(1, p.al / 40000)) : 0, so = 1.5 + high * 5;
  g.save(); g.translate(x, y); g.lineJoin = "round";
  var rot = (p.tr || 0) * Math.PI / 180;
  if (cls === "heli") {
    g.save(); g.translate(so, so); g.rotate(rot); g.scale(u, u); g.beginPath(); g.ellipse(0, -2, 2.2, 4.4, 0, 0, TAU); g.fillStyle = "rgba(0,0,0,.35)"; g.fill(); g.restore();
    g.rotate(rot); g.scale(u, u);
    g.beginPath(); g.moveTo(-0.45, 1); g.lineTo(0.45, 1); g.lineTo(0.3, 9.6); g.lineTo(-0.3, 9.6); g.closePath();           // 尾の棒
    g.moveTo(-1.9, 8.2); g.lineTo(1.9, 8.2); g.lineTo(1.9, 9.0); g.lineTo(-1.9, 9.0); g.closePath();                          // 尾の小さな翼
    g.ellipse(0, -2, 2.1, 4.3, 0, 0, TAU);
    g.lineWidth = 1.5; g.strokeStyle = OUT; g.stroke(); g.fillStyle = col; g.fill();
    g.beginPath(); g.ellipse(0, -4.3, 1.45, 1.5, 0, 0, TAU); g.fillStyle = "rgba(10,20,34,.85)"; g.fill();                  // 風防
    g.beginPath(); g.arc(0, -2, 9, 0, TAU); g.fillStyle = "rgba(255,255,255,.10)"; g.fill(); g.lineWidth = 0.35; g.strokeStyle = "rgba(255,255,255,.45)"; g.stroke();
    var a = (tsec * 9) % TAU; g.lineWidth = 0.7; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineCap = "round";
    for (var b = 0; b < 2; b++) { g.beginPath(); g.moveTo(Math.cos(a + b * 1.5708) * 9, -2 + Math.sin(a + b * 1.5708) * 9); g.lineTo(-Math.cos(a + b * 1.5708) * 9, -2 - Math.sin(a + b * 1.5708) * 9); g.stroke(); }
    g.beginPath(); g.arc(0, -2, 0.7, 0, TAU); g.fillStyle = dark; g.fill();
    g.restore(); return;
  }
  if (cls === "fighter") {
    g.save(); g.translate(so, so); g.rotate(rot); g.scale(u, u); fighterPath(g); g.fillStyle = "rgba(0,0,0,.35)"; g.fill(); g.restore();
    g.rotate(rot); g.scale(u, u); fighterPath(g); g.lineWidth = 1.5; g.strokeStyle = OUT; g.stroke(); g.fillStyle = col; g.fill();
    g.beginPath(); g.ellipse(0, -5.2, 0.6, 1.7, 0, 0, TAU); g.fillStyle = "rgba(10,20,34,.85)"; g.fill();
    g.beginPath(); g.moveTo(0, -3); g.lineTo(0, 8.5); g.lineWidth = 0.5; g.strokeStyle = lite; g.stroke();
    g.restore(); return;
  }
  // 影（高いほど機体から離れる）
  g.save(); g.translate(so, so); g.rotate(rot); g.scale(u, u); bodyPath(g, d); g.fillStyle = "rgba(0,0,0,.33)"; g.fill(); g.restore();
  g.rotate(rot); g.scale(u, u);
  // 飛行機雲（高い所を飛ぶジェット機だけ）
  if (high > 0.62 && !d.prop && !d.nprop && d.eng.length) {
    for (var i = 0; i < d.eng.length; i++) for (var s = -1; s <= 1; s += 2) {
      var ex = s * d.eng[i][0], ey = d.eng[i][1] + d.el, gr = g.createLinearGradient(0, ey, 0, ey + 17);
      gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.beginPath(); g.moveTo(ex - 0.35, ey); g.lineTo(ex + 0.35, ey); g.lineTo(ex + 1.1, ey + 17); g.lineTo(ex - 1.1, ey + 17); g.closePath(); g.fillStyle = gr; g.fill();
    }
  }
  if (d.eng.length && !d.rear) { enginesPath(g, d); g.lineWidth = 1.3; g.strokeStyle = OUT; g.stroke(); g.fillStyle = dark; g.fill(); }
  bodyPath(g, d); g.lineWidth = real ? 1.0 : 1.5; g.strokeStyle = OUT; g.stroke();
  if (real) { var lg = g.createLinearGradient(-d.span, 0, d.span, 0); lg.addColorStop(0, shade(col, 1.25)); lg.addColorStop(0.5, col); lg.addColorStop(1, shade(col, 0.72)); g.fillStyle = lg; } else g.fillStyle = col;
  g.fill();
  if (real) {   // 胴体のうしろと尾翼を航空会社の色に・翼の動く板の線
    g.save(); g.beginPath(); fus(g, d); g.clip(); g.fillStyle = fin; g.globalAlpha = liv ? 1 : 0.85; g.fillRect(-d.fw, d.tail - (liv ? 6.8 : 5.2), d.fw * 2, liv ? 7.6 : 6); g.restore();
    g.beginPath();
    for (var w = -1; w <= 1; w += 2) { g.moveTo(w * d.fw * 0.9, d.wy + d.root - 0.9); g.lineTo(w * d.span * 0.9, d.wy + d.sweep + d.tip - 0.35); }
    g.lineWidth = 0.22; g.strokeStyle = "rgba(40,52,70,.55)"; g.stroke();
  }
  if (real && liv) {   // LIVERY-20261201: 水平尾翼を航空会社の色で塗る
    g.beginPath(); wings(g, d.fw, d.ty, d.tspan, d.tsweep, d.troot, d.ttip);
    g.fillStyle = fin; g.fill(); g.lineWidth = 0.45; g.strokeStyle = OUT; g.stroke();
  }
  if (d.eng.length && d.rear) { enginesPath(g, d); g.lineWidth = 1.1; g.strokeStyle = OUT; g.stroke(); g.fillStyle = dark; g.fill(); }
  // 翼のつけ根の濃い所・胴体の明るい筋・操縦席の窓
  g.beginPath(); g.moveTo(-d.fw * 0.5, d.wy + 0.4); g.lineTo(-d.fw * 0.5, d.wy + d.root - 0.3); g.moveTo(d.fw * 0.5, d.wy + 0.4); g.lineTo(d.fw * 0.5, d.wy + d.root - 0.3);
  g.lineWidth = 0.3; g.strokeStyle = "rgba(0,0,0,.35)"; g.stroke();
  g.beginPath(); g.moveTo(0, d.nose + 3.2); g.lineTo(0, d.tail - 3.5); g.lineWidth = d.fw * (liv && real ? 0.7 : 0.62); g.lineCap = "round"; g.strokeStyle = liv && real ? fin : lite; g.globalAlpha = liv && real ? 0.95 : 0.55; g.stroke(); g.globalAlpha = 1;
  g.beginPath(); g.moveTo(-d.fw * 0.55, d.nose + 2.3); g.quadraticCurveTo(0, d.nose + 1.2, d.fw * 0.55, d.nose + 2.3); g.lineWidth = 0.55; g.lineCap = "round"; g.strokeStyle = "rgba(10,20,34,.9)"; g.stroke();
  g.beginPath(); g.moveTo(0, d.tail - 3.6); g.lineTo(0, d.tail - 0.2); g.lineWidth = real ? 0.6 : 0.42; g.strokeStyle = fin; g.stroke();   // 垂直尾翼
  if (real && !p.g) {   // 翼の端の灯り（左＝赤・右＝緑）と、点滅する白い灯り・赤い灯り
    var ly = d.wy + d.sweep + d.tip * 0.5, lx = d.span * 0.95;
    g.beginPath(); g.arc(-lx, ly, 0.5, 0, TAU); g.fillStyle = "#ff3b30"; g.fill();
    g.beginPath(); g.arc(lx, ly, 0.5, 0, TAU); g.fillStyle = "#34e36b"; g.fill();
    var c1 = (tsec + ph * 1.4) % 1.4, c2 = (tsec + ph) % 1.1;
    if (c1 < 0.22) {   // 点滅：3つの灯りを別々の点として白く光らせる（つないで塗らない）
      g.fillStyle = "rgba(255,255,255,.95)";
      g.beginPath(); g.arc(-lx, ly, 0.85, 0, TAU); g.fill();
      g.beginPath(); g.arc(lx, ly, 0.85, 0, TAU); g.fill();
      g.beginPath(); g.arc(0, d.tail, 0.7, 0, TAU); g.fill();
    } else {           // 点滅していない間も、尾の先に小さな白い灯り
      g.beginPath(); g.arc(0, d.tail, 0.4, 0, TAU); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
    }
    if (c2 < 0.3) { g.beginPath(); g.arc(0, d.wy + d.root * 0.5, 0.75, 0, TAU); g.fillStyle = "rgba(255,70,60,.95)"; g.fill(); }
  }
  // プロペラ（回っている円）
  var pr = [];
  if (d.prop) for (var j = 0; j < d.eng.length; j++) { pr.push([d.eng[j][0], d.eng[j][1] - 0.15, d.prop]); pr.push([-d.eng[j][0], d.eng[j][1] - 0.15, d.prop]); }
  if (d.nprop) pr.push([0, d.nose - 0.1, d.nprop]);
  for (var q = 0; q < pr.length; q++) {
    g.beginPath(); g.ellipse(pr[q][0], pr[q][1], pr[q][2] / 2, 0.42, 0, 0, TAU); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    g.lineWidth = 0.2; g.strokeStyle = "rgba(0,0,0,.6)"; g.stroke();
  }
  g.restore();
}

// ---------- 船（真上から見た姿の絵）2026-11-22 第3版 ----------
// 船ごとに SVG の絵を作り、画像にして地図へ貼る。船首が上（y=0）、船尾が下（y=1000）。
// 後ろの航跡・光は描かない。形で進む向きが分かるようにする。
var SHIP = {
  cargo: { name: "貨物船（コンテナなど）", k: 1.38, hw: 1.62 },
  tanker: { name: "タンカー", k: 1.42, hw: 1.86 },
  passenger: { name: "旅客船・フェリー", k: 1.28, hw: 1.72 },
  fishing: { name: "漁船", k: 0.72, hw: 2.15 },
  tug: { name: "タグボート・作業船", k: 0.64, hw: 2.7 },
  fast: { name: "高速船", k: 0.88, hw: 2.0 },
  sail: { name: "ヨット・遊びの船", k: 0.58, hw: 1.5 },
  other: { name: "その他の船", k: 0.92, hw: 2.05 }
};
function shipClass(s) {
  var t = +s.type || 0;
  if (t === 30) return "fishing";
  if (t === 31 || t === 32 || t === 52 || t === 33 || t === 53) return "tug";
  if (t === 36 || t === 37) return "sail";
  if (t >= 40 && t <= 49) return "fast";
  if (t >= 60 && t <= 69) return "passenger";
  if (t >= 70 && t <= 79) return "cargo";
  if (t >= 80 && t <= 89) return "tanker";
  return "other";
}
function hsh(v) { var h = 2166136261, t = String(v == null ? "" : v); for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- SVG の部品 ----
function f1(n) { return Math.round(n * 10) / 10; }
function sR(x, y, w, h, fill, o) { o = o || {}; return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '"' + (o.rx ? ' rx="' + o.rx + '"' : "") + ' fill="' + fill + '"' + (o.st ? ' stroke="' + o.st + '" stroke-width="' + (o.sw || 1) + '"' : "") + (o.op != null ? ' opacity="' + o.op + '"' : "") + (o.tf ? ' transform="' + o.tf + '"' : "") + "/>"; }
function sC(x, y, r, fill, o) { o = o || {}; return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '"' + (o.st ? ' stroke="' + o.st + '" stroke-width="' + (o.sw || 1) + '"' : "") + (o.op != null ? ' opacity="' + o.op + '"' : "") + "/>"; }
function sL(x1, y1, x2, y2, col, w, o) { o = o || {}; return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + col + '" stroke-width="' + w + '"' + (o.lc ? ' stroke-linecap="' + o.lc + '"' : ' stroke-linecap="round"') + (o.op != null ? ' opacity="' + o.op + '"' : "") + "/>"; }
function sP(d, fill, o) { o = o || {}; return '<path d="' + d + '" fill="' + fill + '"' + (o.st ? ' stroke="' + o.st + '" stroke-width="' + (o.sw || 1) + '" stroke-linejoin="round"' : "") + (o.op != null ? ' opacity="' + o.op + '"' : "") + (o.tf ? ' transform="' + o.tf + '"' : "") + "/>"; }
function shadeHex(hex, f) {
  var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f >= 1) { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); } else { r *= f; g *= f; b *= f; }
  return "#" + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1);
}
// 船体の輪郭（幅 W、長さ 1000）。kind で形を変える
function hullD(W, kind) {
  var c = W / 2;
  if (kind === "round") {   // タグボート
    return "M" + c + ",0 C" + f1(W * 0.86) + ",0 " + W + "," + 120 + " " + W + ",330 L" + W + ",800 C" + W + ",930 " + f1(W * 0.84) + ",1000 " + f1(W * 0.62) + ",1000 L" + f1(W * 0.38) + ",1000 C" + f1(W * 0.16) + ",1000 0,930 0,800 L0,330 C0,120 " + f1(W * 0.14) + ",0 " + c + ",0 Z";
  }
  if (kind === "yacht") {
    return "M" + c + ",0 C" + f1(W * 0.66) + ",40 " + W + ",250 " + W + ",560 C" + W + ",800 " + f1(W * 0.93) + ",960 " + f1(W * 0.8) + ",1000 L" + f1(W * 0.2) + ",1000 C" + f1(W * 0.07) + ",960 0,800 0,560 C0,250 " + f1(W * 0.34) + ",40 " + c + ",0 Z";
  }
  if (kind === "full") {    // 漁船・作業船
    return "M" + c + ",0 C" + f1(W * 0.8) + ",10 " + W + ",130 " + W + ",300 L" + W + ",930 C" + W + ",975 " + f1(W * 0.95) + ",1000 " + f1(W * 0.86) + ",1000 L" + f1(W * 0.14) + ",1000 C" + f1(W * 0.05) + ",1000 0,975 0,930 L0,300 C0,130 " + f1(W * 0.2) + ",10 " + c + ",0 Z";
  }
  if (kind === "fine") {    // 客船など：船首が細い
    return "M" + c + ",0 C" + f1(W * 0.6) + ",8 " + W + ",140 " + W + ",300 L" + W + ",900 C" + W + ",960 " + f1(W * 0.94) + ",995 " + f1(W * 0.82) + ",1000 L" + f1(W * 0.18) + ",1000 C" + f1(W * 0.06) + ",995 0,960 0,900 L0,300 C0,140 " + f1(W * 0.4) + ",8 " + c + ",0 Z";
  }
  // 大型貨物船：ふくらんだ船首、長い平らな船腹、四角い船尾
  return "M" + c + ",0 C" + f1(W * 0.78) + ",4 " + W + ",95 " + W + ",215 L" + W + ",890 C" + W + ",955 " + f1(W * 0.96) + ",992 " + f1(W * 0.86) + ",1000 L" + f1(W * 0.14) + ",1000 C" + f1(W * 0.04) + ",992 0,955 0,890 L0,215 C0,95 " + f1(W * 0.22) + ",4 " + c + ",0 Z";
}
// 船体（側面の色＋内側の甲板）。光は左上から
function hullLayer(W, kind, hullCol, deckCol, inset) {
  var d = hullD(W, kind), sx = (W - inset * 2) / W, sy = (1000 - inset * 2) / 1000;
  return '<defs><linearGradient id="lx" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>' +
    '<linearGradient id="dk" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>' +
    '<clipPath id="hc"><path d="' + d + '"/></clipPath></defs>' +
    sP(d, hullCol, { st: "rgba(0,0,0,.85)", sw: 2 }) + sP(d, "url(#lx)") +
    '<g transform="translate(' + inset + ',' + inset + ') scale(' + f1(sx * 1000) / 1000 + ',' + f1(sy * 1000) / 1000 + ')">' + sP(d, deckCol) + sP(d, "url(#dk)") + "</g>";
}
// 居住区（白い建物）＋ブリッジの張り出し＋影
function accom(W, y0, len, wFrac, hasWings) {
  var w = W * wFrac, x = (W - w) / 2, s = "";
  s += sR(x + W * 0.05, y0 + len * 0.18, w, len, "#000", { op: 0.32, rx: 3 });                 // 影
  if (hasWings) { s += sR(W * 0.02 + 3, y0 + 6, W * 0.96, 11, "#000", { op: 0.25 }); s += sR(W * 0.02, y0, W * 0.96, 11, "#eef1f4", { st: "#7d858c", sw: 0.8 }); }
  s += sR(x, y0, w, len, "#f5f7f9", { rx: 3, st: "#7f878f", sw: 1 });
  s += sR(x + 1.5, y0 + 1.5, w - 3, 5, "#1d2f46");                                             // 前の窓
  s += sR(x + w * 0.12, y0 + len * 0.22, w * 0.76, len * 0.62, "#e3e8ec", { rx: 2, st: "#c3cad0", sw: 0.8 });   // 上の階
  s += sR(x + w * 0.3, y0 + len * 0.32, w * 0.4, len * 0.3, "#d4dbe1", { rx: 1.5 });
  s += sL(W / 2 - w * 0.22, y0 + len * 0.46, W / 2 + w * 0.22, y0 + len * 0.46, "#4a525b", 2);   // レーダー
  s += sC(W / 2, y0 + len * 0.46, 3, "#3a4048");
  s += sC(x + w * 0.2, y0 + len * 0.75, 2.6, "#ffffff", { st: "#9aa3ab", sw: 0.6 }) + sC(x + w * 0.8, y0 + len * 0.75, 2.6, "#ffffff", { st: "#9aa3ab", sw: 0.6 });   // 救命いかだ
  return s;
}
var FUNNEL = [["#1f3b73", "#ffffff"], ["#b8202b", "#1b1b1b"], ["#1b1b1b", "#d4a017"], ["#0f6e5f", "#ffffff"], ["#e66a1f", "#1b1b1b"], ["#2a5caa", "#e8d44d"], ["#7a1f2b", "#ffffff"], ["#3a3f47", "#c8102e"]];
function funnel(W, y0, len, wFrac, fc) {
  var w = W * wFrac, x = (W - w) / 2;
  return sR(x + 4, y0 + 6, w, len, "#000", { op: 0.3, rx: w / 2.6 }) +
    sR(x, y0, w, len, fc[0], { rx: w / 2.6, st: "#111", sw: 1 }) +
    sR(x, y0 + len * 0.3, w, len * 0.22, fc[1]) +
    sC(W / 2 - w * 0.16, y0 + len * 0.72, w * 0.12, "#111") + sC(W / 2 + w * 0.16, y0 + len * 0.72, w * 0.12, "#111");
}
// 船首の甲板（錨の巻き上げ機・係船柱・前のマスト）
function bowDeck(W, len, col) {
  var s = '<g clip-path="url(#hc)">' + sR(0, 0, W, len, col) + "</g>";
  s += sC(W * 0.34, len * 0.5, W * 0.055, "#30353b", { st: "#15181b", sw: 0.8 }) + sC(W * 0.66, len * 0.5, W * 0.055, "#30353b", { st: "#15181b", sw: 0.8 });
  s += sR(W * 0.42, len * 0.46, W * 0.16, len * 0.08, "#4b525a");
  s += sL(W * 0.34, len * 0.5, W * 0.43, len * 0.16, "#2a2e33", 1.4) + sL(W * 0.66, len * 0.5, W * 0.57, len * 0.16, "#2a2e33", 1.4);   // 錨鎖
  for (var i = 0; i < 2; i++) { var yy = len * (0.7 + i * 0.15); s += sC(W * 0.14, yy, 2.2, "#22262a") + sC(W * 0.86, yy, 2.2, "#22262a"); }
  s += sC(W / 2, len * 0.82, 3.2, "#e9ecef", { st: "#555", sw: 0.8 });                          // 前マスト
  return s;
}
// 船尾の甲板（係船機・係船柱）
function sternDeck(W, y0, col, lifeboat) {
  var s = '<g clip-path="url(#hc)">' + sR(0, y0, W, 1000 - y0, col) + "</g>";
  s += sC(W * 0.25, y0 + 25, W * 0.045, "#30353b") + sC(W * 0.75, y0 + 25, W * 0.045, "#30353b");
  s += sC(W * 0.1, y0 + 48, 2, "#1d2125") + sC(W * 0.9, y0 + 48, 2, "#1d2125");
  if (lifeboat) s += sR(W / 2 - W * 0.07 + 3, y0 + 6, W * 0.14, 46, "#000", { op: 0.3, rx: 7 }) + sR(W / 2 - W * 0.07, y0 + 2, W * 0.14, 46, "#ff7a1a", { rx: 7, st: "#7a3300", sw: 1 }) + sR(W / 2 - W * 0.035, y0 + 8, W * 0.07, 10, "#f3f3f3", { rx: 2 });
  return s;
}
var BOXC = ["#3f9fd4", "#1f4e8c", "#d8c9a3", "#e9ecef", "#c0392b", "#8e3b2a", "#2e7d4f", "#e67e22", "#b03a6e", "#7f8c8d", "#f1c40f", "#5a3e2b", "#1f4e8c", "#3f9fd4", "#e9ecef", "#8e3b2a"];

// ---- 船の種類ごとの絵 ----
var SPR = {
  container: function (R, hc) {
    var W = 140, s = hullLayer(W, "ship", hc, "#59646b", 3), y, x, c;
    s += bowDeck(W, 118, "#7a838a");
    s += sP("M" + f1(W * 0.06) + ",128 L" + W / 2 + ",112 L" + f1(W * 0.94) + ",128", "none", { st: "#d9dde0", sw: 4 });   // 波よけ
    var cols = Math.floor((W - 16) / 7), x0 = (W - cols * 7) / 2;
    function bays(ya, yb) {
      for (y = ya; y + 34 <= yb; y += 38) {
        var fill = R() < 0.88, base = BOXC[Math.floor(R() * BOXC.length)], run = 0;
        s += sR(x0 - 1, y - 1, cols * 7 + 2, 36, "#3d474e");
        for (x = 0; x < cols; x++) {
          if (!fill && R() < 0.5) { s += sR(x0 + x * 7 + 0.4, y, 6.2, 34, "#6c7a73"); continue; }
          if (run <= 0) { base = BOXC[Math.floor(R() * BOXC.length)]; run = 1 + Math.floor(R() * 4); }
          run--; c = shadeHex(base, 0.85 + R() * 0.3);
          var hi = R() < 0.25 ? 0.72 : 1;   // 段の低い列は少し暗い
          s += sR(x0 + x * 7 + 0.4, y + 0.4, 6.2, 16.6, shadeHex(c, hi), { st: "rgba(0,0,0,.35)", sw: 0.5 }) + sR(x0 + x * 7 + 0.4, y + 17.2, 6.2, 16.4, shadeHex(c, hi * 0.95), { st: "rgba(0,0,0,.35)", sw: 0.5 });
        }
        s += sL(x0, y + 35.5, x0 + cols * 7, y + 35.5, "#c9ced2", 1.2, { op: 0.6 });   // 固縛用の通路
      }
    }
    bays(138, 690);
    s += accom(W, 692, 92, 0.8, true);
    bays(842, 925);
    s += funnel(W, 790, 46, 0.4, FUNNEL[Math.floor(R() * FUNNEL.length)]);
    s += sternDeck(W, 928, "#6f787f", true);
    return { W: W, svg: s };
  },
  bulk: function (R, hc) {
    var W = 160, s = hullLayer(W, "ship", hc, "#6b7470", 3), i, y;
    var hcov = ["#8d3527", "#5f7d6a", "#7c8a95", "#9c5a2a"][Math.floor(R() * 4)];
    s += bowDeck(W, 110, "#848c88");
    for (i = 0; i < 7; i++) {
      y = 125 + i * 92;
      s += sR(W * 0.17 + 3, y + 5, W * 0.66, 76, "#000", { op: 0.3, rx: 3 });
      s += sR(W * 0.17, y, W * 0.66, 76, shadeHex(hcov, 0.92 + (i % 2) * 0.1), { rx: 3, st: "#2b2b2b", sw: 1.2 });
      s += sL(W / 2, y + 2, W / 2, y + 74, "rgba(0,0,0,.45)", 1.4);
      for (var j = 1; j < 4; j++) s += sL(W * 0.19, y + j * 19, W * 0.81, y + j * 19, "rgba(255,255,255,.16)", 1);
      s += sR(W * 0.17, y, W * 0.66, 76, "url(#dk)", { rx: 3 });
    }
    var cy = [207, 391, 575, 759].slice(0, R() < 0.3 ? 0 : 4);      // デッキクレーン（3割は無し）
    cy.forEach(function (yc) {
      s += sC(W / 2 + 3, yc + 4, 11, "#000", { op: 0.3 });
      s += sC(W / 2, yc, 11, "#e3b21b", { st: "#5a4300", sw: 1 }) + sR(W / 2 - 6, yc - 8, 12, 10, "#f2f2f2", { st: "#555", sw: 0.6 });
      s += sR(W / 2 - 3 + 4, yc + 10, 6, 74, "#000", { op: 0.25 }) + sR(W / 2 - 3, yc + 6, 6, 74, "#e8b923", { st: "#5a4300", sw: 0.8 });   // 腕（後ろ向きに寝かせる）
    });
    s += accom(W, 790, 88, 0.8, true);
    s += funnel(W, 882, 40, 0.34, FUNNEL[Math.floor(R() * FUNNEL.length)]);
    s += sternDeck(W, 928, "#7d8581", true);
    return { W: W, svg: s };
  },
  carcarrier: function (R, hc) {
    var W = 165, s = hullLayer(W, "ship", hc, "#7d858c", 2), i;
    var roof = "M" + f1(W * 0.06) + ",95 C" + f1(W * 0.2) + ",20 " + f1(W * 0.8) + ",20 " + f1(W * 0.94) + ",95 L" + f1(W * 0.98) + ",990 L" + f1(W * 0.02) + ",990 Z";
    s += sP(roof, "#000", { op: 0.35, tf: "translate(6,8)" });
    s += sP(roof, "#e9ecef", { st: "#8b939a", sw: 1.2 }) + sP(roof, "url(#dk)");
    s += sP("M" + f1(W * 0.09) + ",92 C" + f1(W * 0.22) + ",30 " + f1(W * 0.78) + ",30 " + f1(W * 0.91) + ",92", "none", { st: "#1d2f46", sw: 6 });   // 前面の窓
    for (i = 0; i < 18; i++) { s += sR(W * 0.07, 150 + i * 46, 10, 18, "#9aa2a9") + sR(W * 0.93 - 10, 150 + i * 46, 10, 18, "#9aa2a9"); }
    s += sL(W / 2, 120, W / 2, 960, "#d1d6da", 2);
    s += funnel(W, 840, 50, 0.3, FUNNEL[Math.floor(R() * FUNNEL.length)]);
    s += sC(W / 2, 140, 4, "#4a525b");
    return { W: W, svg: s };
  },
  tanker: function (R, hc) {
    var W = 185, deck = R() < 0.75 ? "#8b3a2e" : "#4f7a52", s = hullLayer(W, "ship", hc, deck, 3), y, i;
    s += bowDeck(W, 100, shadeHex(deck, 1.15));
    var c = W / 2;
    for (i = 1; i <= 4; i++) { s += sL(c - 6 - i * 4.5 + 1.5, 108, c - 6 - i * 4.5 + 1.5, 790, "#000", 2, { op: 0.35 }) + sL(c - 6 - i * 4.5, 106, c - 6 - i * 4.5, 790, "#e8e6df", 2.2); }
    for (i = 1; i <= 3; i++) { s += sL(c + 6 + i * 4.5 + 1.5, 108, c + 6 + i * 4.5 + 1.5, 790, "#000", 2, { op: 0.35 }) + sL(c + 6 + i * 4.5, 106, c + 6 + i * 4.5, 790, "#e8e6df", 2.2); }
    s += sR(c - 4 + 2, 104, 8, 690, "#000", { op: 0.35 }) + sR(c - 4, 102, 8, 690, "#cfd4d6", { st: "#666", sw: 0.6 });   // 歩く通路
    for (y = 150; y < 770; y += 88) {                                                         // タンクのふた
      s += sC(W * 0.24, y, 5, "#c9cdd0", { st: "#333", sw: 1 }) + sC(W * 0.76, y, 5, "#c9cdd0", { st: "#333", sw: 1 });
      s += sC(W * 0.36, y + 30, 2.4, "#ddd") + sC(W * 0.64, y + 30, 2.4, "#ddd");
      s += sL(W * 0.05, y + 44, W * 0.95, y + 44, "rgba(0,0,0,.18)", 1);
    }
    for (i = 0; i < 6; i++) { y = 430 + i * 7; s += sL(W * 0.07 + 1.5, y + 2, W * 0.93 + 1.5, y + 2, "#000", 2.2, { op: 0.3 }) + sL(W * 0.07, y, W * 0.93, y, "#ecebe4", 2.4); }   // 荷役の配管（マニホールド）
    s += sR(W * 0.3, 424, W * 0.4, 50, "#9aa0a5", { op: 0.55 });
    [W * 0.14, W * 0.86].forEach(function (cx) { s += sC(cx + 3, 486, 7, "#000", { op: 0.3 }) + sC(cx, 482, 7, "#f2f2f2", { st: "#444", sw: 1 }) + sL(cx, 482, cx + (cx < c ? 18 : -18), 540, "#f2f2f2", 3.2); });   // ホースクレーン
    s += accom(W, 800, 86, 0.82, true);
    s += funnel(W, 888, 40, 0.32, FUNNEL[Math.floor(R() * FUNNEL.length)]);
    s += sternDeck(W, 932, shadeHex(deck, 1.15), true);
    return { W: W, svg: s };
  },
  ferry: function (R, hc) {
    var W = 155, s = hullLayer(W, "fine", "#f6f7f8", "#e7ebee", 3), i, y;
    s += '<g clip-path="url(#hc)">' + sR(0, 0, W, 95, "#b9c2c9") + "</g>" + sC(W * 0.38, 60, 5, "#30353b") + sC(W * 0.62, 60, 5, "#30353b");
    s += sR(W * 0.08 + 6, 118, W * 0.84, 820, "#000", { op: 0.25, rx: 10 });
    s += sR(W * 0.04, 108, W * 0.92, 830, "#f8f9fa", { rx: 12, st: "#9aa3ab", sw: 1 });
    s += sR(W * 0.01, 128, W * 0.98, 12, "#eef1f4", { st: "#8b939a", sw: 0.8 }) + sR(W * 0.06, 110, W * 0.88, 6, "#1d2f46", { rx: 3 });   // ブリッジ
    s += sR(W * 0.16 + 4, 190, W * 0.68, 600, "#000", { op: 0.22, rx: 8 });
    s += sR(W * 0.16, 180, W * 0.68, 600, "#dfe5ea", { rx: 8, st: "#b5bec6", sw: 1 });
    for (i = 0; i < 6; i++) { y = 330 + i * 52; s += sR(1.5, y, W * 0.09, 40, "#ff7a1a", { rx: 5, st: "#7a3300", sw: 0.8 }) + sR(W - 1.5 - W * 0.09, y, W * 0.09, 40, "#ff7a1a", { rx: 5, st: "#7a3300", sw: 0.8 }); }   // 救命ボート
    s += sR(W * 0.3, 240, W * 0.4, 60, "#c9d1d8", { rx: 4 }) + sC(W / 2, 270, 4, "#4a525b");
    var fc = FUNNEL[Math.floor(R() * FUNNEL.length)];
    s += sR(W * 0.28 + 5, 655, W * 0.44, 80, "#000", { op: 0.3, rx: 30 }) + sR(W * 0.28, 648, W * 0.44, 80, fc[0], { rx: 30, st: "#111", sw: 1 }) + sR(W * 0.28, 672, W * 0.44, 14, fc[1]);
    s += sR(W * 0.1, 800, W * 0.8, 120, "#b88a5a", { rx: 6 });                                   // 後ろの外の甲板（木）
    for (i = 0; i < 8; i++) s += sL(W * 0.12, 810 + i * 14, W * 0.88, 810 + i * 14, "rgba(0,0,0,.12)", 1);
    s += sR(W * 0.3, 960, W * 0.4, 30, "#59626a", { rx: 3 });                                   // 車の出入り口
    return { W: W, svg: s };
  },
  cruise: function (R, hc) {
    var W = 125, s = hullLayer(W, "fine", "#f7f8f9", "#e9eef2", 2.5), i, y;
    s += '<g clip-path="url(#hc)">' + sR(0, 0, W, 90, "#b9c2c9") + "</g>";
    s += sR(W * 0.06 + 6, 110, W * 0.88, 860, "#000", { op: 0.25, rx: 10 });
    s += sR(W * 0.04, 100, W * 0.92, 870, "#f9fafb", { rx: 14, st: "#9aa3ab", sw: 1 });
    s += sR(W * 0.0, 122, W, 12, "#eef1f4", { st: "#8b939a", sw: 0.8 }) + sR(W * 0.08, 102, W * 0.84, 6, "#1d2f46", { rx: 3 });
    for (i = 0; i < 9; i++) { y = 260 + i * 46; s += sR(0.5, y, W * 0.1, 36, "#ff8f1f", { rx: 5, st: "#7a3300", sw: 0.8 }) + sR(W - 0.5 - W * 0.1, y, W * 0.1, 36, "#ff8f1f", { rx: 5, st: "#7a3300", sw: 0.8 }); }
    s += sR(W * 0.14, 170, W * 0.72, 760, "#e6ebef", { rx: 8, st: "#c4ccd3", sw: 0.8 });
    s += sR(W * 0.22, 210, W * 0.56, 90, "#5fae6b", { rx: 4 }) + sL(W / 2, 214, W / 2, 296, "#fff", 1.2);   // 運動場
    s += sR(W * 0.22, 420, W * 0.56, 70, "#2fb3e0", { rx: 8, st: "#e8f6fb", sw: 3 }) + sR(W * 0.3, 520, W * 0.4, 50, "#38c6ef", { rx: 8, st: "#e8f6fb", sw: 3 });   // プール
    for (i = 0; i < 6; i++) { s += sR(W * 0.18, 330 + i * 13, 6, 9, "#f4f1ea", { rx: 1 }) + sR(W * 0.76, 330 + i * 13, 6, 9, "#f4f1ea", { rx: 1 }); }
    s += sR(W * 0.2, 590, W * 0.6, 120, "#b88a5a", { rx: 6 });
    var fc = FUNNEL[Math.floor(R() * FUNNEL.length)];
    s += sR(W * 0.3 + 5, 772, W * 0.4, 70, "#000", { op: 0.3, rx: 18 }) + sR(W * 0.3, 765, W * 0.4, 70, fc[0], { rx: 18, st: "#111", sw: 1 }) + sR(W * 0.3, 785, W * 0.4, 12, fc[1]);
    s += sR(W * 0.16, 880, W * 0.68, 70, "#b88a5a", { rx: 8 });
    return { W: W, svg: s };
  },
  fishing: function (R, hc) {
    var W = 270, s = hullLayer(W, "full", hc, "#8f9ba5", 9), i;
    s += '<g clip-path="url(#hc)">' + sR(0, 0, W, 160, "#a7b1b9") + "</g>";
    s += sR(W * 0.17 + 10, 250, W * 0.66, 190, "#000", { op: 0.32, rx: 10 });
    s += sR(W * 0.17, 230, W * 0.66, 190, "#f7f8f9", { rx: 10, st: "#7f878f", sw: 2 });   // 操舵室
    s += sR(W * 0.2, 234, W * 0.6, 22, "#1d2f46", { rx: 6 }) + sR(W * 0.28, 290, W * 0.44, 100, "#e1e6ea", { rx: 6 });
    s += sC(W / 2, 330, 9, "#454c54") + sL(W * 0.32, 330, W * 0.68, 330, "#454c54", 4);   // レーダー
    s += sC(W / 2, 470, 10, "#e9ecef", { st: "#555", sw: 2 }) + sL(W / 2, 470, W * 0.86, 640, "#f0c419", 8) + sL(W / 2, 470, W * 0.14, 640, "#f0c419", 8);   // マストと腕
    s += sR(W * 0.34, 520, W * 0.32, 80, "#5c6871", { rx: 6, st: "#2c3338", sw: 2 });       // 魚倉のふた
    s += sR(W * 0.22 + 8, 680, W * 0.56, 110, "#000", { op: 0.3, rx: 20 });
    s += sR(W * 0.22, 670, W * 0.56, 110, "#2f6b4a", { rx: 20, st: "#173626", sw: 3 });     // 網を巻くドラム
    for (i = 1; i < 6; i++) s += sL(W * 0.22 + i * W * 0.0933, 674, W * 0.22 + i * W * 0.0933, 776, "#1f4a33", 3);
    s += sL(W * 0.12, 930, W * 0.88, 930, "#ff8c1a", 12) + sC(W * 0.12, 930, 9, "#cc6a10") + sC(W * 0.88, 930, 9, "#cc6a10");   // 後ろの門型の柱
    for (i = 0; i < 4; i++) s += sC(W * (0.2 + i * 0.2), 860, 9, "#ff6f00", { st: "#7a3300", sw: 2 });   // 浮き
    return { W: W, svg: s };
  },
  tug: function (R, hc) {
    var W = 380, d = hullD(W, "round"), s = hullLayer(W, "round", hc, "#5a6068", 30);
    s += sP(d, "none", { st: "#141414", sw: 30, op: 0.95 });                                   // ゴムの防舷材
    s += sP(d, "none", { st: "#2a2a2a", sw: 6 });
    s += sR(W * 0.22 + 14, 300, W * 0.56, 250, "#000", { op: 0.32, rx: 18 });
    s += sR(W * 0.22, 280, W * 0.56, 250, "#f5f7f9", { rx: 18, st: "#7f878f", sw: 3 });     // 操舵室
    s += sR(W * 0.22 + 8, 288, W * 0.56 - 16, 234, "none", { rx: 14, st: "#1d2f46", sw: 12 });  // まわりの窓
    s += sR(W * 0.34, 340, W * 0.32, 130, "#dbe1e6", { rx: 8 }) + sC(W / 2, 405, 14, "#3a4048") + sL(W * 0.38, 405, W * 0.62, 405, "#3a4048", 6);
    s += sR(W * 0.3, 610, W * 0.4, 90, "#2f343a", { rx: 10, st: "#111", sw: 3 }) + sR(W * 0.32, 625, W * 0.36, 60, "#8a6f4a", { rx: 6 });   // 引き綱の巻き上げ機
    s += sC(W / 2, 790, 22, "#e3b21b", { st: "#5a4300", sw: 4 });                             // 引きフック
    s += sC(W * 0.3, 140, 13, "#e3b21b") + sC(W * 0.7, 140, 13, "#e3b21b");
    return { W: W, svg: s };
  },
  fast: function (R, hc) {
    var W = 300, s = "", c = W / 2;
    var hd = hullD(W * 0.3, "fine");
    s += '<defs><linearGradient id="lx" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient><linearGradient id="dk" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient><clipPath id="hc"><rect x="0" y="0" width="' + W + '" height="1000"/></clipPath></defs>';
    [0, W * 0.7].forEach(function (ox) { s += sP(hd, hc, { st: "#222", sw: 3, tf: "translate(" + ox + ",0)" }) + sP(hd, "url(#lx)", { tf: "translate(" + ox + ",0)" }); });   // 2 つの船体
    s += sR(W * 0.05 + 10, 150, W * 0.9, 840, "#000", { op: 0.3, rx: 40 });
    s += sP("M" + f1(W * 0.04) + ",260 C" + f1(W * 0.1) + ",140 " + f1(W * 0.9) + ",140 " + f1(W * 0.96) + ",260 L" + f1(W * 0.96) + ",960 C" + f1(W * 0.96) + ",985 " + f1(W * 0.9) + ",990 " + f1(W * 0.85) + ",990 L" + f1(W * 0.15) + ",990 C" + f1(W * 0.1) + ",990 " + f1(W * 0.04) + ",985 " + f1(W * 0.04) + ",960 Z", "#f6f8fa", { st: "#8b939a", sw: 3 });
    s += sP("M" + f1(W * 0.08) + ",250 C" + f1(W * 0.14) + ",160 " + f1(W * 0.86) + ",160 " + f1(W * 0.92) + ",250", "none", { st: "#1d2f46", sw: 22 });   // 前の大きな窓
    s += sR(W * 0.2, 330, W * 0.6, 540, "#dce2e7", { rx: 30, st: "#b8c0c7", sw: 2 });
    s += sC(c, 400, 14, "#4a525b") + sL(c - 50, 400, c + 50, 400, "#4a525b", 6);
    for (var i = 0; i < 5; i++) s += sR(W * 0.3, 480 + i * 70, W * 0.4, 30, "#c5cdd4", { rx: 6 });
    s += sR(W * 0.08, 930, W * 0.24, 50, "#6b737a", { rx: 8 }) + sR(W * 0.68, 930, W * 0.24, 50, "#6b737a", { rx: 8 });   // 後ろの噴射口
    return { W: W, svg: s };
  },
  sail: function (R, hc, moving) {
    var W = 300, s = hullLayer(W, "yacht", hc, "#c19463", 14), i, c = W / 2;
    for (i = 0; i < 26; i++) s += '<g clip-path="url(#hc)">' + sL(0, 60 + i * 36, W, 60 + i * 36, "rgba(60,35,15,.25)", 3) + "</g>";   // 甲板の板目
    s += sP("M" + f1(W * 0.3) + ",230 C" + f1(W * 0.35) + ",170 " + f1(W * 0.65) + ",170 " + f1(W * 0.7) + ",230 L" + f1(W * 0.72) + ",640 L" + f1(W * 0.28) + ",640 Z", "#f6f7f8", { st: "#9aa3ab", sw: 3 });   // 船室の屋根
    s += sR(W * 0.42, 280, W * 0.16, 60, "#3a4a5a", { rx: 6 }) + sR(W * 0.43, 470, W * 0.14, 50, "#3a4a5a", { rx: 6 });
    s += sR(W * 0.26, 700, W * 0.48, 220, "#9c7449", { rx: 30, st: "#6b4c2c", sw: 3 });     // 操縦席
    s += sC(c, 860, 28, "none", { st: "#2b2b2b", sw: 6 });
    s += sL(c, 380, c, 780, "#c8ccd0", 9) + sC(c, 380, 12, "#9aa0a6", { st: "#333", sw: 2 });   // 帆柱と帆桁
    if (moving) {
      s += sP("M" + c + ",380 Q" + f1(W * 0.98) + ",560 " + f1(W * 0.82) + ",780 L" + c + ",780 Z", "#ffffff", { op: 0.9, st: "#c9ced3", sw: 2 });   // 主帆
      s += sP("M" + c + ",30 Q" + f1(W * 0.95) + ",200 " + f1(W * 0.72) + ",370 L" + c + ",380 Z", "#ffffff", { op: 0.85, st: "#c9ced3", sw: 2 });   // 前の帆
    } else s += sR(c - 12, 400, 24, 380, "#e9e4d8", { rx: 12, st: "#9aa0a6", sw: 2 });   // たたんだ帆
    return { W: W, svg: s };
  },
  other: function (R, hc) {
    var W = 230, s = hullLayer(W, "full", hc, "#77818b", 7), i;
    s += '<g clip-path="url(#hc)">' + sR(0, 0, W, 170, "#8a939c") + "</g>" + sC(W * 0.4, 90, 9, "#30353b") + sC(W * 0.6, 90, 9, "#30353b");
    s += sR(W * 0.15 + 10, 210, W * 0.7, 300, "#000", { op: 0.3, rx: 10 });
    s += sR(W * 0.15, 190, W * 0.7, 300, "#eef1f4", { rx: 10, st: "#7f878f", sw: 2 });
    s += sR(W * 0.18, 194, W * 0.64, 20, "#1d2f46", { rx: 6 }) + sR(W * 0.26, 250, W * 0.48, 180, "#d9dfe4", { rx: 8 });
    s += sC(W / 2, 330, 9, "#454c54") + sL(W * 0.33, 330, W * 0.67, 330, "#454c54", 4);
    s += sR(W * 0.12, 560, W * 0.76, 380, "#4b5258", { rx: 6 });                               // 作業甲板
    for (i = 0; i < 7; i++) s += sL(W * 0.14, 580 + i * 52, W * 0.86, 580 + i * 52, "rgba(255,255,255,.08)", 3);
    s += sC(W * 0.72 + 5, 600, 18, "#000", { op: 0.3 }) + sC(W * 0.72, 595, 18, "#e8b923", { st: "#5a4300", sw: 3 }) + sL(W * 0.72, 595, W * 0.3, 870, "#e8b923", 10);   // クレーン
    s += sR(W * 0.25, 650, W * 0.3, 90, "#9c6b3a", { rx: 4, st: "#3e2a14", sw: 2 }) + sR(W * 0.3, 780, W * 0.25, 70, "#3d6fa8", { rx: 4, st: "#1c3554", sw: 2 });   // 積み荷
    return { W: W, svg: s };
  }
};
var HULLC = { container: ["#1f3f66", "#2b2b2b", "#6b1e1e", "#23474a", "#1d5a8c"], bulk: ["#2b2b2b", "#6b1e1e", "#1f3f66", "#4a2e22"], carcarrier: ["#1f3f66", "#2b2b2b", "#8a1f22"], tanker: ["#2b2b2b", "#1f3f66", "#6b1e1e", "#20343f"],
  ferry: ["#f6f7f8"], cruise: ["#f7f8f9"], fishing: ["#1f6f8b", "#f2f2f2", "#c0392b", "#2c4a7a"], tug: ["#b8202b", "#1b1b1b", "#e66a1f", "#1f3f66"], fast: ["#f4f6f8", "#d9e2ea"], sail: ["#ffffff", "#1d3557", "#f2f2f2"], other: ["#5c677d", "#f2a900", "#3b4f63", "#d0d4d8"] };
// 船のクラスから絵の種類を決める（同じ船はいつも同じ絵）
function spriteKind(cls, seed) {
  if (cls === "cargo") { var m = seed % 10; return m < 6 ? "container" : m < 9 ? "bulk" : "carcarrier"; }
  if (cls === "passenger") return seed % 4 === 0 ? "cruise" : "ferry";
  if (cls === "tanker") return "tanker";
  return cls;
}
var SPR_CACHE = {}, SPR_LV = [48, 96, 192, 384, 768];
function shipSprite(kind, variant, moving, Lpx) {
  var key = kind + "_" + variant + (moving ? "m" : ""), e = SPR_CACHE[key];
  if (!e) {
    var R = rng(hsh(key)), hl = HULLC[kind] || HULLC.other, hc = hl[variant % hl.length];
    var out = SPR[kind](R, hc, moving);
    e = SPR_CACHE[key] = { W: out.W, img: null, lv: {} };
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + out.W + ' 1000" width="' + out.W + '" height="1000">' + out.svg + "</svg>";
    var im = new Image(); im.onload = function () { e.img = im; }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  if (!e.img) return null;
  var lv = SPR_LV[SPR_LV.length - 1];
  for (var i = 0; i < SPR_LV.length; i++) if (SPR_LV[i] >= Lpx) { lv = SPR_LV[i]; break; }
  var cv = e.lv[lv];
  if (!cv) {
    cv = document.createElement("canvas"); cv.height = lv; cv.width = Math.max(2, Math.round(lv * e.W / 1000));
    var cg = cv.getContext("2d"); cg.imageSmoothingQuality = "high"; cg.drawImage(e.img, 0, 0, cv.width, cv.height);
    e.lv[lv] = cv;
  }
  return { cv: cv, ratio: e.W / 1000 };
}
var KIND_RATIO = { container: 0.14, bulk: 0.16, carcarrier: 0.165, tanker: 0.185, ferry: 0.155, cruise: 0.125, fishing: 0.27, tug: 0.38, fast: 0.3, sail: 0.3, other: 0.23 };
// s: {type 種類番号, cog 進む向き, hdg 船首の向き, sog 速さノット, id 船の番号}
// size は従来どおり：船の長さ(px) = 2 × size × SHIP[cls].k
function ship(g, x, y, s, size, tsec) {
  var cls = shipClass(s), d = SHIP[cls], L = 2 * size * d.k, deg = s.hdg != null && s.hdg < 360 ? s.hdg : (s.cog || 0), sog = s.sog || 0;
  var seed = hsh(s.id != null ? s.id : (s.type + "_" + Math.round(x) + Math.round(y))), rot = deg * Math.PI / 180;
  var kind = spriteKind(cls, seed), hl = HULLC[kind] || HULLC.other, variant = seed % 7, moving = sog >= 0.8;
  var W = L * (KIND_RATIO[kind] || 0.2), dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
  g.save(); g.translate(x, y);
  // 水面の影（いつも右下へ落とす）
  var so = Math.max(0.6, L * 0.03);
  g.save(); g.translate(so, so); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, Math.max(1, W * 0.5), Math.max(1.5, L * 0.5), 0, 0, Math.PI * 2); g.fillStyle = "rgba(0,0,0,.30)"; g.fill(); g.restore();
  g.rotate(rot);
  var sp = L >= 9 ? shipSprite(kind, variant, kind === "sail" && moving, L * dpr * 1.3) : null;
  if (sp) {
    g.imageSmoothingEnabled = true;
    g.drawImage(sp.cv, -W / 2, -L / 2, W, L);
  } else {                                                    // 小さいとき：船の形だけ（とがった方が前）
    var hw = Math.max(1, W / 2), hl2 = Math.max(2.5, L / 2);
    g.beginPath(); g.moveTo(0, -hl2); g.quadraticCurveTo(hw, -hl2 * 0.55, hw, -hl2 * 0.1); g.lineTo(hw, hl2); g.lineTo(-hw, hl2); g.lineTo(-hw, -hl2 * 0.1); g.quadraticCurveTo(-hw, -hl2 * 0.55, 0, -hl2); g.closePath();
    g.fillStyle = hl[variant % hl.length] === "#2b2b2b" || hl[variant % hl.length] === "#1b1b1b" ? "#4a5058" : hl[variant % hl.length]; g.fill();
    g.lineWidth = 0.6; g.strokeStyle = "rgba(255,255,255,.55)"; g.stroke();
    if (L >= 5) { g.fillStyle = "#f4f6f8"; g.fillRect(-hw * 0.7, hl2 * 0.35, hw * 1.4, hl2 * 0.35); }   // 白い居住区（後ろ寄り）
  }
  // 航海灯：船体の上の小さな点だけ（光のにじみ・後ろの光は描かない）
  if (L >= 24) {
    var r = Math.max(0.8, Math.min(2.2, L * 0.012)), wy = (kind === "ferry" || kind === "cruise" || kind === "fast" || kind === "carcarrier") ? -L * 0.37 : (kind === "fishing" || kind === "tug" || kind === "other" || kind === "sail") ? -L * 0.2 : L * 0.2;
    function lt(px, py, col) { g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); }
    if (sog >= 0.5) { lt(-W / 2 + r, wy, "#ff3b30"); lt(W / 2 - r, wy, "#34e36b"); }
    else if (((tsec || 0) + (seed % 100) / 100) % 2 < 1.6) { lt(0, -L * 0.44, "#ffffff"); lt(0, L * 0.45, "#ffffff"); }
  }
  g.restore();
}
// 灯り 1 つ（rgb は "255,59,48" の形、a は明るさ 0〜1）。夜は光のにじみを大きくする
function lampG(g, x, y, r, rgb, a) {
  if (a <= 0.02) return;
  var n = window.SKY_NIGHT || 0, R = r * (2.6 + 3.2 * n), gl = g.createRadialGradient(x, y, 0, x, y, R);
  gl.addColorStop(0, "rgba(" + rgb + "," + (0.75 * a) + ")"); gl.addColorStop(0.35, "rgba(" + rgb + "," + (0.28 * a) + ")"); gl.addColorStop(1, "rgba(" + rgb + ",0)");
  g.beginPath(); g.arc(x, y, R, 0, TAU); g.fillStyle = gl; g.fill();
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = "rgba(" + (a > 0.6 ? "255,255,255" : rgb) + "," + Math.min(1, a + 0.1) + ")"; g.fill();
  g.beginPath(); g.arc(x, y, r * 0.75, 0, TAU); g.fillStyle = "rgba(" + rgb + "," + a + ")"; g.fill();
}
var BRIDGE = { container: 0.27, tanker: 0.33, bulk: 0.33, carcarrier: -0.4, ferry: -0.33, cruise: -0.38, fast: -0.3, fishing: -0.12, tug: -0.15, sail: -0.05, other: -0.15 };
// ---------- 2026-11-22 Canva の絵（真上から見た写真風）を使う ----------
var SPRITES = {}, SPR_BASE = (function () { try { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, "") + "sprites/" : "sprites/"; } catch (e) { return "sprites/"; } })();
function spImg(n) { if (!n) return null; var e = SPRITES[n]; if (!e) { e = SPRITES[n] = new Image(); e.src = SPR_BASE + n + ".png?v=20261122"; } return e.complete && e.naturalWidth ? e : null; }
function pickSp(v, seed) { return Array.isArray(v) ? v[(seed >>> 0) % v.length] : v; }   // 2026-11-22 絵に入れ替え（同じ種類に何枚かある時は、機体・船ごとに決まった 1 枚）
var PLANE_SP = { heavy4: ["planes2_02"], wide2: ["planes2_01", "planes_01"], narrow: ["planes2_00", "planes_02"], bizjet: ["planes2_03"], prop2: ["planes2_04"], light: ["planes2_05"], fighter: ["planes2_06"], heli: ["planes2_07"] };
var SHIP_SP = { container: ["shipsA_00", "shipsA_01"], tanker: ["shipsA_02", "shipsA_02", "shipsA_03"], bulk: ["shipsA_05"], carcarrier: ["shipsA_04"], ferry: ["shipsA_06"], cruise: ["shipsA_07"], fishing: ["shipsB_00", "shipsB_01"], tug: ["shipsB_02"], sail: ["shipsB_06"], fast: ["shipsB_04"], other: ["shipsB_05", "shipsB_07"] };
var SHIP_SQ = { container: 0.7, tanker: 0.75, bulk: 0.72, carcarrier: 0.75, ferry: 0.8, cruise: 0.75 };   // 大きな船は少し細長く（実物の幅に近づける）
[PLANE_SP, SHIP_SP].forEach(function (m) { Object.keys(m).forEach(function (k) { [].concat(m[k]).forEach(function (n) { spImg(n); }); }); });
var plane0 = plane, ship0 = ship;
plane = function (g, x, y, p, size, col, tsec, style) {
  if (style === "alt") return plane0(g, x, y, p, size, col, tsec, style);
  var cls = planeClass(p), img = spImg(pickSp(PLANE_SP[cls], hsh(p.h || p.f || "")));
  if (!img) return plane0(g, x, y, p, size, col, tsec, style);
  var d = CLS[cls], L = Math.max(28, Math.min(600, size * 5.76)) * 0.8 * d.k * (cls === "heli" ? 1.1 : 1), Wd = L * img.naturalWidth / img.naturalHeight;   // UNISIZE-20261130 会社の絵（真上）と同じ大きさにそろえる（前は約半分だった）
  var high = !p.g && p.al != null ? Math.max(0, Math.min(1, p.al / 40000)) : 0;
  g.save(); g.translate(x, y); g.rotate((p.tr || 0) * Math.PI / 180);
  
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(img, -Wd / 2, -L / 2, Wd, L);
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  var tp = planeTips(img), ph = p.h ? (parseInt(String(p.h).slice(-2), 16) || 0) / 255 : 0, ts = (tsec || 0) + ph * 1.3;
  if (tp && L >= 10) {   // 翼の先（左・右）と尾の端を白く点滅（1.2 秒ごとに 2 回光る）
    var cyc = ts % 1.2, on = cyc < 0.16 || (cyc > 0.3 && cyc < 0.42), r = Math.max(1.2, Math.min(3.2, L * 0.03));
    var pts = cls === "heli" ? [tp.tail] : [tp.left, tp.right, tp.tail];
    for (var i = 0; i < pts.length; i++) {
      var px = (pts[i][0] - 0.5) * Wd, py = (pts[i][1] - 0.5) * L;
      if (on) {
        var gl = g.createRadialGradient(px, py, 0, px, py, r * 4); gl.addColorStop(0, "rgba(255,255,255,.95)"); gl.addColorStop(1, "rgba(255,255,255,0)");
        g.beginPath(); g.arc(px, py, r * 4, 0, TAU); g.fillStyle = gl; g.fill();
        g.beginPath(); g.arc(px, py, r, 0, TAU); g.fillStyle = "#ffffff"; g.fill();
      } else if (i < 2 && cls !== "heli") {   // 消えている間は、左は赤・右は緑の小さな航行灯
        g.beginPath(); g.arc(px, py, r * 0.7, 0, TAU); g.fillStyle = i === 0 ? "#ff3b30" : "#34e36b"; g.fill();
      }
    }
  }
  if (cls === "heli" && L >= 10) {   // ヘリ：上の赤い衝突防止灯が点滅、左右の赤・緑
    var hr = Math.max(1.2, Math.min(3, L * 0.03)), bo = ((tsec || 0) + ph) % 1.0 < 0.3;
    lampG(g, 0, -L * 0.06, hr * 1.2, "255,40,40", bo ? 1 : 0.12);
    lampG(g, -Math.max(2, Wd * 0.09), -L * 0.16, hr * 0.8, "255,59,48", 0.9); lampG(g, Math.max(2, Wd * 0.09), -L * 0.16, hr * 0.8, "52,227,107", 0.9);
  }
  g.restore();
};
// 絵の透明でない所から、左右の翼の先と尾の端の位置（0〜1）を一度だけ求めておく
var TIPS = {};
function planeTips(img) {
  var k = img.src; if (TIPS[k] !== undefined) return TIPS[k];
  try {
    var H = 160, Wc = Math.max(8, Math.round(H * img.naturalWidth / img.naturalHeight)), c = document.createElement("canvas"); c.width = Wc; c.height = H;
    var cg = c.getContext("2d"); cg.drawImage(img, 0, 0, Wc, H); var a = cg.getImageData(0, 0, Wc, H).data, L0 = null, R0 = null, T0 = null, x, y;
    for (x = 0; x < Wc && !L0; x++) for (y = 0; y < H; y++) if (a[(y * Wc + x) * 4 + 3] > 120) { L0 = [(x + 1.5) / Wc, y / H]; break; }
    for (x = Wc - 1; x >= 0 && !R0; x--) for (y = 0; y < H; y++) if (a[(y * Wc + x) * 4 + 3] > 120) { R0 = [(x - 1.5) / Wc, y / H]; break; }
    var cx0 = Math.round(Wc / 2);
    for (y = H - 1; y >= 0 && !T0; y--) for (x = cx0 - 3; x <= cx0 + 3; x++) if (a[(y * Wc + x) * 4 + 3] > 120) { T0 = [0.5, (y - 1.5) / H]; break; }
    TIPS[k] = L0 && R0 && T0 ? { left: L0, right: R0, tail: T0 } : null;
  } catch (e) { TIPS[k] = null; }
  return TIPS[k];
}
ship = function (g, x, y, s, size, tsec) {
  var cls = shipClass(s), d = SHIP[cls], L = 2 * size * d.k;
  var seed = hsh(s.id != null ? s.id : (s.type + "_" + Math.round(x) + Math.round(y))), kind = spriteKind(cls, seed), spn = pickSp(SHIP_SP[kind], seed >>> 4), img = L >= 9 ? spImg(spn) : null;
  if (!img) return ship0(g, x, y, s, size, tsec);
  var deg = s.hdg != null && s.hdg < 360 ? s.hdg : (s.cog || 0), Wd = L * img.naturalWidth / img.naturalHeight * (/^ships[AB]_/.test(spn || "") ? 1 : (SHIP_SQ[kind] || 1));
  g.save(); g.translate(x, y); g.rotate(deg * Math.PI / 180);
  g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = Math.max(1, L * 0.02); g.shadowOffsetX = Math.max(0.8, L * 0.025); g.shadowOffsetY = Math.max(0.8, L * 0.025);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(img, -Wd / 2, -L / 2, Wd, L);
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  if (L >= 12) {   // 航海灯
    var tt = (tsec || 0) + (seed % 97) / 31, r = Math.max(1.1, Math.min(3.2, L * 0.022)), hw = Wd / 2, hl = L / 2, by = (BRIDGE[kind] || 0) * L;
    var anch = s.sog == null || s.sog < 0.5 || s.nav === 1 || s.nav === 5;
    if (anch) {   // 錨泊・係留・停止：前後の白い錨灯がゆっくり明るくなったり暗くなったりする
      var pu = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tt * 2.2));
      lampG(g, 0, -hl * 0.9, r, "255,255,255", pu); lampG(g, 0, hl * 0.9, r, "255,255,255", pu * 0.9);
    } else {
      lampG(g, -hw * 0.9, by, r, "255,59,48", 1); lampG(g, hw * 0.9, by, r, "52,227,107", 1);   // 左の赤・右の緑
      lampG(g, 0, -hl * 0.6, r, "255,255,255", 0.95);                                         // マストの白
      if (L >= 40 && by > 0) lampG(g, 0, by - L * 0.04, r, "255,255,255", 0.9);               // 後ろのマスト（大きな船）
      lampG(g, 0, hl * 0.95, r * 0.85, "255,255,255", 0.8);                                   // 船尾の白
      if (kind === "tug") lampG(g, 0, hl * 0.78, r, "255,196,40", (tt % 1.0) < 0.5 ? 1 : 0.2);  // タグボートの黄色（引いている印）
    }
  }
  g.restore();
};
var PLANE_NAMES = { heavy4: "大型（4発）", wide2: "大型（双発）", narrow: "中型ジェット", bizjet: "小型ジェット", prop2: "プロペラ機", light: "軽飛行機", heli: "ヘリコプター", fighter: "戦闘機" };
window.SkyShapes = { lamp: lampG, spImg: spImg, plane: plane, ship: ship, planeClass: planeClass, shipClass: shipClass, SHIP: SHIP, PLANE_NAMES: PLANE_NAMES,
  samplePlanes: [["heavy4", "B744"], ["wide2", "B789"], ["narrow", "A320"], ["bizjet", "GLF6"], ["prop2", "DH8D"], ["light", "C172"], ["heli", "BK17"], ["fighter", "F15"]],
  sampleShips: [["cargo", 70], ["tanker", 80], ["passenger", 60], ["fishing", 30], ["tug", 52], ["fast", 40], ["sail", 36], ["other", 90]] };
})();
