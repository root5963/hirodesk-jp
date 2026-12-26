// ・家の中用の帯（panel_hub/nav.js）の代わりに、これだけを各ページの先頭で読む。
// ・出すのは「⌂ タイトルに戻る」と、用語の説明があるページの「？ 用語」だけ。家の操作ボタンは一切出さない。
// ・地域：入口のページでえらんだ都道府県（localStorage「hd_place」／sessionStorage「hd_place_now」）を読み、
//   県庁所在地の緯度・経度を window.HD_PUB_PLACE に入れる。えらんでいなければ東京都。
// ・このファイルは build_public.py が pub_nav.js に組み立てる（後ろに携帯向けの「引き出し」を足す）。直すときはこちらを直す。
(function () {
  "use strict";
  if (window.HD_PUB_PLACE) return;
  var CAP = {
    "Hokkaido": [43.0642, 141.3469, "Sapporo"], "Aomori": [40.8244, 140.7400, "Aomori"], "Iwate": [39.7036, 141.1527, "Morioka"],
    "Miyagi": [38.2688, 140.8721, "Sendai"], "Akita": [39.7186, 140.1024, "Akita"], "Yamagata": [38.2404, 140.3633, "Yamagata"],
    "Fukushima": [37.7503, 140.4676, "Fukushima"], "Ibaraki": [36.3418, 140.4468, "Mito"], "Tochigi": [36.5658, 139.8836, "Utsunomiya"],
    "Gunma": [36.3907, 139.0604, "Maebashi"], "Saitama": [35.8570, 139.6489, "Saitama"], "Chiba": [35.6047, 140.1233, "Chiba"],
    "Tokyo": [35.6895, 139.6917, "Shinjuku"], "Kanagawa": [35.4478, 139.6425, "Yokohama"], "Niigata": [37.9026, 139.0236, "Niigata"],
    "Toyama": [36.6953, 137.2113, "Toyama"], "Ishikawa": [36.5947, 136.6256, "Kanazawa"], "Fukui": [36.0652, 136.2216, "Fukui"],
    "Yamanashi": [35.6642, 138.5684, "Kofu"], "Nagano": [36.6513, 138.1810, "Nagano"], "Gifu": [35.3912, 136.7223, "Gifu"],
    "Shizuoka": [34.9769, 138.3831, "Shizuoka"], "Aichi": [35.1802, 136.9066, "Nagoya"], "Mie": [34.7303, 136.5086, "Tsu"],
    "Shiga": [35.0045, 135.8686, "Otsu"], "Kyoto": [35.0214, 135.7556, "Kyoto"], "Osaka": [34.6863, 135.5200, "Osaka"],
    "Hyogo": [34.6913, 135.1830, "Kobe"], "Nara": [34.6851, 135.8329, "Nara"], "Wakayama": [34.2260, 135.1675, "Wakayama"],
    "Tottori": [35.5039, 134.2377, "Tottori"], "Shimane": [35.4723, 133.0505, "Matsue"], "Okayama": [34.6618, 133.9344, "Okayama"],
    "Hiroshima": [34.3966, 132.4596, "Hiroshima"], "Yamaguchi": [34.1859, 131.4714, "Yamaguchi"], "Tokushima": [34.0658, 134.5593, "Tokushima"],
    "Kagawa": [34.3401, 134.0434, "Takamatsu"], "Ehime": [33.8416, 132.7657, "Matsuyama"], "Kochi": [33.5597, 133.5311, "Kochi"],
    "Fukuoka": [33.6064, 130.4181, "Fukuoka"], "Saga": [33.2494, 130.2988, "Saga"], "Nagasaki": [32.7448, 129.8737, "Nagasaki"],
    "Kumamoto": [32.7898, 130.7417, "Kumamoto"], "Oita": [33.2382, 131.6126, "Oita"], "Miyazaki": [31.9111, 131.4239, "Miyazaki"],
    "Kagoshima": [31.5602, 130.5581, "Kagoshima"], "Okinawa": [26.2124, 127.6809, "Naha"]
  };
  var pref = "", chosen = true;
  try {
    var s = JSON.parse(localStorage.getItem("hd_place") || "null");
    if (s && s.pref) pref = s.pref; else pref = sessionStorage.getItem("hd_place_now") || "";
  } catch (e) { }
  if (!CAP[pref]) { pref = "Tokyo"; chosen = false; }
  var c = CAP[pref];
  window.HD_PUB_PLACE = { pref: pref, city: c[2], lat: c[0], lon: c[1], chosen: chosen, label: pref + " (" + c[2] + ")" };
  window.__hubNavExplainBtn = true;   // 用語ボタンはここで出すので、explain_kit.js 自前の左下ボタンは出させない

  function ui() {
    if (window.__hdPubUi || !document.body) return; window.__hdPubUi = true;
    var narrow = Math.min(window.innerWidth, (window.screen && screen.width) || 9999) < 760;
    var row = !!window.HD_PUB_ROW;   // 下へ長く続くページは、上に1行ぶんの場所を取って置く（重ねない）
    var st = document.createElement("style");
    st.textContent =
      "#hdPub{display:flex;gap:8px;align-items:center;justify-content:flex-end;font:700 14px 'Yu Gothic UI','Hiragino Sans','Noto Sans JP',system-ui,sans-serif;z-index:2147483640}" +
      "#hdPub.over{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:10px}" +
      "#hdPub.row{position:static;padding:8px 10px 0}" +   // 重ねない置き方：ページの中の「くわしい説明」の窓などが、この上に出られるようにする
      "#hdPub a,#hdPub button,#hdPub span{box-sizing:border-box;white-space:nowrap;border-radius:8px;padding:6px 13px;text-decoration:none;cursor:pointer;line-height:1.3;font:inherit;box-shadow:0 2px 10px rgba(0,0,0,.35)}" +
      "#hdPub a.home{background:#a8606b;color:#fff;border:1px solid #f3c9d0}#hdPub a.home:hover{background:#bb6f7b}" +
      "#hdPub button.ex{background:#166534;color:#fff;border:1px solid #4ade80}" +
      "#hdPub select.pl{box-sizing:border-box;border-radius:8px;padding:6px 8px;line-height:1.3;font:inherit;font-weight:600;font-size:13.5px;cursor:pointer;background:#101622;color:#dfe6f5;border:1px solid #6f86b5;box-shadow:0 2px 10px rgba(0,0,0,.35);max-width:230px}" +
      "#hdPub select.pl option{background:#101622;color:#dfe6f5}" +
      "@media (max-width:759px){#hdPub a,#hdPub button,#hdPub span{padding:6px 10px;font-size:13px;border-radius:999px}#hdPub select.pl{font-size:12.5px;padding:6px 4px;max-width:132px;border-radius:999px}}" +
      "#hdBackBtn{display:none!important}" +   // 家の中用の「◀ 操作盤」（窓を閉じて操作盤へ戻る）ボタンは、お客さんには出さない
      "@media print{#hdPub{display:none}}";
    document.head.appendChild(st);
    var box = document.createElement("div"); box.id = "hdPub"; box.className = row ? "row" : "over";
    if (window.HD_PUB_USES_PLACE) {
      // 地域は、このページの中でも変えられる（北海道から沖縄まで）。えらぶと、その県の県庁所在地の空・場所で開き直す
      var pl = document.createElement("select"); pl.className = "pl"; pl.setAttribute("aria-label", "Choose an area");
      pl.title = "Change the area used on this page (calculated for the location of the prefectural capital)";
      Object.keys(CAP).forEach(function (k) {
        var o = document.createElement("option"); o.value = k; o.textContent = (narrow ? "" : "Area: ") + k + " (" + CAP[k][2] + ")";
        if (k === window.HD_PUB_PLACE.pref) o.selected = true; pl.appendChild(o);
      });
      pl.addEventListener("change", function () {
        try {
          sessionStorage.setItem("hd_place_now", pl.value);
          var f = JSON.parse(localStorage.getItem("hd_place") || "null");
          if (f && f.pref) localStorage.setItem("hd_place", JSON.stringify({ pref: pl.value, fixed: true }));   // 固定している人は、固定先も変える
        } catch (e) { }
        location.reload();
      });
      box.appendChild(pl);
    }
    if (window.HD_EXPLAIN && typeof window.HD_EXPLAIN.toggle === "function") {
      var ex = document.createElement("button"); ex.type = "button"; ex.className = "ex"; ex.textContent = "? Terms";
      ex.title = "What the words on this screen mean";
      ex.addEventListener("click", function () { window.HD_EXPLAIN.toggle(); });
      box.appendChild(ex);
    }
    var a = document.createElement("a"); a.className = "home"; a.href = window.HD_PUB_HOME || "../";
    a.textContent = narrow ? "⌂ Home" : "⌂ Back to Home"; a.title = "Go back to the front page"; a.setAttribute("aria-label", "Back to Home");
    box.appendChild(a);
    if (row) document.body.insertBefore(box, document.body.firstChild); else document.body.appendChild(box);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ui); else ui();
})();

