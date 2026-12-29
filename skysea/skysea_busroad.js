// 空と海：バスを道の上に置く。道の線は「国土地理院最適化ベクトルタイル」を画面が直接読む。読めない時は届いた位置のまま
//   ・届いた位置（約30秒ごと）を、いちばん合う道（地理院の道路中心線・拡大16）の上に置く。駅の構内や線路にずれた位置も70m以内の道へ
//   ・前の位置から次の位置へは、道のつながりをたどって走る（建物や線路の上をまっすぐ横切らない）
//   ・道の形が読めない所（海外など）は null を返し、今までの置き方になる。止める: アドレスに ?busroad=0
(function () {
  "use strict";
  var W0 = window, C = W0.SkyCore; if (!C) return;
  try { if (/[?&]busroad=0/.test(location.search)) return; } catch (e) { }
  function rd(b, o) { var r = 0, s = 0, x; do { x = b[o.i++]; r += (x & 0x7f) * Math.pow(2, s); s += 7; } while (x >= 0x80); return r; }
  function each(b, from, to, fn) {
    var o = { i: from };
    while (o.i < to) {
      var k = rd(b, o), f = Math.floor(k / 8), t = k & 7, v = null, s = 0, e = 0;
      if (t === 0) v = rd(b, o);
      else if (t === 2) { var n = rd(b, o); s = o.i; e = o.i + n; o.i = e; }
      else if (t === 5) { s = o.i; o.i += 4; }
      else if (t === 1) { s = o.i; o.i += 8; }
      else return;
      fn(f, t, v, s, e);
    }
  }
  var td = new TextDecoder("utf-8");
  function strv(b, s, e) {
    var out = null;
    each(b, s, e, function (f, t, v, s2, e2) { if (f === 1) out = td.decode(b.subarray(s2, e2)); else if (t === 0 && out === null) out = v; });
    return out;
  }
  function packed(b, s, e) { var o = { i: s }, a = []; while (o.i < e) a.push(rd(b, o)); return a; }
  function decodeTile(buf, z, tx, ty) {
    var b = new Uint8Array(buf), lines = [], n = Math.pow(2, z);
    each(b, 0, b.length, function (f, t, v, s, e) {
      if (f !== 3) return;
      var name = null, keys = [], vals = [], feats = [], ext = 4096;
      each(b, s, e, function (f2, t2, v2, s2, e2) {
        if (f2 === 1) name = td.decode(b.subarray(s2, e2));
        else if (f2 === 3) keys.push(td.decode(b.subarray(s2, e2)));
        else if (f2 === 4) vals.push(strv(b, s2, e2));
        else if (f2 === 2) feats.push([s2, e2]);
        else if (f2 === 5) ext = v2;
      });
      if (name !== "RdCL") return;
      feats.forEach(function (fe) {
        var tags = {}, geom = null, gt = 0;
        each(b, fe[0], fe[1], function (f3, t3, v3, s3, e3) {
          if (f3 === 2) { var tg = packed(b, s3, e3); for (var a = 0; a + 1 < tg.length; a += 2) tags[keys[tg[a]]] = vals[tg[a + 1]]; }
          else if (f3 === 3) gt = v3;
          else if (f3 === 4) geom = packed(b, s3, e3);
        });
        if (gt !== 2 || !geom) return;
        var cx = 0, cy = 0, i = 0, cur = null, info = { c: tags.vt_rdctg || "", w: tags.vt_rnkwidth || "", toll: tags.vt_tollsect || "" };
        while (i < geom.length) {
          var cmd = geom[i] & 7, cnt = geom[i] >> 3; i++;
          if (cmd === 7) continue;
          for (var k = 0; k < cnt; k++) {
            var dx = (geom[i] >> 1) ^ -(geom[i] & 1), dy = (geom[i + 1] >> 1) ^ -(geom[i + 1] & 1); i += 2;
            cx += dx; cy += dy;
            if (cmd === 1) { if (cur && cur.length >= 4) lines.push({ i: info, p: new Float64Array(cur) }); cur = []; }
            cur.push((tx + cx / ext) / n, (ty + cy / ext) / n);
          }
        }
        if (cur && cur.length >= 4) lines.push({ i: info, p: new Float64Array(cur) });
      });
    });
    return lines;
  }
  var tiles = {}, tileOrder = [], tileBusy = 0;
  function tileKey(z, x, y) { return z + "/" + x + "/" + y; }
  function getTile(z, x, y) {
    var k = tileKey(z, x, y), t = tiles[k];
    if (t) return t;
    if (tileBusy >= 6) return null;
    t = tiles[k] = { ok: false, lines: [] }; tileOrder.push(k); tileBusy++;
    fetch("https://cyberjapandata.gsi.go.jp/xyz/optimal_bvmap-v1/" + k + ".pbf").then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); })
      .then(function (ab) { t.lines = decodeTile(ab, z, x, y); t.ok = true; })
      .catch(function () { t.ok = true; t.err = true; })
      .then(function () { tileBusy--; C.redraw(); });
    while (tileOrder.length > 160) { var old = tileOrder.shift(); delete tiles[old]; }
    return t;
  }
  var Z = 16, N = 65536, EARTH = 40075016.7, CELL = 1.5e-6;   // CELL＝約50m
  var X, Y, AD, SA, SB, SW, GR, ND, ENDS, LOADED, nT;
  function reset() { X = []; Y = []; AD = []; SA = []; SB = []; SW = []; GR = {}; ND = {}; ENDS = []; LOADED = {}; nT = 0; }
  reset();
  function wx(lon) { return (lon + 180) / 360; }
  function wy(lat) { var s = Math.sin(lat * Math.PI / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); }
  function la(y) { return Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI; }
  function node(x, y) { var k = Math.round(x * 5e7) + "_" + Math.round(y * 5e7), i = ND[k]; if (i == null) { i = ND[k] = X.length; X.push(x); Y.push(y); AD.push([]); } return i; }
  function wide(i) { var w = i.w || ""; return /^3m未満/.test(w) ? 2 : /^3m-5.5m/.test(w) || !w ? 1 : 0; }   // 0＝広い道（5.5m以上） 1＝ふつう 2＝細い道
  function addTile(k, t) {
    LOADED[k] = 1; nT++;
    t.lines.forEach(function (L) {
      var p = L.p, w = wide(L.i), hw = /高速/.test(L.i.c), a = node(p[0], p[1]);
      for (var i = 2; i + 1 < p.length; i += 2) {
        var b = node(p[i], p[i + 1]); if (a === b) continue;
        var dup = AD[a].some(function (e) { return e[0] === b; });
        if (!dup) { var s = SA.length; SA.push(a); SB.push(b); SW.push(hw ? 3 : w); AD[a].push([b, s]); AD[b].push([a, s]);
          var x0 = Math.floor(Math.min(X[a], X[b]) / CELL), x1 = Math.floor(Math.max(X[a], X[b]) / CELL), y0 = Math.floor(Math.min(Y[a], Y[b]) / CELL), y1 = Math.floor(Math.max(Y[a], Y[b]) / CELL);
          for (var cx = x0; cx <= x1; cx++) for (var cy = y0; cy <= y1; cy++) (GR[cx + "_" + cy] || (GR[cx + "_" + cy] = [])).push(s); }
        a = b;
      }
      ENDS.push(node(p[0], p[1]), a);
    });
    // タイルの境目：行き止まりの点を、3m以内のほかの道につなぐ
    var mp = EARTH * Math.cos(la(t.y0 || Y[Y.length - 1] || 0.4) * Math.PI / 180), keep = [];
    ENDS.forEach(function (n) {
      if (AD[n].length !== 1) return;
      var r = hit(X[n], Y[n], 3.5, null, mp, n);
      if (r) { var A = SA[r.s], B = SB[r.s]; AD[n].push([A, -1], [B, -1]); AD[A].push([n, -1]); AD[B].push([n, -1]); } else keep.push(n);
    });
    ENDS = keep;
  }
  function angD(a, b) { var d = Math.abs(((a - b) % 360 + 360) % 360); return d > 180 ? 360 - d : d; }
  function segH(s) { return (Math.atan2(X[SB[s]] - X[SA[s]], -(Y[SB[s]] - Y[SA[s]])) * 180 / Math.PI + 360) % 360; }
  function hit(x, y, tol, hd, mp, not) {   // いちばん合う道の上の点
    var R = Math.ceil(tol / mp / CELL), cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), best = null, bs = 1e9, seen = {};
    for (var i = -R; i <= R; i++) for (var j = -R; j <= R; j++) {
      var g = GR[(cx + i) + "_" + (cy + j)]; if (!g) continue;
      for (var k = 0; k < g.length; k++) {
        var s = g[k]; if (seen[s]) continue; seen[s] = 1; if (not != null && (SA[s] === not || SB[s] === not)) continue;
        var a = SA[s], b = SB[s], ux = (X[b] - X[a]) * mp, uy = (Y[b] - Y[a]) * mp, vx = (x - X[a]) * mp, vy = (y - Y[a]) * mp, L2 = ux * ux + uy * uy, u = L2 ? Math.max(0, Math.min(1, (vx * ux + vy * uy) / L2)) : 0, ex = ux * u - vx, ey = uy * u - vy, d = Math.sqrt(ex * ex + ey * ey);
        if (d > tol) continue;
        var sc = d; if (not == null) { sc += [0, 5, 22, 25][SW[s]]; if (hd != null) { var q = angD(segH(s), hd); sc += Math.min(q, 180 - q) / 90 * 14; } }
        if (sc < bs) { bs = sc; best = { s: s, u: u, x: X[a] + (X[b] - X[a]) * u, y: Y[a] + (Y[b] - Y[a]) * u, d: d }; }
      }
    }
    return best;
  }
  var COST = [1, 1.25, 2.6, 1.1];
  function dist(x1, y1, x2, y2, mp) { var a = (x1 - x2) * mp, b = (y1 - y2) * mp; return Math.sqrt(a * a + b * b); }
  function route(P, Q, hd, mp) {   // P から Q へ、道のつながりをたどる。[[x,y]…]
    if (P.s === Q.s) return [[P.x, P.y], [Q.x, Q.y]];
    var direct = dist(P.x, P.y, Q.x, Q.y, mp), lim = direct * 3.2 + 350, D = {}, F = {}, done = {}, H = [], n = 0;
    function push(f, v) { var i = H.length; H.push([f, v]); while (i) { var p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; var t = H[p]; H[p] = H[i]; H[i] = t; i = p; } }
    function pop() { var r = H[0], l = H.pop(); if (H.length) { H[0] = l; var i = 0; for (;;) { var a = 2 * i + 1, b = a + 1, m = i; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === i) break; var t = H[m]; H[m] = H[i]; H[i] = t; i = m; } } return r; }
    function h(v) { return dist(X[v], Y[v], Q.x, Q.y, mp); }
    [SA[P.s], SB[P.s]].forEach(function (v) { var d = dist(P.x, P.y, X[v], Y[v], mp) * COST[SW[P.s]]; if (hd != null && d > 1) { var b = (Math.atan2(X[v] - P.x, -(Y[v] - P.y)) * 180 / Math.PI + 360) % 360; if (angD(b, hd) > 110) d += 90; } if (D[v] == null || d < D[v]) { D[v] = d; F[v] = -1; push(d + h(v), v); } });
    var qa = SA[Q.s], qb = SB[Q.s], best = 1e9, end = null;
    while (H.length && n++ < 9000) {
      var e = pop(), v = e[1]; if (e[0] >= best) break; if (done[v]) continue; done[v] = 1;
      if (v === qa || v === qb) { var c = D[v] + h(v) * COST[SW[Q.s]]; if (c < best) { best = c; end = v; } }
      if (D[v] > lim) continue;
      for (var i = 0; i < AD[v].length; i++) { var w = AD[v][i][0], s = AD[v][i][1], d2 = D[v] + dist(X[v], Y[v], X[w], Y[w], mp) * (s < 0 ? 1 : COST[SW[s]]); if (D[w] == null || d2 < D[w]) { D[w] = d2; F[w] = v; push(d2 + h(w), w); } }
    }
    if (end == null) return null;
    var out = [[Q.x, Q.y]]; for (var z = end; z !== -1; z = F[z]) out.push([X[z], Y[z]]); out.push([P.x, P.y]); return out.reverse();
  }
  function need(x, y) {   // その点のまわりの道のタイル（端に近ければとなりも）。そろっていれば true
    var tx = x * N, ty = y * N, x0 = Math.floor(tx - 0.12), x1 = Math.floor(tx + 0.12), y0 = Math.floor(ty - 0.12), y1 = Math.floor(ty + 0.12), ok = true;
    for (var i = x0; i <= x1; i++) for (var j = y0; j <= y1; j++) { var k = i + "/" + j; if (LOADED[k]) continue; var t = getTile(Z, i, j); if (!t || !t.ok) { ok = false; continue; } if (t.err) { LOADED[k] = 1; continue; } addTile(k, t); }
    return ok;
  }
  function between(a, b) { var n = Math.ceil(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) * N * 1.5) + 1, ok = true; for (var i = 0; i <= n; i++) if (!need(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) ok = false; return ok; }
  var S = {}, sN = 0, fT = 0, fN = 0;
  function at(st, t) {
    var k = Math.max(0, Math.min(1, (t - st.t0) / st.dur)), P = st.p, c = st.c, L = c[c.length - 1], s = L * k;
    function pt(q) { if (q <= 0) return P[0]; if (q >= L) return P[P.length - 1]; var lo = 0, hi = c.length - 1; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (c[m] <= q) lo = m; else hi = m; } var u = (q - c[lo]) / ((c[hi] - c[lo]) || 1); return [P[lo][0] + (P[hi][0] - P[lo][0]) * u, P[lo][1] + (P[hi][1] - P[lo][1]) * u]; }
    var q = pt(s); if (L > 3) { var a = pt(Math.max(0, s - 6)), b = pt(Math.min(L, s + 6)); if (dist(a[0], a[1], b[0], b[1], st.mp) > 2) st.h = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI + 360) % 360; }
    return { x: q[0], y: q[1], k: k, L: L };
  }
  function put(st, T, hd, t) { st.p = [[T.x, T.y]]; st.c = [0]; st.t0 = t; st.dur = 1; st.jump = t; var h = segH(T.s); st.h = hd != null && angD(h, hd) > 90 ? (h + 180) % 360 : h; }
  // id＝バスの番号、b＝届いた記録。{lat, lon, hd, jump（置き直してからのミリ秒）, run（走っているか）} か null
  function pos(id, b, t) {
    var lat = +b.lat, lon = +b.lon, x = wx(lon), y = wy(lat), key = b.lat + "|" + b.lon, st = S[id];
    if (!isFinite(x) || !isFinite(y)) return null;
    if (X.length > 700000) { reset(); }
    if (!st || st.key !== key || st.wait) {
      if (t - fT > 40) { fT = t; fN = 0; }
      var mp = EARTH * Math.cos(lat * Math.PI / 180), hd = b.hd != null && isFinite(b.hd) ? +b.hd : null;
      if (fN < 5) {   // 1コマで道をさがすのは5台まで（重くしない）
        if (need(x, y)) {
          fN++;
          var T = hit(x, y, 70, hd, mp, null);
          if (!T) { delete S[id]; return null; }
          if (!st) { if (++sN > 6000) { S = {}; sN = 0; } st = S[id] = { mp: mp }; put(st, T, hd, t); st.key = key; }
          else {
            var c0 = at(st, t), dd = dist(c0.x, c0.y, T.x, T.y, mp);
            if (dd < 12) { st.key = key; st.wait = 0; }   // 止まっているバスの位置の細かなゆれは動かさない
            else if (dd > 2500 || t - st.seen > 60000) { put(st, T, hd, t); st.key = key; st.wait = 0; }
            else if (!between(c0, T) && (st.wait = (st.wait || 0) + 1) < 60) { }   // 間の道が届くのを待つ
            else {
              var P0 = hit(c0.x, c0.y, 6, null, mp, null), R = P0 && route(P0, T, dd < 40 ? null : st.h, mp);
              st.wait = 0; st.key = key;
              if (!R) put(st, T, hd, t);
              else { R[0] = [c0.x, c0.y]; var cum = [0]; for (var i = 1; i < R.length; i++) cum.push(cum[i - 1] + dist(R[i][0], R[i][1], R[i - 1][0], R[i - 1][1], mp)); if (cum[cum.length - 1] > dd * 4 + 400) put(st, T, hd, t); else { st.p = R; st.c = cum; st.t0 = t; st.dur = Math.max(25000, Math.min(40000, cum[cum.length - 1] / 24 * 1000)); st.jump = 0; } }
            }
          }
        } else if (!st) return null;
      } else if (!st) return null;
    }
    st.seen = t; var q = at(st, t);
    return { lat: la(q.y), lon: q.x * 360 - 180, hd: st.h, jump: st.jump ? t - st.jump : 1e9, run: q.k < 1 && q.L > 3 };
  }
  W0.SkyBusRoad = { pos: pos, hit: function (lat, lon, hd, tol) { var x = wx(lon), y = wy(lat); return need(x, y) ? hit(x, y, tol || 70, hd, EARTH * Math.cos(lat * Math.PI / 180), null) : undefined; }, state: function () { return { nodes: X.length, segs: SA.length, tiles: nT, ends: ENDS.length, buses: Object.keys(S).length }; } };
})();
