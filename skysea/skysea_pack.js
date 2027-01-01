// 空と海「乗り物どうしを重ねない」  KASANARI-20261229
//   決まり（上から順に試す）
//     1. 本当の場所のまま、重なる所だけ小さくする（読める大きさまで）
//     2. それでも重なる時は、すぐ横へ少しずらす。本当の場所に小さな点を打ち、細い線で結ぶ
//     3. それでも入らない時は、1つの絵にまとめて「12隻」のように数を付ける。数を押すと一覧が出て、1つずつ選べる。拡大すると分かれる
//   ・乗り物は黙って消さない（まとめた絵の数に必ず入る）。選んだ乗り物は小さくも、ずらしも、まとめもしない
//   ・名前の札は、ほかの絵や札に重なるなら出さない（絵を押せば名前が出る）
//   ・先に置いた乗り物の場所を守り、あとから来た方をよける。動きは 0.3 秒ほどでなめらかに（ちらつかせない）
//   前に戻す：この下の DEFAULT を false に。その端末で見比べるだけなら アドレスに ?kasane=1（前の重なる描き方）
(function () {
  "use strict";
  var EN = !!(window.HD_LANG && HD_LANG.en);   // 英語のページの言葉（ほかの画面の言葉は lang/skysea.en.js）
  if (EN && HD_LANG.add) HD_LANG.add({
    x: {
      "重なる所を1つの絵にまとめています。押すと、その乗り物を選びます。": "Overlapping vehicles are grouped into one picture. Tap one to select it.",
      "ここを拡大して分ける": "Zoom in here to split them", "重なる所は1つにまとめています（拡大すると分かれます）": "Overlapping vehicles are grouped (zoom in to split them)",
      "まとめた数": "number grouped", "名前なし": "No name", "名前を出していない船": "Ship with no name given", "速さ不明": "Speed unknown", "止まっています": "Stopped", "停車中": "At a station", "走行中": "Moving"
    },
    p: [["ほか {0n}。拡大すると分かれます。", "{0} more. Zoom in to split them."], ["高さ {0n} m", "Altitude {0} m"]],
    b: {
      "点線の輪＝計算した位置・受信途切れ5機まとめた数●―本当の場所": "<0></0> Dotted ring = estimated  <1>×5</1> Grouped  <2>●―</2> True position",
      "点線の輪＝計算した位置・受信途切れ5機まとめた数": "<0></0> Dotted ring = calculated position or signal lost<br><1>×5</1> Number grouped"
    }
  });
  var DEFAULT = true, on = DEFAULT; try { var m0 = /[?&]kasane=([01])/.exec(location.search); if (m0) on = m0[1] === "0"; } catch (e) { }
  var UNIT = { air: "機", gnd: "機", ship: "隻", train: "本", bus: "台", aprs: "局" }, NAME = { air: "飛んでいる飛行機", gnd: "空港などの地上の飛行機", ship: "船", train: "電車", bus: "バス", aprs: "無線の局" };
  if (EN) { UNIT = {}; NAME = { air: "aircraft in flight", gnd: "aircraft on the ground", ship: "ships", train: "trains", bus: "buses", aprs: "radio stations" }; }
  var KMIN = { air: 0.6, gnd: 0.75, ship: 0.7, train: 0.62, bus: 0.72, aprs: 0.8 };   // どこまで小さくしてよいか
  var NEARG = 44;   // まとまりどうしを1つにする近さ（px）
  var DMAX = { air: 0.95, gnd: 0.9, ship: 0.8, train: 0.35, bus: 0.9, aprs: 1 };       // どこまでずらしてよいか（絵の長さの何倍）
  var PRI = { air: 5, ship: 4, train: 3, bus: 2, gnd: 1, aprs: 0 };
  var FONT = "'Yu Gothic UI','Hiragino Sans',sans-serif";
  var L = {}, st = {}, cur = [], ids = {}, tags = [], W = 0, H = 0, now = 0, dt = 0.016, lastT = 0, need = false, unk = 0, zS = null, solT = 0, cost = 0, seq = 0, frame = 0, badges = [], out = [], outG = {}, info = {}, slot = {};
  function z() { return window.SkyCore ? SkyCore.view.z : 5; }
  function layer(k, d) { L[k] = d; }
  function begin(w, h, gc) {
    W = w; H = h; boxF = []; lates = []; prevL = lateB; lateB = []; smN = {}; texts = []; ps = null; pnL = []; pnC = {}; pnA = null; tops = []; pins = []; lastX = null; pri = 3; if (gc) { cap(gc); capOn = on; } ink = { t: [], b: [], l: [] }; now = performance.now(); dt = lastT ? Math.min(0.3, Math.max(0.004, (now - lastT) / 1000)) : 0.016; lastT = now; frame++;
    cur = []; ids = {}; tags = []; need = false; unk = 0;
    if (frame % 400 === 0) { for (var k in st) if (now - st[k].t > 60000) delete st[k]; slot = {}; }
  }
  // ---- 文字（KASANARI-20261229  ----
  //   地図に書かれる文字は、どの層の物もいったんここで受け取り、1コマの最後にまとめて置く：重なる時は上下・反対側へよけ、だめなら出さない
  //   （拡大するか、印を押すと出る）。字の色はいつも濃く、黒いふちを付ける（絵がうすくても字はうすくしない）
  //   ふちどりの無い字（札の箱の中の字）はその場で書き、ほかの字がよけるための場所だけ覚える
  var capOn = false, ps = null, texts = [], boxF = [], lastX = null, pri = 3, place = false, OC = {}, OW = 0;
  function opaque(c) { var o = OC[c]; if (o) return o; var m = /^rgba\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)\s*\)$/.exec(c); return OC[c] = m && +m[4] >= 0.5 ? "rgb(" + m[1] + "," + m[2] + "," + m[3] + ")" : c; }
  function cov(gc, t, x, y) {   // SEKAI-HOME-20261229 札とぶつかって字を書かない時は、字のふちどりも書かない（黒いふちだけが残っていた）
    if (!prevL.length) return false; var tr = gc.getTransform(), dpr = gc.canvas.width / W; if (Math.abs(tr.b) > 1e-6 || Math.abs(tr.a - dpr) >= 0.01) return false;
    var f = gc.font, fs = +(/([\d.]+)px/.exec(f) || [0, 12])[1], w = tw(gc, t, f), al = gc.textAlign, bl = gc.textBaseline, X = tr.e / dpr + x, Y = tr.f / dpr + y;
    var x0 = al === "center" ? X - w / 2 : al === "right" || al === "end" ? X - w : X, cy = bl === "middle" ? Y : bl === "top" ? Y + fs * 0.55 : bl === "bottom" ? Y - fs * 0.55 : Y - fs * 0.35;
    for (var v = 0; v < prevL.length; v++) if (x0 < prevL[v][2] && x0 + w > prevL[v][0] && cy - fs * 0.6 < prevL[v][3] && cy + fs * 0.6 > prevL[v][1]) return true; return false;
  }
  var ink = { t: [], b: [], l: [] };   // INK-20270102 この1コマで描いた字・札・線。波の絵（skysea_tenki.js）が、この形どおりに波を抜く（海の上の字を薄くしない）
  // ---- 地名（NAMAE-20270102 Hiro 2:41「点や印の下に隠れる名前を横へずらす」） ----
  //   ・地名を書く間（place）に字の場所を覚え、1コマの終わりに、動かない印・ほかの地名・名所の札とぶつからない、いちばん近い場所を決める
  //   ・乗り物は動くので、3秒より長く名前の上にいる時だけよける。元の場所が空いたら戻る（行ったり来たりしないよう、間をあける）
  var PN = {}, pnL = [], pnC = {}, pnT = 0, pnA = null, tops = [], pnI = {}, pins = [];
  function pin(x, y, r) { if (capOn) { if (r > 12) r *= 0.9; pins.push([x - r, y - r, x + r, y + r]); } }   // 地名だけがよける印（空港の点・現在地の点・名所の点と絵）
  var CAND = (function () { var a = [], r, q; for (r = 5; r <= 84; r += r < 24 ? 3 : r < 44 ? 5 : 8) for (q = 0; q < 16; q++) { var c = Math.cos(q * Math.PI / 8), s = Math.sin(q * Math.PI / 8); a.push([c * r, s * r, r * (1 + 0.12 * Math.abs(c))]); } return a.sort(function (x, y) { return x[2] - y[2]; }); })();
  function pnAdd(gc, t, x, y) {   // 地名の1行を受け取る。今のずらし方を返す
    var tr = gc.getTransform(), dpr = gc.canvas.width / W; if (Math.abs(tr.b) > 1e-6 || Math.abs(tr.a - dpr) >= 0.01) return null;
    var f = gc.font, fs = +(/([\d.]+)px/.exec(f) || [0, 12])[1], w = tw(gc, t, f), al = gc.textAlign, bl = gc.textBaseline, X = tr.e / dpr + x, Y = tr.f / dpr + y;
    var x0 = al === "center" ? X - w / 2 : al === "right" || al === "end" ? X - w : X, cy = bl === "middle" ? Y : bl === "top" ? Y + fs * 0.55 : bl === "bottom" ? Y - fs * 0.55 : Y - fs * 0.35, l = pnL.length ? pnL[pnL.length - 1] : null;
    if (l && !l.dotN && l.f === f && Math.abs(l.ax - X) < 0.5 && cy - l.cy > 2 && cy - l.cy < fs * 1.3) { l.b[0] = Math.min(l.b[0], x0); l.b[2] = Math.max(l.b[2], x0 + w); l.b[3] = cy + fs * 0.56; l.cy = cy; return l.s; }   // 2行に分けた名前は、いっしょに動かす
    var n = pnC[t] = (pnC[t] || 0) + 1, k = t + "#" + n, s = PN[k], dot = pnA && Math.abs(pnA[0] - X) < 30 && Math.abs(pnA[1] - cy) < 34 ? pnA : null; if (l) l.dotN = 1;
    if (!s) s = PN[k] = { ox: 0, oy: 0, tx: 0, ty: 0, at: -1e9, cv: 0, neu: true, top: 0 };
    s.t = now; var e = 1 - Math.exp(-dt / 0.16), d = s.tx - s.ox; if (Math.abs(d) > 0.15) { s.ox += d * e; need = true; } else s.ox = s.tx; d = s.ty - s.oy; if (Math.abs(d) > 0.15) { s.oy += d * e; need = true; } else s.oy = s.ty;
    pnL.push({ k: k, s: s, f: f, ax: X, cy: cy, b: [x0, cy - fs * 0.56, x0 + w, cy + fs * 0.56], dot: dot, sea: /italic/.test(f) }); pnA = null; return s;
  }
  function lap(a, b) { var w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h : 0; }
  function names(snap) {
    if (!pnL.length || (!snap && now - pnT < Math.max(130, (pnI.ms || 0) * 25))) return; pnT = now; var t0 = performance.now(), M = [], put = [], rest = [], i, mv = 0, tp = 0, lf = 0;
    boxF.forEach(function (b) { if (!b.n && b[2] > -60 && b[0] < W + 60 && b[3] > -40 && b[1] < H + 40) M.push(b); });
    M = M.concat(pins); pnL.forEach(function (L) { if (L.dot) M.push([L.dot[0] - L.dot[2], L.dot[1] - L.dot[2], L.dot[0] + L.dot[2], L.dot[1] + L.dot[2]]); });
    function veh(b) { var h = false; near(outG, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max(b[2] - b[0], b[3] - b[1]) / 2, function (e) { if (hitRect(e, b)) { h = true; return false; } }); return h; }
    function at(L, dx, dy, g) { var b = L.b; return [b[0] + dx - g, b[1] + dy - g, b[2] + dx + g, b[3] + dy + g]; }
    function any(l, b) { for (var i = 0; i < l.length; i++) { var q = l[i]; if (b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]) return true; } return false; }
    function set(L, dx, dy, top) { var s = L.s; if (s.tx !== dx || s.ty !== dy) { s.at = now; s.tx = dx; s.ty = dy; need = true; } s.top = top; if (snap || s.neu) { s.ox = dx; s.oy = dy; } s.neu = false; if (dx || dy) mv++; if (top) tp++; put.push(at(L, dx, dy, 1.5)); }
    for (i = 0; i < pnL.length; i++) {   // まず、今の場所のままでよい名前
      var L = pnL[i], s = L.s, hm = !s.tx && !s.ty, fr = s.neu || snap, c0 = at(L, s.tx, s.ty, -1), v = veh(c0), h0 = at(L, 0, 0, hm ? -1 : 2);
      if (!v) s.cv = 0; else if (!s.cv) s.cv = fr ? now - 9999 : now; L.v = !!s.cv && now - s.cv > 3000; if (L.v && !fr && now - s.at < 6000) L.v = false;
      if (!any(M, h0) && !any(put, h0) && (hm ? !L.v : now - s.at > 1200 && (!s.bv || now - s.at > 15000) && !veh(at(L, 0, 0, 3)))) { s.bv = 0; set(L, 0, 0, 0); }
      else if (!hm && !s.top && !L.v && !any(M, c0) && !any(put, c0)) set(L, s.tx, s.ty, 0);
      else rest.push(L);
    }
    rest.forEach(function (L) {
      var s = L.s, lim = L.sea ? 84 : L.dot ? 40 : 54, R = lim + 8, far = at(L, 0, 0, R), m = M.filter(function (b) { return lap(far, b) > 0; }), p = put.filter(function (b) { return lap(far, b) > 0; }), best = null, bs = 1e18, j, k, c, b, v;
      if (s.top && !s.neu && !snap && now - s.at < 1200) { set(L, s.tx, s.ty, 1); return; }
      for (k = 0; k < 2; k++) for (j = -1; j < CAND.length; j++) {   // 1回目は乗り物もよける。2回目は動かない物だけ
        c = j < 0 ? [0, 0, 0] : CAND[j]; if (c[2] > lim) break; b = at(L, c[0], c[1], j < 0 ? 0 : 1.5); if (j >= 0 && (b[0] < 2 || b[2] > W - 2) && L.b[0] > 2 && L.b[2] < W - 2) continue;
        if (any(m, b) || any(p, b)) continue; if (!k && veh(b)) continue; s.bv = L.v ? 1 : 0; if (!k) s.cv = 0; set(L, c[0], c[1], 0); return;
      }
      for (j = -1; j < CAND.length; j++) {   // どこにも空きがない：いちばん重ならない近い所で、印の上に書く
        c = j < 0 ? [0, 0, 0] : CAND[j]; if (c[2] > Math.min(lim, 30)) break; b = at(L, c[0], c[1], 0); v = c[2] * 1.5; m.forEach(function (q) { v += lap(b, q); }); p.forEach(function (q) { v += lap(b, q) * 6; }); if (v < bs - 12) { bs = v; best = c; }
      }
      if (!s.neu && !snap && s.top) { b = at(L, s.tx, s.ty, 0); v = 0; m.forEach(function (q) { v += lap(b, q); }); p.forEach(function (q) { v += lap(b, q) * 6; }); if (v < bs + 60) best = [s.tx, s.ty]; }
      set(L, best[0], best[1], 1);
    });
    if (frame % 200 < 3) for (var q in PN) if (now - PN[q].t > 20000) delete PN[q];
    pnL.forEach(function (L) { var b = at(L, L.s.tx, L.s.ty, -1); if (!L.s.top && any(M, b)) lf++; });
    var nn = 0; for (i = 0; i < put.length; i++) for (var j = i + 1; j < put.length; j++) { var A = put[i], B = put[j]; if (A[0] + 2 < B[2] - 2 && A[2] - 2 > B[0] + 2 && A[1] + 2 < B[3] - 2 && A[3] - 2 > B[1] + 2) nn++; }
    var b0 = 0; pnL.forEach(function (L) { if (any(M, at(L, 0, 0, -1))) b0++; }); pnI = { n: pnL.length, home: b0, moved: mv, top: tp, left: lf, pair: nn, ms: +(performance.now() - t0).toFixed(1) };
  }
  function cap(gc) {
    if (gc._pack) return; gc._pack = 1; var P = CanvasRenderingContext2D.prototype;
    gc.arc = function (x, y, r) { if (place && capOn) { var q = gc.getTransform(), d = gc.canvas.width / W; pnA = [(q.a * x + q.e) / d, (q.d * y + q.f) / d, r + 1.5]; } return P.arc.apply(gc, arguments); };   // 地名に付く町の点
    gc.strokeText = function (t, x, y) {
      if (!capOn) return P.strokeText.apply(gc, arguments);
      if (place) { var s = pnAdd(gc, String(t), x, y), ox = s ? s.ox : 0, oy = s ? s.oy : 0; ps = { t: String(t), x: x, y: y, s: s, lw: gc.lineWidth, ss: gc.strokeStyle }; if (!(s && s.top) && !cov(gc, String(t), x + ox, y + oy)) P.strokeText.call(gc, t, x + ox, y + oy); return; }
      ps = { t: String(t), x: x, y: y };
    };
    gc.fillText = function (t, x, y) {
      if (!capOn) return P.fillText.apply(gc, arguments);
      t = String(t); var tr = gc.getTransform(), k = tr.a || 1, dpr = gc.canvas.width / W, plain = Math.abs(tr.b) < 1e-6 && Math.abs(tr.c) < 1e-6 && tr.a > 0 && Math.abs(tr.a - dpr) < 0.01, f = gc.font, st0 = ps && ps.t === t && ps.x === x && ps.y === y, sN = st0 && place && plain ? ps : null; ps = null; if (sN && sN.s) { x += sN.s.ox; y += sN.s.oy; }
      if (!plain) return P.fillText.apply(gc, arguments);
      var fs = +(/([\d.]+)px/.exec(f) || [0, 12])[1], w = tw(gc, t, f), al = gc.textAlign, bl = gc.textBaseline, X = tr.e / dpr + x, Y = tr.f / dpr + y;
      var x0 = al === "center" ? X - w / 2 : al === "right" || al === "end" ? X - w : X, cy = bl === "middle" ? Y : bl === "top" ? Y + fs * 0.55 : bl === "bottom" ? Y - fs * 0.55 : Y - fs * 0.35, c = opaque(gc.fillStyle);
      if (!st0 && !place) { P.fillText.apply(gc, arguments); if (t) ink.b.push([x0 - 5, cy - fs * 0.5 - 4, x0 + w + 5, cy + fs * 0.5 + 4]); if (t) boxF.push([x0 - 5, cy - fs * 0.5 - 4, x0 + w + 5, cy + fs * 0.5 + 4]); return; }
      if (place && sN && sN.s && sN.s.top) { tops.push([t, f, x0, cy, w, c, sN.lw, sN.ss]); var bT = [x0 - 2, cy - fs * 0.6, x0 + w + 2, cy + fs * 0.6]; bT.n = 1; boxF.push(bT); return; }
      if (place) { for (var v = 0; v < prevL.length; v++) if (x0 < prevL[v][2] && x0 + w > prevL[v][0] && cy - fs * 0.6 < prevL[v][3] && cy + fs * 0.6 > prevL[v][1]) return; var c0 = gc.fillStyle, a0 = gc.globalAlpha; gc.fillStyle = c; gc.globalAlpha = 1; P.fillText.call(gc, t, x, y); ink.t.push([t, f, x0, cy, w]); gc.fillStyle = c0; gc.globalAlpha = a0; var bN = [x0 - 2, cy - fs * 0.6, x0 + w + 2, cy + fs * 0.6]; bN.n = 1; boxF.push(bN); return; }
      if (!t || X < -300 || X > W + 300 || Y < -40 || Y > H + 40) return;
      var ln = { t: t, f: f, fs: fs, c: c, w: w }, q = lastX;
      if (q && q.al === al && q.p === pri && Math.abs(q.ax - X) < 1 && cy - q.cy > 8 && cy - q.cy <= 19) { q.l.push(ln); q.cy = cy; q.h = cy + fs * 0.6 - q.y0; q.w = Math.max(q.w, w); q.x0 = Math.min(q.x0, x0); return; }
      texts.push(lastX = { l: [ln], al: al, ax: X, cy: cy, x0: x0, y0: cy - fs * 0.6, w: w, h: fs * 1.2, p: pri, big: fs >= 15 && /bold|[789]00/.test(f) });
    };
  }
  // 乗り物を1つ置く。ly=層の名前、id、x,y=本当の場所（画面）、len=長さ、wid=幅、hd=向き（北0・時計回り）、ref=層の持ち物、o={keep:選択中, fix:動かさない, kmin:実物の大きさの下限, pts:折れ線の形, grp:まとめる組}
  function put(ly, id, x, y, len, wid, hd, ref, o) {
    o = o || {}; var key = ly + ":" + id, s = st[key], grp = o.grp || (L[ly] && L[ly].grp) || ly;
    if (ids[key]) return s && s.res || { x: x, y: y, k: 1, hide: false };
    var r = Math.max(1.5, wid / 2), hl = Math.max(0, len / 2 - r), pts = o.pts;
    if (!pts) { if (hl < 0.5 || hd == null || !isFinite(hd)) pts = [0, 0]; else { var a = hd * Math.PI / 180, sx = Math.sin(a) * hl, sy = -Math.cos(a) * hl; pts = [sx, sy, -sx, -sy]; } }
    var it = { key: key, ly: ly, id: id, grp: grp, more: o.more || null, x: x, y: y, p: pts, r: r, len: len, R: len / 2 + 2, ref: ref, keep: !!o.keep, fix: !!o.fix, kmin: Math.min(1, Math.max(o.kmin || 0, KMIN[grp] || 0.7)) };
    if (pts.length > 4) { var q = 0; for (var i = 0; i < pts.length; i += 2) q = Math.max(q, Math.hypot(pts[i], pts[i + 1])); it.R = q + r + 1; }
    ids[key] = it; cur.push(it);
    if (it.fix) return { x: x, y: y, k: 1, hide: false };
    if (!s) { unk++; s = st[key] = { ox: 0, oy: 0, k: it.kmin, v: 0, tx: 0, ty: 0, tk: 1, tv: 0, rep: null, seq: ++seq, neu: true }; }
    s.t = now;
    if (it.keep) { s.ox = s.oy = s.tx = s.ty = 0; s.k = s.v = s.tk = s.tv = 1; s.rep = null; return s.res = { x: x, y: y, k: 1, hide: false }; }
    if (s.f !== frame) {
      s.f = frame; var e = 1 - Math.exp(-dt / 0.16), d;
      d = s.tx - s.ox; if (Math.abs(d) > 0.15) { s.ox += d * e; need = true; } else s.ox = s.tx;
      d = s.ty - s.oy; if (Math.abs(d) > 0.15) { s.oy += d * e; need = true; } else s.oy = s.ty;
      d = s.tk - s.k; if (Math.abs(d) > 0.006) { s.k += d * e; need = true; } else s.k = s.tk;
      d = s.tv - s.v; if (Math.abs(d) > 0.03) { s.v += d * (1 - Math.exp(-dt / 0.09)); need = true; } else s.v = s.tv;
    }
    it.s = s;
    return s.res = { x: x + s.ox, y: y + s.oy, k: s.k * (0.35 + 0.65 * s.v), hide: s.v < 0.12 };
  }
  // ---- 形の重なり（折れ線＋太さ） ----
  function pd(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; u = u < 0 ? 0 : u > 1 ? 1 : u; dx = ax + dx * u - px; dy = ay + dy * u - py; return dx * dx + dy * dy; }
  function cr(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }
  function over(a, ax, ay, ak, b, bx, by, bk, gap) {
    var R = a.R * ak + b.R * bk + gap, dx = ax - bx, dy = ay - by; if (dx * dx + dy * dy > R * R) return false;
    var t = a.r * ak + b.r * bk + gap, t2 = t * t, P = a.p, Q = b.p, na = Math.max(1, P.length / 2 - 1), nb = Math.max(1, Q.length / 2 - 1), i, j;
    for (i = 0; i < na; i++) {
      var x0 = ax + P[i * 2] * ak, y0 = ay + P[i * 2 + 1] * ak, x1 = P.length > 2 ? ax + P[i * 2 + 2] * ak : x0, y1 = P.length > 2 ? ay + P[i * 2 + 3] * ak : y0;
      for (j = 0; j < nb; j++) {
        var x2 = bx + Q[j * 2] * bk, y2 = by + Q[j * 2 + 1] * bk, x3 = Q.length > 2 ? bx + Q[j * 2 + 2] * bk : x2, y3 = Q.length > 2 ? by + Q[j * 2 + 3] * bk : y2;
        if (pd(x0, y0, x2, y2, x3, y3) < t2 || pd(x1, y1, x2, y2, x3, y3) < t2 || pd(x2, y2, x0, y0, x1, y1) < t2 || pd(x3, y3, x0, y0, x1, y1) < t2) return true;
        if (P.length > 2 && Q.length > 2 && cr(x0, y0, x1, y1, x2, y2) * cr(x0, y0, x1, y1, x3, y3) < 0 && cr(x2, y2, x3, y3, x0, y0) * cr(x2, y2, x3, y3, x1, y1) < 0) return true;
      }
    }
    return false;
  }
  function fit(a, ax, ay, b, bx, by, gap, lo) {   // 2つを同じ割合で小さくして、重ならない最大の割合
    if (!over(a, ax, ay, 1, b, bx, by, 1, gap)) return 1; if (over(a, ax, ay, lo, b, bx, by, lo, gap)) return lo;
    var hi = 1; for (var i = 0; i < 5; i++) { var m = (lo + hi) / 2; if (over(a, ax, ay, m, b, bx, by, m, gap)) hi = m; else lo = m; } return lo;
  }
  var G = 72;
  function gAdd(g, it, x, y) { var a = Math.floor((x - it.R) / G), b = Math.floor((x + it.R) / G), c = Math.floor((y - it.R) / G), d = Math.floor((y + it.R) / G); for (var i = a; i <= b; i++) for (var j = c; j <= d; j++) { var k = i * 4096 + j; (g[k] || (g[k] = [])).push(it); } }
  var mark = 0;
  function near(g, x, y, R, fn) {   // 近くの物を1回ずつ
    mark++; var a = Math.floor((x - R) / G), b = Math.floor((x + R) / G), c = Math.floor((y - R) / G), d = Math.floor((y + R) / G);
    for (var i = a; i <= b; i++) for (var j = c; j <= d; j++) { var l = g[i * 4096 + j]; if (l) for (var k = 0; k < l.length; k++) { var e = l[k]; if (e.m !== mark) { e.m = mark; if (fn(e) === false) return; } } }
  }
  function solve(snap) {
    var t0 = performance.now(), g = {}, act = [], i, it, s, zz = z();
    cur.forEach(function (e) { e.s = e.fix ? null : st[e.key]; e.kk = 1; e.mem = null; e.gone = false; e.X = null; if (!e.fix && !e.keep) act.push(e); });
    // 1. 大きさ：いま見せている物どうし（初めての物も入れる）を、本当の場所で重ならない大きさに
    var vis = cur.filter(function (e) { return e.fix || e.keep || e.s.neu || e.s.tv > 0; });
    vis.forEach(function (e) { gAdd(g, e, e.x, e.y); });
    vis.forEach(function (e) {
      if (e.fix || e.keep) return; var k = 1;
      near(g, e.x, e.y, e.R, function (f) { if (f === e) return; var q = fit(e, e.x, e.y, f, f.x, f.y, 2, e.kmin); if (q < k) k = q; if (k <= e.kmin) return false; });
      e.kk = Math.max(e.kmin, k);
    });
    // 2. 置く順：動かさない物 → 選んだ物 → いま見せている物（先に出ていた順）→ まとめてある物・初めての物
    act.forEach(function (e) { e.old = !e.s.neu && e.s.tv > 0; });
    act.sort(function (a, b) { return (b.old ? 1 : 0) - (a.old ? 1 : 0) || (PRI[b.grp] || 0) - (PRI[a.grp] || 0) || a.s.seq - b.s.seq; });
    var pg = {}, all = {}, placed = [], hid = 0, shift = 0, forced = 0;
    cur.forEach(function (e) { if (e.fix || e.keep) { e.X = e.x; e.Y = e.y; e.kk = 1; gAdd(pg, e, e.x, e.y); placed.push(e); } gAdd(all, e, e.x, e.y); });
    function clash(e, x, y, k, gap) { var h = null; near(pg, x, y, e.R * k + gap, function (f) { if (over(e, x, y, k, f, f.X, f.Y, f.kk, gap)) { h = f; return false; } }); return h; }
    var where = {}; cur.forEach(function (e) { where[e.key] = e; });
    act.forEach(function (e) {
      var s = e.s;
      if (!e.old && s.rep && s.stick) {   // まとまりが近くどうしの時に1つにした物は、離れるまでそのまま（出たり入ったりしない）
        var rp = where[s.rep]; if (rp && !rp.gone && rp.X != null && Math.hypot(rp.X - e.x, rp.Y - e.y) < NEARG + 6) { (rp.mem || (rp.mem = [])).push(e); hid++; e.gone = true; s.tv = 0; if (snap) s.v = 0; return; }
        s.stick = false;
      }
      var k = e.old || s.neu ? e.kk : e.kmin, gap = e.old ? 1.5 : s.neu ? 2.5 : 5, x = e.x, y = e.y, ok = false, far = false;
      if (!clash(e, x, y, k, e.old && (s.tx || s.ty) ? 4 : gap)) ok = true;
      else if (e.old && (s.tx || s.ty) && !clash(e, x + s.tx, y + s.ty, k, gap)) { x += s.tx; y += s.ty; ok = true; }
      else {
        k = e.kmin; if (!clash(e, x, y, k, gap)) ok = true;
        else {
          var n = 0; near(all, x, y, e.len * 0.6, function (f) { if (f.grp === e.grp && Math.abs(f.x - x) < e.len * 1.1 && Math.abs(f.y - y) < e.len * 1.1) n++; });
          var lim = n > 5 || zz < 6.5 ? 0 : Math.max(8, e.len * (DMAX[e.grp] || 0.8)); if (lim) ok = seek(lim);
          if (!ok) {   // 3. まとめる：重なっている同じ仲間へ。いなければ近くの仲間へ
            var bd = 1e9, rep = null; near(pg, x, y, Math.max(70, e.len * 2.2), function (f) { if (f.grp !== e.grp || f.fix) return; var d = Math.hypot(f.X - e.x, f.Y - e.y) - f.R * 0.5; if (d < bd) { bd = d; rep = f; } });
            if (rep && bd < Math.max(60, e.len * 1.8)) { s.rep = rep.key; (rep.mem || (rep.mem = [])).push(e); hid++; e.gone = true; s.tv = 0; if (s.neu || snap) { s.v = 0; } s.neu = false; return; }
            ok = seek(Math.max(60, e.len * 3)); if (!ok) { forced++; k = e.kmin; x = e.x; y = e.y; }
          }
        }
      }
      function seek(lim) {
        var step = Math.max(4, e.r * k * 0.8), a0 = e.p.length > 2 ? Math.atan2(e.p[1] - e.p[e.p.length - 1], e.p[0] - e.p[e.p.length - 2]) + Math.PI / 2 : 0;
        for (var d = step; d <= lim + 0.01; d += step) for (var q = 0; q < 8; q++) { var a = a0 + [0, 4, 1, 7, 3, 5, 2, 6][q] * Math.PI / 4, X = e.x + Math.cos(a) * d, Y = e.y + Math.sin(a) * d; if (!clash(e, X, Y, k, gap)) { x = X; y = Y; return true; } }
        return false;
      }
      e.X = x; e.Y = y; e.kk = k; gAdd(pg, e, x, y); placed.push(e); if (x !== e.x || y !== e.y) shift++;
    });
    // まとまりどうしが近すぎる時（空港・都心など）は、大きい方へ1つにまとめる
    var gs = placed.filter(function (e) { return e.mem && !e.fix; }).sort(function (a, b) { return b.mem.length - a.mem.length || a.s.seq - b.s.seq; });
    for (i = 0; i < gs.length; i++) for (var j = gs.length - 1; j > i; j--) {
      var a = gs[i], b = gs[j]; if (a.gone || b.gone || b.keep || a.grp !== b.grp || a.mem.length + b.mem.length < 3 || Math.hypot(a.X - b.X, a.Y - b.Y) > NEARG) continue;
      b.gone = true; b.s.tv = 0; b.s.rep = a.key; b.s.stick = true; b.s.neu = false; if (snap) b.s.v = 0; hid += 1; a.mem = a.mem.concat([b], b.mem); b.mem.forEach(function (m) { m.s.rep = a.key; m.s.stick = true; }); b.mem = null;
    }
    placed = placed.filter(function (e) { return !e.gone; }); pg = {}; placed.forEach(function (e) { gAdd(pg, e, e.X, e.Y); });
    // 4. 置いた後に空いていれば大きさを戻す
    placed.forEach(function (e) {
      if (e.fix || e.keep) return; var k = 1; near(pg, e.X, e.Y, e.R, function (f) { if (f === e) return; var q = fit(e, e.X, e.Y, f, f.X, f.Y, 1.5, Math.min(e.kk, f.kk)); if (q < Math.max(e.kk, f.kk)) q = 0; if (q < k) k = q; }); e.k2 = Math.max(e.kk, k);
    });
    placed.forEach(function (e) {
      if (e.fix) return; s = e.s; if (e.keep) { s.neu = false; return; }
      s.tx = e.X - e.x; s.ty = e.Y - e.y; s.tk = e.k2; s.rep = null;
      if (snap || s.neu) { s.ox = s.tx; s.oy = s.ty; s.k = s.tk; if (snap) s.v = 1; }
      s.tv = 1; if (s.neu) s.neu = false;
    });
    zS = zz; solT = performance.now(); cost = cost ? cost * 0.7 + (solT - t0) * 0.3 : solT - t0;
    info = { n: cur.length, shown: placed.length, hid: hid, shift: shift, forced: forced, ms: Math.round(cost * 10) / 10 };
    need = true;
  }
  // 1コマの終わり。true を返したら、もう1度描き直してもらう（初めて見る場所や、拡大した直後に、重なった絵を1コマも見せないため）
  function finish(last) {
    capOn = false; if (!on) return false;
    var big = zS == null || Math.abs(z() - zS) > 0.12 || unk > Math.max(6, cur.length * 0.25), due = unk > 0 || now - solT > Math.max(70, cost * 14);
    if (!last && big && cur.length) { solve(true); solve(true); members(); names(true); return true; }
    if (!last && due) solve(false);
    members(); names(false); drawTop();
    if (need) { if (window.SkyReal && SkyReal.want) SkyReal.want(45); else if (window.SkyCore) SkyCore.redraw(); }
    return false;
  }
  function members() {
    var by = {}, i, e; out = []; outG = {};
    for (i = 0; i < cur.length; i++) { e = cur[i]; e.mem = null; e.s = e.fix ? null : st[e.key]; if (!e.fix && e.s.rep && !e.keep) (by[e.s.rep] || (by[e.s.rep] = [])).push(e); }
    for (i = 0; i < cur.length; i++) {
      e = cur[i]; var s = e.s; if (e.fix || e.keep) { e.X = e.x; e.Y = e.y; e.kk = 1; } else { if (s.v < 0.12) continue; e.X = e.x + s.ox; e.Y = e.y + s.oy; e.kk = s.k * (0.35 + 0.65 * s.v); }
      if (by[e.key]) e.mem = by[e.key]; out.push(e); gAdd(outG, e, e.X, e.Y);
    }
  }
  // ---- 絵の上に描く物：本当の場所の点と線・数の札・名前の札 ----
  var WC = {}, wn = 0;
  function tw(g, t, f) { var k = f + t, w = WC[k]; if (w == null) { if (++wn > 3000) { WC = {}; wn = 0; } g.font = f; w = WC[k] = g.measureText(t).width; } return w; }
  var dbg = /[?&]packdbg=1/.test(location.search), dbgB = [];
  // 乗り物の名前。lines=[{t:字, fs:大きさ, c:色, wt:太さ}]、o={big:選択中, p:大事さ}
  function tag(ly, id, lines, o) { o = o || {}; tags.push({ key: ly + ":" + id, l: lines, big: !!o.big, p: o.p == null ? 2 : o.p }); }
  function hitRect(e, a) {   // 絵（折れ線＋太さ）と四角
    var n = Math.max(1, e.p.length / 2 - 1), r = e.r * e.kk;
    if (e.X + e.R < a[0] || e.X - e.R > a[2] || e.Y + e.R < a[1] || e.Y - e.R > a[3]) return false;
    for (var i = 0; i < n; i++) for (var u = 0; u <= 4; u++) {
      var j = i * 2, x1 = e.p.length > 2 ? e.p[j + 2] : e.p[j], y1 = e.p.length > 2 ? e.p[j + 3] : e.p[j + 1], x = e.X + (e.p[j] + (x1 - e.p[j]) * u / 4) * e.kk, y = e.Y + (e.p[j + 1] + (y1 - e.p[j + 1]) * u / 4) * e.kk;
      var dx = Math.max(a[0] - x, 0, x - a[2]), dy = Math.max(a[1] - y, 0, y - a[3]); if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
  }
  var boxes = [];
  function block(x, y, r) { if (!capOn) return; var b = [x - r, y - r, x + r, y + r]; b.m = 1; boxF.push(b); }   // 印（灯台・無線の局）の上に、ほかの字を置かない
  var lates = [], lateB = [], prevL = [], smF = {}, smN = {};
  function late(x, y, w, h, fn) { if (!capOn) return fn(); var b = [x - 1, y - 1, x + w + 1, y + h + 1]; boxF.push(b); lateB.push(b); lates.push(fn); }   // 名所の名前の札：乗り物の絵より上に描く
  // 動かない無線の局の絵：ほかの局の絵や乗り物にかかる時は true（小さな印にする）
  function small(id, x, y, r) {
    if (!on) return false; var c = false, m = smF[id] ? 2 : 0, cx = Math.floor(x / 40), cy = Math.floor(y / 40);
    for (var i = -1; i < 2 && !c; i++) for (var j = -1; j < 2 && !c; j++) { var l = smN[(cx + i) * 4096 + cy + j]; if (l) for (var k = 0; k < l.length; k++) if (Math.abs(l[k][0] - x) < l[k][2] + r && Math.abs(l[k][1] - y) < l[k][2] + r) { c = true; break; } }
    if (!c) near(outG, x, y, r + m, function (e) { if (hitRect(e, [x - r - m, y - r - m, x + r + m, y + r + m])) { c = true; return false; } });
    if (c) smF[id] = 1; else { delete smF[id]; var q = cx * 4096 + cy; (smN[q] || (smN[q] = [])).push([x, y, r]); } return c;
  }
  function boxed(a) { for (var i = 0; i < boxF.length; i++) { var b = boxF[i]; if (a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]) return true; } return false; }
  var loose = false;   // 札がどうしても置けない時：動かない局の印と絵にはかかってよい（字どうしは重ねない）
  function free(a, own) {
    for (var i = 0; i < boxes.length; i++) { var b = boxes[i]; if (a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1] && !(loose && b.m)) return false; } if (loose) return true;
    var ok = true, cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2; near(outG, cx, cy, Math.max(a[2] - a[0], a[3] - a[1]) / 2, function (e) { if (e !== own && hitRect(e, a)) { ok = false; return false; } }); return ok;
  }
  function cnt(e) { var n = 1 + (e.more ? e.more.length : 0); if (e.mem) for (var i = 0; i < e.mem.length; i++) n += 1 + (e.mem[i].more ? e.mem[i].more.length : 0); return n; }
  function half(e) { var x = 0, y = 0; for (var i = 0; i < e.p.length; i += 2) { x = Math.max(x, Math.abs(e.p[i])); y = Math.max(y, Math.abs(e.p[i + 1])); } return [(x + e.r) * e.kk, (y + e.r) * e.kk]; }
  function drawTop() {
    var g = SkyCore.g(), i, e, k, a0 = g.globalAlpha; badges = []; boxes = []; g.save(); g.setLineDash([]); g.lineCap = "round"; g.textAlign = "left"; g.textBaseline = "middle";
    boxes = boxF.slice(); [window.SkyEki].forEach(/* YOKE-20270102 雪だるま・傘・波の札は、あちらが名前をよける */function (o) { if (o && o.boxes) boxes = boxes.concat(o.boxes()); });
    g.globalAlpha = 1;
    for (i = 0; i < out.length; i++) {   // ずらした絵：本当の場所の点と細い線
      e = out[i]; if (e.fix || e.keep) continue; var dx = e.X - e.x, dy = e.Y - e.y, d = Math.sqrt(dx * dx + dy * dy); if (d < 3 || inside(e, e.x, e.y, 0)) continue;
      g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.X - dx / d * e.r * e.kk * 0.6, e.Y - dy / d * e.r * e.kk * 0.6); g.lineWidth = 2.6; g.strokeStyle = "rgba(8,14,24,.75)"; g.stroke(); g.lineWidth = 1.1; g.strokeStyle = "#ffe27a"; g.stroke(); ink.l.push([e.x, e.y, e.X, e.Y]);
      g.beginPath(); g.arc(e.x, e.y, 2.4, 0, 6.2832); g.fillStyle = "#ffe27a"; g.fill(); g.lineWidth = 1; g.strokeStyle = "rgba(8,14,24,.9)"; g.stroke();
    }
    lates.forEach(function (f) { try { f(); } catch (er) { } }); ink.b = ink.b.concat(lateB); g.textAlign = "left"; g.textBaseline = "middle";
    tops.forEach(function (T) { g.font = T[1]; g.lineJoin = "round"; g.lineWidth = T[6]; g.strokeStyle = T[7]; g.strokeText(T[0], T[2], T[3]); g.fillStyle = T[5]; g.fillText(T[0], T[2], T[3]); ink.t.push([T[0], T[1], T[2], T[3], T[4]]); });   // 空いた所がない地名は、印の上に書く
    var zz = z(), bf = "700 " + (zz < 7 ? 10 : 11) + "px " + FONT, hh = zz < 7 ? 13 : 15;
    var by = {}, all = [], seen = {}; for (i = 0; i < out.length; i++) by[out[i].key] = out[i];
    tags.forEach(function (T) { e = by[T.key]; if (!e) return; var wd = 0, th = 0; T.l.forEach(function (n) { n.f = (n.wt || "600") + " " + n.fs + "px " + FONT; n.w = tw(g, n.t, n.f); wd = Math.max(wd, n.w); th += n.fs + 3; }); all.push({ k: "t" + T.key, l: T.l, w: wd, h: th, big: T.big, p: T.p, e: e }); });
    texts.forEach(function (T) { var k0 = "x" + T.l[0].t, n = seen[k0] = (seen[k0] || 0) + 1; T.k = k0 + "#" + n; all.push(T); });
    all.forEach(function (T) { if (!T.big) return; var x = T.x0, y = T.y0; if (T.e) { var h = half(T.e); x = T.e.X + Math.min(h[0], 40) + 4; y = T.e.Y - T.h / 2; } T.pre = [x - 1, y, x + T.w + 1, y + T.h]; boxes.push(T.pre); });   // 選んだ物の名前の場所を先に取る
    var grp = out.filter(function (e) { return e.mem || e.more; }); grp.forEach(function (e) { e.n = cnt(e); }); grp.sort(function (a, b) { return b.n - a.n || (a.key < b.key ? -1 : 1); });
    for (i = 0; i < grp.length; i++) {
      e = grp[i]; var n = e.n, t = EN ? "\u00d7" + n : n + (zz < 7 ? "" : UNIT[e.grp] || ""), w = tw(g, t, bf) + 8, h = half(e), pos = null, sl = slot["b" + e.key];
      var BP = function (j) { var c = j % 6, d = 13 * Math.floor(j / 6), X = c < 2 ? e.X + h[0] - 3 + d : c < 4 ? e.X - h[0] - w + 3 - d : e.X - w / 2; return [X, c === 4 || c === 1 || c === 3 ? e.Y + h[1] - 4 + (c === 4 ? d : d / 2) : e.Y - h[1] - hh + 4 - (c === 5 ? d : d / 2)]; };
      for (var q = -1; q < 60 && !pos; q++) { var j = q < 0 ? sl : q % 30; if (j == null) continue; loose = q >= 30; var p0 = BP(j), b = [p0[0], p0[1], p0[0] + w, p0[1] + hh]; if (free(b, e)) { pos = b; slot["b" + e.key] = j; } }
      loose = false; if (!pos) pos = [e.X - w / 2, e.Y - hh / 2, e.X + w / 2, e.Y + hh / 2];   // どこにも置けない時は、まとめた絵そのものの上に
      boxes.push(pos); badges.push({ b: pos, e: e }); ink.b.push([pos[0] - 1, pos[1] - 1, pos[0] + w + 1, pos[1] + hh + 1]);
      g.beginPath(); if (g.roundRect) g.roundRect(pos[0], pos[1], w, hh, hh / 2); else g.rect(pos[0], pos[1], w, hh); g.fillStyle = e.grp === "ship" ? "#0b4f8a" : e.grp === "train" ? "#1f6b3a" : e.grp === "bus" ? "#8a3b0b" : e.grp === "aprs" ? "#5b3a8a" : "#1b2a4a"; g.fill(); g.lineWidth = 1.2; g.strokeStyle = "#ffffff"; g.stroke();
      g.font = bf; g.fillStyle = "#ffffff"; g.fillText(t, pos[0] + 4, pos[1] + hh / 2 + 0.5);
    }
    // 文字：乗り物の名前（絵のまわり4か所のどこか）と、地図のそのほかの字（元の場所・上下・反対側）を、大事な順に置く
    all.forEach(function (T) { T.s = slot[T.k]; T.o = (T.big ? 100 : 0) + T.p * 2 + (T.s != null ? 3 : 0); });
    all.sort(function (a, b) { return b.o - a.o; });
    var same = {}, nt = 0, nd = 0, q, j, b;
    for (i = 0; i < all.length; i++) {
      var T = all[i], Q, w1 = T.w, h1 = T.h, ps1 = null, cen = false; e = T.e;
      if (e) { h = half(e); var rr = Math.min(h[0], 40) + 4, up = Math.min(h[1], 40); Q = [[e.X + rr, e.Y - h1 / 2], [e.X - rr - w1, e.Y - h1 / 2], [e.X - w1 / 2, e.Y - up - h1 - 2], [e.X - w1 / 2, e.Y + up + 2]]; }
      else { cen = T.al === "center"; var x0 = T.x0, y0 = T.y0; Q = [[x0, y0], [x0, y0 - h1 * 0.75], [x0, y0 + h1 * 0.75], cen ? [x0, y0 - h1 * 1.6] : T.al === "right" ? [x0, y0 + h1 * 1.6] : [x0 - w1 - 22, y0], cen ? [x0, y0 + h1 * 1.6] : [x0 - w1 - 22, y0 - h1 * 0.75]]; }
      var t0 = T.l[0].t, sm = same[t0]; if (sm && !T.big) { var nr = false; for (k = 0; k < sm.length; k++) if (Math.abs(sm[k][0] - Q[0][0]) < 110 && Math.abs(sm[k][1] - Q[0][1]) < 60) { nr = true; break; } if (nr) { delete slot[T.k]; nd++; continue; } }   // 近くに同じ字（近鉄・近鉄…）を並べない
      if (T.pre) ps1 = T.pre; for (q = -1; q < Q.length && !ps1; q++) { j = q < 0 ? T.s : q; if (j == null || !Q[j]) continue; b = [Q[j][0] - 1, Q[j][1], Q[j][0] + w1 + 1, Q[j][1] + h1]; if (free([b[0] - 3, b[1], b[2] + 3, b[3]], e)) { ps1 = b; slot[T.k] = j; } }
      if (!ps1) { delete slot[T.k]; nd++; continue; }
      if (!T.pre) boxes.push(ps1); (same[t0] || (same[t0] = [])).push([ps1[0], ps1[1]]); nt++; var yy = ps1[1], lh = h1 / T.l.length;
      for (k = 0; k < T.l.length; k++) { var ln = T.l[k]; yy += lh / 2; var xx = ps1[0] + 1 + (cen ? (w1 - ln.w) / 2 : T.al === "right" ? w1 - ln.w : 0); g.font = ln.f; g.lineWidth = 3.4; g.lineJoin = "round"; g.strokeStyle = "rgba(0,0,0,.9)"; g.strokeText(ln.t, xx, yy); ink.t.push([ln.t, ln.f, xx, yy, ln.w]); g.fillStyle = ln.c || "#ffffff"; g.fillText(ln.t, xx, yy); yy += lh / 2; }
    }
    info.txt = nt; info.txtHid = nd; if (dbg) dbgB = boxes.map(function (b) { return b.map(Math.round); });
    g.restore(); g.globalAlpha = a0;
  }
  // ---- 押した時 ----
  function dist(e, x, y) { var n = Math.max(1, e.p.length / 2 - 1), d = 1e18; for (var i = 0; i < n; i++) { var j = i * 2, L2 = e.p.length > 2; d = Math.min(d, pd(x, y, e.X + e.p[j] * e.kk, e.Y + e.p[j + 1] * e.kk, e.X + (L2 ? e.p[j + 2] : e.p[j]) * e.kk, e.Y + (L2 ? e.p[j + 3] : e.p[j + 1]) * e.kk)); } return Math.sqrt(d) - e.r * e.kk; }
  function inside(e, x, y, m) { return dist(e, x, y) <= m; }
  function hit(x, y, m) { var b = null, bd = m == null ? 10 : m; for (var i = 0; i < out.length; i++) { var e = out[i]; if (e.fix) continue; var d = dist(e, x, y); if (d <= bd) { bd = d; b = e; } } return b; }
  function badge(x, y) { for (var i = 0; i < badges.length; i++) { var b = badges[i].b; if (x >= b[0] - 3 && x <= b[2] + 3 && y >= b[1] - 3 && y <= b[3] + 3) return badges[i].e; } return null; }
  var pop = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function close() { if (pop) pop.style.display = "none"; }
  function open(x, y, title, sub, rows, zoom) {
    if (!pop) {
      var c = document.createElement("style"); c.textContent = "#packPop{position:fixed;z-index:2147482100;box-sizing:border-box;width:300px;max-width:calc(100vw - 16px);background:rgba(13,20,32,.97);color:#eaf2ff;border:1px solid #6f8fb5;border-radius:12px;padding:10px 12px;font:400 14px/1.45 " + FONT + ";box-shadow:0 4px 18px rgba(0,0,0,.55)}#packPop b.t{display:block;font-size:15px;padding-right:34px}#packPop .s{color:#b8c8dc;font-size:12.5px}#packPop .l{max-height:min(40vh,300px);overflow:auto;margin-top:6px;overscroll-behavior:contain}#packPop button{all:unset;cursor:pointer;box-sizing:border-box}#packPop .l button{display:block;width:100%;padding:8px 6px;border-top:1px solid #2b3a50;overflow-wrap:anywhere}#packPop .l button:hover{background:#1d2c44}#packPop .z{margin-top:8px;padding:9px 14px;border-radius:10px;background:#1f6feb;color:#fff;font-weight:700}#packPop .x{position:absolute;right:4px;top:4px;width:36px;height:36px;line-height:36px;text-align:center;font-size:18px}#packPop button:focus-visible{outline:2px solid #fff}";
      document.head.appendChild(c); pop = document.createElement("div"); pop.id = "packPop"; pop.setAttribute("role", "dialog"); pop.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(pop);
      ["pointerdown", "wheel", "click"].forEach(function (n) { pop.addEventListener(n, function (ev) { ev.stopPropagation(); }); });
    }
    pop.innerHTML = "<b class='t'>" + esc(title) + "</b><div class='s'>" + esc(sub) + "</div>" + (zoom ? "<button type='button' class='z'>ここを拡大して分ける</button>" : "") + (rows.length ? "<div class='l'>" + rows.map(function (r, i) { return "<button type='button' data-i='" + i + "'>" + esc(r.n) + (r.s ? "<br><span class='s'>" + esc(r.s) + "</span>" : "") + "</button>"; }).join("") + "</div>" : "") + "<button type='button' class='x' aria-label='閉じる'>✕</button>";
    pop.style.display = "block"; pop.querySelector(".x").onclick = close; var zb = pop.querySelector(".z"); if (zb) zb.onclick = function () { close(); zoom(); };
    Array.prototype.forEach.call(pop.querySelectorAll("[data-i]"), function (b) { b.onclick = function () { var r = rows[+b.getAttribute("data-i")]; if (r.go) { close(); r.go(); } }; });
    var w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, x + 14)) + "px"; pop.style.top = Math.max(52, Math.min(innerHeight - h - 8, y - 30)) + "px";
  }
  function nm(e) { var d = L[e.ly]; try { return d && d.name ? d.name(e.ref) : [e.id, ""]; } catch (er) { return [e.id, ""]; } }
  function sel(e) { var d = L[e.ly]; if (d && d.select) d.select(e.ref, e.id, e); if (window.SkyCore) SkyCore.redraw(); }
  function openGroup(e, x, y) {
    var A = [], ll = SkyCore.fromScr(e.X, e.Y);
    [e].concat(e.mem || []).forEach(function (q) { A.push(q); (q.more || []).forEach(function (r) { A.push({ ly: q.ly, id: r[0], ref: r[1] }); }); });
    open(x, y, EN ? A.length + " " + (NAME[e.grp] || "") : (NAME[e.grp] || "") + " " + A.length + (UNIT[e.grp] || ""), "重なる所を1つの絵にまとめています。押すと、その乗り物を選びます。", A.slice(0, 80).map(function (q) { var n = nm(q); return { n: n[0], s: n[1], go: function () { sel(q); } }; }), SkyCore.view.z < 17.4 ? function () { SkyCore.flyTo(ll[0], ll[1], Math.min(18, SkyCore.view.z + 2)); } : null);
    if (A.length > 80) pop.querySelector(".l").insertAdjacentHTML("beforeend", "<div class='s' style='padding:8px 6px'>ほか " + (A.length - 80) + "。拡大すると分かれます。</div>");
  }
  // 地図を押した時に最初に呼ばれる。true＝こちらで開いた
  function pick(x, y, m) { close(); if (!on) return false; var b = badge(x, y); if (b) { openGroup(b, x, y); return true; } var e = hit(x, y, m); if (!e) return false; sel(e); return true; }
  // 道路の車（交通量からの再現）が、バスや電車の絵にかからないか
  function blocked(x, y, len, wid, ang) { if (!on || !out.length) return false; var h = Math.max(0, len / 2 - wid / 2), q = { p: [Math.cos(ang) * h, Math.sin(ang) * h, -Math.cos(ang) * h, -Math.sin(ang) * h], r: wid / 2, R: len / 2 + 1 }, b = false; near(outG, x, y, q.R, function (e) { if (over(q, x, y, 1, e, e.X, e.Y, e.kk, 0.5)) { b = true; return false; } }); return b; }
  function textOver() { var n = 0, l = [], mk = 0; for (var i = 0; i < boxes.length; i++) for (var j = i + 1; j < boxes.length; j++) { var a = boxes[i], b = boxes[j]; if (a.m && b.m) continue; if (a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1] && a[2] > 0 && a[0] < W && a[3] > 0 && a[1] < H) { if (a.m || b.m) { mk++; continue; } n++; if (l.length < 6) l.push([a.map(Math.round), b.map(Math.round)]); } } return { boxes: boxes.length, over: n, mark: mk, list: l }; }
  // 確かめ用：いま描いてある絵どうしの重なりを数える
  function check(g) { var n = 0, l = [], i, j; for (i = 0; i < out.length; i++) for (j = i + 1; j < out.length; j++) { var a = out[i], b = out[j]; if (a.X < -10 || a.Y < -10 || a.X > W + 10 || a.Y > H + 10) continue; if (over(a, a.X, a.Y, a.kk, b, b.X, b.Y, b.kk, g || 0)) { n++; if (l.length < 12) l.push([a.key, b.key, Math.round(a.X), Math.round(a.Y)]); } } return { over: n, list: l, info: info, badges: badges.length, all: cur.length, out: out.length, sum: out.reduce(function (s, e) { return s + cnt(e); }, 0), put: cur.reduce(function (s, e) { return s + 1 + (e.more ? e.more.length : 0); }, 0), text: textOver() }; }
  window.SkyPack = { on: function () { return on; }, pin: pin, names: function (l) { return l ? pnL.map(function (L) { return [L.k, Math.round(L.s.tx), Math.round(L.s.ty), L.s.top, Math.round(L.ax), Math.round(L.cy)]; }) : pnI; }, ink: function () { return on ? { t: ink.t, b: window.SkyEki && SkyEki.list().length ? ink.b.concat(SkyEki.boxes()) : ink.b, l: ink.l, m: boxF.filter(function (b) { return b.m; }), v: out } : null; }, set: function (v) { on = !!v; st = {}; zS = null; close(); SkyCore.redraw(); }, layer: layer, begin: begin, put: put, tag: tag, boxed: boxed, block: block, late: late, small: small, pri: function (n) { pri = n; lastX = null; }, place: function (v) { place = !!v; }, finish: finish, pick: pick, hit: hit, badge: badge, open: open, blocked: blocked, check: check, info: function () { return info; }, out: function () { return out; }, badges: function () { return badges; } };
})();
