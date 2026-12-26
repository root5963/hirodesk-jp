/* 人工衛星・宇宙ごみビュー（地球を中心に、衛星約1.8万個を軌道計算して表示） */
(function () {
  if (typeof satellite === 'undefined' || !window.SATTLE) return;
  var S = satellite, M = Math, D2 = M.PI / 180, RE = 6378.137, TAU2 = M.PI * 2;
  var TSU = { latitude: 34.7303 * D2, longitude: 136.5086 * D2, height: 0.005 };
  var sats = [], B = { S: [], L: [], A: [], D: [] }, iss = null, parsing = false, done = false, rr = 0;
  var show = { L: true, A: true, D: true, S: true, track: true };
  var cam = { az: 0, el: 0.55, zoom: 1, init: false };
  var selSat = null, passes = [], lastV = null;
  var COL = { S: '#ffffff', L: '#59c8ff', A: '#7dff8f', D: '#ff6a3d' };
  var NAME = { S: 'Station (large crewed facility etc.)', L: 'Starlink (communication satellites)', A: 'Active satellite', D: 'Space debris (pieces from collisions and break-ups)' };
  var AZN = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  var $$ = function (id) { return document.getElementById(id); };

  function startParse() {
    if (parsing) return; parsing = true;
    var lines = window.SATTLE.split('\n'), i = 0;
    (function chunk() {
      var end = M.min(lines.length, i + 1500);
      for (; i < end; i++) {
        var p = lines[i].split('|'); if (p.length < 4) continue;
        try { sats.push({ c: p[0], n: p[1], a: p[2], b: p[3], rec: S.twoline2satrec(p[2], p[3]), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ok: false }); } catch (e) { }
      }
      if (i < lines.length) setTimeout(chunk, 0);
      else {
        B = { S: [], L: [], A: [], D: [] };
        sats.forEach(function (s) { B[s.c].push(s); });
        iss = B.S.filter(function (s) { return /^ISS/.test(s.n); })[0] || B.S[0];
        done = true; computePasses();
      }
    })();
  }

  function dateOf(j) { return new Date((j - 2440587.5) * 864e5); }
  function sunECI(j) {
    var E = helio('earth', j), sx = -E[0], sy = -E[1], sz = -E[2], eps = 23.4393 * D2;
    var v = [sx, sy * M.cos(eps) - sz * M.sin(eps), sy * M.sin(eps) + sz * M.cos(eps)], n = M.hypot(v[0], v[1], v[2]);
    return [v[0] / n, v[1] / n, v[2] / n];
  }
  function prop(s, d) {
    var pv = null; try { pv = S.propagate(s.rec, d); } catch (e) { }
    if (pv && pv.position && typeof pv.position.x === 'number' && !isNaN(pv.position.x)) {
      s.x = pv.position.x; s.y = pv.position.y; s.z = pv.position.z;
      if (pv.velocity) { s.vx = pv.velocity.x; s.vy = pv.velocity.y; s.vz = pv.velocity.z; }
      s.ok = true;
    } else s.ok = false;
    return s.ok;
  }
  function fmtT(d) { return d.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }

  function computePasses() {
    if (!iss) return;
    var t0 = dateOf(jd).getTime(), out = [], cur = null, tmp = { rec: iss.rec, x: 0, y: 0, z: 0 };
    var sun = sunECI(jd), sinLat = M.sin(TSU.latitude), cosLat = M.cos(TSU.latitude);
    for (var t = 0; t <= 48 * 3600; t += 30) {
      var d = new Date(t0 + t * 1000);
      if (!prop(tmp, d)) continue;
      var gm = S.gstime(d), pos = { x: tmp.x, y: tmp.y, z: tmp.z };
      var look = S.ecfToLookAngles(TSU, S.eciToEcf(pos, gm)), el = look.elevation / D2, az = look.azimuth / D2;
      if (el > 0) {
        var lam = TSU.longitude + gm, ob = [cosLat * M.cos(lam), cosLat * M.sin(lam), sinLat];
        var dark = (ob[0] * sun[0] + ob[1] * sun[1] + ob[2] * sun[2]) < -0.105;
        var ps = pos.x * sun[0] + pos.y * sun[1] + pos.z * sun[2], p2 = pos.x * pos.x + pos.y * pos.y + pos.z * pos.z;
        var lit = ps > 0 || (p2 - ps * ps) > RE * RE;
        if (!cur) cur = { start: d, azS: az, max: el, maxT: d, vis: false };
        cur.end = d; cur.azE = az;
        if (el > cur.max) { cur.max = el; cur.maxT = d; }
        if (el >= 10 && dark && lit) cur.vis = true;
      } else if (cur) { out.push(cur); cur = null; }
    }
    passes = out.filter(function (p) { return p.max >= 10; });
    updatePanel(true);
  }

  // ---- DOM ----
  var panel, card;
  function build() {
    panel = document.createElement('div'); panel.id = 'satpanel';
    panel.style.cssText = 'position:fixed;left:12px;top:128px;width:318px;max-height:calc(100vh - 150px);overflow:auto;background:rgba(10,16,30,.9);border:1px solid rgba(120,160,220,.35);border-radius:12px;padding:10px 12px;font:12.5px/1.6 "Yu Gothic UI",Meiryo,sans-serif;color:#dbe6ff;display:none;z-index:5';
    document.body.appendChild(panel);
    card = document.createElement('div'); card.id = 'satcard';
    card.style.cssText = 'position:fixed;right:12px;top:128px;width:270px;background:rgba(10,16,30,.92);border:1px solid rgba(120,160,220,.4);border-radius:12px;padding:10px 12px;font:12.5px/1.65 "Yu Gothic UI",Meiryo,sans-serif;color:#e6eeff;display:none;z-index:5';
    document.body.appendChild(card);if(typeof view!=="undefined"&&view==="sat")panel.style.display="block";
  }
  function legendBtn(k, label, n) {
    return '<button class="satT" data-k="' + k + '" style="margin:2px 3px 2px 0;padding:3px 8px;border-radius:14px;border:1px solid rgba(160,190,240,.4);background:' + (show[k] ? 'rgba(60,90,150,.55)' : 'rgba(30,36,52,.6)') + ';color:#e6eeff;cursor:pointer;font:inherit"><span style="color:' + COL[k] + '">●</span> ' + label + (n != null ? ' ' + n.toLocaleString() : '') + '</button>';
  }
  var lastHtmlSig = '';
  function updatePanel(force) {
    if (!panel) return;
    var m = window.SATMETA || { counts: {}, total: 0, fetched: '' }, c = m.counts || {};
    var h = '<div style="font-weight:700;font-size:14px">Satellites and space debris</div>';
    if (!done) h += '<div style="opacity:.8">Preparing orbits… ' + sats.length.toLocaleString() + ' / ' + (m.total || 0).toLocaleString() + '</div>';
    else h += '<div style="opacity:.85">Objects in the sky now, calculated from their orbits: about ' + sats.length.toLocaleString() + '.</div>';
    h += '<div style="margin-top:4px">' + legendBtn('L', 'Starlink', c.L) + legendBtn('A', 'Other satellites', c.A) + legendBtn('D', 'Space debris', c.D) + legendBtn('S', 'Stations', c.S)
      + '<button class="satT" data-k="track" style="margin:2px 0;padding:3px 8px;border-radius:14px;border:1px solid rgba(160,190,240,.4);background:' + (show.track ? 'rgba(60,90,150,.55)' : 'rgba(30,36,52,.6)') + ';color:#e6eeff;cursor:pointer;font:inherit">ISS path</button></div>';
    if (iss && iss.ok) {
      var gm = S.gstime(dateOf(jd)), g = S.eciToGeodetic({ x: iss.x, y: iss.y, z: iss.z }, gm);
      var lat = g.latitude / D2, lon = g.longitude / D2;
      h += '<div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(120,160,220,.25)"><b>ISS (International Space Station)</b><br>Now: ' + (lat >= 0 ? 'N ' + lat.toFixed(1) : 'S ' + (-lat).toFixed(1)) + '° ' + (lon >= 0 ? 'E ' + lon.toFixed(1) : 'W ' + (-lon).toFixed(1)) + '°  altitude about ' + M.round(g.height) + ' km  speed per second about ' + M.hypot(iss.vx, iss.vy, iss.vz).toFixed(1) + 'km</div>';
    }
    h += '<div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(120,160,220,.25)"><b>When the ISS passes over your area</b> (next 48 hours, at least 10° high)<br>';
    if (!passes.length) h += '<span style="opacity:.75">' + (done ? 'None' : 'Calculating…') + '</span>';
    passes.slice(0, 10).forEach(function (p) {
      h += '<div>' + (p.vis ? '<span style="color:#ffe27a">★ Visible</span>' : '<span style="opacity:.6">  Not visible</span>') + '  ' + fmtT(p.start) + '  highest ' + M.round(p.max) + '°  ' + AZN[M.round(p.azS / 45) % 8] + '→' + AZN[M.round(p.azE / 45) % 8] + '</div>';
    });
    h += '<div style="opacity:.7;margin-top:2px">★ = a pass you are likely to see with your own eyes: dark sky, ISS in sunlight.</div></div>';
    h += '<div style="opacity:.65;margin-top:8px;font-size:11.5px">Orbit data: CelesTrak (fetched ' + (m.fetched || '') + ') / Calculation: SGP4. The debris shown is a sample of well-known groups of pieces made by collisions and break-ups (about ' + (c.D || 0).toLocaleString() + '), not all of it (more than about 30,000 pieces). When time runs fast, satellites seem to jump.</div>';
    var sig = h.length + '|' + (done ? 1 : 0) + '|' + passes.length;
    panel.innerHTML = h;
    panel.querySelectorAll('.satT').forEach(function (b) { b.onclick = function () { show[b.dataset.k] = !show[b.dataset.k]; updatePanel(true); }; });
  }

  function cardUpdate() {
    if (!card) return;
    if (view !== 'sat' || !selSat) { card.style.display = 'none'; return; }
    var s = selSat; card.style.display = 'block';
    var gm = S.gstime(dateOf(jd)), g = S.eciToGeodetic({ x: s.x, y: s.y, z: s.z }, gm);
    var lat = g.latitude / D2, lon = g.longitude / D2, per = TAU2 / s.rec.no, inc = s.rec.inclo / D2;
    card.innerHTML = '<div style="display:flex;justify-content:space-between"><b style="font-size:14px">' + s.n + '</b><span id="satx" style="cursor:pointer;opacity:.7">×</span></div>'
      + '<div style="color:' + COL[s.c] + '">' + NAME[s.c] + '</div>'
      + '<div>NORAD number: ' + s.a.substr(2, 5).trim() + '</div>'
      + '<div>Altitude: about ' + M.round(g.height) + ' km</div>'
      + '<div>Speed per second: about ' + M.hypot(s.vx, s.vy, s.vz).toFixed(2) + ' km</div>'
      + '<div>Position directly below: ' + (lat >= 0 ? 'N ' : 'S ') + M.abs(lat).toFixed(1) + '°  ' + (lon >= 0 ? 'E ' : 'W ') + M.abs(lon).toFixed(1) + '°</div>'
      + '<div>One orbit: about ' + per.toFixed(1) + ' min  tilt of orbit: ' + inc.toFixed(1) + '°</div>'
      + '<div style="opacity:.65;font-size:11.5px">White line = this satellite\'s orbit (about one orbit before and after)</div>';
    var x = $$('satx'); if (x) x.onclick = function () { selSat = null; };
  }

  // ---- 描画 ----
  function basis() {
    var sa = M.sin(cam.az), ca = M.cos(cam.az), se = M.sin(cam.el), ce = M.cos(cam.el);
    return { r: [-sa, ca, 0], u: [-se * ca, -se * sa, ce], f: [ce * ca, ce * sa, se] };
  }
  function proj(V, x, y, z) { // km -> view (Re units)
    var X = x / RE, Y = y / RE, Z = z / RE;
    return [X * V.r[0] + Y * V.r[1] + Z * V.r[2], X * V.u[0] + Y * V.u[1] + Z * V.u[2], X * V.f[0] + Y * V.f[1] + Z * V.f[2]];
  }
  function trace(g, s, back, fwd, n, col, V, cx, cy, k, d0) {
    var tmp = { rec: s.rec, x: 0, y: 0, z: 0 }, pen = false;
    g.strokeStyle = col; g.lineWidth = 1.3; g.beginPath();
    for (var i = 0; i <= n; i++) {
      var mins = -back + (back + fwd) * i / n, d = new Date(d0.getTime() + mins * 60000);
      if (!prop(tmp, d)) { pen = false; continue; }
      var v = proj(V, tmp.x, tmp.y, tmp.z);
      if (v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1) { pen = false; continue; }
      var px = cx + k * v[0], py = cy - k * v[1];
      if (!pen) { g.moveTo(px, py); pen = true; } else g.lineTo(px, py);
    }
    g.stroke();
  }

  window.drawSat = function (tm) {
    if (!panel) build();
    if (!parsing) startParse();
    hits.length = 0;
    var g = ctx, date = dateOf(jd), gm = S.gstime(date);
    g.fillStyle = '#02030a'; g.fillRect(0, 0, W, H);
    var cx = W / 2 + 120, cy = H / 2 + 14, k = M.min(W - 420, H - 120) * 0.5 / 1.6 * cam.zoom;
    if (k < 20) k = 20;
    if (!cam.init) { cam.az = gm + TSU.longitude; cam.el = 0.55; cam.init = true; }
    var V = basis(), sun = sunECI(jd), L = [sun[0] * V.r[0] + sun[1] * V.r[1] + sun[2] * V.r[2], sun[0] * V.u[0] + sun[1] * V.u[1] + sun[2] * V.u[2], sun[0] * V.f[0] + sun[1] * V.f[1] + sun[2] * V.f[2]];
    lastV = { V: V, cx: cx, cy: cy, k: k };
    // 大気のにじみ
    var halo = g.createRadialGradient(cx, cy, k * 0.98, cx, cy, k * 1.12); halo.addColorStop(0, 'rgba(90,150,255,.45)'); halo.addColorStop(1, 'rgba(90,150,255,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, k * 1.12, 0, TAU2); g.fill();
    // 静止衛星の高さの輪
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.beginPath();
    var pen = false;
    for (var a = 0; a <= 180; a++) {
      var th = a / 180 * TAU2, v = proj(V, 42164 * M.cos(th), 42164 * M.sin(th), 0);
      if (v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1) { pen = false; continue; }
      var px = cx + k * v[0], py = cy - k * v[1];
      if (!pen) { g.moveTo(px, py); pen = true; } else g.lineTo(px, py);
    }
    g.stroke();
    // 地球
    if (typeof TX !== 'undefined' && TX.earth && k < 800) sphere(g, cx, cy, k, TX.earth, L, [V.r[2], V.u[2], V.f[2]], [V.r[0], V.u[0], V.f[0]], [V.r[1], V.u[1], V.f[1]], -gm, [60, 110, 190]);
    else { g.fillStyle = '#2a4e8a'; g.beginPath(); g.arc(cx, cy, k, 0, TAU2); g.fill(); }
    // この地域
    var lam = TSU.longitude + gm, tv = proj(V, M.cos(TSU.latitude) * M.cos(lam) * RE, M.cos(TSU.latitude) * M.sin(lam) * RE, M.sin(TSU.latitude) * RE);
    if (tv[2] > 0) { var tx = cx + k * tv[0], ty = cy - k * tv[1]; g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(tx, ty, 3.5, 0, TAU2); g.fill(); g.font = '600 12px "Yu Gothic UI",Meiryo,sans-serif'; g.fillStyle = '#ffe9a0'; g.fillText('Your area', tx + 7, ty + 4); }
    // 衛星の位置を少しずつ更新
    if (done) {
      var n = sats.length, batch = 2200, i;
      for (i = 0; i < batch; i++) { prop(sats[rr], date); rr = (rr + 1) % n; }
      B.S.forEach(function (s) { prop(s, date); });
      if (selSat) prop(selSat, date);
      // 点
      var cats = ['D', 'L', 'A'], sz = { D: 1.9, L: 1.7, A: 2.2 };
      cats.forEach(function (c) {
        if (!show[c]) return; var arr = B[c], z = sz[c];
        g.fillStyle = COL[c];
        for (var j = 0; j < arr.length; j++) {
          var s = arr[j]; if (!s.ok) continue;
          var X = s.x / RE, Y = s.y / RE, Z = s.z / RE;
          var vx = X * V.r[0] + Y * V.r[1] + Z * V.r[2], vy = X * V.u[0] + Y * V.u[1] + Z * V.u[2], vz = X * V.f[0] + Y * V.f[1] + Z * V.f[2];
          if (vz < 0 && vx * vx + vy * vy < 1) continue;
          var px = cx + k * vx, py = cy - k * vy; if (px < -5 || px > W + 5 || py < -5 || py > H + 5) continue;
          g.fillRect(px - z / 2, py - z / 2, z, z);
        }
      });
    }
    // ISSの軌跡と選択衛星の軌道
    if (done && iss && iss.ok && show.track) trace(g, iss, 20, 70, 90, 'rgba(255,255,255,.75)', V, cx, cy, k, date);
    if (done && selSat && selSat.ok && selSat !== iss) { var per = TAU2 / selSat.rec.no; trace(g, selSat, per * 0.5, per * 0.5, 120, 'rgba(255,255,255,.85)', V, cx, cy, k, date); }
    // ステーション
    if (done && show.S) {
      g.font = '600 12px "Yu Gothic UI",Meiryo,sans-serif';
      B.S.forEach(function (s) {
        if (!s.ok) return; var v = proj(V, s.x, s.y, s.z);
        if (v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1) return;
        var px = cx + k * v[0], py = cy - k * v[1], isI = (s === iss);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, isI ? 4 : 3, 0, TAU2); g.fill();
        if (isI) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(px, py, 9, 0, TAU2); g.stroke(); g.fillText('ISS', px + 12, py + 4); }
        else if (k > 230) g.fillText(s.n.replace(/\s*\(.*\)$/, ''), px + 7, py + 4);
      });
    }
    if (selSat && selSat.ok) {
      var sv = proj(V, selSat.x, selSat.y, selSat.z), sx2 = cx + k * sv[0], sy2 = cy - k * sv[1];
      g.strokeStyle = '#ffe27a'; g.lineWidth = 1.6; g.beginPath(); g.arc(sx2, sy2, 8, 0, TAU2); g.stroke();
      g.fillStyle = '#ffe27a'; g.font = '600 12px "Yu Gothic UI",Meiryo,sans-serif'; g.fillText(selSat.n, sx2 + 12, sy2 + 4);
    }
    g.lineWidth = 1;
  };

  // ---- 操作 ----
  function pickAt(mx, my) {
    if (!lastV || !done) return;
    var V = lastV.V, best = null, bd = 100;
    ['S', 'A', 'L', 'D'].forEach(function (c) {
      if (!show[c]) return;
      B[c].forEach(function (s) {
        if (!s.ok) return; var v = proj(V, s.x, s.y, s.z);
        if (v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1) return;
        var dx = lastV.cx + lastV.k * v[0] - mx, dy = lastV.cy - lastV.k * v[1] - my, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = s; }
      });
    });
    selSat = best;
  }
  var dr = null;
  function setup() {
    var c = $$('c'); if (!c) return;
    c.addEventListener('pointerdown', function (e) { if (view !== 'sat') return; dr = { x: e.clientX, y: e.clientY, m: 0 }; });
    c.addEventListener('pointermove', function (e) { if (view !== 'sat' || !dr) return; var dx = e.clientX - dr.x, dy = e.clientY - dr.y; dr.m += M.abs(dx) + M.abs(dy); dr.x = e.clientX; dr.y = e.clientY; cam.az -= dx * 0.006; cam.el = M.max(-1.5, M.min(1.5, cam.el + dy * 0.006)); });
    c.addEventListener('pointerup', function (e) { if (view !== 'sat' || !dr) return; var moved = dr.m; dr = null; if (moved < 6) pickAt(e.clientX, e.clientY); });
    c.addEventListener('wheel', function (e) { if (view !== 'sat') return; e.preventDefault(); cam.zoom = M.max(0.17, M.min(2.6, cam.zoom * M.exp(-e.deltaY * 0.0012))); }, { passive: false });
    var b = document.createElement('button'); b.id = 'vSat'; b.textContent = 'Satellites';
    var vm = $$('vMoon'); vm.parentNode.insertBefore(b, vm.nextSibling);
    b.onclick = function () { view = 'sat'; sel = null; $$('card').style.display = 'none'; realtime = true; playing = false; window.SPAN = null; cam.init = false; selSat = null; var szp = new URLSearchParams(location.search).get("satzoom"); if (szp) cam.zoom = +szp; ui(); if (!parsing) startParse(); else computePasses(); };
    var _u = ui;
    ui = function () {
      _u(); var on = view === 'sat'; b.classList.toggle('on', on);
      if (panel) panel.style.display = on ? 'block' : 'none'; if (!on && card) card.style.display = 'none';
      if (on) { $$('help').textContent = 'Drag: turn the Earth  Wheel: zoom  Click a satellite: details  Press "Now" at the top right to return to the current sky'; }
      var ex = $$('sunlist'); if (ex && on) ex.style.display = 'none';
    };
    setInterval(function () { if (view === 'sat') { cardUpdate(); if (done) updatePanel(); } }, 700);
    if (new URLSearchParams(location.search).get('view') === 'sat') setTimeout(function () { b.onclick(); }, 400);
  }
  if (document.readyState === 'complete') setTimeout(setup, 300); else addEventListener('load', function () { setTimeout(setup, 300); });
})();
