// ① 航空会社の絵
//   ・これまで航空会社の絵は /hub/sorakai の画面だけで使われ、空と海の地図には出ていなかった
//   ・見分け方：便名の頭3文字（会社コード）＋機種コード（B789 など）が両方合う機体だけ、その絵に差し替える
//     会社だけ合って機種が違う絵は使わない（違う機種の絵を出すと間違いになるため）
//   ・一覧は sat_art/airline_art.json（_airline_art_20261130.py が aircraft_map.json と aircraft/ の絵から作る）
// ② 世界の飛行機に機種を付ける
//   ・世界の飛行機（/api/sky/world）は機種が空。data/world_types.json（world_types.py が無料の機体台帳から15分ごとに作る）で補う
//   ・機種が付くので、世界のどこでも ①の絵と、プライベートジェットの絵（skysea_art910.js）が当たるようになる
// ③ 自家用ジェット（ビジネスジェット）の見分け
//   ・機種コードがビジネスジェットの一覧にある機体、または貸し切り会社（NetJets など）の便名の機体
//   ・右のボタン「自家用機」で、金色の輪を付けて目立たせる（押すたびに 入／切。最初は入）
// ・vehicles/ のファイルは変えない。SkyVehicles に候補を足し、飛行機を描く所を外から包むだけ
// ・地上にいる機体・向きの分からない機体・絵が読めない機体は、今までの描き方のまま
// ・止めたいとき：skysea.html の <script src="sat_art/skysea_airline910.js"> の1行を消す
(function () {
  "use strict";
  var BASE = (function () { var s = document.currentScript && document.currentScript.src || ""; return s ? s.replace(/[^\/]*(\?.*)?$/, "") : "sat_art/"; })();
  var MAP = {}, n = 0, drawn = 0, seen = {}, t1 = 0, t2 = 0, wrapped = false;
  var TYPES = {}, typesN = 0, filled = {}, bizSeen = {}, bizOn = true, btn = null;
  try { bizOn = localStorage.getItem("skyseaBiz") !== "0"; } catch (e) { }
  // ビジネスジェットの機種コード（ICAO）。ガルフストリーム・ボンバルディア・ダッソー・セスナ サイテーション・エンブラエル・リアジェット・ホーカー・ホンダ・ピラタス・シーラスほか
  var BZ = {};
  ("GLF2 GLF3 GLF4 GLF5 GLF6 GA5C GA6C GA7C GA8C G150 G280 GALX ASTR GLEX GL5T GL6T GL7T GL8T CL30 CL35 CL60 FA10 FA20 FA50 F900 F2TH FA6X FA7X FA8X " +
   "C500 C501 C510 C525 C25A C25B C25C C25M C550 C551 C55B C560 C56X C650 C680 C68A C700 C750 E50P E55P E545 E550 E35L E135 LJ24 LJ25 LJ31 LJ35 LJ40 LJ45 LJ55 LJ60 LJ70 LJ75 " +
   "H25A H25B H25C HA4T BE40 PRM1 HDJT PC24 SF50 EA50 MU30 WW24 SBR1 SBR2 J328 BBJ").split(" ").forEach(function (k) { BZ[k] = 1; });
  var CHARTER = { EJA: "NetJets", NJE: "NetJets Europe", VJT: "VistaJet", LXJ: "Flexjet", EJM: "Executive Jet Management", XOJ: "XO" };
  function isBiz(p) {
    if (!p) return false;
    if (p.t && BZ[p.t]) return true;
    var f = String(p.f || "").toUpperCase();
    return /^[A-Z]{3}\d/.test(f) && !!CHARTER[f.slice(0, 3)];
  }
  function add(j) {
    if (!window.SkyVehicles || !SkyVehicles._add) { if (t1++ < 80) setTimeout(function () { add(j); }, 500); return; }
    (j.items || []).forEach(function (it) {
      if (!it.op || !it.type) return;
      var kk = it.op + "|" + it.type;
      if (MAP[kk]) return;
      var views = {}, first = null;
      ["left", "right", "top"].forEach(function (v) {
        var w = it.views && it.views[v];
        if (!w || !w.img) return;
        views[v] = { img: BASE + w.img, img128: w.img128 ? BASE + w.img128 : null };
        if (!first && v !== "top") first = views[v];
      });
      first = first || views.top;
      if (!first) return;
      MAP[kk] = it.name; n++;
      SkyVehicles._add({
        id: "air910_" + it.id, mode: "aircraft", operator: null, operator_name: it.op, model: it.name,
        img: first.img, img128: first.img128, views: views, match: { type: [kk] }, requireOperator: false,
        approved: true, exists: true, livery: false, gear: "up", src: "art910", facesRight: false, noFlip: true
      });
    });
  }
  function ring(g, x, y, size) {
    var r = Math.max(10, size * 1.7);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.lineWidth = 4; g.strokeStyle = "rgba(0,0,0,.65)"; g.stroke();
    g.lineWidth = 2.2; g.strokeStyle = "#ffd24a"; g.stroke(); g.restore();
  }
  function wrap() {
    var S = window.SkyShapes;
    if (!S || !S.plane || !S.__vehWrapped) { if (t2++ < 160) setTimeout(wrap, 500); return; }
    if (S.__air910) return;
    S.__air910 = true; wrapped = true;
    var P = S.plane;
    S.plane = function (g, x, y, p, size, col, tsec, style) {
      var done = false, canvas = p && g && typeof g === "object" && g.drawImage;
      try {
        if (canvas) {
          if (!p.t && p.h && TYPES[p.h]) { p.t = TYPES[p.h]; filled[p.h] = 1; }   // ② 世界の飛行機に機種を付ける
          if (style !== "alt" && p.f && p.t && !p.g) {
            var f = String(p.f).toUpperCase();
            if (/^[A-Z]{3}\d/.test(f)) {
              var kk = f.slice(0, 3) + "|" + p.t;
              if (MAP[kk]) {
                var k = { callsign: p.f, type: kk, reg: p.r, hex: p.h, ground: false }, h = SkyVehicles.headingOf(k, p.tr);
                if (h && SkyVehicles.drawAircraft(g, x, y, k, h.d, 2 * size * 1.2)) { drawn++; seen[p.h || f] = kk; done = true; }
              }
            }
          }
        }
      } catch (e) { }
      var r = done ? undefined : P.apply(this, arguments);
      try { if (canvas && isBiz(p)) { bizSeen[p.h || p.f] = p.t || "?"; if (bizOn) ring(g, x, y, size); } } catch (e) { }
      return r;
    };
  }
  function count(o) { var u = 0, k; for (k in o) u++; return u; }
  function paintBtn() {
    if (!btn) return;
    btn.textContent = "自家用機：" + (bizOn ? "入" : "切");
    btn.title = "自家用ジェット（ビジネスジェット）に金色の輪を付けて目立たせる。いま画面に出たのは " + count(bizSeen) + " 機。機種は無料の機体台帳で調べています（持ち主までは出しません）";
    try { if (window.SkyCore && SkyCore.zbSet) SkyCore.zbSet(btn, bizOn); else btn.className = bizOn ? "on" : "off"; } catch (e) { }
  }
  function addUi() {
    var zb = document.querySelector(".zb");
    if (!zb) { setTimeout(addUi, 800); return; }
    if (btn) return;
    btn = document.createElement("button"); btn.type = "button"; btn.id = "bizB";
    btn.onclick = function () { bizOn = !bizOn; try { localStorage.setItem("skyseaBiz", bizOn ? "1" : "0"); } catch (e) { } paintBtn(); try { SkyCore.redraw(); } catch (e) { } };
    zb.appendChild(btn); paintBtn();
    setInterval(function () { bizSeen = {}; setTimeout(paintBtn, 3000); }, 30000);   // 30秒ごとに数え直す
  }
  function loadTypes() {
    fetch(BASE + "../data/world_types.json?t=" + Math.floor(Date.now() / 300000), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { TYPES = j.types || {}; typesN = j.n || count(TYPES); try { SkyCore.redraw(); } catch (e) { } }).catch(function () { });
  }
  window.SkyAirline910 = {
    state: function () { return { items: n, wrapped: wrapped, drawn: drawn, planes: count(seen), types: typesN, filled: count(filled), biz: count(bizSeen), bizOn: bizOn }; },
    nameOf: function (f, t) { return MAP[String(f || "").toUpperCase().slice(0, 3) + "|" + t] || null; },
    isBiz: isBiz
  };
  wrap();
  fetch(BASE + "airline_art.json?t=" + Math.floor(Date.now() / 600000), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(add).catch(function () { });
  loadTypes(); setInterval(function () { if (!document.hidden) loadTypes(); }, 5 * 60 * 1000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addUi); else addUi();
})();
