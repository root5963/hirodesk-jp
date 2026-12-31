// 日本語と英語の切り替えボタン（#hdLang）。ENSITE-20261226
// ・えらんだ言葉は、この端末の中（localStorage「hd_lang」= ja / en）に覚える。
// ・日本語の入口（/）を開いたとき、前に英語をえらんだ人だけ、英語の入口（/en/）へ案内する。はじめての人は動かさない。
// ・ボタンの置き場所：上の帯があるページは帯の中、なければ右上。文字と重なるときは、上に1行の場所を取る。
(function () {
  "use strict";
  // 特集と入口では、案内（次に読む・教える・疑問・SNS）も読む。TSUZUKI-20261231
  if (/^\/(en\/)?(tokushu\/([^\/]+\/)?)?(index\.html)?$/.test(location.pathname)) { var z = document.createElement("script"); z.src = "/pub/tsuzuki.js?v=20261231b"; z.async = true; document.head.appendChild(z); }
  var a = document.getElementById("hdLang"); if (!a) return;
  var to = a.getAttribute("hreflang"), base = a.getAttribute("href");
  function get() { try { return localStorage.getItem("hd_lang"); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem("hd_lang", v); } catch (e) { } }
  if (to === "en" && base === "/en/" && location.pathname === "/" && get() === "en") { location.replace("/en/" + location.search + location.hash); return; }
  function link() { a.setAttribute("href", base + location.search + location.hash); }
  a.addEventListener("click", function () { set(to); link(); });
  a.addEventListener("pointerdown", link);
  function hit() {   // ボタンの下に文字やボタンがあるか
    var r = a.getBoundingClientRect(), y = window.pageYOffset || 0, bad = false;
    if (!r.width) return false;
    var els = document.body.querySelectorAll("a,button,select,input,h1,h2,p,span,b,strong,li,div,time,small,img,label");
    for (var i = 0; i < els.length && i < 400; i++) {
      var e = els[i]; if (e === a || a.contains(e)) continue;
      var q = e.getBoundingClientRect(); if (q.top + y > 70) continue;
      var own = false, c = e.childNodes;
      if (/^(BUTTON|SELECT|INPUT)$/.test(e.tagName)) own = true;
      for (var k = 0; k < c.length && !own; k++) if (c[k].nodeType === 3 && c[k].nodeValue.trim()) {
        var g = document.createRange(); g.selectNodeContents(c[k]);
        var rs = g.getClientRects();
        for (var j = 0; j < rs.length; j++) if (rs[j].left < r.right + 4 && rs[j].right > r.left - 4 && rs[j].top < r.bottom + 2 && rs[j].bottom > r.top - 2) { own = "t"; break; }
      }
      if (own === "t" || (own && q.left < r.right + 4 && q.right > r.left - 4 && q.top < r.bottom + 2 && q.bottom > r.top - 2)) {
        var s = getComputedStyle(e); if (s.visibility !== "hidden" && s.opacity !== "0") { bad = true; break; }
      }
    }
    return bad;
  }
  function below() {   // PCで、地域えらびもある長い帯（世界の地図・星）は、画面の幅が足りないとき帯の下の段に置く（真ん中の表示に重ねない）
    var nav = document.getElementById("hdPub"); if (!nav || !a.classList.contains("in")) return;
    var low = nav.classList.contains("over") && nav.querySelector("select") && window.innerWidth >= 760 && window.innerWidth < 1800;
    a.style.cssText = low ? "position:absolute;top:calc(100% + 6px);right:0" : "";
  }
  window.addEventListener("resize", below);
  function place() {
    if (a.classList.contains("in")) {   // 字の形が読み込まれたあとで帯が長くなり、はみ出すことがあるので見直す
      var p = a.parentNode, l = p && p.lastElementChild, br = document.getElementById("bar");
      if (br && br.contains(a) && l && l.getBoundingClientRect().right > document.documentElement.clientWidth + 1) { a.classList.add("row"); br.parentNode.insertBefore(a, br.nextSibling); }
      return;
    }
    var nav = document.getElementById("hdPub"), th = document.querySelector("#bar .wrap #theme");
    if (nav) { nav.insertBefore(a, nav.querySelector("a.home")); a.classList.remove("row"); a.classList.add("in"); below(); return; }
    if (th) {   // 上の帯に入れてみて、はみ出すなら帯のすぐ下に置く
      a.classList.remove("row"); a.classList.add("in"); th.parentNode.insertBefore(a, th);
      var w = th.parentNode, last = w.lastElementChild;
      if (last && last.getBoundingClientRect().right > document.documentElement.clientWidth + 1) { var bar = document.getElementById("bar"); a.classList.add("row"); bar.parentNode.insertBefore(a, bar.nextSibling); }
      return;
    }
    var hd = document.querySelector("#app > header");   // 画面いっぱいのページ（地域しらべ・何が知れるか）は見出しの帯の中
    if (hd) { a.classList.remove("row"); a.classList.add("in"); hd.appendChild(a); return; }
    if (!a.classList.contains("row") && !window.HD_PUB_PLACE && hit()) a.classList.add("row");
  }
  function go() { place(); setTimeout(place, 60); setTimeout(place, 900); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  window.addEventListener("load", place);
})();
