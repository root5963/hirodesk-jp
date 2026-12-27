/* 元素の表：携帯の幅で、名前が1文字だけ次の行に折れないようにする。長い名前は、きりのよい所で2行に分ける */
(function () {
  "use strict";
  if (window.innerWidth > 760) return;
  var g = document.createElement("canvas").getContext("2d"), EN = document.documentElement.lang === "en", IN = 58;
  var st = document.createElement("style");
  st.textContent = "#grid{grid-template-columns:repeat(18,66px)!important;grid-template-rows:repeat(7,66px) 6px repeat(2,66px)!important}.c .j{white-space:nowrap!important;word-break:normal!important;line-height:1.12!important;opacity:1!important;letter-spacing:0;margin-top:2px}.c .z{font-size:10px!important}";
  document.head.appendChild(st);
  function w(t, p) { g.font = p + "px system-ui,sans-serif"; return g.measureText(t).width; }
  function fit() {
    [].forEach.call(document.querySelectorAll("#grid .c .j"), function (e) {
      if (e.dataset.fit) return; e.dataset.fit = 1;
      var t = e.textContent, L = [t], p = 11.5;
      if (!EN && t.length > 6) { var k = /(ニウム|ジウム|リウム|チウム|シウム|ビウム|ラジウム)$/.test(t) && t.length - 3 <= 6 ? t.length - 3 : Math.ceil(t.length / 2); L = [t.slice(0, k), t.slice(k)]; }
      while (p > 8.4 && L.some(function (x) { return w(x, p) > IN; })) p -= .25;
      e.style.setProperty("font-size", p + "px", "important"); e.innerHTML = L.join("<br>");
    });
  }
  fit(); new MutationObserver(fit).observe(document.getElementById("grid"), { childList: true });
})();
