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
    head(box, "🎮 動かしてみよう：放物線の形");
    para(box, "つまみを動かすと、山（谷）のてっぺん＝<b>頂点</b>が動きます。a がマイナスだと、山の形に逆さまになります。");
    var k = cv(box, 600, 380), a = 1, p = 0, q = 0, info = para(box, "");
    function draw() {
      var xr = [-8, 8], yr = [-8, 8], A = axes(k, xr, yr);
      plot(k, A, function (x) { return a * (x - p) * (x - p) + q; }, xr, "#7cc4ff", 3);
      k.g.fillStyle = "#ffd36b"; k.g.beginPath(); k.g.arc(A.X(p), A.Y(q), 6, 0, 7); k.g.fill();
      k.g.fillStyle = "#ffd36b"; k.g.font = "bold 14px sans-serif"; k.g.fillText("頂点 (" + f2(p) + ", " + f2(q) + ")", A.X(p) + 10, A.Y(q) + (a > 0 ? 20 : -10));
      info.innerHTML = "式：y = " + f2(a) + "(x − " + f2(p) + ")² + " + f2(q) + "　／　軸は x = " + f2(p) + "　／　" + (a > 0 ? "下に出っぱった形（最小値 " + f2(q) + "）" : "上に出っぱった形（最大値 " + f2(q) + "）");
    }
    var s1 = slider(box, "a（開き方）", -3, 3, 0.1, 1, function (v) { a = Math.abs(v) < 0.05 ? 0.1 : v; draw(); return f2(a); });
    var s2 = slider(box, "p（横に動く）", -5, 5, 0.5, 0, function (v) { p = v; draw(); return f2(v); });
    var s3 = slider(box, "q（たてに動く）", -5, 5, 0.5, 0, function (v) { q = v; draw(); return f2(v); });
    s1.up(); s2.up(); s3.up();
  };

  // サイコロ2つの和
  T.dice = function (box) {
    head(box, "🎲 ためしてみよう：サイコロ2つの合計");
    para(box, "サイコロを何回もふると、合計 7 がいちばん多く出ます。理由は、7 になる組み合わせが 6 通りでいちばん多いからです（36 通り中 6 通り＝確率 1/6）。");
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
      g.textAlign = "left"; g.fillStyle = "#cfe0f5"; g.fillText("ふった回数 " + total + " 回　青＝出た割合　黄の線＝計算した確率", 8, 16);
    }
    var row = document.createElement("div"); row.className = "bar";
    [[1, "1回ふる"], [100, "100回"], [10000, "1万回"]].forEach(function (x) { var b = document.createElement("button"); b.className = "btn"; b.type = "button"; b.textContent = x[1]; b.onclick = function () { roll(x[0]); }; row.appendChild(b); });
    var r = document.createElement("button"); r.className = "btn"; r.type = "button"; r.textContent = "はじめから"; r.onclick = reset; row.appendChild(r);
    box.appendChild(row); reset();
  };

  // 単位円と sin・cos
  T.unitcircle = function (box) {
    head(box, "🎡 動かしてみよう：単位円と sin・cos");
    para(box, "半径1の円の上を点が回ります。点の<b>横の位置が cos</b>、<b>たての位置が sin</b> です。");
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
      g.fillStyle = "#cfe0f5"; g.font = "13px sans-serif"; g.fillText("sin のグラフ（0°〜360°）", x0, 24);
      info.innerHTML = "角 θ = <b>" + th + "°</b>　cos θ = <b style='color:#7cc4ff'>" + f2(Math.cos(t)) + "</b>　sin θ = <b style='color:#ff8fb1'>" + f2(Math.sin(t)) + "</b>" + (Math.abs(Math.cos(t)) > 1e-9 ? "　tan θ = <b>" + f2(Math.tan(t)) + "</b>" : "　tan θ は決まらない（cos θ = 0）");
    }
    var s = slider(box, "角 θ", 0, 360, 5, 30, function (v) { th = v; draw(); return v + "°"; }); s.up();
  };

  // 接線（微分）
  T.tangent = function (box) {
    head(box, "📈 動かしてみよう：接線のかたむき＝微分");
    para(box, "曲線 y = x³ − 3x の上で点を動かすと、その点での<b>接線のかたむき</b>（微分の値）が分かります。かたむきが 0 の所が、山と谷のてっぺんです。");
    var k = cv(box, 600, 360), x0 = 1.5, info = para(box, "");
    function f(x) { return x * x * x - 3 * x; } function d(x) { return 3 * x * x - 3; }
    function draw() {
      var xr = [-3, 3], yr = [-5, 5], A = axes(k, xr, yr);
      plot(k, A, f, xr, "#7cc4ff", 3);
      var m = d(x0), y0 = f(x0); plot(k, A, function (x) { return m * (x - x0) + y0; }, xr, "#ffd36b", 2);
      k.g.fillStyle = "#ff8fb1"; k.g.beginPath(); k.g.arc(A.X(x0), A.Y(y0), 6, 0, 7); k.g.fill();
      info.innerHTML = "x = <b>" + f2(x0) + "</b> のとき、かたむき f′(x) = 3x² − 3 = <b>" + f2(m) + "</b>　" + (Math.abs(m) < 0.05 ? "→ ここが山か谷！" : m > 0 ? "（右上がり）" : "（右下がり）");
    }
    var s = slider(box, "点の位置 x", -2.5, 2.5, 0.05, 1.5, function (v) { x0 = v; draw(); return f2(v); }); s.up();
  };

  // 数列：階段の積み上げ（等差・等比）
  T.sequence = function (box) {
    head(box, "🧱 くらべてみよう：たし算でふえる・かけ算でふえる");
    para(box, "毎回 <b>2 ずつ足す</b>（等差数列）と、毎回 <b>2 倍する</b>（等比数列）。はじめは同じくらいでも、すぐに大きな差がつきます。");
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
      info.innerHTML = "第 " + n + " 項　<span style='color:#7cc4ff'>等差（1, 3, 5, …）＝ " + ar[n - 1] + "</span>　<span style='color:#ff8fb1'>等比（1, 2, 4, …）＝ " + ge[n - 1] + "</span>";
    }
    var s = slider(box, "何番目まで", 2, 16, 1, 8, function (v) { n = v; draw(); return v + " 番目"; }); s.up();
  };

  // 対数：指数と対数のグラフ
  T.exponent = function (box) {
    head(box, "🔁 動かしてみよう：指数と対数は「うら返し」");
    para(box, "y = aˣ（青）と y = logₐx（ピンク）は、直線 y = x（点線）で折り返した形です。");
    var k = cv(box, 600, 380), a = 2;
    function draw() {
      var xr = [-4, 8], yr = [-4, 8], A = axes(k, xr, yr);
      k.g.setLineDash([5, 5]); plot(k, A, function (x) { return x; }, xr, "#556b88", 1.5); k.g.setLineDash([]);
      plot(k, A, function (x) { return Math.pow(a, x); }, xr, "#7cc4ff", 3);
      plot(k, A, function (x) { return x > 0 ? Math.log(x) / Math.log(a) : NaN; }, [0.01, 8], "#ff8fb1", 3);
    }
    var s = slider(box, "底 a", 0.2, 4, 0.1, 2, function (v) { a = Math.abs(v - 1) < 0.05 ? 1.1 : v; draw(); return f2(a) + (a < 1 ? "（1より小さいと右下がり）" : ""); }); s.up();
  };

  // ベクトルの足し算
  T.vector = function (box) {
    head(box, "➡️ 動かしてみよう：ベクトルの足し算");
    para(box, "矢印 a（青）のあとに矢印 b（ピンク）をつなぐと、a + b（黄）になります。");
    var k = cv(box, 600, 360), ax = 3, ay = 1, bx = 1, by = 2, info = para(box, "");
    function draw() {
      var A = axes(k, [-6, 6], [-4, 5]), g = k.g;
      function arrow(x1, y1, x2, y2, col) {
        var X1 = A.X(x1), Y1 = A.Y(y1), X2 = A.X(x2), Y2 = A.Y(y2), an = Math.atan2(Y2 - Y1, X2 - X1);
        g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(X1, Y1); g.lineTo(X2, Y2); g.stroke();
        g.beginPath(); g.moveTo(X2, Y2); g.lineTo(X2 - 12 * Math.cos(an - 0.4), Y2 - 12 * Math.sin(an - 0.4)); g.lineTo(X2 - 12 * Math.cos(an + 0.4), Y2 - 12 * Math.sin(an + 0.4)); g.fill();
      }
      arrow(0, 0, ax + bx, ay + by, "#ffd36b"); arrow(0, 0, ax, ay, "#7cc4ff"); arrow(ax, ay, ax + bx, ay + by, "#ff8fb1");
      info.innerHTML = "a = (" + ax + ", " + ay + ")　b = (" + bx + ", " + by + ")　→　a + b = (<b>" + (ax + bx) + "</b>, <b>" + (ay + by) + "</b>)";
    }
    [["a の横", -4, 4, 3, function (v) { ax = v; }], ["a のたて", -3, 3, 1, function (v) { ay = v; }], ["b の横", -4, 4, 1, function (v) { bx = v; }], ["b のたて", -3, 3, 2, function (v) { by = v; }]].forEach(function (z) {
      slider(box, z[0], z[1], z[2], 1, z[3], function (v) { z[4](v); draw(); return v; }).up();
    });
  };
})();
