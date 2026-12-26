//  ・プレート境界と活断層の線
//  ・地震を「モホ面（地殻とマントルの境）との位置関係」で色分け＋集計（深さ−モホ面の深さ の分布）
//  ・断面図：地球の上で 2 点をクリック → その線に沿った深さ方向の切り口に、地震とモホ面を描く
//  ・全世界の海流（1 度・NOAA）を海流の層に足す
//  ・台風モード：台風が出たら進路・予報円・暴風域を描き、進路の周りの風と海流を細かく流し、地点ごとの変化を図にする
// 本体（earth_surface.html）の変数（gl, PP, pb, vec, drawPts, quakes, simT, clicked, FLOW, FCFG …）をそのまま使う。
(function () {
  "use strict";
  const G = window.EARTH_GEO || { plates: [], faults: [], moho: [] };
  const R = 6371, RAD = Math.PI / 180;

  // ---------- 画面の部品 ----------
  const css = document.createElement("style");
  css.textContent = `
  #xPanel label{display:block}
  .xbox{position:fixed;z-index:60;background:rgba(12,16,24,.94);border:1px solid #3a4a62;border-radius:10px;padding:10px 12px;color:#e8eef6;font-size:13px;box-shadow:0 8px 30px rgba(0,0,0,.6)}
  .xbox h3{margin:0 0 6px;font-size:15px}
  .xbox .x{position:absolute;right:10px;top:6px;cursor:pointer;color:#aab;font-size:18px}
  .xbox button{margin:2px}
  #xsBox{left:50%;transform:translateX(-50%);top:70px;display:none}
  #tyBox{right:16px;bottom:120px;width:380px;display:none}
  .xbox canvas,#xPanel canvas{position:static !important;display:block !important;inset:auto !important;margin-top:4px}
  .leg{display:inline-block;width:10px;height:10px;border-radius:50%;margin:0 3px 0 6px;vertical-align:-1px}
  `;
  document.head.appendChild(css);
  const lO = document.getElementById("lO"), anchor = lO ? lO.closest("label") : null;
  const panel = document.createElement("div");
  panel.id = "xPanel";
  panel.innerHTML = `
  <div style="margin-top:6px" class="dim">Movements of the ground (added 2026-11-17)</div>
  <label><input type="checkbox" id="lPB" checked>Plate boundaries (<span style="color:#ff6a4a">subduction</span>, <span style="color:#4ad6ff">spreading</span>, <span style="color:#ffe14a">strike-slip</span>, <span style="color:#c9b6ff">collision etc.</span>)</label>
  <label><input type="checkbox" id="lFT" checked>Active faults (<span style="color:#ffa04a">reverse</span>, <span style="color:#7fb2ff">normal</span>, <span style="color:#86e486">strike-slip</span>)</label>
  <label><input type="checkbox" id="lMO" checked>Color quakes by the Moho</label>
  <div id="moLeg" class="dim" style="font-size:11px;line-height:1.6">
   <span class="leg" style="background:#ffd23f"></span>In the crust (5 km or more above the Moho)
   <span class="leg" style="background:#ff4dff;box-shadow:0 0 6px #ff4dff"></span>Near the Moho (±5 km)<br>
   <span class="leg" style="background:#ff6a33"></span>Uppermost mantle (Moho to 70 km)
   <span class="leg" style="background:#5f8dff"></span>Deep quakes (over 70 km, inside sinking plates)
  </div>
  <canvas id="moHist" width="330" height="110" style="width:330px;height:110px;margin-top:3px"></canvas>
  <div id="moStat" class="dim" style="font-size:11px;line-height:1.5"></div>
  <button id="xsB" title="Click 2 points on the Earth to see a slice (cross-section) of the depths along that line">Cross-section (click 2 points)</button>
  <label><input type="checkbox" id="lTY" checked>Typhoon mode (opens when there is a typhoon)</label>
  <div id="tyMini" class="dim" style="font-size:11px"></div>`;
  const after = document.getElementById("wLen") ? document.getElementById("wLen").parentNode : anchor;
  if (after && after.parentNode) after.parentNode.insertBefore(panel, after.nextSibling);
  const xs = document.createElement("div");
  xs.className = "xbox"; xs.id = "xsBox";
  xs.innerHTML = `<span class="x" id="xsX">×</span><h3>Cross-section (a slice by depth)</h3><div id="xsMsg" class="dim">Click the first point on the Earth</div>
   <canvas id="xsC" width="760" height="330" style="width:760px;height:330px"></canvas>
   <div class="dim" style="font-size:11px">Earthquakes within 150 km on either side of the line, drawn at their depth. Thick purple line = Moho (CRUST1.0). Marks at the top = where plate boundaries (▼) and active faults (|) cross. Size of circle = magnitude, white edge = within 24 hours.</div>`;
  document.body.appendChild(xs);
  const ty = document.createElement("div");
  ty.className = "xbox"; ty.id = "tyBox";
  ty.innerHTML = `<span class="x" id="tyX">×</span><h3>Typhoon mode</h3><div id="tyInfo"></div>
   <div style="margin:4px 0"><button id="tyGo">Turn to the typhoon</button><button id="tyAuto">Show wind and currents</button></div>
   <div class="dim" style="font-size:11px">The typhoon's position is as announced by the JMA (via the NIED map service). No forecast circle or track is shown. For the latest, check the <a href="https://www.jma.go.jp/bosai/map.html#contents=typhoon" target="_blank" rel="noopener">JMA typhoon information</a>.</div>
   <canvas id="tyC" width="380" height="330" style="width:380px;height:330px"></canvas><div id="tySrc" class="dim" style="font-size:10px"></div>`;
  document.body.appendChild(ty);
  const $x = (id) => document.getElementById(id);
  const on = (id) => { const e = $x(id); return !!(e && e.checked); };

  // ---------- 静的な線（プレート境界・活断層）を GPU に一度だけ載せる ----------
  function angDeg(a1, o1, a2, o2) {
    const x = Math.sin((a2 - a1) * RAD / 2) ** 2 + Math.cos(a1 * RAD) * Math.cos(a2 * RAD) * Math.sin((o2 - o1) * RAD / 2) ** 2;
    return 2 * Math.asin(Math.min(1, Math.sqrt(x))) / RAD;
  }
  function lineBuf(list, r, colorOf, alpha) {     // list: [kind, (name), lon,lat,lon,lat,...]
    const out = [];
    for (const L of list) {
      const k = L[0], st = typeof L[1] === "string" ? 2 : 1, col = colorOf(k);
      for (let i = st; i + 3 < L.length; i += 2) {
        const o1 = L[i], a1 = L[i + 1], o2 = L[i + 2], a2 = L[i + 3];
        if (angDeg(a1, o1, a2, o2) > 6) continue;           // 日付変更線をまたぐ線は描かない
        const p = vec(a1, o1, r), q = vec(a2, o2, r);
        out.push(p[0], p[1], p[2], 1, col[0], col[1], col[2], alpha, q[0], q[1], q[2], 1, col[0], col[1], col[2], alpha);
      }
    }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    return { b, n: out.length / 8 };
  }
  function drawBuf(B, mode) {
    if (!B || !B.n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, B.b);
    const a = gl.getAttribLocation(PP, "p"), s = gl.getAttribLocation(PP, "s"), c = gl.getAttribLocation(PP, "c");
    gl.enableVertexAttribArray(a); gl.enableVertexAttribArray(s); gl.enableVertexAttribArray(c);
    gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(s, 1, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(c, 4, gl.FLOAT, false, 32, 16);
    gl.drawArrays(mode, 0, B.n); gl.bindBuffer(gl.ARRAY_BUFFER, pb);
  }
  const PCOL = { s: [1, .42, .29], r: [.29, .84, 1], t: [1, .88, .29], c: [.79, .71, 1] };
  const FCOL = { R: [1, .63, .29], N: [.5, .7, 1], S: [.53, .9, .53], U: [.75, .75, .78] };
  // プレート境界は太く見せるため、線に沿って点も打つ（0.25 度ごと）
  function densePts(list, r, colorOf, size, alpha) {
    const out = [];
    for (const L of list) {
      const col = colorOf(L[0]);
      for (let i = 1; i + 3 < L.length; i += 2) {
        const o1 = L[i], a1 = L[i + 1], o2 = L[i + 2], a2 = L[i + 3], d = angDeg(a1, o1, a2, o2);
        if (d > 6) continue;
        const n = Math.max(1, Math.ceil(d / 0.25));
        for (let k = 0; k < n; k++) { const t = k / n, p = vec(a1 + (a2 - a1) * t, o1 + (o2 - o1) * t, r); out.push(p[0], p[1], p[2], size, col[0], col[1], col[2], alpha) }
      }
    }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    return { b, n: out.length / 8 };
  }
  const BUF = {
    plates: lineBuf(G.plates, 1.0022, (k) => PCOL[k] || PCOL.c, .95),
    platePts: densePts(G.plates, 1.0022, (k) => PCOL[k] || PCOL.c, 2.6, .8),
    faults: lineBuf(G.faults, 1.0014, (k) => FCOL[k] || FCOL.U, .85),
  };

  // ---------- 近さを調べるための目録（1 度ます） ----------
  const IDX = { p: new Map(), f: new Map() };
  function addIdx(M, la, lo, info) { const key = Math.floor(la) * 400 + Math.floor(lo); let a = M.get(key); if (!a) M.set(key, a = []); a.push([la, lo, info]) }
  for (const L of G.plates) for (let i = 1; i + 3 < L.length; i += 2) {
    const o1 = L[i], a1 = L[i + 1], o2 = L[i + 2], a2 = L[i + 3], d = angDeg(a1, o1, a2, o2); if (d > 6) continue;
    const n = Math.max(1, Math.ceil(d / 0.1)); for (let k = 0; k < n; k++) addIdx(IDX.p, a1 + (a2 - a1) * k / n, o1 + (o2 - o1) * k / n, L[0]);
  }
  for (const L of G.faults) for (let i = 2; i + 3 < L.length; i += 2) {
    const o1 = L[i], a1 = L[i + 1], o2 = L[i + 2], a2 = L[i + 3], d = angDeg(a1, o1, a2, o2); if (d > 6) continue;
    const n = Math.max(1, Math.ceil(d / 0.05)); for (let k = 0; k < n; k++) addIdx(IDX.f, a1 + (a2 - a1) * k / n, o1 + (o2 - o1) * k / n, L);
  }
  function nearest(M, la, lo, maxKm) {     // いちばん近い線までの km（maxKm より遠ければ null）
    let best = null, info = null; const r = Math.ceil(maxKm / 100) + 1;
    for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) {
      const a = M.get((Math.floor(la) + di) * 400 + Math.floor(lo) + dj); if (!a) continue;
      for (const q of a) { const d = angDeg(la, lo, q[0], q[1]) * 111.195; if (d <= maxKm && (best == null || d < best)) { best = d; info = q[2] } }
    }
    return best == null ? null : { km: best, info };
  }
  function moho(la, lo) {
    if (!G.moho || G.moho.length !== 64800) return null;
    const i = Math.min(179, Math.max(0, Math.floor(90 - la))), j = Math.min(359, Math.max(0, Math.floor(lo + 180)));
    return G.moho[i * 360 + j];
  }
  // 地震 → 種類（c 地殻・m モホ面付近・u マントル最上部・d 深い）
  function relOf(q) {
    const m = moho(q[1], q[0]), z = q[3];
    if (z > 70) return { k: "d", m, dz: m == null ? null : z - m };
    if (m == null) return { k: "c", m, dz: null };
    const dz = z - m;
    return { k: dz < -5 ? "c" : dz <= 5 ? "m" : "u", m, dz };
  }
  const QCOL = { c: [1, .82, .25], m: [1, .3, 1], u: [1, .42, .2], d: [.37, .55, 1] };
  window.GEOQ = () => on("lMO");      // 本体の地震の描き方を、こちらの色分けに置きかえる合図

  // ---------- 集計（深さ − モホ面の深さ の分布） ----------
  let statT = 0, cache = new Map();
  function relCached(q) { const key = q[4] + "_" + q[0]; let v = cache.get(key); if (!v) { v = relOf(q); const pb_ = nearest(IDX.p, q[1], q[0], 300), ft = nearest(IDX.f, q[1], q[0], 60); v.pb = pb_ ? pb_.km : null; v.ft = ft ? ft.km : null; v.ftName = ft && ft.info ? ft.info[1] : ""; cache.set(key, v) } return v }
  function stats() {
    const win = +$("qwin").value * 86400000, L = quakes.filter((q) => simT - q[4] >= 0 && simT - q[4] <= win);
    const c = $x("moHist"), x = c.getContext("2d"), W = c.width, H = c.height; x.clearRect(0, 0, W, H);
    if (!L.length) { $x("moStat").textContent = "No earthquakes in this period yet"; return }
    const bins = new Array(21).fill(0), lo = -50, step = 5; let n = { c: 0, m: 0, u: 0, d: 0 }, nearPB = 0, nearFT = 0, shallow = 0;
    for (const q of L) { const r = relCached(q); n[r.k]++; if (r.pb != null && r.pb <= 50) nearPB++; if (r.ft != null && r.ft <= 20) nearFT++; if (r.k !== "d" && r.dz != null) { shallow++; const b = Math.floor((r.dz - lo) / step); if (b >= 0 && b < bins.length) bins[b]++ } }
    const mx = Math.max(1, ...bins), bw = (W - 30) / bins.length;
    x.fillStyle = "#9aa7b6"; x.font = "10px sans-serif";
    bins.forEach((v, i) => { const z = lo + i * step; x.fillStyle = Math.abs(z + step / 2) <= 5 ? "#ff4dff" : z + step <= -5 ? "#ffd23f" : "#ff6a33"; const h = (H - 26) * v / mx; x.fillRect(24 + i * bw, H - 16 - h, bw - 1, h) });
    x.fillStyle = "#cfd8e3"; x.fillText("shallower ←", 24, H - 4); x.fillText("→ deeper (km from the Moho)", W - 140, H - 4);
    const zx = 24 + (0 - lo) / step * bw; x.strokeStyle = "#ff4dff"; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(zx, 4); x.lineTo(zx, H - 16); x.stroke(); x.setLineDash([]);
    x.fillText("Moho", zx + 3, 12); x.fillText(mx + " ", 0, 12);
    const p = (v) => Math.round(v / L.length * 100) + "%";
    $x("moStat").innerHTML = "Earthquakes: " + L.length + " quakes (" + $("qwin").selectedOptions[0].text + "): in the crust " + p(n.c) + ", <b style='color:#ff4dff'>near the Moho " + p(n.m) + "</b>, uppermost mantle " + p(n.u) + ", deep " + p(n.d) +
      "<br>Within 50 km of a plate boundary: " + p(nearPB) + ", within 20 km of an active fault: " + p(nearFT) + "<br><span style='color:#8899aa'>Earthquakes worldwide (USGS, M2.5 or more). The Moho is an estimate for each degree, so ±5 km is approximate</span>";
  }

  // ---------- 断面図 ----------
  let xsMode = 0, xsA = null, xsB = null, lastClick = null;
  $x("xsB").onclick = () => { xsMode = 1; xsA = xsB = null; lastClick = clicked ? clicked.lat + "," + clicked.lon : null; $x("xsBox").style.display = "block"; $x("xsMsg").textContent = "Click the first point on the Earth"; $x("xsB").classList.add("on") };
  $x("xsX").onclick = () => { xsMode = 0; $x("xsBox").style.display = "none"; $x("xsB").classList.remove("on") };
  function v3(la, lo) { return [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)] }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] };
  function ll(v) { return [Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD, Math.atan2(v[1], v[0]) / RAD] }
  function drawXS() {
    if (!xsA || !xsB) return;
    const A = v3(xsA.lat, xsA.lon), B = v3(xsB.lat, xsB.lon), N = nrm(crs(A, B)), ang = Math.acos(Math.max(-1, Math.min(1, dot(A, B)))), Lkm = ang * R;
    const c = $x("xsC"), x = c.getContext("2d"), W = c.width, H = c.height, ml = 46, mr = 12, mt = 26, mb = 26;
    const pts = [], win = +$("qwin").value * 86400000;
    for (const q of quakes) {
      if (simT - q[4] < 0 || simT - q[4] > win) continue;
      const P = v3(q[1], q[0]), off = Math.asin(Math.max(-1, Math.min(1, dot(P, N)))) * R; if (Math.abs(off) > 150) continue;
      const Pp = nrm([P[0] - N[0] * dot(P, N), P[1] - N[1] * dot(P, N), P[2] - N[2] * dot(P, N)]);
      const along = Math.atan2(dot(crs(A, Pp), N), dot(A, Pp)) * R; if (along < -20 || along > Lkm + 20) continue;
      pts.push([along, q[3], q[2], relOf(q).k, simT - q[4] < 86400000]);
    }
    const maxZ = Math.min(700, Math.max(80, ...pts.map((p) => p[1] + 15)));
    const X = (a) => ml + (W - ml - mr) * a / Lkm, Y = (z) => mt + (H - mt - mb) * z / maxZ;
    x.fillStyle = "#0b1018"; x.fillRect(0, 0, W, H);
    // 地殻（薄い茶）とマントル（暗い赤）を塗り分け
    const S = 160, mo = [];
    for (let i = 0; i <= S; i++) { const t = i / S, v = nrm([A[0] * Math.cos(ang * t) + crs(N, A)[0] * Math.sin(ang * t), A[1] * Math.cos(ang * t) + crs(N, A)[1] * Math.sin(ang * t), A[2] * Math.cos(ang * t) + crs(N, A)[2] * Math.sin(ang * t)]); const g = ll(v); mo.push([t * Lkm, moho(g[0], g[1]), g]) }
    x.fillStyle = "#3a2a1c"; x.beginPath(); x.moveTo(X(0), Y(0)); for (const m of mo) x.lineTo(X(m[0]), Y(m[1] || 0)); x.lineTo(X(Lkm), Y(0)); x.closePath(); x.fill();
    x.fillStyle = "#2a1016"; x.beginPath(); x.moveTo(X(0), Y(mo[0][1] || 0)); for (const m of mo) x.lineTo(X(m[0]), Y(m[1] || 0)); x.lineTo(X(Lkm), Y(maxZ)); x.lineTo(X(0), Y(maxZ)); x.closePath(); x.fill();
    // 目盛り
    x.strokeStyle = "#2b3748"; x.fillStyle = "#9aa7b6"; x.font = "11px sans-serif"; x.lineWidth = 1;
    const zs = maxZ > 300 ? 100 : maxZ > 120 ? 50 : 20;
    for (let z = 0; z <= maxZ; z += zs) { x.beginPath(); x.moveTo(ml, Y(z)); x.lineTo(W - mr, Y(z)); x.stroke(); x.fillText(z + "km", 4, Y(z) + 4) }
    const as = Lkm > 2000 ? 500 : Lkm > 800 ? 200 : Lkm > 300 ? 100 : 50;
    for (let a = 0; a <= Lkm; a += as) x.fillText(a + "", X(a) - 8, H - 8);
    // モホ面
    x.strokeStyle = "#ff4dff"; x.lineWidth = 3; x.beginPath(); mo.forEach((m, i) => { const y = Y(m[1] || 0); i ? x.lineTo(X(m[0]), y) : x.moveTo(X(m[0]), y) }); x.stroke(); x.lineWidth = 1;
    x.fillStyle = "#ffb0ff"; x.fillText("Moho (border of crust and mantle)", X(Lkm * 0.02), Y(mo[3][1] || 0) - 5);
    x.fillStyle = "#d9c39a"; x.fillText("Crust", X(Lkm * 0.02), Y(Math.max(3, (mo[2][1] || 10) / 2)));
    x.fillStyle = "#e09a9a"; x.fillText("Mantle", X(Lkm * 0.02), Y(Math.min(maxZ - 5, (mo[2][1] || 30) + 18)));
    // プレート境界・活断層が通る所
    for (const m of mo) { const g = m[2]; if (nearest(IDX.p, g[0], g[1], 20)) { x.fillStyle = "#ff6a4a"; x.fillText("▼", X(m[0]) - 5, mt - 6) } else if (nearest(IDX.f, g[0], g[1], 8)) { x.fillStyle = "#ffa04a"; x.fillRect(X(m[0]), mt - 14, 2, 10) } }
    // 地震
    for (const p of pts.sort((a, b) => b[2] - a[2])) {
      const col = QCOL[p[3]], r = 2 + Math.pow(Math.max(0, p[2]), 1.6) * .8;
      x.beginPath(); x.arc(X(p[0]), Y(p[1]), r, 0, 7); x.fillStyle = "rgba(" + col.map((v) => Math.round(v * 255)).join(",") + ",.85)"; x.fill();
      if (p[4]) { x.strokeStyle = "#fff"; x.stroke() }
    }
    x.fillStyle = "#e8eef6"; x.font = "12px sans-serif";
    x.fillText("A " + fmtLL(xsA.lat, xsA.lon) + "  →  B " + fmtLL(xsB.lat, xsB.lon) + "  length " + Math.round(Lkm) + " km  earthquakes: " + pts.length + " ", ml, 15);
  }
  function xsTick() {
    if (!xsMode || !clicked) return;
    const key = clicked.lat + "," + clicked.lon; if (key === lastClick) return; lastClick = key;
    if (xsMode === 1) { xsA = { lat: clicked.lat, lon: clicked.lon }; xsMode = 2; $x("xsMsg").textContent = "First point " + fmtLL(xsA.lat, xsA.lon) + ". Now click the second point" }
    else { xsB = { lat: clicked.lat, lon: clicked.lon }; xsMode = 1; $x("xsMsg").textContent = "Click 2 more points to draw another section"; drawXS() }
  }

  // ---------- 海流（全世界 1 度）と台風の細かい格子を、流れの層に足す ----------
  function pubTy(t) { if (t && t.active) { t.grid = null; t.wind = null; t.cur = null; t.sea = null; (t.storms || []).forEach(function (s) { s.circle = []; s.fline = []; s.fpts = []; s.warn = [] }); t.src = "Typhoon position: JMA (via the NIED map service). The public version does not show forecasts of wind and sea around the typhoon. For the latest, check the JMA typhoon information." } return t }
  let T = pubTy(window.EARTH_TYPHOON || { active: false });
  function addGrids() {
    if (!FLOW) return;
    const C = window.EARTH_CURG;
    if (FLOW.cur && C && !FLOW.cur.grids.includes(C)) { FLOW.cur.grids.push(C); FLOW.cur.grids.sort((a, b) => a.step - b.step) }
    if (T && T.active && T.wind && T.cur && on("lTY")) {
      for (const k of ["wind", "cur"]) { const F = FLOW[k]; if (!F) continue; F.grids = F.grids.filter((g) => !g.__ty); const g = T[k]; g.__ty = 1; F.grids.unshift(g) }
    } else for (const k of ["wind", "cur"]) if (FLOW[k]) FLOW[k].grids = FLOW[k].grids.filter((g) => !g.__ty);
  }
  const oldFlowLoad = window.flowLoad;
  window.flowLoad = function () { oldFlowLoad(); addGrids() };
  try { flowLoad = window.flowLoad } catch (e) { }
  addGrids();
  // 粒の出し方：世界中に広げる（日本近海に寄せすぎない）
  try { FCFG.cur.n = 6500; FCFG.cur.boxP = .06; FCFG.cur.iseP = .02 } catch (e) { }
  const BOX0 = { wind: FCFG.wind.box.slice(), windP: FCFG.wind.boxP, cur: FCFG.cur.box.slice(), curP: FCFG.cur.boxP };

  // ---------- 世界の海流を見やすく（2026-11-17 追加2） ----------
  // 外洋の流れは秒速0.05〜0.3mと遅く、72時間ぶんの線だと点にしか見えない。
  // 全世界の格子の上だけ、遅い流れほど時間を早回しして線を伸ばす（速さの違いは色で見せる）。
  const wlab = document.createElement("label");
  wlab.innerHTML = '<input type="checkbox" id="lWC" checked>Make world currents easier to see (slow ones are drawn long too. Color = speed: <span style="color:#4cc0e6">slow</span>→<span style="color:#fff">fast</span>→<span style="color:#ffd27a">very fast</span>)';
  const firstDim = panel.querySelector(".dim"); if (firstDim) firstDim.after(wlab); else panel.prepend(wlab);
  const boostOf = (g, s) => (g && g.glob && on("lWC")) ? Math.min(60, 4 / Math.sqrt(Math.max(.004, s))) : 1;
  const oldSpawn = spawn, oldAdvect = advect, oldCol = flowCol;
  const newSpawn = function (k, p) {
    if (k !== "cur" || !on("lWC")) return oldSpawn(k, p);
    for (let i = 0; i < 8; i++) {          // 速い流れ（黒潮・湾流・南極環流・赤道海流など）に粒を多めに置く
      oldSpawn(k, p); if (!p.max) return;
      const uv = fUV(FLOW.cur, p.la, p.lo); if (!uv || !uv[2].glob) return;
      if (Math.random() < .18 + p.s / .35) return;
    }
  };
  const newAdvect = function (k, p, dt) {
    if (k !== "cur") return oldAdvect(k, p, dt);
    const uv = fUV(FLOW[k], p.la, p.lo); if (!uv) return false;
    const s = Math.hypot(uv[0], uv[1]); dt *= boostOf(uv[2], s);
    const cs = Math.max(.15, Math.cos(p.la * D2R));
    p.la += uv[1] * dt / 111195; p.lo += uv[0] * dt / (111195 * cs); if (p.la > 89 || p.la < -89) return false; p.lo = ((p.lo + 540) % 360) - 180; p.s = s;
    const v = vec(p.la, p.lo, FCFG[k].r); p.hx = v[0]; p.hy = v[1]; p.hz = v[2]; if (++p.sub >= SUB) { p.sub = 0; pushPt(p) } return true;
  };
  const newCol = function (k, s) {
    if (k !== "cur" || !on("lWC")) return oldCol(k, s);
    const t = Math.min(1, Math.sqrt(s / 1.0));
    return t < .75 ? [.25 + .95 * t, .7 + .4 * t, .9 + .1 * t] : [1, 1 - .7 * (t - .75), 1 - 2 * (t - .75)];
  };
  window.spawn = newSpawn; window.advect = newAdvect; window.flowCol = newCol;
  try { spawn = newSpawn; advect = newAdvect; flowCol = newCol } catch (e) { }
  $x("lWC").onchange = () => { try { PART.cur = []; FGL.cur.n = 0 } catch (e) { } };

  // ---------- 台風モード ----------
  function ring(rs, r, col, a) { const L = []; for (const ring of rs || []) for (let i = 0; i + 1 < ring.length; i++) { const p = vec(ring[i][1], ring[i][0], r), q = vec(ring[i + 1][1], ring[i + 1][0], r); L.push([p[0], p[1], p[2], 1, col[0], col[1], col[2], a], [q[0], q[1], q[2], 1, col[0], col[1], col[2], a]) } return L }
  let tyAuto = false, tyPick = null, tyPickKey = "";
  function tyText() {
    if (!T || !T.active) return "Typhoons: none (JMA " + (T && T.checked ? jst2(T.checked) : "--") + " checked)";
    return T.storms.map((s) => s.name + "  " + (s.now.mslp ? s.now.mslp + "hPa" : "") + (s.now.msw ? ", max. wind " + s.now.msw + "m/s" : "") + (s.now.dir ? ", " + s.now.dir + " " + (s.now.spd || "") + "km/h" : "")).join("<br>");
  }
  function tyDraw(px) {
    if (!T || !T.active || !on("lTY")) return;
    gl.uniform1f(gl.getUniformLocation(PP, "soft"), 0);
    for (const s of T.storms) {
      drawPts(ring(s.strong, 1.0055, [1, .85, .2], .75), gl.LINES, px);
      drawPts(ring(s.storm, 1.006, [1, .2, .2], .95), gl.LINES, px);
      drawPts(ring(s.warn, 1.006, [1, .35, .35], .55), gl.LINES, px);
      drawPts(ring(s.circle, 1.0065, [1, 1, 1], .7), gl.LINES, px);
      drawPts(ring(s.past, 1.007, [.75, .85, 1], .95), gl.LINES, px);
      drawPts(ring(s.fline, 1.007, [1, .4, .4], .95), gl.LINES, px);
      const P = [];
      for (const f of s.fpts) { const v = vec(f.lat, f.lon, 1.0075); P.push([v[0], v[1], v[2], 6, 1, .5, .4, .95]) }
      const v = vec(s.now.lat, s.now.lon, 1.008), pulse = .6 + .4 * Math.sin(performance.now() / 300);
      P.push([v[0], v[1], v[2], 26, 1, .15, .1, .35 * pulse], [v[0], v[1], v[2], 12, 1, .25, .15, 1]);
      gl.uniform1f(gl.getUniformLocation(PP, "soft"), 1); drawPts(P, gl.POINTS, px); gl.uniform1f(gl.getUniformLocation(PP, "soft"), 0);
    }
  }
  function tyChart() {
    const c = $x("tyC"), x = c.getContext("2d"), W = c.width, H = c.height; x.fillStyle = "#0b1018"; x.fillRect(0, 0, W, H);
    x.font = "11px sans-serif";
    if (!T.grid || !T.sea) { x.fillStyle = "#9aa7b6"; x.fillText("The public version does not show forecasts of wind and sea around the typhoon", 10, 20); return }
    const g = T.grid;
    if (!tyPick) { x.fillStyle = "#9aa7b6"; x.fillText("Click a dot around the typhoon on the map", 10, 20); return }
    const i = Math.round((tyPick.lat - g.lat0) / g.step), j = Math.round((tyPick.lon - g.lon0) / g.step);
    if (i < 0 || j < 0 || i >= g.nlat || j >= g.nlon) { x.fillStyle = "#ffb0a0"; x.fillText("That spot is outside the typhoon's grid (click near the typhoon)", 10, 20); return }
    const n = g.nlat * g.nlon, k = i * g.nlon + j, nt = g.nt;
    const ser = (arr, f) => { const o = []; for (let t = 0; t < nt; t++) { const v = arr[t * n + k]; o.push(v == null ? null : f ? f(t, v) : v) } return o };
    const wsp = ser(T.wind.u, (t, u) => { const v = T.wind.v[t * n + k]; return v == null ? null : Math.hypot(u, v) });
    const csp = ser(T.cur.u, (t, u) => { const v = T.cur.v[t * n + k]; return v == null ? null : Math.hypot(u, v) });
    const rows = [["Wind speed m/s", wsp, "#9fd0ff"], ["Sea-level pressure hPa", ser(T.sea.pressure), "#ffffff"], ["Wave height m", ser(T.sea.wave), "#4ad6ff"], ["Current speed m/s", csp, "#86e486"], ["Sea surface temperature °C", ser(T.sea.sst), "#ffa04a"], ["Sea surface height m (a guide to storm surge)", ser(T.sea.ssh), "#ff7ad9"]];
    const top = 22, rh = (H - top - 18) / rows.length, X = (t) => 8 + (W - 16) * t / (nt - 1);
    // いちばん近づく時刻（予測中心と今の位置から）
    let close = null;
    for (const s of T.storms) for (const p of [{ lat: s.now.lat, lon: s.now.lon, t: s.now.t }].concat(s.fpts)) { if (!p.t) continue; const d = angDeg(tyPick.lat, tyPick.lon, p.lat, p.lon); if (!close || d < close.d) close = { d, t: p.t } }
    if (close) { const tc = (close.t - g.t0) / 3600000; x.fillStyle = "rgba(255,60,60,.18)"; x.fillRect(X(Math.max(0, tc - 3)), top, X(Math.min(nt - 1, tc + 3)) - X(Math.max(0, tc - 3)), H - top - 18) }
    rows.forEach((r, ri) => {
      const y0 = top + ri * rh, vals = r[1].filter((v) => v != null);
      x.fillStyle = "#cfd8e3"; x.fillText(r[0], 10, y0 + 11);
      if (!vals.length) { x.fillStyle = "#667"; x.fillText(" (no value, e.g. on land)", 150, y0 + 11); return }
      let lo = Math.min(...vals), hi = Math.max(...vals); if (hi - lo < 1e-6) { hi += .5; lo -= .5 }
      x.fillStyle = "#8899aa"; x.fillText(lo.toFixed(1) + "–" + hi.toFixed(1), W - 80, y0 + 11);
      x.strokeStyle = r[2]; x.lineWidth = 1.6; x.beginPath(); let st = false;
      r[1].forEach((v, t) => { if (v == null) { st = false; return } const y = y0 + rh - 4 - (rh - 16) * (v - lo) / (hi - lo); if (!st) { x.moveTo(X(t), y); st = true } else x.lineTo(X(t), y) }); x.stroke();
    });
    const tn = (simT - g.t0) / 3600000; if (tn >= 0 && tn <= nt - 1) { x.strokeStyle = "#ffd54a"; x.setLineDash([4, 3]); x.beginPath(); x.moveTo(X(tn), top); x.lineTo(X(tn), H - 18); x.stroke(); x.setLineDash([]) }
    x.fillStyle = "#9aa7b6"; x.fillText("3 days ago", 8, H - 4); x.fillText("Now", X(Math.max(0, Math.min(nt - 1, tn))) - 10, H - 4); x.fillText("3 days ahead", W - 40, H - 4);
    x.fillStyle = "#e8eef6"; x.fillText(fmtLL(tyPick.lat, tyPick.lon) + "  Closest to the typhoon's center: about " + (close ? Math.round(close.d * 111) + "km" : "--"), 8, 13);
  }
  function tyTick() {
    $x("tyMini").innerHTML = tyText();
    const show = T && T.active && on("lTY");
    if (show && $x("tyBox").dataset.closed !== "1") $x("tyBox").style.display = "block"; else if (!show) $x("tyBox").style.display = "none";
    if (!show) { FCFG.wind.box = BOX0.wind; FCFG.wind.boxP = BOX0.windP; return }
    $x("tyInfo").innerHTML = (T.demo ? "<b style='color:#ffb0a0'>Demo (not a real typhoon)</b><br>" : "") + tyText() + (T.notes && T.notes.length ? "<br><span class='dim'>" + T.notes.join(", ") + "</span>" : "");
    $x("tySrc").textContent = T.src || "";
    if (T.grid) { const g = T.grid; FCFG.wind.box = [g.lat0, g.lat0 + g.step * (g.nlat - 1), g.lon0, g.lon0 + g.step * (g.nlon - 1)]; FCFG.wind.boxP = .5 }
    if (!tyAuto) { tyAuto = true; if ($("lW") && !$("lW").checked) $("lW").click(); if ($("lO") && !$("lO").checked) $("lO").click() }
    if (clicked) { const key = clicked.lat + "," + clicked.lon; if (key !== tyPickKey) { tyPickKey = key; tyPick = { lat: clicked.lat, lon: clicked.lon } } }
    tyChart();
  }
  $x("tyX").onclick = () => { $x("tyBox").dataset.closed = "1"; $x("tyBox").style.display = "none" };
  $x("tyGo").onclick = () => { const s = T.storms && T.storms[0]; if (!s) return; vLat = s.now.lat; vLon = s.now.lon; dist = Math.min(dist, 2.2); try { setLive(true) } catch (e) { } };
  $x("tyAuto").onclick = () => { if ($("lW") && !$("lW").checked) $("lW").click(); if ($("lO") && !$("lO").checked) $("lO").click() };
  $x("lTY").onchange = () => { $x("tyBox").dataset.closed = ""; addGrids() };
  function reloadTy() {
    const s = document.createElement("script"); s.src = "/earth/earth_typhoon.js?t=" + Date.now();
    s.onload = () => { T = pubTy(window.EARTH_TYPHOON || { active: false }); addGrids(); s.remove() }; s.onerror = () => s.remove(); document.head.appendChild(s);
  }
  setInterval(reloadTy, 10 * 60000);
  // 本体の「台風：」の行も、この新しい情報に合わせる
  setInterval(() => { try { if (T && T.checked) tyTxt = (T.active ? "Typhoon mode: " + T.storms.map((s) => s.name).join(", ") : "Typhoons: none (JMA " + jst2(T.checked) + " checked)") } catch (e) { } }, 3000);

  // ---------- 描く（本体の frame から毎回呼ばれる） ----------
  window.EXTRA_DRAW = function (px, now) {
    gl.uniform1f(gl.getUniformLocation(PP, "soft"), 0);
    if (on("lPB")) { drawBuf(BUF.plates, gl.LINES); drawBuf(BUF.platePts, gl.POINTS) }
    if (on("lFT")) drawBuf(BUF.faults, gl.LINES);
    if (on("lQ") && on("lMO")) {
      const win = +$("qwin").value * 86400000, L = [], halo = [], pulse = .55 + .45 * Math.sin(now / 350);
      for (const q of quakes) {
        const age = simT - q[4]; if (age < 0 || age > win) continue;
        const r = relCached(q), col = QCOL[r.k], v = vec(q[1], q[0], 1.003), f = 1 - age / win, rec = age < 3600000;
        const sz = Math.max(3, Math.pow(q[2], 1.9) * .55) * (rec ? 1.4 : 1);
        L.push([v[0], v[1], v[2], sz, col[0], col[1], col[2], rec ? 1 : .35 + .6 * f]);
        if (r.k === "m") halo.push([v[0], v[1], v[2], sz * 2.2, 1, .3, 1, .45 * pulse]);
      }
      gl.uniform1f(gl.getUniformLocation(PP, "soft"), 1); drawPts(halo, gl.POINTS, px);
      gl.uniform1f(gl.getUniformLocation(PP, "soft"), 0); drawPts(L, gl.POINTS, px);
    }
    tyDraw(px);
  };
  setInterval(() => { try { if (on("lMO")) stats(); xsTick(); tyTick() } catch (e) { console.log("extra", e) } }, 1000);
  setInterval(() => { try { if (xsA && xsB && $x("xsBox").style.display !== "none") drawXS() } catch (e) { } }, 15000);
  $x("lMO").onchange = () => stats();
  $("qwin").addEventListener("change", () => { stats(); drawXS() });
  const src = $x("moStat"); if (src && G.src) src.title = G.src;
  // 試し用：アドレスの末尾 #xs=緯度,経度,緯度,経度 で断面図、#ty=緯度,経度 で台風の地点グラフを出す
  setTimeout(() => {
    const h = decodeURIComponent(location.hash || "");
    const m = h.match(/xs=([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+)/);
    if (m) { xsA = { lat: +m[1], lon: +m[2] }; xsB = { lat: +m[3], lon: +m[4] }; $x("xsBox").style.display = "block"; $x("xsMsg").textContent = ""; drawXS() }
    const oc = h.match(/oc=([-\d.]+),([-\d.]+)/);
    if (oc) {
      if ($("lO") && !$("lO").checked) $("lO").click(); vLat = +oc[1]; vLon = +oc[2]; dist = 3.2;
      setTimeout(() => { try { if (/warm/.test(h)) for (let i = 0; i < 160; i++) flowDraw("cur", true); const A = PART.cur; let g = 0, ss = 0, nn = 0; for (const p of A) { const u = fUV(FLOW.cur, p.la, p.lo); if (u && u[2].glob) g++; ss += p.s || 0; nn += p.n } console.log("WCDBG lO=" + $("lO").checked + " n=" + A.length + " glob=" + g + " meanS=" + (ss / Math.max(1, A.length)).toFixed(3) + " meanPts=" + (nn / Math.max(1, A.length)).toFixed(1) + " grids=" + (FLOW.cur ? FLOW.cur.grids.map((q) => q.step + (q.glob ? "g" : "")).join("/") : "none") + " gl=" + FGL.cur.n + " tick=" + flowTick) } catch (e) { console.log("WCDBG err " + e) } }, 12000);
    }
    const t = h.match(/ty=([-\d.]+),([-\d.]+)/);
    if (t) { tyPick = { lat: +t[1], lon: +t[2] }; tyPickKey = "hash"; vLat = +t[1]; vLon = +t[2]; dist = 2.0; tyChart() }
  }, 2500);
})();
