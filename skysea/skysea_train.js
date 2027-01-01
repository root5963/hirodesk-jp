// ・都営地下鉄（浅草・三田・新宿・大江戸）と都電荒川線：公共交通オープンデータセンター 公開版の在線位置（出た駅・次の駅）を、
//   駅の緯度経度とつなぎ、駅と駅の間を経過時間で進めた位置。30秒ごとに更新し、その間はなめらかに動かす
// ・フィンランドの列車：Fintraffic Digitraffic の GPS 位置
// ・表示の切り替えは「電車」ボタン（線路・遅れの層と共通）。車両の絵が届くまでは、路線の色の仮の絵（真上から見た形）
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C) return;
  var cur = {}, doc = null, sel = null, hits = [];
  function shown() { try { return localStorage.getItem("skyseaRail") !== "0"; } catch (e) { return true; } }
  function key(t) { return t.src + "|" + t.tid; }

  function load() {
    if (!shown()) return;
    fetch("ext/transit/rail_live/latest.json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var t = Date.now(), nx = {};
      (j.trains || []).forEach(function (b) {
        if (!isFinite(parseFloat(b.lat)) || !isFinite(parseFloat(b.lon))) return;
        var id = key(b), o = cur[id];
        if (b.hd == null && o) b.hd = o.b.hd;
        var n1 = { b: b, from: o ? posAt(o, t) : [b.lat, b.lon], t0: t, sn: null, s0: null, dir: o ? o.dir : 0 };
        onRail(n1, o, t);
        nx[id] = n1;
      });
      cur = nx; doc = j; paintNote(); paintNear(); C.redraw();
      if (sel) { sel = cur[key(sel.b)] || null; C.refreshInfo(); }
    }).catch(function () { });
  }
  function posAt(o, t) {
    var k = Math.max(0, Math.min(1, (t - o.t0) / 28000));
    if (o.sn) {   // ONRAIL-20261129 線路の上を進む
      var P = RG && RG[o.sn.i];
      if (P) {
        if (o.sc != null) return ptAt(P, o.sc);   // MOVE-20261129 いま描いている位置
        if (o.s0 != null) return ptAt(P, o.s0 + (o.sn.s - o.s0) * k);
        var e = ptAt(P, o.sn.s);
        return [o.from[0] + (e[0] - o.from[0]) * k, o.from[1] + (e[1] - o.from[1]) * k];
      }
    }
    return [o.from[0] + (o.b.lat - o.from[0]) * k, o.from[1] + (o.b.lon - o.from[1]) * k];
  }
  // 線路の形は「電車」層（国土数値情報の鉄道データ）から借りる。線路のデータが無い地域の電車は、今までどおり直線で動く
  var RG = null, RGRID = null, RGN = -1, CELL = 0.02;
  // TRACKS-20261222 駅で切れていない線路（rail_tracks.json）。電車が駅ごとに縮む・止まる・飛ぶのを直す。無いときは今までの線路
  var TRK = null, TOP = { kintetsu: "近鉄", odpt: "都営", odptk: "横浜市営" };
  function loadTracks() {
    fetch("rail_tracks.json?v=20261222b").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.tracks) return;
      TRK = { lines: j.tracks.map(function (x) { return { op: x.op, line: x.line, paths: [x.p] }; }) }; RG = null; RGN = -1;
      for (var k in cur) { cur[k].sn = null; cur[k].sc = null; cur[k].tried = 0; }
      C.redraw();
    }).catch(function () { });
  }
  function lineKey(b) { var n = b.line || ""; return /荒川線/.test(n) ? "荒川線" : n === "ブルーライン" ? "1号線" : n === "グリーンライン" ? "4号線" : n; }
  function railGeo() {
    var gj = TRK || (window.SkyRail && SkyRail.geo && SkyRail.geo());
    if (!gj || !gj.lines) return null;
    if (RG && RGN === gj.lines.length) return RG;
    RGN = gj.lines.length; RG = []; RGRID = {};
    gj.lines.forEach(function (l) {
      (l.paths || []).forEach(function (p) {
        if (!p || p.length < 2) return;
        var cum = [0], i;
        for (i = 1; i < p.length; i++) cum.push(cum[i - 1] + km([p[i - 1][1], p[i - 1][0]], [p[i][1], p[i][0]]));
        var idx = RG.length; RG.push({ p: p, cum: cum, op: l.op || "", line: l.line || "" });
        for (i = 0; i < p.length - 1; i++) {
          var x0 = Math.floor(Math.min(p[i][0], p[i + 1][0]) / CELL), x1 = Math.floor(Math.max(p[i][0], p[i + 1][0]) / CELL);
          var y0 = Math.floor(Math.min(p[i][1], p[i + 1][1]) / CELL), y1 = Math.floor(Math.max(p[i][1], p[i + 1][1]) / CELL);
          if (x1 - x0 > 6 || y1 - y0 > 6) continue;
          for (var cx = x0; cx <= x1; cx++) for (var cy = y0; cy <= y1; cy++) { var kk = cx + "_" + cy; (RGRID[kk] || (RGRID[kk] = [])).push(idx, i); }
        }
      });
    });
    return RG;
  }
  function snap(lat, lon, op, prefer, line) {   // いちばん近い線路の上の点（450m以内）。同じ線路を続けて使う
    if (!railGeo()) return null;
    var cx0 = Math.floor(lon / CELL), cy0 = Math.floor(lat / CELL), co = Math.cos(lat * Math.PI / 180), best = null, bp = null, bl = null;
    for (var cx = cx0 - 1; cx <= cx0 + 1; cx++) for (var cy = cy0 - 1; cy <= cy0 + 1; cy++) {
      var a = RGRID[cx + "_" + cy]; if (!a) continue;
      for (var n = 0; n < a.length; n += 2) {
        var P = RG[a[n]], i = a[n + 1];
        if (op && P.op && P.op.indexOf(op) < 0) continue;
        var ax = (P.p[i][0] - lon) * co * 111.32, ay = (P.p[i][1] - lat) * 111.32, bx = (P.p[i + 1][0] - lon) * co * 111.32, by = (P.p[i + 1][1] - lat) * 111.32;
        var dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, u = L2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
        var px = ax + dx * u, py = ay + dy * u, d = Math.sqrt(px * px + py * py);
        if (d > 0.45) continue;
        var r = { i: a[n], s: P.cum[i] + (P.cum[i + 1] - P.cum[i]) * u, d: d };
        if (!best || d < best.d) best = r;
        if (prefer === a[n] && (!bp || d < bp.d)) bp = r;
        if (line && P.line && P.line.indexOf(line) >= 0 && (!bl || d < bl.d)) bl = r;   // 同じ路線名の線路を先に選ぶ（となりの線路に乗らない）
      }
    }
    if (bl) return (bp && RG[bp.i].line.indexOf(line) >= 0 && bp.d <= bl.d + 0.08) ? bp : bl;
    return (bp && best && bp.d <= best.d + 0.08) ? bp : best;
  }
  function ptAt(P, s) {   // 線路のはじめから s km の点 [緯度, 経度]
    var c = P.cum, n = c.length - 1;
    if (s <= 0) return [P.p[0][1], P.p[0][0]];
    if (s >= c[n]) return [P.p[n][1], P.p[n][0]];
    var lo = 0, hi = n;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
    var u = (s - c[lo]) / ((c[hi] - c[lo]) || 1);
    return [P.p[lo][1] + (P.p[hi][1] - P.p[lo][1]) * u, P.p[lo][0] + (P.p[hi][0] - P.p[lo][0]) * u];
  }
  function ptAtX(P, s) {   // 線路の端より先は、まっすぐ延ばした所（列車が線路の端で縮まないように）
    var L = P.cum[P.cum.length - 1], n = P.p.length - 1;
    if (s >= 0 && s <= L) return ptAt(P, s);
    var a = s < 0 ? P.p[1] : P.p[n - 1], b = s < 0 ? P.p[0] : P.p[n], d = s < 0 ? P.cum[1] : L - P.cum[n - 1], k = 1 + (s < 0 ? -s : s - L) / (d || 1);
    return [a[1] + (b[1] - a[1]) * k, a[0] + (b[0] - a[0]) * k];
  }
  function sNow(o, t) { return step(o, t); }
  // MOVE-20261129 少しずつ進める。走行中＝届いた位置の 600m 先まで、線路に沿って走る（近づくほどゆっくり）。駅にいる＝その位置へ寄せて止まる
  function step(o, t) {
    if (!o.sn) return null;
    if (o.sc == null) { o.sc = o.sn.s; o.tl = t; }
    var dt = Math.max(0, Math.min(2, (t - (o.tl || t)) / 1000)); o.tl = t;
    var dir = o.dir || 1, v = o.v || 55 / 3600;
    if (o.run) {
      var ahead = (o.sn.s + dir * 0.6 - o.sc) * dir;
      if (ahead > 0) o.sc += dir * Math.min(ahead, v * Math.min(ahead > 2 ? Math.min(7, ahead * 1.25) : 2.5, ahead / 0.35 + 0.12) * dt);
    } else {
      var df = o.sn.s - o.sc, ad = Math.abs(df);
      if (ad > 0.0005) o.sc += (df > 0 ? 1 : -1) * Math.min(ad, Math.max(v * 0.5, ad * 0.6) * dt);
    }
    return o.sc;
  }
  function onRail(n1, o, t) {
    if ((n1.b.src === "world" || n1.b.src === "fin") && TRK) return;
    var b = n1.b, op = TRK ? (TOP[b.src] || "") : b.src === "kintetsu" ? "近鉄" : "";
    var sn = snap(+b.lat, +b.lon, op, o && o.sn ? o.sn.i : -1, TRK ? lineKey(b) : "");
    if (!sn) return;
    n1.sn = sn; n1.s0 = sn.s;   // ONRAIL2-20261129 最初から線路の上に置く（届いた位置から斜めに寄せない）
    if (o && o.sn && o.sn.i === sn.i) {
      var s0 = sNow(o, t); if (s0 == null) s0 = o.sn.s;
      if (Math.abs(sn.s - s0) <= 8) n1.s0 = s0;   // 大きく飛んだ時は線路をなぞらず、次の位置へ置き直す
      if (n1.s0 != null && Math.abs(sn.s - s0) > 0.03) n1.dir = sn.s > s0 ? 1 : -1;
    }
    if (!n1.dir) {   // 向きがまだ分からない：届いた向き（hd）と線路の向きを比べる
      var P = RG[sn.i], a = ptAt(P, sn.s - 0.05), c = ptAt(P, sn.s + 0.05), tb = brg(a, c);
      if (b.hd != null && isFinite(b.hd)) { var df = Math.abs(((b.hd - tb) % 360 + 540) % 360 - 180); n1.dir = df <= 90 ? 1 : -1; }
    }
    // MOVE-20261129 向きは届いた向き（hd）を優先。いまの位置は前の続きから（大きく飛んだ時だけ置き直す）
    var P2 = RG[sn.i];
    if (b.hd != null && isFinite(b.hd)) { var a2 = ptAt(P2, sn.s - 0.05), c2 = ptAt(P2, sn.s + 0.05), d2 = Math.abs(((b.hd - brg(a2, c2)) % 360 + 540) % 360 - 180); n1.dir = d2 <= 90 ? 1 : -1; }
    if (o && o !== n1 && o.sn && o.sn.i === sn.i && Math.abs(sn.s - o.sn.s) > 0.3 && Math.abs(sn.s - o.sn.s) < 8) n1.dir = sn.s > o.sn.s ? 1 : -1;   // 実際に進んだ向きを優先
    n1.sc = (o && o !== n1 && o.sn && o.sn.i === sn.i && o.sc != null && Math.abs(sn.s - o.sc) <= (TRK ? 8 : 3)) ? o.sc : sn.s;
    n1.tl = t;
    n1.run = /走行/.test(b.state || "") || (!!b.to && !/駅に|停車/.test(b.state || ""));
    n1.v = (/特急|新幹線/.test(b.type || "") ? 85 : /急行|快速/.test(b.type || "") ? 70 : 55) / 3600;
    n1.s0 = n1.sc;
  }
  // 大きさの決まり：飛行機の絵と同じ倍率で大きくする。電車の長さは飛行機の絵の約1.5倍（実物は6両で旅客機の約2倍）
  function planePx(z) { return 0.8 * Math.max(28, Math.min(150, Math.max(8, Math.min(27, 9 + (z - 5.6) * 3.3)) * 2.4)); }
  function col(b) { return b.color || (b.src === "fin" ? "#7cc4ff" : b.src === "world" ? "#c9a0ff" : "#9aa5af"); }

  var ART = {}, ARTIMG = {}, SIDE = {};
  // SIDECARD-20261214 横から見た絵（横顔カード。index.json の side）。札の中で幅いっぱい・縦は絵の比のまま
  function sideHtml(id, S, e) {
    var s = id && S && S[id]; if (!s || !s.file) return "";
    var u = "rail_art/" + id + "/", q = "?v=" + e(s.v || 1), a = u + (s.file600 || s.file) + q;
    return "<figure style='margin:8px 0;padding:6px 8px 5px;background:#eef3f6;border-radius:9px;max-width:100%;box-sizing:border-box'>" +
      "<img src='" + a + "' srcset='" + a + " 600w, " + u + s.file + q + " 2400w' sizes='(max-width:640px) 90vw, 600px' alt='" + e(s.name || "") + "' style='display:block;width:100%;height:auto;max-width:100%'>" +
      "<figcaption style='font-size:12px;line-height:1.35;color:#24323a;margin-top:3px'>横から見た絵：" + e(s.name || "") + "</figcaption></figure>";
  }
  function loadArt() {
    fetch("rail_art/index.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return; ART = j.lines || {}; CARS = j.cars || {}; FORM = j.formation || {}; SIDE = j.side || {};   // FORMATION-20261210 編成の全両数の絵
      Object.keys(FORM).forEach(function (k) {
        var f = FORM[k], key = k + "#f" + (f.v || 1); if (!f || !f.file || ARTIMG[key]) return;
        var m = { im: new Image(), ok: false }; ARTIMG[key] = m;
        m.im.onload = function () { m.ok = true; C.redraw(); };
        m.im.src = "rail_art/" + k + "/" + f.file + "?v=" + (f.v || 1);
      });
      function pre(a) {
        if (!a || !a.id || ARTIMG[a.id]) return;
        var m = { im: new Image(), ok: false }; ARTIMG[a.id] = m;
        m.im.onload = function () { m.ok = true; C.redraw(); };
        m.im.src = "rail_art/" + a.id + "/top_256.png?v=" + (a.v || 1);
      }
      Object.keys(ART).forEach(function (k) { pre(ART[k]); });
      Object.keys(CARS).forEach(function (k) { pre(CARS[k]); });
    }).catch(function () { });
  }

  // rail_art/train_side.json と rail_art/<ID>/train_side_L.png（前が左）・_R.png（前が右）。屋根がいつも上に来るように、右へ進む列車は R、左へ進む列車は L を使う
  // ?trainside=1 / 0 で入・切（localStorage skyseaTrainSide にも従う）。図が無い形式は今までの真上の絵
  var SIDE_DEFAULT = true, SDOC = null, SIMG = {};
  function sideOn() {
    try { var m = /[?&]trainside=([01])/.exec(location.search || ""); if (m) return m[1] === "1"; var v = localStorage.getItem("skyseaTrainSide"); if (v === "1" || v === "0") return v === "1"; } catch (e) { }
    return SIDE_DEFAULT;
  }
  function loadSide() {
    fetch("rail_art/train_side.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.items) { SDOC = j.items; C.redraw(); } }).catch(function () { });
  }
  var ONE = { mbta_green_line_type9: { std: 1, w: 460, h: 155, v: 1, name: "" }, mbta_commuter_rail: { std: 1, w: 462, h: 153, v: 1, name: "" } };   // NOROOF-20261228 編成図は無いが、1両の左右の絵（left.png・right.png）がある形式
  function sMeta(id) { return (SDOC && SDOC[id]) || ONE[id] || (String(id).charAt(0) === "~" ? { std: 2, w: 800, h: 78 } : null); }
  function noRoof() { return !!(window.SkyReal && SkyReal.train() && SkyReal.genTrain && sideOn()); }
  function sideOne(id) {
    var m = SIMG[id + "#1"];
    if (!m) { m = SIMG[id + "#1"] = { n: 0 }; [["L", "left"], ["R", "right"]].forEach(function (p) { var im = SkyReal.retry(new Image()); im.onload = function () { try { m[p[0]] = SkyReal.pic(im, 1e9); } catch (e) { m[p[0]] = im; } m.n++; if (m.n >= 2) C.redraw(); }; im.src = "rail_art/" + id + "/" + p[1] + ".png"; }); }
    return m.n >= 2 ? { L: m.L, R: m.R, s: ONE[id] } : null;
  }
  function sideGet(id) {
    if (id && noRoof()) { if (String(id).charAt(0) === "~") return SkyReal.genTrain(id.slice(1)); if (ONE[id] && !(SDOC && SDOC[id])) return sideOne(id); }
    if (!SDOC || !id || !SDOC[id] || !sideOn()) return null;
    var s = SDOC[id], k = id + "#" + s.v, m = SIMG[k];
    if (!m) {
      m = SIMG[k] = { L: new Image(), R: new Image(), n: 0 }; if (window.SkyReal && SkyReal.retry) { SkyReal.retry(m.L); SkyReal.retry(m.R); }
      m.L.onload = m.R.onload = function () { m.n++; if (m.n >= 2) C.redraw(); };
      m.L.src = "rail_art/" + id + "/train_side_L.png?v=" + s.v; m.R.src = "rail_art/" + id + "/train_side_R.png?v=" + s.v;
    }
    return m.n >= 2 ? { L: m.L, R: m.R, s: s } : null;
  }
  function sideThick(si, len) {   // 太さ：本当の高さ（1両の長さの約0.2）。引いた地図では見える太さ（6〜10px）にする
    var n = si.s.std || 1, r = si.s.h / (si.s.w / n);
    if (window.SkyReal && SkyReal.train()) return SkyReal.trainTh(len / n * r, C.view.z);   // REAL-20261228 実物に近い太さ（10pxの下限をやめた）
    var per = len / n, tr = per * r, zz = C.view.z, want = 10 * Math.pow(1.22, Math.max(0, zz - 9));   // ZOOMGROW-20261220 寄るほど太く（1段ごとに1.22倍）。ただし本当の高さの2.2倍まで（絵がつぶれすぎない）
    return Math.max(tr, 10, Math.min(want, tr * 2.2));   // BALANCE2-20261219 寄れば本当の高さと長さの比。引いた地図でもバスの絵と並ぶ太さ（10px）   // 地図で分かる太さ（1両の長さの0.42、8〜28px）
  }
  // segs[0] が前の車体。[a=前の端, c=後ろの端]（画面の座標）。st は列車ごとの覚え（左右の切り替えのゆれ止め）
  var TS = {};   // SMOOTH-20261228 列車ごとの覚え（30秒ごとに届き直しても続ける）
  function tSt(st) { if (!st.b) return st; var k = key(st.b); return TS[k] || (TS[k] = {}); }
  function sideDraw(g, segs, si, th, st) {
    st = tSt(st);
    var n = segs.length; if (!n) return;
    var f = segs[0][0], r = segs[n - 1][1], vx = f[0] - r[0], vy = f[1] - r[1], vl = Math.sqrt(vx * vx + vy * vy) || 1;
    var SM = window.SkyReal && SkyReal.train() && SkyReal.flipK, sR0 = st.sR, tn = Date.now(), sy = 1; if (st.ts && tn - st.ts > 2500) st.sR = sR0 = null;
    if (st.sR == null) st.sR = vx >= 0; else if (st.sR && vx < -0.2 * vl) st.sR = false; else if (!st.sR && vx > 0.2 * vl) st.sR = true;
    if (SM) { if (sR0 != null && sR0 !== st.sR && C.view.z >= 11 && (st.ux || 0) * vx + (st.uy || 0) * vy > 0) st.fy = tn; st.ux = vx; st.uy = vy; st.ts = tn; sy = SkyReal.flipK(st.fy, tn); }   // SMOOTH-20261228 左右の絵が替わる時、紙を裏返すようにつなぐ
    var im = st.sR ? si.R : si.L, W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
    for (var j = n - 1; j >= 0; j--) {
      var a = segs[j][0], c = segs[j][1], dx = a[0] - c[0], dy = a[1] - c[1], L = Math.sqrt(dx * dx + dy * dy);
      if (L < 0.05) continue;
      var x0 = st.sR ? W * (1 - (j + 1) / n) : W * j / n, x1 = st.sR ? W * (1 - j / n) : W * (j + 1) / n;
      g.save(); g.imageSmoothingQuality = "high"; g.translate((a[0] + c[0]) / 2, (a[1] + c[1]) / 2); g.rotate(st.sR ? Math.atan2(dy, dx) : Math.atan2(-dy, -dx)); if (sy !== 1) g.scale(1, sy);
      g.drawImage(im, x0, 0, Math.max(1, x1 - x0), H, -L / 2 - 0.4, -th / 2, L + 0.8, th);
      g.restore();
    }
  }
  function sideStraight(g, si, len, th, hd, st) {   // 線路の形が無い所：向き（hd）にまっすぐ
    if (window.SkyReal && SkyReal.train() && SkyReal.turnTo) { var hs = tSt(st); hs.hd = SkyReal.turnTo(hs.hd || { h: null, t: 0 }, hd, Date.now()); hd = hs.hd.h; }   // SMOOTH-20261228 線路の形が無い電車も、少しずつ向きを変える
    var s = Math.sin(hd * Math.PI / 180), c = -Math.cos(hd * Math.PI / 180);
    var f = [s * len / 2, c * len / 2], r = [-s * len / 2, -c * len / 2], n = Math.max(1, Math.min(30, Math.round(len / 8))), segs = [];
    for (var j = 0; j < n; j++) segs.push([[f[0] + (r[0] - f[0]) * j / n, f[1] + (r[1] - f[1]) * j / n], [f[0] + (r[0] - f[0]) * (j + 1) / n, f[1] + (r[1] - f[1]) * (j + 1) / n]]);
    sideDraw(g, segs, si, th, st);
  }
  function sideFig(id, e) {   // 札に出す編成図（前が左）
    var s = SDOC && SDOC[id]; if (!s || !sideOn()) return "";
    return "<figure style='margin:8px 0;padding:6px 8px 5px;background:#eef3f6;border-radius:9px;max-width:100%;box-sizing:border-box;overflow:hidden'>" +
      "<img src='rail_art/" + e(id) + "/train_side_L.png?v=" + e(s.v) + "' alt='" + e(s.name || "") + " 編成図' style='display:block;width:100%;height:auto;max-width:100%'>" +
      "<figcaption style='font-size:12px;line-height:1.35;color:#24323a;margin-top:3px'>横から見た編成図：" + e(s.name || "") + "・" + e(s.std) + "両（左が前）</figcaption></figure>";
  }
  window.SkyTrainSide = { on: sideOn, get: sideGet, thick: sideThick, draw: sideDraw, set: function (v) { try { localStorage.setItem("skyseaTrainSide", v ? "1" : "0"); } catch (e) { } C.redraw(); } };
  var CARS = {}, KTT = [], FORM = {};
  function loadKtt() {
    fetch("rail_art/kintetsu_ltd_timetable.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.trains) KTT = j.trains; }).catch(function () { });
  }
  function hm(s) { var m = /(\d{1,2}):(\d{2})/.exec(s || ""); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function kintetsuCar(b) {
    if (/特急/.test(b.type || "")) {
      var d = new Date(), wd = d.getDay(), day = (wd === 0 || wd === 6) ? "土休日" : "平日", t = d.getHours() * 60 + d.getMinutes(), best = null;
      KTT.forEach(function (x) {
        if (x.car === "unknown" || (x.day && x.day !== day) || (b.dest && x.arr_station && x.arr_station.indexOf(b.dest) < 0 && b.dest.indexOf(x.arr_station) < 0)) return;
        var a = hm(x.dep_time), z = hm(x.arr_time); if (a == null || z == null) return;
        if (z < a) z += 1440;
        if (t >= a - 2 && t <= z + 5 && (!best || Math.abs(t - a) < Math.abs(t - hm(best.dep_time)))) best = x;
      });
      return best ? best.car : "standard_ltd_22600";
    }
    return CARS.local_1a && !CARS.local_classic ? "local_1a" : "local_classic";
  }
  function finCar(b) {
    var t = String(b.ftype || "").toUpperCase(), c = String(b.cat || "");
    if (t === "S") return "vr_sm3_pendolino";
    if (c === "Commuter") return "vr_sm5_flirt";
    if (c === "Cargo") return "vr_sr3_vectron";
    if (t === "IC") return "vr_intercity_ic2";
    return "";
  }
  function art(b) {
    var a = (b.src === "odpt" || b.src === "odptk") ? ART[b.line] : b.src === "kintetsu" ? CARS[kintetsuCar(b)] : b.src === "fin" ? CARS[finCar(b)] : b.src === "world" ? CARS[b.car] : null, m = a && ARTIMG[a.id];
    var f = a && FORM[a.id], fm = f && ARTIMG[a.id + "#f" + (f.v || 1)];   // FORMATION-20261210 編成の絵があればそちら（前から全両をつないだ絵）
    if (noRoof()) {
      var sg0 = a && sideGet(a.id); if (sg0) return { im: sg0.L, a: a, cars: (f && f.cars) || sg0.s.std || 1 };
      return { im: SkyReal.genTrain(col(b)).L, a: { id: "~" + col(b), name: "" }, cars: 2, tmp: 1 };
    }
    if (fm && fm.ok && f.cars > 1) return { im: fm.im, a: a, cars: f.cars };
    if (window.SkyReal && SkyReal.train() && a) { var sg = sideGet(a.id), ti = (fm && fm.ok && fm.im) || (m && m.ok && m.im); if (sg && ti) return { im: ti, a: a, cars: sg.s.std || 1 }; }   // TRAM-20261228 1両の電車や、真上の編成の絵が無い形式も、横から見た編成図があればそれで描く
    return m && m.ok ? { im: m.im, a: a } : null;
  }
  var CARM_T = { metro_ginza_1000: 16, metro_marunouchi_2000: 18, yokohama_blue_3000v: 18, yokohama_green_10000: 16, toei_oedo_12000: 16.5 };   // SIZE-20261212 1両の長さ（m）。ほかは20m
  var ALLM = { toei_arakawa_8900: 13, hsl_tram_artic: 27.6, adelaide_tram_citadis: 32, nyc_subway_r160: 184, nyc_subway_r211: 184, mbta_green_line_type9: 22.5, mbta_commuter_rail: 26 };
  function fullM(ar) { return ALLM[ar.a.id] || ar.cars * (CARM_T[ar.a.id] || 20); }
  var KT = 1, HQ = null, TID = "";   // KASANARI-20261229 重ならないように小さくする割合・ずらした場所・電車の番号
  function realLen(ar, len, kpp) {   // 画面での編成の長さ：短い電車は、ほかの電車と同じ太さになる長さまで。寄れば本当の長さ
    var L = len * flen(ar.cars), M = fullM(ar);
    if (window.SkyReal && SkyReal.train()) { var th = SkyReal.thAt(C.view.z) * 1.15, s = sMeta(ar.a.id); L = Math.min(L, th * M / 4, s ? th * (s.w / s.h) : 1e9); }
    return Math.min(2400, Math.max(L * KT, M / 1000 / kpp));
  }
  function topLen(len, el) { return window.SkyReal && SkyReal.train() ? Math.min(len, SkyReal.thAt(C.view.z) * 1.15 * (el.naturalHeight || el.height) / (el.naturalWidth || el.width)) : len; }   // 横の絵が無い電車も同じ太さに
  function flen(n) { return Math.max(1, Math.min(1.8, 0.7 + 0.11 * n)); }   // 編成の長さ：1両の絵の長さの何倍か（10両で1.8倍まで）

  // 仮の絵：真上から見た電車（前が上）。路線の色の帯。2両分の長さ
  var SPR = {};
  function sprite(c) {
    if (SPR[c]) return SPR[c];
    var R = 4, W = 16, H = 64, cv = document.createElement("canvas"); cv.width = W * R; cv.height = H * R;
    var x = cv.getContext("2d"); x.scale(R, R);
    function car(y0, h, nose) {
      x.fillStyle = "#e9edf1"; x.strokeStyle = "#1d252c"; x.lineWidth = 0.8;
      x.beginPath();
      if (nose) { x.moveTo(3, y0 + 5); x.quadraticCurveTo(8, y0 - 1, 13, y0 + 5); } else { x.moveTo(3, y0); x.lineTo(13, y0); }
      x.lineTo(13, y0 + h); x.lineTo(3, y0 + h); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = c; x.fillRect(3.4, y0 + (nose ? 6 : 1.5), 2.2, h - (nose ? 7.5 : 3)); x.fillRect(10.4, y0 + (nose ? 6 : 1.5), 2.2, h - (nose ? 7.5 : 3));
      x.fillStyle = "#aeb7bf"; x.fillRect(6.5, y0 + (nose ? 8 : 3), 3, h - (nose ? 11 : 6));
    }
    car(2, 30, true); car(33, 29, false);
    x.fillStyle = "#1d252c"; x.fillRect(6, 31.6, 4, 1.6);
    SPR[c] = cv; return cv;
  }
  function draw() {
    hits = [];
    if (!shown()) return;
    var g = C.g(), z = C.view.z, wh = C.dims(), W = wh[0], H = wh[1], t = Date.now();
    drawMe(g);
    if (z < 5) return;
    var CR = (window.SkyCrowd && SkyCrowd.on()), len0 = z < 9 ? (CR && z >= 7 ? Math.round(Math.max(10, planePx(z) * 0.75)) : 0) :   // CROWD-20261215 拡大7〜9も点でなく小さな車両
      (window.SkyGrow ? Math.round(SkyGrow(planePx(9) * 1.1, z, 0.5)) : Math.round(Math.min(120, planePx(z) * 1.1 + Math.max(0, z - 12) * 8)));
      // SIZE-20261212 地図の縮尺に合わせる：引くと小さく、寄ると線路の上の本当の長さ（前は 26〜76＋飛行機の大きさで、引いた地図で大きすぎた）
    var RT = window.SkyReal && SkyReal.train(); if (RT && len0) len0 = Math.min(len0, SkyReal.trainLen(z));
    var len = len0, thinT = z < 9 && !(CR && z >= 7), usedT = {};   var DBG = window.SkyTrainDbg = { z: z, len0: len0, cr: CR, list: [] };   // ZOOMGROW-20261220 確かめ用（大きさの記録）   // ONRAIL-20261129 引いた地図でも点でなく車両の形
    var ka = C.fromScr(W / 2, H / 2), kb = C.fromScr(W / 2 + 100, H / 2), kpp = km(ka, kb) / 100;   // 1ピクセルが何kmか
    railGeo();
    var list = [];
    for (var id in cur) { var o = cur[id], p = posAt(o, t), q = C.toScr(p[0], p[1]); if (q[0] > -60 && q[1] > -60 && q[0] < W + 60 && q[1] < H + 60) list.push([q, o, id]); }
    list.forEach(function (it) {
      var q = it[0], o = it[1], b = o.b, isSel = sel && key(sel.b) === it[2];
      var PK = window.SkyPack && SkyPack.on() ? SkyPack : null; HQ = q; TID = it[2]; KT = 1;
      if (thinT && !isSel && !PK) { var tk = Math.floor(q[0] / 30) + "_" + Math.floor(q[1] / 30); if (usedT[tk]) return; usedT[tk] = 1; }
      if (!o.sn && RG && !o.tried) { o.tried = 1; onRail(o, null, t); if (o.sn) { var q2 = posAt(o, t); q = HQ = C.toScr(q2[0], q2[1]); } }   // 線路の形があとから届いたとき
      var estT = CR && !(b.src === "fin" || b.src === "world");   // lenI は下の paint1 へ CROWD-20261215 編成ごと同じ倍率（両数・並び・間隔はそのまま）。駅に止まっている間は少し小さく、発車して空いたら元へ
      if (PK) return one2(PK, g, it, q, o, b, isSel, len, kpp, t, z, RT, estT);
      var lenI = len;
      if (CR && len) { var ar0 = art(b), fl0 = ar0 && ar0.cars ? (RT ? realLen(ar0, len, kpp) / len : flen(ar0.cars)) : 1; lenI = len * SkyCrowd.k("t" + it[2], q[0], q[1], len * fl0 * (z >= 11 ? 0.32 : 0.5), {   /* ZOOMGROW-20261220 細長い電車を丸として重なりを測ると、離れていても小さくされていた（寄った地図では当たりの大きさを小さめに） */  min: RT ? 0.85 : 0.45, max: b.state === "停車中" ? (RT ? 0.9 : 0.8) : 1, keep: isSel, w: 0.22 }); }
      paint1(g, it, q, o, b, isSel, len, lenI, kpp, t, z, RT, estT);
    });
  }
  function paint1(g, it, q, o, b, isSel, len, lenI, kpp, t, z, RT, estT) {   // KASANARI-20261229 1編成を描く所を分けた（中身は同じ。押せる場所だけ、ずらした場所 HQ に）
    var DBG = window.SkyTrainDbg;
      if (DBG.list.length < 40) DBG.list.push([it[2], Math.round(lenI), b.state, Math.round(q[0]), Math.round(q[1])]);
      if (lenI && bent(g, o, b, q, lenI, kpp, t, isSel, z)) { if (estT) SkyCrowd.ring(g, q[0], q[1], RT ? 7.5 : lenI * 0.45); return; }
      g.save(); g.translate(q[0], q[1]);
      if (isSel) { g.shadowColor = "#ffffff"; g.shadowBlur = 10; }
      if (!len) {   // 遠くから見たときは路線の色の点
        g.fillStyle = col(b); g.strokeStyle = "#0b0f14"; g.lineWidth = 1.2;
        g.beginPath(); g.arc(0, 0, isSel ? 6 : 4, 0, 6.2832); g.fill(); g.stroke(); g.restore();
        hits.push({ o: o, x: HQ[0], y: HQ[1], r: 9 }); return;
      }
      var ar = art(b), el = ar ? ar.im : sprite(col(b)), Hh = ar && ar.cars ? lenI * flen(ar.cars) : lenI, Ww = Math.max(6, ar && ar.cars ? lenI * 0.25 : ar ? (Hh = topLen(Hh, el)) * el.naturalWidth / el.naturalHeight : (Hh = topLen(Hh, el)) * 16 / 64);
      var si0 = ar && ar.cars ? sideGet(ar.a.id) : null;   // TRAINSIDE-20261219
      if (RT && ar && ar.cars) Hh = realLen(ar, lenI, kpp);   // REAL-20261228 線路の形が無い所でも、寄れば本当の長さ
      if (si0) { if (b.state === "停車中" && !isSel) g.globalAlpha = 0.8; Ww = sideThick(si0, Hh); sideStraight(g, si0, Hh, Ww, (b.hd != null && isFinite(b.hd)) ? b.hd : 90, o); g.restore(); if (estT) SkyCrowd.ring(g, q[0], q[1], RT ? 7.5 : Hh * 0.55); tag(q, Ww, b, z, isSel); hits.push({ o: o, x: HQ[0], y: HQ[1], r: Math.max(12, Hh * 0.5) }); return; }
      if (b.hd != null && isFinite(b.hd)) g.rotate(b.hd * Math.PI / 180);
      if (b.state === "停車中" && !isSel) g.globalAlpha = 0.8;
      g.drawImage(el, -Ww / 2, -Hh / 2, Ww, Hh); g.restore(); if (estT) SkyCrowd.ring(g, q[0], q[1], RT ? 7.5 : Hh * 0.55);
      tag(q, Ww, b, z, isSel);
      hits.push({ o: o, x: HQ[0], y: HQ[1], r: Math.max(12, Hh * 0.5) });
  }
  function one2(PK, g, it, q, o, b, isSel, len, kpp, t, z, RT, estT) {   // KASANARI-20261229 線路に沿った形で場所を聞いてから描く
    var ar = art(b), lb = len * (b.state === "停車中" && !isSel ? 0.9 : 1), cars = ar && ar.cars, Lf = !len ? 9 : cars ? (RT ? realLen(ar, lb, kpp) : lb * flen(ar.cars)) : ar ? topLen(lb, ar.im) : topLen(lb, sprite(col(b)));
    var si = cars ? sideGet(ar.a.id) : null, th = !len ? 9 : si ? sideThick(si, Lf) : Math.max(6, Lf * 0.2), pts = null, P = o.sn && RG ? RG[o.sn.i] : null, cs = P && len ? sNow(o, t) : null;
    if (cs != null) { var d2 = (o.dir || 1) * Lf * kpp / 2, h2 = Math.max(0.2, 1 - th / Lf); pts = []; [h2, 0, -h2].forEach(function (u) { var a = ptAtX(P, cs + d2 * u), s = C.toScr(a[0], a[1]); pts.push(s[0] - q[0], s[1] - q[1]); }); }
    var r = PK.put("t", it[2], q[0], q[1], Lf, th, b.hd == null ? 90 : +b.hd, o, { keep: isSel, pts: pts, kmin: cars && len ? Math.min(1, fullM(ar) / 1000 / kpp / Lf) : 0 });
    if (r.hide) return; HQ = [r.x, r.y]; KT = RT && cars ? r.k : 1;
    g.save(); g.translate(r.x - q[0], r.y - q[1]);
    try { paint1(g, it, q, o, b, isSel, len, RT && cars ? lb : lb * r.k, kpp, t, z, RT, estT); } finally { g.restore(); KT = 1; }
  }
  // どこの鉄道かを名前で出す（引いた地図では会社の名前だけ、拡大すると路線と行き先も）
  function tag(q, Ww, b, z, isSel) {
    if (window.SkyPack && SkyPack.on()) {   // KASANARI-20261229
      if (z >= 12.5 || isSel) SkyPack.tag("t", TID, [{ t: (b.code ? b.code + " " : "") + (b.line || b.op) + (b.dest ? " " + b.dest + "行" : ""), fs: 11.5, wt: "700" }], { p: 1.5, big: isSel });
      else if (z >= 9.5) SkyPack.tag("t", TID, [{ t: b.src === "kintetsu" ? "近鉄" : (b.op || b.line || ""), fs: 11, wt: "700" }], { p: 1 });
      return;
    }
    if (z >= 12.5 || isSel) C.label(q[0] + Ww + 4, q[1] - 6, (b.code ? b.code + " " : "") + (b.line || b.op) + (b.dest ? " " + b.dest + "行" : ""), 12, true);
    else if (z >= 9.5) C.label(q[0] + Ww + 4, q[1] - 6, b.src === "kintetsu" ? "近鉄" : (b.op || b.line || ""), 11, true);
  }
  // 線路の上の電車：車体をいくつかに分け、1つずつ線路の向きに合わせて置く（カーブで曲がって見える）。描けたら true
  function bent(g, o, b, q, len, kpp, t, isSel, z) {
    if (!o.sn || !RG) return false;
    var P = RG[o.sn.i], cs = sNow(o, t);
    if (!P || cs == null) return false;
    var dir = o.dir || 1, ar = art(b), el = ar ? ar.im : sprite(col(b)), iw = el.naturalWidth || el.width, ih = el.naturalHeight || el.height;
    if (!iw || !ih) return false;
    var si = ar && ar.cars ? sideGet(ar.a.id) : null;   // TRAINSIDE-20261219
    if (!(ar && ar.cars)) len = topLen(len, el);
    var Ww = Math.max(6, ar && ar.cars ? len * 0.25 : len * iw / ih), RL = window.SkyReal && SkyReal.train() && ar && ar.cars;
    if (RL) len = realLen(ar, len, kpp);   // TRAM-20261228
    else if (ar && ar.cars) len = len * flen(ar.cars);   // FORMATION-20261210 編成の絵は太さはそのまま、長さを両数に合わせる
    if (!RL && ar && ar.cars) { var tl = ar.cars * (CARM_T[ar.a.id] || 20) / 1000 / kpp; if (tl > len) len = Math.min(tl, 2400); }   // SIZE-20261212 寄ったら本当の編成の長さ（線路に沿って伸びる）
    var n = Math.max(2, Math.min(ar && ar.cars ? 30 : 12, Math.round(len / (ar && ar.cars ? 8 : 11)))), seg = len / n, Lkm = len * kpp, tot = P.cum[P.cum.length - 1], ang = null;
    g.save();
    if (isSel) { g.shadowColor = "#ffffff"; g.shadowBlur = 10; }
    if (b.state === "停車中" && !isSel) g.globalAlpha = 0.8;
    g.imageSmoothingEnabled = true;
    if (si) {   // TRAINSIDE-20261219 横から見た編成図：前から順に線路の上の区間を集めて描く
      var segs = [];
      for (var jj = 0; jj < n; jj++) { var sf2 = cs + dir * (Lkm / 2 - jj * Lkm / n), sr2 = cs + dir * (Lkm / 2 - (jj + 1) * Lkm / n), A2 = ptAtX(P, sf2), B2 = ptAtX(P, sr2); segs.push([C.toScr(A2[0], A2[1]), C.toScr(B2[0], B2[1])]); }
      Ww = sideThick(si, len); sideDraw(g, segs, si, Ww, o);
      g.restore(); tag(q, Ww, b, z, isSel); hits.push({ o: o, x: HQ[0], y: HQ[1], r: Math.max(12, len * 0.5) }); return true;
    }
    for (var j = n - 1; j >= 0; j--) {   // うしろの車体から描く
      var sf = cs + dir * (Lkm / 2 - j * Lkm / n), sr = cs + dir * (Lkm / 2 - (j + 1) * Lkm / n);
      var A = ptAtX(P, sf), B = ptAtX(P, sr), a = C.toScr(A[0], A[1]), c = C.toScr(B[0], B[1]), dx = a[0] - c[0], dy = a[1] - c[1];
      if (dx * dx + dy * dy > 0.01) ang = Math.atan2(dx, -dy);
      else if (ang == null) ang = (b.hd != null && isFinite(b.hd)) ? b.hd * Math.PI / 180 : 0;
      // 車体の置き場所は、列車のまん中から線路に沿って数えた所（線路の端では、前の車体に続けて並べる）
      var mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      g.save(); g.translate(mx, my); g.rotate(ang);
      g.drawImage(el, 0, ih * j / n, iw, ih / n, -Ww / 2, -seg / 2 - 0.4, Ww, seg + 0.8);
      g.restore();
    }
    g.restore();
    tag(q, Ww, b, z, isSel);
    hits.push({ o: o, x: HQ[0], y: HQ[1], r: Math.max(12, len * 0.5) });
    return true;
  }
  function pick(x, y) {
    var best = null, bd = 1e9;
    hits.forEach(function (h) { var d = Math.sqrt((h.x - x) * (h.x - x) + (h.y - y) * (h.y - y)); if (d < h.r && d < bd) { bd = d; best = h; } });
    if (!best) return false;
    try { if (window.SkyRail) SkyRail.unsel(); if (window.SkyBus) SkyBus.unsel(); if (window.SkyBusJP) SkyBusJP.unsel(); } catch (e) { }
    sel = best.o; C.selectExternal(); return true;
  }
  function info(box, body) {
    var e = C.esc, b = sel.b, h = "";
    var age = Math.max(0, Math.round(Date.now() / 1000 - (b.ts || Date.now() / 1000)));
    var dirs = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"];
    h += "<h2>🚆 " + e((b.code ? b.code + " " : "") + (b.line || "") + (b.type ? " " + b.type : "")) + "</h2><div class='sub'>" + e(b.op) + (b.no ? "・列車番号 " + e(b.no) : "") + "</div>";
    h += "<div id='rt' style='border-color:" + e(col(b)) + "'><span style='color:#81c784'>● " + e(b.state || "走っています") + "</span><small>" + (age < 120 ? age + "秒前の情報" : Math.round(age / 60) + "分前の情報") + "</small></div><table>";
    if (b.from) h += "<tr><td>いま</td><td>" + e(b.from) + (b.to ? " → " + e(b.to) + "（駅の間を走っています）" : "（停車中）") + "</td></tr>";
    if (b.dest) h += "<tr><td>行き先</td><td>" + e(b.dest) + "</td></tr>";
    if (b.delay) h += "<tr><td>遅れ</td><td>" + Math.round(b.delay / 60) + " 分</td></tr>";
    if (b.speed) h += "<tr><td>速さ</td><td>時速 " + Math.round(b.speed) + " km</td></tr>";
    if (b.hd != null) h += "<tr><td>向き</td><td>" + dirs[Math.round(b.hd / 45) % 8] + " へ</td></tr>";
    var a0 = (b.src === "odpt" || b.src === "odptk") ? ART[b.line] : b.src === "kintetsu" ? CARS[kintetsuCar(b)] : b.src === "fin" ? CARS[finCar(b)] : b.src === "world" ? CARS[b.car] : null;   // SIDECARD-20261214
    var sh = sideHtml(a0 && a0.id, SIDE, e), sf = sideFig(a0 && a0.id, e); if (sf || sh) h = h.replace("<table>", sf + sh + "<table>");   // TRAINSIDE-20261219 編成図
    var ar = art(b); h += "<tr><td>絵</td><td>" + (ar && !ar.tmp ? e(ar.a.name) + ((ar.cars && sideGet(ar.a.id)) ? "（横から見た編成図・" + ar.cars + "両編成）" : "（真上から見た絵" + (ar.cars ? "・" + ar.cars + "両編成" : "") + "）") : "仮の絵（路線の色。車両の絵が届くと替わります）") + "</td></tr>";
    h += "<tr><td>位置</td><td>北緯 " + (+b.lat).toFixed(5) + "・東経 " + (+b.lon).toFixed(5) + (b.src === "odpt" ? "（駅の位置と経過時間から計算）" : b.src === "kintetsu" ? "（駅・駅の間の表示から。数分おきに更新。その間は線路に沿って進めた見込みの位置）" : "（GPS）") + "</td></tr></table>";
    h += "<div class='foot'>出典：" + e(doc && doc.source ? doc.source[b.src] || "" : "") + "。</div>";
    body.innerHTML = h; box.style.display = "block";
  }
  function paintNote() {
    var el = document.getElementById("trainNote"); if (!el || !doc) return;
    var cnt = {}; (doc.trains || []).forEach(function (b) { var k = b.src === "fin" ? "フィンランド" : b.src === "world" ? b.op : b.src === "kintetsu" ? "近鉄" + (b.line || "") : (b.line || b.op); cnt[k] = (cnt[k] || 0) + 1; });
    el.textContent = "いま走っている電車 " + doc.count + " 本（" + Object.keys(cnt).map(function (k) { return k + cnt[k]; }).join("・") + "）　" + (doc.updated || "").slice(11, 16) + " 時点";
  }
  function addHead() {
    if (document.getElementById("trainBox")) return;
    var d = document.createElement("div"); d.id = "trainBox";
    d.innerHTML = "<details class='mini'><summary>🚆 走っている電車（都営地下鉄・都電・フィンランド・ニューヨークなど）</summary><div id='trainNote' style='font-size:13px;line-height:1.5'>読み込んでいます…</div><div id='trainNearNote' style='font-size:13px;line-height:1.6;margin:4px 0'></div>" +
      "<div style='font-size:12px;line-height:1.5;color:#9fb0c3'>都営は「出た駅・次の駅」と駅の位置から計算した位置、フィンランドは GPS の位置です。位置を公開していて、外にも出してよい会社の電車だけを出しています。「電車」ボタンで切り替え。</div></details>";
    var bb = document.getElementById("jpBusBox") || document.getElementById("busBox"), lb = document.getElementById("landBody"), head = document.getElementById("head");
    if (bb && bb.parentNode) bb.parentNode.insertBefore(d, bb.nextSibling); else if (lb) lb.appendChild(d); else if (head) head.appendChild(d);
    var at = document.getElementById("attr");
    if (at) at.insertAdjacentHTML("beforeend", " ／ 電車の位置 東京都交通局・Fintraffic（CC BY 4.0）・HSL・Entur・Adelaide Metro・MassDOT・MTA");
    paintNote();
  }

  var NEAR_KM = 5, HOME = [(window.HD_PUB_PLACE||{}).lat||35.68, (window.HD_PUB_PLACE||{}).lon||139.77], GPSNAME = "この端末のGPS";
  var near = true, me = null, meSrc = "", meT = 0, lastC = null, nb = null;
  var fix = null, follow = true, gpsOn = false, gpsWid = null, gpsMsg = "", gpsBox = null;   // GPS-20261208 携帯のGPS（入・切。初期は切）
  try { near = localStorage.getItem("skyseaTrainNear") !== "0"; } catch (e) { }
  function rad(d) { return d * Math.PI / 180; }
  function km(a, b) { var d1 = rad(b[0] - a[0]), d2 = rad(b[1] - a[1]), x = Math.sin(d1 / 2) * Math.sin(d1 / 2) + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(d2 / 2) * Math.sin(d2 / 2); return 12742 * Math.asin(Math.sqrt(x)); }
  function brg(a, b) { var y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0])), x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1])); return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; }
  function ringPx(p) { var a = C.toScr(p[0], p[1]), b = C.toScr(p[0] + NEAR_KM / 111.32, p[1]); return Math.abs(a[1] - b[1]); }
  function center(force) {   // 現在地を真ん中に、半径 NEAR_KM がちょうど入る大きさにする
    if (!near || !shown() || !C.setView) return;
    var p = me || HOME;
    if (!force && lastC && km(lastC, p) < 0.3) return;
    lastC = p;
    try {
      var wh = C.dims(), cur0 = ringPx(p), want = Math.min(wh[0], wh[1]) * 0.44, z = C.view.z;
      if (cur0 > 0 && want > 0) z = Math.max(9.2, Math.min(15, z + Math.log(want / cur0) / Math.LN2));
      C.setView(p[0], p[1], z);
    } catch (e) { }
    C.redraw();
  }
  function setMe(lat, lon, src, t) { me = [lat, lon]; meSrc = src; meT = t || 0; paintNear(); center(false); C.redraw(); }
  function pollTrack() {   // この端末のGPSが使えないときは、携帯の足あとの記録の最後の位置
    if (meSrc === GPSNAME && Date.now() - meT < 180000) return;
    fetch("/api/gps/points?days=1", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var L = j && j.last; if (!L || !isFinite(+L[0]) || !isFinite(+L[1])) return;
      setMe(+L[0], +L[1], "携帯の足あとの記録", (+L[2] > 1e9) ? +L[2] * 1000 : 0);
    }).catch(function () { });
  }

  // ---- GPS-20261208 現在地の「入・切」ボタン1つ（初期は切）・精度の円・追従・httpの案内（位置は画面の中だけで使い、保存しない・外へ送らない）
  function fixLive() { return !!(gpsOn && fix && Date.now() - fix.t < 300000); }
  function onFix(p) {
    if (!gpsOn) return;
    var first = !fix, c = p.coords;
    fix = { lat: c.latitude, lon: c.longitude, acc: c.accuracy || 0, t: Date.now(), hd: (c.heading != null && isFinite(c.heading)) ? c.heading : null };
    gpsMsg = ""; me = [fix.lat, fix.lon]; meSrc = GPSNAME; meT = fix.t;
    paintNear(); paintGps();
    if (follow || first) { try { C.setView(fix.lat, fix.lon, first ? Math.max(C.view.z, 14) : C.view.z); } catch (e) { } }
    C.redraw();
  }
  function stopGps() {
    gpsOn = false;
    if (gpsWid != null) { try { navigator.geolocation.clearWatch(gpsWid); } catch (x) { } gpsWid = null; }
    fix = null; gpsMsg = ""; me = null; meSrc = ""; meT = 0;
    paintNear(); paintGps(); C.redraw(); try { pollTrack(); } catch (e) { }
  }
  function onErr(e) {
    if (e && e.code === 1) {
      var m = "位置情報が許可されていません。iPhoneの「設定 → プライバシーとセキュリティ → 位置情報サービス → Safari」を「アプリの使用中は許可」にして、もう一度「現在地」を押してください。";
      stopGps(); gpsMsg = m; paintGps(); return;
    }
    gpsMsg = (e && e.code === 3) ? "位置が決まるまで少し時間がかかっています…" : "位置が取れません。空の見える所でもう一度試してください。";
    paintGps();
  }
  function httpHelp() {
    var host = location.hostname, ok = /\.ts\.net$/i.test(host);
    var url = ok ? "https://" + host + ":10000" + location.pathname : "";
    gpsMsg = "Safariは「http」で開いた画面では、位置情報を使えません。" +
      (url ? "<br><a href='" + url + "' style='color:#8fd0ff'>ここを押すとHTTPSで開き直します</a>" : "") +
      "<br><span style='font-weight:400;font-size:12px;color:#9fb0c3'></span>";
    paintGps();
  }
  function toggleGps() {
    if (gpsOn) { stopGps(); return; }
    if (!navigator.geolocation) { gpsMsg = "この端末では位置情報が使えません。"; paintGps(); return; }
    if (!window.isSecureContext) { httpHelp(); return; }
    gpsOn = true; follow = true; fix = null; gpsMsg = "現在地を測っています…"; paintGps();
    try { gpsWid = navigator.geolocation.watchPosition(onFix, onErr, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 }); } catch (e) { onErr(e); }
  }
  function toggleFollow() {
    follow = !follow;
    if (follow && fix) { try { C.setView(fix.lat, fix.lon, C.view.z); } catch (e) { } C.redraw(); }
    paintGps();
  }
  var BS = "font:inherit;border-radius:12px;padding:9px 12px;";
  function paintGps() {
    if (!gpsBox) {
      gpsBox = document.createElement("div"); gpsBox.id = "gpsFixBox";
      gpsBox.style.cssText = "position:fixed;left:100px;bottom:12px;z-index:2147482000;font:700 14px 'Yu Gothic UI','Hiragino Sans',sans-serif;color:#eaf2ff;max-width:min(78vw,380px)";
      var bs = BS;
      gpsBox.innerHTML = "<div id='gpsFixMsg' style='display:none;margin-bottom:6px;background:rgba(18,32,47,.95);border:1px solid #4d86c7;border-radius:12px;padding:8px 12px;line-height:1.45'></div>" +
        "<div style='display:flex;gap:6px'><button type='button' id='gpsFixB' style='" + bs + "'></button><button type='button' id='gpsFolB' style='" + bs + "'></button></div>";
      document.body.appendChild(gpsBox);
      document.getElementById("gpsFixB").onclick = toggleGps;
      document.getElementById("gpsFolB").onclick = toggleFollow;
    }
    var b = document.getElementById("gpsFixB"), f = document.getElementById("gpsFolB"), m = document.getElementById("gpsFixMsg");
    if (!gpsOn) { b.innerHTML = "📍 現在地：<b>切</b>"; b.style.cssText = BS + ";color:#cfd9e6;background:rgba(18,32,47,.93);border:1px solid #4d5a6a"; }
    else if (!fixLive()) { b.innerHTML = "📍 現在地：<b>入</b><span style='font-weight:400;font-size:12px'> 測定中…</span>"; b.style.cssText = BS + ";color:#fff;background:#1565c0;border:2px solid #90caf9"; }
    else { b.innerHTML = "📍 現在地：<b>入</b><span style='font-weight:400;font-size:12px'> ±" + Math.round(fix.acc) + "m</span>"; b.style.cssText = BS + ";color:#fff;background:#1565c0;border:2px solid #90caf9"; }
    f.textContent = "追従：" + (follow ? "入" : "切");
    f.style.cssText = BS + ";color:" + (follow ? "#1b1b1b" : "#eaf2ff") + ";background:" + (follow ? "#ff9d2e" : "rgba(18,32,47,.93)") + ";border:1px solid #4d86c7";
    f.style.display = gpsOn ? "" : "none";
    if (gpsMsg) { m.innerHTML = gpsMsg; m.style.display = "block"; } else { m.style.display = "none"; }
  }
  function drawGps() {
    if (!fixLive()) return;
    var g = C.g(), q = C.toScr(fix.lat, fix.lon), b = C.toScr(fix.lat + fix.acc / 111320, fix.lon), r = Math.abs(q[1] - b[1]);
    g.save();
    if (r > 9) { g.beginPath(); g.arc(q[0], q[1], r, 0, 6.2832); g.fillStyle = "rgba(30,136,229,.16)"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = "rgba(30,136,229,.65)"; g.stroke(); }
    if (fix.hd != null) { g.save(); g.translate(q[0], q[1]); g.rotate(fix.hd * Math.PI / 180); g.beginPath(); g.moveTo(0, -22); g.lineTo(-9, -8); g.lineTo(9, -8); g.closePath(); g.fillStyle = "rgba(30,136,229,.85)"; g.fill(); g.restore(); }
    if (window.SkyPack && SkyPack.pin) SkyPack.pin(q[0], q[1], 10);   // NAMAE-20270102 現在地の点
    g.beginPath(); g.arc(q[0], q[1], 8, 0, 6.2832); g.fillStyle = "#1e88e5"; g.strokeStyle = "#ffffff"; g.lineWidth = 3; g.fill(); g.stroke();
    g.restore();
    C.label(q[0] + 14, q[1] + 4, "現在地 ±" + Math.round(fix.acc) + "m", 12, true);
  }
  function watch() {
    // GPS-20261208 自動の測位はやめた。右下の「現在地」ボタンを入にしたときだけ測る
    pollTrack(); setInterval(pollTrack, 60000);
  }
  function nearList() {
    var p = me || HOME, t = Date.now(), a = [];
    for (var id in cur) { var q = posAt(cur[id], t), d = km(p, q); if (d <= NEAR_KM) a.push([d, cur[id].b, brg(p, q)]); }
    a.sort(function (x, y) { return x[0] - y[0]; }); return a;
  }
  function paintNear() {
    if (!nb) return;
    nb.style.display = shown() ? "block" : "none";
    var el = document.getElementById("trainNearNote"), sm = "<br><span style='font-weight:400;font-size:12px;color:";
    if (!near) { nb.innerHTML = "🚆 全体を表示中" + sm + "#9fb0c3'>押すと「現在地のまわり」へ</span>"; if (el) el.textContent = ""; return; }
    var a = nearList(), dirs = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"];
    var src = me ? meSrc + (meT ? "（" + new Date(meT).toTimeString().slice(0, 5) + "）" : "") : "えらんだ地域を中心にしています";
    nb.innerHTML = "🚆 現在地のまわり：" + NEAR_KM + "km以内に " + a.length + " 本" + sm + (me ? "#9fb0c3" : "#ffcc80") + "'>位置：" + C.esc(src) + "　押すと全体へ</span>";
    if (el) el.innerHTML = "<b>現在地から近い順</b>（" + NEAR_KM + "km以内・" + C.esc(src) + "）<br>" + (a.length ? a.slice(0, 6).map(function (x) {
      var b = x[1]; return C.esc((b.line || b.op || "") + (b.type ? " " + b.type : "") + (b.dest ? " " + b.dest + "行" : "")) + "　" + x[0].toFixed(1) + "km・" + dirs[Math.round(x[2] / 45) % 8] + (b.delay ? "・遅れ" + Math.round(b.delay / 60) + "分" : "");
    }).join("<br>") : "いまは走っていません（位置が分かる路線だけを数えています）");
  }
  function addNearBtn() {
    if (nb) return;
    nb = document.createElement("button"); nb.id = "trainNearB"; nb.type = "button";
    nb.style.cssText = "position:fixed;left:10px;bottom:64px;z-index:2147482000;font:700 14px 'Yu Gothic UI','Hiragino Sans',sans-serif;line-height:1.35;text-align:left;color:#eaf2ff;background:rgba(18,32,47,.93);border:1px solid #4d86c7;border-radius:12px;padding:8px 12px;max-width:74vw;cursor:pointer";
    nb.onclick = function () {
      near = !near; try { localStorage.setItem("skyseaTrainNear", near ? "1" : "0"); } catch (e) { }
      if (near) { lastC = null; center(true); } else { try { C.setView(36.2, 137.6, 5.6); } catch (e) { } }
      paintNear(); C.redraw();
    };
    document.body.appendChild(nb); paintNear();
  }
  function drawMe(g) {
    if (!near) return;
    var p = me || HOME, q = C.toScr(p[0], p[1]), r = ringPx(p);
    g.save();
    if (r > 20) { g.setLineDash([8, 6]); g.lineWidth = 1.6; g.strokeStyle = "rgba(120,180,255,.85)"; g.beginPath(); g.arc(q[0], q[1], r, 0, 6.2832); g.stroke(); g.setLineDash([]); }
    if (!fixLive()) {
      g.beginPath(); g.arc(q[0], q[1], 15, 0, 6.2832); g.fillStyle = "rgba(66,165,245,.25)"; g.fill();
      if (window.SkyPack && SkyPack.pin) SkyPack.pin(q[0], q[1], 8); g.beginPath(); g.arc(q[0], q[1], 6.5, 0, 6.2832); g.fillStyle = me ? "#42a5f5" : "#ffb74d"; g.strokeStyle = "#ffffff"; g.lineWidth = 2; g.fill(); g.stroke();
    }
    g.restore();
    if (!fixLive()) C.label(q[0] + 12, q[1] + 4, me ? (meSrc === "携帯の足あとの記録" ? "足あとの最後の位置" : "現在地") : "えらんだ地域", 12, true);
    if (r > 20) C.label(q[0] - 16, q[1] - r - 6, NEAR_KM + "km", 11, true);
  }
  if (window.SkyPack) SkyPack.layer("t", { grp: "train", name: function (o) { var b = o.b; return [(b.code ? b.code + " " : "") + (b.line || b.op || "電車") + (b.type ? " " + b.type : ""), (b.op || "") + (b.dest ? "　" + b.dest + "行" : "") + (b.state ? "　" + b.state : "")]; }, select: function (o) { C.unselect(); C.selectExternal(); sel = o; C.refreshInfo(); C.redraw(); } });
  window.SkyTrain = { spots: function () { return hits; }, drawGps: drawGps, toggleGps: toggleGps, draw: draw, pick: pick, info: info, sel: function () { return !!sel; }, unsel: function () { sel = null; },
    liveCars: function () { var m = {}; if (!shown()) return m; for (var k in cur) { var c = cur[k].b && cur[k].b.car; if (c) m[c] = (m[c] || 0) + 1; } return m; },   // LIVECARS-20261213 実際の位置が届いている形式（見本の列車が本物と入れ替える）
    selKey: function (k) { var o = cur[k]; if (!o) return false; try { if (window.SkyRail) SkyRail.unsel(); if (window.SkyBus) SkyBus.unsel(); if (window.SkyBusJP) SkyBusJP.unsel(); } catch (e) { } C.selectExternal(); sel = o; C.refreshInfo(); C.redraw(); return true; },   // LIVE-20261201
    state: function () { var on = 0, mv = 0; for (var k in cur) { if (cur[k].sn) on++; if (cur[k].s0 != null) mv++; } var rn = 0, pr = null; for (var k2 in cur) if (cur[k2].run && cur[k2].sn) { rn++; if (pr == null && cur[k2].sc != null && cur[k2].tl) pr = [Math.round(cur[k2].sc * 1000) / 1000, Math.round(cur[k2].sn.s * 1000) / 1000, cur[k2].dir, Date.now() - cur[k2].tl, cur[k2].b.from + ">" + cur[k2].b.to].join(" "); } return { run: rn, probe: pr, show: shown(), n: Object.keys(cur).length, hits: hits.length, updated: doc && doc.updated, paths: RG ? RG.length : 0, onRail: on, along: mv, tracks: !!TRK, off: (function () { var a = []; for (var k in cur) { var c = cur[k]; if (c.sn) a.push([k, c.sn.i, +c.sn.d.toFixed(3), +(c.sc || 0).toFixed(2), c.dir]); } return a; })() }; } };
  setTimeout(addHead, 0); setTimeout(function () { addNearBtn(); paintGps(); watch(); if (!/[?&]lat=/.test(location.search)) setTimeout(function () { center(true); }, 900); }, 0); loadTracks(); load(); loadArt(); loadKtt(); loadSide(); setInterval(loadSide, 600000); setInterval(loadArt, 600000); setInterval(loadKtt, 600000);
  var wasShown = shown();
  setInterval(function () { if (shown() && !document.hidden && hits.length && C.view.z >= 10.5) C.redraw(); }, 200);   // MOVE-20261129 じわじわ動かす（電車が画面にいて、拡大している時だけ）
  setInterval(function () { if (!document.hidden) load(); }, 30000);
  setInterval(function () {
    var s = shown(); if (s && !wasShown) load(); if (!s && sel) sel = null; if (s !== wasShown) paintNear(); wasShown = s;
    if (s && !document.hidden && Object.keys(cur).length) C.redraw();
  }, 1000);
})();
