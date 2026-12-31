// ・熊本（熊本バス・熊本都市バス・熊本電鉄バス・産交バス）、富山の各社、長野、愛知、三重（中勢・南紀ほか）、関東、宮城、沖縄など 42 本の配信
// ・データ：AK の bus_rec_jp.py が D:\OpenData\transit\jp_bus\latest.json に書く → 配り口 /p/transit/jp_bus/latest.json
// ・出典：gtfs-data.jp に載っている各社・各自治体の GTFS-リアルタイム（CC BY 4.0／CC0 1.0）。登録不要のものだけ
// ・表示の切り替えは右下の「バス」ボタン（三重交通と共通）
//   絵を選ぶ順番：①乗り物の台帳（vehicles/）にあるその会社の絵（3方向の絵 views があれば向きで使い分け）
//               ②無ければ、色の帯の無い白い路線バスの絵（会社の絵が届くまでの仮の絵）
//   台帳での会社の名前（operator）は、配信の名前（例 sankobus__sankobus）か、その前半（例 sankobus）。三重交通は mie_kotsu
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C) return;
  var cur = {}, doc = null, sel = null, hits = [], spr = null, IM = {};
  function shown() { try { return window.SkyBus ? SkyBus.state().show : localStorage.getItem("skyseaBus") !== "0"; } catch (e) { return true; } }
  var XSRC = [{ u: "ext/transit/odpt_keyed/buses.json", jp: true }, { u: "ext/transit/world_rt/buses.json", jp: false }], XB = [[], []], XF = {};
  var ALIAS = { odpt_toei_bus: "toei__toeibus" };
  var WCITY = [[60.17, 24.94], [63.43, 10.4], [58.97, 5.73], [-27.47, 153.03], [-34.93, 138.6], [42.36, -71.06], [40.71, -74.0]];
  function busName(b) {   // BUSROAD2-20261228 内部の番号を出さない。路線の名前だけ、長ければ短く。無ければ会社の名前
    var s = String(b.label || ""), m = /^[^:]*:(.+?):\d+:\d+(:|$)/.exec(s); if (m) s = m[1]; else if (/^[A-Za-z]+[A-Za-z.]*\.[\w.]+$/.test(s) || /^CAR_/.test(s)) s = "";
    s = s.replace(/（[TＴ][^）]*）/, "").trim(); if (!s) s = fi(b).org || ""; return s.length > 22 ? s.slice(0, 21) + "…" : s;
  }
  function fi(b) { return (doc && doc.feeds && doc.feeds[b.feed]) || XF[b.feed] || {}; }
  function ops(feed) { var org = feed.split("__")[0], a = [feed, org, org === "mie-kotsu" ? "mie_kotsu" : org.replace(/-/g, "_")]; if (ALIAS[feed]) a.unshift(ALIAS[feed]); return a; }
  function hasArt(feed) { return ops(feed).some(function (k) { return !!BUSART[k]; }); }
  function nearWorld() { if (C.view.z < 7.5) return false; var wh = C.dims(); return WCITY.some(function (c) { var q = C.toScr(c[0], c[1]); return q[0] > -3 * wh[0] && q[0] < 4 * wh[0] && q[1] > -3 * wh[1] && q[1] < 4 * wh[1]; }); }
  function loadExtra() {
    if (!shown()) return;
    XSRC.forEach(function (sx, i) {
      if (!sx.jp && !nearWorld()) { XB[i] = []; return; }
      fetch(sx.u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        for (var k in (j.feeds || {})) XF[k] = j.feeds[k];
        XB[i] = (j.buses || []).filter(function (b) { return hasArt(b.feed); });
      }).catch(function () { XB[i] = []; });
    });
  }

  // ---------- 会社の絵を探す ----------
  var VB = "vehicles/";
  // BUSART-20261125 全国のバスの絵の置き場 bus_art/（bus_art.json に会社ごとの left/right/top）。
  var BUSART = {};
  function loadArt() { fetch("bus_art/bus_art.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (j) { BUSART = {}; (j.sets || []).forEach(function (a) { if (a.audit === "ok") (a.ids || [a.id]).forEach(function (k) { BUSART[k] = a; }); }); artGen++; C.redraw(); }).catch(function () { }); }
  function img(p) {
    if (!p) return null;
    var r = IM[p];
    if (!r) { r = IM[p] = { el: new Image(), ok: null }; r.el.onload = function () { r.ok = r.el.naturalWidth > 0; artGen++; C.redraw(); }; r.el.onerror = function () { r.n = (r.n || 0) + 1; if (r.n < 6) setTimeout(function () { r.el.src = r.el.src; }, 900 * r.n + Math.random() * 500); else r.ok = false; }; r.el.src = /^((https?:)?\/|\.\/)/.test(p) ? p : VB + p; }
    return r.ok ? r.el : null;
  }
  var ARTC = {}, artGen = 0;
  function art(feed) { var c = ARTC[feed], n = Date.now(); if (c && c.g === artGen && n - c.t < 4000) return c.v; var v = art0(feed); ARTC[feed] = { g: artGen, t: n, v: v }; return v; }
  function art0(feed) {   // { views:{left,right,top}, how } か { single, facesRight, how } か null
    var ids = ops(feed);
    for (var i0 = 0; i0 < ids.length; i0++) {
      var A = BUSART[ids[i0]];
      if (A) { var av = {}; ["left", "right", "top"].forEach(function (n) { var e = A[n] && img("./bus_art/" + A[n]); if (e) av[n] = e; }); if (av.left || av.right || av.top) return { views: av, how: "この会社の絵（" + (A.check || "確認済み") + "）", entry: A }; }
    }
    var SV = window.SkyVehicles; if (!SV || !SV.candidates) return null;
    for (var i = 0; i < ids.length; i++) {
      var cs = []; try { cs = SV.candidates("bus", { operator: ids[i] }) || []; } catch (e) { cs = []; }
      for (var j = 0; j < cs.length; j++) {
        var v = cs[j][0], w = v.views || {}, vv = {};
        ["left", "right", "top"].forEach(function (n) { var e = w[n] && img(w[n].img); if (e) vv[n] = e; });
        if (vv.left || vv.right || vv.top) return { views: vv, how: cs[j][1], entry: v };
        var e1 = img(v.img);
        if (e1) return { single: e1, facesRight: v.facesRight != null ? !!v.facesRight : false, how: cs[j][1], entry: v };
      }
    }
    return null;
  }

  // ---------- 仮の絵：色の帯の無い白い路線バス（前が右）。会社の絵が届くまで使う ----------
  var BW = 124, BH = 50;
  function sprite() {
    if (spr) return spr;
    var R = 4, cv = document.createElement("canvas"); cv.width = BW * R; cv.height = BH * R;
    var x = cv.getContext("2d"); x.scale(R, R);
    function rr(a, b, w, h, r1, r2, r3, r4) {
      x.beginPath(); x.moveTo(a + r1, b); x.lineTo(a + w - r2, b); x.quadraticCurveTo(a + w, b, a + w, b + r2);
      x.lineTo(a + w, b + h - r3); x.quadraticCurveTo(a + w, b + h, a + w - r3, b + h); x.lineTo(a + r4, b + h);
      x.quadraticCurveTo(a, b + h, a, b + h - r4); x.lineTo(a, b + r1); x.quadraticCurveTo(a, b, a + r1, b); x.closePath();
    }
    var L = 4, T = 6, W = 114, Hh = 32;
    var gs = x.createRadialGradient(62, 44, 4, 62, 44, 60); gs.addColorStop(0, "rgba(0,0,0,.55)"); gs.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gs; x.beginPath(); x.ellipse(62, 44.5, 60, 4.5, 0, 0, 6.2832); x.fill();
    var ga = x.createLinearGradient(0, T - 3, 0, T + 1); ga.addColorStop(0, "#f2f4f6"); ga.addColorStop(1, "#b9c1c9");
    x.fillStyle = ga; rr(36, T - 2.6, 42, 3.4, 1.5, 1.5, 0, 0); x.fill(); x.strokeStyle = "#7d8891"; x.lineWidth = 0.4; x.stroke();
    var gb = x.createLinearGradient(0, T, 0, T + Hh);
    gb.addColorStop(0, "#ffffff"); gb.addColorStop(0.55, "#eef1f4"); gb.addColorStop(1, "#c3cad1");
    x.fillStyle = gb; rr(L, T, W, Hh, 4, 9, 3, 3); x.fill();
    x.strokeStyle = "#2a3138"; x.lineWidth = 0.7; rr(L, T, W, Hh, 4, 9, 3, 3); x.stroke();
    var wy = T + 3.2, wh = 12.5;
    var gw = x.createLinearGradient(0, wy, 0, wy + wh); gw.addColorStop(0, "#3d5468"); gw.addColorStop(0.45, "#1a2836"); gw.addColorStop(1, "#0f1820");
    x.fillStyle = gw; x.fillRect(L + 4, wy, 88, wh);
    x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.moveTo(L + 10, wy); x.lineTo(L + 22, wy); x.lineTo(L + 14, wy + wh); x.lineTo(L + 6, wy + wh); x.closePath(); x.fill();
    x.fillStyle = "#e9edf0";
    [17, 30, 43, 56, 69, 82].forEach(function (px) { x.fillRect(L + px, wy, 1.4, wh); });
    var gf = x.createLinearGradient(L + 96, 0, L + W, 0); gf.addColorStop(0, "#22323f"); gf.addColorStop(1, "#4f6a80");
    x.fillStyle = gf; x.beginPath(); x.moveTo(L + 96, wy - 1); x.lineTo(L + W - 5, wy - 1); x.quadraticCurveTo(L + W - 0.6, wy, L + W - 0.6, wy + 6);
    x.lineTo(L + W - 0.6, wy + wh + 6); x.lineTo(L + 96, wy + wh + 6); x.closePath(); x.fill();
    x.fillStyle = "#0b0d10"; x.fillRect(L + 97, T + 0.6, 15, 2.6);
    x.fillStyle = "#ffb020"; for (var k = 0; k < 6; k++) x.fillRect(L + 98.2 + k * 2.2, T + 1.4, 1.3, 1);
    function door(dx, w) {
      x.fillStyle = "#1c2a36"; x.fillRect(L + dx, wy, w, Hh - 7);
      x.strokeStyle = "#9aa5af"; x.lineWidth = 0.6; x.strokeRect(L + dx, wy, w, Hh - 7);
      x.beginPath(); x.moveTo(L + dx + w / 2, wy); x.lineTo(L + dx + w / 2, wy + Hh - 7); x.stroke();
    }
    door(88, 8); door(46, 9);
    x.fillStyle = "#59636d"; x.fillRect(L + 1, T + Hh - 4, W - 2, 3);
    function wheel(cx) {
      var cy = T + Hh - 1;
      x.fillStyle = "#14181c"; x.beginPath(); x.arc(cx, cy, 7.2, Math.PI, 0); x.fill();
      x.fillStyle = "#1f2428"; x.beginPath(); x.arc(cx, cy, 6, 0, 6.2832); x.fill();
      var gh = x.createRadialGradient(cx - 1, cy - 1, 0.5, cx, cy, 3.6); gh.addColorStop(0, "#f2f4f6"); gh.addColorStop(1, "#8c969f");
      x.fillStyle = gh; x.beginPath(); x.arc(cx, cy, 3.4, 0, 6.2832); x.fill();
    }
    wheel(L + 22); wheel(L + 96);
    x.fillStyle = "#fff4b8"; x.fillRect(L + W - 2.2, T + Hh - 7.5, 2, 2.4);
    x.fillStyle = "#ff3b30"; x.fillRect(L + 0.2, T + Hh - 9, 1.8, 3.2);
    spr = cv;
    return spr;
  }

  function snapS() { var m = 0; if (doc) { if (doc._s) return doc._s; (doc.buses || []).forEach(function (b) { if (b.ts > m) m = b.ts; }); doc._s = m; } return m || Date.now() / 1000; }
  function load() {
    if (!shown()) return;
    fetch("ext/transit/jp_bus/latest.json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var t = Date.now(), nx = {};
      (j.buses || []).concat(XB[0], XB[1]).forEach(function (b) {
        if (!isFinite(parseFloat(b.lat)) || !isFinite(parseFloat(b.lon))) return;
        var id = b.feed + "|" + b.vid, o = cur[id];
        if (b.hd == null) b.hd = o ? o.b.hd : null;
        nx[id] = { b: b, from: o ? posAt(o, t) : [b.lat, b.lon], t0: t };
      });
      cur = nx; doc = j; paintNote(); C.redraw();
      if (sel) { sel = cur[sel.b.feed + "|" + sel.b.vid] || null; C.refreshInfo(); }
    }).catch(function () { });
  }
  function posAt(o, t) {
    var k = Math.max(0, Math.min(1, (t - o.t0) / 25000));
    return [o.from[0] + (o.b.lat - o.from[0]) * k, o.from[1] + (o.b.lon - o.from[1]) * k];
  }
  // 横から見た絵の前（頭）を進む向きへ。flip=true は、絵の前の向きと進む側が逆なので裏返す（1枚絵のときだけ）
  function turnSide(g, deg, facesRight, allowFlip) {
    if (deg == null || !isFinite(deg)) { if (!facesRight && allowFlip) g.scale(-1, 1); return; }
    var d = ((deg % 360) + 360) % 360, east = d < 180;
    g.rotate((east ? d - 90 : d - 270) * Math.PI / 180);
    if (allowFlip && east !== !!facesRight) g.scale(-1, 1);
  }
  function roadFix(o, p, t, z) {
    if (z < 12 || !window.SkyRoads || !SkyRoads.near) return null;
    var c = o.rc; if (c && t - c.t < 500) return c.r;
    var r = null; try { r = SkyRoads.near(+p[0], +p[1], o.b.hd); } catch (e) { r = null; }
    if (r && r.d > 25) r = null;
    o.rc = { t: t, r: r }; return r;
  }
  function drawOne(g, q, o, len, isSel) {   // 描いた大きさ [w, h] を返す
    var b = o.b, a = art(b.feed), d = o.dh != null ? o.dh : b.hd, has = d != null && isFinite(d), el, W, Hh;
    g.save(); g.translate(q[0], q[1]);
    if (isSel) { g.shadowColor = "#ffffff"; g.shadowBlur = 10; }
    if ((snapS() - (b.ts || snapS())) > 180 && !isSel) g.globalAlpha *= window.SkyPack && SkyPack.on() ? 0.65 : 0.45;
    if (window.SkyReal && SkyReal.bus()) {   // REAL-20261228 いつも横から見た絵。右向き・左向きの絵を使い分け、裏返さない
      var RV = a && a.views && (a.views.left || a.views.right) ? a.views : a && a.single ? (a.facesRight ? { right: a.single } : { left: a.single }) : { right: sprite() };
      var rs = SkyReal.drawBus(g, "j" + b.feed + "|" + b.vid, 0, 0, has ? d : null, len * SkyReal.busLen(18, a && a.entry && a.entry.model) / SkyReal.busLen(18) * (isSel ? 1.25 : 1), RV);
      g.restore(); return rs;
    }
    if (a && a.views) {
      var v = a.views, s = has ? Math.sin(d * Math.PI / 180) : 1;
      if (v.top && has && Math.abs(s) < 0.5) {   // 北・南へ進むときは真上の絵を進む向きへ回す
        el = v.top; Hh = len; W = Hh * el.naturalWidth / el.naturalHeight;
        g.rotate(d * Math.PI / 180); g.drawImage(el, -W / 2, -Hh / 2, W, Hh); g.restore(); return [len * 0.5, len];
      }
      var want = s >= 0 ? "right" : "left";
      el = v[want] || null;
      if (el) {
        W = len; Hh = W * el.naturalHeight / el.naturalWidth;
        if (has) g.rotate(((s >= 0 ? d - 90 : d - 270)) * Math.PI / 180);
        g.drawImage(el, -W / 2, -Hh / 2, W, Hh); g.restore(); return [W, Hh];
      }
    }
    if (a && a.single) {
      el = a.single; W = len; Hh = W * el.naturalHeight / el.naturalWidth;
      turnSide(g, d, a.facesRight, true); g.drawImage(el, -W / 2, -Hh / 2, W, Hh); g.restore(); return [W, Hh];
    }
    W = len; Hh = W * BH / BW;
    turnSide(g, d, true, true); g.drawImage(sprite(), -W / 2, -Hh / 2, W, Hh); g.restore(); return [W, Hh];
  }
  function draw() {
    hits = [];
    if (!shown()) return;
    var g = C.g(), z = C.view.z, wh = C.dims(), W = wh[0], H = wh[1], t = Date.now();
    if (z < 7.5) return;
    var len = (typeof planeBase === "function") ? Math.round(Math.max(18, Math.min(46 * Math.min(2, Math.pow(1.2, Math.max(0, z - 12))), planeBase() * 0.8 + Math.max(0, z - 12) * 2))   /* ZOOMALL-20261220 寄るほど1段ごとに1.2倍（町 46px→最大92px） */) : (z < 9 ? 26 : Math.round(Math.min(84, 0.8 * Math.max(28, Math.min(150, Math.max(8, Math.min(27, 9 + (z - 5.6) * 3.3)) * 2.4)) * 0.85 + Math.max(0, z - 12) * 6)));
    if (z >= 9 && window.SkyGrow) len = Math.round(SkyGrow(33, z, 0.3));
    var RB = window.SkyReal && SkyReal.bus(); if (RB) len = SkyReal.busLen(z);   // REAL-20261228 道路の幅に収まる大きさ
    var list = [];
    for (var id in cur) { var o = cur[id], p = posAt(o, t), q = C.toScr(p[0], p[1]); if (q[0] > -80 && q[1] > -80 && q[0] < W + 80 && q[1] < H + 80) {
      var br = RB && z >= 13 && window.SkyBusRoad && SkyBusRoad.pos ? SkyBusRoad.pos(id, o.b, t) : null;   // BUSROAD2-20261228 道の線の上を、道なりに走る
      if (br) { o.dh = br.hd; var g1 = SkyReal.glide("j" + id, br.lat, br.lon, t, br.jump > 2500); q = C.toScr(g1.y, g1.x); if (br.run && z >= 13.5) SkyReal.want(180); }
      else { var rf = roadFix(o, p, t, z); o.dh = rf ? rf.hd : null; if (RB && z >= 12) { var gp = SkyReal.glide("j" + id, rf ? rf.lat : +p[0], rf ? rf.lon : +p[1], t); q = C.toScr(gp.y, gp.x); } else if (rf) q = C.toScr(rf.lat, rf.lon); } }
      if (q[0] > -80 && q[1] > -80 && q[0] < W + 80 && q[1] < H + 80) list.push([q, o, id]); }
    list.sort(function (a, b) { return a[0][1] - b[0][1]; });
    var thinB = z < 13, cellB = Math.max(20, len * 0.8), usedB = {};   // BUSTHIN-20261215 重なるバスは1か所1台を絵に、ほかは小さな青い点（町の中心で山にならない）
    list.forEach(function (it) {
      var q = it[0], o = it[1], isSel = sel && (sel.b.feed + "|" + sel.b.vid) === it[2];
      var CRJ = (window.SkyCrowd && SkyCrowd.on());   // CROWD-20261215 点に置き換えず、重なる所だけ小さく
      if (thinB && !isSel && !CRJ) { var kb = Math.floor(q[0] / cellB) + "_" + Math.floor(q[1] / cellB); if (usedB[kb]) { g.beginPath(); g.arc(q[0], q[1], 3, 0, 6.2832); g.fillStyle = "#2f7fe0"; g.fill(); g.lineWidth = 1; g.strokeStyle = "rgba(255,255,255,.9)"; g.stroke(); hits.push({ o: o, x: q[0], y: q[1], r: 8 }); return; } usedB[kb] = 1; }
      var PK = window.SkyPack && SkyPack.on() ? SkyPack : null, pr = PK ? PK.put("j", it[2], q[0], q[1], len * (isSel ? 1.25 : 1), len * 0.4, o.dh != null ? o.dh : (o.b.hd == null ? 90 : +o.b.hd), o, { keep: isSel }) : null; if (pr) { if (pr.hide) return; q = [pr.x, pr.y]; }   // KASANARI-20261229
      var kJ = pr ? pr.k : CRJ ? SkyCrowd.k("j" + it[2], q[0], q[1], len * 0.5, { min: RB ? 0.8 : 0.4, keep: isSel, w: 0.35 }) : 1, sz = drawOne(g, q, o, CRJ ? Math.max(8, len * kJ) : len, isSel);
      if (CRJ && (snapS() - (o.b.ts || snapS())) > 180) SkyCrowd.ring(g, q[0], q[1], RB ? Math.max(7, sz[0] * 0.3) : Math.max(sz[0], sz[1]) * 0.6);
      if (PK) { if (z >= 13 || isSel) PK.tag("j", it[2], [{ t: "バス " + busName(o.b), fs: 11.5, wt: "700" }], { p: 1, big: isSel }); }
      else if (isSel || (RB ? z >= 15 && SkyReal.labOk(q[0], q[1]) : z >= 12.5)) C.label(q[0] + sz[0] * 0.5 + 4, q[1] - sz[1] * 0.45, "バス " + busName(o.b), 12, true);
      hits.push({ o: o, x: q[0], y: q[1], r: Math.max(14, sz[0] * 0.5) });
    });
  }
  function pick(x, y) {
    var best = null, bd = 1e9;
    hits.forEach(function (h) { var d = Math.sqrt((h.x - x) * (h.x - x) + (h.y - y) * (h.y - y)); if (d < h.r && d < bd) { bd = d; best = h; } });
    if (!best) return false;
    try { if (window.SkyRail) SkyRail.unsel(); if (window.SkyBus) SkyBus.unsel(); } catch (e) { }
    sel = best.o; C.selectExternal(); return true;
  }
  function info(box, body) {
    var e = C.esc, b = sel.b, f = fi(b), h = "", a = art(b.feed);
    var age = Math.max(0, Math.round(Date.now() / 1000 - b.ts));
    var dirs = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"];
    h += "<h2>バス " + e(busName(b) || b.vid) + "</h2><div class='sub'>🚌 " + e(f.org || "") + (f.name && f.name !== f.org ? "（" + e(f.name) + "）" : "") + "・" + e(f.pref || "") + "</div>";
    h += "<div id='rt' style='border-color:#4caf50'><span style='color:#81c784'>● 走っています</span><small>" + (age < 90 ? age + "秒前の位置" : Math.round(age / 60) + "分前の位置") + "</small></div><table>";
    if (b.route) h += "<tr><td>系統</td><td>" + e(b.route) + "</td></tr>";
    if (b.trip) h += "<tr><td>便</td><td>" + e(b.trip) + "</td></tr>";
    if (b.speed) h += "<tr><td>速さ</td><td>時速 約" + Math.round(b.speed * 3.6) + " km</td></tr>";
    if (b.hd != null) h += "<tr><td>向き</td><td>" + dirs[Math.round(b.hd / 45) % 8] + " へ</td></tr>";
    h += "<tr><td>絵</td><td>" + (a ? e(a.how) : "仮の絵（この会社の絵はまだありません）") + "</td></tr>";
    h += "<tr><td>位置</td><td>北緯 " + (+b.lat).toFixed(5) + "・東経 " + (+b.lon).toFixed(5) + "</td></tr></table>";
    h += f.credit ? "<div class='foot'>出典：" + e(f.credit) + "。</div>" : "<div class='foot'>出典：" + e(f.org || "") + "「" + e(f.name || "") + "」GTFS-リアルタイム（" + e(f.license || "") + "、gtfs-data.jp 掲載）。</div>";
    body.innerHTML = h; box.style.display = "block";
  }
  function paintNote() {
    var el = document.getElementById("jpBusNote"); if (!el) return;
    if (!doc) { el.textContent = "読み込んでいます…"; return; }
    var cnt = {}; (doc.buses || []).forEach(function (b) { var p = fi(b).pref || "?"; cnt[p] = (cnt[p] || 0) + 1; });
    el.textContent = "いま走っているバス " + doc.count + " 台（" + Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (k) { return k + cnt[k]; }).join("・") + "）　" + (doc.updated || "").slice(11, 16) + " 時点";
    var src = document.getElementById("jpBusSrc");
    if (src && doc.feeds) {
      var by = {}; for (var k in doc.feeds) { var f = doc.feeds[k]; (by[f.pref] = by[f.pref] || []).push(f.org + (f.name && f.name !== f.org ? "「" + f.name + "」" : "") + "（" + f.license + "）"); }
      src.innerHTML = Object.keys(by).map(function (p) { return "<b>" + C.esc(p) + "</b>：" + C.esc(by[p].join("、")); }).join("<br>");
    }
  }
  function addHead() {
    if (document.getElementById("jpBusBox")) return;
    var d = document.createElement("div"); d.id = "jpBusBox";
    d.innerHTML = "<details class='mini'><summary>🚌 全国のバス（熊本・富山・長野・愛知・三重 中勢など）</summary>" +
      "<div id='jpBusNote' style='font-size:13px;line-height:1.5'></div>" +
      "<div style='font-size:12px;line-height:1.5;color:#9fb0c3'>その会社の絵が届いた会社から、実物に近い絵に替わります（まだの会社は白い仮の絵）。少し拡大すると出ます。右下の「バス」で切り替え。</div>" +
      "<details><summary style='font-size:12px'>出典（会社・ライセンス）</summary><div id='jpBusSrc' style='font-size:11px;line-height:1.5;color:#9fb0c3'></div></details></details>";
    var bb = document.getElementById("busBox"), lb = document.getElementById("landBody"), head = document.getElementById("head");
    if (bb && bb.parentNode) bb.parentNode.insertBefore(d, bb.nextSibling); else if (lb) lb.appendChild(d); else if (head) head.appendChild(d);
    var at = document.getElementById("attr");
    if (at) at.insertAdjacentHTML("beforeend", " ／ 全国のバス 各社 GTFS-RT（gtfs-data.jp 掲載・CC BY 4.0／CC0）");
    paintNote();
  }
  if (window.SkyPack) SkyPack.layer("j", { grp: "bus", name: function (o) { var f = fi(o.b) || {}; return ["バス " + (busName(o.b) || o.b.vid), f.org || f.name || ""]; }, select: function (o) { C.unselect(); C.selectExternal(); sel = o; C.refreshInfo(); C.redraw(); } });
  window.SkyBusJP = { spots: function () { return hits; }, draw: draw, pick: pick, info: info, sel: function () { return !!sel; }, unsel: function () { sel = null; },
    art: art, state: function () { return { show: shown(), n: Object.keys(cur).length, hits: hits.length, updated: doc && doc.updated }; } };
  setTimeout(addHead, 0); load(); loadArt(); setTimeout(loadExtra, 1500); setInterval(function () { if (!document.hidden) loadExtra(); }, 30000);
  setInterval(function () { if (!document.hidden) loadArt(); }, 10 * 60 * 1000);   // 絵を足したら10分以内に地図にも出る
  var wasShown = shown();
  setInterval(function () { if (!document.hidden) load(); }, 30000);
  setInterval(function () {
    var s = shown(); if (s && !wasShown) load(); if (!s && sel) sel = null; wasShown = s;
    if (s && !document.hidden && Object.keys(cur).length) C.redraw();
  }, 1000);
})();
