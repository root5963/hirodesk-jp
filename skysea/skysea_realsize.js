// 空と海：バスと電車を横から見た絵で、道や線路に合う大きさで描く。曲がる時は少しずつ向きを変える
//   ・バス：いつも横から見た絵（右へ進むときは右向き、左へ進むときは左向き。裏返さない）。いちばん寄ったとき（拡大18）に車体の高さが道路の幅ぐらい
//   ・電車：いちばん寄ったときは本当の長さと高さ。引いた地図でも前の半分ぐらい
//   前に戻す：この下の BUS_DEFAULT / TRAIN_DEFAULT を false にする（1か所）。その端末だけ試すなら アドレスに ?busside=0 / ?trainsize=0
(function () {
  "use strict";
  var BUS_DEFAULT = true, TRAIN_DEFAULT = true;
  function sw(q, key, def) {
    try { var m = new RegExp("[?&]" + q + "=([01])").exec(location.search || ""); if (m) return m[1] === "1"; var v = localStorage.getItem(key); if (v === "1" || v === "0") return v === "1"; } catch (e) { }
    return def;
  }
  var bus = sw("busside", "skyseaBusSide", BUS_DEFAULT), train = sw("trainsize", "skyseaTrainSize", TRAIN_DEFAULT);
  function tab(T, z) {   // 拡大の段ごとの大きさ。間はなめらかにつなぐ
    if (z <= T[0][0]) return T[0][1];
    for (var i = 1; i < T.length; i++) if (z <= T[i][0]) { var a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); }
    return T[T.length - 1][1];
  }
  // 大型バス（約10.5m）の車体の長さ（px）
  var BUST = [[7.5, 17], [9, 21], [12, 28], [14, 32], [16, 36], [17, 40], [18, 46]];
  function kindK(model) {   // 小さい車は小さく（ワゴン車 約5.4m・小型バス 約7m）
    var m = String(model || ""); if (/ハイエース|ワゴン|キャラバン/.test(m)) return 0.68; if (/ポンチョ|小型|マイクロ|ローザ|J6/.test(m)) return 0.8; return 1;
  }
  // 電車の長さのもと（px。編成の両数の倍率 1〜1.8 を掛ける前）。寄って本当の長さがこれをこえたら、本当の長さで描く（電車の層がする）
  var TRT = [[7, 24], [9, 36], [12, 62], [14, 74], [16, 90], [18, 110]];
  var THT = [[7, 6], [9, 7], [12, 9.5], [15, 10.5], [18, 12.5]];
  function trainTh(tr, z) { return Math.max(tr, Math.min(tab(THT, z), Math.max(5, tr * 2.4))); }   // 太さ：本当の高さ。引いた地図では見える太さまで

  // 絵のまわりの透明な所を切り、画面の大きさに合わせて段々に縮めておく（小さく描いてもザラザラしない・速い）
  var PC = typeof WeakMap === "function" ? new WeakMap() : null;
  function trim(el) {
    var w = el.naturalWidth || el.width, h = el.naturalHeight || el.height, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var x = cv.getContext("2d", { willReadFrequently: true }); x.drawImage(el, 0, 0);
    var d = x.getImageData(0, 0, w, h).data, row = new Uint32Array(h), colN = new Uint32Array(w), i, j;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 150) { row[j]++; colN[i]++; }
    var x0 = 0, x1 = w - 1, y0 = 0, y1 = h - 1;
    while (y0 < y1 && row[y0] < w * 0.06) y0++; while (y1 > y0 && row[y1] < w * 0.06) y1--;   // ごみの点は数えない
    while (x0 < x1 && colN[x0] < h * 0.06) x0++; while (x1 > x0 && colN[x1] < h * 0.06) x1--;
    if (x1 - x0 < 8 || y1 - y0 < 4) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
    var c = document.createElement("canvas"); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext("2d").drawImage(el, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    return [c];
  }
  function pic(el, wpx) {   // 描く幅（端末の点の数）の1〜2倍の細かさの絵を返す
    var L = PC && PC.get(el);
    if (!L) { try { L = trim(el); } catch (e) { L = [el]; } if (PC) PC.set(el, L); }
    var i = 0;
    while ((L[i].naturalWidth || L[i].width) >= wpx * 2 && (L[i].naturalWidth || L[i].width) > 24) {
      if (!L[i + 1]) { var s = L[i], c = document.createElement("canvas"); c.width = Math.max(1, Math.round((s.naturalWidth || s.width) / 2)); c.height = Math.max(1, Math.round((s.naturalHeight || s.height) / 2)); var g = c.getContext("2d"); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(s, 0, 0, c.width, c.height); L[i + 1] = c; }
      i++;
    }
    return L[i];
  }
  var LB = {};
  function labOk(x, y) {   // 名札が前の名札と重なるなら出さない（1コマごとに数え直す）
    var a = Math.floor(x / 34), b = Math.floor(y / 9), i, j; for (i = -2; i <= 2; i++) for (j = -1; j <= 1; j++) if (LB[(a + i) + "_" + (b + j)]) return false;
    LB[a + "_" + b] = 1; return true;
  }
  //   曲がる時は、少しずつ向きを回す。真北・真南をこえて左右の絵が替わる時は、紙を裏返すようにつなぐ（急に飛ばない）。引いた地図（11より外）では今までどおりすぐ変える
  var FLIP = 550;
  function flipK(t0, t) { if (!t0) return 1; var u = (t - t0) / FLIP; if (u >= 1 || u < 0) return 1; want(50); var s = -1 + 2 * u * u * (3 - 2 * u); return Math.abs(s) < 0.15 ? (s < 0 ? -0.15 : 0.15) : s; }
  function turnTo(A, deg, t) {
    var d = deg == null || !isFinite(deg) ? (A.h == null ? 90 : A.h) : ((deg % 360) + 360) % 360, near = !window.SkyCore || SkyCore.view.z >= 11, cut = A.h == null || !near || t - A.t > 2500, df = cut ? 0 : ((d - A.h) % 360 + 540) % 360 - 180, back = Math.abs(df) > 125, dt = Math.min(0.4, Math.max(0, (t - (A.t || t)) / 1000));
    if (cut || back) A.h = d;   // はじめて見えた時と、折り返し（ほぼ真後ろへ向きが変わった時）は回さない
    else if (Math.abs(df) > 0.4) { var st = df * (1 - Math.exp(-dt / 0.38)), mx = 150 * dt; A.h = (A.h + Math.max(-mx, Math.min(mx, st)) + 360) % 360; if (Math.abs(df) > 1.5) want(50); } else A.h = d;
    var s = Math.sin(A.h * Math.PI / 180), r = A.r;
    if (r == null) r = s >= 0; else if (r && s < -0.2) r = false; else if (!r && s > 0.2) r = true;   // 真北・真南へ進むとき、左右が行ったり来たりしない
    if (A.r != null && r !== A.r && !cut) { if (back) A.fx = t; else A.fy = t; }
    A.r = r; A.t = t; return A;
  }
  // 位置もなめらかに（近い道に置き直した時に、横へ急に飛ばない）。z 12 以上で使う
  function glide(id, lat, lon, t, hard) {   // hard＝なめらかにせず、その点に置く（道の線の上を走っている時）
    var A = ST["p" + id]; if (!A) { if (++stN > 9000) { ST = {}; stN = 0; } A = ST["p" + id] = { t: 0 }; }
    var dy = (lat - A.y) * 111320, dx = (lon - A.x) * 111320 * Math.cos(lat * Math.PI / 180), dd = Math.sqrt(dx * dx + dy * dy);
    if (hard || !A.t || t - A.t > 2500 || !(dd < 160)) { A.y = lat; A.x = lon; } else { var k = 1 - Math.exp(-Math.min(1, (t - A.t) / 1000) / 0.45); A.y += (lat - A.y) * k; A.x += (lon - A.x) * k; if (dd > 1 && window.SkyCore && SkyCore.view.z >= 13.5) want(180); }
    A.t = t; return A;
  }
  // 描き直しの頼み：動いている間だけ。電車などほかの描き直しがあれば、それに乗る。1回描くのに時間がかかる画面ほど間をあける（描く時間は全体の約2割まで）
  var wT = 0, wI = 0, LD = 0;
  function want(ms) {
    if (!window.SkyCore || document.hidden) return;
    var c = 20; try { c = window.__skysea.cost().draw || 20; } catch (e) { }
    var I = Math.max(ms, c * 5); if (wT) { if (I >= wI) return; clearTimeout(wT); }
    wI = I; wT = setTimeout(fire, Math.max(10, LD + I - Date.now()));
  }
  function fire() { var w = LD + wI - Date.now(); if (w > 8) { wT = setTimeout(fire, w); return; } wT = 0; SkyCore.redraw(); }
  var ST = {}, stN = 0;
  // 横から見たバス。views＝{left:前が左の絵, right:前が右の絵}。deg＝進む向き（北0・時計回り）。描いた [長さ, 高さ]
  function drawBus(g, id, x, y, deg, len, views) {
    var A = ST[id], t = Date.now(); LD = t; if (!A) { if (++stN > 9000) { ST = {}; stN = 0; } A = ST[id] = { h: null, t: 0 }; }
    turnTo(A, deg, t);
    var r = A.r, el = r ? views.right : views.left, flip = false; if (!el) { el = r ? views.left : views.right; flip = true; }
    var im = pic(el, len * Math.min(2, window.devicePixelRatio || 1)), h = len * (im.naturalHeight || im.height) / (im.naturalWidth || im.width), sx = flipK(A.fx, t) * (flip ? -1 : 1), sy = flipK(A.fy, t);
    g.save(); g.translate(x, y); g.rotate((r ? A.h - 90 : A.h - 270) * Math.PI / 180); if (sx !== 1 || sy !== 1) g.scale(sx, sy);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.drawImage(im, -len / 2, -h / 2, len, h); g.restore();
    return [len, h];
  }
  function retry(im) { im.onerror = function () { im._n = (im._n || 0) + 1; if (im._n < 7) setTimeout(function () { im.src = im.src; }, 900 * im._n + Math.random() * 500); }; return im; }   // LOADRETRY-20261228 絵が届かなかったら取り直す
  function mirror(el) { var w = el.naturalWidth || el.width, h = el.naturalHeight || el.height, c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"); g.translate(w, 0); g.scale(-1, 1); g.drawImage(el, 0, 0); return c; }
  // 車両の絵がまだ無い電車：路線の色の帯を巻いた2両の横の絵（L＝前が左、R＝前が右）
  var GT = {};
  function genTrain(col) {
    if (GT[col]) return GT[col];
    var W = 800, H = 78, c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d"), i, k;
    function car(x0, nose) {
      x.fillStyle = "#23272b"; for (k = 0; k < 4; k++) { x.beginPath(); x.arc(x0 + [52, 86, 310, 344][k], 69, 8, 0, 6.2832); x.fill(); }
      x.fillStyle = "#4a5158"; x.fillRect(x0 + 120, 60, 156, 10);
      x.fillStyle = "#8d969e"; x.fillRect(x0 + (nose ? 40 : 12), 3, nose ? 344 : 372, 9);
      x.beginPath(); if (nose) { x.moveTo(x0 + 26, 10); x.quadraticCurveTo(x0 + 8, 14, x0 + 4, 62); } else { x.moveTo(x0 + 4, 10); x.lineTo(x0 + 4, 62); } x.lineTo(x0 + 396, 62); x.lineTo(x0 + 396, 10); x.closePath(); x.fillStyle = "#dfe4e8"; x.fill();
      x.save(); x.clip(); x.fillStyle = col; x.fillRect(x0, 44, 400, 11); x.fillRect(x0, 10, 400, 4); x.restore();
      x.fillStyle = "#26343f"; if (nose) { x.beginPath(); x.moveTo(x0 + 22, 18); x.lineTo(x0 + 40, 18); x.lineTo(x0 + 40, 40); x.lineTo(x0 + 12, 40); x.closePath(); x.fill(); }
      for (i = 0; i < 4; i++) { var dx = x0 + 58 + i * 88; x.fillStyle = "#c3cad0"; x.fillRect(dx, 16, 26, 45); x.fillStyle = "#26343f"; x.fillRect(dx + 3, 20, 9, 20); x.fillRect(dx + 14, 20, 9, 20); if (i < 3) x.fillRect(dx + 34, 20, 46, 19); }
      x.fillRect(x0 + 356, 20, 30, 19);
      if (nose) { x.fillStyle = "#fff3c8"; x.fillRect(x0 + 5, 50, 6, 6); }
    }
    car(0, true); car(400, false); x.fillStyle = "#2b3035"; x.fillRect(395, 16, 10, 44);
    return GT[col] = { L: c, R: mirror(c), s: { std: 2, w: W, h: H, v: 1, name: "仮の絵" } };
  }
  function facing(id) { return ST[id] && ST[id].r; }   // いま右向きの絵か
  window.SkyReal = { bus: function () { return bus; }, train: function () { return train; }, busLen: function (z, model) { return tab(BUST, z) * kindK(model); }, trainLen: function (z) { return tab(TRT, z); }, trainTh: trainTh, thAt: function (z) { return tab(THT, z); }, labReset: function () { LB = {}; }, labOk: labOk, drawBus: drawBus, pic: pic, retry: retry, genTrain: genTrain, facing: facing, turnTo: turnTo, flipK: flipK, glide: glide, want: want, tick: function () { LD = Date.now(); },
    set: function (b, t) { if (b != null) bus = !!b; if (t != null) train = !!t; if (window.SkyCore) SkyCore.redraw(); } };   // 確かめ用（その場だけ切り替え）
})();
// 英語のページの訳（バスの説明の新しい文）
(function () {
  var L = window.HD_LANG; if (!L || !L.en || !L.add) return;
  L.add({ x: {
    "いま走っているバス（横から見た絵です。絵の前が、進んでいる向きを向きます。薄い絵は位置が3分以上届いていないバス。押すと詳しく出ます）": "Buses running now (side view; the front of the bus points the way it is going. Pale pictures are buses whose position has not arrived for 3 minutes or more. Tap for details)",
    "少し拡大すると出ます。いちばん拡大すると、道路の幅に収まるくらいの大きさです。右下の「バス」で切り替え。": "Shown when you zoom in a little. At the closest zoom, a bus is about as wide as its road. Use the “Buses” button to turn them on or off."
  } });
})();
