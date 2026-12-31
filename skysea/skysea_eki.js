// ・電車とバスの絵より上に描く。字が重なる所は、大きな駅（乗り入れる路線が多い・新幹線・県庁の駅）を先に置く
// ・近づくほど多く出す。同じ名前は 350m 以内を1つにまとめ（data/eki.json）、画面で近い所にもう1つは出さない
// ・「地名」のボタンを切ると駅名も消える。確かめ用に ?eki=0 で出さない
// ・英語のページ：英語の地図（lang/enmap.js、OpenStreetMap）がもう持っている英語の駅名を、日本語の名前と場所が合う駅だけに使う。英語名が分からない駅は出さない（作らない）
(function () {
  "use strict";
  var C = window.SkyCore; if (!C || /[?&]eki=0(&|$)/.test(location.search)) return;
  var pb = [];   // KASANARI-20261229 いま出ている札の場所
  var EN = !!(window.HD_LANG && HD_LANG.en), E = null, IX = {}, SP = new Map(), last = [], key = "", ver = 0, asked = false;
  function mx(lon) { return (lon + 180) / 360; }
  function my(lat) { var s = Math.sin(lat * Math.PI / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); }
  function on() { try { return localStorage.getItem("skyseaPlaces") !== "0"; } catch (e) { return true; } }
  function nz(s) { return String(s).normalize("NFKC").replace(/\s+/g, "").replace(/駅$/, "").replace(/[ヶケがガ]/g, "ケ").replace(/[ノ之]/g, "の"); }
  function load() {   // 駅の表は、近づいた時に初めて読む
    if (asked) return; asked = true;
    fetch("data/eki.json?v=20261228a").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      E = j.eki.map(function (r) { return { n: r[0], x: mx(r[2]), y: my(r[1]), s: r[3], en: null }; });
      if (EN) { E.forEach(function (e) { var k = nz(e.n); (IX[k] = IX[k] || []).push(e); }); if (window.ENMAP && ENMAP.relay) ENMAP.relay(); }
      C.redraw();
    }).catch(function () { setTimeout(function () { asked = false; }, 15000); });
  }
  function find(q) {   // 英語の地図の駅 → 同じ日本語名で、いちばん近い駅（約 800m まで）
    if (!E || !q.ja) return null; if (q.eki !== undefined) return q.eki;
    var L = IX[nz(q.ja)] || [], b = null, bd = 2.4e-5; L.forEach(function (e) { var d = Math.hypot(e.x - q.wx, e.y - q.wy); if (d < bd) { bd = d; b = e; } });
    return (q.eki = b);
  }
  function takes(q) { return !!find(q); }
  function learn() { if (window.ENMAP && ENMAP.rails) ENMAP.rails(function (q) { if (q.lk) return; if (!E) return; q.lk = 1; var e = find(q); if (e && !e.en) { e.en = q.t; ver++; } }); }
  // 白い札に濃い字。1回かいた札をためて使う（軽くするため）
  function plate(t, fs, d) {
    var k = fs + "|" + d + "|" + t, c = SP.get(k); if (c) return c;
    if (SP.size > 700) SP.clear();
    c = document.createElement("canvas"); var q = c.getContext("2d"), f = "700 " + fs + "px 'Yu Gothic UI','Hiragino Sans','Noto Sans CJK JP',system-ui,sans-serif"; q.font = f;
    var w = Math.ceil(q.measureText(t).width) + 10, h = fs + 8; c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); c.w = w; c.h = h;
    q.scale(d, d); q.font = f; q.textAlign = "center"; q.textBaseline = "middle";
    q.fillStyle = "#fff"; q.strokeStyle = "rgba(10,30,55,.8)"; q.lineWidth = 1.2; q.beginPath();
    if (q.roundRect) q.roundRect(0.8, 0.8, w - 1.6, h - 1.6, 4); else q.rect(0.8, 0.8, w - 1.6, h - 1.6);
    q.fill(); q.stroke(); q.fillStyle = "#0b2340"; q.fillText(t, w / 2, h / 2 + 0.5); SP.set(k, c); return c;
  }
  function spots() { var a = [], k = 0; [window.SkyTrain, window.SkyBus, window.SkyBusJP].forEach(function (L, i) { var h = L && L.spots ? L.spots() : []; if (i) h.forEach(function (p) { k += Math.round(p.x / 6) * 7 + Math.round(p.y / 6); }); a = a.concat(h); }); a.bk = k; return a; }
  function draw() {
    var v = C.view, z = v.z; if (z < (EN ? 12.5 : 9) || !on()) { last = []; key = ""; return; }
    if (!E) { load(); return; } if (EN) learn();
    var g = C.g(), D = C.dims(), W = D[0], H = D[1], s = 256 * Math.pow(2, z), d = Math.min(2, window.devicePixelRatio || 1);
    var min = z < 10 ? 13 : z < 11 ? 5 : z < 12 ? 4 : -9, fs = z < 12 ? 12 : z < 14 ? 13 : EN ? 14 : 15, pad = z < 12 ? 30 : z < 14 ? 4 + 13 * (14 - z) : 3, same = 230; if (EN && z < 15) pad += 9;   // 広く見る時ほど間をあける（電車とバスの絵を隠さない）
    var hx = (W / 2 + 110) / s, hy = (H / 2 + 30) / s, box = [], a0 = g.globalAlpha, TS = z >= 13 ? spots() : [], nk = [v.cx, v.cy, z, W, H, d, ver, TS.length, TS.bk].join(); g.globalAlpha = 1;
    if (nk === key) { paint(g, d); g.globalAlpha = a0; return; }   // 地図が動いていない間は、前に決めた置き場所をそのまま使う
    for (var i = 0; i < E.length; i++) {
      var e = E[i], nm = EN ? e.en : e.n; if (e.s < min) break; if (!nm) continue;   // 表は大きな駅から順
      var dx = e.x - v.cx, dy = e.y - v.cy; if (dx < -0.5) dx += 1; if (dx > hx || dx < -hx || dy > hy || dy < -hy) continue;
      var x = dx * s + W / 2, y = dy * s + H / 2, c = plate(nm, fs, d), ok = null, two = false;
      for (var t = TS.length ? 0 : 4; t < 6 && !ok && !two; t++) {              // 駅のすぐ上、だめなら下
        var dn = t % 2, off = t > 1 && t < 4 ? 24 : 9, b = [x - c.w / 2, dn ? y + off : y - off - c.h, 0, 0]; b[2] = b[0] + c.w; b[3] = b[1] + c.h; ok = b;
        if (t < 4) for (var u = 0; u < TS.length; u++) { var q = TS[u]; if (q.x > b[0] - 8 && q.x < b[2] + 8 && q.y > b[1] - 7 && q.y < b[3] + 7) { ok = null; break; } }
        if (!ok) continue;
        for (var k = 0; k < box.length; k++) {
          var o = box[k]; if (o.j === e.n && Math.abs(o.x - x) < same && Math.abs(o.y - y) < same) { two = true; ok = null; break; }
          if (b[0] - pad < o.b[2] && b[2] + pad > o.b[0] && b[1] - pad < o.b[3] && b[3] + pad > o.b[1]) { ok = null; break; }
        }
      }
      if (ok) box.push({ n: nm, j: e.n, x: x, y: y, b: ok, c: c });
    }
    last = box; key = nk; paint(g, d); g.globalAlpha = a0;
  }
  function paint(g, d) { pb = []; for (var m = 0; m < last.length; m++) { var p = last[m]; if (window.SkyPack && SkyPack.on() && SkyPack.boxed(p.b)) continue; pb.push([p.b[0] - 1, p.b[1] - 1, p.b[2] + 1, p.b[3] + 1]); g.drawImage(p.c, Math.round(p.b[0]), Math.round(p.b[1]), p.c.width / d, p.c.height / d); } }
  window.SkyEki = { boxes: function () { return pb; }, draw: draw, takes: takes, list: function () { return last.map(function (p) { return p.n; }); }, n: function () { return E ? E.length : 0; } };
})();
