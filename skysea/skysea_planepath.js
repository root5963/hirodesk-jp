// 空と海：飛行機を、先に引いたなめらかな線の上を飛ばす
//   ・受信した位置・向き・速さ（と曲がり具合）から「この先どこにいるか」の予定の線を引く
//   ・新しい受信が来たら、いま描いている所と向きから、予定の線へなめらかな曲線でつなぎ直す（位置も向きも飛ばない）
//   ・曲線は、向きの変わり方が1秒に約2度までになるように長さ（20秒〜3分）を選ぶ。機体の向きは線の向き
//   止める: アドレスに ?planepath=0
(function () {
  "use strict";
  try { if (/[?&]planepath=0/.test(location.search)) return; } catch (e) { }
  var D = Math.PI / 180, KY = 111320, ST = {}, N = 0, LW = {};
  function kx(la) { return KY * Math.max(0.05, Math.cos(la * D)); }
  function dA(a, b) { return ((a - b) % 360 + 540) % 360 - 180; }
  // 受信 r＝{la, lo, tr, v(m/s), w(度/秒), pt, cap}。時刻 t の [緯度, 経度, 向き, 速さ]
  function plan(r, t) {
    var dt = Math.max(0, t - r.pt), on = dt < r.cap; if (dt > r.cap) dt = r.cap;
    var t1 = Math.min(dt, 14), w = r.w * D, a0 = r.tr * D, x, y, a1 = a0;
    if (Math.abs(r.w) > 0.05) { a1 = a0 + w * t1; x = r.v * (Math.cos(a0) - Math.cos(a1)) / w; y = r.v * (Math.sin(a1) - Math.sin(a0)) / w; } else { x = r.v * Math.sin(a0) * t1; y = r.v * Math.cos(a0) * t1; }
    var t2 = dt - t1; x += r.v * Math.sin(a1) * t2; y += r.v * Math.cos(a1) * t2;
    return [r.la + y / KY, r.lo + x / kx(r.la), a1 / D, on ? r.v : 0];
  }
  // 曲線 c の時刻 t の [緯度, 経度, 向き, 速さ]
  function onCurve(c, t) {
    var T = c.T, u = Math.max(0, Math.min(1, (t - c.t0) / T)), u2 = u * u, u3 = u2 * u;
    var h1 = u3 - 2 * u2 + u, h2 = -2 * u3 + 3 * u2, h3 = u3 - u2, g1 = (3 * u2 - 4 * u + 1) / T, g2 = (-6 * u2 + 6 * u) / T, g3 = (3 * u2 - 2 * u) / T;
    var x = h1 * T * c.ax + h2 * c.px + h3 * T * c.bx, y = h1 * T * c.ay + h2 * c.py + h3 * T * c.by;
    var vx = g1 * T * c.ax + g2 * c.px + g3 * T * c.bx, vy = g1 * T * c.ay + g2 * c.py + g3 * T * c.by, v = Math.sqrt(vx * vx + vy * vy);
    return [c.la + y / KY, c.lo + x / c.k, v > 3 ? (Math.atan2(vx, vy) / D + 360) % 360 : null, v];
  }
  function cur(s, t) { if (s.c && t < s.c.t0 + s.c.T) return onCurve(s.c, t); return plan(s.r, t); }
  function join(s, a, r, t) {   // いまの位置と向き a から、予定の線 r へ
    var k = kx(a[0]), v0 = Math.max(a[3], r.v * 0.35), h0 = a[2] * D, best = null, Ts = [20, 30, 45, 60, 80, 110, 145, 180], i, j;
    for (i = 0; i < Ts.length; i++) {
      var T = Ts[i], q = plan(r, t + T), v1 = Math.max(q[3], r.v * 0.35), c = { la: a[0], lo: a[1], k: k, t0: t, T: T, ax: v0 * Math.sin(h0), ay: v0 * Math.cos(h0), px: (q[1] - a[1]) * k, py: (q[0] - a[0]) * KY, bx: v1 * Math.sin(q[2] * D), by: v1 * Math.cos(q[2] * D) };
      var mx = 0, mn = 1e9, tot = 0, ph = a[2]; for (j = 1; j <= 16; j++) { var o = onCurve(c, t + T * j / 16); if (o[2] == null) { mx = 99; break; } var d = Math.abs(dA(o[2], ph)); mx = Math.max(mx, d / (T / 16)); tot += d; ph = o[2]; mn = Math.min(mn, o[3]); }
      var need = Math.abs(dA(q[2], a[2])), bad = mx + (mn < r.v * 0.4 ? 3 : 0) + Math.max(0, tot - need - 50) / 40;   // 回りすぎ・遅くなりすぎは減点
      if (!best || bad < best.b - 0.15) best = { b: bad, c: c, mx: mx };
      if (mx <= 2 && mn > r.v * 0.55 && tot < need + 40) { best = { b: bad, c: c, mx: mx }; break; }
    }
    return best;
  }
  function make(p, cap) { return { la: p.la, lo: p.lo, tr: +p.tr, v: p.gs * 0.514444, w: 0, pt: p.pt, cap: cap }; }
  // p＝機体の記録、t＝サーバーの時刻（秒）、cap＝受信から何秒ぶん先まで進めるか。[緯度, 経度, 向き] か null（地上・向き不明は今までの描き方）
  function at(p, t, cap) {
    var s = ST[p.h];
    if (s && s.o && s.p === p && t >= s.seen && t - s.seen < 0.03) return s.o;   // 同じ1枚の中では計算し直さない
    if (p.g || !p.gs || p.gs < 45 || p.tr == null || !isFinite(p.la) || !isFinite(p.lo)) { if (s) delete ST[p.h]; return null; }
    if (!s || t - s.seen > 25 || t < s.seen - 5) { if (!s && ++N > 30000) { ST = {}; N = 0; } s = ST[p.h] = { r: make(p, cap), c: null, seen: t, h: +p.tr }; }
    else if (p.pt >= s.r.pt && (s.r.pt !== p.pt || s.r.tr !== +p.tr || s.r.la !== p.la)) {   // 古い記録では引き直さない
      var a = cur(s, t), r = make(p, cap), gap = p.pt - s.r.pt;
      if (a[2] == null) a[2] = s.h;
      if (gap > 2 && gap < 45 && !p.w) { var w = dA(r.tr, s.r.tr) / gap; if (Math.abs(w) > 0.2 && Math.abs(w) < 6) r.w = Math.max(-3, Math.min(3, w)); }
      var q = plan(r, t), dx = (q[1] - a[1]) * kx(a[0]), dy = (q[0] - a[0]) * KY, off = Math.sqrt(dx * dx + dy * dy);
      s.r = r;
      if (off > Math.max(9000, r.v * 120)) { s.c = null; s.moved = t; }   // 遠くへ飛んだ受信（まちがい・長い途切れ）は、つながずに置き直す
      else { var b = join(s, a, r, t); s.c = b.c; s.mx = b.mx; }
    }
    s.seen = t; var o = cur(s, t); if (o[2] != null) s.h = o[2]; s.v = o[3];
    s.p = p; return s.o = [o[0], o[1], s.h, o[3]];
  }
  window.SkyPlanePath = { at: at, _t: { plan: plan, join: join, ST: function () { return ST; } }, state: function () { var n = 0, c = 0; for (var k in ST) { n++; if (ST[k].c) c++; } return { planes: n, curves: c }; } };
})();
