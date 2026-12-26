// ・もとは別の画面（/hub/daichi）。地図の種類・説明・色の見かた・APIの名前は /api/daichi/layers から読む（二重に持たない）
// ・右のボタンの列の「大地」を押すと、左下に切り替えの箱が出る。押した種類だけ読み込む（最初は全部消してある）
// ・「説明・色の見かた・使ったAPI」は種類ごとに畳んである。箱そのものも「たたむ」で小さくできる
// ・「まん中の場所を調べる」＝地図のまん中の地質・標高・地形の成り立ち（/api/daichi/point）
// ・地質図の色は2,416色で、色ごとに岩の種類と時代が1つ決まっている（産総研の凡例）。daichi/geo_legend.json に「色→名前・時代・でき方・気をつけること」
// ・マウスを動かすだけで、指している所の説明が出る（押さなくてよい）。携帯は地図のまん中
// ・いま画面に出ている色を数えて、広い順に凡例を出す。地図の上にも岩の名前を書く
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C) return;
  var LAYERS = [], on = {}, panel = false, fold = false, dens = 1, openD = {}, box = null, btn = null, btn2 = null, crisp = "auto", CRISP_Z = 11;   // CRISPAUTO-20261129
  var IMG = {}, order = [], pend = 0, pt = null, ptBusy = false, small = {};
  var LEG = null, legBusy = false, G = null, gkey = "", anaT = 0, ANA = null, labels = [], showNames = true, mx = -1, my = -1, mt = 0, nowKey = "", cv = null, cx = null;
  var ALPHA = [0.4, 0.62, 0.85], ALPHA_N = ["うすい", "ふつう", "こい"];
  var CATC = ["#cfe0a0", "#e3c66a", "#8fbf7a", "#e8894a", "#f2a8b8", "#b58fd6"];
  try {
    on = JSON.parse(localStorage.getItem("skyseaDaichi") || "{}") || {};
    panel = localStorage.getItem("skyseaDaichiPanel") === "1";
    fold = localStorage.getItem("skyseaDaichiFold") === "1";
    showNames = localStorage.getItem("skyseaDaichiNames") !== "0";
    var c0 = localStorage.getItem("skyseaCrisp"); if (c0 === "on" || c0 === "off" || c0 === "auto") crisp = c0;
    var d0 = localStorage.getItem("skyseaDaichiDens"); if (d0 !== null) dens = Math.max(0, Math.min(2, +d0 || 0));
  } catch (e) { on = {}; }
  function save() {
    try {
      localStorage.setItem("skyseaDaichi", JSON.stringify(on)); localStorage.setItem("skyseaDaichiPanel", panel ? "1" : "0");
      localStorage.setItem("skyseaDaichiFold", fold ? "1" : "0"); localStorage.setItem("skyseaDaichiDens", String(dens));
      localStorage.setItem("skyseaDaichiNames", showNames ? "1" : "0"); localStorage.setItem("skyseaCrisp", crisp);
    } catch (e) { }
  }
  function any() { for (var i = 0; i < LAYERS.length; i++) if (on[LAYERS[i].key]) return true; return false; }
  function tile(l, z, x, y) {
    var key = l.key + "/" + z + "/" + x + "/" + y, o = IMG[key];
    if (o) return o;
    o = IMG[key] = { ok: false, img: new Image() };
    if (window.ENMAP && l.key === "std") { ENMAP.canvas(z, x, y, function (c) { if (c) { o.img = c; o.ok = true; C.redraw(); } else o.bad = true; }); order.push(key); return o; }   // 英語のときの「くっきり」「標準」
    o.img.crossOrigin = "anonymous";          // 地図の絵を外へ書き出す機能をこわさないため（色を読むのにも要る）
    o.img.onload = function () { o.ok = true; pend++; setTimeout(function () { if (pend) { pend = 0; C.redraw(); if (l.key === "geo") planAna(); } }, 120); };
    o.img.onerror = function () { o.bad = true; };          // データの無い所は 404（正常）
    o.img.src = l.url.replace("{z}", z).replace("{x}", x).replace("{y}", y);
    order.push(key);
    // 2026-11-29 ためすぎない（AKでEdgeのメモリーが増え続けた）。古い絵は手放す
    if (order.length > 520) { var old = order.splice(0, 180); for (var i = 0; i < old.length; i++) { var q = IMG[old[i]]; if (q) { q.px = null; q.img.onload = q.img.onerror = null; if (q.img.src) q.img.src = ""; } delete IMG[old[i]]; } }
    return o;
  }
  // くっきり地図：自動のときは、町が見える大きさ（CRISP_Z）から標準地図を下地にする。航空写真を出している間は使わない
  function act(l, zb) { return !!on[l.key] || (l.key === "std" && !on.photo && (crisp === "on" || (crisp === "auto" && zb >= CRISP_Z))); }
  function draw() {
    if (!any() && crisp === "off") { G = null; return; }
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1];
    var c = C.fromScr(W / 2, H / 2), lo = ((c[1] + 180) % 360 + 360) % 360 - 180;
    var tl = C.fromScr(0, 0), br = C.fromScr(W, H);
    if (Math.max(tl[0], br[0]) < 20 || Math.min(tl[0], br[0]) > 46.5) { G = null; return; }          // 日本の緯度の外
    var p0 = C.toScr(c[0], c[1]), p1 = C.toScr(c[0], c[1] + 0.01), ppd = (p1[0] - p0[0]) / 0.01, Ww = 360 * ppd;
    if (!(Ww > 256)) { G = null; return; }
    var xL = p0[0] - (lo + 180) * ppd, yT = C.toScr(0, c[1])[1] - Ww / 2;
    var zb = Math.max(2, Math.min(18, Math.round(Math.log(Ww / 256) / Math.LN2)));
    var ns = {}, gg = null;
    g.save(); g.imageSmoothingEnabled = true;
    // 下地（航空写真・標準）を先に、重ねる種類をあとに
    var seq = LAYERS.filter(function (l) { return act(l, zb) && !l.overlay; }).concat(LAYERS.filter(function (l) { return on[l.key] && l.overlay; }));
    for (var i = 0; i < seq.length; i++) {
      var l = seq[i];
      if (l.min && zb < l.min) { ns[l.key] = 1; continue; }
      // CRISP-20261129 下地（標準・航空写真）は、画面の細かさに合わせて1段細かい絵を使う（引きのばすとぼやけるため）
      var zq = l.overlay ? zb : Math.max(2, Math.min(18, Math.round(Math.log(Ww * Math.min(2, window.devicePixelRatio || 1) / 256) / Math.LN2 + 0.15)));
      var z = Math.min(zq, l.max || 18), n = Math.pow(2, z), ts = Ww / n;
      var x0 = Math.max(0, Math.floor((0 - xL) / ts)), x1 = Math.min(n - 1, Math.floor((W - xL) / ts));
      var y0 = Math.max(0, Math.floor((0 - yT) / ts)), y1 = Math.min(n - 1, Math.floor((H - yT) / ts));
      var jx0 = Math.floor((122 + 180) / 360 * n), jx1 = Math.floor((154 + 180) / 360 * n);          // 日本の経度だけ
      x0 = Math.max(x0, jx0); x1 = Math.min(x1, jx1);
      if (x1 < x0 || y1 < y0 || (x1 - x0 + 1) * (y1 - y0 + 1) > (l.overlay ? 140 : 360)) continue;
      g.globalAlpha = l.overlay ? ALPHA[dens] : 1;
      for (var x = x0; x <= x1; x++)
        for (var y = y0; y <= y1; y++) {
          var o = tile(l, z, x, y);
          if (o.ok) g.drawImage(o.img, xL + x * ts, yT + y * ts, ts + 0.5, ts + 0.5);
        }
      if (l.key === "geo") gg = { l: l, z: z, xL: xL, yT: yT, ts: ts, W: W, H: H };
    }
    g.restore();
    G = gg;
    if (G) {
      var k = G.z + "/" + Math.round(G.xL) + "/" + Math.round(G.yT) + "/" + Math.round(G.ts * 10);
      if (k !== gkey) { gkey = k; planAna(); }
      if (showNames && labels.length) drawNames(g);
    }
    var a = Object.keys(ns).sort().join(","), b = Object.keys(small).sort().join(",");
    small = ns;
    if (a !== b) setTimeout(paint, 0);          // 「もっと拡大すると出ます」の表示を入れ替える
  }
  // ---------- 地質図の色を読む ----------
  function loadLeg() {
    if (LEG || legBusy) return; legBusy = true;
    fetch("daichi/geo_legend.json?v=20261129b").then(function (r) { return r.json(); }).then(function (j) { LEG = j; legBusy = false; planAna(); paint(); })
      .catch(function () { legBusy = false; });
  }
  function pixels(o) {
    if (o.px) return o.px;
    if (!o.ok || o.dead) return null;
    try {
      if (!cv) { cv = document.createElement("canvas"); cv.width = cv.height = 256; cx = cv.getContext("2d", { willReadFrequently: true }); }
      cx.clearRect(0, 0, 256, 256); cx.drawImage(o.img, 0, 0, 256, 256);
      o.px = cx.getImageData(0, 0, 256, 256).data;
    } catch (e) { o.dead = true; return null; }
    return o.px;
  }
  var HEX = []; for (var hi = 0; hi < 256; hi++) HEX.push((hi < 16 ? "0" : "") + hi.toString(16));
  function colAt(sx, sy) {          // 画面の点 → 凡例の番号 [岩, 時代]（海・データ無しは null）
    if (!G || !LEG) return null;
    var fx = (sx - G.xL) / G.ts, fy = (sy - G.yT) / G.ts, tx = Math.floor(fx), ty = Math.floor(fy);
    var o = IMG["geo/" + G.z + "/" + tx + "/" + ty];
    if (!o || !o.ok) return null;
    var p = pixels(o); if (!p) return null;
    var i = ((Math.min(255, Math.floor((fy - ty) * 256)) << 8) + Math.min(255, Math.floor((fx - tx) * 256))) << 2;
    if (p[i + 3] < 200) return null;
    var h = HEX[p[i]] + HEX[p[i + 1]] + HEX[p[i + 2]], v = LEG.col[h];
    return v ? [v[0], v[1], h] : null;
  }
  function planAna() { clearTimeout(anaT); anaT = setTimeout(analyze, 450); }
  function analyze() {
    if (!on.geo || !G || !LEG || !panel && !showNames) { if (ANA || labels.length) { ANA = null; labels = []; paint(); } return; }
    var W = G.W, H = G.H, st = Math.max(10, Math.round(Math.sqrt(W * H / 9000))), cnt = {}, land = 0, BX = 8, BY = 6, used = {};
    for (var y = st / 2; y < H; y += st)
      for (var x = st / 2; x < W; x += st) {
        var v = colAt(x, y); if (!v) continue;
        land++;
        var k = v[2], c = cnt[k];
        if (!c) c = cnt[k] = { k: k, li: v[0], ai: v[1], n: 0, bins: {} };
        c.n++;
        var b = Math.floor(x / W * BX) + "_" + Math.floor(y / H * BY), bb = c.bins[b];
        if (!bb) bb = c.bins[b] = { n: 0, sx: 0, sy: 0, fx: x, fy: y };
        bb.n++; bb.sx += x; bb.sy += y;
      }
    // 使っていないタイルの画素は手放す（メモリーを食わない）
    for (var key in IMG) if (IMG[key].px && key.indexOf("geo/" + G.z + "/") !== 0) IMG[key].px = null;
    var rows = Object.keys(cnt).map(function (k) { return cnt[k]; }).sort(function (a, b) { return b.n - a.n; });
    var cat = [0, 0, 0, 0, 0, 0];
    rows.forEach(function (r) { cat[LEG.lith[r.li].c] += r.n; });
    ANA = { land: land, rows: rows.slice(0, 14), more: Math.max(0, rows.length - 14), cat: cat, kinds: rows.length };
    // 地図の上に書く名前：広い順に、いちばんまとまっている所へ1つずつ
    var lab = [];
    rows.slice(0, 12).forEach(function (r) {
      if (r.n < 6) return;
      var best = null, bk = "";
      for (var b in r.bins) if (!used[b] && (!best || r.bins[b].n > best.n)) { best = r.bins[b]; bk = b; }
      if (!best || best.n < 3) return;
      var x = best.sx / best.n, y = best.sy / best.n, v = colAt(x, y);
      if (!v || v[2] !== r.k) { x = best.fx; y = best.fy; }
      used[bk] = 1;
      var ll = C.fromScr(x, y), L = LEG.lith[r.li], A = LEG.age[r.ai];
      lab.push({ la: ll[0], lo: ll[1], t: L.s.replace(/（.*?）/, ""), a: per(A), c: "#" + r.k });
    });
    labels = lab;
    paint(); C.redraw();
  }
  function per(A) { var p = (A && A.p) || ""; return p.replace(/^第四紀〜/, ""); }
  function drawNames(g) {
    g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    for (var i = 0; i < labels.length; i++) {
      var L = labels[i], p = C.toScr(L.la, L.lo);
      if (p[0] < 40 || p[1] < 20 || p[0] > G.W - 40 || p[1] > G.H - 20) continue;
      g.font = "700 14px 'Yu Gothic UI','Hiragino Sans',sans-serif";
      g.lineWidth = 4; g.strokeStyle = "rgba(10,16,24,.92)"; g.strokeText(L.t, p[0], p[1]);
      g.fillStyle = "#ffffff"; g.fillText(L.t, p[0], p[1]);
      if (L.a) {
        g.font = "700 11.5px 'Yu Gothic UI','Hiragino Sans',sans-serif";
        g.lineWidth = 3.5; g.strokeText(L.a, p[0], p[1] + 15); g.fillStyle = "#ffe9a8"; g.fillText(L.a, p[0], p[1] + 15);
      }
    }
    g.restore();
  }
  function unitHtml(v, full) {          // 1つの色の説明（指している所・凡例の中身で共通）
    var e = C.esc, L = LEG.lith[v[0]], A = LEG.age[v[1]], c = LEG.cat[L.c];
    var h = "<div><span style='display:inline-block;width:13px;height:13px;border-radius:3px;vertical-align:-2px;border:1px solid #0008;background:#" + v[2] + "'></span> <b style='font-size:14px;color:#fff'>" + e(L.s) + "</b>" +
      "　<span style='color:" + CATC[L.c] + ";font-weight:700'>" + e(c.n) + "</span></div>";
    if (A && A.y) h += "<div><b>できた時代</b>　" + e(A.y) + (per(A) ? "（" + e(per(A)) + "）" : "") + "。" + e(A.t || "") + "</div>";
    if (L.e) h += "<div style='color:#9fd8ff'><b>昔のようす</b>　" + e(L.e) + "</div>";
    if (L.h) h += "<div><b>でき方</b>　" + e(L.h) + "</div>";
    if (L.k) h += "<div style='color:#ffd58a'><b>気をつけること</b>　" + e(L.k) + "</div>";
    if (full) h += "<div style='color:#8ea0b4;font-size:11.5px'>地質図での名前：" + e(L.n) + "／" + e(A ? A.n : "") + "</div>";
    return h;
  }
  function nowHtml() {
    if (!LEG) return "色の説明を読み込んでいます…";
    if (!G) return "地質図は日本の範囲だけです。日本が見える所まで地図を動かしてください。";
    var useM = mx >= 0 && Date.now() - mt < 60000, x = useM ? mx : G.W / 2, y = useM ? my : G.H / 2, v = colAt(x, y);
    var head = "<div style='color:#9fb0c3;font-size:12px'>" + (useM ? "マウスで指している所" : "地図のまん中") + "（押さなくても出ます）</div>";
    if (!v) return head + "<div>ここには地質図の色がありません（海・湖、または読み込み中）。</div>";
    return head + unitHtml(v, true);
  }
  function updNow() {
    var el = document.getElementById("daichiNow"); if (!el || !on.geo) return;
    var useM = mx >= 0 && Date.now() - mt < 60000, v = G && LEG ? colAt(useM ? mx : G.W / 2, useM ? my : G.H / 2) : null, k = (v ? v[2] : "x") + (useM ? "m" : "c") + (LEG ? 1 : 0) + (G ? 1 : 0);
    if (k === nowKey) return; nowKey = k; el.innerHTML = nowHtml();
  }
  function geoHtml() {
    var e = C.esc, h = "";
    h += "<div id='daichiNow' style='margin-top:7px;padding:6px 8px;border-radius:9px;background:#0f1a26;border:1px solid #33506b;font-weight:400;font-size:12.5px;line-height:1.55;color:#dfe8f2'>" + nowHtml() + "</div>";
    nowKey = "";
    if (!LEG || !ANA || !ANA.land) return h;
    var tot = ANA.land;
    h += "<div style='margin-top:7px;font-size:13px;color:#bfe3b6'>いま画面に出ている地質（広い順・" + ANA.kinds + "種類）</div>";
    // 岩のなかまの割合（帯グラフ）
    h += "<div style='display:flex;height:12px;border-radius:6px;overflow:hidden;margin-top:4px;border:1px solid #0006'>" + ANA.cat.map(function (n, i) { return n ? "<span title='" + e(LEG.cat[i].n) + "' style='width:" + (100 * n / tot).toFixed(1) + "%;background:" + CATC[i] + "'></span>" : ""; }).join("") + "</div>";
    h += "<div style='display:flex;flex-wrap:wrap;gap:2px 10px;margin-top:3px;font-weight:400;font-size:12px;color:#cfd9e6'>" + ANA.cat.map(function (n, i) {
      return n ? "<span><span style='display:inline-block;width:10px;height:10px;border-radius:2px;background:" + CATC[i] + "'></span> " + e(LEG.cat[i].n) + " " + Math.round(100 * n / tot) + "％</span>" : "";
    }).join("") + "</div>";
    h += det("_cat", "岩のなかま6つの見分け方", LEG.cat.map(function (c, i) { return "<div><span style='display:inline-block;width:10px;height:10px;border-radius:2px;background:" + CATC[i] + "'></span> <b>" + e(c.n) + "</b>　" + e(c.d) + "</div>"; }).join(""));
    ANA.rows.forEach(function (r) {
      var L = LEG.lith[r.li], A = LEG.age[r.ai], pc = 100 * r.n / tot;
      h += "<details data-d='u" + r.k + "'" + (openD["u" + r.k] ? " open" : "") + " style='margin-top:4px;border-top:1px solid #243243;padding-top:4px'><summary style='cursor:pointer;font-weight:400;font-size:12.5px;color:#eaf2ff;list-style-position:outside'>" +
        "<span style='display:inline-block;width:13px;height:13px;border-radius:3px;vertical-align:-2px;border:1px solid #0008;background:#" + r.k + "'></span> <b>" + e(L.s) + "</b>" +
        " <span style='color:#ffe9a8'>" + e(per(A)) + "</span> <span style='color:#9fb0c3'>" + (pc < 1 ? "1％未満" : Math.round(pc) + "％") + "</span>" +
        "<div style='color:#aebccb;margin-left:18px'>" + e(A && A.y ? A.y + "。" : "") + e(L.e || "") + e(short1(L.h)) + "</div></summary>" +
        "<div style='font-weight:400;font-size:12.5px;line-height:1.55;color:#cfd9e6;margin:3px 0 2px 18px'>" + unitHtml([r.li, r.ai, r.k], true) + "</div></details>";
    });
    if (ANA.more) h += "<div style='font-weight:400;font-size:12px;color:#9fb0c3;margin-top:4px'>ほかに " + ANA.more + " 種類あります。地図を拡大すると、その場所の分だけになります。</div>";
    h += "<div style='font-weight:400;font-size:11.5px;line-height:1.5;color:#8ea0b4;margin-top:6px'>" + e(LEG.note) + "<br>使ったAPI：" + e(LEG.api) + "（" + e(LEG.made.slice(0, 10)) + " 取得）</div>";
    return h;
  }
  function short1(s) { s = s || ""; var i = s.indexOf("。"); return i > 0 ? s.slice(0, i + 1) : s; }
  function chip(l) {
    var e = C.esc, o = on[l.key];
    return "<button type='button' data-k='" + l.key + "' title='" + e(l.note || "") + "' style='font:700 13px inherit;padding:5px 11px;border-radius:14px;cursor:pointer;border:1px solid " +
      (o ? "#8bd17c;background:#1d3320;color:#c9f2bf" : "#3b4a5c;background:#17212c;color:#cfd9e6") + "'>" + e(l.name) + (o ? " ✓" : "") + "</button>";
  }
  function det(id, title, body) {
    return "<details data-d='" + id + "'" + (openD[id] ? " open" : "") + " style='margin-top:6px;border-top:1px solid #2c3a4a;padding-top:5px'><summary style='cursor:pointer;font-weight:700;font-size:13px;color:#bfe3b6'>" +
      title + "</summary><div style='font-weight:400;font-size:12.5px;line-height:1.55;color:#cfd9e6;margin-top:4px'>" + body + "</div></details>";
  }
  function ptHtml() {
    var e = C.esc;
    if (ptBusy) return "調べています…";
    if (!pt) return "";
    if (pt.error) return e(pt.error);
    var h = "<div style='color:#9fb0c3'>北緯 " + (+pt.lat).toFixed(4) + "・東経 " + (+pt.lon).toFixed(4) + "</div>";
    if (pt.elevation != null) h += "<div><b>標高</b>　" + pt.elevation + " m" + (pt.elevation_src ? "（" + e(pt.elevation_src) + "）" : "") + (pt.slope != null ? "　<b>傾き</b>　" + pt.slope + "度" + (pt.slope_word ? "（" + e(pt.slope_word) + "）" : "") : "") + "</div>";
    else if (pt.elevation_error) h += "<div>" + e(pt.elevation_error) + "</div>";
    if (pt.geology) h += "<div><b>地質</b>　<span style='display:inline-block;width:11px;height:11px;border-radius:2px;vertical-align:-1px;background:" + e(pt.geology.color) + "'></span> " +
      e(pt.geology.group) + "／" + e(pt.geology.lithology) + "／" + e(pt.geology.age) + "</div>";
    else if (pt.geology_error) h += "<div>" + e(pt.geology_error) + "</div>";
    (pt.landform || []).forEach(function (f) {
      h += "<div style='margin-top:3px'><b>" + e(f.kind || "地形") + "</b>　" + e(f.name) + "<br>成り立ち：" + e(f.naritachi || "") + "<br>気をつけること：" + e(f.risk || "") + "</div>";
    });
    if (pt.landform_note) h += "<div>" + e(pt.landform_note) + "</div>";
    if (pt.explain && pt.explain.length) h += "<div style='margin-top:3px'><b>ことばの説明</b><br>" + pt.explain.map(e).join("<br>") + "</div>";
    if (pt.sources && pt.sources.length) h += "<div style='margin-top:3px;color:#9fb0c3'>使ったAPI：" + pt.sources.map(e).join("／") + "</div>";
    return h;
  }
  function paint() {
    if (btn) btn.className = any() ? "on" : "off";
    if (btn2) { btn2.className = crisp === "off" ? "off" : "on"; btn2.innerHTML = "くっきり<br><span style='font-size:11.5px;font-weight:400'>" + (crisp === "auto" ? "自動" : crisp === "on" ? "いつも" : "切") + "</span>"; }
    if (!box) return;
    box.style.display = panel ? "block" : "none";
    if (!panel) return;
    if (on.geo) loadLeg();
    var e = C.esc, sc = box.scrollTop, bs = "font:700 12px inherit;padding:3px 9px;border-radius:12px;cursor:pointer;border:1px solid ";
    var h = "<div style='display:flex;align-items:center;gap:8px'><span>⛰ 大地（地質・地形・写真）</span><button type='button' data-a='fold' style='margin-left:auto;" + bs + "#3b4a5c;background:#17212c;color:#cfd9e6'>" + (fold ? "ひらく ▼" : "たたむ ▲") + "</button></div>";
    if (!fold) {
      if (!LAYERS.length) h += "<div style='font-weight:400;font-size:12.5px;color:#9fb0c3;margin-top:6px'>地図の種類を読み込んでいます…</div>";
      h += "<div style='margin-top:6px;display:flex;flex-wrap:wrap;gap:6px'>" + LAYERS.map(chip).join("") + "</div>";
      h += "<div style='margin-top:7px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-weight:400;font-size:12.5px;color:#9fb0c3'>重ねる濃さ " +
        ALPHA_N.map(function (n, i) { return "<button type='button' data-a='dens" + i + "' style='" + bs + (i === dens ? "#8bd17c;background:#1d3320;color:#c9f2bf" : "#3b4a5c;background:#17212c;color:#cfd9e6") + "'>" + n + "</button>"; }).join("") +
        (on.geo ? "<button type='button' data-a='names' style='" + bs + (showNames ? "#8bd17c;background:#1d3320;color:#c9f2bf" : "#3b4a5c;background:#17212c;color:#cfd9e6") + "'>地図に岩の名前" + (showNames ? " ✓" : "") + "</button>" : "") +
        "<button type='button' data-a='off' style='" + bs + "#3b4a5c;background:#17212c;color:#cfd9e6'>全部消す</button>" +
        "<button type='button' data-a='point' style='" + bs + "#6ea8fe;background:#14243a;color:#cfe2ff'>まん中の場所を調べる</button></div>";
      var sm = LAYERS.filter(function (l) { return on[l.key] && small[l.key]; }).map(function (l) { return l.name; });
      if (sm.length) h += "<div style='font-weight:400;font-size:12.5px;color:#ffd58a;margin-top:5px'>「" + e(sm.join("・")) + "」は、地図をもっと拡大すると出ます。</div>";
      if (on.geo) h += geoHtml();
      if (pt || ptBusy) h += det("_pt", "まん中の場所の地質・標高・地形", ptHtml());
      // 説明は、出している種類の分だけ。種類ごとに畳んである
      LAYERS.forEach(function (l) {
        if (!on[l.key]) return;
        var b = e(l.note || "");
        if (l.guide && l.guide.length) b += "<div style='margin-top:3px'><b>色の見かた</b><br>" + l.guide.map(e).join("<br>") + "</div>";
        b += "<div style='margin-top:3px;color:#9fb0c3'>使ったAPI：" + e(l.api || "") + "</div>";
        h += det(l.key, e(l.name) + " の説明・色の見かた・使ったAPI", b);
      });
      if (!any()) h += "<div style='font-weight:400;font-size:12.5px;line-height:1.5;color:#9fb0c3;margin-top:6px'>見たい種類を押すと地図に重なります（いくつでも）。出した種類の説明と使ったAPIは、下に畳んだ形で出ます。日本の範囲だけです。</div>";
    }
    box.innerHTML = h; box.scrollTop = sc;
  }
  function lookup() {
    var wh = C.dims(), c = C.fromScr(wh[0] / 2, wh[1] / 2), lo = ((c[1] + 180) % 360 + 360) % 360 - 180;
    ptBusy = true; openD._pt = true; paint();
    fetch("/api/daichi/point?lat=" + c[0].toFixed(5) + "&lon=" + lo.toFixed(5)).then(function (r) { return r.json(); })
      .then(function (j) { pt = j; }).catch(function () { pt = { error: "つながりませんでした。少し待ってもう一度押してください。" }; })
      .then(function () { ptBusy = false; paint(); });
  }
  function place() {
    if (!box) return; var up = 0;
    ["intlBox", "wrBox", "seaBox", "hazBox", "medBox", "fishBox", "eezBox", "jaxaBox"].forEach(function (id) { var b = document.getElementById(id); if (b && b.style.display !== "none") up += b.offsetHeight + 8; });
    box.style.bottom = (126 + up) + "px";
    box.style.maxHeight = "calc(100vh - " + (190 + up) + "px)";
  }
  function addUi() {
    var zb = document.querySelector(".zb");
    if (zb && !btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.id = "daichiB"; btn.textContent = "大地"; btn.title = "地質図・航空写真・陰影・色別標高・土地条件・治水地形・傾斜を重ねる。その場所の地質や標高も調べられる";
      btn.onclick = function () { panel = !panel; save(); paint(); place(); planAna(); };
      zb.appendChild(btn);
      // くっきり：日本の範囲を、国土地理院の標準地図そのままの下地にする（道路・地名・等高線がはっきり読める）
      btn2 = document.createElement("button"); btn2.type = "button"; btn2.id = "crispB"; btn2.textContent = "くっきり"; btn2.style.fontSize = "13px";
      btn2.title = "日本の地図を、国土地理院の標準地図（くっきりした線と文字）にする。自動＝拡大したときだけ／いつも／切 の順に切り替わる";
      btn2.onclick = function () { crisp = crisp === "auto" ? "on" : crisp === "on" ? "off" : "auto"; on.std = false; save(); paint(); place(); C.redraw(); };
      zb.appendChild(btn2);
    }
    if (!box) {
      box = document.createElement("div"); box.id = "daichiBox";
      box.style.cssText = "position:fixed;left:10px;bottom:126px;z-index:2147482000;font:700 14px 'Yu Gothic UI','Hiragino Sans',sans-serif;line-height:1.4;color:#eaf2ff;background:rgba(18,32,47,.95);border:1px solid #5f9c52;border-radius:12px;padding:8px 12px;max-width:min(86vw,500px);overflow-y:auto;overscroll-behavior:contain";
      box.onclick = function (ev) {
        var t = ev.target; if (!t || !t.getAttribute) return;
        var k = t.getAttribute("data-k"), a = t.getAttribute("data-a");
        if (k) {
          var l = LAYERS.filter(function (x) { return x.key === k; })[0];
          on[k] = !on[k];
          if (on[k] && l && !l.overlay) LAYERS.forEach(function (x) { if (!x.overlay && x.key !== k) on[x.key] = false; });          // 下地は1つだけ
          if (!on.geo) { ANA = null; labels = []; }
          save(); paint(); place(); C.redraw(); planAna();
        } else if (a === "fold") { fold = !fold; save(); paint(); place(); }
        else if (a === "off") { on = {}; ANA = null; labels = []; save(); paint(); place(); C.redraw(); }
        else if (a === "point") lookup();
        else if (a === "names") { showNames = !showNames; save(); paint(); C.redraw(); planAna(); }
        else if (a && a.indexOf("dens") === 0) { dens = +a.slice(4) || 0; save(); paint(); C.redraw(); }
      };
      box.addEventListener("toggle", function (ev) { var d = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-d"); if (d) openD[d] = ev.target.open; }, true);
      document.body.appendChild(box);
    }
    paint(); place();
  }
  // マウスを動かすだけで、指している所の説明を出す（箱やボタンの上では止める）
  window.addEventListener("mousemove", function (ev) {
    if (!on.geo || !panel || fold) return;
    var t = ev.target;
    if (t && t.closest && (t.closest("#daichiBox") || t.closest(".zb") || t.closest(".box"))) return;
    mx = ev.clientX; my = ev.clientY; mt = Date.now();
  }, { passive: true });
  setInterval(function () { if (on.geo && panel && !fold) updNow(); }, 150);
  fetch("/api/daichi/layers").then(function (r) { return r.json(); }).then(function (j) { LAYERS = (j && j.layers) || []; if (on.geo) loadLeg(); paint(); C.redraw(); }).catch(function () { });
  window.SkyDaichi = { draw: draw, set: function (k, v) { on[k] = !!v; save(); paint(); C.redraw(); planAna(); }, open: function (v) { panel = !!v; save(); paint(); place(); planAna(); },
    state: function () { var ok = 0, bad = 0, all = 0, px = 0; for (var k in IMG) { all++; if (IMG[k].ok) ok++; if (IMG[k].bad) bad++; if (IMG[k].px) px++; } return { layers: LAYERS.length, on: on, panel: panel, fold: fold, tiles: all, ok: ok, bad: bad, px: px, small: small, leg: LEG ? Object.keys(LEG.col).length : 0, ana: ANA ? { land: ANA.land, kinds: ANA.kinds, cat: ANA.cat, top: ANA.rows.slice(0, 5).map(function (r) { return LEG.lith[r.li].s + "/" + per(LEG.age[r.ai]) + "/" + r.n; }) } : null, labels: labels.map(function (l) { return l.t + "|" + l.a; }) }; } };
  setTimeout(addUi, 0);
  setInterval(place, 1000);
})();
