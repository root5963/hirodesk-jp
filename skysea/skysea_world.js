// 国の形：Natural Earth（パブリックドメイン）
(function () {
  "use strict";
  var PAL = { 1: "#f6e27f", 2: "#f5b8c4", 3: "#bfe39a", 4: "#f8c68f", 5: "#d6bfe8", 6: "#a9dcc8", 7: "#fad7a8" };
  var geo = null;
  fetch("countries110.json?v=20261123a", { cache: "force-cache" }).then(function (r) { return r.json(); }).then(function (j) {
    geo = j; if (window.SkyCore) window.SkyCore.redraw();
  }).catch(function () { });
  function draw() {
    var C = window.SkyCore; if (!geo || !C) return;
    var z = C.view.z, a = z <= 3.6 ? 0.78 : z >= 5.6 ? 0 : 0.78 * (5.6 - z) / 2;
    if (a <= 0.01) return;
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1];
    var xa = C.toScr(0, -180)[0], xb = C.toScr(0, 180)[0], ww = xb - xa;
    var offs = [0]; if (ww > 0) { for (var k = -2; k <= 2; k++) if (k && xa + k * ww < W && xb + k * ww > 0) offs.push(k * ww); }
    g.save();
    offs.forEach(function (dx) {
      geo.forEach(function (c) {
        if (c.n === "Antarctica") return;   // 南極は地図の端で形が崩れるので塗らない
        g.beginPath();
        c.p.forEach(function (ring) {
          for (var i = 0; i < ring.length; i += 2) {
            var lat = Math.max(-85, Math.min(85, ring[i + 1])), s = C.toScr(lat, ring[i]);
            if (i && Math.abs(ring[i] - ring[i - 2]) < 180) g.lineTo(s[0] + dx, s[1]); else g.moveTo(s[0] + dx, s[1]);   // 日付変更線をまたぐ所では線をつながない
          }
          g.closePath();
        });
        g.globalAlpha = a; g.fillStyle = c.n === "Antarctica" ? "#eef3f7" : (PAL[c.m] || "#f3e3b0"); g.fill("evenodd");
        g.globalAlpha = Math.min(1, a * 1.1); g.strokeStyle = "rgba(120,95,80,.75)"; g.lineWidth = 0.8; g.stroke();
      });
    });
    g.restore();
  }
  window.SkyWorld = { draw: draw };
})();
