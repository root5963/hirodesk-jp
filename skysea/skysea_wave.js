// 空と海　海の波の絵  WAVE-PUB-20261228
// ・気象庁 波浪ガイダンス（海域ごとの最大有義波高・周期、3時間おき）を、見ている人の画面が直接読む。出典：気象庁ホームページ（加工して利用）
// ・絵は skysea_tenki.js（SkyNami）。NAMI16-20261230 高さ1メートルごとに16段（1m未満〜15m未満、いちばん上は15m以上）。言葉は気象庁の波浪表
(function () {
  "use strict";
  var C = window.SkyCore; if (!C) return;
  var EN = !!(window.HD_LANG && HD_LANG.en); function L2(ja, en) { return EN ? en : ja; }
  var CSV = "https://www.data.jma.go.jp/waveinf/data/Guid/csv/wave_guid_", AR = [[1,"宗谷地方オホーツク海側・紋別地方","Soya (Sea of Okhotsk side), Monbetsu",44.35,143.6],[2,"網走地方","Abashiri",44.2,144.4],[3,"根室地方","Nemuro",43.2,145.7],[4,"釧路地方・十勝地方","Kushiro, Tokachi",42.7,144.2],[5,"日高地方","Hidaka",42.1,142.8],[6,"胆振地方・渡島北部・東部","Iburi, northern and eastern Oshima",42.2,140.9],[7,"宗谷地方日本海側・留萌地方","Soya (Sea of Japan side), Rumoi",44.4,141.5],[8,"石狩地方・後志地方","Ishikari, Shiribeshi",43.5,140.6],[9,"檜山地方・渡島西部","Hiyama, western Oshima",41.9,139.9],[10,"下北","Shimokita",41.4,142.0],[11,"三八上北","Sanpachi, Kamikita",40.8,142.0],[12,"岩手県北部","Northern Iwate",40.0,142.2],[13,"岩手県南部","Southern Iwate",39.0,142.2],[14,"宮城県","Miyagi",38.2,141.8],[15,"福島県","Fukushima",37.3,141.4],[16,"津軽","Tsugaru",40.8,139.9],[17,"秋田県","Akita",39.8,139.7],[18,"山形県","Yamagata",38.8,139.5],[19,"茨城県","Ibaraki",36.2,141.0],[20,"関東地方南部","Southern Kanto",34.9,140.3],[21,"伊豆諸島北部","Northern Izu Islands",34.5,139.4],[22,"伊豆諸島南部","Southern Izu Islands",33.1,139.8],[23,"小笠原諸島","Ogasawara Islands",27.1,142.2],[24,"静岡県","Shizuoka",34.5,138.3],[25,"伊勢湾・三河湾","Ise Bay, Mikawa Bay",34.78,136.78],[26,"愛知県・三重県外海","Open sea off Aichi and Mie",34.15,137.05],[27,"新潟県","Niigata",38.0,138.9],[28,"富山県","Toyama",37.0,137.2],[29,"石川県","Ishikawa",37.4,136.8],[30,"福井県","Fukui",36.4,135.9],[31,"紀伊水道・和歌山県","Kii Channel, Wakayama",33.8,135.0],[32,"大阪湾・播磨灘","Osaka Bay, Harima Sea",34.4,135.0],[33,"京都府","Kyoto",35.8,135.2],[34,"兵庫県北部","Northern Hyogo",35.8,134.7],[35,"鳥取県","Tottori",35.7,134.0],[36,"島根県","Shimane",35.7,132.7],[37,"瀬戸内海中部・安芸灘・伊予灘","Central Seto Inland Sea, Aki Sea, Iyo Sea",34.1,132.7],[38,"高知県・徳島県海部","Kochi, coastal Tokushima",32.9,134.3],[39,"愛媛県宇和海","Uwa Sea (Ehime)",33.0,132.4],[40,"周防灘・伊予灘","Suo Sea, Iyo Sea",33.8,131.6],[41,"大分県中部・南部","Central and southern Oita",33.1,131.95],[42,"対馬海峡","Tsushima Strait",34.3,129.3],[43,"長崎県西方・熊本県・有明海","West of Nagasaki, Kumamoto, Ariake Sea",32.8,129.4],[44,"薩摩地方","Satsuma",31.6,130.0],[45,"鹿児島県大隅地方・宮崎県","Osumi (Kagoshima), Miyazaki",31.5,131.8],[46,"種子島・屋久島地方","Tanegashima, Yakushima",30.4,131.0],[47,"奄美地方","Amami",28.4,129.6],[48,"大東島地方","Daito Islands",25.9,131.2],[49,"本島北部・中南部","Northern, central and southern Okinawa Island",26.5,127.8],[50,"久米島","Kumejima",26.3,126.7],[51,"宮古島地方","Miyako Islands",24.8,125.4],[52,"石垣島地方","Ishigaki Island area",24.4,124.2],[53,"与那国島地方","Yonaguni Island",24.4,123.0]];   // 番号・名前・英語の名前・絵を置く位置（各海域の沖の目安）
  var FONT = "'Yu Gothic UI','Hiragino Sans',sans-serif";
  var show = true; try { var sv = localStorage.getItem("skyseaWave"); if (sv === "0") show = false; } catch (e) { }
  var D = null, loading = false, btn = null, note = null, hits = [], pop = null;
  var LV = [
  ];   // NAMI16-20261230 1メートルきざみ16段。k＝絵の番号、col＝高さの数字の色
  ["#5ab4ff", "#4fd0d8", "#7ee08a", "#c9e060", "#ffd24a", "#ffa940", "#ff8650", "#ff6b6b", "#f768a8", "#e57be0", "#c58bff", "#b79cff", "#b9b4ff", "#c9ccff", "#dde2ff", "#ffffff"].forEach(function (c, i) {
    LV.push({ k: i + 1, name: i === 15 ? L2("15m以上", "15 m or more") : L2((i + 1) + "m未満", "under " + (i + 1) + " m"), max: i === 15 ? 999 : i + 1, col: c, n: Math.min(4, 1 + Math.floor(i / 2)), amp: Math.min(13, 3.2 + i * 1.6), lw: Math.min(3.8, 1.8 + i * 0.35) });
  });
  function lv(h) { for (var i = 0; i < LV.length; i++) { if (h < LV[i].max) return LV[i]; } return LV[LV.length - 1]; }
  function umi(h) { return h <= 0.1 ? L2("おだやか", "calm sea") : h <= 0.5 ? L2("おだやかなほう", "smooth sea") : h <= 1.25 ? L2("多少波がある", "slight sea") : h <= 2.5 ? L2("波がやや高い", "moderate sea") : h <= 4 ? L2("波が高い", "rough sea") : h <= 6 ? L2("しける", "very rough sea") : h <= 9 ? L2("大しけ", "high sea") : L2("猛烈にしける", "very high sea"); }   // 気象庁 波浪表の言葉
  function parse(t) {   // 1行目は見出し。2〜7列目＝年・月・日・時・周期（秒）・波の高さ（m）
    var o = []; t.split(/\r?\n/).slice(1).forEach(function (l) { var c = l.split(","), n = c.slice(1, 7).map(Number); if (c.length < 7 || n.some(isNaN) || !n[0]) return; o.push([n[0] + "-" + ("0" + n[1]).slice(-2) + "-" + ("0" + n[2]).slice(-2) + "T" + ("0" + n[3]).slice(-2) + ":00", n[4], n[5]]); }); return o;
  }
  var KEEP = "skyseaWavePub1";
  function load() {
    if (loading || document.hidden || (D && Date.now() - D.at < 3600000)) return; loading = true;
    try { var k = JSON.parse(sessionStorage.getItem(KEEP) || "null"); if (k && Date.now() - k.at < 3600000) { D = k; loading = false; C.redraw(); return; } } catch (e) { }
    var N = { at: Date.now(), areas: [] }, i = 0, run = 0, first = !D; if (first) D = N;
    (function next() {   // 気象庁に一度にたくさん聞かない（同時に4つまで）
      while (run < 4 && i < AR.length) (function (a) {
        run++; fetch(CSV + ("0" + a[0]).slice(-2) + ".csv").then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { var rows = parse(t); if (rows.length) N.areas.push({ id: a[0], name: a[EN ? 2 : 1], lat: a[3], lon: a[4], rows: rows }); if (first) C.redraw(); }).catch(function () { }).then(function () { run--; next(); });
      })(AR[i++]);
      if (!run && i >= AR.length && loading) { loading = false; if (N.areas.length) { D = N; try { sessionStorage.setItem(KEEP, JSON.stringify(N)); } catch (e) { } } else if (first) { D = null; retry = Date.now() + 120000; } C.redraw(); }
    })();
  }
  var retry = 0;
  function nowRow(a) {
    // 日本時間の「いま」に一番近い3時間ごとの行
    var t = Date.now() + 9 * 3600000, best = null, bd = 1e18;   // 日本時間の壁時計をUTCとして扱い、CSVの時刻（日本時間）と比べる
    a.rows.forEach(function (r) {
      var p = r[0].split(/[-T:]/), ms = Date.UTC(+p[0], +p[1] - 1, +p[2], +p[3], 0);
      var d = Math.abs(ms - t);
      if (d < bd) { bd = d; best = r; }
    });
    return bd < 3 * 3600000 ? best : null;   // いまの時刻の予測が無い時は出さない
  }
  // 波の絵：うねる線を n 本。段階が上がるほど本数・振れ・太さが増え、D では白い波頭をつける
  function wave(g, x, y, L, s, ph, per) {
    var w = (34 + L.n * 7) * s, step = 3, wl = Math.max(14, per * 2.3) * s;
    g.save(); g.lineCap = "round"; g.lineJoin = "round";
    for (var k = 0; k < L.n; k++) {
      var yy = y + (k - (L.n - 1) / 2) * (L.amp * 1.55 + 3) * s * 0.9;
      g.beginPath();
      for (var xx = -w / 2; xx <= w / 2; xx += step) {
        var fade = 1 - Math.pow(Math.abs(xx) / (w / 2), 3);
        var yv = yy + Math.sin((xx / wl) * 6.283 + ph + k * 1.3) * L.amp * s * fade;
        if (xx === -w / 2) g.moveTo(x + xx, yv); else g.lineTo(x + xx, yv);
      }
      g.strokeStyle = "rgba(8,16,32,.55)"; g.lineWidth = L.lw * s + 2.2; g.stroke();
      g.strokeStyle = L.col; g.lineWidth = L.lw * s; g.stroke();
    }
    if (L.k >= 5) {   // しけ：白い波頭
      g.fillStyle = "#fff";
      for (var c = -1; c <= 1; c++) {
        var cx = x + c * wl * 0.5, cy = y + Math.sin((c * 0.5) * 6.283 + ph) * L.amp * s - L.lw * s;
        g.beginPath(); g.arc(cx, cy, 2.2 * s, 0, 6.283); g.fill();
      }
    }
    g.restore();
  }
  function draw() {
    hits = []; var NM = window.SkyNami && SkyNami.on() ? SkyNami : null; if (NM) NM.begin();   // TENKI-20261228 本物らしい波の絵は skysea_tenki.js
    if (!show) return; if (!D) { if (Date.now() > retry) load(); return; }
    if (!D.areas || !D.areas.length) return;
    var g = C.g(), wh = C.dims(), W = wh[0], H = wh[1], z = C.view.z;
    var s = Math.max(0.5, Math.min(1.6, 0.6 + (z - 6) * 0.15)), showNum = z >= 6.5;   // 引いた地図では絵を小さく・数字は出さない（53海域が重ならないように）
    var ph = (Date.now() / 1800) % 6.283;
    g.save();
    if (NM && NM.sea) D.areas.forEach(function (a) { var r = nowRow(a); if (r) { NM.sea(a, lv(r[2]), r); } });   // UMI-20261231 つながった海は、画面の外の海域の高さも使う
    D.areas.forEach(function (a) {
      var r = nowRow(a); if (!r) return;
      var q = C.toScr(a.lat, a.lon); if (q[0] < -60 || q[0] > W + 60 || q[1] < -60 || q[1] > H + 60) return;
      var L = lv(r[2]);
      if (NM) NM.put(a, L, r); else wave(g, q[0], q[1], L, s, ph, r[1]);
      if (showNum && !NM) {
        var t = r[2].toFixed(1) + "m";
        g.font = "700 " + Math.round(11 * Math.max(0.9, s)) + "px " + FONT; g.textBaseline = "middle";
        var tw = g.measureText(t).width + 8, bx = q[0] + (34 + L.n * 7) * s / 2 + 5, by = q[1] - 8;
        g.fillStyle = "rgba(10,16,30,.78)"; g.fillRect(bx, by, tw, 16);
        g.fillStyle = L.col; g.fillText(t, bx + 4, by + 8.5);
      }
      hits.push({ x: q[0], y: q[1], r: 40 * s, a: a, row: r, L: L });
    });
    g.restore();
    if (hits.length && !NM) setTimeout(function () { if (show) C.redraw(); }, 1800);   // うねりをゆっくり動かす
  }
  function css() {
    if (document.getElementById("wvCss")) return; var s = document.createElement("style"); s.id = "wvCss";
    s.textContent = "#wvNote{position:fixed;z-index:55;left:8px;bottom:4px;font:400 10.5px " + FONT + ";color:#cfe0f5;background:rgba(10,16,30,.7);padding:2px 7px;border-radius:6px;max-width:min(92vw,520px)}" +
      "#wvPop{position:fixed;z-index:61;font:400 12.5px " + FONT + ";color:#eaf4ff;background:rgba(10,16,30,.94);border:1px solid #4a6a8f;border-radius:10px;padding:8px 10px;line-height:1.5;max-width:min(92vw,300px)}" +
      "#wvPop .lg i{display:inline-block;box-sizing:border-box;width:16px;height:14px;font:700 9px/14px sans-serif;color:#0a101e;text-align:center;white-space:nowrap}#wvPop .lg i:last-of-type{width:27px}#wvPop b{font-size:13px}#wvPop .lg span{display:inline-block;width:18px;height:5px;margin:0 3px 2px 6px;vertical-align:middle;border-radius:2px}#wvPop .s{font-size:10.5px;color:#b8c8dc}";
    document.head.appendChild(s);
  }
  function legend() {
    var h = "<div class='lg'>";
    h += L2("波の高さ（m）", "Wave height (m)") + "<br>"; LV.forEach(function (l, i) { h += "<i style='background:" + l.col + "'>" + (i === 15 ? L2("15〜", "15+") : i % 5 === 0 ? i : "") + "</i>"; });
    return h + "</div>";
  }
  function showPop(hit, ev) {
    css(); if (!pop) { pop = document.createElement("div"); pop.id = "wvPop"; pop.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(pop); }
    var a = hit.a, rows = a.rows, h = "<div><b>" + a.name + L2("　", ": ") + umi(hit.row[2]) + "</b></div>";
    var r = hit.row; h += L2("<div>いまごろの予測　波の高さ " + r[2].toFixed(1) + "m・周期 " + r[1].toFixed(1) + "秒</div>", "<div>Forecast for about now: waves " + r[2].toFixed(1) + " m, period " + r[1].toFixed(1) + " s</div>");
    // 今後72時間の小さな折れ線
    var cv = "<canvas id='wvCv' width='270' height='60' style='display:block;margin:3px 0;background:rgba(255,255,255,.05);border-radius:5px'></canvas>";
    h += cv + legend() + "<div class='s'>" + L2("出典：気象庁ホームページ（波浪ガイダンス。加工して利用）。計算による予測で、警報・注意報とは違うことがあります", "Source: Japan Meteorological Agency website (wave guidance, data processed). A computed forecast; it can differ from official warnings") + "</div>";
    pop.innerHTML = h; pop.style.display = "block";
    var cvs = document.getElementById("wvCv"), cg = cvs.getContext("2d"), mx = 4;
    rows.forEach(function (x) { if (x[2] > mx) mx = x[2]; });
    cg.strokeStyle = "#8fd0ff"; cg.lineWidth = 2; cg.beginPath();
    rows.forEach(function (x, i) { var px = 4 + (262 * i) / Math.max(1, rows.length - 1), py = 56 - (x[2] / mx) * 50; if (i) cg.lineTo(px, py); else cg.moveTo(px, py); });
    cg.stroke();
    var ni = rows.indexOf(r); if (ni >= 0) { var nx = 4 + (262 * ni) / Math.max(1, rows.length - 1); cg.strokeStyle = "#fff"; cg.beginPath(); cg.moveTo(nx, 2); cg.lineTo(nx, 58); cg.stroke(); }
    var x = Math.min(window.innerWidth - pop.offsetWidth - 6, Math.max(6, ev.clientX + 12)), y = Math.min(window.innerHeight - pop.offsetHeight - 8, Math.max(6, ev.clientY - 20));
    pop.style.left = x + "px"; pop.style.top = y + "px";
  }
  function onClick(ev) {
    if (!show || !hits.length) return;
    var cv = ev.target; if (!cv || cv.tagName !== "CANVAS") { return; }
    var rc = cv.getBoundingClientRect(), x = ev.clientX - rc.left, y = ev.clientY - rc.top;
    for (var i = 0; i < hits.length; i++) { var h = hits[i]; if (Math.abs(x - h.x) < h.r && Math.abs(y - h.y) < h.r * 0.6) { showPop(h, ev); return; } }
    if (pop) pop.style.display = "none";
  }
  function paint() {
    if (!btn) return; btn.textContent = L2("海の波", "Sea waves"); try { C.zbSet(btn, show); } catch (e) { }
    btn.title = L2("日本のまわりの波の高さ（気象庁の予測）を、波の絵で出す・消す", "Show or hide wave heights around Japan (Japan Meteorological Agency forecast)");
    css();
    if (show) { if (!note) { note = document.createElement("div"); note.id = "wvNote"; note.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(note); } note.style.display = "block"; if (!note.textContent) note.textContent = L2("波は予測　出典 気象庁ホームページ（加工して利用）", "Waves: forecast. Source: Japan Meteorological Agency website (data processed)"); }
    else if (note) note.style.display = "none";
  }
  function set(v) {
    show = !!v; try { localStorage.setItem("skyseaWave", show ? "1" : "0"); } catch (e) { }
    if (show) load(); else if (pop) pop.style.display = "none";
    paint(); C.redraw();
  }
  function addUi() {
    var zb = document.querySelector(".zb");
    if (zb && !btn) { btn = document.createElement("button"); btn.type = "button"; btn.id = "waveB"; btn.onclick = function () { set(!show); }; zb.appendChild(btn); }
    paint();
  }
  document.addEventListener("click", onClick, true);
  window.SkyWave = { draw: draw, set: set, state: function () { return { show: show, loaded: !!D, areas: D && D.areas && D.areas.length, drawn: hits.length }; } };
  setTimeout(addUi, 0); setInterval(function () { if (!btn) addUi(); }, 1500);
  if (show) load(); setInterval(function () { if (show) load(); }, 600000);
})();
