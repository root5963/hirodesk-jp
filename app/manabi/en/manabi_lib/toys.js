/* まなびノート：さわって分かる道具（グラフ・サイコロ・単位円・接線など）。小学生でも動かして遊べるように */
"use strict";
(function () {
  var T = window.TOYS = {};
  function cv(box, w, h) {
    var c = document.createElement("canvas"), r = Math.min(window.devicePixelRatio || 1, 2);
    c.width = w * r; c.height = h * r; c.style.aspectRatio = w + "/" + h; box.appendChild(c);
    var g = c.getContext("2d"); g.scale(r, r); return { c: c, g: g, w: w, h: h };
  }
  function slider(box, label, min, max, step, val, fn) {
    var l = document.createElement("label"), s = document.createElement("input"), o = document.createElement("span");
    s.type = "range"; s.min = min; s.max = max; s.step = step; s.value = val; o.className = "out";
    l.appendChild(document.createTextNode(label)); l.appendChild(s); l.appendChild(o); box.appendChild(l);
    function up() { o.textContent = fn(+s.value); }
    s.addEventListener("input", up); return { s: s, up: up };
  }
  function para(box, html) { var p = document.createElement("p"); p.className = "note"; p.innerHTML = html; box.appendChild(p); return p; }
  function head(box, t) { var h = document.createElement("h3"); h.textContent = t; box.appendChild(h); }
  // 方眼の座標
  function axes(k, xr, yr) {
    var g = k.g, W = k.w, H = k.h;
    function X(x) { return (x - xr[0]) / (xr[1] - xr[0]) * W; }
    function Y(y) { return H - (y - yr[0]) / (yr[1] - yr[0]) * H; }
    g.clearRect(0, 0, W, H); g.lineWidth = 1;
    for (var x = Math.ceil(xr[0]); x <= xr[1]; x++) { g.strokeStyle = x === 0 ? "#8aa0c0" : "#1e2a3c"; g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); }
    for (var y = Math.ceil(yr[0]); y <= yr[1]; y++) { g.strokeStyle = y === 0 ? "#8aa0c0" : "#1e2a3c"; g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
    g.fillStyle = "#8aa0c0"; g.font = "12px sans-serif"; g.fillText("x", W - 12, Y(0) - 6); g.fillText("y", X(0) + 6, 12);
    return { X: X, Y: Y };
  }
  function plot(k, A, f, xr, col, lw) {
    var g = k.g; g.strokeStyle = col; g.lineWidth = lw || 2.5; g.beginPath(); var st = false;
    for (var i = 0; i <= 400; i++) { var x = xr[0] + (xr[1] - xr[0]) * i / 400, y = f(x); if (!isFinite(y) || Math.abs(y) > 1e4) { st = false; continue; } var px = A.X(x), py = A.Y(y); if (!st) { g.moveTo(px, py); st = true; } else g.lineTo(px, py); }
    g.stroke();
  }
  function f2(v) { return (Math.round(v * 100) / 100).toString(); }

  // 2次関数 y = a(x-p)^2 + q
  T.parabola = function (box) {
    head(box, "🎮 Try it: the shape of a parabola");
    para(box, "Move the sliders and the top of the hill (or the bottom of the valley), the <b>vertex</b>, moves. If a is negative, it flips over into a hill.");
    var k = cv(box, 600, 380), a = 1, p = 0, q = 0, info = para(box, "");
    function draw() {
      var xr = [-8, 8], yr = [-8, 8], A = axes(k, xr, yr);
      plot(k, A, function (x) { return a * (x - p) * (x - p) + q; }, xr, "#7cc4ff", 3);
      k.g.fillStyle = "#ffd36b"; k.g.beginPath(); k.g.arc(A.X(p), A.Y(q), 6, 0, 7); k.g.fill();
      k.g.fillStyle = "#ffd36b"; k.g.font = "bold 14px sans-serif"; k.g.fillText("Vertex (" + f2(p) + ", " + f2(q) + ")", A.X(p) + 10, A.Y(q) + (a > 0 ? 20 : -10));
      info.innerHTML = "Equation: y = " + f2(a) + "(x − " + f2(p) + ")² + " + f2(q) + " / Axis: x = " + f2(p) + " / " + (a > 0 ? "Opens upward (minimum " + f2(q) + ")" : "Opens downward (maximum " + f2(q) + ")");
    }
    var s1 = slider(box, "a (how wide)", -3, 3, 0.1, 1, function (v) { a = Math.abs(v) < 0.05 ? 0.1 : v; draw(); return f2(a); });
    var s2 = slider(box, "p (moves sideways)", -5, 5, 0.5, 0, function (v) { p = v; draw(); return f2(v); });
    var s3 = slider(box, "q (moves up and down)", -5, 5, 0.5, 0, function (v) { q = v; draw(); return f2(v); });
    s1.up(); s2.up(); s3.up();
  };

  // サイコロ2つの和
  T.dice = function (box) {
    head(box, "🎲 Try it: the sum of two dice");
    para(box, "Roll the dice many times and a sum of 7 comes up most. The reason: there are 6 ways to make 7, more than any other sum (6 out of 36 = a probability of 1/6).");
    var k = cv(box, 600, 300), cnt = [], total = 0;
    function reset() { cnt = []; for (var i = 0; i <= 12; i++) cnt[i] = 0; total = 0; draw(); }
    function roll(n) { for (var i = 0; i < n; i++) { cnt[1 + Math.floor(Math.random() * 6) + 1 + Math.floor(Math.random() * 6)]++; total++; } draw(); }
    function draw() {
      var g = k.g, W = k.w, H = k.h; g.clearRect(0, 0, W, H);
      var bw = W / 11, mx = 1; for (var s = 2; s <= 12; s++) mx = Math.max(mx, cnt[s] / Math.max(total, 1), (6 - Math.abs(7 - s)) / 36);
      for (s = 2; s <= 12; s++) {
        var th = (6 - Math.abs(7 - s)) / 36, ob = total ? cnt[s] / total : 0, x = (s - 2) * bw;
        g.fillStyle = "#2f6fb4"; g.fillRect(x + 6, H - 26 - ob / mx * (H - 50), bw - 12, ob / mx * (H - 50));
        g.strokeStyle = "#ffd36b"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 4, H - 26 - th / mx * (H - 50)); g.lineTo(x + bw - 4, H - 26 - th / mx * (H - 50)); g.stroke();
        g.fillStyle = "#cfe0f5"; g.font = "13px sans-serif"; g.textAlign = "center"; g.fillText(s, x + bw / 2, H - 8);
      }
      g.textAlign = "left"; g.fillStyle = "#cfe0f5"; g.fillText("Rolls: " + total + "  Blue = share that came up  Yellow line = calculated probability", 8, 16);
    }
    var row = document.createElement("div"); row.className = "bar";
    [[1, "Roll once"], [100, "100 times"], [10000, "10,000 times"]].forEach(function (x) { var b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.textContent = x[1]; b.onclick = function () { roll(x[0]); }; row.appendChild(b); });
    var r = document.createElement("button"); r.className = "btn"; r.type = "button"; r.textContent = "Start over"; r.onclick = reset; row.appendChild(r);
    box.appendChild(row); reset();
  };

  // 単位円と sin・cos
  T.unitcircle = function (box) {
    head(box, "🎡 Try it: the unit circle, sin and cos");
    para(box, "A point goes around a circle of radius 1. Its <b>horizontal position is cos</b> and its <b>vertical position is sin</b>.");
    var k = cv(box, 600, 330), th = 30, info = para(box, "");
    function draw() {
      var g = k.g, W = k.w, H = k.h, cx = 165, cy = 165, R = 130, t = th * Math.PI / 180;
      g.clearRect(0, 0, W, H); g.strokeStyle = "#2a3a52"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(20, cy); g.lineTo(310, cy); g.moveTo(cx, 15); g.lineTo(cx, 315); g.stroke();
      g.strokeStyle = "#5b7aa6"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
      var px = cx + R * Math.cos(t), py = cy - R * Math.sin(t);
      g.strokeStyle = "#ffd36b"; g.beginPath(); g.arc(cx, cy, 28, 0, -t, t > 0); g.stroke();
      g.strokeStyle = "#ffffff"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, py); g.stroke();
      g.strokeStyle = "#7cc4ff"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, cy); g.stroke();
      g.strokeStyle = "#ff8fb1"; g.beginPath(); g.moveTo(px, cy); g.lineTo(px, py); g.stroke();
      g.fillStyle = "#ffd36b"; g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill();
      // 右：sin の波
      var x0 = 335, w = 250; g.strokeStyle = "#2a3a52"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, cy); g.lineTo(x0 + w, cy); g.stroke();
      g.strokeStyle = "#ff8fb1"; g.lineWidth = 2; g.beginPath();
      for (var d = 0; d <= 360; d += 3) { var X = x0 + d / 360 * w, Y = cy - R * Math.sin(d * Math.PI / 180) * 0.9; d ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke();
      var mx = x0 + ((th % 360) + 360) % 360 / 360 * w; g.fillStyle = "#ffd36b"; g.beginPath(); g.arc(mx, cy - R * Math.sin(t) * 0.9, 5, 0, 7); g.fill();
      g.fillStyle = "#cfe0f5"; g.font = "13px sans-serif"; g.fillText("Graph of sin (0° to 360°)", x0, 24);
      info.innerHTML = "Angle θ = <b>" + th + "°</b>  cos θ = <b style='color:#7cc4ff'>" + f2(Math.cos(t)) + "</b>  sin θ = <b style='color:#ff8fb1'>" + f2(Math.sin(t)) + "</b>" + (Math.abs(Math.cos(t)) > 1e-9 ? "  tan θ = <b>" + f2(Math.tan(t)) + "</b>" : "  tan θ is undefined (cos θ = 0)");
    }
    var s = slider(box, "Angle θ", 0, 360, 5, 30, function (v) { th = v; draw(); return v + "°"; }); s.up();
  };

  // 接線（微分）
  T.tangent = function (box) {
    head(box, "📈 Try it: slope of the tangent = derivative");
    para(box, "Move the point along the curve y = x³ − 3x to see the <b>slope of the tangent</b> there (the derivative). Where the slope is 0, you are at the top of a hill or the bottom of a valley.");
    var k = cv(box, 600, 360), x0 = 1.5, info = para(box, "");
    function f(x) { return x * x * x - 3 * x; } function d(x) { return 3 * x * x - 3; }
    function draw() {
      var xr = [-3, 3], yr = [-5, 5], A = axes(k, xr, yr);
      plot(k, A, f, xr, "#7cc4ff", 3);
      var m = d(x0), y0 = f(x0); plot(k, A, function (x) { return m * (x - x0) + y0; }, xr, "#ffd36b", 2);
      k.g.fillStyle = "#ff8fb1"; k.g.beginPath(); k.g.arc(A.X(x0), A.Y(y0), 6, 0, 7); k.g.fill();
      info.innerHTML = "x = <b>" + f2(x0) + "</b>, slope f′(x) = 3x² − 3 = <b>" + f2(m) + ": </b> " + (Math.abs(m) < 0.05 ? "→ A hilltop or valley!" : m > 0 ? " (going up)" : " (going down)");
    }
    var s = slider(box, "Position x", -2.5, 2.5, 0.05, 1.5, function (v) { x0 = v; draw(); return f2(v); }); s.up();
  };

  // 数列：階段の積み上げ（等差・等比）
  T.sequence = function (box) {
    head(box, "🧱 Compare: growing by adding, growing by multiplying");
    para(box, "Each time <b>add 2</b> (arithmetic sequence), or each time <b>multiply by 2</b> (geometric sequence). They start out similar, but soon there is a huge gap.");
    var k = cv(box, 600, 300), n = 8, info = para(box, "");
    function draw() {
      var g = k.g, W = k.w, H = k.h; g.clearRect(0, 0, W, H);
      var ar = [], ge = []; for (var i = 1; i <= n; i++) { ar.push(1 + 2 * (i - 1)); ge.push(Math.pow(2, i - 1)); }
      var mx = Math.max(ge[n - 1], ar[n - 1]), bw = (W - 20) / n;
      for (i = 0; i < n; i++) {
        var x = 10 + i * bw, ha = ar[i] / mx * (H - 40), hg = ge[i] / mx * (H - 40);
        g.fillStyle = "#2f6fb4"; g.fillRect(x + 4, H - 20 - ha, bw / 2 - 6, ha);
        g.fillStyle = "#c7558a"; g.fillRect(x + bw / 2, H - 20 - hg, bw / 2 - 6, hg);
        g.fillStyle = "#cfe0f5"; g.font = "12px sans-serif"; g.textAlign = "center"; g.fillText(i + 1, x + bw / 2, H - 5);
      }
      g.textAlign = "left";
      info.innerHTML = "Term " + n + "  <span style='color:#7cc4ff'>Arithmetic (1, 3, 5, …) = " + ar[n - 1] + "</span>  <span style='color:#ff8fb1'>Geometric (1, 2, 4, …) = " + ge[n - 1] + "</span>";
    }
    var s = slider(box, "Up to term", 2, 16, 1, 8, function (v) { n = v; draw(); return v + " "; }); s.up();
  };

  // 対数：指数と対数のグラフ
  T.exponent = function (box) {
    head(box, "🔁 Try it: exponentials and logarithms are mirror images");
    para(box, "y = aˣ (blue) and y = logₐx (pink) are reflections of each other across the line y = x (dotted).");
    var k = cv(box, 600, 380), a = 2;
    function draw() {
      var xr = [-4, 8], yr = [-4, 8], A = axes(k, xr, yr);
      k.g.setLineDash([5, 5]); plot(k, A, function (x) { return x; }, xr, "#556b88", 1.5); k.g.setLineDash([]);
      plot(k, A, function (x) { return Math.pow(a, x); }, xr, "#7cc4ff", 3);
      plot(k, A, function (x) { return x > 0 ? Math.log(x) / Math.log(a) : NaN; }, [0.01, 8], "#ff8fb1", 3);
    }
    var s = slider(box, "Base a", 0.2, 4, 0.1, 2, function (v) { a = Math.abs(v - 1) < 0.05 ? 1.1 : v; draw(); return f2(a) + (a < 1 ? " (goes down if less than 1)" : ""); }); s.up();
  };

  // ベクトルの足し算
  T.vector = function (box) {
    head(box, "➡️ Try it: adding vectors");
    para(box, "Put arrow b (pink) at the tip of arrow a (blue) and you get a + b (yellow).");
    var k = cv(box, 600, 360), ax = 3, ay = 1, bx = 1, by = 2, info = para(box, "");
    function draw() {
      var A = axes(k, [-6, 6], [-4, 5]), g = k.g;
      function arrow(x1, y1, x2, y2, col) {
        var X1 = A.X(x1), Y1 = A.Y(y1), X2 = A.X(x2), Y2 = A.Y(y2), an = Math.atan2(Y2 - Y1, X2 - X1);
        g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(X1, Y1); g.lineTo(X2, Y2); g.stroke();
        g.beginPath(); g.moveTo(X2, Y2); g.lineTo(X2 - 12 * Math.cos(an - 0.4), Y2 - 12 * Math.sin(an - 0.4)); g.lineTo(X2 - 12 * Math.cos(an + 0.4), Y2 - 12 * Math.sin(an + 0.4)); g.fill();
      }
      arrow(0, 0, ax + bx, ay + by, "#ffd36b"); arrow(0, 0, ax, ay, "#7cc4ff"); arrow(ax, ay, ax + bx, ay + by, "#ff8fb1");
      info.innerHTML = "a = (" + ax + ", " + ay + ")  b = (" + bx + ", " + by + ")  →  a + b = (<b>" + (ax + bx) + "</b>, <b>" + (ay + by) + "</b>)";
    }
    [["a, sideways", -4, 4, 3, function (v) { ax = v; }], ["a, up/down", -3, 3, 1, function (v) { ay = v; }], ["b, sideways", -4, 4, 1, function (v) { bx = v; }], ["b, up/down", -3, 3, 2, function (v) { by = v; }]].forEach(function (z) {
      slider(box, z[0], z[1], z[2], 1, z[3], function (v) { z[4](v); draw(); return v; }).up();
    });
  };
})();
