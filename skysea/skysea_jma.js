// ・雨雲：気象庁 高解像度降水ナウキャスト（5分ごとの実況。タイル）  雲：ひまわり 赤外画像（10分ごと。タイル。白いほど雲が高く厚い）
// ・出典：気象庁ホームページ（加工して利用）。画面の左下に出す。初期はどちらもオフ。「雨雲」「雲」ボタンで出す・消す
// ・気象庁のタイルは別の画面（別のキャンバス）に重ねる。地図の絵の書き出し機能をこわさないため
// ・時刻は世界時（UTC）で気象庁から届く。5分・10分ごとに最新の時刻を読み直す
(function () {
  "use strict";
  var C = window.SkyCore; if (!C) return;
  var FONT = "'Yu Gothic UI','Hiragino Sans',sans-serif";
  var NOWC = "https://www.jma.go.jp/bosai/jmatile/data/nowc/", HIMA = "https://www.jma.go.jp/bosai/himawari/data/satimg/";
  var L = {
    rain: { n: "雨雲", id: "jmaRainB", on: false, key: "skyseaJmaRain", z0: 4, z1: 10, alpha: 0.78, blend: "", t: null, tt: 0, IMG: {}, order: [], cv: null, pend: 0,
      tip: "雨雲の今の様子（気象庁・5分ごと）を重ねる",
      times: function () { return fetch("https://www.jma.go.jp/bosai/jmatile/data/nowc/targetTimes_N1.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (a) { return a && a[0] ? { b: a[0].basetime, v: a[0].validtime } : null; }); },
      url: function (t, z, x, y) { return NOWC + t.b + "/none/" + t.v + "/surf/hrpns/" + z + "/" + x + "/" + y + ".png"; } },
    cloud: { n: "雲", id: "jmaCloudB", on: false, key: "skyseaJmaCloud", z0: 3, z1: 6, alpha: 0.6, blend: "screen", t: null, tt: 0, IMG: {}, order: [], cv: null, pend: 0,
      tip: "ひまわりの赤外画像（気象庁・10分ごと。白いほど雲が高い）を重ねる",
      times: function () { return fetch("https://www.jma.go.jp/bosai/himawari/data/satimg/targetTimes_jp.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (a) { return a && a.length ? { b: a[a.length - 1].basetime, v: a[a.length - 1].validtime } : null; }); },
      url: function (t, z, x, y) { return HIMA + t.b + "/jp/" + t.v + "/B13/TBB/" + z + "/" + x + "/" + y + ".jpg"; } }
  };
  var note = null;
  Object.keys(L).forEach(function (k) { try { L[k].on = localStorage.getItem(L[k].key) === "1"; } catch (e) { } });
  function jst(s) { // 20261221123000（世界時）→「12月21日21時30分」
    if (!s) return ""; var d = new Date(Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12)) + 9 * 3600000);
    return (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日" + d.getUTCHours() + "時" + ("0" + d.getUTCMinutes()).slice(-2) + "分";
  }
  function refresh(l) {
    var now = Date.now(); if (l.busy || (l.t && now - l.tt < (l === L.rain ? 240000 : 540000))) return; l.busy = true;
    l.times().then(function (t) { l.busy = false; if (t) { var ch = !l.t || l.t.v !== t.v; l.t = t; l.tt = Date.now(); if (ch) { l.IMG = {}; l.order = []; C.redraw(); } paintNote(); } }).catch(function () { l.busy = false; l.tt = Date.now() - 200000; });
  }
  function overlay(l) {
    var m = C.g().canvas; if (!m) return null;
    if (!l.cv) {
      var c = document.createElement("canvas"); c.id = "jmaCv_" + l.n; c.setAttribute("data-mobfold-skip", "1");
      c.style.cssText = "position:fixed;pointer-events:none;" + (l.blend ? "mix-blend-mode:" + l.blend + ";" : "");
      var z = window.getComputedStyle(m).zIndex; if (z && z !== "auto") c.style.zIndex = z;
      m.insertAdjacentElement("afterend", c); l.cv = c;
    }
    var r = m.getBoundingClientRect(), dpr = r.width ? m.width / r.width : 1;
    var c2 = l.cv; c2.style.left = r.left + "px"; c2.style.top = r.top + "px"; c2.style.width = r.width + "px"; c2.style.height = r.height + "px";
    if (c2.width !== Math.round(r.width * dpr) || c2.height !== Math.round(r.height * dpr)) { c2.width = Math.round(r.width * dpr); c2.height = Math.round(r.height * dpr); }
    return { c: c2, dpr: dpr, w: r.width, h: r.height };
  }
  function tile(l, z, x, y) {
    var key = z + "/" + x + "/" + y, o = l.IMG[key]; if (o) return o;
    o = l.IMG[key] = { ok: false, img: new Image() };
    o.img.onload = function () { o.ok = true; l.pend++; setTimeout(function () { if (l.pend) { l.pend = 0; C.redraw(); } }, 120); };
    o.img.onerror = function () { o.bad = true; };
    o.img.src = l.url(l.t, z, x, y); l.order.push(key);
    if (l.order.length > 500) { var old = l.order.splice(0, 150); for (var i = 0; i < old.length; i++) delete l.IMG[old[i]]; }
    return o;
  }
  function drawOne(l) {
    if (!l.on) { if (l.cv) { l.cv.style.display = "none"; } return; }
    refresh(l); var ov = overlay(l); if (!ov) return;
    var cx = ov.c.getContext("2d"); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, ov.c.width, ov.c.height); l.cv.style.display = "block";
    if (!l.t) return;
    var W = ov.w, H = ov.h, c = C.fromScr(W / 2, H / 2), lo = ((c[1] + 180) % 360 + 360) % 360 - 180;
    var p0 = C.toScr(c[0], c[1]), p1 = C.toScr(c[0], c[1] + 0.01), ppd = (p1[0] - p0[0]) / 0.01, Ww = 360 * ppd;
    if (!(Ww > 256)) return;
    var xL = p0[0] - (lo + 180) * ppd, yT = C.toScr(0, c[1])[1] - Ww / 2;
    var z = Math.max(l.z0, Math.min(l.z1, Math.round(Math.log(Ww / 256) / Math.LN2))), n = Math.pow(2, z), ts = Ww / n;
    var x0 = Math.max(0, Math.floor((0 - xL) / ts)), x1 = Math.min(n - 1, Math.floor((W - xL) / ts));
    var y0 = Math.max(0, Math.floor((0 - yT) / ts)), y1 = Math.min(n - 1, Math.floor((H - yT) / ts));
    var jx0 = Math.floor((110 + 180) / 360 * n), jx1 = Math.floor((160 + 180) / 360 * n);   // 日本まわり（東経110〜160度）
    x0 = Math.max(x0, jx0); x1 = Math.min(x1, jx1);
    if (x1 < x0 || y1 < y0 || (x1 - x0 + 1) * (y1 - y0 + 1) > 140) return;
    cx.setTransform(ov.dpr, 0, 0, ov.dpr, 0, 0); cx.globalAlpha = l.alpha; cx.imageSmoothingEnabled = true;
    for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) { var o = tile(l, z, x, y); if (o.ok) cx.drawImage(o.img, xL + x * ts, yT + y * ts, ts + 0.5, ts + 0.5); }
  }
  function draw() { drawOne(L.rain); drawOne(L.cloud); }
  function css() {
    if (document.getElementById("jmaCss")) return; var s = document.createElement("style"); s.id = "jmaCss";
    s.textContent = "#jmaNote{position:fixed;z-index:55;left:8px;bottom:22px;font:400 10.5px " + FONT + ";color:#cfe0f5;background:rgba(10,16,30,.72);padding:2px 7px;border-radius:6px;max-width:min(92vw,520px)}";
    document.head.appendChild(s);
  }
  function paintNote() {
    css(); var a = [];
    if (L.rain.on && L.rain.t) a.push("雨雲 " + jst(L.rain.t.v) + "");
    if (L.cloud.on && L.cloud.t) a.push("雲（赤外） " + jst(L.cloud.t.v));
    if (!a.length) { if (note) note.style.display = "none"; return; }
    if (!note) { note = document.createElement("div"); note.id = "jmaNote"; note.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(note); }
    note.style.display = "block"; note.textContent = a.join("・") + "（日本時間）　出典：気象庁ホームページ（加工して利用）";
  }
  function paintBtn(l) { var b = document.getElementById(l.id); if (b) { b.textContent = l.n; try { C.zbSet(b, l.on); } catch (e) { } } }
  function set(k, v) { var l = L[k]; l.on = !!v; try { localStorage.setItem(l.key, l.on ? "1" : "0"); } catch (e) { } paintBtn(l); paintNote(); C.redraw(); }
  function addUi() {
    var zb = document.querySelector(".zb"); if (!zb) return;
    Object.keys(L).forEach(function (k) {
      var l = L[k]; if (document.getElementById(l.id)) return;
      var b = document.createElement("button"); b.type = "button"; b.id = l.id; b.title = l.tip; b.onclick = function () { set(k, !l.on); }; zb.appendChild(b); paintBtn(l);
    });
  }
  window.SkyJma = { draw: draw, set: set, state: function () { return { rain: L.rain.on, cloud: L.cloud.on, rainT: L.rain.t && L.rain.t.v, cloudT: L.cloud.t && L.cloud.t.v }; } };
  setTimeout(addUi, 0); setInterval(addUi, 1500);
  setInterval(function () { if (L.rain.on || L.cloud.on) C.redraw(); }, 300000);
})();
