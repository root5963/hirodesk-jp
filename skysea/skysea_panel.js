// ・中の小さな項目は、1つ開くと他は自動でたたむ（形の一覧はそのまま）
// ・開け閉めは覚えておく
(function () {
  "use strict";
  var head = document.getElementById("head"); if (!head) return;
  var KEY = "skyseaSec2_";
  function hook(d) {
    if (d._hooked) return; d._hooked = 1;
    try { var v = localStorage.getItem(KEY + d.id); if (v === "1") d.open = true; else if (v === "0" || (v === null && d.classList.contains("sec"))) d.open = false; } catch (e) { if (d.classList.contains("sec")) d.open = false; }
    d.addEventListener("toggle", function () {
      try { localStorage.setItem(KEY + d.id, d.open ? "1" : "0"); } catch (e) { }
      if (d.open && d.classList.contains("mini") && !d.classList.contains("keep")) {
        var box = d.closest(".secIn");
        if (box) [].slice.call(box.querySelectorAll("details.mini")).forEach(function (o) { if (o !== d && o.open && !o.classList.contains("keep")) o.open = false; });
      }
      fit();
    });
  }
  function hookAll() { [].slice.call(head.querySelectorAll("details.sec,details.mini")).forEach(hook); }
  var busy = false;
  function fit() {
    if (busy) return; busy = true;
    try {
      // 右上の共通の帯（操作・ステレオ…）と重なるときは、帯の下から始める
      var top = 10, nav = [].slice.call(document.body.children).filter(function (e) { return e.shadowRoot && e.style.zIndex === "2147483647"; })[0];
      head.style.top = "10px";
      if (nav) {
        var r = nav.getBoundingClientRect(), hr = head.getBoundingClientRect();
        if (r.height > 0 && r.left < hr.right + 4 && r.bottom > 10) top = Math.ceil(r.bottom + 6);
      }
      head.style.top = top + "px";
      [].slice.call(head.querySelectorAll("details.sec")).forEach(function (d) {
        var i = d.querySelector(".secIn"); if (!i || !d.open) return;
        i.style.zoom = "1"; i.style.maxHeight = "none"; i.style.overflow = "visible";
        var avail = window.innerHeight - top - 38 - d.querySelector("summary").offsetHeight - 8;
        var need = i.scrollHeight;
        if (need > avail) {
          var z = Math.max(0.7, avail / need);
          i.style.zoom = String(Math.floor(z * 1000) / 1000);
          if (i.getBoundingClientRect().height > avail + 1) { i.style.maxHeight = Math.floor(avail / z) + "px"; i.style.overflow = "auto"; }   // それでも入らないときだけ（とても小さい画面）
        }
      });
    } finally { busy = false; }
  }
  var st = document.getElementById("stat"), as = document.getElementById("airSum");
  function sum() { if (st && as && as.textContent !== st.textContent) as.textContent = st.textContent; }   // 2026-11-24 変わったときだけ書く（軽くする）
  var lastSig = "";
  function sig() { return [window.innerHeight, window.innerWidth, head.innerHTML.length].concat([].slice.call(head.querySelectorAll("details")).map(function (d) { return d.open ? 1 : 0; })).join(","); }
  window.addEventListener("resize", fit);
  setInterval(function () { hookAll(); sum(); var g2 = sig(); if (g2 !== lastSig) { lastSig = g2; fit(); } }, 2000);   // 2026-11-24 何も変わっていないときは整え直さない
  setTimeout(function () { hookAll(); sum(); fit(); }, 300);
  hookAll();
  window.SkyPanel = { fit: fit };
})();
