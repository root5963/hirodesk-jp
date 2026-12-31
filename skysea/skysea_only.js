// 空と海：入口の札から来たとき、その種類だけを見せる  ONLY-20261231（Hiro 12/31 18:00「これをボタンにしてリンク状態にしてください」）
//   ?show=air 飛行機／rail 電車／bus バス／lm お城と名所／eq 地震／vol 火山
// ・ほかの層（天気・波・線など）は、この見方の間だけ消す。見ている人が前に選んだ設定（localStorage）は読み替えるだけで、書きかえない
// ・下の札の「全部を見る」で、ふつうの地図に戻る。?show が無いときは何もしない
// ・このファイルは、層のファイルより先に読む（index.html の地図の本体のすぐ前）
(function () {
  "use strict";
  var EN = window.HD_LANG_PAGE === "en", K = (/[?&]show=(air|rail|bus|lm|eq|vol)(&|$)/.exec(location.search) || [])[1];
  if (!K) return;
  var NAME = { air: ["飛行機", "planes"], rail: ["電車", "trains"], bus: ["バス", "buses"], lm: ["お城と名所", "castles and sights"], eq: ["地震", "earthquakes"], vol: ["火山", "volcanoes"] }[K];
  var bo = K === "eq" || K === "vol", V = {
    skyseaRail: K === "rail" ? "1" : "0", skyseaBus: K === "bus" ? "1" : "0", skyseaCityBus: K === "bus" ? "1" : "0", skyseaLm: K === "lm" ? "1" : "0",
    skyseaBousaiPanel: bo ? "1" : "0", skyseaGuide: K === "air" ? "1" : "0", skyseaPlaces: "1", skyseaMode: "both",
    skyseaWx: "0", skyseaTenki: "0", skyseaWave: "0", skyseaWavePub1: "1", skyseaUsten: "0", skyseaJmaRain: "0", skyseaJmaCloud: "0", skyseaAprs: "0", skyseaZones: "0", skyseaEez: "0",
    skyseaInat: "0", skyseaMed: "0", skyseaDaichi: "{}", skyseaDaichiPanel: "0", skyseaHazard: "{}", skyseaHazardPanel: "0", skyseaView: null
  };
  try {
    var P = Storage.prototype, get = P.getItem, set = P.setItem, L = window.localStorage;
    P.getItem = function (k) { return this === L && Object.prototype.hasOwnProperty.call(V, k) ? V[k] : get.apply(this, arguments); };
    P.setItem = function (k, v) { if (this === L && Object.prototype.hasOwnProperty.call(V, k)) { V[k] = String(v); return; } return set.apply(this, arguments); };
  } catch (e) { }
  window.SkyOnly = { k: K, air: K === "air", eq: K !== "vol", vol: K !== "eq" };
  function bar() {
    var s = document.createElement("style"), d = document.createElement("div"), u = new URL(location.href); u.searchParams.delete("show"); u.hash = "";
    s.textContent = "#onlyBar{position:fixed;left:50%;bottom:calc(var(--at-h,40px) + 14px);transform:translateX(-50%);z-index:5;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:6px 6px 6px 16px;border-radius:999px;background:#fff;color:#12283d;font:700 15px 'Noto Sans JP','Yu Gothic UI','Hiragino Sans',system-ui,sans-serif;white-space:nowrap;box-shadow:0 3px 14px rgba(0,0,0,.5)}" +
      "#onlyBar a{display:flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;background:#BC4F08;color:#fff;text-decoration:none}#onlyBar a:focus-visible{outline:3px solid #FFD25E;outline-offset:2px}" +
      "@media(max-width:759px){#onlyBar{bottom:calc(70px + env(safe-area-inset-bottom,0px));font-size:14px}#onlyBar a{padding:0 13px}#crowdLeg{display:none!important}}";
    document.head.appendChild(s); d.id = "onlyBar"; d.setAttribute("data-mobfold-skip", "1");
    var t = document.createElement("span"), a = document.createElement("a");
    t.textContent = EN ? "Only " + NAME[1] : NAME[0] + "だけを表示中"; a.href = u.href; a.textContent = EN ? "Show all" : "全部を見る";
    d.appendChild(t); d.appendChild(a); document.body.appendChild(d);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bar); else bar();
  if (bo) window.addEventListener("load", function () { setTimeout(function () { try { window.SkyBousai.open(K === "eq" ? "quake" : "volc"); } catch (e) { } }, 700); });
})();
