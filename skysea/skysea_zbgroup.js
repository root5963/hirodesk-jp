// ・ボタンそのものは動かすだけ（中身・働きは変えない）。あとから足されたボタンも自動で振り分ける
// ・「人工衛星」は、もう一つの空と海（/hub/sorakai）にだけ残っている画面への入口（地図への移植がすむまで）
//   「ボタンの順番が使いやすいか考えて」→ PC・iPad：右下に「場所・地図」の台、その上に2列のボタン（上の帯の下から始まり、
//   入りきらない分は列の中で送る）。列の中は「空・鉄道・道路・海・無線と自分」「天気と海・防災・宇宙・くらし」の小見出しで、
//   よく使うものを上に。携帯（幅600以下）は今までどおり。前の形は skysea_zbgroup.before-fitscale-20261215.js
(function () {
  "use strict";
  var MAP = ["zi", "zo", "goJ", "goT", "goW", "placeB", "dayB", "crispB"];
  var SKY_G = [   // FITSCALE-20261215 3列にして、PCでは全部が送らずに見えるように
    ["飛行機", ["intlB", "wrB", "bizB", "zoneB", "guideB"]],
    ["船", ["seaB", "portB"]],
    ["宇宙", ["satOldB", "jaxaB"]]];
  var RIDE_G = [
    ["鉄道", ["railB", "trainNearB", "fukugenB", "sampleB"]],
    ["道路", ["busB", "cityBusB", "roadB", "roadNetB", "noritsuB"]],
    ["無線・自分", ["aprsB", "digiB", "gpsB"]]];
  var NATURE_G = [
    ["天気・海", ["wxB", "daichiB", "eezB", "msilB", "fishB", "fishLegB"]],
    ["防災", ["bousaiB", "hazB", "riskB", "taifuB"]],
    ["くらし・名所", ["kurashiB", "keikiB", "medB", "p3dB", "landmarkB"]]];
  function ids(gs) { var a = []; gs.forEach(function (g) { a = a.concat(g[1]); }); return a; }
  var SKY = ids(SKY_G), RIDE = ids(RIDE_G), NATURE = ids(NATURE_G);
  var zb = null, bar = null, cols = null, cS = null, cR = null, cN = null, busy = false;
  function css() {
    if (document.getElementById("zbgCss")) return;
    var s = document.createElement("style"); s.id = "zbgCss";
    s.textContent = ".zb .zbg-cols{display:flex;gap:6px;align-items:flex-start}" +
      ".zb .zbg-col{display:flex;flex-direction:column;gap:4px;flex:0 0 auto;min-width:0}" +
      ".zbg-h{font:700 12px 'Yu Gothic UI','Hiragino Sans',sans-serif;color:#9fd0ff;text-align:center;padding:2px 0 1px;border-bottom:1px solid #33506b;letter-spacing:.05em}" +
      ".zbg-h.n{color:#a8e6a1;border-bottom-color:#3d6b45}" +
      ".zbg-s{font:600 11px 'Yu Gothic UI','Hiragino Sans',sans-serif;color:#8ea2ba;padding:3px 2px 0;margin-top:1px;border-top:1px dashed #33435a;letter-spacing:.04em}" +
      ".zbg-h+.zbg-s{border-top:0;margin-top:0;padding-top:0}" +
      ".zb .zbg-col button{min-width:0!important;white-space:nowrap}" +
      "@media(min-width:601px){.zb .zbg-col button{padding:3px 7px!important;font-size:14px!important}}" +
      "#zbMap{position:fixed;display:flex;flex-direction:column;gap:5px;padding:6px;border-radius:12px;background:rgba(14,20,30,.9);border:1px solid #2c3a4a;box-sizing:border-box}" +
      "#zbMap .zbg-h{color:#cfd9e6;border-bottom-color:#3a465c}" +
      "#zbMap .r,#zbMap .rr{display:flex;gap:5px;flex-wrap:wrap}#zbMap .rr button{font-size:13px;padding:4px 6px}" +
      "#zbMap button{all:unset;cursor:pointer;flex:1 1 auto;text-align:center;padding:5px 8px;border-radius:10px;background:#1b2332;border:1px solid #3a465c;color:#fff;font:700 14px 'Yu Gothic UI','Hiragino Sans',sans-serif;white-space:nowrap}" +
      "#zbMap button:hover{background:#27324a}#zbMap button:focus-visible{outline:2px solid #6ea8fe}" +
      "#zbMap button.on{background:#c2410c;border-color:#fdba74}#zbMap button.on:hover{background:#ea580c}" +
      "#zbMap button.off{background:#0b0f16;border-color:#232c3a;color:#6b7686}#zbMap button.off:hover{background:#151c28;color:#9aa5b5}" +
      "@media(max-width:600px){.zb .zbg-col button,#zbMap button{font-size:13px!important;padding:5px 4px!important}}";
    document.head.appendChild(s);
  }
  function mk(cls, txt) { var d = document.createElement("div"); d.className = cls; if (txt) d.textContent = txt; return d; }
  function build() {
    zb = document.querySelector(".zb"); if (!zb) return false;
    if (zb.querySelector(".zbg-cols")) return true;
    css();
    cols = mk("zbg-cols");
    cS = mk("zbg-col"); cS.appendChild(mk("zbg-h", "空・海")); cR = mk("zbg-col"); cR.appendChild(mk("zbg-h", "陸")); cN = mk("zbg-col"); cN.appendChild(mk("zbg-h n", "自然・くらし"));
    cols.appendChild(cS); cols.appendChild(cR); cols.appendChild(cN);
    zb.insertBefore(cols, zb.firstChild);
    bar = document.createElement("div"); bar.id = "zbMap"; bar.appendChild(mk("zbg-h", "場所・地図"));
    bar.appendChild(mk("r")); bar.appendChild(mk("r")); bar.appendChild(mk("r"));
    try { bar.style.zIndex = getComputedStyle(zb).zIndex; } catch (e) { }
    var rg = mk("rr"), REG = [["アジア", 25, 105, 3.9], ["中東", 27, 47, 4.8], ["ヨーロッパ", 50, 12, 4.5], ["アフリカ", 2, 20, 3.8], ["アメリカ", 40, -98, 4.3], ["南アメリカ", -15, -60, 3.8], ["オーストラリア", -27, 134, 4.4]];
    REG.forEach(function (r) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = r[0]; b.title = r[0] + " へすぐ移る";
      b.onclick = function () { try { window.SkyCore.setView(r[1], r[2], r[3]); window.SkyCore.redraw(); } catch (e) { } };
      rg.appendChild(b);
    });
    bar.insertBefore(rg, bar.querySelectorAll(".r")[2]);
    document.body.appendChild(bar);
    var so = document.createElement("button"); so.type = "button"; so.id = "satOldB"; so.textContent = "人工衛星"; so.title = "人工衛星の画面（もう一つの空と海）を別の窓で開く";
    so.onclick = function () { window.open("/hub/sorakai", "_blank"); };
    zb.appendChild(so);
    var nb = document.createElement("button"); nb.type = "button"; nb.id = "noritsuB"; nb.textContent = "乗りつぎ予報"; nb.title = "コンテストに出す作品の、家の中で見るだけの版を別の窓で開く";
    nb.onclick = function () { window.open("/p/noritsugi/index.html", "_blank"); };
    zb.appendChild(nb);
    return true;
  }
  function order(col, groups) {   // 小見出しごとに並べ直す。知らないボタンは「ほか」へ
    [].slice.call(col.querySelectorAll(".zbg-s")).forEach(function (x) { x.parentNode.removeChild(x); });
    var known = ids(groups);
    var unk = [].filter.call(col.children, function (c) { return c.tagName === "BUTTON" && known.indexOf(c.id) < 0; });
    groups.forEach(function (gr) {
      var first = true;
      gr[1].forEach(function (id) { var b = document.getElementById(id); if (b && b.parentNode === col) { if (first) { col.appendChild(mk("zbg-s", gr[0])); first = false; } col.appendChild(b); } });
    });
    if (unk.length) { col.appendChild(mk("zbg-s", "ほか")); unk.forEach(function (b) { col.appendChild(b); }); }
  }
  function navH() { try { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hd-nav-h")) || 0; } catch (e) { return 0; } }
  function place() {
    if (!bar || !zb) return;
    var ih = window.innerHeight, iw = window.innerWidth, tl = document.getElementById("trafficLink");
    // EDGECUT-20261213 携帯（幅600以下）では、場所の台を「操作・表示」の中、ボタンの列のすぐ下に普通に並べる
    if (iw <= 600) {
      if (bar.parentNode !== zb.parentNode || bar.previousSibling !== zb) zb.parentNode.insertBefore(bar, zb.nextSibling);
      bar.style.position = "static"; bar.style.top = ""; bar.style.bottom = ""; bar.style.right = ""; bar.style.width = "auto"; bar.style.margin = "8px 0 0"; bar.style.display = "";
      zb.style.top = ""; zb.style.maxHeight = ""; zb.style.bottom = "";
      if (tl) { tl.style.right = ""; tl.style.bottom = ""; }
      return;
    }
    if (bar.parentNode !== document.body) document.body.appendChild(bar);
    bar.style.position = ""; bar.style.margin = ""; bar.style.top = "";
    var r = zb.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) { bar.style.display = "none"; return; }
    bar.style.display = "";
    // FITSCALE-20261215 場所・地図の台は右下（出典の帯の上）、ボタンの2列はその上。上の帯の下から始める
    var at = document.getElementById("attr"), aTop = at ? at.getBoundingClientRect().top : ih;
    if (!(aTop > ih * 0.5 && aTop <= ih)) aTop = ih;
    var bBot = Math.round(ih - aTop + 8), zw = Math.ceil(r.width), bw = Math.max(zw, 290);
    bar.style.right = "10px"; bar.style.bottom = bBot + "px"; bar.style.width = bw + "px";
    var bTop = ih - bBot - bar.offsetHeight, top = Math.round(navH() + 8);
    zb.style.top = top + "px"; zb.style.bottom = "auto"; zb.style.right = "10px";
    zb.style.maxHeight = Math.max(160, Math.round(bTop - 8 - top)) + "px";
    if (tl) { tl.style.right = (bw + 20) + "px"; tl.style.bottom = bBot + "px"; }
  }
  function sort() {
    if (busy || !build()) return; busy = true;
    try {
      var loose = [].filter.call(zb.children, function (c) { return c.tagName === "BUTTON"; }), rows = bar.querySelectorAll(".r");
      loose.forEach(function (b) {
        var i = MAP.indexOf(b.id);
        if (i >= 0) rows[i < 2 ? 0 : i < 5 ? 1 : 2].appendChild(b);
        else if (SKY.indexOf(b.id) >= 0) cS.appendChild(b);
        else if (RIDE.indexOf(b.id) >= 0) cR.appendChild(b);
        else if (NATURE.indexOf(b.id) >= 0) cN.appendChild(b);
        else [cS, cR, cN].sort(function (a, c) { return a.querySelectorAll("button").length - c.querySelectorAll("button").length; })[0].appendChild(b);   // 新しく足されたボタンは短い列へ
      });
      if (loose.length) {
        MAP.forEach(function (id, i) { var b = document.getElementById(id), rw = rows[i < 2 ? 0 : i < 5 ? 1 : 2]; if (b && b.parentNode === rw) rw.appendChild(b); });
        order(cS, SKY_G); order(cR, RIDE_G); order(cN, NATURE_G);
        try { window.dispatchEvent(new Event("resize")); } catch (e) { }
      }
      place();
    } finally { busy = false; }
  }
  function start() {
    sort();
    if (zb && window.MutationObserver) new MutationObserver(function () { sort(); }).observe(zb, { childList: true });
    window.addEventListener("resize", place); setInterval(place, 1500);
  }
  setTimeout(start, 400); setTimeout(sort, 1500); setTimeout(sort, 4000);
  window.SkyZbGroup = { sort: sort, place: place };
})();
