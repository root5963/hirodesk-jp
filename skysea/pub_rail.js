// 公開用の「電車」層（線路と、電車の表示の切り替えだけ）  SKYSEA-EN-20261226
// ・各社の遅れ・運休の案内は、外に出してよいか確かめられていないので入れない。線路の形は国土数値情報（鉄道データ、CC BY 4.0）を加工したもの
(function () {
  "use strict";
  var C = window.SkyCore; if (!C || window.SkyRail) return;
  var OPCOL = { "JR東海": "#ff7e1c", "近鉄": "#e60033", "名鉄": "#d7000f", "名古屋市営地下鉄": "#4aa3df", "伊勢鉄道": "#2e8b57", "JR西日本": "#2f80d1", "都営": "#35c26e" };
  var show = true, lines = [], cv = document.createElement("canvas"), g2 = cv.getContext("2d"), key = "";
  try { show = localStorage.getItem("skyseaRail") !== "0"; } catch (e) { }
  function path(g, p, col, w, tie, W, H) {
    var s = [], i, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (i = 0; i < p.length; i++) { var q = C.toScr(p[i][1], p[i][0]); s.push(q); if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    if (s.length < 2 || x1 < -20 || y1 < -20 || x0 > W + 20 || y0 > H + 20) return;
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (i = 1; i < s.length; i++) g.lineTo(s[i][0], s[i][1]); g.stroke();
    if (!tie) return;
    var acc = tie.gap / 2, hf = tie.len / 2; g.lineWidth = 0.9; g.beginPath();
    for (i = 1; i < s.length; i++) {
      var ax = s[i - 1][0], ay = s[i - 1][1], dx = s[i][0] - ax, dy = s[i][1] - ay, d = Math.sqrt(dx * dx + dy * dy); if (d < 0.01) continue;
      var ux = dx / d, uy = dy / d;
      while (acc <= d) { var x = ax + ux * acc, y = ay + uy * acc; if (x > -10 && y > -10 && x < W + 10 && y < H + 10) { g.moveTo(x - uy * hf, y + ux * hf); g.lineTo(x + uy * hf, y - ux * hf); } acc += tie.gap; }
      acc -= d;
    }
    g.stroke();
  }
  function draw() {
    var z = C.view.z; if (!show || !lines.length || z < 7.2) return;
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1], c0 = g.canvas, dpr = c0.width / W, k = [C.view.cx.toFixed(7), C.view.cy.toFixed(7), z.toFixed(4), W, H, dpr, lines.length].join("|");
    if (k !== key) {
      if (cv.width !== c0.width || cv.height !== c0.height) { cv.width = c0.width; cv.height = c0.height; }
      g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, cv.width, cv.height); g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.globalAlpha = 0.45; g2.lineJoin = "round"; g2.lineCap = "butt";
      lines.forEach(function (l) { path(g2, l.p, OPCOL[l.op] || "#cbd5e1", z >= 11 ? 1.3 : 0.9, z >= 8.3 ? { gap: z >= 11 ? 9 : 11, len: z >= 11 ? 6 : 4.5 } : null, W, H); });
      key = k;
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore();
  }
  window.SkyRail = { draw: draw, pick: function () { return false; }, info: function () { }, sel: function () { return false; }, unsel: function () { }, geo: function () { return null; }, state: function () { return { showRail: show, lines: lines.length }; } };
  fetch("rail_lines_pub.json").then(function (r) { return r.json(); }).then(function (j) { lines = j.lines; C.redraw(); }).catch(function () { });
  function btn() {
    var day = document.getElementById("dayB"), zb = document.querySelector(".zb"); if (!zb || document.getElementById("railB")) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "railB"; b.textContent = "電車"; b.title = "電車と線路の表示を切り替え";
    b.onclick = function () { show = !show; try { localStorage.setItem("skyseaRail", show ? "1" : "0"); } catch (e) { } C.zbSet(b, show); C.redraw(); };
    if (day && day.parentNode === zb) zb.insertBefore(b, day); else zb.appendChild(b);
    C.zbSet(b, show);
  }
  setTimeout(btn, 0);
  var at = document.getElementById("attr");
  if (at) at.insertAdjacentHTML("beforeend", " ／ 線路と駅名 <a href=\"https://nlftp.mlit.go.jp/ksj/\" target=\"_blank\" rel=\"noopener\">国土数値情報（鉄道データ）</a>（国土交通省、CC BY 4.0）を加工して作成");
})();
