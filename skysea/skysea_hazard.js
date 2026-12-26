// ・データ：ハザードマップポータルサイト「重ねるハザードマップ」のオープンデータ（国土地理院が配る地図タイル。登録不要・無料）
//   洪水（想定最大規模）／土砂災害警戒区域（土石流・急傾斜地の崩壊・地すべり。国土数値情報をもとに国土地理院が加工）／津波／高潮
// ・右のボタンの列の「災害」を押すと、左下に5種類の切り替えが出る。最初はどれも消してある（押した種類だけ読み込む）
// ・日本の範囲だけ。地図を動かすたびに、見えている所のタイルだけを読み込む
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C) return;
  var B = "https://disaportaldata.gsi.go.jp/raster/";
  var KINDS = [
    { k: "naisui", n: "下水・水路（内水）", d: "大雨で下水道や水路から水があふれたときに、水につかる深さ。公開している市町村だけ", u: ["02_naisui_data"], blue: true },
    { k: "flood", n: "洪水", d: "川があふれたときに水につかる深さ（想定しうる最大の雨）", u: ["01_flood_l2_shinsuishin_data"] },
    { k: "dosha", n: "土砂災害", d: "土石流・がけ崩れ・地すべりのおそれがある区域", u: ["05_dosekiryukeikaikuiki", "05_kyukeishakeikaikuiki", "05_jisuberikeikaikuiki"] },
    { k: "tsunami", n: "津波", d: "津波で水につかる深さ", u: ["04_tsunami_newlegend_data"] },
    { k: "takashio", n: "高潮", d: "台風などの高潮で水につかる深さ", u: ["03_hightide_l2_shinsuishin_data"] }];
  var on = {}, panel = false, box = null, btn = null, IMG = {}, order = [], pend = 0;
  try { on = JSON.parse(localStorage.getItem("skyseaHazard") || "{}") || {}; panel = localStorage.getItem("skyseaHazardPanel") === "1"; } catch (e) { on = {}; }
  function any() { for (var i = 0; i < KINDS.length; i++) if (on[KINDS[i].k]) return true; return false; }
  // 2026-12-26 内水だけ：元の薄い黄色・桃色を、浅い＝明るい青、深い＝濃い紺に塗り直す（元の色の濃さの順番はそのまま）
  function toBlue(im) {
    var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    var q = c.getContext("2d"); q.drawImage(im, 0, 0);
    var d = q.getImageData(0, 0, c.width, c.height), a = d.data;
    for (var i = 0; i < a.length; i += 4) {
      if (!a[i + 3]) continue;
      var p = a[i + 1] > 230 ? [70, 170, 255] : a[i + 1] > 200 ? [30, 100, 235] : a[i + 1] > 160 ? [50, 50, 190] : [60, 20, 130];
      a[i] = p[0]; a[i + 1] = p[1]; a[i + 2] = p[2];
    }
    q.putImageData(d, 0, 0); return c;
  }
  function tile(u, z, x, y, blue) {
    var key = u + "/" + z + "/" + x + "/" + y, o = IMG[key];
    if (o) return o;
    o = IMG[key] = { ok: false, img: new Image() };
    o.img.crossOrigin = "anonymous";          // 地図の絵を外へ書き出す機能をこわさないため
    o.img.onload = function () { if (blue) { try { o.img = toBlue(o.img); } catch (e) { } } o.ok = true; pend++; setTimeout(function () { if (pend) { pend = 0; C.redraw(); } }, 120); };
    o.img.onerror = function () { o.bad = true; };          // その場所にデータが無いタイルは 404 になる（正常）
    o.img.src = B + u + "/" + z + "/" + x + "/" + y + ".png";
    order.push(key);
    if (order.length > 700) { var old = order.splice(0, 200); for (var i = 0; i < old.length; i++) delete IMG[old[i]]; }
    return o;
  }
  function draw() {
    if (!any()) return;
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1];
    var c = C.fromScr(W / 2, H / 2), lo = ((c[1] + 180) % 360 + 360) % 360 - 180;
    var tl = C.fromScr(0, 0), br = C.fromScr(W, H);
    if (Math.max(tl[0], br[0]) < 20 || Math.min(tl[0], br[0]) > 46.5) return;          // 日本の緯度の外
    var p0 = C.toScr(c[0], c[1]), p1 = C.toScr(c[0], c[1] + 0.01), ppd = (p1[0] - p0[0]) / 0.01, Ww = 360 * ppd;
    if (!(Ww > 256)) return;
    var xL = p0[0] - (lo + 180) * ppd, yT = C.toScr(0, c[1])[1] - Ww / 2;
    var z = Math.max(2, Math.min(17, Math.round(Math.log(Ww / 256) / Math.LN2))), n = Math.pow(2, z), ts = Ww / n;
    var x0 = Math.max(0, Math.floor((0 - xL) / ts)), x1 = Math.min(n - 1, Math.floor((W - xL) / ts));
    var y0 = Math.max(0, Math.floor((0 - yT) / ts)), y1 = Math.min(n - 1, Math.floor((H - yT) / ts));
    // 日本の経度（122〜154度）にかかるタイルだけ
    var jx0 = Math.floor((122 + 180) / 360 * n), jx1 = Math.floor((154 + 180) / 360 * n);
    x0 = Math.max(x0, jx0); x1 = Math.min(x1, jx1);
    if (x1 < x0 || y1 < y0 || (x1 - x0 + 1) * (y1 - y0 + 1) > 120) return;
    g.save(); g.globalAlpha = 0.72; g.imageSmoothingEnabled = true;
    for (var i = 0; i < KINDS.length; i++) {
      if (!on[KINDS[i].k]) continue;
      g.globalAlpha = KINDS[i].blue ? 0.6 : 0.72;
      for (var j = 0; j < KINDS[i].u.length; j++)
        for (var x = x0; x <= x1; x++)
          for (var y = y0; y <= y1; y++) {
            var o = tile(KINDS[i].u[j], z, x, y, KINDS[i].blue);
            if (o.ok) g.drawImage(o.img, xL + x * ts, yT + y * ts, ts + 0.5, ts + 0.5);
          }
    }
    g.restore();
  }
  function save() { try { localStorage.setItem("skyseaHazard", JSON.stringify(on)); localStorage.setItem("skyseaHazardPanel", panel ? "1" : "0"); } catch (e) { } }
  function paint() {
    if (btn) btn.className = any() ? "on" : "off";
    if (!box) return;
    box.style.display = panel ? "block" : "none";
    if (!panel) return;
    var e = C.esc;
    box.innerHTML = "⚠ 災害リスク（日本）<span style='font-weight:400;font-size:12px;color:#9fb0c3'>　見たい種類を押す（何度でも切り替え可）</span><div style='margin-top:6px;display:flex;flex-wrap:wrap;gap:6px'>" +
      KINDS.map(function (k) { return "<button type='button' data-k='" + k.k + "' title='" + e(k.d) + "' style='font:700 13px inherit;padding:5px 12px;border-radius:14px;cursor:pointer;border:1px solid " + (on[k.k] ? "#ffb74d;background:#3a2c12;color:#ffd58a" : "#3b4a5c;background:#17212c;color:#cfd9e6") + "'>" + e(k.n) + (on[k.k] ? " ✓" : "") + "</button>"; }).join("") +
      "</div><div style='font-weight:400;font-size:12px;line-height:1.5;color:#9fb0c3;margin-top:6px'>色が濃いほど深く水につかる想定です（洪水・下水や水路・津波・高潮）。土砂災害は区域に色が付きます。下水・水路（内水）は、公開している市町村の分だけ出ます。地図を拡大すると細かく出ます。色の付いていない所が安全という意味ではありません。<br>出典：ハザードマップポータルサイト（国土交通省・都道府県・市町村。土砂災害は国土数値情報をもとに国土地理院が加工）</div>";
  }
  function place() {
    if (!box) return; var up = 0;
    ["intlBox", "wrBox", "seaBox"].forEach(function (id) { var b = document.getElementById(id); if (b && b.style.display !== "none") up += b.offsetHeight + 8; });
    box.style.bottom = (126 + up) + "px";
  }
  function addUi() {
    var zb = document.querySelector(".zb");
    if (zb && !btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.id = "hazB"; btn.textContent = "災害"; btn.title = "洪水・土砂災害・津波・高潮のおそれがある区域を重ねる";
      btn.onclick = function () { panel = !panel; save(); paint(); place(); };
      zb.appendChild(btn);
      // 2026-11-29 3D都市（PLATEAU）の画面への入口。地図「空と海」は平面なので、3Dは別の画面で見る
      var b3 = document.createElement("button"); b3.type = "button"; b3.id = "p3dB"; b3.textContent = "3D都市"; b3.title = "建物の3D（国土交通省 PLATEAU）を別の画面で見る。東京・大阪・札幌・福岡など";
      b3.onclick = function () { var w = null; try { w = window.open("plateau3d.html", "_blank"); } catch (e) { } if (!w) location.href = "plateau3d.html"; };
      zb.appendChild(b3);
    }
    if (!box) {
      box = document.createElement("div"); box.id = "hazBox";
      box.style.cssText = "position:fixed;left:10px;bottom:126px;z-index:2147482000;font:700 14px 'Yu Gothic UI','Hiragino Sans',sans-serif;line-height:1.4;color:#eaf2ff;background:rgba(18,32,47,.95);border:1px solid #c9821f;border-radius:12px;padding:8px 12px;max-width:min(78vw,480px)";
      box.onclick = function (ev) {
        var k = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-k");
        if (!k) return;
        on[k] = !on[k]; save(); paint(); C.redraw();
      };
      document.body.appendChild(box);
    }
    paint(); place();
  }
  window.SkyHazard = { draw: draw, state: function () { var ok = 0, bad = 0, all = 0; for (var k in IMG) { all++; if (IMG[k].ok) ok++; if (IMG[k].bad) bad++; } return { on: on, panel: panel, tiles: all, ok: ok, bad: bad }; }, set: function (k, v) { on[k] = !!v; save(); paint(); C.redraw(); } };
  setTimeout(addUi, 0);
  setInterval(place, 1000);
})();
