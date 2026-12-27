/* 星と惑星：携帯の画面の上に、よく使うボタンと時刻を出す。はじめは「いま」の空で止めておく */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, EN = document.documentElement.lang === "en";
  setTimeout(function () { if ($("bNow")) $("bNow").click(); }, 60);
  /* GPS-20261227 */
  var H = window.parent !== window && window.parent.hdHere;
  if (H && window.innerWidth >= 760) window.addEventListener("load", function () { setTimeout(function () { var s = document.querySelector("#hdPub select.pl"), b = document.createElement("button"); if (!s) return; b.type = "button"; b.id = "hdHere"; b.textContent = "📍 " + window.parent.hdHereText; b.onclick = function () { window.parent.hdHere(); }; s.insertAdjacentElement("beforebegin", b); }, 300); });
  if (window.innerWidth >= 760 || !$("bar")) return;
  setTimeout(function () { if (window.AST_ON && $("bAst")) $("bAst").click(); }, 400);   // 小惑星は字が重なるので、はじめは消しておく
  var T = EN ? { s: "Planets", k: "Sky", m: "Moon", n: "Now", t: "Tonight 21:00", p: "Move", q: "Stop", w: "This is the view looking up, so east is on the left." } : { s: "太陽系", k: "この地域の空", m: "月", n: "いま", t: "今夜21時", p: "動かす", q: "止める", w: "空を見上げた向きなので、東が左です。" };
  var st = document.createElement("style");
  st.textContent = "#sky{left:10px!important;right:10px!important;top:auto!important;bottom:74px!important;width:auto!important;max-width:none!important;font-size:14px!important;padding:8px 12px!important}#sky table,#sky tbody{display:block;width:100%}#sky tbody{display:grid;grid-template-columns:1fr 1fr;gap:3px 10px}#sky tr{display:flex;gap:6px;white-space:nowrap;font-size:13.5px}#sky tr.dim,#sky div{display:none}#sky td{padding:0!important}#sky:after{content:\"" + T.w + "\";display:block;margin-top:5px;font-size:12.5px;color:#b9c6e6}#aq{position:fixed;left:10px;right:10px;top:50px;z-index:6;display:flex;flex-wrap:wrap;gap:7px;align-items:center;pointer-events:none}#aq button{pointer-events:auto;min-height:40px;padding:6px 13px;border-radius:999px;font:700 14.5px/1.2 system-ui,sans-serif;background:#141b2ee6;color:#e6ecfa;border:1px solid #3a4a70;white-space:nowrap}#aq button.on{background:#ffd36b;border-color:#ffd36b;color:#1b1503}#aq .t{flex-basis:100%;font:700 15px/1.3 system-ui,sans-serif;color:#fff;text-shadow:0 1px 4px #000,0 0 8px #000;font-variant-numeric:tabular-nums}";
  document.head.appendChild(st);
  var d = document.createElement("div"); d.id = "aq";
  d.innerHTML = '<button data-v="vSolar">' + T.s + '</button><button data-v="vSky">' + T.k + '</button><button data-v="vMoon">' + T.m + '</button><span class="t"></span><button data-a="now">' + T.n + '</button><button data-a="t21">' + T.t + '</button><button data-a="play"></button>' + (H ? '<button data-a="here" id="hdHere">📍 ' + window.parent.hdHereText + "</button>" : "");
  document.body.appendChild(d);
  d.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.v) $(b.dataset.v).click();
    else if (b.dataset.a === "here") { window.parent.hdHere(); return; }
    else if (b.dataset.a === "now") $("bNow").click();
    else if (b.dataset.a === "play") $("bPlay").click();
    else { var n = new Date(), p = function (x) { return String(x).padStart(2, "0"); }; $("dt").value = n.getFullYear() + "-" + p(n.getMonth() + 1) + "-" + p(n.getDate()) + "T21:00"; $("bGo").click(); }
    draw();
  });
  function draw() {
    [].forEach.call(d.querySelectorAll("[data-v]"), function (b) { b.classList.toggle("on", $(b.dataset.v).classList.contains("on")); });
    d.querySelector(".t").textContent = $("clock").textContent;
    d.querySelector("[data-a=now]").classList.toggle("on", $("bNow").classList.contains("on"));
    d.querySelector("[data-a=play]").textContent = $("bPlay").classList.contains("on") ? "■ " + T.q : "▶ " + T.p;
  }
  setInterval(draw, 250);
})();
