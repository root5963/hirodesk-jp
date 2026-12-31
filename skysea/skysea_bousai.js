// ・もとは別の画面（/hub/bousai）。同じ地図の上で、種類ごとの見出し5つにまとめた。見出しの行に「いまの結論」が1行で出る。押すと1つだけ開く
//     警報・注意報（自宅のある三重県。県は切り替えられる）／地震（3日間。地図に丸）／火山（レベル2以上。地図に三角）
//     災害リスク（洪水・土砂災害・津波・高潮。今までの「災害」ボタンの中身）／説明・出典
// ・データは今までと同じ（/api/bousai/…＝気象庁 防災情報XML、ハザードマップは skysea_hazard.js）。二重に持たない
// ・右のボタンの列の「防災」で開く。アドレスの最後が #bousai なら最初から開く（「地球」の入口の「防災」から来たとき）。#daichi なら「大地」の箱を開く
// ・止めたいとき：skysea.html の <script src="skysea_bousai.js"> の1行を消す（「災害」ボタンは元に戻る）
(function () {
  "use strict";
  var C = window.SkyCore, F = window.SkyFold;
  if (!C || !F) return;
  var PREFS = [["016000", "北海道（札幌）"], ["040000", "宮城県"], ["130000", "東京都"], ["140000", "神奈川県"], ["150000", "新潟県"], ["170000", "石川県"], ["220000", "静岡県"], ["230000", "愛知県"],
    ["240000", "三重県"], ["250000", "滋賀県"], ["260000", "京都府"], ["270000", "大阪府"], ["280000", "兵庫県"], ["290000", "奈良県"], ["300000", "和歌山県"], ["340000", "広島県"], ["400000", "福岡県"], ["471000", "沖縄県（本島）"]];
  var HAZ = [["flood", "洪水"], ["naisui", "下水・水路（内水）", "内水"], ["dosha", "土砂災害"], ["tsunami", "津波"], ["takashio", "高潮"]];
  var panel = false, area = "240000", fold = null, btn = null, WN = null, QK = [], QC = [], VO = [], busy = false, tOk = 0, fail = "", pick = null;
  try { panel = localStorage.getItem("skyseaBousaiPanel") === "1"; var a0 = localStorage.getItem("skyseaBousaiArea"); if (a0 && /^\d{6}$/.test(a0)) area = a0; } catch (e) { }
  if (/#bousai/.test(location.hash)) panel = true;
  function save() { try { localStorage.setItem("skyseaBousaiPanel", panel ? "1" : "0"); localStorage.setItem("skyseaBousaiArea", area); } catch (e) { } }
  function J(u) { return fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function load() {
    if (busy) return; busy = true; fail = ""; paint();
    var bad = [];
    Promise.all([
      Promise.resolve(null).then(function (j) { WN = j; }).catch(function () { bad.push("警報"); }),
      J("/api/bousai/quakemap?hours=72").then(function (j) { QK = uniq(j.items || []); }).catch(function () { bad.push("地震"); }),
      J("/api/bousai/quake").then(function (j) { QC = j.items || []; }).catch(function () { }),
      J("/api/bousai/volcmap").then(function (j) { VO = (j.volcanoes || []).filter(function (v) { return +v.level >= 2 && v.lat != null; }); }).catch(function () { bad.push("火山"); })
    ]).then(function () {
      // 震度が空の地震は、もう一方の電文の一覧（/api/bousai/quake）に震度があれば、そこから補う
      QK.forEach(function (q) {
        if (q.int) return;
        for (var i = 0; i < QC.length; i++) if (QC[i].time === q.t && QC[i].place === q.place && QC[i].maxint) { q.int = QC[i].maxint; q.inum = parseInt(QC[i].maxint, 10) || 0; break; }
      });
      busy = false; tOk = Date.now(); fail = bad.length ? bad.join("・") + " が読めませんでした" : ""; paint(); C.redraw();
    });
  }
  function uniq(a) {   // 同じ地震の電文が何通も来るので、時刻と場所が同じものは1つにまとめる
    var seen = {}, out = [];
    a.forEach(function (q) { var k = q.t + "|" + q.place; if (seen[k] || q.lat == null || q.lon == null) return; seen[k] = 1; out.push(q); });
    return out;
  }
  function intCol(n) { return ["#7b8a9a", "#4f9de0", "#2fae6e", "#d9b400", "#f08a24", "#e8502a", "#d11d5b", "#8e1a8e"][Math.max(0, Math.min(7, n | 0))]; }
  function intTxt(s) { return String(s || "").replace("-", "弱").replace("+", "強"); }
  function volCol(l) { return +l >= 4 ? "#b35cff" : +l >= 3 ? "#ff5252" : "#ffb300"; }
  function lvCol(l) { return l >= 4 ? "#b35cff" : l >= 2 ? "#ff5252" : "#d9b400"; }
  function tsunami() {   // 津波について「心配はありません」以外の文が出ている地震
    var out = [], seen = {};
    QC.forEach(function (q) {
      var c = String(q.comment || "");
      if (c.indexOf("津波") < 0 || seen[q.time + q.place]) return;
      var worry = c.split(/\n/).filter(function (s) { return (s.indexOf("津波") >= 0 || s.indexOf("海面変動") >= 0) && s.indexOf("津波の心配はありません") < 0; });
      if (worry.length) { seen[q.time + q.place] = 1; out.push({ t: q.time, place: q.place, text: worry.join(" ") }); }
    });
    return out.slice(0, 2);
  }
  function active() { return WN && !WN.none ? (WN.items || []).filter(function (x) { return x.max > 0; }).sort(function (a, b) { return b.max - a.max; }) : []; }
  function hazOn() { try { return (window.SkyHazard && SkyHazard.state().on) || {}; } catch (e) { return {}; } }
  // ---- 地図に描く（箱を開いている間だけ）----
  function draw() {
    if (!panel) return;
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1], i, p;
    g.save();
    if (!window.SkyOnly || SkyOnly.eq) for (i = QK.length - 1; i >= 0; i--) {   // ONLY-20261231
      var q = QK[i]; p = C.toScr(q.lat, q.lon);
      if (p[0] < -40 || p[0] > W + 40 || p[1] < -40 || p[1] > H + 40) continue;
      var m = +q.mag || 3, r = Math.max(6, 3 + m * 2.6), sel = pick && pick.k === "q" && pick.i === i;
      g.beginPath(); g.arc(p[0], p[1], r, 0, 6.2832);
      g.globalAlpha = 0.5; g.fillStyle = intCol(q.inum); g.fill();
      g.globalAlpha = 1; g.lineWidth = sel ? 3.5 : 2; g.strokeStyle = sel ? "#ffffff" : intCol(q.inum); g.stroke();
      g.beginPath(); g.moveTo(p[0] - 4, p[1] - 4); g.lineTo(p[0] + 4, p[1] + 4); g.moveTo(p[0] + 4, p[1] - 4); g.lineTo(p[0] - 4, p[1] + 4);
      g.lineWidth = 2; g.strokeStyle = "#101418"; g.stroke();
      if (sel || m >= 5 || q.inum >= 4) tag(g, p[0], p[1] - r - 6, q.place + "　M" + (q.mag || "?") + (q.int ? "　震度" + intTxt(q.int) : ""));
    }
    if (!window.SkyOnly || SkyOnly.vol) for (i = 0; i < VO.length; i++) {
      var v = VO[i]; p = C.toScr(v.lat, v.lon);
      if (p[0] < -40 || p[0] > W + 40 || p[1] < -40 || p[1] > H + 40) continue;
      g.beginPath(); g.moveTo(p[0], p[1] - 11); g.lineTo(p[0] + 10, p[1] + 8); g.lineTo(p[0] - 10, p[1] + 8); g.closePath();
      g.fillStyle = volCol(v.level); g.fill(); g.lineWidth = 2; g.strokeStyle = "#101418"; g.stroke();
      g.fillStyle = "#101418"; g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(v.level), p[0], p[1] + 2);
      if ((pick && pick.k === "v" && pick.i === i) || C.view.z >= 6.5) tag(g, p[0], p[1] - 18, v.name + "　レベル" + v.level);
    }
    g.restore();
  }
  function tag(g, x, y, s) {
    g.font = "bold 13px 'Yu Gothic UI','Hiragino Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    var w = g.measureText(s).width + 12;
    g.fillStyle = "rgba(16,22,30,.9)"; g.fillRect(x - w / 2, y - 10, w, 20);
    g.fillStyle = "#ffffff"; g.fillText(s, x, y + 0.5);
  }
  // ---- 箱（種類ごとの見出し。見出しの行に、いまの結論）----
  function sections() {
    var e = C.esc, act = active(), ho = hazOn(), wait = tOk ? "" : "読み込み中…";
    var top = act.length ? act[0].max : 0, wname = top >= 4 ? "特別警報" : top >= 2 ? "警報" : "注意報";
    var big = QK.slice().sort(function (a, b) { return (b.inum - a.inum) || ((+b.mag || 0) - (+a.mag || 0)); })[0], ts = tsunami();
    var hon = HAZ.filter(function (k) { return ho[k[0]]; }).map(function (k) { return k[2] || k[1]; });
    var pname = (WN && WN.pref) || (PREFS.filter(function (p) { return p[0] === area; })[0] || ["", ""])[1];
    return [
      { k: "quake", t: "地震", sum: wait || (QK.length ? "3日で " + QK.length + " 回・最大 " + (big.int ? "震度" + intTxt(big.int) : "M" + big.mag) + (ts.length ? "・津波の情報あり" : "") : "この3日、発表なし"), body: function (fit) {
        var h = ts.map(function (t) { return "<div class='sf-line' style='color:#ffe082' title='" + e(t.text) + "'><b>津波の情報</b>　" + e(t.t) + " " + e(t.place) + "：" + e(t.text) + "</div>"; }).join("");
        if (!QK.length) return h + "<div class='sf-line'>この3日間、地震の発表はありません</div>";
        return h + F.list(QK.map(function (q, i) {
          return "<div class='sf-row' data-a='q' data-i='" + i + "' title='押すとこの場所へ'><span class='c' style='background:" + intCol(q.inum) + "'>" + (q.int ? "震度" + e(intTxt(q.int)) : "－") + "</span><span class='n'>" + e(q.place) + "</span><span class='g'>M" + e(q.mag == null ? "?" : q.mag) + "　" + e(String(q.t).slice(-11)) + "</span></div>";
        }), fit(ts.length * F.ROW), "");
      } },
      { k: "volc", t: "火山", sum: wait || (VO.length ? "警戒レベル2以上が " + VO.length + " 山" : "レベル2以上はありません"), body: function (fit) {
        if (!VO.length) return "<div class='sf-line'>警戒レベル2以上の火山の発表はありません</div>";
        return F.list(VO.map(function (v, i) {
          return "<div class='sf-row' data-a='v' data-i='" + i + "' title='" + e(v.levelname || "") + "。押すとこの場所へ'><span class='c' style='background:" + volCol(v.level) + ";color:#101418'>レベル" + e(v.level) + "</span><span class='n'>" + e(v.name) + "</span><span class='g'>" + e(v.levelname || "") + "</span></div>";
        }), fit(0));
      } },
      { k: "haz", t: "災害リスク", sum: hon.length ? hon.join("・") + " を地図に重ねています" : "地図に重ねていません", body: function () {
        return "<div style='display:flex;flex-wrap:wrap;gap:8px'>" + HAZ.map(function (k) { return "<button type='button' class='sf-btn" + (ho[k[0]] ? " on" : "") + "' data-a='haz' data-k='" + k[0] + "'>" + k[1] + (ho[k[0]] ? " ✓" : "") + "</button>"; }).join("") + "</div>" +
          "<div class='sf-note'>押した種類が地図に色で出ます。色が濃いほど深く水につかる想定です。色の付いていない所が安全という意味ではありません。下水・水路（内水）は、大雨で下水道や水路からあふれる水です。青が濃いほど深く、公開している市町村の分だけ出ます。色は見やすいように付け直しています。</div>";
      } },
      { k: "about", t: "説明・出典", sum: fail || "印の見かた", body: function () {
        return "<div class='sf-note' style='margin-top:0'>丸＝地震（色は震度、大きさは規模）。三角＝火山（数字は警戒レベル）。<br>出典：気象庁 防災情報XML、ハザードマップポータルサイト。<br></div>";
      } }
    ];
  }
  function paint() { if (btn) { btn.textContent = "防災"; try { C.zbSet(btn, panel); } catch (e) { } } if (fold) fold.show(panel); }
  function act(a, t) {
    var i = +t.getAttribute("data-i");
    if (a === "reload") load();
    else if (a === "q" && QK[i]) { pick = { k: "q", i: i }; C.flyTo(QK[i].lat, QK[i].lon, Math.max(6.2, Math.min(8, C.view.z))); C.redraw(); }
    else if (a === "v" && VO[i]) { pick = { k: "v", i: i }; C.flyTo(VO[i].lat, VO[i].lon, 9); C.redraw(); }
    else if (a === "haz") { var k = t.getAttribute("data-k"); try { SkyHazard.set(k, !hazOn()[k]); } catch (e) { } paint(); }
  }
  function addUi() {
    var zb = document.querySelector(".zb");
    if (!zb) { setTimeout(addUi, 800); return; }
    if (!btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.id = "bousaiB"; btn.title = "地震・火山・災害リスクを、この地図の上でまとめて見る";
      btn.onclick = function () { panel = !panel; if (panel && Date.now() - tOk > 60000) load(); save(); paint(); C.redraw(); };
      var hz = document.getElementById("hazB");
      zb.appendChild(btn);   // 列への振り分けは skysea_zbgroup.js がする（「自然・くらし」の列）
      if (hz) { hz.style.display = "none"; try { if (SkyHazard.state().panel) hz.click(); } catch (e) { } }   // 「災害」は「防災」の中の「災害リスク」へ移した
    }
    if (!fold) {
      fold = F.make({ id: "bousaiBox", title: "🛟 防災", color: "#c9821f", sections: sections, onAct: act, open: null,
        tools: function () { return "<button type='button' class='sf-btn' data-a='reload'>" + (busy ? "読み込み中…" : "最新にする") + "</button>"; },
        onClose: function () { panel = false; save(); paint(); C.redraw(); } });
      fold.box.addEventListener("change", function (ev) { var t = ev.target; if (t && t.getAttribute && t.getAttribute("data-a") === "area") { area = t.value; WN = null; save(); load(); } });
    }
    paint();
    if (panel) load();
  }
  // 災害リスクの層のすぐあとに描く（skysea.html の描く順番は変えない）
  function hook() {
    var S = window.SkyHazard;
    if (!S || !S.draw) { setTimeout(hook, 500); return; }
    if (S.__bousai) return; S.__bousai = true;
    var d0 = S.draw; S.draw = function () { try { d0.apply(this, arguments); } catch (e) { } try { draw(); } catch (e) { } };
  }
  window.SkyBousai = { state: function () { return { panel: panel, area: area, quakes: QK.length, volcanoes: VO.length, warn: WN ? active().length : null, fail: fail, loaded: !!tOk, open: fold && fold.open(), box: fold && fold.check() }; }, reload: load,
    open: function (k) { panel = true; save(); paint(); if (fold && k !== undefined) fold.open(k); load(); } };
  hook();
  setTimeout(addUi, 300);
  setInterval(function () { if (panel && !document.hidden && Date.now() - tOk > 5 * 60 * 1000) load(); }, 60000);
  // 「地球」の入口の「大地」から来たとき：大地の箱を開く
  if (/#daichi/.test(location.hash)) setTimeout(function () {
    try { var b = document.getElementById("daichiB"), bx = document.getElementById("daichiBox"); if (b && (!bx || bx.style.display === "none")) b.click(); } catch (e) { }
  }, 1500);
})();
