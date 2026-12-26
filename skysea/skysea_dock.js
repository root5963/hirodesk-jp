//            できなかったら横に並べて。上から下までの状態で見られるように」
//   1 「空と海」「陸路」と、左下に散らばっていた層の箱（世界の船と航路・世界の路線図・国際線・海の境目・現在地のまわり など）を
//     左上の1つの列に、上から下へ1つ1行で並べる
//   2 はじめは畳んだ状態。開けるのは1度に1つ（ほかは自動で畳む）。開け閉めの状態は覚える
//   3 下まで来て入りきらないときは、右の列へ続ける（送り＝スクロールは出さない）
(function () {
  "use strict";
  if (window.SkyDock) return;
  var BOXES = ["seaBox", "wrBox", "intlBox", "portBox", "hazBox", "fishBox", "fishLeg", "eezBox", "daichiBox", "bousaiBox", "kurashiBox", "keikiBox", "medBox", "jaxaBox", "trainNearB"];
  var KEY = "skyDockOpen", head, lay;
  function css() {
    if (document.getElementById("skyDockCss")) return;
    var s = document.createElement("style"); s.id = "skyDockCss";
    s.textContent =
      "#head{flex-direction:column!important;flex-wrap:wrap!important;align-content:flex-start!important;align-items:flex-start!important;gap:6px 8px!important;max-height:calc(100vh - 90px)!important;overflow:visible!important}" +
      "#head details.sec,#head details.sec:not([open]){width:340px!important}" +
      "#head details.sec[open]{max-height:calc(100vh - 100px);overflow:hidden}" +
      "#head details.sec[open] .secIn{max-height:calc(100vh - 170px);overflow:hidden}" +
      "#head>.dk-item{pointer-events:auto;position:static!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;" +
      "width:340px!important;max-width:340px!important;max-height:calc(100vh - 110px)!important;box-sizing:border-box!important;margin:0!important;z-index:auto!important;box-shadow:0 2px 10px rgba(0,0,0,.45)!important}";
    document.head.appendChild(s);
  }
  function saved() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function save(v) { try { localStorage.setItem(KEY, v || ""); } catch (e) { } }
  // 開けるのは1度に1つ
  function wire() {
    var secs = head.querySelectorAll("details.sec");
    [].forEach.call(secs, function (d) {
      if (d.dataset.dk) return; d.dataset.dk = "1";
      d.addEventListener("toggle", function () {
        if (d.open) { [].forEach.call(head.querySelectorAll("details.sec"), function (o) { if (o !== d && o.open) o.open = false; }); save(d.id); }
        else if (saved() === d.id) save("");
      });
    });
  }
  // 散らばった箱を列に入れる（あとから作られる箱も拾う）
  function gather() {
    if (!head) return;
    BOXES.forEach(function (id) {
      var b = document.getElementById(id);
      if (b && b.parentNode !== head) { b.classList.add("dk-item"); head.appendChild(b); }
    });
    // 並び順をそろえる（空と海・陸路 → 層の箱）
    BOXES.forEach(function (id) { var b = document.getElementById(id); if (b && b.parentNode === head) head.appendChild(b); });
  }
  var started = false;
  function start() {
    if (started) { gather(); return; }
    head = document.getElementById("head"); if (!head) return;
    started = true;
    css();
    // はじめは畳む（前に開いていた1つだけ開く）
    var keep = saved();
    [].forEach.call(head.querySelectorAll("details.sec"), function (d) { d.open = !!keep && d.id === keep; });
    wire(); gather();
    new MutationObserver(function () { clearTimeout(lay); lay = setTimeout(gather, 50); }).observe(document.body, { childList: true });
  }
  window.SkyDock = { gather: function () { gather(); }, ids: BOXES };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  setTimeout(start, 1500);   // 箱を後から作る層のため、もう一度
})();
