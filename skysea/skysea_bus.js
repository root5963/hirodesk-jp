// ・バスの今いる場所（30秒ごと）を、横から見た本物らしい路線バスの絵で出す。前の位置から今の位置へ、なめらかに動かす
// ・進む向きが東寄りなら右向き、西寄りなら左向き。足もとの小さな矢印で、正確な向きも出す
// ・会社ごとに帯の色を変える（見分け用。会社のロゴや実際の塗り分けの写しではなく、ここで作った絵）
// ・データ：AK の bus_rec.py が G:\OpenData\transit\mie_bus\latest.json に書く → 配り口 /p/transit/mie_bus/latest.json
// ・出典：三重交通株式会社 バスロケーション GTFS-リアルタイム（CC BY 4.0）
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C) return;
  var AREA = { ise: "伊勢", matsusaka: "松阪", yokkaichi: "四日市", kuwana: "桑名", iga: "伊賀", shima: "志摩" };
  // 会社ごとの帯の色（あとで他社のバスを足すときはここに書く）
  var OPS = { mie: { name: "三重交通", band: "#c62828", band2: "#1565c0" } };
  var show = true;
  try { show = localStorage.getItem("skyseaBus") !== "0"; } catch (e) { }
  var cur = {}, doc = null, sel = null, hits = [], spr = {};

  // ---------- 横から見た路線バスの絵（前が右）。4倍の細かさで1回だけ作って使い回す ----------
  var BW = 124, BH = 50;
  // 表示幅は 64px（拡大 13 のとき）を基準に、拡大・縮小に合わせて大きさを変える。縦横の比はそのまま。facesRight＝画像のバスが右を向いているか
  var IMG = { el: new Image(), ok: false, facesRight: true, baseW: 64, baseZ: 13 };
  IMG.el.onload = function () { IMG.ok = IMG.el.naturalWidth > 0; C.redraw(); };
  IMG.el.src = "sprites/bus_mie.png?v=1";
  function sprite(opKey, selected) {
    var key = opKey + (selected ? "*" : "");
    if (spr[key]) return spr[key];
    var op = OPS[opKey] || OPS.mie, R = 4;
    var cv = document.createElement("canvas"); cv.width = BW * R; cv.height = BH * R;
    var x = cv.getContext("2d"); x.scale(R, R);
    function rr(a, b, w, h, r1, r2, r3, r4) {
      x.beginPath(); x.moveTo(a + r1, b); x.lineTo(a + w - r2, b); x.quadraticCurveTo(a + w, b, a + w, b + r2);
      x.lineTo(a + w, b + h - r3); x.quadraticCurveTo(a + w, b + h, a + w - r3, b + h); x.lineTo(a + r4, b + h);
      x.quadraticCurveTo(a, b + h, a, b + h - r4); x.lineTo(a, b + r1); x.quadraticCurveTo(a, b, a + r1, b); x.closePath();
    }
    var L = 4, T = 6, W = 114, Hh = 32;   // 車体の左・上・長さ・高さ
    // 地面の影
    var gs = x.createRadialGradient(62, 44, 4, 62, 44, 60); gs.addColorStop(0, "rgba(0,0,0,.55)"); gs.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gs; x.beginPath(); x.ellipse(62, 44.5, 60, 4.5, 0, 0, 6.2832); x.fill();
    if (selected) { x.strokeStyle = "#ffffff"; x.lineWidth = 2.2; rr(L - 2.5, T - 4.5, W + 5, Hh + 7, 6, 10, 4, 4); x.stroke(); }
    // 屋根の冷房の箱
    var ga = x.createLinearGradient(0, T - 3, 0, T + 1); ga.addColorStop(0, "#f2f4f6"); ga.addColorStop(1, "#b9c1c9");
    x.fillStyle = ga; rr(36, T - 2.6, 42, 3.4, 1.5, 1.5, 0, 0); x.fill(); x.strokeStyle = "#7d8891"; x.lineWidth = 0.4; x.stroke();
    // 車体（白・下へ少し暗く）
    var gb = x.createLinearGradient(0, T, 0, T + Hh);
    gb.addColorStop(0, "#ffffff"); gb.addColorStop(0.55, "#eef1f4"); gb.addColorStop(1, "#c3cad1");
    x.fillStyle = gb; rr(L, T, W, Hh, 4, 9, 3, 3); x.fill();
    x.strokeStyle = "#2a3138"; x.lineWidth = 0.7; rr(L, T, W, Hh, 4, 9, 3, 3); x.stroke();
    // 窓（ひと続きの濃いガラス＋柱）
    var wy = T + 3.2, wh = 12.5;
    var gw = x.createLinearGradient(0, wy, 0, wy + wh); gw.addColorStop(0, "#3d5468"); gw.addColorStop(0.45, "#1a2836"); gw.addColorStop(1, "#0f1820");
    x.fillStyle = gw; x.fillRect(L + 4, wy, 88, wh);
    x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.moveTo(L + 10, wy); x.lineTo(L + 22, wy); x.lineTo(L + 14, wy + wh); x.lineTo(L + 2 + 4, wy + wh); x.closePath(); x.fill();   // ガラスの映り込み
    x.fillStyle = "#e9edf0";
    [17, 30, 43, 56, 69, 82].forEach(function (px) { x.fillRect(L + px, wy, 1.4, wh); });
    // 前の大きなガラス（運転席）
    var gf = x.createLinearGradient(L + 96, 0, L + W, 0); gf.addColorStop(0, "#22323f"); gf.addColorStop(1, "#4f6a80");
    x.fillStyle = gf; x.beginPath(); x.moveTo(L + 96, wy - 1); x.lineTo(L + W - 5, wy - 1); x.quadraticCurveTo(L + W - 0.6, wy, L + W - 0.6, wy + 6);
    x.lineTo(L + W - 0.6, wy + wh + 6); x.lineTo(L + 96, wy + wh + 6); x.closePath(); x.fill();
    x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 0.6; x.beginPath(); x.moveTo(L + 100, wy + 1); x.lineTo(L + 108, wy + 10); x.stroke();
    // 行き先の表示（上の黒い帯に橙の光の点）
    x.fillStyle = "#0b0d10"; x.fillRect(L + 97, T + 0.6, 15, 2.6);
    x.fillStyle = "#ffb020"; for (var k = 0; k < 6; k++) x.fillRect(L + 98.2 + k * 2.2, T + 1.4, 1.3, 1);
    // 扉（前と中ほど）
    function door(dx, w) {
      x.fillStyle = "#1c2a36"; x.fillRect(L + dx, wy, w, Hh - 7);
      x.strokeStyle = "#9aa5af"; x.lineWidth = 0.6; x.strokeRect(L + dx, wy, w, Hh - 7);
      x.beginPath(); x.moveTo(L + dx + w / 2, wy); x.lineTo(L + dx + w / 2, wy + Hh - 7); x.stroke();
      x.fillStyle = "rgba(255,255,255,.15)"; x.fillRect(L + dx + 1, wy + 1, w / 2 - 2, 4);
    }
    door(88, 8); door(46, 9);
    // 会社の帯（太い帯と細い帯）
    x.fillStyle = op.band; x.fillRect(L + 0.5, T + 17.5, 45.5, 3); x.fillRect(L + 55, T + 17.5, 33, 3); x.fillRect(L + 96, T + 19, W - 96.5, 3);
    x.fillStyle = op.band2; x.fillRect(L + 0.5, T + 21.2, 45.5, 1.2); x.fillRect(L + 55, T + 21.2, 33, 1.2); x.fillRect(L + 96, T + 22.6, W - 96.5, 1.2);
    // 下のすそ（濃い灰）
    x.fillStyle = "#59636d"; x.fillRect(L + 1, T + Hh - 4, W - 2, 3);
    // タイヤ（タイヤの囲いの黒＋ゴム＋ホイール）
    function wheel(cx) {
      var cy = T + Hh - 1;
      x.fillStyle = "#14181c"; x.beginPath(); x.arc(cx, cy, 7.2, Math.PI, 0); x.fill();
      x.fillStyle = "#1f2428"; x.beginPath(); x.arc(cx, cy, 6, 0, 6.2832); x.fill();
      var gh = x.createRadialGradient(cx - 1, cy - 1, 0.5, cx, cy, 3.6); gh.addColorStop(0, "#f2f4f6"); gh.addColorStop(1, "#8c969f");
      x.fillStyle = gh; x.beginPath(); x.arc(cx, cy, 3.4, 0, 6.2832); x.fill();
      x.fillStyle = "#4b545c"; x.beginPath(); x.arc(cx, cy, 1, 0, 6.2832); x.fill();
    }
    wheel(L + 22); wheel(L + 96);
    // 前のライトと後ろのランプ
    x.fillStyle = "#fff4b8"; x.fillRect(L + W - 2.2, T + Hh - 7.5, 2, 2.4);
    x.fillStyle = "#ff3b30"; x.fillRect(L + 0.2, T + Hh - 9, 1.8, 3.2);
    // 横の鏡
    x.strokeStyle = "#2a3138"; x.lineWidth = 0.8; x.beginPath(); x.moveTo(L + W - 1, wy + 1); x.lineTo(L + W + 3, wy - 0.5); x.lineTo(L + W + 3, wy + 5); x.stroke();
    spr[key] = { cv: cv, R: R };
    return spr[key];
  }

  function snapS() { var m = 0; if (doc) { if (doc._s) return doc._s; (doc.buses || []).forEach(function (b) { if (b.ts > m) m = b.ts; }); doc._s = m; } return m || Date.now() / 1000; }
  function load() {
    if (!show) return;
    fetch("ext/transit/mie_bus/latest.json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var t = Date.now(), nx = {};
      var miss = 0;   // PACK3-20261125 位置（緯度経度）が届いていないバスは描かずに数える
      (j.buses || []).forEach(function (b) {
        if (!isFinite(parseFloat(b.lat)) || !isFinite(parseFloat(b.lon))) { miss++; return; }
        var o = cur[b.vid];
        if (b.hd == null) b.hd = o ? o.b.hd : (b.bearing || 90);   // 向きが分からない時は前の向きのまま
        var n1 = { b: b, from: o ? posAt(o, t) : [b.lat, b.lon], t0: t };
        onRoad(n1, o, t);
        nx[b.vid] = n1;
      });
      j._missing = miss; cur = nx; doc = j; paintNote(); C.redraw();
      if (sel) { sel = cur[sel.b.vid] || null; C.refreshInfo(); }
    }).catch(function () { });
  }
  // ---------- BUSROAD-20261129 道順に沿って走らせる ----------
  var SH = {}, SHREQ = {};
  function kmB(a, b) { var r = Math.PI / 180, d1 = (b[0] - a[0]) * r, d2 = (b[1] - a[1]) * r, x = Math.sin(d1 / 2) * Math.sin(d1 / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(d2 / 2) * Math.sin(d2 / 2); return 12742 * Math.asin(Math.sqrt(x)); }
  function shapeFor(b) {   // 便の番号 2_1_3020411_2_113_… → 道順 2_3020411_2
    var q = String(b.trip || "").split("_"); if (q.length < 4) return null;
    var n = q[0], f = SH[n];
    if (f === undefined) {
      if (!SHREQ[n]) { SHREQ[n] = 1; fetch("bus_shapes/" + encodeURIComponent(n) + ".json?v=20261222r").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { SH[n] = j ? j.shapes : null; resnap(); }).catch(function () { SH[n] = null; }); }
      return null;
    }
    if (!f) return null;
    var s = f[n + "_" + q[2] + "_" + q[3]]; if (!s) return null;
    if (!s.cum) { var cum = [0]; for (var i = 1; i < s.length; i++) cum.push(cum[i - 1] + kmB(s[i - 1], s[i])); s = f[n + "_" + q[2] + "_" + q[3]] = { p: s, cum: cum }; }
    return s;
  }
  function snapB(P, lat, lon, prev) {   // 道順の上のいちばん近い点（120m以内）。行きと帰りで同じ道を通る時は、前の位置の少し先を選ぶ
    var co = Math.cos(lat * Math.PI / 180), c = [], best = 9, p = P.p;
    for (var i = 0; i < p.length - 1; i++) {
      var ax = (p[i][1] - lon) * co * 111.32, ay = (p[i][0] - lat) * 111.32, bx = (p[i + 1][1] - lon) * co * 111.32, by = (p[i + 1][0] - lat) * 111.32;
      if ((ax > 0.3 && bx > 0.3) || (ax < -0.3 && bx < -0.3) || (ay > 0.3 && by > 0.3) || (ay < -0.3 && by < -0.3)) continue;
      var dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, u = L2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
      var px = ax + dx * u, py = ay + dy * u, d = Math.sqrt(px * px + py * py);
      if (d > 0.12) continue;
      c.push([d, P.cum[i] + (P.cum[i + 1] - P.cum[i]) * u]); if (d < best) best = d;
    }
    if (!c.length) return null;
    var pick = null;
    for (var j = 0; j < c.length; j++) {
      if (c[j][0] > best + 0.03) continue;
      if (prev == null) { if (!pick || c[j][0] < pick[0]) pick = c[j]; }
      else { var w = c[j][1] >= prev - 0.05 ? c[j][1] - prev : 50 + prev - c[j][1]; if (!pick || w < pick[2]) pick = [c[j][0], c[j][1], w]; }
    }
    return pick ? pick[1] : null;
  }
  function ptB(P, s) {
    var c = P.cum, n = c.length - 1;
    if (s <= 0) return P.p[0]; if (s >= c[n]) return P.p[n];
    var lo = 0, hi = n; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
    var u = (s - c[lo]) / ((c[hi] - c[lo]) || 1);
    return [P.p[lo][0] + (P.p[hi][0] - P.p[lo][0]) * u, P.p[lo][1] + (P.p[hi][1] - P.p[lo][1]) * u];
  }
  function sAt(o, t) { var k = Math.max(0, Math.min(1, (t - o.t0) / 25000)); return o.s0 + (o.s1 - o.s0) * k; }
  function hdB(o, t) {   // 道の向き（北=0・時計回り）
    var s = sAt(o, t), a = ptB(o.P, s - 0.012), b = ptB(o.P, s + 0.012);
    if (a[0] === b[0] && a[1] === b[1]) return o.b.hd || 0;
    var r = Math.PI / 180, y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r), x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r);
    return (Math.atan2(y, x) / r + 360) % 360;
  }
  function onRoad(n1, o, t) {
    var P = shapeFor(n1.b); if (!P) return;
    var same = o && o.P === P && o.s1 != null, s = snapB(P, +n1.b.lat, +n1.b.lon, same ? o.s1 : null);
    if (s == null) return;
    var from = same ? sAt(o, t) : s;
    n1.P = P; n1.s1 = s; n1.s0 = Math.abs(s - from) <= 3 ? from : s;
  }
  function resnap() { var t = Date.now(); for (var v in cur) if (!cur[v].P) onRoad(cur[v], null, t); C.redraw(); }
  function posAt(o, t) {   // 前の位置から今の位置へ 25 秒かけて動かす
    if (o.P) return ptB(o.P, sAt(o, t));   // BUSROAD-20261129 道順の上を進む
    var k = Math.max(0, Math.min(1, (t - o.t0) / 25000));
    return [o.from[0] + (o.b.lat - o.from[0]) * k, o.from[1] + (o.b.lon - o.from[1]) * k];
  }
  function turn(g, deg, facesRight) {   // HEADFIRST-20261125 横から見た絵の前（頭）を、進む向き deg（北=0・時計回り）へ向ける
    if (deg == null || !isFinite(deg)) { if (!facesRight) return; g.scale(-1, 1); return; }
    var d = ((deg % 360) + 360) % 360, east = d < 180;
    g.rotate((east ? d - 90 : d - 270) * Math.PI / 180);   // 東寄りは前を右、西寄りは前を左にして回す（逆さまにしない）
    if (east !== !!facesRight) g.scale(-1, 1);
  }
  function roadFix(o, p, t, z) {
    if (z < 12 || !window.SkyRoads || !SkyRoads.near) return null;
    var c = o.rc; if (c && t - c.t < 500) return c.r;
    var r = null; try { r = SkyRoads.near(+p[0], +p[1], o.b.hd); } catch (e) { r = null; }
    if (r && r.d > 25) r = null;
    o.rc = { t: t, r: r }; return r;
  }
  function draw() {
    hits = [];
    if (!show) return;
    var g = C.g(), z = C.view.z, wh = C.dims(), W = wh[0], H = wh[1], t = Date.now();
    if (z < 7.5) return;   // 日本全体を見ているときは出さない
    var len = (typeof planeBase === "function") ? Math.round(Math.max(18, Math.min(46 * Math.min(2, Math.pow(1.2, Math.max(0, z - 12))), planeBase() * 0.8 + Math.max(0, z - 12) * 2))   /* ZOOMALL-20261220 寄るほど1段ごとに1.2倍（町 46px→最大92px） */) : (z < 9 ? 26 : Math.round(Math.min(84, 0.8 * Math.max(28, Math.min(150, Math.max(8, Math.min(27, 9 + (z - 5.6) * 3.3)) * 2.4)) * 0.85 + Math.max(0, z - 12) * 6)));
    if (z >= 9 && window.SkyGrow) len = Math.round(SkyGrow(33, z, 0.3));
    var RB = window.SkyReal && SkyReal.bus(); if (RB) { len = SkyReal.busLen(z); SkyReal.labReset(); }   // REAL-20261228 横から見た絵・道路の幅に収まる大きさ
    var sc = len / BW, list = [];
    for (var vid in cur) { var o = cur[vid], p = posAt(o, t), q = C.toScr(p[0], p[1]); if (q[0] > -80 && q[1] > -80 && q[0] < W + 80 && q[1] < H + 80) list.push([q, o, vid]); }
    list.sort(function (a, b) { return a[0][1] - b[0][1]; });   // 奥（上）から手前（下）へ描く
    list.forEach(function (it) {
      var q = it[0], o = it[1], isSel = sel && sel.b.vid === it[2], rf = o.P ? null : roadFix(o, posAt(o, t), t, z), hd = o.P ? hdB(o, t) : (rf ? rf.hd : (o.b.hd || 0)), right = !(hd > 180 && hd < 360);
      if (RB && z >= 12 && SkyReal.glide) { if (o.P) { if (z >= 13.5 && o.s1 !== o.s0 && t - o.t0 < 25000) SkyReal.want(180); } else { var pp = posAt(o, t), br = z >= 13 && window.SkyBusRoad && SkyBusRoad.pos ? SkyBusRoad.pos("m|" + it[2], o.b, t) : null; if (br) { hd = br.hd; if (br.run) SkyReal.want(180); } var gp = br ? SkyReal.glide("m" + it[2], br.lat, br.lon, t, br.jump > 2500) : SkyReal.glide("m" + it[2], rf ? rf.lat : +pp[0], rf ? rf.lon : +pp[1], t); q = C.toScr(gp.y, gp.x); } }   // SMOOTH-20261228
      else if (rf) q = C.toScr(rf.lat, rf.lon);
      var PK = window.SkyPack && SkyPack.on() ? SkyPack : null, pr = PK ? PK.put("b", it[2], q[0], q[1], len * (isSel ? 1.25 : 1), len * 0.4, hd, o, { keep: isSel }) : null; if (pr) { if (pr.hide) return; q = [pr.x, pr.y]; }   // KASANARI-20261229
      var s = sprite("mie", isSel), CRB = (window.SkyCrowd && SkyCrowd.on()), kB = pr ? pr.k : CRB ? SkyCrowd.k("b" + it[2], q[0], q[1], len * 0.5, { min: RB ? 0.8 : 0.45, keep: isSel, w: 0.35 }) : 1;   // CROWD-20261215
      // バスの絵（足もとが地点に来るように）
      var dw = BW * sc * kB, dh = BH * sc * kB;
      // 2026-11-25 乗り物の絵の台帳（vehicles/）：会社・形式の専用画像 → 会社の標準 → 無ければ今までの画像・描いた絵
      var RV = null; if (RB) { try { var ra = window.SkyBusJP && SkyBusJP.art("mie_kotsu"); RV = ra && ra.views && ra.views.left && ra.views.right ? ra.views : null; } catch (e) { RV = null; } }
      if (RB && !RV) RV = { right: s.cv };   // 会社の絵が読めるまでは、ここで描いた横の絵
      if (RV) {   // REAL-20261228 右向き・左向きの絵を使い分け（裏返さない）
        g.save(); if ((snapS() - (o.b.ts || snapS())) > 180 && !isSel) g.globalAlpha *= PK ? 0.65 : 0.45; if (isSel) { g.shadowColor = "#ffffff"; g.shadowBlur = 10; }
        var rs = SkyReal.drawBus(g, "m" + it[2], q[0], q[1], hd, len * kB * (isSel ? 1.25 : 1), RV); g.restore();
        if (CRB && (snapS() - (o.b.ts || snapS())) > 180) SkyCrowd.ring(g, q[0], q[1], Math.max(7, rs[0] * 0.3));
        if (PK) { if (z >= 13 || isSel) PK.tag("b", it[2], [{ t: "バス " + (o.b.label || ""), fs: 11.5, wt: "700" }], { p: 1, big: isSel }); }
        else if (isSel || (z >= 15 && SkyReal.labOk(q[0], q[1]))) C.label(q[0] + rs[0] * 0.5 + 4, q[1] - rs[1] * 0.45, "バス " + (o.b.label || ""), 12, true);
        hits.push({ o: o, x: q[0], y: q[1], r: Math.max(14, rs[0] * 0.5) }); return;
      }
      var V = null;
      try { V = window.SkyVehicles ? SkyVehicles.side("bus", { operator: "mie_kotsu", vid: o.b.vid, route: o.b.route || o.b.label, model: o.b.model }) : null; } catch (e) { V = null; }
      if (!V && IMG.ok) V = IMG;
      if (V) {   // 渡された画像：幅 64px（拡大13）を基準に、1段ごとに約1.35倍。縦横比はそのまま
        dw = Math.max(CRB ? 9 : 18, Math.min(z >= 9 && window.SkyGrow ? 9999 : 56, len * (V.scale || 1))   /* ZOOMGROW2-20261220 絵の台帳の画像も56pxで止めない */ * kB);   // BUSFIT-20261215 絵の台帳の画像も同じ大きさの決まりで
        dh = dw * V.el.naturalHeight / V.el.naturalWidth;
        var stale = (snapS() - (o.b.ts || snapS())) > 180;   // PACK3-20261125 位置が3分以上古い
        g.save(); g.translate(q[0], q[1]); turn(g, hd, V.facesRight);
        if (stale && !isSel) g.globalAlpha = 0.45;
        if (isSel) { g.shadowColor = "#ffffff"; g.shadowBlur = 10; }
        g.drawImage((window.SkyVehicles && SkyVehicles.elFor && V.small !== undefined) ? SkyVehicles.elFor(V, dw) : V.el, -dw / 2, -dh / 2, dw, dh);   // PACK4-20261125 縮尺で128px版／256px版
        g.restore();
      } else {
        g.save(); g.translate(q[0], q[1]); turn(g, hd, true);
        g.drawImage(s.cv, -dw / 2, -dh / 2, dw, dh);
        g.restore();
      }
      if (CRB && (snapS() - (o.b.ts || snapS())) > 180) SkyCrowd.ring(g, q[0], q[1], dw * 0.6);   // CROWD-20261215 3分以上受信が無い
      if (z >= 12.5 || isSel) C.label(q[0] + dw * 0.5 + 4, q[1] - dh * 0.45, "バス " + (o.b.label || ""), 12, true);
      hits.push({ o: o, x: q[0], y: q[1], r: Math.max(14, dw * 0.5) });
    });
  }
  function pick(x, y) {
    var best = null, bd = 1e9;
    hits.forEach(function (h) { var d = Math.sqrt((h.x - x) * (h.x - x) + (h.y - y) * (h.y - y)); if (d < h.r && d < bd) { bd = d; best = h; } });
    if (!best) return false;
    if (window.SkyRail) try { SkyRail.unsel(); } catch (e) { }
    sel = best.o; C.selectExternal(); return true;
  }
  function info(box, body) {
    var e = C.esc, b = sel.b, h = "";
    var age = Math.max(0, Math.round(Date.now() / 1000 - b.ts));
    var dirs = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"];
    h += "<h2>バス " + e(b.label || b.vid) + "</h2><div class='sub'>🚌 " + e((OPS.mie || {}).name) + "（" + e(AREA[b.area] || b.area) + "地区）</div>";
    h += "<div id='rt' style='border-color:#c62828'><span style='color:#ff6b6b'>● 走っています</span><small>" + (age < 90 ? age + "秒前の位置" : Math.round(age / 60) + "分前の位置") + "</small></div><table>";
    if (b.route) h += "<tr><td>系統</td><td>" + e(b.route) + "</td></tr>";
    if (b.trip) h += "<tr><td>便</td><td>" + e(b.trip) + "</td></tr>";
    if (b.stop_seq) h += "<tr><td>停留所</td><td>" + b.stop_seq + " 番目のあたり</td></tr>";
    if (b.speed) h += "<tr><td>速さ</td><td>時速 約" + Math.round(b.speed * 3.6) + " km</td></tr>";
    if (b.hd != null) h += "<tr><td>向き</td><td>" + dirs[Math.round(b.hd / 45) % 8] + " へ</td></tr>";
    h += "<tr><td>位置</td><td>北緯 " + b.lat.toFixed(5) + "・東経 " + b.lon.toFixed(5) + "</td></tr></table>";
    h += "<div class='foot'>出典：三重交通株式会社 バスロケーション GTFS-リアルタイム（CC BY 4.0）。</div>";
    body.innerHTML = h; box.style.display = "block";
  }
  function paintNote() {
    var el = document.getElementById("busNote"); if (!el) return;
    if (!doc) { el.textContent = "読み込んでいます…"; return; }
    var cnt = {}; (doc.buses || []).forEach(function (b) { cnt[b.area] = (cnt[b.area] || 0) + 1; });
    el.textContent = "いま走っているバス " + doc.count + " 台（" + Object.keys(cnt).map(function (k) { return (AREA[k] || k) + cnt[k]; }).join("・") + "）　" + (doc.updated || "").slice(11, 16) + " 時点"
      + (doc._missing ? "　位置が届いていない " + doc._missing + " 台は出していません" : "")
      + (function () { var n = 0, t = snapS(); for (var v in cur) if (t - (cur[v].b.ts || t) > 180) n++; return n ? "　薄い絵＝3分以上位置が更新されていない " + n + " 台" : ""; })();
  }
  function swatch() { return sprite("mie", false).cv.toDataURL(); }
  function addHead() {
    var head = document.getElementById("head"), note = document.getElementById("note");
    if (!head || document.getElementById("busBox")) return;
    var d = document.createElement("div"); d.id = "busBox";
    d.innerHTML = "<details class='mini' open><summary>🚌 バス（三重交通）</summary>" +
      "<div class='lgRow'><img alt='' style='width:64px;height:auto;flex:none' src='vehicles/assets/mie_kotsu_route/128.png' onerror=\"this.onerror=null;this.src='" + swatch() + "'\"><span>いま走っているバス（横から見た絵です。絵の前が、進んでいる向きを向きます。薄い絵は位置が3分以上届いていないバス。押すと詳しく出ます）</span></div>" +
      "<div id='busNote' style='font-size:13px;line-height:1.5'></div>" +
      "<div style='font-size:12px;line-height:1.5;color:#9fb0c3'>少し拡大すると出ます。いちばん拡大すると、道路の幅に収まるくらいの大きさです。右下の「バス」で切り替え。</div></details>";
    var lb = document.getElementById("landBody"); if (lb) lb.appendChild(d); else head.insertBefore(d, note);
    var at = document.getElementById("attr");
    if (at) at.insertAdjacentHTML("beforeend", " ／ バス 三重交通株式会社（CC BY 4.0）");
    paintNote();
  }
  function addButton() {
    var zb = document.querySelector(".zb"), day = document.getElementById("dayB");
    if (!zb || document.getElementById("busB")) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "busB"; b.textContent = "バス"; b.title = "三重交通のバスの今いる場所の表示を切り替え";
    zb.insertBefore(b, day);
    function pb() { C.zbSet(b, show); }
    b.onclick = function () { show = !show; try { localStorage.setItem("skyseaBus", show ? "1" : "0"); } catch (e) { } if (!show && sel) { sel = null; C.unselect(); } pb(); load(); C.redraw(); };
    pb();
  }
  window.SkyBusRoad = { state: function () { var n = 0, on = 0; for (var v in cur) { n++; if (cur[v].P) on++; } var f = {}; for (var k in SH) f[k] = SH[k] ? Object.keys(SH[k]).length : 0; return { n: n, onRoad: on, files: f }; } };
  if (window.SkyPack) SkyPack.layer("b", { grp: "bus", name: function (o) { return ["バス " + (o.b.label || o.b.vid), "三重交通"]; }, select: function (o) { C.unselect(); C.selectExternal(); sel = o; C.refreshInfo(); C.redraw(); } });
  window.SkyBus = { spots: function () { return hits; }, draw: draw, pick: pick, info: info, sel: function () { return !!sel; }, unsel: function () { sel = null; },
    state: function () { return { show: show, n: Object.keys(cur).length, hits: hits.length, btn: !!document.getElementById("busB") }; } };
  addHead(); addButton(); load();
  setInterval(function () { if (!document.hidden) load(); }, 30000);
  setInterval(function () { if (show && !document.hidden && Object.keys(cur).length) C.redraw(); }, 1000);   // なめらかに動かすための描き直し（1秒ごと）
})();
