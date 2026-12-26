//   ?hl=ANA,AKX&hlname=全日本空輸  … 便名（コールサイン）の頭がその会社の番号（ICAO）の飛行機を、黄色い輪で点滅させる
//   ?pin=35.17,136.88&pinname=名古屋鉄道 本社 … その場所に印を立てる（会社の運行エリアの目安）
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C || window.SkyHL) return;
  var q = new URLSearchParams(location.search);
  var HL = (q.get("hl") || "").toUpperCase().split(",").filter(function (x) { return /^[A-Z]{3}$/.test(x); });
  var NAME = q.get("hlname") || HL.join("・"), PIN = null, PNAME = q.get("pinname") || "";
  if (q.get("pin")) { var a = q.get("pin").split(","); if (a.length >= 2 && isFinite(+a[0]) && isFinite(+a[1])) PIN = [+a[0], +a[1]]; }
  var on = HL.length > 0 || !!PIN, cnt = 0, bar = null, lastTxt = "";
  function paintBar() {
    if (!on) return;
    if (!bar) {
      bar = document.createElement("div");
      bar.style.cssText = "position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:2147482200;font:700 16px 'Yu Gothic UI','Hiragino Sans',sans-serif;color:#1b1400;background:#ffd23c;border-radius:999px;padding:8px 10px 8px 18px;box-shadow:0 4px 16px rgba(0,0,0,.5);display:flex;gap:12px;align-items:center";
      bar.addEventListener("click", function (e) { if (e.target.tagName === "BUTTON") off(); });
      ["pointerdown", "wheel", "mousedown"].forEach(function (n) { bar.addEventListener(n, function (e) { e.stopPropagation(); }); });
      document.body.appendChild(bar);
    }
    var t = (HL.length ? "✈ " + NAME + " の飛行機を点滅中（この画面に " + cnt + " 機）" : "") + (PIN ? (HL.length ? "　" : "") + "📍 " + PNAME : "");
    if (t !== lastTxt) { lastTxt = t; bar.innerHTML = "<span></span><button type='button' style='all:unset;cursor:pointer;background:#1b1400;color:#ffd23c;border-radius:999px;padding:4px 12px;font-size:14px'>止める</button>"; bar.firstChild.textContent = t; }
  }
  function match(f) {
    f = String(f || "").toUpperCase().replace(/\s/g, "");
    for (var i = 0; i < HL.length; i++) if (f.indexOf(HL[i]) === 0 && /[0-9]/.test(f.charAt(3))) return true;
    return false;
  }
  function draw(shown) {
    if (!on) return;
    var g = C.g(), k = 0.5 + 0.5 * Math.sin(Date.now() / 220);
    cnt = 0;
    if (HL.length) for (var i = 0; i < shown.length; i++) {
      var p = shown[i][2]; if (!p || !match(p.f)) continue;
      cnt++;
      var x = shown[i][0], y = shown[i][1];
      g.save();
      g.beginPath(); g.arc(x, y, 15 + 9 * k, 0, 6.2832); g.lineWidth = 4; g.strokeStyle = "rgba(255,210,60," + (0.35 + 0.65 * k) + ")"; g.stroke();
      g.beginPath(); g.arc(x, y, 26 + 10 * k, 0, 6.2832); g.lineWidth = 2; g.strokeStyle = "rgba(255,240,150," + (0.15 + 0.4 * k) + ")"; g.stroke();
      g.restore();
    }
    if (PIN) {
      var s = C.toScr(PIN[0], PIN[1]);
      g.save();
      g.beginPath(); g.arc(s[0], s[1], 10 + 14 * k, 0, 6.2832); g.lineWidth = 3; g.strokeStyle = "rgba(255,210,60," + (0.3 + 0.6 * k) + ")"; g.stroke();
      g.beginPath(); g.arc(s[0], s[1], 7, 0, 6.2832); g.fillStyle = "#ffd23c"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#1b1400"; g.stroke();
      g.restore();
      if (PNAME) C.label(s[0] + 14, s[1] - 14, PNAME, 15, true);
    }
    paintBar();
  }
  function off() { on = false; HL = []; PIN = null; if (bar) { bar.remove(); bar = null; } C.redraw(); }
  setInterval(function () { if (on && !document.hidden) C.redraw(); }, 120);   // 点滅させるため描き直す
  window.SkyHL = { draw: draw, off: off, on: function () { return on; } };
})();
