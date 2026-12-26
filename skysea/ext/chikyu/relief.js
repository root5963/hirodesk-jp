// 高さ・深さの色分けを「画面の側」で塗る部品  2026-11-24
//   「貼り付けだから時間がかかる。色で載せる工夫を」→ サーバーで絵を作って貼るのをやめ、
//   高さのデータ（標高タイル）だけ受け取って、その場で色を塗る。
//   ・粗いデータ1枚を広く使う（1つ手前の縮尺のデータを引きのばす）ので、取りに行く枚数は約4分の1
//   ・拡大しても同じデータを引きのばすだけ（細かい縮尺のデータは取りに行かない）
//   ・色の決まりは relief_palette.json の1か所（変えたらその場で全部に効く。作り直し不要）
//   ・拡大したら道路・地名（OSM）をうすく重ねる。海と湖には重ねず、水の形は道路地図からもらう
// 使い方: var cv = HDRelief.tile(z, x, y, function (ok) { ... });   // cv は 256x256 の canvas（塗り終わると ok=true で呼ばれる）
(function () {
  if (window.HDRelief) return;
  var me = document.currentScript ? document.currentScript.src : "";
  var BASE = me.replace(/relief\.js.*$/, "");
  var LO = -11000, HI = 9000, STEP = 10, NL = (HI - LO) / STEP + 1;
  var SRC_MAX = 10;                 // これより細かい高さデータは取りに行かない（引きのばす）
  var LUT = null, waiting = [], src = new Map(), queue = [], running = false;
  var ELEV = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/";
  var OSM = "https://tile.openstreetmap.org/";

  function hex(c) { c = c.replace("#", ""); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function ramp(st, v) {
    if (v <= st[0][0]) return hex(st[0][1]);
    for (var i = 1; i < st.length; i++) if (v <= st[i][0]) {
      var a = st[i - 1], b = st[i], t = (v - a[0]) / (b[0] - a[0]), A = hex(a[1]), B = hex(b[1]);
      return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
    }
    return hex(st[st.length - 1][1]);
  }
  function band(st, v) { for (var i = 1; i < st.length; i++) if (v <= st[i][0]) return ramp(st, (st[i - 1][0] + st[i][0]) / 2); return hex(st[st.length - 1][1]); }
  function buildLut(p) {
    var l = new Uint8Array(NL * 3);
    // 2026-11-24 なめらかな色に「段」を重ねる（どの深さ・高さかが見分けやすい）
    for (var i = 0; i < NL; i++) { var e = LO + i * STEP, st = (p.sea && e < 0) ? p.sea : p.land, a = ramp(st, e), b = band(st, e); l[i * 3] = a[0] * 0.4 + b[0] * 0.6; l[i * 3 + 1] = a[1] * 0.4 + b[1] * 0.6; l[i * 3 + 2] = a[2] * 0.4 + b[2] * 0.6; }
    return l;
  }
  function loadPalette() {
    fetch(BASE + "relief_palette.json?t=" + Math.floor(Date.now() / 600000)).then(function (r) { return r.json(); }).then(function (p) {
      api.palette = p; LUT = buildLut(p.earth); api.ready = true;
      var w = waiting; waiting = []; w.forEach(function (f) { f(); });
    }).catch(function () { setTimeout(loadPalette, 3000); });
  }

  // ---- 高さのデータ（1枚 256x256）を取ってくる。同じものは1回だけ ----
  var scratch = document.createElement("canvas"); scratch.width = scratch.height = 256;
  var sg = scratch.getContext("2d", { willReadFrequently: true });
  function getSrc(z, x, y, cb) {
    var k = z + "/" + x + "/" + y, s = src.get(k);
    if (s && s.el) { s.used = Date.now(); return cb(s.el); }
    if (s && s.bad && Date.now() < s.next) return cb(null);
    if (s && s.cbs) { s.cbs.push(cb); return; }
    s = { cbs: [cb], used: Date.now(), tries: s ? s.tries : 0 }; src.set(k, s);
    var im = new Image(); im.crossOrigin = "anonymous";
    im.onload = function () {
      var el = null;
      try {
        sg.clearRect(0, 0, 256, 256); sg.drawImage(im, 0, 0, 256, 256);
        var d = sg.getImageData(0, 0, 256, 256).data; el = new Float32Array(65536);
        for (var i = 0, j = 0; i < 65536; i++, j += 4) el[i] = d[j] * 256 + d[j + 1] + d[j + 2] / 256 - 32768;
      } catch (e) { el = null; }
      var c = s.cbs; s.cbs = null;
      if (el) s.el = el; else { s.bad = true; s.tries++; s.next = Date.now() + 5000; }
      c.forEach(function (f) { f(el); });
      if (src.size > 90) trim();
    };
    im.onerror = function () { var c = s.cbs; s.cbs = null; s.bad = true; s.tries++; s.next = Date.now() + Math.min(30000, 3000 * s.tries); c.forEach(function (f) { f(null); }); };
    im.src = ELEV + k + ".png";
  }
  function trim() {
    var a = []; src.forEach(function (v, k) { if (v.el) a.push([v.used, k]); });
    a.sort(function (p, q) { return p[0] - q[0]; });
    for (var i = 0; i < a.length - 60; i++) src.delete(a[i][1]);
  }

  // ---- 塗る仕事は少しずつ（画面の動きを止めない） ----
  function push(job) { queue.push(job); if (!running) { running = true; setTimeout(pump, 0); } }
  function pump() {
    var t0 = performance.now();
    while (queue.length && performance.now() - t0 < 10) { var j = queue.pop(); try { j(); } catch (e) { } }   // 新しく頼まれたものから先に
    if (queue.length) setTimeout(pump, 0); else running = false;
  }

  var eo = new Float32Array(258 * 258), wat = new Uint8Array(65536), wat2 = new Uint8Array(65536);
  function paint(cv, z, x, y, el, d, osmData) {
    var n = 256, sc = 1 / (1 << d), ox = (x & ((1 << d) - 1)) * 256 * sc, oy = (y & ((1 << d) - 1)) * 256 * sc, i, j, r, c;
    // 1) この絵の範囲の高さを、データからなめらかに引きのばす（ふち1点ぶん余分に取って、陰影のつなぎ目を消す）
    for (j = -1; j <= n; j++) {
      var v = oy + (j + 0.5) * sc - 0.5; v = v < 0 ? 0 : v > 255 ? 255 : v; var y0 = v | 0, fy = v - y0, y1 = y0 < 255 ? y0 + 1 : 255;
      for (i = -1; i <= n; i++) {
        var u = ox + (i + 0.5) * sc - 0.5; u = u < 0 ? 0 : u > 255 ? 255 : u; var x0 = u | 0, fx = u - x0, x1 = x0 < 255 ? x0 + 1 : 255;
        var a = el[y0 * 256 + x0], b = el[y0 * 256 + x1], e2 = el[y1 * 256 + x0], f2 = el[y1 * 256 + x1];
        eo[(j + 1) * 258 + i + 1] = (a + (b - a) * fx) * (1 - fy) + (e2 + (f2 - e2) * fx) * fy;
      }
    }
    // 2) 水の形（拡大したときだけ）：道路地図の水色の所。細い文字は周りが水なら水とみなす
    var od = osmData, hasW = !!od;
    if (hasW) {
      for (i = 0, j = 0; i < 65536; i++, j += 4) wat[i] = (Math.abs(od[j] - 170) < 9 && Math.abs(od[j + 1] - 211) < 9 && Math.abs(od[j + 2] - 223) < 9) ? 1 : 0;
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        i = r * n + c;
        if (wat[i]) { wat2[i] = 1; continue; }
        var r0 = r > 1 ? r - 2 : 0, r1 = r < n - 2 ? r + 2 : n - 1, c0 = c > 1 ? c - 2 : 0, c1 = c < n - 2 ? c + 2 : n - 1;
        var s = wat[r0 * n + c0] + wat[r0 * n + c] + wat[r0 * n + c1] + wat[r * n + c0] + wat[r * n + c1] + wat[r1 * n + c0] + wat[r1 * n + c] + wat[r1 * n + c1];
        wat2[i] = s >= 6 ? 1 : 0;
      }
    }
    // 3) 色を塗る（共通の色の表）＋ 陰影（北西からの光）＋ 道路・地名をうすく
    var lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + 0.5) / Math.pow(2, z)))), res = 156543.034 * Math.max(0.05, Math.cos(lat)) / Math.pow(2, z);
    var k = 2 * Math.pow(1.6, Math.max(0, 10 - z)) / (2 * res), LZ = 0.7071, top = NL - 1;
    var g = cv.getContext("2d"), img = g.createImageData(n, n), o = img.data, mix = z < 11 ? 0.55 : 0.75, p = 0;
    for (r = 0; r < n; r++) for (c = 0; c < n; c++, p += 4) {
      var q = (r + 1) * 258 + c + 1, e = eo[q], w = hasW && wat2[r * n + c];
      if (w && e > -3) e = -3;                       // 水なのに高さ 0m 以上 → ごく浅い海の色
      var li = ((e - LO) / STEP) | 0; li = li < 0 ? 0 : li > top ? top : li; li *= 3;
      var dx = (eo[q + 1] - eo[q - 1]) * k, dy = (eo[q + 258] - eo[q - 258]) * k;
      var f = (dx * 0.5 + dy * 0.5 + LZ) / Math.sqrt(dx * dx + dy * dy + 1);
      f = 1 + (e >= 0 ? 0.62 : 0.25) * (f - LZ) / LZ; f = f < 0.5 ? 0.5 : f > 1.22 ? 1.22 : f;
      var R = LUT[li] * f, G = LUT[li + 1] * f, B = LUT[li + 2] * f;
      if (hasW && !w) { R = R * (1 - mix) + R * od[p] / 255 * mix; G = G * (1 - mix) + G * od[p + 1] / 255 * mix; B = B * (1 - mix) + B * od[p + 2] / 255 * mix; }
      o[p] = R > 255 ? 255 : R; o[p + 1] = G > 255 ? 255 : G; o[p + 2] = B > 255 ? 255 : B; o[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }

  function tile(z, x, y, cb) {
    var cv = document.createElement("canvas"); cv.width = cv.height = 256;
    var n = Math.pow(2, z); x = ((x % n) + n) % n;
    function go() {
      if (y < 0 || y >= n) return cb && cb(false);
      var zs = Math.min(Math.max(z - 1, 0), SRC_MAX), d = z - zs, el = null, od = null, need = 1 + (z >= 8 ? 1 : 0), got = 0, failed = false;
      function done() {
        if (++got < need) return;
        if (failed || !el) return cb && cb(false);
        push(function () { paint(cv, z, x, y, el, d, od); if (cb) cb(true); });
      }
      getSrc(zs, x >> d, y >> d, function (e) { el = e; if (!e) failed = true; done(); });
      if (z >= 8) {
        var im = new Image(); im.crossOrigin = "anonymous";
        im.onload = function () {
          try { var c2 = document.createElement("canvas"); c2.width = c2.height = 256; var g2 = c2.getContext("2d", { willReadFrequently: true }); g2.drawImage(im, 0, 0, 256, 256); od = g2.getImageData(0, 0, 256, 256).data; } catch (e) { od = null; }
          done();
        };
        im.onerror = function () { od = null; done(); };       // 道路地図が取れなくても、色分けだけで出す
        if (window.ENMAP) { ENMAP.od(z, x, y, function (a) { od = a; done(); }); return; }   // 英語のときは、英語の地図のデータから下地を描く
        var zo = Math.min(z, 19), dd = z - zo;
        im.src = OSM + zo + "/" + (x >> dd) + "/" + (y >> dd) + ".png";
      }
    }
    if (LUT) go(); else waiting.push(go);
    return cv;
  }

  var api = window.HDRelief = { tile: tile, ready: false, palette: null, version: "c3",
    attribution: "地形 Terrain Tiles（Mapzen／AWS。GEBCO・ETOPO1・SRTM などをまとめたもの）・道路と地名 © OpenStreetMap contributors" };
  loadPalette();
})();
