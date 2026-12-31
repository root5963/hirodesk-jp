//   ・飛行機・列車・バス・道路の車を1つの「混み具合の地図」に入れる（前のコマの位置と大きさ）
//   ・1台ごとに、いちばん近い相手との間に収まる倍率（最小 min）を決め、0.35秒かけて近づける
//   ・画面の中の乗り物の面積が画面の 12% をこえたら、全部を少しずつ小さく（全国表示で地図が埋まらない）
//   ・?crowd=0 で前のやり方（点に置き換え）。SkyCrowd.set(false) でも切り替え（同じデータで前後を比べる試験用）
(function () {
  "use strict";
  var on = !/[?&]crowd=0(&|$)/.test(location.search);
  var CAP = 0.12, TAU = 0.35;
  var prev = [], cur = [], grid = {}, G = 48, sm = {}, lastT = 0, dtS = 0.016, need = false, gsc = 1, frame = 0, stat = { n: 0, small: 0, cov: 0 };
  function begin(W, H) {
    var now = performance.now(); dtS = lastT ? Math.min(0.3, Math.max(0.005, (now - lastT) / 1000)) : 0.016; lastT = now;
    prev = cur; cur = []; grid = {}; need = false; frame++;
    var maxA = 8, cov = 0, i, e;
    for (i = 0; i < prev.length; i++) { e = prev[i]; if (e.a > maxA) maxA = e.a; cov += 4 * e.a * e.a * e.w; }
    G = Math.max(24, Math.min(240, maxA * 2.2));
    for (i = 0; i < prev.length; i++) { e = prev[i]; var kx = Math.floor(e.x / G) + "_" + Math.floor(e.y / G); (grid[kx] || (grid[kx] = [])).push(e); }
    cov = cov / Math.max(1, W * H); stat.cov = cov; gsc = cov > CAP ? Math.sqrt(CAP / cov) : 1;
    stat.n = prev.length; stat.small = 0;
    if (frame % 600 === 0) { var lim = Date.now() - 60000; for (var id in sm) if (sm[id].t < lim) delete sm[id]; }
  }
  // id: 乗り物の名前、x,y: 画面の位置、a: 前の大きさのままの長さの半分（px）
  // o.min / o.max: 倍率の下限・上限（max>1 は周りが空いているときに大きくする分）、o.w: 幅の割合、o.keep: 選んでいる乗り物（小さくしない）
  function k(id, x, y, a, o) {
    o = o || {};
    cur.push({ id: id, x: x, y: y, a: a, w: o.w || 0.3 });
    if (!on) return 1;
    var mx = o.max || 1, mn = o.min || 0.5, t = mx;
    if (o.keep) t = Math.max(1, mx);
    else {
      var gx = Math.floor(x / G), gy = Math.floor(y / G);
      for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
        var L = grid[(gx + dx) + "_" + (gy + dy)]; if (!L) continue;
        for (var j = 0; j < L.length; j++) {
          var e = L[j]; if (e.id === id) continue;
          var d = Math.sqrt((e.x - x) * (e.x - x) + (e.y - y) * (e.y - y)), s = d * 1.2 / (a + e.a);
          if (s < t) t = s;
        }
      }
      t *= gsc;
      if (t < mn) t = mn; if (t > mx) t = mx;
    }
    var c = sm[id];
    if (!c) { c = sm[id] = { v: t, t: Date.now() }; }
    else { c.v += (t - c.v) * (1 - Math.exp(-dtS / TAU)); c.t = Date.now(); if (Math.abs(t - c.v) > 0.004) need = true; else c.v = t; }
    if (c.v < 0.97) stat.small++;
    return c.v;
  }
  function end() { if (need && window.SkyCore) { try { SkyCore.redraw(); } catch (e) { } } }
  // 時刻表や交通量から作った動き・受信が途切れた位置の印：細い点線の輪（実際に受信した位置には付けない）
  function ring(g, x, y, r) {
    if (!on || r < 7) return; r = Math.min(r, 13);   // 輪は小さく（長い編成でも中心に小さな輪）
    g.save(); g.setLineDash([3, 3]); g.lineWidth = 2.6; g.strokeStyle = "rgba(0,0,0,.55)"; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke();
    g.lineWidth = 1.2; g.strokeStyle = "rgba(255,255,255,.95)"; g.stroke(); g.restore();
  }
  function legend() {
    if (!on || document.getElementById("crowdLeg")) return;
    var d = document.createElement("div"); d.id = "crowdLeg";
    d.style.cssText = "position:fixed;left:8px;bottom:" + (innerWidth < 600 ? 92 : 64) + "px;z-index:30;background:rgba(10,16,24,.78);color:#e8eef4;font:12px/1.45 system-ui,sans-serif;padding:5px 9px;border-radius:8px;pointer-events:none;max-width:" + (innerWidth < 600 ? 190 : 300) + "px";
    if (window.SkyPack && SkyPack.on()) { d.style.maxWidth = innerWidth < 600 ? "200px" : "none"; d.innerHTML = "<span style='display:inline-block;width:12px;height:12px;border:1.5px dashed #fff;border-radius:50%;vertical-align:-2px'></span> 点線の輪＝計算した位置・受信途切れ　<b style='padding:0 6px;border:1px solid #fff;border-radius:9px;background:#1b2a4a;font-size:11px'>5機</b> まとめた数　<span style='color:#ffe27a'>●―</span> 本当の場所"; } else   // KASANARI-20261229
    d.innerHTML = "<span style='display:inline-block;width:12px;height:12px;border:1.5px dashed #fff;border-radius:50%;vertical-align:-2px'></span> 点線の輪＝時刻表などから計算した位置、または受信が途切れた位置。輪なし＝受信した位置";
    document.body.appendChild(d);
    if (innerWidth < 600) setTimeout(function () { d.style.maxWidth = "none"; d.innerHTML = "<span style='display:inline-block;width:11px;height:11px;border:1.5px dashed #fff;border-radius:50%;vertical-align:-2px'></span> 点線の輪＝計算した位置・受信途切れ" + (window.SkyPack && SkyPack.on() ? "<br><b style='padding:0 5px;border:1px solid #fff;border-radius:9px;background:#1b2a4a;font-size:10.5px'>5機</b> まとめた数" : ""); }, 8000);   // 携帯は8秒後に1行へ縮め、地図の字を隠さない
  }
  window.SkyCrowd = { on: function () { return on; }, set: function (v) { on = !!v; sm = {}; var l = document.getElementById("crowdLeg"); if (l) l.style.display = on ? "" : "none"; else if (on) legend(); if (window.SkyCore) SkyCore.redraw(); }, begin: begin, k: k, end: end, ring: ring, stat: function () { return stat; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", legend); else legend();
})();
