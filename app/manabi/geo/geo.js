/* いまいる場所から、市区町村を決める。境のデータは中に入っていて、場所はこの機器の外へ送らない・残さない */
(function () {
  "use strict";
  var P = null;
  function load(u) {   // 線ごとに、両側の市区町村の番号と点の並び（1万分の1度）
    return P || (P = fetch(u).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (buf) {
      var b = new Uint8Array(buf), p = 0, x = 0, y = 0, L = [];
      function v() { var n = 0, m = 1, c; do { c = b[p++]; n += (c & 127) * m; m *= 128; } while (c & 128); return n % 2 ? -(n + 1) / 2 : n / 2; }
      while (p < b.length) {
        var a = b[p] | b[p + 1] << 8, c = b[p + 2] | b[p + 3] << 8, n, X, Y, i, lo = 1e9, hi = -1e9; p += 4; n = v(); X = new Int32Array(n); Y = new Int32Array(n);
        for (i = 0; i < n; i++) { x += v(); y += v(); X[i] = x; Y[i] = y; if (y < lo) lo = y; if (y > hi) hi = y; }
        L.push([a, c, X, Y, lo, hi]);
      }
      return L;
    }).catch(function () { P = null; throw { e: "data" }; }));
  }
  function at(L, lo, la) {   // その点がある市区町村（横に線を引いて、境を何回またぐかを数える）
    var x = lo * 1e4, y = la * 1e4, c = {}, k, i, l, n, X, Y;
    for (k = 0; k < L.length; k++) {
      l = L[k]; if (y < l[4] || y >= l[5]) continue; X = l[2]; Y = l[3]; n = 0;
      for (i = 1; i < X.length; i++) if ((Y[i - 1] > y) !== (Y[i] > y) && X[i - 1] + (y - Y[i - 1]) / (Y[i] - Y[i - 1]) * (X[i] - X[i - 1]) > x) n++;
      if (n % 2) { c[l[0]] = !c[l[0]]; if (l[1] !== 65535) c[l[1]] = !c[l[1]]; }
    }
    for (k in c) if (c[k]) return +k; return -1;
  }
  function look(L, lo, la, ac) {   // まわりも見て、となりの町かもしれない所も返す
    var me = at(L, lo, la), R = Math.min(Math.max(ac || 0, 150), 3000), near = {}, i, r, c, k = Math.cos(la * Math.PI / 180);
    function go(r) { for (i = 0; i < 16; i++) { c = at(L, lo + r * Math.cos(i * Math.PI / 8) / 111320 / k, la + r * Math.sin(i * Math.PI / 8) / 110950); if (c >= 0) near[c] = (near[c] || 0) + 1; } }
    go(R / 2); go(R); if (me < 0) for (r = 1000; r <= 6000 && !Object.keys(near).length; r += 1000) go(r);   // 橋の上や岸のそばは、いちばん近い所
    var o = Object.keys(near).map(Number).sort(function (a, b) { return near[b] - near[a]; }); if (me < 0) me = o.length ? o[0] : -1;
    return { me: me, near: o.filter(function (c) { return c !== me; }).slice(0, 4) };
  }
  function here(u, fine) {
    return new Promise(function (ok, ng) {
      if (!navigator.geolocation) return ng({ e: "none" });
      function ask(hi, ms) { navigator.geolocation.getCurrentPosition(function (p) {
        load(u).then(function (L) { var r = look(L, p.coords.longitude, p.coords.latitude, p.coords.accuracy); if (r.me < 0) ng({ e: "out" }); else ok(r); }).catch(function (e) { ng({ e: e && e.e || "data" }); });
      }, function (e) { if (e.code === 1) ng({ e: "denied" }); else if (!hi) ask(true, 25000); else ng({ e: "none" }); }, { enableHighAccuracy: hi, timeout: ms, maximumAge: 300000 }); }
      ask(!!fine, 10000);   // はじめは電池にやさしい調べ方。電波がなくて分からないときだけ、GPSで調べ直す
    });
  }
  window.HDGeo = { here: here, load: load, at: at, look: look };
})();
