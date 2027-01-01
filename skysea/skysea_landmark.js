// ・絵は 写真・資料を見て描いたもの（指示書 FS-12-LANDMARK-20261212-01）。検査に合格した分だけ landmark/index.json に載る
//   引いた地図では小さめにそろえ、重なる絵は優先の低い方を点にする。寄るほど大きく、本当の大きさより小さくはしない
// ・初期表示はオン（「名所」ボタンで出す・消す、選んだ状態は覚える）。船だけの画面（mode=sea）では出さない（skysea.html 側で判定）
// ・?lm=0/1 で出す・消す、?lmtest=1 で試験用の絵（landmark/_test/）を使う
(function () {
  "use strict";
  var C = window.SkyCore; if (!C) return;
  var BASE = "landmark/", COL = "#ffd27a", FONT = "'Yu Gothic UI','Hiragino Sans',sans-serif";
  var qs = ""; try { qs = location.search || ""; } catch (e) { }
  function qv(k) { var m = new RegExp("[?&]" + k + "=([^&]*)").exec(qs); return m ? decodeURIComponent(m[1]) : null; }
  var TEST = qv("lmtest") === "1", DIR = TEST ? BASE + "_test/" : BASE;
  var FRONT = qv("lmfront") !== "0";   // LMFRONT2-20261215 標準：乗り物の下に描く・暗い丸の台・日本全体 約46px。?lmfront=0 で前の形（乗り物の上・薄い光）
  var show = true; try { var s0 = localStorage.getItem("skyseaLm"); if (s0 !== null) show = s0 === "1"; } catch (e) { }
  if (qv("lm") !== null) show = qv("lm") !== "0";
  var L = [], loaded = false, loading = false, hits = [], btn = null, pop = null, down = null, bound = false, last = { drawn: 0, dots: 0, px: 0 };
  var PRI = { P1: 1.1, P2: 1.1, P3: 0.95 }, KIND = { "山": 1.7, "塔": 1.15, "橋": 1.25 }, PORD = { P1: 0, P2: 1, P3: 2 };
  function esc(s) { return C.esc ? C.esc(s == null ? "" : String(s)) : String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function km(a, b) { var x = (b[1] - a[1]) * Math.PI / 180 * Math.cos((a[0] + b[0]) * Math.PI / 360), y = (b[0] - a[0]) * Math.PI / 180; return 6371 * Math.sqrt(x * x + y * y); }
  function load() {
    if (loaded || loading) return; loading = true;
    fetch(DIR + "index.json?t=" + Math.floor(Date.now() / 300000), { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      L = (j.items || []).filter(function (x) { return isFinite(x.lat) && isFinite(x.lon); });
      L.forEach(function (x) { x.im = {}; img(x, "s"); });   // 0613 小さい絵は先に読んでおく（初めて開いたときに点のまま残らないように）
      loading = false; loaded = true; paint(); C.redraw();
    }).catch(function () { loading = false; loaded = true; paint(); });
  }
  function img(x, k) {
    if (!x.im[k]) { var i = new Image(); i.onload = function () { i.ok = true; C.redraw(); }; i.src = DIR + x.id + "/" + (k === "s" ? "small.png" : "main.png") + "?v=" + (x.v || 1); x.im[k] = i; }
    return x.im[k];
  }
  // 絵の一辺（画面のピクセル）。引いた地図 約32px → 寄るほど大きく（上限150px）。本当の大きさの方が大きければそちら（上限460px）
  function planeP(z) { return 0.8 * Math.max(28, Math.min(150, Math.max(8, Math.min(27, 9 + (z - 5.6) * 3.3)) * 2.4)); }   // 空と海の飛行機の絵と同じ式
  function base(z) { return Math.max(32, Math.min(110, planeP(z) * 1.45 + Math.max(0, z - 11) * 8)); }   // BALANCE-20261213 地図全体の釣り合い。RESTORE-20261213 飛行機の約1.45倍（日本全体 約32px→近畿 約56px→町 約100px、上限110px）
  var LM_HIDE = 7, LM_PIC = 8.5;   // LMSIZE3-20261215 z7未満は出さない・z8.5未満は点だけ
  function baseF(z) { if (z > 15.2) return Math.min(112, 56 * Math.pow(1.2, z - 15.2)); return Math.min(56, 26 + Math.max(0, z - LM_PIC) * 4.5); }   /* ZOOMALL-20261220 拡大15より寄ったら1段ごとに1.2倍（最大112px）。建物は本当の大きさが大きければそちら */   // FITSCALE-20261215 もう一回り小さく（前は 34→80）   // LMSIZE3 z8.5 約34px→z10 約43px→z12 約55px→z14 約67px（上限80px）
  function sizeOf(x, z, mpp) {
    var s = (FRONT ? baseF(z) : base(z)) * (PRI[x.pri] || 1) * (KIND[x.kind] || 1), real = Math.max(+x.h || 0, +x.w || 0);
    if (real > 0 && real < 3000 && mpp > 0) { var t = real / mpp * 1024 / 820; if (t > s) s = Math.min(t, 460); }   // LMMOUNT-20261219 山（富士山 幅50km）は本当の大きさで大きくしない
    return Math.round(s);
  }
  function over(a, b) {   // 重なりの割合（小さい方の面積に対して）
    var w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]), h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
    if (w <= 0 || h <= 0) return 0; return w * h / Math.min(a[2] * a[3], b[2] * b[3]);
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
  function dot(g, p, big) {
    g.save(); g.beginPath(); g.arc(p[0], p[1], FRONT ? 4.5 : (big ? 5.5 : 5), 0, Math.PI * 2); g.fillStyle = COL; g.fill(); g.lineWidth = 2; g.strokeStyle = "#2a1a04"; g.stroke(); g.restore();
  }
  function tag(g, x, y, t, taken, W, H) {
    g.save(); var f = 12; g.font = "700 " + f + "px " + FONT; var bw = g.measureText(t).width + 12, bh = 19, bx = x - bw / 2, by = y + 3;
    if (bx < 4 || by < 4 || bx + bw > W - 4 || by + bh > H - 4) { g.restore(); return; }
    for (var k = 0; k < taken.length; k++) { if (over([bx - 2, by - 2, bw + 4, bh + 4], taken[k]) > 0) { g.restore(); return; } }
    taken.push([bx, by, bw, bh]);
    if (window.SkyPack && SkyPack.on()) { g.restore(); SkyPack.late(bx, by, bw, bh, function () { g.save(); g.font = "700 " + f + "px " + FONT; box(); }); return; } box();   // KASANARI-20261229 札は乗り物の絵より上に
    function box() {
    rr(g, bx, by, bw, bh, 8); g.fillStyle = "rgba(20,14,4,.82)"; g.fill(); g.lineWidth = 1; g.strokeStyle = "rgba(255,210,122,.75)"; g.stroke();
    g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = "#fff3d6"; g.fillText(t, x, by + bh / 2 + 0.5); g.restore(); }
  }
  function draw() {
    hits = []; last = { drawn: 0, dots: 0, px: 0 };
    if (!show) return; if (!loaded) { load(); return; } if (!L.length) return;
    var g = C.g(), z = C.view.z, wh = C.dims(), W = wh[0], H = wh[1];
    var ka = C.fromScr(W / 2, H / 2), kb = C.fromScr(W / 2 + 100, H / 2), mpp = km(ka, kb) * 10;   // 1ピクセル何メートル
    var it = [];
    L.forEach(function (x, i) {
      var q = C.toScr(x.lat, x.lon), s = sizeOf(x, z, mpp), ax = (x.ax == null ? 512 : x.ax) / 1024 * s, ay = (x.ay == null ? 960 : x.ay) / 1024 * s;
      if (q[0] < -s || q[1] < -s || q[0] > W + s || q[1] > H + s * 1.2) return;
      it.push({ x: x, i: i, q: q, s: s, ax: ax, ay: ay, box: [q[0] - s * 0.38, q[1] - ay * 0.92, s * 0.76, ay * 0.92] });
    });
    // 優先の高いもの・大きいものから場所を取る。重なりが大きいものは点にする
    it.sort(function (a, b) { return (PORD[a.x.pri] || 3) - (PORD[b.x.pri] || 3) || b.s - a.s; });
    var placed = [], dots = [];
    if (FRONT && z < LM_HIDE) return;   // LMSIZE3 引いた地図では出さない
    if (FRONT && z < LM_PIC) it.forEach(function (o) { dots.push(o); }); else
    it.forEach(function (o) {
      for (var k = 0; k < placed.length; k++) { if (over(o.box, placed[k].box) > (FRONT ? 0.45 : 0.25)) { dots.push(o); return; } }
      placed.push(o);
    });
    dots.forEach(function (o) { if (window.SkyPack && SkyPack.pin) SkyPack.pin(o.q[0], o.q[1], 6); /* NAMAE-20270102 */ dot(g, o.q, false); hits.push({ x: o.q[0], y: o.q[1], r: 11, i: o.i }); });
    placed.sort(function (a, b) { return a.q[1] - b.q[1]; });   // 北（画面の上）から描き、手前（南）の絵が上に来る
    g.save(); g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = "high"; } catch (e) { }
    placed.forEach(function (o) {
      var im = o.s <= 190 ? img(o.x, "s") : img(o.x, "m");
      if (!im.ok && o.s > 190) { var sm = img(o.x, "s"); if (sm.ok) im = sm; }
      if (!im.ok) { dot(g, o.q, true); return; }
      var cy = o.q[1] - o.ay * 0.5, hr = o.s * 0.5, gr = g.createRadialGradient(o.q[0], cy, hr * 0.2, o.q[0], cy, hr);   // RESTORE-20261213 絵の後ろに薄い明るい丸（電車・飛行機の多い所でも絵が浮いて見える）
      gr.addColorStop(0, "rgba(255,248,230,.62)"); gr.addColorStop(0.7, "rgba(255,240,210,.32)"); gr.addColorStop(1, "rgba(255,240,210,0)");
      g.shadowBlur = 0; g.beginPath(); g.arc(o.q[0], cy, hr, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
      if (FRONT) { if (window.SkyPack && SkyPack.pin) SkyPack.pin(o.q[0], cy, hr * 0.92); g.beginPath(); g.arc(o.q[0], cy, hr * 0.92, 0, Math.PI * 2); g.fillStyle = "rgba(14,20,34,.74)"; g.fill(); g.lineWidth = Math.max(1.5, o.s * 0.03); g.strokeStyle = "rgba(255,210,122,.9)"; g.stroke(); }   // LMFRONT 暗い丸の台と金の縁（少し透ける）
      g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = Math.max(4, o.s * 0.06);   // 0613 にぎやかな地図の上でも絵の輪郭が分かるよう薄い影
      g.drawImage(im, o.q[0] - o.ax, o.q[1] - o.ay, o.s, o.s);
      hits.push({ x: o.q[0], y: o.q[1] - o.ay * 0.5, r: Math.max(14, o.s * 0.42), i: o.i });
    });
    g.restore();
    if (z >= (FRONT ? 9 : 7)) {   // 名札：絵の足元の下に。ほかの名札と重なるなら出さない
      var taken = [];
      placed.forEach(function (o) { taken.push(o.box); });
      placed.slice().sort(function (a, b) { return (PORD[a.x.pri] || 3) - (PORD[b.x.pri] || 3); }).forEach(function (o) {
        tag(g, o.q[0], o.q[1] + (o.s - o.ay) * 0.3, o.x.short || o.x.name, taken.filter(function (b) { return b !== o.box; }), W, H);
      });
    }
    last = { drawn: placed.length, dots: dots.length, px: placed.length ? placed[0].s : 0, z: Math.round(z * 10) / 10 };
    if (qv("lmdebug") === "1") { try { document.documentElement.setAttribute("data-lm", JSON.stringify({ z: last.z, mpp: Math.round(mpp), pics: placed.map(function (o) { return [o.x.id, o.s, Math.round(o.q[0]), Math.round(o.q[1])]; }), dots: dots.map(function (o) { return o.x.id; }) })); } catch (e) { } }   // 試験用：?lmdebug=1 で描いた中身を書き出す
  }
  function pick(x, y) {
    if (!show || !hits.length) return false;
    for (var k = hits.length - 1; k >= 0; k--) { var h = hits[k], dx = h.x - x, dy = h.y - y; if (dx * dx + dy * dy <= h.r * h.r) { showPop(L[h.i]); return true; } }
    return false;
  }
  function bind() {
    if (bound) return; var cv = null; try { cv = C.g().canvas; } catch (e) { } if (!cv) return; bound = true;
    cv.addEventListener("pointerdown", function (e) { down = [e.clientX, e.clientY]; });
    cv.addEventListener("click", function (e) {
      if (!show || !hits.length || !down || Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 8) return;
      var r = cv.getBoundingClientRect(); pick(e.clientX - r.left, e.clientY - r.top);
    });
  }
  function css() {
    if (document.getElementById("lmCss")) return; var s = document.createElement("style"); s.id = "lmCss";
    s.textContent = "#lmPop{font:400 14px " + FONT + ";line-height:1.5;color:#fff6e4;background:#1c1406;border:1.5px solid " + COL + ";border-radius:12px;box-sizing:border-box;overflow-wrap:anywhere;" +
      "position:fixed;z-index:2147483647;left:50%;top:50%;transform:translate(-50%,-50%);width:min(94vw,560px);max-height:88vh;overflow-y:auto;padding:12px 14px}" +
      "#lmPop h3{margin:0;font-size:17px}#lmPop .hd{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}" +
      "#lmPop button{font:700 13.5px " + FONT + ";color:#1c1406;background:" + COL + ";border:0;border-radius:9px;padding:6px 12px;min-height:34px;cursor:pointer;white-space:nowrap}" +
      "#lmPop .pic{display:block;margin:8px auto 4px;width:min(60vw,260px);height:auto}#lmPop table{border-collapse:collapse;font-size:13.5px;margin-top:4px}" +
      "#lmPop td{padding:3px 10px 3px 0;vertical-align:top}#lmPop td:first-child{color:#ffd99a;white-space:nowrap}#lmPop .s{font-size:12.5px;color:#e8d8b8;margin-top:8px}" +
      "@media (max-width:600px){#lmPop{padding:10px 11px;font-size:13px;max-height:94vh}#lmPop td:first-child{white-space:normal;min-width:4.5em}}";
    document.head.appendChild(s);
  }
  function host(u) { var m = /^https?:\/\/([^\/?#]+)/i.exec(String(u || "")); return m ? m[1] : ""; }
  function showPop(x) {
    if (!x) return; css();
    if (!pop) { pop = document.createElement("div"); pop.id = "lmPop"; pop.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(pop); }
    var hs = (x.refs || []).map(host).filter(function (h, i, a) { return h && a.indexOf(h) === i; });
    var sz = []; if (+x.h) sz.push("高さ 約" + x.h + "m"); if (+x.w) sz.push("幅 約" + x.w + "m");
    pop.innerHTML = "<div class='hd'><h3>" + esc(x.name) + "</h3><button type='button' id='lmPopX'>閉じる</button></div>" +
      "<img class='pic' alt='' src='" + DIR + esc(x.id) + "/main.png?v=" + esc(x.v || 1) + "'>" +
      "<table>" + (x.place ? "<tr><td>場所</td><td>" + esc(x.place) + "</td></tr>" : "") +
      (x.state ? "<tr><td>今の様子</td><td>" + esc(x.state) + "</td></tr>" : "") +
      (sz.length ? "<tr><td>実物の大きさ</td><td>" + sz.join("・") + "</td></tr>" : "") +
      (x.note ? "<tr><td>推定で描いた所</td><td>" + esc(x.note) + "</td></tr>" : "") +
      (hs.length ? "<tr><td>形を確かめた所</td><td>" + hs.map(esc).join("、") + "</td></tr>" : "") + "</table>" +
      "<div class='s'>写真・資料を見て描いた絵です（写真そのものではありません）。地図の拡大・縮小に合わせて大きさが変わります。" + (TEST ? "　試験用の絵です。" : "") + "" + "</div>";
    pop.style.display = "block"; pop.scrollTop = 0;
    document.getElementById("lmPopX").onclick = function () { pop.style.display = "none"; };
  }
  function paint() {
    if (!btn) return; btn.textContent = "ランドマーク"; try { C.zbSet(btn, show); } catch (e) { }
    btn.title = "ランドマーク（全国の有名なお城・名所の絵）を出す・消す" + (loaded ? "（いま " + L.length + " か所）" : "");
  }
  function set(v) {
    show = !!v; try { localStorage.setItem("skyseaLm", show ? "1" : "0"); } catch (e) { }
    if (show) load(); else if (pop) pop.style.display = "none";
    paint(); C.redraw();
  }
  function addUi() {
    var zb = document.querySelector(".zb");
    if (zb && !btn) { btn = document.createElement("button"); btn.type = "button"; btn.id = "landmarkB"; btn.onclick = function () { set(!show); }; zb.appendChild(btn); }
    paint(); bind();
  }
  window.SkyLandmark = { front: FRONT, draw: draw, pick: pick, set: set, state: function () { return { show: show, loaded: loaded, n: L.length, test: TEST, front: FRONT, drawn: last.drawn, dots: last.dots, px: last.px, z: last.z }; } };
  setTimeout(addUi, 0); setInterval(function () { if (!btn || !bound) addUi(); }, 1500);
  if (show) load();
})();