/*MOBILEFIT-BEGIN*/
//   左下の「☰ 操作・表示」を押すと下から出てくる。もう一度押す・「閉じる」で引っこむ。PC の幅では何もしない。
(function () {
  if (window.__hdMobileFit) return; window.__hdMobileFit = true;
  var path = location.pathname;
  var RULES = [
    { re: /\/skysea\//, drawer: ["#head", ".box.zb", "#attr"], row: [".box.zb"] },
    { re: /\/stars\//, viewport: "width=device-width,initial-scale=1", drawer: ["#bar", "#foot"], wrap: ["#bar"] },
    { re: /\/earth\//, drawer: ["#info", "#fresh", "#lay", "#bar", "#sky"] },
    { re: /\/elements\//, viewport: "width=device-width,initial-scale=1" },
    { re: /\/hub\/near/, css: "@media (max-width:759px){#list{overflow-y:auto!important;grid-auto-rows:46px!important}}" },
  ];
  var rule = null; RULES.forEach(function (r) { if (r.re.test(path)) rule = r; });
  if (!rule) return;
  function narrow() { return Math.min(window.innerWidth, (window.screen && screen.width) || 9999) < 760; }
  if (rule.viewport && ((window.screen && screen.width < 760) || window.innerWidth < 760)) {
    var mv = document.querySelector('meta[name="viewport"]');
    if (!mv) { mv = document.createElement("meta"); mv.name = "viewport"; (document.head || document.documentElement).appendChild(mv); }
    mv.content = rule.viewport;
  }
  if (rule.css) { var cs0 = document.createElement("style"); cs0.textContent = rule.css; (document.head || document.documentElement).appendChild(cs0); }
  if (!rule.drawer) return;
  var sheet, btn, homes = [], on = false;
  function build() {
    if (sheet) return;
    var st = document.createElement("style");
    st.textContent =
      "#hdmBtn{position:fixed;right:10px;bottom:12px;z-index:2147483000;font:700 15px 'Yu Gothic UI','Hiragino Sans',sans-serif;padding:11px 16px;border-radius:999px;border:1px solid #5b6b80;background:#18212ccc;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}" +
      "#hdmSheet{position:fixed;left:0;right:0;bottom:0;max-height:74vh;overflow:auto;-webkit-overflow-scrolling:touch;z-index:2147482999;background:#0e1319f2;border-top:1px solid #3a4656;border-radius:16px 16px 0 0;padding:8px 10px 64px;box-sizing:border-box;display:none;box-shadow:0 -10px 30px rgba(0,0,0,.6)}" +
      "#hdmSheet.open{display:block}" +
      "#hdmSheet>.hdm-top{position:sticky;top:-8px;display:flex;justify-content:space-between;align-items:center;padding:8px 2px;margin:-8px 0 6px;background:#0e1319;color:#9fb0c5;font:700 13px 'Yu Gothic UI',sans-serif;z-index:5}" +
      "#hdmSheet>.hdm-top button{font:700 14px 'Yu Gothic UI',sans-serif;padding:8px 16px;border-radius:10px;border:1px solid #5b6b80;background:#223040;color:#fff}" +
      ".hdm-in{position:static!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;transform:none!important;margin:0 0 10px!important;box-sizing:border-box!important;overflow:visible!important}" +
      ".hdm-in button,.hdm-in select,.hdm-in input{font-size:15px!important;min-height:38px}" +
      ".hdm-wrap{display:flex!important;flex-wrap:wrap!important;gap:6px!important;align-items:center!important}.hdm-wrap>*{margin:0!important}" +
      ".hdm-row{display:flex!important;flex-wrap:wrap!important;gap:8px!important;flex-direction:row!important}.hdm-row>*{flex:1 1 30%!important;width:auto!important;margin:0!important}";
    document.head.appendChild(st);
    sheet = document.createElement("div"); sheet.id = "hdmSheet";
    sheet.innerHTML = "<div class='hdm-top'><span>Controls</span><button type='button'>Close</button></div>";
    sheet.querySelector("button").onclick = function () { toggle(false); };
    btn = document.createElement("button"); btn.id = "hdmBtn"; btn.type = "button"; btn.textContent = "☰ Controls";
    btn.onclick = function () { toggle(!sheet.classList.contains("open")); };
    document.body.appendChild(sheet); document.body.appendChild(btn);
  }
  function toggle(v) { sheet.classList.toggle("open", v); btn.textContent = v ? "✕ Close" : "☰ Controls"; }
  function apply() {
    var want = narrow();
    if (want === on && (!want || homes.length)) { if (want) grab(); return; }
    on = want;
    if (want) { build(); btn.style.display = ""; grab(); }
    else if (sheet) {   // PC の幅に戻ったら元の場所へ返す
      homes.forEach(function (h) { h.el.classList.remove("hdm-in", "hdm-row", "hdm-wrap"); try { h.parent.insertBefore(h.el, h.next && h.next.parentNode === h.parent ? h.next : null); } catch (e) { } });
      homes = []; toggle(false); btn.style.display = "none";
    }
  }
  function grab() {
    rule.drawer.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
        if (el.classList.contains("hdm-in") || el.closest("#hdmSheet")) return;
        homes.push({ el: el, parent: el.parentNode, next: el.nextSibling });
        el.classList.add("hdm-in");
        if (rule.row && rule.row.some(function (r) { return el.matches(r); })) el.classList.add("hdm-row");
        if (rule.wrap && rule.wrap.some(function (r) { return el.matches(r); })) el.classList.add("hdm-wrap");
        sheet.appendChild(el);
      });
    });
  }
  function start() { apply(); setTimeout(apply, 800); setTimeout(apply, 2500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(apply, 200); });
})();
/*MOBILEFIT-END*/
