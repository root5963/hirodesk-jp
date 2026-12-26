// ・データ：厚生労働省 医療情報ネット（ナビイ）オープンデータ（病院 約7,400・診療所 約75,000。CC BY・無料）。med_build.py が 0.5 度のます目ごとに分けたもの
// ・右のボタンの列の「病院」で切り替え。左下の箱に、基準の場所（現在地／携帯の足あと／地図のまん中）から近い順の一覧
// ・現在地（GPS）は、https で開いたとき（携帯の Tailscale のアドレスなど）だけブラウザーが教えてくれる。取れないときは地図のまん中を基準にする
(function () {
  "use strict";
  var C = window.SkyCore;
  if (!C) return;
  var show = false, onlyH = true, box = null, btn = null, meta = null, CELL = {}, ref = null, refKind = "center", gpsMsg = "", lastKey = "", list = [];
  try { show = localStorage.getItem("skyseaMed") === "1"; onlyH = localStorage.getItem("skyseaMedAll") !== "1"; } catch (e) { }
  var G = 0.5;
  function km(a, b, c, d) { var f = Math.PI / 180, x = (d - b) * f * Math.cos((a + c) * f / 2), y = (c - a) * f; return 6371 * Math.sqrt(x * x + y * y); }
  function need(la, lo) {
    var k = Math.floor(la / G) + "_" + Math.floor(lo / G);
    if (CELL[k] !== undefined || !meta || meta.cells.indexOf(k) < 0) return;
    CELL[k] = null;
    fetch("med/c_" + k + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { CELL[k] = j; lastKey = ""; C.redraw(); calc(); }).catch(function () { CELL[k] = []; });
  }
  function center() { var wh = C.dims(); return C.fromScr(wh[0] / 2, wh[1] / 2); }
  function refPt() { if (ref && refKind !== "center") return ref; var c = center(); return [c[0], ((c[1] + 180) % 360 + 360) % 360 - 180]; }
  function calc() {
    if (!show || !meta) return;
    var p = refPt(), out = [];
    for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) need(p[0] + i * G, p[1] + j * G);
    for (var k in CELL) {
      var a = CELL[k]; if (!a) continue;
      for (var n = 0; n < a.length; n++) {
        var f = a[n]; if (onlyH && f[3] !== "h") continue;
        if (Math.abs(f[1] - p[0]) > 0.6 || Math.abs(f[2] - p[1]) > 0.8) continue;
        out.push([km(p[0], p[1], f[1], f[2]), f]);
      }
    }
    out.sort(function (x, y) { return x[0] - y[0]; });
    list = out.slice(0, 15); paint();
  }
  function draw() {
    if (!show || !meta) return;
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1], tl = C.fromScr(0, 0), br = C.fromScr(W, H);
    var la0 = Math.min(tl[0], br[0]), la1 = Math.max(tl[0], br[0]), span = la1 - la0, c = center();
    var key = c[0].toFixed(3) + "," + c[1].toFixed(3) + "," + span.toFixed(3);
    if (key !== lastKey) { lastKey = key; if (refKind === "center") setTimeout(calc, 250); }
    var p = refPt(), s0 = C.toScr(p[0], p[1]);
    g.save();
    if (span <= 2.2) {
      var lo0 = Math.min(tl[1], br[1]), lo1 = Math.max(tl[1], br[1]);
      for (var a = Math.floor(la0 / G); a <= Math.floor(la1 / G); a++) for (var b = Math.floor(lo0 / G); b <= Math.floor(lo1 / G); b++) need(a * G + 0.01, b * G + 0.01);
      var clinics = !onlyH && span <= 0.5, names = span <= 0.16;
      for (var k in CELL) {
        var arr = CELL[k]; if (!arr) continue;
        for (var n = 0; n < arr.length; n++) {
          var f = arr[n], isH = f[3] === "h";
          if (!isH && !clinics) continue;
          if (f[1] < la0 || f[1] > la1 || f[2] < lo0 || f[2] > lo1) continue;
          var s = C.toScr(f[1], f[2]);
          if (isH) {
            var r = span <= 0.5 ? 7 : 4.5;
            g.fillStyle = "#ffffff"; g.fillRect(s[0] - r, s[1] - r, 2 * r, 2 * r);
            g.fillStyle = "#e53935"; g.fillRect(s[0] - r * 0.25, s[1] - r * 0.75, r * 0.5, r * 1.5); g.fillRect(s[0] - r * 0.75, s[1] - r * 0.25, r * 1.5, r * 0.5);
            if (names) C.label(s[0] + r + 4, s[1], f[0], 11, false);
          } else { g.fillStyle = "#57d38c"; g.beginPath(); g.arc(s[0], s[1], 2.6, 0, 6.2832); g.fill(); }
        }
      }
    }
    // 基準の場所（青い丸）と、いちばん近い所への線
    g.strokeStyle = "#4fc3f7"; g.lineWidth = 2.5; g.beginPath(); g.arc(s0[0], s0[1], 9, 0, 6.2832); g.stroke();
    g.fillStyle = "#4fc3f7"; g.beginPath(); g.arc(s0[0], s0[1], 3, 0, 6.2832); g.fill();
    if (list.length) { var t = C.toScr(list[0][1][1], list[0][1][2]); g.setLineDash([5, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(s0[0], s0[1]); g.lineTo(t[0], t[1]); g.stroke(); g.setLineDash([]); }
    g.restore();
  }
  function gps() {
    if (!navigator.geolocation) { gpsMsg = "この画面では現在地が取れません。地図のまん中を基準にします。"; paint(); return; }
    gpsMsg = "現在地を調べています…"; paint();
    navigator.geolocation.getCurrentPosition(function (q) {
      ref = [q.coords.latitude, q.coords.longitude]; refKind = "gps"; gpsMsg = "";
      try { C.setView(ref[0], ref[1], Math.max(12, C.view.z)); } catch (e) { }
      CELLwarm(); calc(); C.redraw();
    }, function () { gpsMsg = "現在地が取れませんでした（https で開いた画面と、位置の許可が要ります）。地図のまん中を基準にします。"; refKind = "center"; paint(); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }
  function CELLwarm() { var p = refPt(); for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) need(p[0] + i * G, p[1] + j * G); }
  function foot() {          // 携帯の足あと（操作盤が覚えている最後の位置）
    fetch("/api/gps/points").then(function (r) { return r.json(); }).then(function (j) {
      var L = j && j.last, la = L && (L.lat != null ? L.lat : L[0]), lo = L && (L.lon != null ? L.lon : L[1]);
      if (typeof la === "number" && typeof lo === "number") { ref = [la, lo]; refKind = "foot"; gpsMsg = ""; try { C.setView(la, lo, Math.max(12, C.view.z)); } catch (e) { } CELLwarm(); calc(); C.redraw(); }
      else { gpsMsg = "携帯の足あとの記録がまだありません。地図のまん中を基準にします。"; refKind = "center"; paint(); }
    }).catch(function () { gpsMsg = "携帯の足あとを読めませんでした。"; paint(); });
  }
  function bt(id, t, on) { return "<button type='button' data-b='" + id + "' style='font:700 12.5px inherit;padding:4px 10px;border-radius:13px;cursor:pointer;border:1px solid " + (on ? "#4fc3f7;background:#12283a;color:#8fd8ff" : "#3b4a5c;background:#17212c;color:#cfd9e6") + "'>" + t + "</button>"; }
  function paint() {
    if (btn) btn.className = show ? "on" : "off";
    if (!box) return;
    box.style.display = show ? "block" : "none";
    if (!show) return;
    var e = C.esc, nm = { gps: "現在地（GPS）", foot: "携帯の足あと", center: "地図のまん中" }[refKind];
    var h = "🏥 病院をさがす<span style='font-weight:400;font-size:12px;color:#9fb0c3'>　基準：" + nm + " から近い順</span><div style='margin-top:6px;display:flex;flex-wrap:wrap;gap:5px'>" +
      bt("gps", "現在地を使う", refKind === "gps") + bt("foot", "携帯の足あと", refKind === "foot") + bt("center", "地図のまん中", refKind === "center") + bt("all", onlyH ? "病院だけ" : "診療所も", !onlyH) + "</div>" +
      (gpsMsg ? "<div style='font-weight:400;font-size:12px;color:#ffd58a;margin-top:4px'>" + e(gpsMsg) + "</div>" : "");
    if (!meta) h += "<div style='font-weight:400;font-size:12.5px;margin-top:6px'>読み込んでいます…</div>";
    else if (!list.length) h += "<div style='font-weight:400;font-size:12.5px;margin-top:6px;color:#9fb0c3'>この近く（およそ60km以内）には見つかりません。日本の中で、地図を動かすか拡大してください。</div>";
    else h += "<div style='font-weight:400;font-size:12.5px;line-height:1.5;margin-top:6px;max-height:42vh;overflow:auto'>" + list.map(function (x) {
      var d = x[0], f = x[1], walk = Math.round(d * 1300 / 80), car = Math.max(1, Math.round(d * 1.3 / 30 * 60));
      return "<div style='border-top:1px solid #2a3340;padding:4px 0'><span data-la='" + f[1] + "' data-lo='" + f[2] + "' style='cursor:pointer;font-weight:700;color:" + (f[3] === "h" ? "#ff8a80" : "#8fe3b0") + "'>" + e(f[0]) + "</span>　<b>" + (d < 1 ? Math.round(d * 1000) + "m" : d.toFixed(1) + "km") + "</b>" +
        "<span style='color:#9fb0c3'>　" + (walk <= 40 ? "歩いて約" + walk + "分・" : "") + "車で約" + car + "分</span><br><span style='color:#9fb0c3'>" + (f[3] === "h" ? "病院" : "診療所") + (f[5] ? "・ベッド " + f[5] : "") + "　" + e(f[4]) + "</span>" +
        (f[6] ? "　<a href='" + e(f[6]) + "' target='_blank' rel='noopener' style='color:#4fc3f7'>ホームページ</a>" : "") + "</div>";
    }).join("") + "<div style='color:#9fb0c3;margin-top:6px'>距離は直線です。分は「道のりを直線の1.3倍、歩き1分80m・車は時速30km」と置いた目安です。診療の時間や、いま開いているかは入っていません。行く前に電話かホームページで確かめてください。急ぐときは 119 番へ。<br>出典：" + e(meta.src) + "（" + e((meta.src_files[0] || "").replace(/\D+/g, "").slice(-8)) + " 時点。場所の書かれていない約5,000件は入っていません）</div></div>";
    box.innerHTML = h;
  }
  function place() {
    if (!box) return; var up = 0;
    ["intlBox", "wrBox", "seaBox", "hazBox"].forEach(function (id) { var b = document.getElementById(id); if (b && b.style.display !== "none") up += b.offsetHeight + 8; });
    box.style.bottom = (126 + up) + "px";
  }
  function turn(v) { show = v; try { localStorage.setItem("skyseaMed", show ? "1" : "0"); } catch (e) { } if (show) { loadMeta(); calc(); } paint(); place(); C.redraw(); }
  function loadMeta() { if (meta) return; fetch("med/meta.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) { meta = j; calc(); C.redraw(); }).catch(function () { }); }
  function addUi() {
    var zb = document.querySelector(".zb");
    if (zb && !btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.id = "medB"; btn.textContent = "病院"; btn.title = "病院・診療所を地図に出し、近い順にさがす";
      btn.onclick = function () { turn(!show); };
      zb.appendChild(btn);
    }
    if (!box) {
      box = document.createElement("div"); box.id = "medBox";
      box.style.cssText = "position:fixed;left:10px;bottom:126px;z-index:2147482000;font:700 14px 'Yu Gothic UI','Hiragino Sans',sans-serif;line-height:1.4;color:#eaf2ff;background:rgba(18,32,47,.95);border:1px solid #e57373;border-radius:12px;padding:8px 12px;width:min(80vw,470px)";
      box.onclick = function (ev) {
        var t = ev.target, b = t && t.getAttribute && t.getAttribute("data-b");
        if (b === "gps") return gps();
        if (b === "foot") return foot();
        if (b === "center") { refKind = "center"; gpsMsg = ""; calc(); C.redraw(); return; }
        if (b === "all") { onlyH = !onlyH; try { localStorage.setItem("skyseaMedAll", onlyH ? "0" : "1"); } catch (e) { } calc(); C.redraw(); return; }
        if (t && t.getAttribute && t.getAttribute("data-la")) { try { C.setView(+t.getAttribute("data-la"), +t.getAttribute("data-lo"), Math.max(14, C.view.z)); C.redraw(); } catch (e) { } }
      };
      document.body.appendChild(box);
    }
    if (show) loadMeta();
    paint(); place();
  }
  window.SkyMed = { draw: draw, set: turn, state: function () { var n = 0, c = 0; for (var k in CELL) { c++; if (CELL[k]) n += CELL[k].length; } return { show: show, meta: !!meta, cells: c, loaded: n, list: list.length, first: list[0] ? [list[0][1][0], Math.round(list[0][0] * 100) / 100] : null, ref: refKind }; } };
  setTimeout(addUi, 0);
  setInterval(place, 1000);
})();
