// 言葉の切り替えボタン（hirodesk.jp のほかのページと同じ形・同じ場所・同じ覚え方）  SKYSEA-EN2-20261226
(function () {
  "use strict";
  function make() {
    if (document.getElementById("hdLang") || !window.HD_LANG) return;
    var to = HD_LANG.en ? "ja" : "en", st = document.createElement("style"), a = document.createElement("a");
    st.textContent = "#hdLang{display:inline-flex;flex:none;align-items:center;gap:5px;box-sizing:border-box;width:auto;height:auto;min-height:0;margin:0;padding:6px 11px;border-radius:999px;background:#fff;color:#1d3b5c;border:1px solid #7f9bbd;font:700 13px/1.3 system-ui,'Segoe UI','Hiragino Sans','Yu Gothic UI',sans-serif;letter-spacing:0;text-decoration:none;white-space:nowrap}#hdLang:hover{background:#e8f0fa}#hdLang:focus-visible{outline:2px solid #9ecbff;outline-offset:2px}@media(max-width:379px){#hdLang{padding:6px 8px;font-size:12px}}@media print{#hdLang{display:none!important}}";
    document.head.appendChild(st);
    a.id = "hdLang"; a.className = "in"; a.href = HD_LANG.url(to); a.hreflang = to; a.lang = to; a.title = to === "en" ? "Read this page in English" : "このページを日本語で読む"; a.setAttribute("data-nolang", "1");
    a.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="flex:none"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.8 9h18.4M2.8 15h18.4"/></g></svg>' + (to === "en" ? "English" : "日本語");
    function link() { a.href = HD_LANG.url(to); }
    a.addEventListener("pointerdown", link); a.addEventListener("click", function () { HD_LANG.save(to); link(); });
    var nav = document.getElementById("hdPub"), home = nav && nav.querySelector("a.home");
    if (nav) nav.insertBefore(a, home || nav.firstChild); else { a.style.cssText = "position:fixed;top:8px;right:10px;z-index:2147483640"; document.body.appendChild(a); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(make, 0); }); else make();
})();
