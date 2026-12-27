/* 中の各ページ（まなび・星・元素・こよみ）の先頭で読む。外わくとつなぐ役 */
(function () {
  "use strict";
  var P = window.parent, inside = P !== window && P.hdHash, A = window.HDApp;
  var tab = (location.pathname.match(/\/(manabi|stars|elements|koyomi)\//) || [])[1];
  if (!inside) return;
  // 読み上げ：Android の入れ物の中では、携帯の読み上げを使う
  if (A && A.say) {
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; };
    try { Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak: function (u) { A.say(String(u.text), u.lang || "en-US"); }, cancel: function () { A.say("", ""); }, getVoices: function () { return []; } } }); } catch (e) { }
  }
  function told() { P.hdHash(tab, location.hash || "#"); }
  told(); window.addEventListener("hashchange", told);
  var z = P.hdZoom(); if (z !== 1 && (tab === "manabi" || tab === "koyomi")) document.documentElement.style.zoom = z;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin) { e.preventDefault(); P.hdOpen(u.href); }
    else if (/\.txt$/.test(u.pathname)) { e.preventDefault(); P.hdDoc(u.href); }
  }, true);
})();
