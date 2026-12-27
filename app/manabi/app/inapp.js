/* 中の各ページ（まなび・星・元素・こよみ）の先頭で読む。外わくとつなぐ役 */
(function () {
  "use strict";
  var P = window.parent, inside = P !== window && P.hdHash, A = window.HDApp;
  var tab = (location.pathname.match(/.*\/(manabi|stars|elements|koyomi)\//) || [])[1];
  if (!inside) return;
  // 読み上げ：Android の入れ物の中では、携帯の読み上げを使う
  if (A && A.say) {
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; };
    try { Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak: function (u) { P.hdDuck(Math.min(60, 3 + String(u.text).length * 0.1)); A.say(String(u.text), u.lang || "en-US"); }, cancel: function () { A.say("", ""); }, getVoices: function () { return []; } } }); } catch (e) { }
  }
  function told() { P.hdHash(tab, location.hash || "#"); }
  told(); window.addEventListener("hashchange", told);
  var z = P.hdZoom(); if (z !== 1 && (tab === "manabi" || tab === "koyomi")) document.documentElement.style.zoom = z;
  /* GPS-20261227 こよみの場所の選び口の横に、いまいる場所のボタンを置く（星は stars_app.js） */
  if (tab === "koyomi" && P.hdHere) document.addEventListener("DOMContentLoaded", function () {
    var s = document.getElementById("sel"), b = document.createElement("button"); if (!s) return;
    b.type = "button"; b.id = "hdHere"; b.textContent = "📍 " + P.hdHereText; b.style.whiteSpace = "nowrap"; b.onclick = function () { P.hdHere(); }; s.insertAdjacentElement("afterend", b);
    var l = document.querySelector('label[for=day]'), d = document.getElementById("day"), w = document.createElement("span"); if (l && d) { w.style.cssText = "display:inline-flex;align-items:center;gap:8px"; l.before(w); w.append(l, d); }   // 「日」と日付が別々の行に分かれないようにする
  });
  /* SND-20261227 押したものに合わせて、小さな音を出す。読み上げの間は曲を小さくする */
  if (!(A && A.say) && window.speechSynthesis) try { var sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = function (u) { P.hdDuck(Math.min(60, 3 + String(u.text).length * 0.15)); u.addEventListener("end", function () { P.hdDuck(0); }); sp(u); }; } catch (e) { }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button,a[href],summary,[role=button],input[type=checkbox],.c[data-z]"); if (!b || b.dataset.say) return;
    if (b.dataset.hint !== undefined) P.hdFx_("hint");
    else if (b.dataset.done) P.hdFx_(b.classList.contains("on") ? "tap" : "ok");
    else if (b.tagName === "SUMMARY") P.hdFx_("open");
    else if (tab === "elements" && b.closest("#qo")) { if (!b.parentNode.dataset.lock) setTimeout(function () { P.hdFx_(b.className === "ok" ? "ok" : "again"); }, 0); }
    else P.hdFx_("tap");
  }, true);
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin) { e.preventDefault(); P.hdOpen(u.href); }
    else if (/\.txt$/.test(u.pathname)) { e.preventDefault(); P.hdDoc(u.href); }
  }, true);
})();
