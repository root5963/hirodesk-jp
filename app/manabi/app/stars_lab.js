/* 星・惑星・星座の名前を、重ならない場所に置く係。
   大事な名前（k=0）はかならず出し、すき間がなければ少し離して細い線で結ぶ。星座や星の名前（k=1,2）は、すき間がある時だけ出す */
window.HL = (function () {
  "use strict";
  var L = [], O = [], last = {}, W = {};
  function wid(g, f, t) { var k = f + t; if (W[k] === undefined) { g.font = f; W[k] = g.measureText(t).width; } return W[k]; }
  function hit(a, b, p) { return a[0] < b[2] + p && a[2] > b[0] - p && a[1] < b[3] + p && a[3] > b[1] - p; }
  var ANG = [0, 180, 270, 90, 315, 45, 225, 135, 338, 22, 202, 158, 292, 68, 248, 112];
  return {
    clear: function () { L = []; O = []; },
    dot: function (x, y, r) { O.push([x - r, y - r, x + r, y + r]); },
    box: function (a, b, c, d) { L.push({ fix: [a, b, c, d], k: -1 }); },
    add: function (t, x, y, r, f, c, a, k) { L.push({ t: t, x: x, y: y, r: r, f: f, c: c, a: a, k: k }); },
    draw: function (g, B, circle) {
      var put = [], i, now = {}; g.save(); g.setLineDash([]); g.textBaseline = "middle";
      L.sort(function (a, b) { return a.k - b.k; });
      L.forEach(function (o) {
        if (o.fix) { put.push(o.fix); return; }
        var h = parseFloat(/(\d+(?:\.\d+)?)px/.exec(o.f)[1]) * 1.15, w = wid(g, o.f, o.t), best = null, id = o.k + o.t, C = [];
        if (o.k === 2 || o.k < 1 && o.k) [[0, 0], [0, -14], [0, 14], [-24, 0], [24, 0], [0, -28], [0, 28], [-34, 12], [34, 12], [-34, -12], [34, -12]].forEach(function (q, n) { C.push([o.x + q[0], o.y + q[1], n * 3, n, 0]); });
        else (o.k === 1 ? [4, 9] : [5, 13, 24, 38, 54, 72, 92, 114]).forEach(function (e, m) {
          ANG.forEach(function (an, n) {
            var c = Math.cos(an * Math.PI / 180), s = Math.sin(an * Math.PI / 180), d = o.r + e, ax = o.x + c * d, ay = o.y + s * d;
            C.push([ax + (c > .3 ? w / 2 : c < -.3 ? -w / 2 : 0), ay + s * h / 2, e + n * .7, m * 100 + n, e > 9 ? 1 : 0, ax, ay, o.x + c * o.r, o.y + s * o.r]);
          });
        });
        for (i = 0; i < C.length; i++) {
          var c = C[i], b = [c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2], cost = c[2] - (last[id] === c[3] ? 9 : 0);
          if (best && cost >= best.s) continue;
          if (b[0] < B[0] || b[1] < B[1] || b[2] > B[2] || b[3] > B[3]) continue;
          if (circle && o.k > 0 && [[0, 1], [2, 1], [0, 3], [2, 3]].some(function (q) { return Math.hypot(b[q[0]] - circle[0], b[q[1]] - circle[1]) > circle[2]; })) continue;
          if (put.some(function (p) { return hit(b, p, o.k ? 3 : 2); })) continue;
          var n = O.filter(function (p) { return hit(b, p, 0); }).length; if (n && o.k) continue;
          if (c[4] && put.some(function (p) { for (var q = .1; q < 1; q += .2) { var X = c[7] + (c[5] - c[7]) * q, Y = c[8] + (c[6] - c[8]) * q; if (X > p[0] && X < p[2] && Y > p[1] && Y < p[3]) return 1; } })) cost += 14;
          if (!o.k) { var own = Math.hypot(c[0] - o.x, c[1] - o.y) - o.r; if (L.some(function (q) { return q !== o && q.k === 0 && Math.hypot(c[0] - q.x, c[1] - q.y) - q.r < own - 1; })) cost += 12; }   // ほかの星の名前に見えないように
          cost += n * 26; if (best && cost >= best.s) continue;
          best = { s: cost, b: b, c: c };
        }
        if (!best) return;
        put.push(best.b); now[id] = best.c[3]; o.p = best;
      });
      L.slice().reverse().forEach(function (o) {
        if (!o.p) return; var c = o.p.c; g.globalAlpha = o.a;
        if (c[4]) { g.strokeStyle = o.c; g.globalAlpha = o.a * .65; g.lineWidth = 1; g.beginPath(); g.moveTo(c[7], c[8]); g.lineTo(c[5], c[6]); g.stroke(); g.globalAlpha = o.a; }
        g.font = o.f; g.textAlign = "center";
        if (!o.k) { g.lineWidth = 3; g.lineJoin = "round"; g.strokeStyle = "rgba(4,6,16,.8)"; g.strokeText(o.t, c[0], c[1]); }
        g.fillStyle = o.c; g.fillText(o.t, c[0], c[1]);
      });
      g.restore(); last = now; L = []; O = [];
    }
  };
})();
