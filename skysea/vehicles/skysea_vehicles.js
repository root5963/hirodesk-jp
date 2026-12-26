// ・台帳 vehicles/index.json（build_index.py が catalog.json と img/ フォルダから作る）を読む
// ・選ぶ順番：①その会社・形式の専用画像 → ②見分け方（機種・船の番号・車両番号など）に当たる画像 → ③会社の標準（_default）
//            → ④乗り物の種類ごとの汎用アイコン（ただし今までの描き方がある種類は、今までの描き方を優先）→ 無ければ null
// ・画像が読めなかったら自動で次の候補へ（地図は止まらない）
// ・飛行機と船は、今の描き方（SkyShapes）を包む。専用画像が登録された機体・船だけ差し替わり、それ以外は何も変わらない
// ・AIR3DIR-20261125（指示 21:07）航空機は 真上(top)→左右(left/right) の順に、機首＝進む向きになる絵だけを使う。左右の反転はしない
(function () {
  "use strict";
  if (window.SkyVehicles) return;
  var BASE = (function () { var s = document.currentScript && document.currentScript.src || ""; return s ? s.replace(/[^\/]*(\?.*)?$/, "") : "vehicles/"; })();
  var IDX = null, IMGS = {}, extra = [], listeners = [];
  function redraw() { try { if (window.SkyCore) SkyCore.redraw(); } catch (e) { } listeners.forEach(function (f) { try { f(); } catch (e) { } }); }
  function load() {
    fetch(BASE + "index.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function () { return fetch(BASE + "catalog.json", { cache: "no-store" }).then(function (r) { return r.json(); }); })
      .then(function (j) { IDX = j; redraw(); }).catch(function () { IDX = { modes: {}, operators: {}, vehicles: [] }; });
  }
  function url(p) { return /^(https?:|data:)?\//.test(p) || /^data:/.test(p) ? p : BASE + p; }
  function image(p) {   // 読み込み中は null。失敗したら false
    if (!p) return false;
    var r = IMGS[p];
    if (!r) {
      r = IMGS[p] = { el: new Image(), ok: null };
      r.el.onload = function () { r.ok = r.el.naturalWidth > 0; redraw(); };
      r.el.onerror = function () { r.ok = false; redraw(); };
      r.el.src = url(p);
    }
    return r.ok === null ? null : (r.ok ? r.el : false);
  }
  function list(a) { return a == null ? [] : (Array.isArray(a) ? a : [a]); }
  function opOf(mode, k) {
    var ops = (IDX && IDX.operators) || {}, id = k.operator;
    if (id && ops[id]) return id;
    for (var o in ops) {
      var d = ops[o];
      if (id && list(d.aliases).indexOf(id) >= 0) return o;
      if (mode === "aircraft" && k.callsign && list(d.callsign).some(function (c) { return String(k.callsign).toUpperCase().indexOf(c) === 0; })) return o;
      if (mode === "ship" && k.name && list(d.ship_name).some(function (c) { return String(k.name).indexOf(c) >= 0; })) return o;
    }
    return id || null;
  }
  function hit(m, k) {   // 見分け方の決まりに当たるか
    if (!m) return false;
    if (m.type && list(m.type).indexOf(String(k.type || "")) >= 0) return true;
    if (m.mmsi && list(m.mmsi).map(String).indexOf(String(k.mmsi || "")) >= 0) return true;
    if (m.imo && k.imo != null && list(m.imo).map(String).indexOf(String(k.imo)) >= 0) return true;   // SHIPCODE-20261125 IMO番号
    if (m.reg && list(m.reg).indexOf(String(k.reg || "")) >= 0) return true;
    if (m.vid_prefix && k.vid != null && list(m.vid_prefix).some(function (p) { return String(k.vid).indexOf(p) === 0; })) return true;
    if (m.route && k.route && list(m.route).some(function (p) { return String(k.route).indexOf(p) >= 0; })) return true;
    if (m.name_contains && k.name && list(m.name_contains).some(function (p) { return String(k.name).indexOf(p) >= 0; })) return true;
    return false;
  }
  // 2026-11-25 第3版パック：承認済み（user_approved_sample）だけ通常表示。未承認（draft）は試験モードだけ
  //   試験モード＝アドレスに ?vtest=1 を付ける（その端末に覚える）／ ?vtest=0 で戻す
  var TEST = (function () {
    try {
      var m = /[?&]vtest=([01])/.exec(location.search);
      if (m) localStorage.setItem("hd_vtest", m[1]);
      return localStorage.getItem("hd_vtest") === "1";
    } catch (e) { return /[?&]vtest=1/.test(location.search); }
  })();
  function usable(v) { return v.approved !== false || TEST; }
  // 候補を順に並べる（会社名だけで形式を推し量らない。台帳に書かれた決まりだけで選ぶ）
  function candidates(mode, k) {
    if (!IDX) return [];
    var op = opOf(mode, k), vs = (IDX.vehicles || []).concat(extra).filter(function (v) { return v.mode === mode && v.exists !== false && usable(v); }), out = [], seen = [];
    function add(v, why) { if (v && seen.indexOf(v) < 0) { seen.push(v); out.push([v, why]); } }
    vs.forEach(function (v) { if (op && v.operator === op && k.model && v.model === k.model) add(v, "専用（会社・形式）"); });
    vs.forEach(function (v) { if ((v.requireOperator ? (op && v.operator === op) : (!v.operator || !op || v.operator === op)) && hit(v.match, k)) add(v, "専用（見分け方）"); });   // AIRCODE-20261125 飛行機は会社コードも合うときだけ
    vs.forEach(function (v) { if (v.livery && op && v.operator === op) add(v, "会社の塗装（機種は違う場合あり）"); });   // APPROVE-20261125 機種の絵が無ければ同じ会社の塗装
    vs.forEach(function (v) { if (op && v.operator === op && k.type && v.model === k.type) add(v, "専用（形式）"); });
    vs.forEach(function (v) { if (op && v.operator === op && v.model === "_default") add(v, "会社の標準"); });
    (IDX.defaults || []).forEach(function (d) {   // mapping.json に書いた「この会社のこの種類はこの絵」
      if (d.mode !== mode || !op || d.operator !== op) return;
      vs.forEach(function (v) { if (v.id === d.asset) add(v, "台帳の指定"); });
    });
    return out;
  }
  function modeDef(mode) { return (IDX && IDX.modes && IDX.modes[mode]) || {}; }
  // 使う絵を1つ決める。{ el, facesRight, facesUp, baseW, baseZ, scale, how, entry } か null
  function resolve(mode, k, allowGeneric) {
    k = k || {};
    var md = modeDef(mode), cs = candidates(mode, k);
    for (var i = 0; i < cs.length; i++) {
      var v = cs[i][0], el = image(v.img);
      if (el) return { el: el, small: v.img128 ? image(v.img128) || null : null, facesRight: v.facesRight != null ? v.facesRight : md.facesRight !== false, facesUp: v.facesUp != null ? v.facesUp : md.facesUp !== false,
        noFlip: v.noFlip != null ? !!v.noFlip : !!md.noFlip, approved: v.approved !== false,
        baseW: v.baseW || md.baseW || 64, baseZ: v.baseZ || md.baseZ || 13, scale: v.scale || 1, how: cs[i][1] + (v.approved === false ? "・試験表示（未承認）" : ""), entry: v, ok: true };
    }
    if (allowGeneric === false) return null;
    if (md.builtin && allowGeneric !== true) return null;   // 今までの描き方がある種類は、そちらを使う
    var ge = image(md.generic);   // 未登録の車両：会社の絵と間違えない無地の印（パックの fallback）
    return ge ? { el: ge, facesRight: md.facesRight !== false, facesUp: true, noFlip: true, fallback: true, baseW: md.baseW || 64, baseZ: md.baseZ || 13, scale: 1, how: "汎用の印（未登録の車両）", entry: null, ok: true } : null;
  }

  // ---- AIR3DIR-20261125 航空機の3方向の絵（指示 21:07「後ろ向きに飛んで見える問題の解消」） ----
  //  絵：left＝左側面・機首左／right＝右側面・機首右／top＝真上・機首上（左右の単純反転はしない）。地上走行用は ground_left/ground_right/ground_top
  //  方位：北0度・時計回り。地図の回転角を差し引いて画面上の角度にする（二重回転しない）
  //  方位が無いとき：直前の有効な方位を使う（15分まで）。それも無ければ「方向不明」
  var MAPBRG = 0, HDG = {}, SIDE = {}, LASTAIR = null;
  function mapBearing() { try { if (window.SkyCore && typeof SkyCore.bearing === "number" && isFinite(SkyCore.bearing)) return SkyCore.bearing; } catch (e) { } return MAPBRG; }
  function headingOf(k, raw) {
    var id = (k && (k.hex || k.callsign)) || "";
    if (typeof raw === "number" && isFinite(raw) && raw >= 0 && raw <= 360) {
      var d = raw % 360; if (id) HDG[id] = { d: d, t: Date.now() }; return { d: d, src: "now" };
    }
    var h = id && HDG[id];
    if (h && Date.now() - h.t < 15 * 60 * 1000) return { d: h.d, src: "kept" };
    return null;
  }
  function airViews(v) {   // 古いパックの1枚絵（横から見た左向き＝機首左）は「left」として扱う
    var w = v.views || {}, out = {};
    ["left", "right", "top", "ground_left", "ground_right", "ground_top"].forEach(function (n) { if (w[n] && w[n].img && (w[n].approved !== false || TEST)) out[n] = w[n]; /* DELIV-20261125 未承認の向きの絵は試験表示だけ */ });
    if (!v.views && v.view === "side" && v.img) out.left = { img: v.img, img128: v.img128 };
    return out;
  }
  function arrow(g, x, y, a) {
    g.save(); g.translate(x, y); g.rotate(a * Math.PI / 180);
    g.beginPath(); g.moveTo(0, -8); g.lineTo(-5, 4); g.lineTo(0, 1.5); g.lineTo(5, 4); g.closePath();
    g.fillStyle = "#ffffff"; g.fill(); g.strokeStyle = "rgba(0,0,0,.8)"; g.lineWidth = 1.2; g.stroke(); g.restore();
  }
  // 航空機を描く。描いたら true。合う向きの絵が無いときは false（今までの図形が、正しい向きに描く）
  function drawAircraft(g, x, y, k, raw, len) {
    k = k || {};
    var id = k.hex || k.callsign || "", h = headingOf(k, raw);
    if (!h) { LASTAIR = { id: id, kind: "unknown", drawn: false }; return false; }   // 方向不明：向きの分かる絵は使わない
    var a = (((h.d - mapBearing()) % 360) + 360) % 360, pre = k.ground ? "ground_" : "", cs = candidates("aircraft", k);
    for (var i = 0; i < cs.length; i++) {
      var v = cs[i][0], vw = airViews(v), pick = null, kind = null;
      if (vw[pre + "top"]) { pick = vw[pre + "top"]; kind = "top"; }   // 真上の絵を優先
      else {
        var s = Math.sin(a * Math.PI / 180), want = (Math.abs(s) < 0.17 && SIDE[id]) ? SIDE[id] : (s >= 0 ? "right" : "left");
        if (false && vw[pre + want]) { pick = vw[pre + want]; kind = want; }   // TOPONLY-20261130 横から見た絵は地図で使わない   // HEADLAND-20261130 飛んでいる機体に横から見た絵は使わない（真上の絵を進む向きへ回す。無ければ共通の真上の絵）
      }
      if (!pick) continue;   // この絵には必要な向きが無い（反転して使うことはしない）
      var D = Math.max(28, Math.min(1200, len * 2.4)), px = D * (window.devicePixelRatio || 1);   // ZOOMGROW-20261220 前は150pxで止まり、寄ると地図に対して小さくなっていた（大きさの上限は planeBase 側で画面に合わせる）
      var el = (px <= 128 && pick.img128) ? (image(pick.img128) || image(pick.img)) : image(pick.img);
      if (!el) continue;
      g.save(); g.translate(x, y);   
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
      var W, H;
      if (kind === "top") {   // 真上の絵：機首が上の絵を、画面上の進む向きへ回す
        var m = Math.max(el.naturalWidth, el.naturalHeight), sc = D * 0.8 / m; W = el.naturalWidth * sc; H = el.naturalHeight * sc;
        g.rotate(a * Math.PI / 180); g.drawImage(el, -W / 2, -H / 2, W, H); g.restore();
      } else {   // 横から見た絵：機首が進む側を向いた絵を回さずに置き、正確な向きは白い矢印で示す
        W = D; H = W * el.naturalHeight / el.naturalWidth; g.drawImage(el, -W / 2, -H / 2, W, H); g.restore();
        arrow(g, x + W / 2 + 3, y - H / 2 - 3, a);
        if (id) SIDE[id] = kind;
      }
      LASTAIR = { id: id, kind: pre + kind, angle: a, heading: h.d, src: h.src, entry: v.id, img: el.src, how: cs[i][1], drawn: true };
      return true;
    }
    LASTAIR = { id: id, kind: "none", angle: a, heading: h.d, src: h.src, drawn: false };
    return false;
  }

  // 上から見た絵（飛行機・船）を、向きに合わせて回して描く。描いたら true
  function drawTop(g, x, y, mode, k, deg, len, on) {
    if (mode === "aircraft") return drawAircraft(g, x, y, k, deg, len);   // AIR3DIR-20261125
    var r = resolve(mode, k, false);
    if (!r) return false;
    if (r.entry && r.entry.view === "side") {   // 横から見た絵（船）：回さず左向きのまま描き、進む向きは白い矢印で示す
      return false;   // TOPONLY-20261130 船も横から見た絵は使わない（真上の絵を船首の向きへ回す）
      var W = Math.max(28, Math.min(150, len * 2.4)), px = W * (window.devicePixelRatio || 1), im = (px <= 128 && r.small) ? r.small : r.el, H = W * im.naturalHeight / im.naturalWidth;
      g.save(); g.translate(x, y); g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 3; g.shadowOffsetX = 1; g.shadowOffsetY = 1;
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(im, -W / 2, -H / 2, W, H); g.restore();
      arrow(g, x + W / 2 + 3, y - H / 2 - 3, deg || 0);
      return true;
    }
    var L = len * (r.scale || 1), Wd = L * r.el.naturalWidth / r.el.naturalHeight;
    g.save(); g.translate(x, y); g.rotate(((deg || 0) + (r.facesUp ? 0 : 90)) * Math.PI / 180);
    g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 3; g.shadowOffsetX = 2; g.shadowOffsetY = 2;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.drawImage(r.el, -Wd / 2, -L / 2, Wd, L);
    g.restore();
    return true;
  }
  // 横から見た絵（バス・電車）。使える専用画像があれば { el, facesRight, baseW, baseZ } を返す
  function side(mode, k) { return resolve(mode, k, modeDef(mode).builtin ? false : undefined); }
  function describe(mode, k) { var r = resolve(mode, k, true); return r ? r.how + (r.entry ? "（" + (r.entry.model === "_default" ? "標準" : r.entry.model) + "）" : "") : "今までの絵"; }
  function unknownMark(g, x, y, size) {   // AIR3DIR-20261125 方向不明の機体：向きの無い丸に「?」
    var r = Math.max(5, size * 0.5);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = "rgba(120,130,150,.9)"; g.fill();
    g.lineWidth = 1.2; g.strokeStyle = "rgba(0,0,0,.8)"; g.stroke();
    g.fillStyle = "#fff"; g.font = "bold " + Math.round(r * 1.4) + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", x, y + 0.5); g.restore();
  }

  // ---- 今の飛行機・船の描き方を包む（専用画像がある機体・船だけ差し替え） ----
  function wrap() {
    var S = window.SkyShapes;
    if (!S || S.__vehWrapped) return !!S;
    S.__vehWrapped = true;
    var P = S.plane, SH = S.ship;
    if (P) S.plane = function (g, x, y, p, size, col, tsec, style) {
      try {
        if (p && typeof g === "object" && g && g.drawImage) {
          var k = { callsign: p.f, type: p.t, reg: p.r, hex: p.h, ground: !!p.g }, h = headingOf(k, p.tr);
          if (!h) { unknownMark(g, x, y, size); LASTAIR = { id: k.hex || k.callsign || "", kind: "unknown", drawn: true }; return; }   // 方向不明
          if (style !== "alt" && drawAircraft(g, x, y, k, h.d, 2 * size * 1.2)) return;
          if (h.src === "kept") { var q = {}; for (var f in p) q[f] = p[f]; q.tr = h.d; var args = Array.prototype.slice.call(arguments); args[3] = q; return P.apply(this, args); }   // 直前の向きのまま今までの図形
        }
      } catch (e) { }
      return P.apply(this, arguments);
    };
    if (SH) S.ship = function (g, x, y, s, size, tsec) {
      try {
        if (s) {
          var cls = S.shipClass ? S.shipClass(s) : "other", k = (S.SHIP && S.SHIP[cls] && S.SHIP[cls].k) || 1;
          var deg = s.hdg != null && s.hdg < 360 ? s.hdg : (s.cog || 0);
          if ((drawTop(g, x, y, "cruise", { mmsi: s.id, imo: s.imo || s.IMO || null, name: s.name, type: s.type }, deg, 2 * size * k) || drawTop(g, x, y, "ship", { mmsi: s.id, imo: s.imo || s.IMO || null, name: s.name, type: s.type }, deg, 2 * size * k))) return;
        }
      } catch (e) { }
      return SH.apply(this, arguments);
    };
    return true;
  }
  if (!wrap()) { var tries = 0, t = setInterval(function () { if (wrap() || ++tries > 40) clearInterval(t); }, 250); }

  window.SkyVehicles = {
    resolve: resolve, side: side, drawTop: drawTop, describe: describe, candidates: candidates, testMode: function () { return TEST; },
    // 2026-11-25 第4版：地図の縮尺で絵の大きさを切り替える。画面での幅（画素の細かさ込み）が128以下なら128px版、それより大きければ256px版
    elFor: function (r, w) { if (!r) return null; var px = w * (window.devicePixelRatio || 1); return (px <= 128 && r.small) ? r.small : r.el; },
    index: function () { return IDX; }, reload: load, onChange: function (f) { listeners.push(f); },
    // AIR3DIR-20261125 航空機の向き
    drawAircraft: drawAircraft, headingOf: headingOf, airViews: airViews, lastAir: function () { return LASTAIR; },
    mapBearing: mapBearing, setMapBearing: function (d) { MAPBRG = (+d || 0); redraw(); },   // 地図を回す仕組みを入れたら、その角度をここへ渡す（北が上なら0）
    _resetHeading: function () { HDG = {}; SIDE = {}; },
    _add: function (v) { extra.push(v); redraw(); },
    _remove: function (id) { extra = extra.filter(function (v) { return v.id !== id; }); redraw(); }   // 試験用：その場だけ絵を足す（ファイルは変えない）
  };
  load();
  setInterval(function () { if (!document.hidden) load(); }, 10 * 60 * 1000);   // 画像を足したら10分以内に地図にも出る
})();
