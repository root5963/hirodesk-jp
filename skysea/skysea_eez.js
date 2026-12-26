// ・データ：eez/eez_jp.json（eez_fetch.py → eez_build.py。元は Marine Regions／Flanders Marine Institute、CC BY 4.0）
// ・日本の排他的経済水域（EEZ・200海里）の境目＝青の太線、まだ決まっていない境目＝青の点線
//   領海（12海里）＝水色の線、接続水域（24海里）＝水色の点線、ほかの国どうしの境目＝灰色
//   主張が重なる海域・共同の海域＝紫／橙の点線で囲み、名前を出す
// ・右のボタンの列の「水域」で出す・消す。左下の箱に線の見方
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C) return;
  var doc = null, show = true, box = null, btn = null, open = false;
  try { show = localStorage.getItem("skyseaEez") !== "0"; } catch (e) { }
  var JP = "#3b9cff", TER = "#63e6be", OTHC = "#8a96a8", CLAIM = "#da77f2", JOINT = "#ffa94d";
  function load() {
    fetch("eez/eez_jp.json?v=20261129a").then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { doc = j; paint(); C.redraw(); }).catch(function () { });
  }
  function path(g, c, W, H) {
    var any = false, lastIn = false;
    g.beginPath();
    for (var i = 0; i < c.length; i += 2) {
      var p = C.toScr(c[i + 1], c[i]);
      if (i === 0) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]);
      if (p[0] > -50 && p[0] < W + 50 && p[1] > -50 && p[1] < H + 50) any = true;
    }
    return any;
  }
  function stroke(g, c, W, H, col, w, dash, a) {
    if (!path(g, c, W, H)) return;
    g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.stroke();
  }
  function draw() {
    if (!show || !doc) return;
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1], z = C.view.z;
    g.save(); g.lineJoin = "round"; g.lineCap = "round";
    // ほかの国どうし
    doc.oth.forEach(function (l) { stroke(g, l.c, W, H, OTHC, 1, l.d ? [4, 4] : [], 0.55); });
    // 接続水域・領海（縮小しすぎたら出さない）
    if (z >= 4.5) {
      doc.cont.forEach(function (c) { stroke(g, c, W, H, TER, 1, [2, 4], 0.6); });
      doc.ter.forEach(function (c) { stroke(g, c, W, H, TER, z >= 7 ? 1.8 : 1.2, [], 0.85); });
    }
    // 主張が重なる海域・共同の海域
    doc.area.forEach(function (a) {
      var col = a.k === "joint" ? JOINT : CLAIM;
      a.rings.forEach(function (c) {
        if (!path(g, c, W, H)) return;
        g.globalAlpha = 0.12; g.fillStyle = col; g.fill();
        g.globalAlpha = 0.9; g.strokeStyle = col; g.lineWidth = 1.6; g.setLineDash([6, 4]); g.stroke();
      });
    });
    // 日本のEEZの境目（いちばん上に太く）
    doc.jp.forEach(function (l) {
      if (!path(g, l.c, W, H)) return;
      g.setLineDash(l.d ? [8, 6] : []); g.globalAlpha = 0.5; g.strokeStyle = "#000"; g.lineWidth = 4.5; g.stroke();
      g.globalAlpha = 0.95; g.strokeStyle = JP; g.lineWidth = 2.4; g.stroke();
    });
    g.setLineDash([]);
    // 名前
    if (z >= 4) {
      g.globalAlpha = 1; g.font = "600 12px 'Yu Gothic UI',sans-serif"; g.textAlign = "center";
      doc.area.forEach(function (a) {
        if (!a.at || a.at[0] == null) return;
        var p = C.toScr(a.at[1], a.at[0]); if (p[0] < 0 || p[0] > W || p[1] < 0 || p[1] > H) return;
        var t = a.n.split("：");
        g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.85)"; g.fillStyle = a.k === "joint" ? JOINT : CLAIM;
        g.strokeText(t[0], p[0], p[1]); g.fillText(t[0], p[0], p[1]);
        if (t[1] && z >= 5.5) { g.font = "400 11px 'Yu Gothic UI',sans-serif"; g.strokeText(t[1], p[0], p[1] + 14); g.fillText(t[1], p[0], p[1] + 14); g.font = "600 12px 'Yu Gothic UI',sans-serif"; }
      });
    }
    g.restore();
  }
  function sw(col, dash, w) { return "<svg width='34' height='10' style='vertical-align:middle;margin-right:6px'><line x1='2' y1='5' x2='32' y2='5' stroke='" + col + "' stroke-width='" + (w || 2.5) + "' " + (dash ? "stroke-dasharray='" + dash + "'" : "") + "/></svg>"; }
  function paint() {
    if (btn) btn.className = show ? "on" : "off";
    if (!box) return;
    box.style.display = show ? "block" : "none";
    if (!show) return;
    var h = "🌊 海の境目（水域）　<span style='font-weight:400;font-size:12px;color:#9fb0c3'>" + (open ? "押すと閉じる" : "押すと説明") + "</span>" +
      "<div style='font-weight:400;font-size:12.5px;line-height:1.7;margin-top:3px'>" +
      sw(JP) + "日本の排他的経済水域（EEZ）の境目<br>" +
      sw(JP, "8,6") + "境目がまだ決まっていない所<br>" +
      sw(TER, "", 1.8) + "領海（岸から12海里＝約22km）<br>" +
      sw(TER, "2,4", 1.2) + "接続水域（24海里＝約44km）<br>" +
      sw(CLAIM, "6,4", 1.8) + "主張が重なる海域　" + sw(JOINT, "6,4", 1.8) + "共同の区域<br>" +
      sw(OTHC, "", 1.2) + "ほかの国どうしの境目</div>";
    if (open) {
      h += "<div style='font-weight:400;font-size:12px;line-height:1.55;color:#cfd8e3;margin-top:4px'>" +
        "<b>領海</b>：その国の海。外国の船は通るだけなら認められる（無害通航）。<br>" +
        "<b>接続水域</b>：密輸・密入国などを取り締まれる海。<br>" +
        "<b>排他的経済水域（EEZ）</b>：岸から200海里（約370km）まで。魚や海底資源を取る権利がその国にある。外国の漁船はその国の許可がないと漁ができない。となりの国と200海里が重なる所は、話し合いで決めた線か、まん中の線（中間線）で分けて描いてあります。<br>" +
        "漁業の協定（日韓・日中の暫定水域など）で別に決まっている海域は、この線とは別で、ここには描いていません。<br>" +
        "<span style='color:#9fb0c3'>出典：Flanders Marine Institute (2023) Maritime Boundaries Geodatabase v12（<a href='https://www.marineregions.org/' target='_blank' rel='noopener' style='color:#9fd3ff' onclick='event.stopPropagation()'>Marine Regions</a>、CC BY 4.0）。国際的な研究用データで、日本政府の公式の線とは細部が違うことがあります。</span></div>";
    }
    box.innerHTML = h;
  }
  function place() {
    if (!box) return; var up = 0;
    ["intlBox", "wrBox", "seaBox", "hazBox", "medBox", "fishBox"].forEach(function (id) { var b = document.getElementById(id); if (b && b.style.display !== "none") up += b.offsetHeight + 8; });
    box.style.bottom = (126 + up) + "px";
  }
  function addUi() {
    var zb = document.querySelector(".zb");
    if (zb && !btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.id = "eezB"; btn.textContent = "水域"; btn.title = "日本の領海・接続水域・排他的経済水域（EEZ）の線を出す・消す";
      btn.onclick = function () { show = !show; try { localStorage.setItem("skyseaEez", show ? "1" : "0"); } catch (e) { } paint(); C.redraw(); };
      zb.appendChild(btn);
    }
    if (!box) {
      box = document.createElement("div"); box.id = "eezBox";
      box.style.cssText = "position:fixed;left:10px;bottom:126px;z-index:2147482000;font:700 14px 'Yu Gothic UI','Hiragino Sans',sans-serif;line-height:1.4;color:#eaf2ff;background:rgba(18,32,47,.93);border:1px solid " + JP + ";border-radius:12px;padding:8px 12px;max-width:min(74vw,400px);cursor:pointer";
      box.onclick = function () { open = !open; paint(); };
      document.body.appendChild(box);
    }
    paint(); place();
  }
  window.SkyEez = { draw: draw, set: function (v) { show = !!v; paint(); C.redraw(); }, state: function () { return { show: show, jp: doc && doc.jp.length, ter: doc && doc.ter.length, area: doc && doc.area.map(function (a) { return a.k; }) }; } };
  setTimeout(addUi, 0); load();
  setInterval(place, 1000);
})();
