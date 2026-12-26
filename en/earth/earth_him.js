//  ・過去のひまわり（赤外）のコマを読み込み、なめらかにつないでアニメーションで流す
//  ・最後の1時間の雲の動きから「流れ」を計算し、そのまま3時間先まで雲を動かして予測として続けて流す
//  本体（earth_surface.html）の gl, PE, himT, himOK, loadHim, setLive, simT, speed を使う。
(function () {
  "use strict";
  const $h = (id) => document.getElementById(id);
  const GIBS = "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&CRS=EPSG:4326&BBOX=-60,80,60,200&WIDTH=1024&HEIGHT=1024&FORMAT=image/png&TRANSPARENT=TRUE&LAYERS=Himawari_AHI_Band13_Clean_Infrared&TIME=";
  const GW = 512;            // 動きを調べる画像の大きさ（1 画素 ≒ 26km）
  const FC_H = 3;            // 予測する長さ（時間）

  // ---------- 画面 ----------
  const css = document.createElement("style");
  css.textContent = `#hmBox{left:50%;transform:translateX(-50%);bottom:112px;width:600px;display:none}
  #hmBox select{background:#1b2230;color:#e8eef6;border:1px solid #3a4a62;border-radius:6px;padding:2px 4px}
  #hmBox button{background:#22324a;color:#e8eef6;border:1px solid #3d5a80;border-radius:6px;padding:4px 10px;cursor:pointer}
  #hmBox button:hover{background:#2c4466}
  #hmTime{font-size:18px;font-weight:bold;margin:4px 0}
  #hmBar{position:relative;height:8px;border-radius:4px;background:#2a3446;margin:6px 0 2px}
  #hmBar i{position:absolute;top:0;bottom:0;border-radius:4px}`;
  document.head.appendChild(css);
  const box = document.createElement("div");
  box.className = "xbox"; box.id = "hmBox";
  box.innerHTML = `<span class="x" id="hmX">×</span><h3>Moving clouds (Himawari-9, infrared)</h3>
  Period <select id="hmR"><option value="3,10">3 hours (every 10 min)</option><option value="6,10" selected>6 hours (every 10 min)</option><option value="12,20">12 hours (every 20 min)</option><option value="24,30">24 hours (every 30 min)</option><option value="72,60">3 days (every hour)</option></select>
  Speed <select id="hmS"><option value="0.15">Very fast</option><option value="0.3">Fast</option><option value="0.6" selected>Normal</option><option value="1.2">Slow</option></select>
  <button id="hmLoad">Load and play</button> <button id="hmPlay">Stop</button>
  <label style="display:block"><input type="checkbox" id="hmF" checked>Then play the "next 3 hours" estimate too</label>
  <label style="display:block"><input type="checkbox" id="hmSync" checked>Match the sunlight, wind and currents to the same time</label>
  <div id="hmBar"><i id="hmBarObs" style="left:0;background:#4a7bd0"></i><i id="hmBarFc" style="background:#c9783a"></i></div>
  <input type="range" id="hmPos" min="0" max="1000" value="0" style="width:100%">
  <div id="hmTime"></div><div id="hmMsg" class="dim"></div>
  <div class="dim" style="font-size:11px;line-height:1.5">Blue = observed (Himawari images in order, blended smoothly between frames)  Orange = estimate (a rough guide: we work out the flow from the last hour of clouds and move them the same way for 3 hours. Clouds growing or fading are not calculated)<br>Data: NASA GIBS (JMA Himawari-9, infrared band 13). Our server also saves them every 10 minutes.</div>`;
  document.body.appendChild(box);
  const xp = $h("xPanel");
  const openB = document.createElement("button");
  openB.id = "hmB"; openB.textContent = "Play cloud movement (Himawari)";
  openB.title = "Plays past Himawari clouds as an animation and estimates how they will move over the next 3 hours";
  if (xp) xp.appendChild(openB); else document.body.appendChild(openB);

  // ---------- 状態 ----------
  let FR = [];               // {t, tex, g(Uint8 gray GW*GW)}
  let flowTex = null, flowInfo = "";
  let ACT = false, playing = false, pos = 0, lastT = 0, loading = false, stepMin = 10;
  const fcSteps = () => ($h("hmF").checked && flowTex ? Math.round(FC_H * 60 / stepMin) : 0);
  const maxPos = () => Math.max(0, FR.length - 1 + fcSteps());

  function jst(t) { const d = new Date(t + 9 * 3600000), p = (n) => String(n).padStart(2, "0"); return (d.getUTCMonth() + 1) + "/" + d.getUTCDate() + " " + p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) }
  function latestT() {
    try { if (himOK && himT) return new Date(himT).getTime() } catch (e) { }
    const n = Date.now() - 30 * 60000; return n - n % 600000;
  }
  function gray(bm) {
    const c = document.createElement("canvas"); c.width = c.height = GW;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(bm, 0, 0, GW, GW);
    const d = x.getImageData(0, 0, GW, GW).data, g = new Uint8Array(GW * GW);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = d[j + 3] < 30 ? 0 : (d[j] + d[j + 1] + d[j + 2]) / 3;
    return g;
  }
  function mkTex(src, w, h, data) {
    const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, tx);
    if (data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D) }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, data ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
    return tx;
  }
  async function fetchFrame(t) {
    const ts = new Date(t).toISOString().slice(0, 16) + ":00Z";
    for (let k = 0; k < 2; k++) {
      try {
        const r = await fetch(GIBS + ts, { cache: "force-cache" }); if (!r.ok) continue;
        const b = await r.blob(); if (b.size < 30000) return null;
        const bm = await createImageBitmap(b, { resizeWidth: 768, resizeHeight: 768, resizeQuality: "high" });
        const g = gray(bm), tex = mkTex(bm); bm.close && bm.close();
        return { t, tex, g };
      } catch (e) { }
    }
    return null;
  }

  // ---------- 雲の動き（ブロックの照合で 1 時間あたりの移動を求める） ----------
  function flowFrom(A, B, dtH) {
    const BS = 16, N = GW / BS, R = 10, vx = new Float32Array(N * N), vy = new Float32Array(N * N), cf = new Float32Array(N * N);
    for (let by = 0; by < N; by++) for (let bx = 0; bx < N; bx++) {
      const x0 = bx * BS, y0 = by * BS; let s = 0, s2 = 0, n = 0;
      for (let j = 0; j < BS; j += 2) for (let i = 0; i < BS; i += 2) { const v = A[(y0 + j) * GW + x0 + i]; s += v; s2 += v * v; n++ }
      const m = s / n, va = s2 / n - m * m, k = by * N + bx;
      if (va < 60 || m < 70) continue;                 // 模様のない所・雲のない所は後で周りから埋める
      let best = 1e18, bdx = 0, bdy = 0, sum = 0, cnt = 0;
      for (let dy = -R; dy <= R; dy++) {
        if (y0 + dy < 0 || y0 + dy + BS > GW) continue;
        for (let dx = -R; dx <= R; dx++) {
          if (x0 + dx < 0 || x0 + dx + BS > GW) continue;
          let sad = 0;
          for (let j = 0; j < BS; j += 2) { const ra = (y0 + j) * GW + x0, rb = (y0 + j + dy) * GW + x0 + dx; for (let i = 0; i < BS; i += 2) sad += Math.abs(A[ra + i] - B[rb + i]) }
          sad += (dx * dx + dy * dy) * 6;               // 同じくらいなら小さい動きを選ぶ
          sum += sad; cnt++;
          if (sad < best) { best = sad; bdx = dx; bdy = dy }
        }
      }
      if (!cnt) continue;
      const contrast = (sum / cnt - best) / (sum / cnt + 1);   // はっきり一つに決まったか
      if (contrast < .12) continue;
      vx[k] = bdx; vy[k] = bdy; cf[k] = contrast * Math.min(1, va / 400);
    }
    // ならす（信頼度つきの平均を数回）
    let X = vx, Y = vy, C = cf;
    for (let it = 0; it < 8; it++) {
      const X2 = new Float32Array(N * N), Y2 = new Float32Array(N * N), C2 = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let sx = 0, sy = 0, sw = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const yy = y + j, xx = x + i; if (yy < 0 || xx < 0 || yy >= N || xx >= N) continue;
          const w = C[yy * N + xx] * (i || j ? .6 : 1.4); sx += X[yy * N + xx] * w; sy += Y[yy * N + xx] * w; sw += w;
        }
        const k = y * N + x; if (sw > 1e-6) { X2[k] = sx / sw; Y2[k] = sy / sw; C2[k] = Math.max(C[k], sw / 9 * .8) }
      }
      X = X2; Y = Y2; C = C2;
    }
    const data = new Uint8Array(N * N * 4); let vmax = 0, used = 0;
    for (let k = 0; k < N * N; k++) {
      const u = X[k] / GW / dtH, v = Y[k] / GW / dtH;     // 画像の幅＝1 として、1 時間あたり
      vmax = Math.max(vmax, Math.hypot(X[k], Y[k]) / dtH); if (cf[k] > 0) used++;
      data[k * 4] = Math.max(0, Math.min(255, Math.round((.5 + u / .06) * 255)));
      data[k * 4 + 1] = Math.max(0, Math.min(255, Math.round((.5 + v / .06) * 255)));
      data[k * 4 + 2] = 0; data[k * 4 + 3] = 255;
    }
    if (flowTex) gl.deleteTexture(flowTex);
    flowTex = mkTex(null, N, N, data);
    flowInfo = "Cloud movement measured at " + used + " points (fastest: about " + Math.round(vmax * 120 / GW * 111) + " km/h)";
  }

  // ---------- 読み込み ----------
  async function loadAll() {
    if (loading) return; loading = true; playing = false;
    const [hrs, st] = $h("hmR").value.split(",").map(Number); stepMin = st;
    const end = latestT(), n = Math.round(hrs * 60 / st) + 1, times = [];
    for (let k = n - 1; k >= 0; k--) times.push(end - k * st * 60000);
    // 予測用に、最後の 1 時間前のコマも必ず読む（間隔が 1 時間より長いときは 1 時間前を足す）
    const extra = st > 60 || st === 60 ? [] : [];
    for (const f of FR) gl.deleteTexture(f.tex); FR = [];
    if (flowTex) { gl.deleteTexture(flowTex); flowTex = null }
    const got = new Array(times.length); let done = 0, ok = 0;
    $h("hmMsg").textContent = "Loading 0/" + times.length;
    let next = 0;
    async function worker() { while (next < times.length) { const i = next++; got[i] = await fetchFrame(times[i]); done++; if (got[i]) ok++; $h("hmMsg").textContent = "Loading " + done + "/" + times.length } }
    await Promise.all([worker(), worker(), worker(), worker()]);
    FR = got.filter(Boolean);
    let fcNote = "";
    if (FR.length >= 2) {
      const last = FR[FR.length - 1];
      let prev = null;                                   // 最後のコマの 50〜90 分前のコマ
      for (const f of FR) { const d = (last.t - f.t) / 60000; if (d >= 50 && d <= 90) { prev = f; break } }
      if (!prev && st < 60) { const t1 = last.t - 60 * 60000; prev = FR.find((f) => f.t === t1) || null }
      if (!prev) { const p2 = await fetchFrame(last.t - 60 * 60000); if (p2) { prev = p2; gl.deleteTexture(p2.tex) } }
      if (prev) { flowFrom(prev.g, last.g, (last.t - prev.t) / 3600000); fcNote = "  " + flowInfo }
    }
    for (const f of FR) f.g = null;
    loading = false;
    if (!FR.length) { $h("hmMsg").textContent = "Could not load (please check your connection)"; return }
    $h("hmMsg").textContent = "Observed " + FR.length + " frames (" + jst(FR[0].t) + "–" + jst(FR[FR.length - 1].t) + ")" + fcNote;
    pos = 0; ACT = true; playing = true; lastT = performance.now(); $h("hmPlay").textContent = "Stop";
    if ($h("hmSync").checked) { try { setLive(false); speed = 0 } catch (e) { } }
  }

  function stopAll() {
    ACT = false; playing = false;
    for (const f of FR) gl.deleteTexture(f.tex); FR = [];
    if (flowTex) { gl.deleteTexture(flowTex); flowTex = null }
    try { loadHim() } catch (e) { }
    try { if ($h("hmSync").checked) setLive(true) } catch (e) { }
  }

  // ---------- 本体の描画から毎回呼ばれる ----------
  window.HIM_BIND = function (gl_, P) {
    const u = (n) => gl_.getUniformLocation(P, n);
    gl_.uniform1i(u("him2"), 5); gl_.uniform1i(u("flowT"), 6);
    if (!ACT || !FR.length) { gl_.uniform1f(u("himMix"), 0); gl_.uniform1f(u("useFc"), 0); return }
    const now = performance.now(), per = +$h("hmS").value * 1000, mp = maxPos();
    if (playing) { pos += (now - lastT) / per; if (pos > mp + 1.5) pos = 0 }      // 最後で少し止まってから最初へ
    lastT = now;
    const p = Math.min(pos, mp), nObs = FR.length - 1;
    let A, B, mix = 0, fc = 0, t;
    if (p <= nObs) { const i = Math.floor(p), f = p - i; A = FR[i]; B = FR[Math.min(nObs, i + 1)]; mix = f; t = A.t + (B.t - A.t) * f }
    else { A = B = FR[nObs]; fc = (p - nObs) * stepMin / 60; t = A.t + fc * 3600000 }
    gl_.activeTexture(gl_.TEXTURE3); gl_.bindTexture(gl_.TEXTURE_2D, A.tex);
    gl_.activeTexture(gl_.TEXTURE5); gl_.bindTexture(gl_.TEXTURE_2D, B.tex);
    gl_.activeTexture(gl_.TEXTURE6); gl_.bindTexture(gl_.TEXTURE_2D, flowTex);
    gl_.activeTexture(gl_.TEXTURE0);
    gl_.uniform1f(u("himMix"), mix); gl_.uniform1f(u("useFc"), fc > 0 && flowTex ? 1 : 0); gl_.uniform1f(u("fcT"), fc);
    gl_.uniform1f(u("useHim"), 1);
    if ($h("hmSync").checked) { try { simT = t } catch (e) { } }
    // 表示
    if (!(now % 3 < 1) || true) {
      const lab = fc > 0 ? "Estimate +" + Math.floor(fc) + " h" + String(Math.round((fc % 1) * 60)).padStart(2, "0") + " min" : "Observed";
      $h("hmTime").innerHTML = jst(t) + "  <span style='color:" + (fc > 0 ? "#ffb37a" : "#8fb8ff") + "'>" + lab + "</span>";
      if (document.activeElement !== $h("hmPos")) $h("hmPos").value = Math.round(1000 * p / Math.max(1, mp));
      const of = 100 * nObs / Math.max(1, mp);
      $h("hmBarObs").style.width = of + "%"; $h("hmBarFc").style.left = of + "%"; $h("hmBarFc").style.width = (100 - of) + "%";
    }
  };

  // ---------- 操作 ----------
  openB.onclick = () => { box.style.display = "block"; if (!ACT) loadAll() };
  $h("hmX").onclick = () => { box.style.display = "none"; stopAll() };
  $h("hmLoad").onclick = () => loadAll();
  $h("hmR").onchange = () => loadAll();
  $h("hmPlay").onclick = () => { if (!ACT) { loadAll(); return } playing = !playing; lastT = performance.now(); $h("hmPlay").textContent = playing ? "Stop" : "Play" };
  $h("hmPos").oninput = () => { if (!ACT) return; playing = false; $h("hmPlay").textContent = "Play"; pos = +$h("hmPos").value / 1000 * maxPos() };
  $h("hmSync").onchange = () => { try { if ($h("hmSync").checked && ACT) { setLive(false); speed = 0 } else setLive(true) } catch (e) { } };
  // 試し用：アドレスの末尾 #him=位置(0〜1) で、読み込んでその位置で止める
  setTimeout(() => {
    const m = decodeURIComponent(location.hash || "").match(/him=([\d.]+)/);
    if (m) { box.style.display = "block"; loadAll().then(() => { playing = false; pos = +m[1] * maxPos(); try { vLat = 30; vLon = 135; dist = 2.6 } catch (e) { } }) }
  }, 3000);
})();
