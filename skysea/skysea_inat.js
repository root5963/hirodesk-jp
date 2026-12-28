// ・データ：iNaturalist の観察（日本4地域の最近の分。inat_fetch.py が /p/skysea/inat.json に保存。1日4回）
// ・使う条件：位置を隠していない観察／観察者が決めたCCライセンスがある観察のみ。写真は使わない。非営利だけの約束（CC BY-NC）のものは出さない。観察者名とライセンスを必ず出す
// ・点の色は生き物の種類（植物・昆虫・菌類・鳥・ほかの動物）。点を押すと名前・観察者・ライセンス・日付・元のページへのリンク
// ・初期はオフ。ボタン「生き物」で出す・消す
(function () {
  "use strict";
  var C = window.SkyCore; if (!C) return;
  var URL = "inat.json", FONT = "'Yu Gothic UI','Hiragino Sans',sans-serif";
  var show = false; try { show = localStorage.getItem("skyseaInat") === "1"; } catch (e) { }
  var D = null, loading = false, btn = null, note = null, pop = null, hits = [];
  var COL = { Plantae: ["#6fd36f", "植物"], Insecta: ["#ffb347", "昆虫"], Fungi: ["#d98cff", "菌類"], Aves: ["#5ab4ff", "鳥"], Mammalia: ["#ff7f7f", "哺乳類"], Reptilia: ["#c9d95a", "は虫類"], Amphibia: ["#4fd1c5", "両生類"], Mollusca: ["#f48fb1", "貝・イカ"], Arachnida: ["#ffd24d", "クモ"], Actinopterygii: ["#80deea", "魚"] };
  function col(k) { return (COL[k] || ["#cfd8dc", "ほかの生き物"])[0]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function load() {
    if (D || loading) return; loading = true;
    fetch(URL + "?t=" + Math.floor(Date.now() / 600000), { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { D = j; loading = false; C.redraw(); }).catch(function () { loading = false; D = { pts: [], err: 1 }; });
  }
  function draw() {
    hits = []; if (!show) return; if (!D) { load(); return; }
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1], z = C.view.z, r = Math.max(3, Math.min(7, 2.2 + (z - 4) * 0.6));
    g.save();
    D.pts.forEach(function (p) {
      var q = C.toScr(p[1], p[2]); if (q[0] < -10 || q[0] > W + 10 || q[1] < -10 || q[1] > H + 10) return;
      g.beginPath(); g.arc(q[0], q[1], r, 0, 6.283); g.fillStyle = col(p[5]); g.globalAlpha = 0.92; g.fill();
      g.lineWidth = 1.4; g.strokeStyle = "rgba(10,16,30,.85)"; g.stroke();
      hits.push({ x: q[0], y: q[1], r: Math.max(10, r + 4), p: p });
    });
    g.restore();
  }
  function css() {
    if (document.getElementById("inCss")) return; var s = document.createElement("style"); s.id = "inCss";
    s.textContent = "#inNote{position:fixed;z-index:55;left:8px;bottom:40px;font:400 10.5px " + FONT + ";color:#cfe0f5;background:rgba(10,16,30,.72);padding:2px 7px;border-radius:6px;max-width:min(92vw,560px)}" +
      "#inPop{position:fixed;z-index:61;font:400 12.5px " + FONT + ";color:#eaf4ff;background:rgba(10,16,30,.95);border:1px solid #4a6a8f;border-radius:10px;padding:8px 10px;line-height:1.5;max-width:min(92vw,300px)}#inPop a{color:#8fd0ff}#inPop .s{font-size:10.5px;color:#b8c8dc}";
    document.head.appendChild(s);
  }
  function showPop(h, ev) {
    css(); if (!pop) { pop = document.createElement("div"); pop.id = "inPop"; pop.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(pop); }
    var p = h.p, k = COL[p[5]] ? COL[p[5]][1] : "ほかの生き物";
    pop.innerHTML = "<div><b>" + esc(p[3] || p[4]) + "</b></div><div class='s'>" + esc(p[4]) + "（" + k + "）</div><div>観察日 " + esc(p[8]) + "</div><div>観察者 " + esc(p[6]) + "　" + esc(p[7]) + "</div>" +
      "<div><a href='https://www.inaturalist.org/observations/" + p[0] + "' target='_blank' rel='noopener'>iNaturalist で見る</a></div><div class='s'>出典：iNaturalist（観察者のCCライセンス）</div>";
    pop.style.display = "block"; pop.style.left = Math.min(window.innerWidth - 310, Math.max(6, ev.clientX + 12)) + "px"; pop.style.top = Math.min(window.innerHeight - 160, Math.max(6, ev.clientY - 20)) + "px";
  }
  function onClick(ev) {
    if (!show || !hits.length) return; var cv = ev.target; if (!cv || cv.tagName !== "CANVAS") return;
    var rc = cv.getBoundingClientRect(), x = ev.clientX - rc.left, y = ev.clientY - rc.top, best = null, bd = 1e9;
    hits.forEach(function (h) { var d = Math.hypot(x - h.x, y - h.y); if (d < h.r && d < bd) { bd = d; best = h; } });
    if (best) showPop(best, ev); else if (pop) pop.style.display = "none";
  }
  function paint() {
    if (btn) { btn.textContent = "生き物"; try { C.zbSet(btn, show); } catch (e) { } btn.title = "iNaturalist の最近の観察（植物・昆虫・鳥など）を点で出す。点を押すと名前と観察者"; }
    css();
    if (show) { if (!note) { note = document.createElement("div"); note.id = "inNote"; note.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(note); } note.style.display = "block";
      note.textContent = "生き物：出典 iNaturalist（観察者のCCライセンス）" + (D && D.updated ? "　更新 " + D.updated.replace("T", " ") : ""); }
    else if (note) note.style.display = "none";
  }
  function set(v) { show = !!v; try { localStorage.setItem("skyseaInat", show ? "1" : "0"); } catch (e) { } if (show) load(); else if (pop) pop.style.display = "none"; paint(); C.redraw(); }
  function addUi() { var zb = document.querySelector(".zb"); if (zb && !btn) { btn = document.createElement("button"); btn.type = "button"; btn.id = "inatB"; btn.onclick = function () { set(!show); }; zb.appendChild(btn); } paint(); }
  document.addEventListener("click", onClick, true);
  window.SkyInat = { draw: draw, set: set, state: function () { return { show: show, n: D && D.pts && D.pts.length, drawn: hits.length }; } };
  setTimeout(addUi, 0); setInterval(function () { if (!btn) addUi(); }, 1500);
  if (show) load();
})();
