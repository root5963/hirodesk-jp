// ・公開データ（GTFS）から作った路線の形と停留所を、少し拡大したときに出す（名古屋市営バスから。京都・大阪は公開・承認が済みしだい足す）
// ・データは citybus_build.py が data/citybus/ に作る。出典：名古屋市交通局（CC BY 4.0）
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C) return;
  var show = true;
  try { show = localStorage.getItem("skyseaCityBus") !== "0"; } catch (e) { }
  var feeds = [];   // { name, color, lines:[{n,c,p,bb}], stops }
  function getJ(u) { return fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function load() {
    getJ("data/citybus/index.json").then(function (ix) {
      return Promise.all((ix.feeds || []).map(function (f) { return getJ("data/citybus/" + f.key + ".json"); }));
    }).then(function (docs) {
      feeds = docs.map(function (d) {
        (d.lines || []).forEach(function (l) {
          var a = 90, b = -90, c = 180, e = -180;
          l.p.forEach(function (q) { if (q[0] < a) a = q[0]; if (q[0] > b) b = q[0]; if (q[1] < c) c = q[1]; if (q[1] > e) e = q[1]; });
          l.bb = [a, b, c, e];
        });
        return d;
      });
      addAttr(); C.redraw();
    }).catch(function () { });
  }
  function draw() {
    if (!show || !feeds.length) return;
    var g = C.g(), z = C.view.z, wh = C.dims(), W = wh[0], H = wh[1];
    if (z < 10) return;   // 都市が見えるくらい拡大したときだけ
    var tl = C.fromScr ? C.fromScr(0, 0) : null, br = C.fromScr ? C.fromScr(W, H) : null;
    feeds.forEach(function (f) {
      g.save(); g.lineJoin = "round"; g.lineCap = "round";
      g.globalAlpha = z < 12 ? 0.45 : 0.7; g.lineWidth = z < 12 ? 1.2 : z < 14 ? 2 : 3;
      (f.lines || []).forEach(function (l) {
        if (tl && br && (l.bb[1] < br[0] || l.bb[0] > tl[0] || l.bb[3] < tl[1] || l.bb[2] > br[1])) return;   // 画面の外
        g.beginPath();
        for (var i = 0; i < l.p.length; i++) { var s = C.toScr(l.p[i][0], l.p[i][1]); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); }
        g.strokeStyle = l.c || "#2e7d32"; g.stroke();
      });
      g.restore();
      if (z >= 12.5) {   // 停留所
        var r = z < 14 ? 2.2 : 3.2;
        (f.stops || []).forEach(function (st) {
          var s = C.toScr(st[1], st[2]);
          if (s[0] < -20 || s[1] < -20 || s[0] > W + 20 || s[1] > H + 20) return;
          g.beginPath(); g.arc(s[0], s[1], r + 1.2, 0, 6.2832); g.fillStyle = "rgba(0,0,0,.6)"; g.fill();
          g.beginPath(); g.arc(s[0], s[1], r, 0, 6.2832); g.fillStyle = "#b9f6ca"; g.fill();
          if (z >= 15) C.label(s[0] + r + 4, s[1], st[0], 11, false);
        });
      }
    });
  }
  function addAttr() {
    var at = document.getElementById("attr");
    if (at && !document.getElementById("cbAttr")) at.insertAdjacentHTML("beforeend", "<span id='cbAttr'> ／ 市バスの路線 " + feeds.map(function (f) { return C.esc(f.source || f.name) + "（" + C.esc(f.license || "") + "）"; }).join("・") + "</span>");
  }
  function addButton() {
    var zb = document.querySelector(".zb"), day = document.getElementById("dayB");
    if (!zb || document.getElementById("cityBusB")) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "cityBusB"; b.textContent = "市バス路線";
    b.title = "市バスの路線と停留所（名古屋市営バス）の表示を切り替え。少し拡大すると出ます";
    zb.insertBefore(b, day);
    function pb() { if (C.zbSet) C.zbSet(b, show); }
    b.onclick = function () { show = !show; try { localStorage.setItem("skyseaCityBus", show ? "1" : "0"); } catch (e) { } pb(); C.redraw(); };
    pb();
  }
  window.SkyCityBus = { draw: draw, feeds: function () { return feeds.map(function (f) { return { name: f.name, lines: (f.lines || []).length, stops: (f.stops || []).length }; }); } };
  addButton(); load();
})();
