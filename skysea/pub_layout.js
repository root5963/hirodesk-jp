// 公開用の「空と海」：上の帯に題名を入れ、出典の行の高さに合わせて「現在地」を上げる  SKYSEA-EN-20261226
(function () {
  "use strict";
  // 前の版で英語のとき「くっきり」を切っていた人の設定を、もとに戻す（いまは英語の「くっきり」も英語の地図）
  try { if (localStorage.getItem("skyseaCrispEn")) { localStorage.setItem("skyseaCrisp", localStorage.getItem("skyseaCrispEn")); localStorage.removeItem("skyseaCrispEn"); } } catch (e) { }
  function phone() {   // 携帯は、上の帯が1行に収まるように短い名前にする
    if (Math.min(window.innerWidth, (window.screen && screen.width) || 9999) >= 760) return;
    var x = document.querySelector("#hdPub button.ex"), h = document.querySelector("#hdPub a.home");
    if (x && x.textContent !== "？" && x.textContent !== "?") { x.setAttribute("aria-label", HD_LANG.en ? "Glossary" : "用語"); x.textContent = HD_LANG.en ? "?" : "？"; }
    if (h && h.textContent !== "⌂") h.textContent = "⌂";
  }
  function fit() {
    var h = document.getElementById("hdPub"), a = document.getElementById("attr");
    if (h && !h.querySelector(".ttl")) { var t = document.createElement("b"); t.className = "ttl"; t.textContent = "空と海"; h.insertBefore(t, h.firstChild); }
    if (a && !a.closest("#hdmSheet")) document.documentElement.style.setProperty("--at-h", Math.round(a.getBoundingClientRect().height + 14) + "px");
  }
  document.addEventListener("DOMContentLoaded", function () { fit(); phone(); setTimeout(function () { fit(); phone(); }, 60); setInterval(fit, 1500); });
})();
