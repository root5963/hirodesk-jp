// 空と海　いまの雪・雨・大雨（動く絵）と、海の波の絵  TENKI-PUB-20261228
// ・気象庁ホームページの公開データを、見ている人の画面が直接読む：アメダス（10分ごと）・天気分布予報・警報
//     雪＝雪だるま／雨＝傘／雪か雨か決まらない所＝傘に雪、雨と雪をまぜて降らせる／大雨・土砂災害の警報以上（と、暴風警報の中の雨）＝斜めの強い雨
// ・観測の時刻が40分より古い時は、いまの天気として出さない
// ・波：海面を計算で描いた動く絵（tenki_art/umi、高さ1メートルごとに16枚。つながった海として敷く）。高さの段階は skysea_wave.js の気象庁のデータ。向きは飾り
// ・前の見た目：アドレスの最後に ?tenki=old
// ・出典：気象庁ホームページ（加工して利用）
(function () {
  "use strict";
  var C = window.SkyCore; if (!C) return;
  var MODE = (/[?&]tenki=(old)/.exec(location.search) || [])[1] || "";
  if (MODE === "old") return;
  var EN = !!(window.HD_LANG && HD_LANG.en); function L2(ja, en) { return EN ? en : ja; }
  var FONT = "'Yu Gothic UI','Hiragino Sans',sans-serif", TAU = Math.PI * 2;
  var show = true; try { show = localStorage.getItem("skyseaTenki") !== "0"; } catch (e) { }
  var dirty = true, still = false;
  try { var mq = window.matchMedia("(prefers-reduced-motion: reduce)"); still = mq.matches; if (mq.addEventListener) mq.addEventListener("change", function () { still = mq.matches; dirty = true; }); } catch (e) { }
  var small = Math.min(window.innerWidth, window.innerHeight) <= 600, FPS = small ? 20 : 25;
  var D = null, busy = false, cv = null, g = null, dpr = 1, W = 0, H = 0, last = 0, btn = null, note = null, src = null, pop = null, marks = [], waves = [], cost = 0, layoutKey = "", landKey = "";

  // ---------- データ ----------
  var J = "https://www.jma.go.jp/bosai/", K = { area: null, obs: "", now: null, hk: "", hw: {}, wm: "", tiles: {}, warn: null, wt: 0 };
  var RAINW = { "03": 3, "43": 4, "33": 5, "09": 3, "49": 4, "39": 5 }, WINDW = { "05": 3, "35": 5 }, SNOWW = { "06": 3, "36": 5, "02": 3, "32": 5 };   // 大雨・土砂災害／暴風／大雪・暴風雪
  var NAME = EN ? { "03": "Heavy rain warning", "43": "Heavy rain warning (level 4)", "33": "Heavy rain emergency warning", "09": "Landslide warning", "49": "Landslide warning (level 4)", "39": "Landslide emergency warning" }
    : { "03": "大雨警報", "43": "大雨危険警報", "33": "大雨特別警報", "09": "土砂災害警報", "49": "土砂災害危険警報", "39": "土砂災害特別警報" };
  var OBS = { 5: "r", 6: "r", 7: "r", 8: "r", 11: "r", 9: "m", 10: "s", 12: "s" };   // アメダスの天気の番号（雨・みぞれ・雪など）
  function get(u, txt) {
    var c = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (c) c.abort(); }, 20000);
    return fetch(u, c ? { signal: c.signal } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return txt ? r.text() : r.json(); }).then(function (v) { clearTimeout(tm); return v; }, function (e) { clearTimeout(tm); throw e; });
  }
  function ok(o, k) { var a = o[k]; return a && a[0] != null && (a.length < 2 || a[1] === 0) ? a[0] : null; }   // 値と品質の組。品質が 0（正常）の時だけ使う
  function p2(n) { return ("0" + n).slice(-2); }
  function tile(x, y) {   // 天気分布予報（5km四方）の絵を読む
    var k = x + "/" + y, u = J + "jmatile/data/wdist/" + K.wm.split("|")[0] + "/none/" + K.wm.split("|")[1] + "/surf/wm/6/" + k + ".png";
    return K.tiles[k] || (K.tiles[k] = new Promise(function (done) {
      var im = new Image(); im.crossOrigin = "anonymous"; im.onerror = function () { done(null); };
      im.onload = function () { try { var c = mk(256, 256), q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(im, 0, 0); done(q.getImageData(0, 0, 256, 256).data); } catch (e) { done(null); } };
      im.src = u; setTimeout(function () { done(null); }, 15000);
    }));
  }
  async function wmKind(la, lo) {
    if (!K.wm) return null; var n = 64, x = (lo + 180) / 360 * n, y = (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * n, tx = Math.floor(x), ty = Math.floor(y), d = await tile(tx, ty);
    if (!d) return null; var i = (Math.min(255, Math.floor((y - ty) * 256)) * 256 + Math.min(255, Math.floor((x - tx) * 256))) * 4; if (d[i + 3] < 128) return null;
    var W3 = [[0, 65, 255, "r"], [160, 210, 255, "m"], [242, 242, 255, "s"]];
    for (var j = 0; j < 3; j++) if (Math.abs(d[i] - W3[j][0]) + Math.abs(d[i + 1] - W3[j][1]) + Math.abs(d[i + 2] - W3[j][2]) < 24) return W3[j][3];
    return null;
  }
  async function warnings() {   // 市町村ごとの警報（注意報と、解除されたものは除く）
    var all = await get(J + "warning/data/r8/map.json"), out = {};
    all.forEach(function (o) { ((o.warning || {}).class20Items || []).forEach(function (it) { (it.kinds || []).forEach(function (k) {
      var s = k.status || ""; if ((RAINW[k.code] || WINDW[k.code] || SNOWW[k.code]) && !/解除|なし|注意報/.test(s)) (out[it.areaCode] = out[it.areaCode] || {})[k.code] = 1;
    }); }); });
    return out;
  }
  function most(ws, T) { var m = 0; for (var c in ws) m = Math.max(m, T[c] || 0); return m; }
  async function read() {
    if (!K.area) K.area = await get("tenki_art/area.json?v=1");
    var lt = (await get(J + "amedas/data/latest_time.txt", 1)).trim(), age = (Date.now() - Date.parse(lt)) / 1000, obs = lt.slice(0, 19).replace(/\D/g, "");
    if (!(age < 2400)) return null;   // 40分より古い観測は「いま」として出さない
    var ja = +lt.slice(5, 7) + "月" + +lt.slice(8, 10) + "日 " + +lt.slice(11, 13) + "時" + lt.slice(14, 16) + "分", en = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+lt.slice(5, 7) - 1] + " " + +lt.slice(8, 10) + ", " + lt.slice(11, 16) + " JST";
    if (K.obs !== obs) { K.now = await get(J + "amedas/data/map/" + obs + ".json"); K.obs = obs; }
    var hk = obs.slice(0, 10) + "0000", now = K.now, ST = K.area.st, MU = K.area.muni, k;
    if (K.hk !== hk) { try { var h = hk === obs ? now : await get(J + "amedas/data/map/" + hk + ".json"); K.hw = {}; for (k in h) if (h[k].weather && h[k].weather[0] != null) K.hw[k] = h[k].weather[0]; K.hk = hk; } catch (e) { } }
    try {   // いまを含む3時間の予報（終わりの時刻が、いまより後でいちばん近いもの）
      var d = new Date(), u = d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + p2(d.getUTCSeconds()), b = null;
      (await get(J + "jmatile/data/wdist/targetTimes.json")).forEach(function (t) { if (t.elements.indexOf("wm") >= 0 && t.validtime >= u && (!b || t.validtime < b.validtime || (t.validtime === b.validtime && t.basetime > b.basetime))) b = t; });
      var w = b ? b.basetime + "|" + b.validtime : ""; if (w !== K.wm) { K.wm = w; K.tiles = {}; }
    } catch (e) { K.wm = ""; }
    if (Date.now() - K.wt > 240000) { try { K.warn = await warnings(); K.wt = Date.now(); } catch (e) { if (Date.now() - K.wt > 900000) K.warn = null; } }
    var TP = [], st = [], wa = [], o, s, n = { r: 0, m: 0, s: 0 }, nm = EN ? 4 : 2;
    for (k in now) if (ST[k] && ok(now[k], "temp") != null) TP.push([ST[k][0], ST[k][1], ok(now[k], "temp")]);
    for (k in now) {
      s = ST[k]; o = now[k]; if (!s) continue;
      var p10 = ok(o, "precipitation10m"), p1 = ok(o, "precipitation1h"), tp = ok(o, "temp"), kind = OBS[K.hw[k]] || null, how = "obs"; if (!(p10 > 0 || kind)) continue;
      if (!kind) { kind = await wmKind(s[0], s[1]); how = "wm"; }
      var t2 = tp;
      if (!kind && t2 == null) { var q = 1e9, qt = null; TP.forEach(function (a) { var g2 = Math.pow(a[0] - s[0], 2) + Math.pow((a[1] - s[1]) * 0.8, 2); if (g2 < q) { q = g2; qt = a[2]; } }); if (q < 0.225 * 0.225 && (qt >= 7 || qt <= -3)) t2 = qt; }   // 気温を測っていない雨量計は、近くの気温がはっきりしている時だけ使う
      if (!kind && t2 != null) { kind = t2 >= 4 ? "r" : t2 <= -1 ? "s" : "m"; how = "temp"; }
      if (how === "wm" && tp != null && ((kind === "s" && tp >= 5) || (kind === "r" && tp <= -2))) { kind = "m"; how = "temp"; }   // 予報と気温が合わない所は決めつけない
      if (!kind) { kind = "m"; how = "none"; }
      var ws = (K.warn && K.warn[s[3]]) || {}, lr = most(ws, RAINW), lw = most(ws, WINDW), ls = most(ws, SNOWW), wd = ok(o, "windDirection"), wv = ok(o, "wind");
      n[kind]++; st.push([s[0], s[1], s[nm], kind, p10 || 0, p1 || 0, tp, wd && wv != null ? -Math.sin(wd * 22.5 * Math.PI / 180) * wv : 0, wv, kind === "r" ? lr || lw : kind === "s" ? ls : Math.max(lr, ls), how]);
    }
    for (k in K.warn || {}) { var r = Object.keys(K.warn[k]).filter(function (c) { return RAINW[c]; }).sort(function (a, b) { return RAINW[b] - RAINW[a]; }), m = MU[k]; if (m && r.length) wa.push([m[0], m[1], m[EN ? 3 : 2], RAINW[r[0]], r.slice(0, 2).map(function (c) { return NAME[c]; }).join(L2("・", " / "))]); }
    wa.sort(function (a, b) { return b[3] - a[3]; });
    return { t: Date.parse(lt) / 1000, obs: L2(ja, en), st: st, warn: wa, warn_ok: !!K.warn, n: n };
  }
  function load() {
    if (D && Date.now() / 1000 - D.t > 2400) { D = null; dirty = true; layoutKey = ""; paint(); }
    if (!show || busy || document.hidden) return; busy = true;
    read().then(function (j) { busy = false; D = j; layoutKey = ""; dirty = true; vKey = ""; paint(); }).catch(function (e) { busy = false; if (!D && tries++ < 3) setTimeout(load, 15000); if (window.SkyTenki) SkyTenki.err = String(e).slice(0, 200); });
  }
  var tries = 0;

  // ---------- 画用紙 ----------
  function sheet() {
    var m = C.g().canvas; if (!m) return false;
    if (!cv) {
      cv = document.createElement("canvas"); cv.id = "tenkiCv"; cv.setAttribute("data-mobfold-skip", "1"); cv.setAttribute("aria-hidden", "true");
      cv.style.cssText = "position:fixed;left:0;top:0;pointer-events:none"; var z = getComputedStyle(m).zIndex; if (z && z !== "auto") cv.style.zIndex = z;
      m.insertAdjacentElement("afterend", cv); g = cv.getContext("2d");
    }
    var wh = C.dims(); dpr = Math.min(1.5, window.devicePixelRatio || 1);
    var w = Math.round(wh[0] * dpr), h = Math.round(wh[1] * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = wh[0] + "px"; cv.style.height = wh[1] + "px"; landKey = layoutKey = ""; }
    W = wh[0]; H = wh[1]; return true;
  }
  function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function hash(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function box(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ---------- 海岸線（波を陸に出さない）----------
  var landP = null, landCv = null, landBusy = false;
  function loadLand() {
    if (landP || landBusy) return; landBusy = true;
    fetch("tenki_art/land.json?v=2", { priority: "high" }).then(function (r) { return r.json(); }).then(function (j) {
      var p = new Path2D();   // 地球1周＝256 の座標
      j.r.forEach(function (a) { var x = 0, y = 0; for (var i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; if (i) p.lineTo(x / 1e4, y / 1e4); else p.moveTo(x / 1e4, y / 1e4); } p.closePath(); });
      landP = p; landKey = ""; dirty = true;
    }).catch(function () { landBusy = false; });
  }
  function fit(c) { if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } }
  function landMask() {
    var a = C.toScr(0, 0), b = C.toScr(0, 10), k = (b[0] - a[0]) / 10, key = [a[0].toFixed(2), a[1].toFixed(2), k.toFixed(3), W, H, dpr, landP ? 1 : 0].join("|");
    if (key === landKey) return true;
    if (landV && landV.w === W && landV.h === H && landV.d === dpr && landV.p === !!landP && performance.now() - movedT < 180 && k / landV.k < 1.8 && k / landV.k > 0.55) return false;   // 動かしている間は作り直さない
    landKey = key; landV = { x: a[0], y: a[1], k: k, w: W, h: H, d: dpr, p: !!landP }; holeOld = true;
    if (!landCv) landCv = mk(8, 8); fit(landCv);
    var c = landCv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, landCv.width, landCv.height); if (!landP) return true;
    var s = k * 360 / 256;
    c.setTransform(s * dpr, 0, 0, s * dpr, (a[0] - 128 * s) * dpr, (a[1] - 128 * s) * dpr);
    c.fillStyle = c.strokeStyle = "#000"; c.lineWidth = 1.4 / s; c.lineJoin = "round"; c.fill(landP, "nonzero"); c.stroke(landP);   // 線も引いて、海岸の細かいぎざぎざをふさぐ（陸の形は LAND2-20270101 で海岸線だけにした。町の境目のすき間はない）
    return true;
  }
  var landV = null, movedT = 0, holeOld = true, maskCv = null, hole = null, AIR = {};
  function inkHole(c, K) {   // INK-20270102 地図に描いた乗り物・印・札・字の形どおりに、波を抜く。字は1文字ずつの形なので、まわりの波はそのまま残る
    var n = 0; function off(x0, y0, x1, y1) { return x1 < 0 || y1 < 0 || x0 > W || y0 > H; }
    c.save(); c.lineCap = c.lineJoin = "round"; c.strokeStyle = c.fillStyle = "#000"; c.setLineDash([]);
    K.v.forEach(function (e) {
      if (n > 400 || off(e.X - e.R, e.Y - e.R, e.X + e.R, e.Y + e.R) || !onSea(e.X, e.Y)) return; n++;
      c.beginPath(); c.moveTo(e.X + e.p[0] * e.kk, e.Y + e.p[1] * e.kk); if (e.p.length < 4) c.lineTo(e.X + e.p[0] * e.kk + 0.01, e.Y + e.p[1] * e.kk); for (var i = 2; i < e.p.length; i += 2) c.lineTo(e.X + e.p[i] * e.kk, e.Y + e.p[i + 1] * e.kk);
      var q = 2 * e.r * e.kk; [[q + 9, 0.25], [q + 5, 0.4], [q + 1, 1]].forEach(function (a) { c.lineWidth = a[0]; c.globalAlpha = a[1]; c.stroke(); });   // ふちはぼかす
    });
    c.globalAlpha = 1; c.lineWidth = 3.4; c.beginPath(); K.l.forEach(function (a) { c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); }); c.stroke();
    K.m.forEach(function (b) { if (off(b[0], b[1], b[2], b[3])) return; c.beginPath(); c.arc((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, (b[2] - b[0]) / 2 + 1, 0, TAU); c.fill(); });
    K.b.forEach(function (b) { if (off(b[0], b[1], b[2], b[3])) return; box(c, b[0], b[1], b[2] - b[0], b[3] - b[1], Math.min(6, (b[3] - b[1]) / 2)); c.fill(); });
    c.textAlign = "left"; c.textBaseline = "middle"; c.lineWidth = 4.4;
    K.t.forEach(function (a) { if (off(a[2], a[3] - 12, a[2] + a[4], a[3] + 12) || !(onSea(a[2], a[3]) || onSea(a[2] + a[4], a[3]))) return; c.font = a[1]; c.strokeText(a[0], a[2], a[3]); c.fillText(a[0], a[2], a[3]); });
    c.restore();
  }
  function mask() {   // 海岸線の型に、船・飛行機の穴を足したもの。地図本体が描き直された時だけ作る
    var fresh = landMask();
    if (holeOld && fresh) {
      holeOld = false; if (!maskCv) maskCv = mk(8, 8); fit(maskCv);
      var c = maskCv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, maskCv.width, maskCv.height); c.drawImage(landCv, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!hole) { hole = mk(64, 64); var h = hole.getContext("2d"), q = h.createRadialGradient(32, 32, 14, 32, 32, 32); q.addColorStop(0, "#000"); q.addColorStop(1, "rgba(0,0,0,0)"); h.fillStyle = q; h.fillRect(0, 0, 64, 64); }
      var K = window.SkyPack && SkyPack.ink ? SkyPack.ink() : null; if (K) { inkHole(c, K); return maskCv; }
      var sn = C.seen ? C.seen() : [], r = Math.max(9, Math.min(26, 5 + C.view.z * 1.6)), n = 0;
      for (var i = sn.length - 1; i >= 0; i--) for (var j = 0; j < sn[i].length && n < 400; j++) {
        var e = sn[i][j], rr = Math.max(r, Math.min(60, (+e[3] || 0) * 0.55)), hit = onSea(e[0], e[1]);
        if (hit) { n++; c.drawImage(hole, e[0] - rr, e[1] - rr, rr * 2, rr * 2); }
      }
    }
    return maskCv;
  }

  // ---------- 波 ----------
  // UMI-20261231 つながった海。海域ごとの丸い絵をやめ、海岸のまわりの海ぜんぶに、上下左右がつながる動く絵（tenki_art/umi/nami_01〜16.webp、高さ1メートルごと）を敷く
  // ・海域と海域の間は、近い海域の高さからなめらかに変える。沖へ行くほど薄くして、地図の海にとけこませる（予測があるのは沿岸の海なので、遠い沖までは出さない）
  // ・umi.png＝海岸からの距離（km）。0.04度の升。水は半分すけるので、下の線や名前が読める
  var ART = {}, COLS = 8, NF = 64, TW = 256, TH = 152, waveCv = null, layCv = null, tileCv = null, sizeCv = null;
  var GX = 213.6177778, GY = 89.8329840, GS = 0.0284444444, GW = 731, GH = 784, dist = null, distBusy = false, sea = null, SEA = [], seaKey = "";
  function art(k) {
    var a = ART[k];
    if (!a) {
      a = ART[k] = { ok: false, im: new Image() }; a.im.onload = function () { a.ok = true; dirty = true; }; a.im.onerror = function () { a.e = "x"; setTimeout(function () { if (ART[k] === a) delete ART[k]; }, 8000); };   // 読めなかったら8秒後に読み直す
      a.im.fetchPriority = "high"; a.im.src = "tenki_art/umi/nami_" + (k < 10 ? "0" : "") + k + ".webp?v=1";
    }
    return a;
  }
  function loadDist() {
    if (dist || distBusy) return; distBusy = true; var im = new Image(); im.fetchPriority = "high";
    im.onload = function () { var c = mk(GW, GH), q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(im, 0, 0); var d = q.getImageData(0, 0, GW, GH).data; dist = new Uint8Array(GW * GH); for (var i = 0; i < dist.length; i++) dist[i] = d[i * 4]; seaKey = ""; dirty = true; };
    im.onerror = function () { setTimeout(function () { distBusy = false; dirty = true; }, 8000); }; im.src = "tenki_art/umi/umi.png?v=1";
  }
  function ss(a, b, v) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
  function wy(la) { var q = Math.sin(la * Math.PI / 180); return (0.5 - Math.log((1 + q) / (1 - q)) / (4 * Math.PI)) * 256; }
  function build() {   // 升ごとの波の高さと、段ごとの型を作る（データか拡大の段が変わった時だけ）
    loadDist(); if (!dist || !SEA.length) return;
    var zs = Math.max(4, Math.min(9, Math.round(C.view.z * 2) / 2)), key = zs + "|" + SEA.map(function (a) { return a.id + ":" + a.h; }).join(","); if (key === seaKey) return; seaKey = key;
    var i, j, n = SEA.length, P = SEA.map(function (a) { return [((a.lon + 180) / 360 * 256 - GX) / GS, (wy(a.lat) - GY) / GS]; });
    var km = 17 / Math.pow(2, zs - 5.4), d0 = Math.max(14, Math.min(34, km * 1.1)), d1 = Math.max(62, Math.min(140, km * 5.2));   // 引いた地図では帯を広くして、とぎれて見えないように
    var KS = [], LK = {}; SEA.forEach(function (a) { if (!LK[a.k]) { LK[a.k] = { k: a.k, T: 0, n: 0 }; KS.push(LK[a.k]); } LK[a.k].T += a.T; LK[a.k].n++; }); KS.sort(function (a, b) { return a.k - b.k; });
    var hs = new Float32Array(GW * GH), al = new Uint8Array(GW * GH), x0 = GW, y0 = GH, x1 = 0, y1 = 0;
    for (j = 0; j < GH; j++) {
      var la = Math.atan(Math.sinh(Math.PI * (1 - 2 * (GY + (j + 0.5) * GS) / 256))), kc = 4.448 * Math.cos(la);   // 1升の長さ km
      for (i = 0; i < GW; i++) {
        var o = j * GW + i, d = dist[o]; if (d >= d1) continue;
        var sw = 0, sh = 0, best = 1e9; for (var m = 0; m < n; m++) { var u = P[m][0] - i, w = P[m][1] - j, q = u * u + w * w; if (q < best) best = q; q = 1 / (q * q + 0.5); sw += q; sh += q * SEA[m].h; }
        var A = (1 - ss(d0, d1, d)) * (1 - ss(150, 230, Math.sqrt(best) * kc)); if (A < 0.01) continue;   // 予測の場所から遠い海には出さない
        hs[o] = sh / sw; al[o] = Math.round(A * 255); if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j;
      }
    }
    function ras(f) { var c = mk(GW, GH), q = c.getContext("2d"), D = q.createImageData(GW, GH), b = D.data; for (var o = 0; o < al.length; o++) if (al[o]) b[o * 4 + 3] = f(o); q.putImageData(D, 0, 0); return c; }
    KS.forEach(function (L, i) {
      L.T /= L.n; if (!i) return; var lo = L.k - 1, r = Math.min(0.5, 0.12 + 0.12 * (L.k - KS[i - 1].k)), bx = [GW, GH, 0, 0];
      L.m = ras(function (o) { var v = Math.round(ss(lo - r, lo + 0.03, hs[o]) * 255); if (v) { var x = o % GW, y = (o - x) / GW; if (x < bx[0]) bx[0] = x; if (y < bx[1]) bx[1] = y; if (x > bx[2]) bx[2] = x; if (y > bx[3]) bx[3] = y; } return v; }); L.b = bx;
    });
    sea = { L: KS, al: al, m: ras(function (o) { return al[o]; }), b: [x0, y0, x1, y1] };
  }
  var BASE = [[48, 156, 232], [47, 150, 226], [46, 143, 218], [45, 137, 209], [43, 131, 200], [42, 124, 191], [42, 118, 182], [42, 111, 172], [42, 106, 164], [43, 101, 155], [44, 97, 146], [46, 95, 139], [48, 93, 133], [50, 92, 127], [52, 92, 122], [54, 91, 118]];   // 段ごとの、ふつうの水の色
  function thin(tc, k) {   // ふつうの水はすけさせ、光・かげ・白い泡ほど濃くする（地図の海にとけこませる）
    var I = tc.getImageData(0, 0, TW, TH), d = I.data, b = BASE[k - 1], s = (k - 1) / 15, a0 = (0.30 + 0.30 * s) * 255, m = 1.5 - 0.3 * s, r = b[0], g1 = b[1], b1 = b[2];
    for (var i = 0; i < d.length; i += 4) { var x = Math.abs(d[i] - r), y = Math.abs(d[i + 1] - g1), z = Math.abs(d[i + 2] - b1); if (y > x) x = y; if (z > x) x = z; x = a0 + x * m; d[i + 3] = x > 247 ? 247 : x; }
    tc.putImageData(I, 0, 0);
  }
  var wKey = "", wT = 0;
  function drawWaves(t) {
    if (!SEA.length) return; build(); if (!sea) return;
    var a0 = C.toScr(0, 0), S = (C.toScr(0, 10)[0] - a0[0]) / 10 * 360 / 256, X = function (i) { return a0[0] + (GX + i * GS - 128) * S; }, Y = function (j) { return a0[1] + (GY + j * GS - 128) * S; };
    function area(b) {   // 画面の中で、その段がある四角（点の単位）。ここだけ塗って軽くする
      var x0 = Math.max(0, Math.floor(X(b[0] - 1) * dpr)), y0 = Math.max(0, Math.floor(Y(b[1] - 1) * dpr)), x1 = Math.min(cv.width, Math.ceil(X(b[2] + 2) * dpr)), y1 = Math.min(cv.height, Math.ceil(Y(b[3] + 2) * dpr)); return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
    }
    var R = area(sea.b); if (R) {
      if (!waveCv) { waveCv = mk(8, 8); layCv = mk(8, 8); tileCv = mk(TW, TH); sizeCv = mk(8, 8); }
      var now = performance.now(), key = [a0[0].toFixed(1), a0[1].toFixed(1), S.toFixed(3), cv.width, cv.height, seaKey].join("|");
      if (key !== wKey || holeOld || now - wT > (small ? 95 : 75)) { wKey = key; wT = now; pour(t, a0, S, X, Y, area, R); }   // 波の絵は1秒に11〜13回で足りる。雪や雨の間のコマでは、前の絵をそのまま使う
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = window.SkyJma && SkyJma.rainOn && SkyJma.rainOn() ? 0.72 : 1; g.drawImage(waveCv, R[0], R[1], R[2], R[3], R[0], R[1], R[2], R[3]); g.globalAlpha = 1;   /* RAINCOL-20261228 雨雲を出している時は波を薄く */ g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (C.view.z >= 6.5) {   // 高さの札
      g.font = "700 12px " + FONT; g.textBaseline = "middle"; g.textAlign = "center";
      waves.forEach(function (v) { var q = C.toScr(v.lat, v.lon), of = OFF["w" + v.lat + "," + v.lon]; if (of && of.v < 0.5) { v.x = null; return; } v.x = q[0] + (of ? of.dx : 0); v.y = q[1] + (of ? of.dy : 0); var s = v.h.toFixed(1) + "m", tw = g.measureText(s).width + 10; g.fillStyle = "rgba(10,16,30,.8)"; box(g, v.x - tw / 2, v.y - 8, tw, 17, 5); g.fill(); g.fillStyle = v.col; g.fillText(s, v.x, v.y + 0.5); });
    }
  }
  function pour(t, a0, S, X, Y, area, R) {
    fit(waveCv); fit(layCv); var c = waveCv.getContext("2d"), l = layCv.getContext("2d"), tc = tileCv.getContext("2d", { willReadFrequently: true }), any = false;
    function on(x, r) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.rect(r[0], r[1], r[2], r[3]); x.clip(); }
    function grid(x, m) { x.setTransform(S * GS * dpr, 0, 0, S * GS * dpr, X(0) * dpr, Y(0) * dpr); x.drawImage(m, 0, 0); }
    var sc = Math.max(0.55, Math.min(1, 0.62 * Math.pow(2, (C.view.z - 5.4) * 0.2))) * (small ? 0.88 : 1), p0 = C.toScr(36, 138), tw = Math.round(TW * sc * dpr), th = Math.round(TH * sc * dpr), ox = Math.round(p0[0] * dpr) % tw - tw, oy = Math.round(p0[1] * dpr) % th - th;   // 絵の大きさ。地図を動かすと絵も一緒に動く
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, waveCv.width, waveCv.height); on(c, R);
    sea.L.forEach(function (L) {
      var r = area(L.b || sea.b); if (!r) return; var a = art(L.k); if (!a.ok) return;
      var f = still ? 20 : ((t / L.T + L.k * 0.37) % 1) * NF, i = Math.floor(f) % NF, q = f - Math.floor(f);
      tc.globalAlpha = 1; tc.drawImage(a.im, i % COLS * TW, Math.floor(i / COLS) * TH, TW, TH, 0, 0, TW, TH);
      if (q > 0.08) { i = (i + 1) % NF; tc.globalAlpha = q; tc.drawImage(a.im, i % COLS * TW, Math.floor(i / COLS) * TH, TW, TH, 0, 0, TW, TH); }   // 次のコマを混ぜて、なめらかに
      thin(tc, L.k); if (sizeCv.width !== tw || sizeCv.height !== th) { sizeCv.width = tw; sizeCv.height = th; } var z = sizeCv.getContext("2d"); z.globalCompositeOperation = "copy"; z.drawImage(tileCv, 0, 0, tw, th);   // 先に大きさを合わせておくと、敷きつめるのが軽い
      function pave(x) { x.setTransform(1, 0, 0, 1, ox, oy); x.fillStyle = x.createPattern(sizeCv, "repeat"); x.fillRect(r[0] - ox, r[1] - oy, r[2], r[3]); }
      if (!L.m) pave(c);
      else {   // 高い段は、その段の場所だけ入れかえる（前の段をその分けずってから足す）
        on(l, r); l.clearRect(r[0], r[1], r[2], r[3]); pave(l); l.globalCompositeOperation = "destination-in"; grid(l, L.m); l.restore();
        c.globalCompositeOperation = "destination-out"; if (any) { on(c, r); grid(c, L.m); c.restore(); } c.globalCompositeOperation = "lighter"; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layCv, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]); c.globalCompositeOperation = "source-over";
      }
      any = true;
    });
    if (any) {
      c.globalCompositeOperation = "destination-in"; grid(c, sea.m); c.globalCompositeOperation = "destination-out"; var m = mask();
      if (m && landV) { var kk = S * 256 / 360 / landV.k; c.setTransform(kk, 0, 0, kk, (a0[0] - landV.x * kk) * dpr, (a0[1] - landV.y * kk) * dpr); c.drawImage(m, 0, 0); }   // 型を作った時の地図の位置から、いまの位置へ合わせて重ねる
    }
    c.restore();
  }
  function onSea(x, y) {   // その場所に波を出しているか（船や飛行機の穴あけ用）
    if (!sea) return false; var a = C.toScr(0, 0), S = (C.toScr(0, 10)[0] - a[0]) / 10 * 360 / 256, i = Math.floor(((x - a[0]) / S + 128 - GX) / GS), j = Math.floor(((y - a[1]) / S + 128 - GY) / GS);
    return i >= 0 && j >= 0 && i < GW && j < GH && sea.al[j * GW + i] > 40;
  }
  window.SkyNami = {   // skysea_wave.js から呼ばれる（海域ごとの場所・段階・高さ・周期）
    on: function () { return true; },
    begin: function () { if (waves.length) dirty = true; waves = []; SEA = []; holeOld = true; },
    sea: function (a, L, r) { loadLand(); SEA.push({ id: a.id, lat: a.lat, lon: a.lon, k: L.k, h: r[2], T: 2 * Math.max(2.4, Math.min(6, r[1] * 0.5)) }); },   // 画面の外の海域も渡す（間の海の高さを決めるため）
    put: function (a, L, r) { waves.push({ lat: a.lat, lon: a.lon, k: L.k, col: L.col, h: r[2] }); }
  };

  // ---------- 印（雪だるま・傘）----------
  var ICON = {};
  function icon(kind, s) {
    var k = kind + "|" + Math.round(s * 2) + "|" + dpr; if (ICON[k]) return ICON[k];
    if (Object.keys(ICON).length > 40) ICON = {};
    var c = mk(s * 1.5 * dpr, s * 1.5 * dpr), x = c.getContext("2d"); x.scale(s / 100 * dpr, s / 100 * dpr); x.translate(75, 75); x.lineJoin = x.lineCap = "round";
    if (kind === "s") snowman(x); else umbrella(x, kind);
    return (ICON[k] = c);
  }
  function ball(x, cx, cy, r) {
    var q = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); q.addColorStop(0, "#ffffff"); q.addColorStop(0.62, "#eef5fc"); q.addColorStop(1, "#b4cbe2");
    x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = q; x.fill(); x.lineWidth = 3; x.strokeStyle = "#3d5a78"; x.stroke();
  }
  function snowman(x) {
    x.fillStyle = "rgba(10,25,45,.32)"; x.beginPath(); x.ellipse(0, 49, 38, 7, 0, 0, TAU); x.fill();
    x.strokeStyle = "#5b3a1e"; x.lineWidth = 5; x.beginPath(); x.moveTo(-26, 12); x.lineTo(-50, -7); x.moveTo(-42, -1); x.lineTo(-51, 3); x.moveTo(26, 12); x.lineTo(50, -9); x.moveTo(42, -3); x.lineTo(43, -14); x.stroke();
    ball(x, 0, 20, 30); ball(x, 0, -20, 22);
    x.fillStyle = "#22303f"; [[-8, -24], [8, -24]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 3.4, 0, TAU); x.fill(); });
    [[0, 16], [0, 28]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 3, 0, TAU); x.fill(); });
    x.strokeStyle = "#22303f"; x.lineWidth = 2.6; x.beginPath(); x.arc(0, -17, 9, 0.35, Math.PI - 0.35); x.stroke();
    x.fillStyle = "#ff8a1f"; x.beginPath(); x.moveTo(-1, -20); x.lineTo(16, -15.5); x.lineTo(-1, -14); x.closePath(); x.fill(); x.strokeStyle = "#b85a08"; x.lineWidth = 1.2; x.stroke();
    x.fillStyle = "#e23b3b"; x.strokeStyle = "#8f1717"; x.lineWidth = 2; x.beginPath(); x.moveTo(-20, -6); x.quadraticCurveTo(0, 7, 20, -6); x.lineTo(21, 2); x.quadraticCurveTo(0, 15, -21, 2); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(9, 6); x.lineTo(20, 4); x.lineTo(23, 24); x.lineTo(13, 26); x.closePath(); x.fill(); x.stroke();
    var b = x.createLinearGradient(-16, 0, 16, 0); b.addColorStop(0, "#5aa7ef"); b.addColorStop(1, "#1d5fae"); x.fillStyle = b; x.strokeStyle = "#123c6e"; x.lineWidth = 2.6;
    x.beginPath(); x.moveTo(-17, -36); x.lineTo(17, -36); x.lineTo(12, -57); x.lineTo(-12, -57); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-21, -36); x.lineTo(21, -36); x.lineWidth = 6; x.strokeStyle = "#123c6e"; x.stroke();
  }
  function umbrella(x, kind) {
    var st = kind === "h", mix = kind === "m", c1 = st ? "#ff5a4d" : mix ? "#9dbcff" : "#5cc0ff", c2 = st ? "#b3141c" : mix ? "#3d59b8" : "#1266c4", ed = st ? "#4e0509" : mix ? "#1a2860" : "#082e5e";
    x.save(); if (st) x.rotate(-0.22);
    x.strokeStyle = "#3a2410"; x.lineWidth = 8; x.beginPath(); x.moveTo(0, -46); x.lineTo(0, 36); x.arc(9, 36, 9, Math.PI, 0, true); x.stroke();
    x.strokeStyle = "#b9803f"; x.lineWidth = 4; x.stroke();
    var q = x.createLinearGradient(-30, -45, 30, 5); q.addColorStop(0, c1); q.addColorStop(1, c2);
    x.beginPath(); x.moveTo(-50, 2); x.bezierCurveTo(-48, -30, -24, -44, 0, -44); x.bezierCurveTo(24, -44, 48, -30, 50, 2);
    x.quadraticCurveTo(41, -8, 33, 1); x.quadraticCurveTo(25, -9, 16.5, 1); x.quadraticCurveTo(8, -9, 0, 1); x.quadraticCurveTo(-8, -9, -16.5, 1); x.quadraticCurveTo(-25, -9, -33, 1); x.quadraticCurveTo(-41, -8, -50, 2); x.closePath();
    x.fillStyle = q; x.fill(); x.lineWidth = 3.6; x.strokeStyle = ed; x.stroke();
    x.lineWidth = 2; x.globalAlpha = 0.55; x.beginPath(); x.moveTo(0, -44); x.quadraticCurveTo(-15, -28, -16.5, 1); x.moveTo(0, -44); x.quadraticCurveTo(15, -28, 16.5, 1); x.moveTo(0, -44); x.quadraticCurveTo(-32, -34, -33, 1); x.moveTo(0, -44); x.quadraticCurveTo(32, -34, 33, 1); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = "rgba(255,255,255,.42)"; x.beginPath(); x.ellipse(-22, -27, 11, 4.5, -0.75, 0, TAU); x.fill();
    if (mix) { x.fillStyle = "#fbfdff"; x.strokeStyle = "#7f9cbd"; x.lineWidth = 2; x.beginPath(); x.moveTo(-34, -28); x.bezierCurveTo(-24, -48, -10, -54, 1, -53); x.bezierCurveTo(14, -53, 28, -45, 35, -27); x.quadraticCurveTo(28, -34, 21, -28); x.quadraticCurveTo(13, -36, 5, -29); x.quadraticCurveTo(-4, -36, -12, -28); x.quadraticCurveTo(-22, -35, -34, -28); x.closePath(); x.fill(); x.stroke(); }
    x.restore();
  }

  // ---------- 降るもの：幅 w・高さ h、(x,y) は上のまん中。sl＝横へ流れる割合（右が正）----------
  function air(x, y, w, h, c, a) {   // 白い粒が明るい地図でも見えるように、うしろを少しだけ暗くする
    var k = c + a, o = AIR[k];
    if (!o) { o = AIR[k] = mk(128, 128); var z = o.getContext("2d"), q = z.createRadialGradient(64, 64, 1, 64, 64, 50); q.addColorStop(0, "rgba(" + c + "," + a + ")"); q.addColorStop(0.55, "rgba(" + c + "," + a * 0.75 + ")"); q.addColorStop(1, "rgba(" + c + ",0)"); z.fillStyle = q; z.fillRect(0, 0, 128, 128); }
    g.drawImage(o, x - w, y + h * 0.45 - h, w * 2, h * 2);
  }
  function fade(u) { return u < 0.12 ? u / 0.12 : u > 0.82 ? (1 - u) / 0.18 : 1; }
  function cry(x, y, r, a) { g.beginPath(); for (var k = 0; k < 3; k++) { var c = Math.cos(a + k * Math.PI / 3) * r, s = Math.sin(a + k * Math.PI / 3) * r; g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); } g.stroke(); }
  function snow(m, t, x, y, w, h, n, sl) {
    for (var i = 0; i < n; i++) {
      var r = hash(m.id * 31 + i), r2 = hash(m.id * 17 + i * 3.3), u = (t * (0.17 + r2 * 0.12) + r) % 1;
      var fx = x + ((i + 0.5) / n - 0.5 + (r2 - 0.5) * 0.16) * w + Math.sin(t * (0.9 + r) + i * 2.1) * w * 0.07 + sl * u * h * 0.5, fy = y + u * h, z = m.s * (0.045 + r2 * 0.045);
      g.globalAlpha = Math.max(0, fade(u));
      if (i % 3 === 0 && m.s > 30) {   // 六角の結晶
        g.strokeStyle = "rgba(40,70,110,.55)"; g.lineWidth = z * 0.95; cry(fx, fy, z * 1.75, t * 0.6 + i); g.strokeStyle = "#ffffff"; g.lineWidth = z * 0.5; cry(fx, fy, z * 1.75, t * 0.6 + i);
      } else { g.beginPath(); g.arc(fx, fy, z + 0.9, 0, TAU); g.fillStyle = "rgba(50,85,130,.5)"; g.fill(); g.beginPath(); g.arc(fx, fy, z, 0, TAU); g.fillStyle = "#ffffff"; g.fill(); }
    }
    g.globalAlpha = 1;
  }
  function rain(m, t, x, y, w, h, n, sl) {   // ポツポツ：しずくの形と、下ではねる輪
    for (var i = 0; i < n; i++) {
      var r = hash(m.id * 13 + i * 1.7), r2 = hash(m.id * 7 + i * 5.1), u = (t * (0.62 + r2 * 0.25) + r) % 1, fall = Math.min(1, u / 0.8);
      var fx = x + ((i + 0.5) / n - 0.5 + (r2 - 0.5) * 0.12) * w + sl * fall * h * 0.5, fy = y + fall * h, z = m.s * (0.05 + r2 * 0.02);
      if (u < 0.8) {
        g.save(); g.translate(fx, fy); g.rotate(-Math.atan(sl * 0.5)); g.globalAlpha = Math.min(1, u / 0.08);
        g.beginPath(); g.moveTo(0, -z * 3); g.quadraticCurveTo(z * 1.15, -z * 0.6, z, z * 0.2); g.arc(0, z * 0.2, z, 0, Math.PI); g.quadraticCurveTo(-z * 1.15, -z * 0.6, 0, -z * 3); g.closePath();
        g.lineWidth = 1.6; g.strokeStyle = "rgba(8,34,70,.75)"; g.stroke(); g.fillStyle = "#a9deff"; g.fill(); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(-z * 0.3, z * 0.05, z * 0.3, 0, TAU); g.fill(); g.restore();
      } else { var q = (u - 0.8) / 0.2; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(fx, y + h + z, z * (0.8 + q * 2.6), z * (0.3 + q * 0.9), 0, 0, TAU); g.lineWidth = 2.6; g.strokeStyle = "rgba(8,34,70,.45)"; g.stroke(); g.lineWidth = 1.4; g.strokeStyle = "#d4f0ff"; g.stroke(); }
    }
    g.globalAlpha = 1;
  }
  function spear(m, t, x, y, w, h, n, dir) {   // 槍のような雨：長くとがった線が、斜めに速く
    var an = 0.62 * dir, dx = Math.sin(an), dy = Math.cos(an), i, j;
    for (i = 0; i < n; i++) {
      var r = hash(m.id * 23 + i * 2.9), r2 = hash(m.id * 5 + i * 7.7), u = (t * (1.7 + r2 * 0.9) + r) % 1, len = m.s * (0.62 + r2 * 0.5), th = m.s * (0.028 + r2 * 0.022);
      var cx = x + ((i + 0.5) / n - 0.5) * w * 1.15 + (u - 0.5) * h * dx / dy, cy = y + u * h, hx = cx + dx * len / 2, hy = cy + dy * len / 2, nx = hx - dx * len * 0.22, ny = hy - dy * len * 0.22;
      g.globalAlpha = Math.min(1, Math.sin(Math.PI * u) * 1.5);
      g.beginPath(); g.moveTo(cx - dx * len / 2, cy - dy * len / 2); g.lineTo(nx + dy * th * 1.5, ny - dx * th * 1.5); g.lineTo(hx, hy); g.lineTo(nx - dy * th * 1.5, ny + dx * th * 1.5); g.closePath();
      g.lineWidth = 1.8; g.strokeStyle = "rgba(6,24,56,.7)"; g.stroke(); g.fillStyle = i % 4 ? "#bfe6ff" : "#ffffff"; g.fill();
    }
    for (j = 0; j < 5; j++) {   // 地面ではねるしぶき
      var qq = t * 2.3 + hash(m.id + j * 9.1), q = qq % 1, sx = x + (hash(m.id * 3 + j + Math.floor(qq)) - 0.5) * w + dx * h * 0.35, z = m.s * 0.06;
      g.globalAlpha = 1 - q; g.strokeStyle = "#e6f7ff"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx - z * q * 3, y + h - z * 3 * q); g.lineTo(sx - z, y + h); g.moveTo(sx + z * q * 3, y + h - z * 3 * q); g.lineTo(sx + z, y + h); g.stroke();
    }
    g.globalAlpha = 1;
  }

  // ---------- どこに印を出すか（重ならないように、強い所から順に置く）----------
  function size() { return Math.max(small ? 21 : 23, Math.min(small ? 46 : 56, 24 + (C.view.z - 5.2) * 6.5)); }
  function layout() {
    var a = C.toScr(36, 138), b = C.toScr(35, 139), key = [a[0].toFixed(1), a[1].toFixed(1), b[0].toFixed(1), W, H, D.t].join("|"); if (key === layoutKey) return; layoutKey = key;
    if (C.view.z < 4) { marks = []; return; }
    var s = size(), L = [], out = [], gx = s * 1.75, gy = s * 2.25;
    D.warn.forEach(function (w, i) { L.push({ id: 5000 + i, lat: w[0], lon: w[1], nm: w[2], k: "h", lv: w[3], txt: w[4], p: 1000 + w[3] * 10, ex: 0 }); });
    D.st.forEach(function (q, i) {
      var hv = q[3] === "r" && q[9] >= 3;
      L.push({ id: i + 1, lat: q[0], lon: q[1], nm: q[2], k: hv ? "h" : q[3], lv: q[9], mm: q[4], m1: q[5], tp: q[6], ex: q[7], wv: q[8], how: q[10], p: (hv ? 900 : 0) + (q[10] === "obs" ? 6 : 0) + q[4] * 4 + q[5] });
    });
    L.sort(function (x, y) { return y.p - x.p; });
    L.forEach(function (m) {
      var q = C.toScr(m.lat, m.lon); if (q[0] < -s * 2 || q[0] > W + s * 2 || q[1] < -s || q[1] > H + s * 3) return;
      m.big = m.k === "h" ? 1.25 : 1;
      for (var i = 0; i < out.length; i++) { var o = out[i], f = (m.big + o.big) / 2; if (Math.abs(o.x - q[0]) < gx * f && Math.abs(o.y - q[1]) < gy * f) return; }
      m.x = m.x0 = q[0]; m.y = m.y0 = q[1]; m.s = m.s0 = s * (m.k === "h" ? 1.12 : 1); out.push(m);
    });
    marks = out.slice(0, small ? 40 : 70).sort(function (x, y) { return x.y - y.y; });
  }
  // ---------- 名前をよける（YOKE-20270102）----------
  // 雪だるま・傘・波の高さの札が、地図の名前・数の札・乗り物に重なる時は、絵や札の方をずらす。雪だるまと傘は、本当の場所に点を打って線で結ぶ
  // 近くに置けなければ少し小さくし、それでも置けない時だけ出さない（拡大すると出る）。大雨などの警報は必ず出す
  var OFF = {}, NB = [], seatT = 0, seatF = 0, FSZ = {}, yokeN = {}, chg = 0;
  function fsz(f) { return FSZ[f] || (FSZ[f] = +(/([\d.]+)px/.exec(f) || [0, 12])[1]); }
  function cross(a, b, q) { return a[0] - q < b[2] && a[2] + q > b[0] && a[1] - q < b[3] && a[3] + q > b[1]; }
  var bits = null, bitsKey = "", BW = 0, BH = 0, bitCv = null;
  function onLand(x, y) {   // 波の札を陸の上に置かないため。陸の型を小さくした写しで見る
    if (!landP || !landCv || !landV) return false;
    if (bitsKey !== landKey) { bitsKey = landKey; BW = Math.ceil(W / 4); BH = Math.ceil(H / 4); if (!bitCv) bitCv = mk(8, 8); bitCv.width = BW; bitCv.height = BH; var q = bitCv.getContext("2d", { willReadFrequently: true }); q.drawImage(landCv, 0, 0, BW, BH); bits = q.getImageData(0, 0, BW, BH).data; }
    var a = C.toScr(0, 0), r = (C.toScr(0, 10)[0] - a[0]) / 10 / landV.k, i = Math.floor(((x - a[0]) / r + landV.x) / 4), j = Math.floor(((y - a[1]) / r + landV.y) / 4); return i >= 0 && j >= 0 && i < BW && j < BH && bits[(j * BW + i) * 4 + 3] > 90;
  }
  function shape(it, x, y, k) {   // その場所に置いた時に、絵・降るもの・札がふさぐ四角
    if (it.w) return [[x - it.tw / 2, y - 8, x + it.tw / 2, y + 9]];
    var m = it.m, s = m.s0 * k, L = m.k === "h", h = s * (L ? 1.55 : 1.15), w = s * (L ? 2 : 1.1), top = y - h - (L ? 0 : s * 0.1), iy = top - s * (L ? 0.18 : 0.42), d = Math.max(-1.1, Math.min(1.1, (m.ex || 0) / 9)) * h * 0.5;
    var o = [[x - s * 0.52, iy - s * 0.58, x + s * 0.52, iy + s * 0.55], [x - w / 2 + (L ? 0 : Math.min(0, d)), top, x + w / 2 + (L ? 0 : Math.max(0, d)), y + 2]]; if (it.tw && !it.nl) o.push([x - it.tw / 2, y + 4, x + it.tw / 2, y + 21]); return o;
  }
  function wide(t) { var w = 0; for (var i = 0; i < t.length; i++) w += t.charCodeAt(i) > 255 ? 11.8 : 6.6; return w; }
  function seat(now) {
    var z = C.view.z, K = window.SkyPack && SkyPack.ink ? SkyPack.ink() : null, L = [], fresh = false, e = seatF ? 1 - Math.exp(-Math.min(300, now - seatF) / 160) : 1; seatF = now; if (still) e = 1;
    if (show && D) { layout(); marks.forEach(function (m) { L.push({ key: "m" + m.id, m: m, x: m.x0, y: m.y0, r: m.s0, p: m.k === "h" ? 1e6 + m.p : m.p, tw: z >= 7.2 || (m.k === "h" && m.txt) ? (m.tw || wide(m.txt || m.nm + " 0.5mm") + 12) : 0 }); }); }
    if (z >= 6.5) waves.forEach(function (v) { var q = C.toScr(v.lat, v.lon); L.push({ key: "w" + v.lat + "," + v.lon, w: 1, x: q[0], y: q[1], r: 34, p: -1, tw: v.h.toFixed(1).length * 7.4 + 21 }); });
    if (!K) { OFF = {}; NB = []; L.forEach(function (it) { if (it.m) { it.m.x = it.x; it.m.y = it.y; it.m.s = it.m.s0; } }); return; }
    L.forEach(function (it) { it.o = OFF[it.key]; if (!it.o) fresh = true; });
    if (fresh || now - seatT > 130) { seatT = now; settle(L, K, now); }
    L.forEach(function (it) {
      var o = it.o; if (o.neu) { o.dx = o.tx; o.dy = o.ty; o.k = o.tk; o.v = o.tv; o.neu = false; } else { o.dx += (o.tx - o.dx) * e; o.dy += (o.ty - o.dy) * e; o.k += (o.tk - o.k) * e; o.v += (o.tv - o.v) * e; } o.t = now;
      if (it.m) { if (o.v < 0.12) { it.m.x = it.m.y = -9999; } else { it.m.x = it.x + o.dx; it.m.y = it.y + o.dy; } it.m.s = it.m.s0 * o.k * (0.35 + 0.65 * o.v); it.m.nl = o.nl; }
    });
  }
  var DIR = [0, 6, 3, 9, 1, 5, 11, 7, 2, 4, 10, 8].map(function (i) { return [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]; });
  function settle(L, K, now) {
    var t0 = performance.now(), moving = now - movedT < 150, V = [], put = [], zk = C.view.z.toFixed(1); NB = [];
    K.t.forEach(function (a) { var h = fsz(a[1]) * 0.56; if (a[2] < W && a[2] + a[4] > 0 && a[3] > -20 && a[3] < H + 20) NB.push([a[2] - 1, a[3] - h, a[2] + a[4] + 1, a[3] + h]); });
    K.b.forEach(function (b) { if (b[0] < W && b[2] > 0 && b[1] < H && b[3] > 0) NB.push(b); });
    K.v.forEach(function (e) { var r = e.R * e.kk * 0.6; V.push([e.X - r, e.Y - r, e.X + r, e.Y + r]); });
    var ks = Object.keys(OFF); if (ks.length > 500) ks.forEach(function (q) { if (now - OFF[q].t > 20000) delete OFF[q]; });
    L.sort(function (a, b) { return (b.p >= 1e6) - (a.p >= 1e6) || (b.o ? 1 : 0) - (a.o ? 1 : 0) || b.p - a.p || (a.key < b.key ? -1 : 1); });
    L.forEach(function (it) {
      var o = it.o, neu = !o, x = it.x, y = it.y; if (neu) o = it.o = OFF[it.key] = { dx: 0, dy: 0, k: 1, v: 1, tx: 0, ty: 0, tk: 1, tv: 1, at: -1e9, neu: true };
      it.nl = o.nl || 0; if (moving && !neu) { if (o.tv) put = put.concat(shape(it, x + o.tx, y + o.ty, o.tk)); return; }   // 地図を動かしている間は、置き場所を変えない
      var rc = it.r * 4.4 + it.tw / 2 + 30, area = [x - rc, y - rc, x + rc, y + rc], n1 = NB.filter(function (b) { return cross(area, b, 0); }), v1 = V.filter(function (b) { return cross(area, b, 0); }), p1 = put.filter(function (b) { return cross(area, b, 0); });
      function ok(dx, dy, kk, gap, veh) {
        var S = shape(it, x + dx, y + dy, kk), i, j; for (i = 0; i < S.length; i++) { var a = S[i]; for (j = 0; j < n1.length; j++) if (cross(a, n1[j], gap)) return false; for (j = 0; j < p1.length; j++) if (cross(a, p1[j], 2)) return false; if (veh) for (j = 0; j < v1.length; j++) if (cross(a, v1[j], 0)) return false; }
        return !(it.w && (dx || dy)) || (onSea(x + dx, y + dy) && !onLand(x + dx, y + dy));
      }
      function set(dx, dy, kk, v, nv) { if (o.tx !== dx || o.ty !== dy || o.tv !== v) { o.at = now; chg++; } o.tx = dx; o.ty = dy; o.tk = kk; o.tv = v; o.nv = nv; o.nl = it.nl; o.z = zk; if (v) put = put.concat(shape(it, x + dx, y + dy, kk)); }
      it.nl = 0; var home = !neu && o.tv && !o.tx && !o.ty && o.tk === 1, rest = now - o.at > 1200;
      if (ok(0, 0, 1, home ? 1 : neu ? 3 : 5, !(home && o.nv)) && (home || neu || rest)) return set(0, 0, 1, 1, 0);
      it.nl = o.nl || 0; if (!neu && o.tv && (o.z === zk || (!o.nl && o.tk === 1)) && ok(o.tx, o.ty, o.tk, 1, !o.nv)) { if (o.tk < 1 && rest && ok(o.tx, o.ty, 1, 5, 1)) return set(o.tx, o.ty, 1, 1, 0); return set(o.tx, o.ty, o.tk, 1, o.nv); }
      if (!neu && !o.tv && !rest) return;
      var R = it.w ? [[1, 0.5, 1.7, 1], [1, 0.5, 2.9, 1], [1, 0.5, 2.9, 0]] : [[1, 0.35, 1.1, 1], [0.8, 0.35, 1.1, 1], [1, 0.35, 1.1, 0], [0.8, 0.35, 1.1, 0], [0.64, 0.35, 1.1, 0], [1, 1.2, 1.8, 0], [0.8, 1.2, 1.8, 0], [0.64, 1.2, 2.6, 0], [1, 0.35, 1.1, 0, 1], [0.8, 0.35, 1.8, 0, 1], [0.64, 0.35, 2.6, 0, 1]];   // 近い所から。遠くへやるより、少し小さくする。最後は観測所の名前の札を外す（押すと名前が出る）
      for (var i = 0; i < R.length; i++) {
        var kk = R[i][0], veh = R[i][3]; it.nl = R[i][4] || 0; if (ok(0, 0, kk, 3, veh)) return set(0, 0, kk, 1, veh ? 0 : 1);
        for (var d = R[i][1]; d <= R[i][2]; d += 0.24) for (var q = 0; q < 12; q++) { var dx = DIR[q][0] * d * it.r, dy = DIR[q][1] * d * it.r; if (ok(dx, dy, kk, 3, veh)) return set(dx, dy, kk, 1, veh ? 0 : 1); }
      }
      it.nl = 0; if (it.p >= 1e6) return set(0, 0, 0.8, 1, 1);   // 警報は必ず出す
      set(0, 0, it.w ? 1 : 0.64, 0, 0);
    });
    var c = 0, sh = 0, hd = 0; L.forEach(function (it) { var o = it.o; if (!o.tv) { hd++; return; } if (o.tx || o.ty) sh++; if (shape(it, it.x + o.tx, it.y + o.ty, o.tk).some(function (a) { return NB.some(function (b) { return cross(a, b, 0); }); })) c++; }); yokeN = { n: L.length, moved: sh, hidden: hd, over: c, ms: +(performance.now() - t0).toFixed(1), chg: chg };
  }
  function tether(m) {   // ずらした絵から、本当の場所まで。名前の上には引かない
    var dx = m.x0 - m.x, dy = m.y0 - m.y, d = Math.sqrt(dx * dx + dy * dy); if (m.x < -9000 || d < Math.max(9, m.s * 0.3)) return;
    var ax = m.x, ay = m.y - m.s * 0.5; dx = m.x0 - ax; dy = m.y0 - ay; d = Math.sqrt(dx * dx + dy * dy);
    function on(x, y, q) { for (var i = 0; i < NB.length; i++) { var b = NB[i]; if (x > b[0] - q && x < b[2] + q && y > b[1] - q && y < b[3] + q) return true; } return false; }
    g.beginPath(); for (var u = 0, pen = false; u <= d; u += 2) { var x = ax + dx * u / d, y = ay + dy * u / d; if (on(x, y, 1)) pen = false; else if (pen) g.lineTo(x, y); else { g.moveTo(x, y); pen = true; } }
    g.lineWidth = 2.6; g.strokeStyle = "rgba(8,14,24,.75)"; g.stroke(); g.lineWidth = 1.1; g.strokeStyle = "#ffe27a"; g.stroke();
    if (!on(m.x0, m.y0, 1)) { g.beginPath(); g.arc(m.x0, m.y0, 2.4, 0, TAU); g.fillStyle = "#ffe27a"; g.fill(); g.lineWidth = 1; g.strokeStyle = "rgba(8,14,24,.9)"; g.stroke(); }
  }

  function drawMarks(t) {
    layout(); if (!marks.length) return;
    var zoomed = C.view.z >= 7.2, k = marks.length > 45 ? 0.7 : 1;
    marks.forEach(tether);
    marks.forEach(function (m) {
      if (m.x < -9000) return;
      var s = m.s, h = s * 1.15, w = s * 1.15, top = m.y - h - s * 0.1, iy = top - s * 0.42, sl = Math.max(-1.1, Math.min(1.1, (m.ex || 0) / 9));   // 点の場所＝降っている先
      if (m.k === "h") {
        w = s * 1.75; h = s * 1.55; top = m.y - h; iy = top - s * 0.18;
        air(m.x, top - s * 0.3, w, h * 1.25, "8,20,48", 0.62); spear(m, t, m.x, top - s * 0.35, w, h * 1.18, Math.round((m.lv >= 5 ? 22 : m.lv >= 4 ? 18 : 15) * k), (m.ex || 0) > 0.5 ? 1 : -1);
      } else if (m.k === "s") { var hs = m.lv >= 3; air(m.x, top, w, h, "24,52,92", 0.42); snow(m, t, m.x, top, w * (hs ? 1.3 : 1), h, Math.round((hs ? 18 : 8 + Math.min(4, (m.mm || 0) * 2)) * k), sl); }
      else if (m.k === "r") { air(m.x, top, w, h, "10,36,74", 0.42); rain(m, t, m.x, top, w * 0.95, h, Math.max(4, Math.round((5 + Math.min(6, (m.mm || 0) * 1.6)) * k)), sl); }
      else { air(m.x, top, w, h, "18,44,84", 0.42); rain(m, t, m.x, top, w * 0.95, h, 3, sl); snow(m, t, m.x, top, w, h, 4, sl); }
      g.drawImage(icon(m.k, s), m.x - s * 0.75, iy - s * 0.75, s * 1.5, s * 1.5);
      var tx = m.k === "h" ? (m.txt || m.nm + L2(" 強い雨", ": strong rain")) : m.nm + (m.mm ? " " + m.mm + "mm" : "");
      if (!m.nl && (zoomed || (m.k === "h" && m.txt))) {
        g.font = "700 " + (m.k === "h" ? 12 : 11.5) + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; var tw = m.tw = g.measureText(tx).width + 10;
        g.fillStyle = m.k === "h" ? (m.lv >= 5 ? "rgba(20,4,24,.95)" : m.lv >= 4 ? "rgba(120,30,160,.94)" : "rgba(190,24,30,.94)") : "rgba(10,18,34,.78)"; box(g, m.x - tw / 2, m.y + 4, tw, 17, 5); g.fill(); g.fillStyle = "#fff"; g.fillText(tx, m.x, m.y + 13);
      }
    });
  }

  // ---------- 動かす ----------
  function clear() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  var vKey = "", rafT = 0, slow = 16;
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) { rafT = 0; return; }
    if (rafT) { var dt = Math.min(400, now - rafT); slow = slow * 0.94 + dt * 0.06; } rafT = now;
    var need = (show && D) || SEA.length;
    if (!need) { if (dirty && g) clear(); dirty = false; return; }
    var v = C.view, k = v.cx.toFixed(7) + v.cy.toFixed(7) + v.z.toFixed(4), moved = k !== vKey, gap = Math.max(1000 / FPS, cost * 3.2, slow > 45 ? Math.min(500, slow * 3) : 0); if (moved) movedT = now;   // 重い画面では間をあける
    if (still && now - last > 500) dirty = true;   // 止まった絵の設定でも、名前が動いたらよける
    if (!moved && (still ? !dirty : now - last < gap)) return;
    if (!sheet()) return;
    var t0 = performance.now(), t = still ? 1234.5 : Date.now() / 1000 % 100000; vKey = k; dirty = false; last = now; clear();
    try { seat(now); drawWaves(t); if (show && D) drawMarks(t); } catch (e) { window.SkyTenki.err = String(e && e.stack || e).slice(0, 300); }
    var c = performance.now() - t0; cost = cost ? cost * 0.85 + c * 0.15 : c;
  }

  // ---------- ボタン・出典・押したときの札 ----------
  // 出典の行の置き場所：パソコンは下の出典の帯の上、携帯は上の「時点」の札のすぐ下
  var PLACE = "@media(min-width:760px){#wvNote,#tkSrc{left:190px!important;bottom:calc(var(--at-h,40px) + 30px)!important;font-size:12px!important}#jmaNote{bottom:calc(var(--at-h,40px) + 56px)!important}#inNote{bottom:calc(var(--at-h,40px) + 82px)!important}}" +
    "@media(max-width:759px){#wvNote,#tkSrc{left:8px!important;right:8px!important;top:calc(82px + env(safe-area-inset-top,0px))!important;bottom:auto!important;max-width:none!important;text-align:center;font-size:11px!important;box-sizing:border-box;z-index:4!important}#inNote{top:calc(122px + env(safe-area-inset-top,0px))!important}#pubSnap{font-size:11.5px!important}}";
  function css() {
    if (document.getElementById("tkCss")) return; var s = document.createElement("style"); s.id = "tkCss";
    s.textContent = "#tkSrc{position:fixed;z-index:55;left:8px;bottom:4px;font:400 10.5px " + FONT + ";color:#cfe0f5;background:rgba(10,16,30,.7);padding:2px 7px;border-radius:6px;max-width:min(92vw,520px)}#tkNote{position:fixed;z-index:55;left:50%;top:64px;transform:translateX(-50%);font:700 13px " + FONT + ";color:#fff;background:#b3141c;padding:4px 10px;border-radius:8px;white-space:nowrap}" +
      "#tkPop{position:fixed;z-index:61;font:400 13px " + FONT + ";color:#eaf4ff;background:rgba(10,16,30,.95);border:1px solid #4a6a8f;border-radius:10px;padding:8px 11px;line-height:1.55;max-width:min(92vw,290px)}" + PLACE + "#tkPop b{font-size:14.5px}#tkPop .s{font-size:11px;color:#b8c8dc}";
    document.head.appendChild(s);
  }
  function paint() {
    if (btn) { btn.textContent = L2("雪と雨", "Snow & rain"); btn.title = L2("いま雪・雨が降っている所と大雨の警報を、動く絵で出す・消す（気象庁）", "Show or hide where it is snowing or raining now, and heavy rain warnings (Japan Meteorological Agency)"); try { C.zbSet(btn, show); } catch (e) { } }
    css();
    // 出典と観測の時刻は1行に。波の出典の行があれば、そこにまとめる
    var wn = document.getElementById("wvNote"), wv = wn && wn.style.display !== "none", tx = L2("出典 気象庁ホームページ（加工して利用）", "Source: Japan Meteorological Agency website (data processed)"), mine = show && D;
    var now = mine ? L2("雪・雨・大雨の警報 ", "Snow, rain, heavy rain warnings: ") + D.obs + (D.warn_ok ? "" : L2("（警報はいま読めません）", " (warnings unavailable right now)")) : "";
    if (wn) wn.textContent = mine ? now + L2("・波は予測　", ". Waves: forecast. ") + tx : L2("波は予測　", "Waves: forecast. ") + tx;
    if (!wv && mine && !src) { src = document.createElement("div"); src.id = "tkSrc"; src.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(src); }
    if (src) { src.style.display = !wv && mine ? "block" : "none"; if (mine) src.textContent = now + "　" + tx; }
  }
  function set(v) { show = !!v; try { localStorage.setItem("skyseaTenki", show ? "1" : "0"); } catch (e) { } if (show) load(); else if (pop) pop.style.display = "none"; dirty = true; vKey = ""; paint(); }
  function addUi() { var zb = document.querySelector(".zb"); if (zb && !btn) { btn = document.createElement("button"); btn.type = "button"; btn.id = "tenkiB"; btn.onclick = function () { set(!show); }; zb.appendChild(btn); } paint(); }
  var HOW = EN ? { obs: "Observed weather (hourly) and AMeDAS", wm: "AMeDAS rainfall and the weather distribution forecast", temp: "AMeDAS rainfall and temperature", none: "AMeDAS rainfall (snow or rain unknown)" }
    : { obs: "気象台の天気（1時間ごと）とアメダス", wm: "アメダスの雨量と、天気分布予報", temp: "アメダスの雨量と気温", none: "アメダスの雨量（雪か雨かは分かりません）" };
  document.addEventListener("click", function (ev) {
    if (pop) pop.style.display = "none"; if (!show || !D || !ev.target || ev.target.id !== "map") return;
    for (var i = marks.length - 1; i >= 0; i--) {
      var m = marks[i]; if (Math.abs(ev.clientX - m.x) > m.s * 0.75 || ev.clientY > m.y + 8 || ev.clientY < m.y - m.s * 2.1) continue;
      css(); if (!pop) { pop = document.createElement("div"); pop.id = "tkPop"; pop.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(pop); }
      var kn = m.txt ? m.txt : m.k === "s" ? L2("雪", "snow") : m.k === "m" ? L2("雨か雪", "rain or snow") : m.k === "h" ? L2("警報の中の雨", "rain under a warning") : L2("雨", "rain");
      pop.innerHTML = "<b>" + C.esc(m.nm) + "　" + C.esc(kn) + "</b>" + (m.txt ? "<div>" + L2("気象庁が発表中です。避難などは、気象庁と市町村の発表を見て決めてください。", "Issued by the Japan Meteorological Agency. For evacuation and safety, follow the agency and your local government.") + "</div>" : "<div>" + L2("10分間 ", "10 min ") + (m.mm || 0) + L2("mm・1時間 ", " mm, 1 hour ") + (m.m1 || 0) + L2("mm", " mm") + "<br>" + (m.tp != null ? L2("気温 ", "Temp ") + m.tp + "℃ " : "") + (m.wv != null ? L2("風 ", "Wind ") + m.wv + "m/s" : "") + "</div><div class='s'>" + C.esc(D.obs) + "　" + (HOW[m.how] || "") + "</div>");
      pop.style.display = "block"; pop.style.left = Math.max(6, Math.min(window.innerWidth - pop.offsetWidth - 6, ev.clientX + 12)) + "px"; pop.style.top = Math.max(6, Math.min(window.innerHeight - pop.offsetHeight - 6, ev.clientY - 20)) + "px"; return;
    }
  }, true);
  window.addEventListener("resize", function () { small = Math.min(window.innerWidth, window.innerHeight) <= 600; FPS = small ? 20 : 25; landKey = layoutKey = vKey = ""; });
  window.SkyTenki = { yoke: function () { return yokeN; }, boxes: function () { var o = []; try { if (C.view.z >= 6.5) waves.forEach(function (v) { if (v.x != null) o.push([v.x - 24, v.y - 9, v.x + 24, v.y + 10]); }); if (show && C.view.z >= 7.2) marks.forEach(function (m) { var n = (m.nm || "").length * 6 + 30; o.push([m.x - n, m.y + 3, m.x + n, m.y + 22]); }); } catch (e) { } return o; } /* KASANARI-20261229 */, set: set, reload: load, err: "", state: function () { return { show: show, mode: MODE, data: D && { obs: D.obs, n: D.n, st: D.st.length, warn: D.warn.length, ok: D.warn_ok }, marks: marks.map(function (m) { return m.k + ":" + m.nm; }), waves: waves.length, nami: Object.keys(ART).map(function (k) { return k + (ART[k].ok ? "" : "…") + (ART[k].e || ""); }).join(" "), land: !!landP, cost: +cost.toFixed(1), raf: +slow.toFixed(0), still: still, err: window.SkyTenki.err }; } };
  setTimeout(addUi, 0); setInterval(function () { if (!btn) addUi(); else paint(); }, 5000);
  load(); setInterval(load, 300000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { load(); vKey = ""; } });
  requestAnimationFrame(tick); C.redraw();
})();
