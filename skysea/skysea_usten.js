// 空と海　アメリカの方を見ている時の、衛星の雲と天気予報  USTEN-PUB-20261228
// ・見ている人の画面が、アメリカの政府の公開データを直接読む
//     雲：気象衛星 GOES の赤外の絵（NOAA nowCOAST）。白いほど雲が高くて厚い。6時間ぶんを、くり返し動かす
//     予報・警報：アメリカ国立気象局（api.weather.gov）。画面に出す町だけ、1時間に1回まで
// ・画面のまん中がアメリカの方にある時だけ読む・描く。消す：「アメリカの天気」ボタン、またはアドレスの最後に ?usten=off
// ・アメリカの政府が作った画面ではない。データに手を加えている
(function () {
  "use strict";
  var C = window.SkyCore; if (!C || /[?&]usten=off/.test(location.search)) return;
  var EN = !!(window.HD_LANG && HD_LANG.en); function L2(ja, en) { return EN ? en : ja; }
  var FONT = "'Yu Gothic UI','Hiragino Sans',sans-serif", TAU = Math.PI * 2, SRC = L2("出典：NOAA・アメリカ国立気象局（加工）", "Source: NOAA, National Weather Service (data processed)");
  var show = true, play = true, thin = true; try { show = localStorage.getItem("skyseaUsten") !== "0"; play = localStorage.getItem("skyseaUstenPlay") !== "0"; thin = localStorage.getItem("skyseaUstenThin") !== "0"; } catch (e) { }
  var still = false; try { var mq = window.matchMedia("(prefers-reduced-motion: reduce)"); still = mq.matches; if (mq.addEventListener) mq.addEventListener("change", function () { still = mq.matches; dirty = true; }); } catch (e) { }
  var small = Math.min(window.innerWidth, window.innerHeight) <= 600;
  var D = null, busy = false, day = 0, days = [], cl = null, cg = null, cv = null, g = null, dpr = 1, W = 0, H = 0, IM = {}, marks = [], dirty = true, layoutKey = "", btn = null, bar = null, pop = null, lastLoad = 0, seenUs = false, cost = 0, loopT = 0, errT = "";

  // ---------- アメリカの方を見ているか ----------
  function inUs() {
    if (C.view.z < 2.7) return false; var wh = C.dims(), c = C.fromScr(wh[0] / 2, wh[1] / 2), lo = ((c[1] + 180) % 360 + 360) % 360 - 180;
    return (c[0] > 13 && c[0] < 53 && lo > -166 && lo < -56) || (c[0] >= 53 && c[0] < 72 && lo > -170 && lo < -129);
  }

  // ---------- 広く見ている間は、乗り物と空港の札をうすくして、天気を見やすくする（台のボタンで切り替え）----------
  function dim() { return show && on && thin && !!D && C.view.z < 6.5; }
  function hookDim() { }

  // ---------- データ ----------
  var CT = [["ニューヨーク","New York",40.71,-74.01,99,"OKX/33,42","NYZ072","NYC061"],["ロサンゼルス","Los Angeles",34.05,-118.24,98,"LOX/155,45","CAZ368","CAC037"],["シカゴ","Chicago",41.88,-87.63,97,"LOT/76,73","ILZ104","ILC031"],["マイアミ","Miami",25.76,-80.19,96,"MFL/110,50","FLZ173","FLC086"],["シアトル","Seattle",47.61,-122.33,95,"SEW/125,68","WAZ315","WAC033"],["デンバー","Denver",39.74,-104.99,94,"BOU/63,62","COZ040","COC031"],["ダラス","Dallas",32.78,-96.8,93,"FWD/89,104","TXZ119","TXC113"],["アトランタ","Atlanta",33.75,-84.39,92,"FFC/51,87","GAZ033","GAC121"],["サンフランシスコ","San Francisco",37.77,-122.42,91,"MTR/85,105","CAZ006","CAC075"],["ホノルル","Honolulu",21.31,-157.86,90,"HFO/154,145","HIZ033","HIC003"],["アンカレジ","Anchorage",61.22,-149.9,89,"AER/143,236","AKZ701","AKC020"],["ミネアポリス","Minneapolis",44.98,-93.27,88,"MPX/108,72","MNZ060","MNC053"],["ワシントン","Washington, D.C.",38.91,-77.04,87,"LWX/96,72","DCZ001","DCC001"],["ボストン","Boston",42.36,-71.06,86,"BOX/71,101","MAZ015","MAC025"],["フェニックス","Phoenix",33.45,-112.07,85,"PSR/159,58","AZZ543","AZC013"],["ヒューストン","Houston",29.76,-95.37,84,"HGX/63,95","TXZ213","TXC201"],["ソルトレイクシティ","Salt Lake City",40.76,-111.89,83,"SLC/100,175","UTZ105","UTC035"],["ニューオーリンズ","New Orleans",29.95,-90.07,82,"LIX/68,88","LAZ077","LAC071"],["セントルイス","St. Louis",38.63,-90.2,81,"LSX/95,75","MOZ064","MOC510"],["ラスベガス","Las Vegas",36.17,-115.14,80,"VEF/123,98","NVZ020","NVC003"],["カンザスシティ","Kansas City",39.1,-94.58,79,"EAX/44,51","MOZ037","MOC095"],["デトロイト","Detroit",42.33,-83.05,78,"DTX/66,34","MIZ076","MIC163"],["ビリングス","Billings",45.78,-108.5,77,"BYZ/103,91","MTZ235","MTC111"],["ポートランド","Portland",45.52,-122.68,76,"PQR/113,104","ORZ111","ORC051"],["シャーロット","Charlotte",35.23,-80.84,75,"GSP/119,65","NCZ071","NCC119"],["サンディエゴ","San Diego",32.72,-117.16,74,"SGX/57,14","CAZ043","CAC073"],["ビスマーク","Bismarck",46.81,-100.78,73,"BIS/110,47","NDZ035","NDC015"],["ナッシュビル","Nashville",36.16,-86.78,72,"OHX/50,57","TNZ027","TNC037"],["アルバカーキ","Albuquerque",35.08,-106.65,71,"ABQ/98,121","NMZ219","NMC001"],["オーランド","Orlando",28.54,-81.38,70,"MLB/26,68","FLZ045","FLC095"],["バッファロー","Buffalo",42.89,-78.88,69,"BUF/36,47","NYZ010","NYC029"],["ボイシ","Boise",43.62,-116.2,68,"BOI/134,86","IDZ014","IDC001"],["オクラホマシティ","Oklahoma City",35.47,-97.52,67,"OUN/97,94","OKZ025","OKC109"],["オマハ","Omaha",41.26,-95.93,66,"OAX/83,60","NEZ052","NEC055"],["エルパソ","El Paso",31.76,-106.49,65,"EPZ/100,56","TXZ418","TXC141"],["フィラデルフィア","Philadelphia",39.95,-75.17,64,"PHI/50,79","PAZ071","PAC101"],["ピッツバーグ","Pittsburgh",40.44,-79.99,63,"PBZ/78,66","PAZ021","PAC003"],["サンアントニオ","San Antonio",29.42,-98.49,62,"EWX/127,54","TXZ205","TXC029"],["フェアバンクス","Fairbanks",64.84,-147.72,61,"AFG/492,119","AKZ844","AKC090"],["ジュノー","Juneau",58.3,-134.42,60,"AJK/194,163","AKZ325","AKC110"],["メンフィス","Memphis",35.15,-90.05,59,"MEG/42,67","TNZ088","TNC157"],["シャイアン","Cheyenne",41.14,-104.82,58,"CYS/110,14","WYZ118","WYC021"],["スポケーン","Spokane",47.66,-117.43,57,"OTX/140,90","WAZ036","WAC063"],["リノ","Reno",39.53,-119.81,56,"REV/45,106","NVZ003","NVC031"],["サクラメント","Sacramento",38.58,-121.49,55,"STO/41,68","CAZ154","CAC067"],["ローリー","Raleigh",35.78,-78.64,54,"RAH/74,57","NCZ041","NCC183"],["ジャクソンビル","Jacksonville",30.33,-81.66,53,"JAX/66,64","FLZ125","FLC031"],["ポートランド（メイン州）","Portland, Maine",43.66,-70.26,52,"GYX/72,58","MEZ024","MEC005"],["インディアナポリス","Indianapolis",39.77,-86.16,51,"IND/58,69","INZ047","INC097"],["ラピッドシティ","Rapid City",44.08,-103.23,50,"UNR/97,58","SDZ026","SDC103"],["タンパ","Tampa",27.95,-82.46,49,"TBW/71,98","FLZ151","FLC057"],["リトルロック","Little Rock",34.75,-92.29,48,"LZK/82,73","ARZ044","ARC119"],["ヒロ","Hilo",19.72,-155.09,47,"HFO/270,74","HIZ053","HIC001"],["スーフォールズ","Sioux Falls",43.54,-96.73,46,"FSD/98,64","SDZ062","SDC099"]];   // 名前・英語の名前・緯度・経度・順番・予報の場所・警報の区域（2つ）
  var WMS = "https://nowcoast.noaa.gov/geoserver/satellite/ows?service=WMS&version=1.3.0&", API = "https://api.weather.gov/", BOX = [50.5, -165, 14, -54], HR = 3600;
  var FC = {}, run = 0, wait = [], tCloud = 0, tAl = 0, bCloud = false, bAl = false, WARNJ = { "Winter Storm": "冬の嵐の警報", "Blizzard": "ふぶきの警報", "Ice Storm": "こおる雨の警報", "Lake Effect Snow": "大雪の警報", "Snow Squall": "ふぶきの警報", "Flood": "洪水の警報", "Flash Flood": "急な洪水の警報", "Coastal Flood": "高潮の警報", "Storm Surge": "高潮の警報", "High Wind": "強い風の警報", "Extreme Wind": "強い風の警報", "Hurricane": "ハリケーン警報", "Tropical Storm": "熱帯の嵐の警報", "Extreme Cold": "きびしい寒さの警報", "Extreme Heat": "きびしい暑さの警報", "Excessive Heat": "きびしい暑さの警報", "Red Flag": "山火事に注意の警報", "Dust Storm": "砂あらしの警報", "High Surf": "高い波の警報", "Avalanche": "なだれの警報", "Freeze": "強い霜の警報", "Tsunami": "津波警報", "Tornado": "たつまき警報", "Severe Thunderstorm": "はげしい雷雨の警報" };
  function warnName(e) { var k = e.replace(/ Warning$/, ""); return EN ? e : WARNJ[k] || null; }
  function get(u, txt) {
    var c = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (c) c.abort(); }, 25000);
    return fetch(u, c ? { signal: c.signal } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return txt ? r.text() : r.json(); }).then(function (v) { clearTimeout(tm); return v; }, function (e) { clearTimeout(tm); throw e; });
  }
  function touch() { layoutKey = ""; dirty = true; }

  // 雲：灰色の絵 → 白い雲だけが残る、すき通った絵。絵のはしは、だんだん消す
  function cook(im) {
    var w = im.naturalWidth, h = im.naturalHeight, c = mk(w, h), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    var d = x.getImageData(0, 0, w, h), a = d.data, n = 8, mw = Math.ceil(w / n), mh = Math.ceil(h / n), m = new Float32Array(mw * mh), i, X, Y, k;
    for (Y = 0; Y < mh; Y++) for (X = 0; X < mw; X++) m[Y * mw + X] = a[(Math.min(h - 1, Y * n + 4) * w + Math.min(w - 1, X * n + 4)) * 4] > 40 ? 1 : 0;
    var R = Math.max(2, Math.round(w / 1600 * 26 * 0.95 / n));
    for (k = 0; k < 6; k++) {   // ぼかし（たて・よこ3回ずつ）。絵の外は0とみなす
      var o = new Float32Array(mw * mh), hz = k % 2 === 0, L = hz ? mw : mh, M = hz ? mh : mw, st = hz ? 1 : mw, sm = hz ? mw : 1;
      for (Y = 0; Y < M; Y++) { var q = 0, b = Y * sm; for (X = 0; X <= Math.min(R, L - 1); X++) q += m[b + X * st]; for (X = 0; X < L; X++) { o[b + X * st] = q / (2 * R + 1); if (X + R + 1 < L) q += m[b + (X + R + 1) * st]; if (X - R >= 0) q -= m[b + (X - R) * st]; } }
      m = o;
    }
    for (i = 0; i < a.length; i += 4) { var v = a[i], u = v <= 136 ? 0 : v >= 196 ? 1 : (v - 136) / 60, t = v <= 140 ? 0 : v >= 205 ? 1 : (v - 140) / 65; a[i] = 205 + 50 * t; a[i + 1] = 218 + 37 * t; a[i + 2] = 236 + 19 * t; a[i + 3] = 245 * Math.pow(u, 0.9); }
    x.putImageData(d, 0, 0);
    var mc = mk(mw, mh), mx = mc.getContext("2d"), md = mx.createImageData(mw, mh); for (i = 0; i < m.length; i++) md.data[i * 4 + 3] = Math.max(0, Math.min(255, (m[i] * 255 - 132) * 2.15)); mx.putImageData(md, 0, 0);
    x.globalCompositeOperation = "destination-in"; x.imageSmoothingEnabled = true; x.drawImage(mc, 0, 0, mw * n, mh * n); x.globalCompositeOperation = "source-over"; return c;
  }
  function mxy(la, lo) { return [lo * 20037508.342789244 / 180, Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 6378137]; }
  function clouds() {
    if (bCloud || Date.now() - tCloud < 600000) return; bCloud = true;
    get(WMS + "request=GetCapabilities", 1).then(function (x) {
      var m = /<Name>goes_longwave_imagery<\/Name>[\s\S]*?<Dimension name="time"[^>]*>([^<]*)</.exec(x), T = m[1].split(",").map(function (v) { return Date.parse(v.trim()) / 1000; }).filter(function (v) { return v > 0; }).sort(function (a, b) { return a - b; }), last = T[T.length - 1], want = [last];
      if (Date.now() / 1000 - last > 3 * HR) throw new Error("old");   // 3時間より古い雲は「今」として出さない
      for (var g0 = last - last % HR; g0 >= last - 6 * HR; g0 -= HR) { var n = T.reduce(function (a, b) { return Math.abs(b - g0) < Math.abs(a - g0) ? b : a; }); if (Math.abs(n - g0) <= 420 && last - n >= 900 && want.indexOf(n) < 0) want.push(n); }
      var a = mxy(BOX[2], BOX[1]), b = mxy(BOX[0], BOX[3]), w = small ? 800 : 1100, h = Math.round(w * (b[1] - a[1]) / (b[0] - a[0])), keep = {}; want.forEach(function (t) { if (IM[t]) keep[t] = IM[t]; }); var old = IM; IM = keep;
      if (!keep[last]) for (var k in old) if (D.f.length && +k === D.f[D.f.length - 1][0]) IM[k] = old[k];   // 新しい絵がとどくまで、前の絵を残す
      var i = 0; bCloud = false; tCloud = Date.now(); errT = "";
      function set() { D.f = Object.keys(IM).filter(function (k) { return IM[k].ok; }).map(function (k) { return [+k, k]; }).sort(function (x, y) { return x[0] - y[0]; }); if (i >= want.length) D.wait = false; touch(); paint(); }
      (function next() {
        if (i >= want.length) { set(); return; } var t = want[i++]; if (IM[t] && IM[t].ok) { next(); return; }
        var im = new Image(), done = false, end = function () { if (done) return; done = true; set(); next(); }; im.crossOrigin = "anonymous";
        im.onload = function () { try { IM[t] = { ok: true, im: cook(im) }; } catch (e) { SkyUsten.err = String(e).slice(0, 200); } end(); }; im.onerror = end; setTimeout(end, 25000);
        im.src = WMS + "request=GetMap&layers=goes_longwave_imagery&styles=&crs=EPSG:3857&bbox=" + [a[0], a[1], b[0], b[1]].map(function (v) { return v.toFixed(0); }).join(",") + "&width=" + w + "&height=" + h + "&format=image/jpeg&time=" + new Date(t * 1000).toISOString().slice(0, 17) + "00Z";
      })();
    }).catch(function (e) { bCloud = false; tCloud = Date.now() - 480000; D.wait = false; if (D.f.length && Date.now() / 1000 - D.f[D.f.length - 1][0] > 3 * HR) D.f = []; SkyUsten.err = "cloud " + e; paint(); });
  }

  // 予報：画面に出す町だけ、4つずつ聞く
  function kind(s, pop) {
    var l = s.toLowerCase(), wet = /rain|drizzle|shower|snow|flurr|sleet|freezing (rain|drizzle)|thunder|t-storm|ice pellets|wintry/.test(l.replace(/blowing snow/g, ""));
    if (wet && (pop >= 30 || (pop == null && /likely/.test(l)))) {
      var may = pop != null && pop < 60, sn = /snow|flurr|wintry/.test(l), fz = /freezing (rain|drizzle)|sleet|ice pellets/.test(l), r = /rain|drizzle|showers/.test(l.replace(/freezing (rain|drizzle)/g, "").replace(/snow showers/g, "snow")), th = /thunder|t-storm/.test(l), k = "r", w = ["雨", "rain"];
      if (sn && !r && !fz) { k = "s"; w = ["雪", "snow"]; } else if (fz && !sn) { k = "m"; w = ["こおる雨", "freezing rain"]; } else if (sn) { k = "m"; w = ["雨か雪", "rain or snow"]; } else if (th) { k = "t"; w = ["雷雨", "thunderstorms"]; }
      return [k + (may ? "1" : "2"), L2(w[0] + (may ? "かも" : ""), (may ? "chance of " : "") + w[1])];
    }
    if (/partly/.test(l)) return ["c2", L2("晴れとくもり", "sun and clouds")]; if (/mostly (sunny|clear)/.test(l)) return ["c1", L2("晴れ", "clear")];
    if (/cloudy/.test(l)) return ["c3", L2("くもり", "cloudy")]; if (/sunny|clear/.test(l)) return ["c1", L2("晴れ", "clear")];
    if (/fog/.test(l)) return ["f", L2("きり", "fog")]; if (/smoke|haze/.test(l)) return ["f", L2("けむり・かすみ", "smoke or haze")]; if (wet) return ["c3", L2("くもり", "cloudy")];
    return null;
  }
  function skyIcon(u) { var m = /\/(?:wind_)?(skc|few|sct|bkn|ovc)\b/.exec(u || ""); return !m ? null : m[1] === "skc" || m[1] === "few" ? ["c1", L2("晴れ", "clear")] : m[1] === "sct" ? ["c2", L2("晴れとくもり", "sun and clouds")] : ["c3", L2("くもり", "cloudy")]; }
  function take(i, j) {
    var o = {}; function put(d) { return o[d] = o[d] || {}; }
    j.properties.periods.slice(0, 8).forEach(function (p) {
      var d = p.startTime.slice(0, 10), h = +p.startTime.slice(11, 13), late = h >= 15, pop = p.probabilityOfPrecipitation && p.probabilityOfPrecipitation.value, k = kind(p.shortForecast || "", pop) || skyIcon(p.icon);
      if (p.isDaytime) { put(d).hi = p.temperature; if (k) put(d).d = [k[0], k[1], pop]; }
      else { put(late ? addD(d, 1) : d).lo = p.temperature; if (k) put(late ? d : addD(d, -1)).n = [k[0], k[1], pop]; }
    });
    FC[i] = { t: Date.now(), d: o, n: 0 }; if (!D.fc.t) D.fc.t = Date.now() / 1000;
  }
  function pump() {
    while (run < 4 && wait.length) (function (i) {
      run++; get(API + "gridpoints/" + CT[i][5] + "/forecast?units=" + (EN ? "us" : "si")).then(function (j) { take(i, j); }).catch(function () { var f = FC[i] = FC[i] || { t: 0, d: null, n: 0 }; f.n++; f.next = Date.now() + 30000 * f.n; })
        .then(function () { run--; if (FC[i]) FC[i].q = 0; touch(); if (!run && !wait.length) paint(); pump(); });
    })(wait.shift());
  }
  function ask(i) { var f = FC[i]; if (f && (f.q || (f.d && Date.now() - f.t < HR * 1000) || f.n > 3 || (f.next || 0) > Date.now())) return; f = FC[i] = f || { t: 0, d: null, n: 0 }; f.q = 1; wait.push(i); setTimeout(pump, 0); }
  function fcOf(i) { var f = FC[i]; return f && f.d && Date.now() - f.t < 6 * HR * 1000 ? f.d : null; }

  // 警報：町の区域に出ているものと、たつまき・急な洪水・はげしい雷雨（全国）
  function alerts() {
    if (bAl || Date.now() - tAl < 600000) return; bAl = true; var Z = []; CT.forEach(function (c) { [c[6], c[7]].forEach(function (z) { if (Z.indexOf(z) < 0) Z.push(z); }); });
    Promise.all([get(API + "alerts/active?status=actual&zone=" + Z.join(",")), get(API + "alerts/active?status=actual&event=" + encodeURIComponent("Tornado Warning,Flash Flood Warning,Severe Thunderstorm Warning"))]).then(function (r) {
      var w = {}, al = [], E = { "Tornado Warning": ["v", 3], "Flash Flood Warning": ["h", 2], "Severe Thunderstorm Warning": ["t", 1] };
      r[0].features.forEach(function (f) {
        var p = f.properties, nm = / Warning$/.test(p.event) && warnName(p.event), U = (p.geocode || {}).UGC || []; if (!nm) return;
        var d0 = (p.onset || p.effective).slice(0, 10), e = p.ends || p.expires, d1 = e.slice(11, 16) === "00:00" ? addD(e.slice(0, 10), -1) : e.slice(0, 10), n = 0;
        CT.forEach(function (c, i) { if (U.indexOf(c[6]) < 0 && U.indexOf(c[7]) < 0) return; for (var d = d0, n = 0; d <= d1 && n < 6; d = addD(d, 1), n++) { var x = (w[i] = w[i] || {}); (x[d] = x[d] || []); if (x[d].indexOf(nm) < 0) x[d].push(nm); } });
      });
      r[1].features.forEach(function (f) {
        var p = f.properties, q = E[p.event], G = f.geometry; if (!q || !G) return; var R = G.type === "Polygon" ? G.coordinates[0] : G.type === "MultiPolygon" ? G.coordinates[0][0] : null; if (!R) return;
        al.push([R.reduce(function (a, b) { return a + b[1]; }, 0) / R.length, R.reduce(function (a, b) { return a + b[0]; }, 0) / R.length, q[0], warnName(p.event), q[1], p.ends || p.expires || ""]);
      });
      al.sort(function (a, b) { return b[4] - a[4]; }); D.al = al.slice(0, 120); D.w = w; D.alT = tAl = Date.now(); bAl = false; touch(); paint();
    }).catch(function (e) { bAl = false; tAl = Date.now() - 510000; if (!D.alT || Date.now() - D.alT > 1500000) { D.al = null; D.w = {}; } SkyUsten.err = "alert " + e; paint(); });
  }
  function load() {
    if (!show || !on || document.hidden) return; lastLoad = Date.now();
    if (!D) { D = { box: BOX, f: [], fc: { t: 0, c: CT.map(function (c) { return [EN ? c[1] : c[0], c[2], c[3], c[4]]; }) }, al: null, w: {}, wait: true }; C.redraw(); }
    setDays(); touch(); clouds(); alerts(); paint();
  }
  function nyDate(ms) {   // ニューヨークの日付と時（夏時間も自動）
    try { var p = {}; new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; }); return [p.year + "-" + p.month + "-" + p.day, +p.hour, p.minute]; }
    catch (e) { var d = new Date(ms - 5 * 3600000); return [d.toISOString().slice(0, 10), d.getUTCHours(), ("0" + d.getUTCMinutes()).slice(-2)]; }
  }
  function addD(s, n) { return new Date(Date.parse(s + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10); }
  function dn(s) { if (EN) return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(s + "T00:00:00Z").getUTCDay()] + " " + +s.slice(8, 10); return +s.slice(8, 10) + "日（" + "日月火水木金土".charAt(new Date(s + "T00:00:00Z").getUTCDay()) + "）"; }
  function setDays() {
    if (!D) return; var t0 = nyDate(Date.now()), d0 = t0[0], night = t0[1] >= 18;
    days = [[d0, night ? L2("こんや", "Tonight") : L2("きょう", "Today"), night], [addD(d0, 1), L2("あす", "Tomorrow"), false], [addD(d0, 2), L2("あさって", ""), false]];
  }

  // ---------- 画用紙 ----------
  function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function sheet() {
    var m = C.g().canvas; if (!m) return false;
    if (!cl) {
      var z = getComputedStyle(m).zIndex;
      cl = document.createElement("canvas"); cl.id = "ustenCloud"; cv = document.createElement("canvas"); cv.id = "ustenCv";
      [cv, cl].forEach(function (c) { c.setAttribute("data-mobfold-skip", "1"); c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:fixed;left:0;top:0;pointer-events:none"; if (z && z !== "auto") c.style.zIndex = z; m.insertAdjacentElement("afterend", c); });
      cg = cl.getContext("2d"); g = cv.getContext("2d");
    }
    var wh = C.dims(); W = wh[0]; H = wh[1]; dpr = Math.min(2, window.devicePixelRatio || 1);
    size1(cl, 0.5); size1(cv, dpr); return true;
  }
  function size1(c, k) { var w = Math.round(W * k), h = Math.round(H * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = W + "px"; c.style.height = H + "px"; layoutKey = ""; dirty = true; } }
  function wipe() { if (cg) { cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, cl.width, cl.height); } if (g) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); } marks = []; layoutKey = ""; }

  // ---------- 雲（6時間を8秒で動かし、いちばん新しい所で3秒止まる）----------
  var RUN = 8000, HOLD = 3200, at = 0;
  function cloudT(now) {
    var f = D.f; if (!f.length) return 0; var a = f[0][0], b = f[f.length - 1][0]; if (still || !play || f.length < 3) return b;
    if (!loopT) loopT = now - RUN; var q = (now - loopT) % (RUN + HOLD); return q >= RUN ? b : a + (b - a) * q / RUN;
  }
  function drawClouds(t) {
    cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = "source-over"; cg.clearRect(0, 0, cl.width, cl.height);
    var f = D.f.filter(function (x) { return IM[x[1]] && IM[x[1]].ok; }); if (!f.length) return; at = t;
    var i = 0; while (i < f.length - 1 && f[i + 1][0] <= t) i++;
    var j = Math.min(f.length - 1, i + 1), q = i === j ? 0 : Math.max(0, Math.min(1, (t - f[i][0]) / (f[j][0] - f[i][0]))), z = C.view.z, A = z < 5.5 ? 0.86 : Math.max(0.2, 0.86 - (z - 5.5) * 0.22);
    var B = D.box, p = C.toScr(B[0], B[1]), r = C.toScr(B[2], B[3]), w = r[0] - p[0], h = r[1] - p[1];
    cg.setTransform(0.5, 0, 0, 0.5, 0, 0); cg.imageSmoothingEnabled = true; cg.imageSmoothingQuality = "medium";
    cg.globalAlpha = A * (1 - q); cg.drawImage(IM[f[i][1]].im, p[0], p[1], w, h);
    if (q > 0.01) { cg.globalCompositeOperation = "lighter"; cg.globalAlpha = A * q; cg.drawImage(IM[f[j][1]].im, p[0], p[1], w, h); }
    cg.globalAlpha = 1; cg.globalCompositeOperation = "source-over";
  }

  // ---------- 天気の絵（100×100 の中に描く）----------
  var ICON = {};
  function icon(k, s) {
    var key = k + "|" + Math.round(s) + "|" + dpr; if (ICON[key]) return ICON[key]; if (Object.keys(ICON).length > 60) ICON = {};
    var c = mk(s * 1.3 * dpr, s * 1.3 * dpr), x = c.getContext("2d"); x.scale(s / 100 * dpr, s / 100 * dpr); x.translate(65, 65); x.lineJoin = x.lineCap = "round";
    var n = k.charAt(0) === "n", b = n ? k.slice(1) : k, t = b.charAt(0), may = b.charAt(1) === "1";
    if (b === "c1") (n ? moon : sun)(x, 0, 0, 1);
    else if (b === "c2") { (n ? moon : sun)(x, -14, -14, 0.8); cloud(x, 12, 16, 0.78, 0); }
    else if (b === "c3") { cloud(x, 14, -12, 0.66, 1); cloud(x, -4, 8, 0.96, 0); }
    else if (t === "f") { cloud(x, 0, -14, 0.86, 1); x.strokeStyle = "#1d3048"; x.lineWidth = 11; fogL(x); x.strokeStyle = "#e8f1fa"; x.lineWidth = 6.5; fogL(x); }
    else if (t === "t") { cloud(x, 0, -12, 1, 2); bolt(x, -4, 26, 1); }
    else if (t === "v") tornado(x);
    else if (t === "s") { if (may) { cloud(x, -12, -20, 0.76, 1); x.save(); x.translate(18, 14); x.scale(0.7, 0.7); snowman(x); x.restore(); } else snowman(x); }
    else { if (may) { cloud(x, -12, -20, 0.76, 1); x.save(); x.translate(15, 14); x.scale(0.68, 0.68); umbrella(x, t); x.restore(); } else umbrella(x, t); }
    return (ICON[key] = c);
  }
  function fogL(x) { x.beginPath(); [[-36, 14, 30], [-24, 28, 40], [-38, 42, 22]].forEach(function (l) { x.moveTo(l[0], l[1]); x.quadraticCurveTo((l[0] + l[2]) / 2 - 8, l[1] - 6, (l[0] + l[2]) / 2, l[1]); x.quadraticCurveTo((l[0] + l[2]) / 2 + 9, l[1] + 6, l[2], l[1]); }); x.stroke(); }
  function sun(x, cx, cy, k) {
    x.save(); x.translate(cx, cy); x.scale(k, k); x.fillStyle = "#ffb01f"; x.strokeStyle = "#9a4a00"; x.lineWidth = 2.6;
    for (var i = 0; i < 12; i++) { x.save(); x.rotate(i * TAU / 12); x.beginPath(); x.moveTo(-6, -31); x.lineTo(0, i % 2 ? -43 : -49); x.lineTo(6, -31); x.closePath(); x.stroke(); x.fill(); x.restore(); }
    var q = x.createRadialGradient(-9, -10, 3, 0, 0, 28); q.addColorStop(0, "#fff6b8"); q.addColorStop(0.55, "#ffd23c"); q.addColorStop(1, "#ff9d14"); x.beginPath(); x.arc(0, 0, 27, 0, TAU); x.fillStyle = q; x.fill(); x.stroke(); x.restore();
  }
  function moon(x, cx, cy, k) {
    x.save(); x.translate(cx, cy); x.scale(k, k); x.beginPath(); x.arc(0, 0, 36, 0.62, TAU - 0.95, false); x.bezierCurveTo(0, -20, -2, 14, 29.3, 20.9); x.closePath();
    var q = x.createLinearGradient(-30, -30, 20, 30); q.addColorStop(0, "#fffbe0"); q.addColorStop(1, "#ffd766"); x.fillStyle = q; x.fill(); x.strokeStyle = "#7a5a10"; x.lineWidth = 2.6; x.stroke();
    x.fillStyle = "#fff3b0"; [[26, -20, 6], [40, 2, 4]].forEach(function (s) { x.beginPath(); for (var i = 0; i < 8; i++) { var r = i % 2 ? s[2] * 0.42 : s[2] * 1.4, a = i * Math.PI / 4; x.lineTo(s[0] + Math.sin(a) * r, s[1] - Math.cos(a) * r); } x.closePath(); x.fill(); }); x.restore();
  }
  function cloud(x, cx, cy, k, dark) {
    x.save(); x.translate(cx, cy); x.scale(k, k); x.beginPath(); x.moveTo(-30, 24); x.bezierCurveTo(-52, 24, -52, -4, -31, -4); x.bezierCurveTo(-32, -26, -4, -33, 4, -16); x.bezierCurveTo(16, -27, 36, -16, 32, 0); x.bezierCurveTo(52, 0, 50, 24, 32, 24); x.closePath();
    var q = x.createLinearGradient(0, -30, 0, 26); q.addColorStop(0, dark === 2 ? "#aab7c9" : dark ? "#d5deea" : "#ffffff"); q.addColorStop(1, dark === 2 ? "#5f6f88" : dark ? "#94a5bb" : "#c3d3e6"); x.fillStyle = q; x.fill(); x.lineWidth = 3 / k; x.strokeStyle = "#34495f"; x.stroke(); x.restore();
  }
  function bolt(x, cx, cy, k) { x.save(); x.translate(cx, cy); x.scale(k, k); x.beginPath(); x.moveTo(8, -26); x.lineTo(-13, 4); x.lineTo(0, 4); x.lineTo(-8, 25); x.lineTo(18, -6); x.lineTo(4, -6); x.lineTo(15, -26); x.closePath(); x.fillStyle = "#ffe03b"; x.fill(); x.strokeStyle = "#7a4a00"; x.lineWidth = 2.8; x.stroke(); x.restore(); }
  function tornado(x) { var L = [[-42, -38, 42], [-34, -22, 36], [-22, -6, 28], [-12, 10, 20], [-4, 26, 13], [2, 40, 8]]; ["#2a3342", "#cfd8e4"].forEach(function (c, i) { x.strokeStyle = c; x.lineWidth = i ? 8 : 13; L.forEach(function (l) { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[1]); x.stroke(); }); }); }
  // 雪だるまと傘は、日本の「雪と雨」（skysea_tenki.js）と同じ絵
  function ball(x, cx, cy, r) { var q = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); q.addColorStop(0, "#ffffff"); q.addColorStop(0.62, "#eef5fc"); q.addColorStop(1, "#b4cbe2"); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = q; x.fill(); x.lineWidth = 3; x.strokeStyle = "#3d5a78"; x.stroke(); }
  function snowman(x) {
    x.strokeStyle = "#5b3a1e"; x.lineWidth = 5; x.beginPath(); x.moveTo(-26, 12); x.lineTo(-50, -7); x.moveTo(-42, -1); x.lineTo(-51, 3); x.moveTo(26, 12); x.lineTo(50, -9); x.moveTo(42, -3); x.lineTo(43, -14); x.stroke();
    ball(x, 0, 20, 30); ball(x, 0, -20, 22);
    x.fillStyle = "#22303f"; [[-8, -24, 3.4], [8, -24, 3.4], [0, 16, 3], [0, 28, 3]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], p[2], 0, TAU); x.fill(); });
    x.strokeStyle = "#22303f"; x.lineWidth = 2.6; x.beginPath(); x.arc(0, -17, 9, 0.35, Math.PI - 0.35); x.stroke();
    x.fillStyle = "#ff8a1f"; x.beginPath(); x.moveTo(-1, -20); x.lineTo(16, -15.5); x.lineTo(-1, -14); x.closePath(); x.fill();
    x.fillStyle = "#e23b3b"; x.strokeStyle = "#8f1717"; x.lineWidth = 2; x.beginPath(); x.moveTo(-20, -6); x.quadraticCurveTo(0, 7, 20, -6); x.lineTo(21, 2); x.quadraticCurveTo(0, 15, -21, 2); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(9, 6); x.lineTo(20, 4); x.lineTo(23, 24); x.lineTo(13, 26); x.closePath(); x.fill(); x.stroke();
    var b = x.createLinearGradient(-16, 0, 16, 0); b.addColorStop(0, "#5aa7ef"); b.addColorStop(1, "#1d5fae"); x.fillStyle = b; x.strokeStyle = "#123c6e"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(-17, -36); x.lineTo(17, -36); x.lineTo(12, -57); x.lineTo(-12, -57); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-21, -36); x.lineTo(21, -36); x.lineWidth = 6; x.stroke();
  }
  function umbrella(x, kind) {
    var st = kind === "h", mix = kind === "m", c1 = st ? "#ff5a4d" : mix ? "#9dbcff" : "#5cc0ff", c2 = st ? "#b3141c" : mix ? "#3d59b8" : "#1266c4", ed = st ? "#4e0509" : mix ? "#1a2860" : "#082e5e";
    x.save(); x.strokeStyle = "#3a2410"; x.lineWidth = 8; x.beginPath(); x.moveTo(0, -46); x.lineTo(0, 36); x.arc(9, 36, 9, Math.PI, 0, true); x.stroke(); x.strokeStyle = "#b9803f"; x.lineWidth = 4; x.stroke();
    var q = x.createLinearGradient(-30, -45, 30, 5); q.addColorStop(0, c1); q.addColorStop(1, c2);
    x.beginPath(); x.moveTo(-50, 2); x.bezierCurveTo(-48, -30, -24, -44, 0, -44); x.bezierCurveTo(24, -44, 48, -30, 50, 2); x.quadraticCurveTo(41, -8, 33, 1); x.quadraticCurveTo(25, -9, 16.5, 1); x.quadraticCurveTo(8, -9, 0, 1); x.quadraticCurveTo(-8, -9, -16.5, 1); x.quadraticCurveTo(-25, -9, -33, 1); x.quadraticCurveTo(-41, -8, -50, 2); x.closePath();
    x.fillStyle = q; x.fill(); x.lineWidth = 3.6; x.strokeStyle = ed; x.stroke(); x.lineWidth = 2; x.globalAlpha = 0.55; x.beginPath(); x.moveTo(0, -44); x.quadraticCurveTo(-15, -28, -16.5, 1); x.moveTo(0, -44); x.quadraticCurveTo(15, -28, 16.5, 1); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = "rgba(255,255,255,.42)"; x.beginPath(); x.ellipse(-22, -27, 11, 4.5, -0.75, 0, TAU); x.fill();
    if (mix) { x.fillStyle = "#fbfdff"; x.strokeStyle = "#7f9cbd"; x.beginPath(); x.moveTo(-34, -28); x.bezierCurveTo(-24, -48, -10, -54, 1, -53); x.bezierCurveTo(14, -53, 28, -45, 35, -27); x.quadraticCurveTo(28, -34, 21, -28); x.quadraticCurveTo(13, -36, 5, -29); x.quadraticCurveTo(-4, -36, -12, -28); x.quadraticCurveTo(-22, -35, -34, -28); x.closePath(); x.fill(); x.stroke(); }
    x.restore();
  }
  function hash(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function fall(m, t) {   // 絵の下に、雨つぶ・雪を少しだけ降らせる
    var k = m.k.replace("n", ""), c = k.charAt(0), n = k.charAt(1) === "1" ? 3 : 6, s = m.s, y0 = m.y + s * 0.36, h = s * 0.42; if ("rsmth".indexOf(c) < 0) return; if (c === "h") n = 9;
    for (var i = 0; i < n; i++) {
      var r = hash(m.id * 31 + i), sn = c === "s" || (c === "m" && i % 2), u = (t * (sn ? 0.3 + r * 0.14 : 0.85 + r * 0.4) + r) % 1, x = m.x + ((i + 0.5) / n - 0.5) * s * 1.05 + (sn ? Math.sin(t * 1.3 + i * 2) * s * 0.05 : 0), y = y0 + u * h;
      g.globalAlpha = u < 0.15 ? u / 0.15 : u > 0.8 ? (1 - u) / 0.2 : 1; g.beginPath();
      if (sn) { var z = s * 0.05; g.arc(x, y, z + 0.9, 0, TAU); g.fillStyle = "rgba(40,72,115,.6)"; g.fill(); g.beginPath(); g.arc(x, y, z, 0, TAU); g.fillStyle = "#fff"; g.fill(); }
      else { g.moveTo(x + s * 0.025, y - s * 0.07); g.lineTo(x - s * 0.025, y + s * 0.07); g.lineCap = "round"; g.lineWidth = 3.6; g.strokeStyle = "rgba(8,34,70,.7)"; g.stroke(); g.lineWidth = 2; g.strokeStyle = "#a9deff"; g.stroke(); }
    }
    g.globalAlpha = 1;
  }

  // ---------- どこに出すか（大きな町から順に、重ならないように）----------
  function layout() {
    var a = C.toScr(40, -98), b = C.toScr(41, -97), key = [a[0].toFixed(1), a[1].toFixed(1), b[0].toFixed(1), W, H, D.fc && D.fc.t, D.al && D.al.length, day].join("|"); if (key === layoutKey) return; layoutKey = key; marks = [];
    var z = C.view.z, s = Math.max(small ? 28 : 34, Math.min(small ? 44 : 54, (small ? 30 : 38) + (z - 4) * 4)), L = [], d = days[day];
    if (day === 0) (D.al || []).forEach(function (w, i) { if (w[5] && Date.parse(w[5]) < Date.now()) return; L.push({ id: 900 + i, lat: w[0], lon: w[1], k: w[2] === "t" ? "t2" : w[2], al: w[3], till: w[5], p: 1000 + w[4] }); });
    if (d && D.fc) D.fc.c.forEach(function (c, i) {
      var F = fcOf(i); if (!F) { if (!FC[i] || FC[i].n <= 3) L.push({ id: i + 1, lat: c[1], lon: c[2], wait: 1, p: c[3] }); return; }
      var q = F[d[0]]; if (!q) return; var nt = d[2] || !q.d, w = nt ? q.n : q.d; if (!w) return;
      L.push({ id: i + 1, lat: c[1], lon: c[2], nm: c[0].replace(/（.*|,.*/, ""), full: c[0], k: (nt ? "n" : "") + w[0], tx: w[1], pop: w[2], hi: d[2] ? null : q.hi, lo: d[2] ? (F[addD(d[0], 1)] || {}).lo : q.lo, w: (D.w[i] || {})[d[0]], ws: D.w[i] || {}, all: F, p: c[3] });
    });
    L.sort(function (x, y) { return y.p - x.p; });
    L.forEach(function (m) {
      var q = C.toScr(m.lat, m.lon); if (q[0] < -s || q[0] > W + s || q[1] < -s || q[1] > H + s * 2) return;
      for (var i = 0; i < marks.length; i++) { var o = marks[i]; if (Math.abs(o.x - q[0]) < s * 1.75 && Math.abs(o.y - q[1]) < s * 1.66) return; }
      m.x = q[0]; m.y = q[1]; m.s = s; marks.push(m); if (!m.al) ask(m.id - 1);
    });
  }
  function txt(t, x, y, col, sz, al) { g.font = "700 " + sz + "px " + FONT; g.textAlign = al || "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = sz * 0.36; g.strokeStyle = "rgba(4,12,28,.92)"; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
  function drawMarks(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); layout();
    marks.forEach(function (m) {
      if (m.wait) return; var s = m.s, f = Math.max(11.5, s * 0.33), q = icon(m.k, s); g.drawImage(q, m.x - s * 0.65, m.y - s * 0.65, s * 1.3, s * 1.3);
      if (!still) fall(m, t); var y = m.y + s * 0.5 + f * 0.62;
      if (m.al) { tag(m.al, m.x, y + 3, f, "rgba(190,20,28,.95)"); return; }
      txt(m.nm, m.x, y, "#ffffff", f * 0.94); y += f * 1.16;
      if (m.hi != null && m.lo != null) { txt(m.hi + "°", m.x - 3, y, "#ff9d8c", f * 1.12, "right"); txt(m.lo + "°", m.x + 5, y, "#8fd0ff", f * 1.12, "left"); }
      else if (m.hi != null) txt(m.hi + "°", m.x, y, "#ff9d8c", f * 1.12); else if (m.lo != null) txt(m.lo + "°", m.x, y, "#8fd0ff", f * 1.12);
      if (m.w) tag(L2("警報", "Warning"), m.x + s * 0.5, m.y - s * 0.46, f * 0.84, "rgba(190,20,28,.95)");
    });
  }
  function tag(t, x, y, f, bg) { g.font = "700 " + f + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; var w = g.measureText(t).width + f * 0.8, h = f * 1.45; g.beginPath(); g.rect(x - w / 2, y - h / 2, w, h); g.fillStyle = bg; g.fill(); g.lineWidth = 1.2; g.strokeStyle = "rgba(255,255,255,.85)"; g.stroke(); g.fillStyle = "#fff"; g.fillText(t, x, y + 0.5); }

  // ---------- 動かす ----------
  var vKey = "", last = 0, on = false, barT = 0, wideZ = true;
  function tick(now) {
    requestAnimationFrame(tick); if (document.hidden) return;
    if (!show) { if (on) { on = false; wipe(); paint(); } return; }
    var v = C.view, k = v.cx.toFixed(7) + v.cy.toFixed(7) + v.z.toFixed(4), moved = k !== vKey;
    if (moved || !vKey) { var u = inUs(); if (u !== on) { on = u; if (!u) wipe(); else { seenUs = true; loopT = 0; if (!D || Date.now() - lastLoad > 120000) load(); } dirty = true; paint(); C.redraw(); } else if (u && (v.z < 6.5) !== wideZ) { wideZ = v.z < 6.5; paint(); } }
    if (!on || !D) { vKey = k; return; }
    if (!moved && !dirty && (now - last < Math.max(80, cost * 4) || still)) return;
    if (!sheet()) return; var t0 = performance.now(); vKey = k; dirty = false; last = now;
    try { var ct = cloudT(now); drawClouds(ct); drawMarks(now / 1000 % 100000); if (now - barT > 240) { barT = now; clock(); } } catch (e) { window.SkyUsten.err = String(e && e.stack || e).slice(0, 300); }
    var c = performance.now() - t0; cost = cost ? cost * 0.85 + c * 0.15 : c;
  }

  // ---------- 上の台・ボタン・町を押した時の札 ----------
  // 台の置き場所：携帯は、上の「時点」の札と、波・雪の出典の行の下
  var PLACE = "@media(max-width:759px){#usBar{top:calc(124px + env(safe-area-inset-top,0px))!important;z-index:4!important}}#usBar .br{display:none}@media(max-width:600px){#usBar .br{display:block;flex:0 0 100%;height:0}}";
  function css() {
    if (document.getElementById("usCss")) return; var s = document.createElement("style"); s.id = "usCss";
    s.textContent = "#usBar{position:fixed;z-index:54;left:50%;top:56px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(calc(100vw - 16px),700px);background:rgba(10,18,34,.93);border:1px solid #3d6ea5;border-radius:12px;padding:7px 10px 6px;color:#eaf4ff;font:400 12.5px " + FONT + ";line-height:1.45}" +
      "#usBar .h{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#usBar b{font-size:14.5px;margin-right:4px}#usBar button{all:unset;cursor:pointer;box-sizing:border-box;padding:5px 10px;border-radius:9px;background:#1b2a42;border:1px solid #42618a;color:#fff;font:700 13px " + FONT + ";white-space:nowrap}#usBar button.on{background:#c2410c;border-color:#fdba74}#usBar button:focus-visible{outline:2px solid #6ea8fe}" +
      "#usBar .t{order:9;display:flex;gap:5px}#usBar .t button{padding:4px 8px;font-size:12px;border-color:#34506f;color:#cfe0f5}#usBar .c{margin-top:4px;font-variant-numeric:tabular-nums}#usBar .c i{font-style:normal;display:inline-block;min-width:12.6em}#usBar .s{font-size:10.5px;color:#b4c6dd}" +
      "@media(max-width:600px){#usBar{top:70px;width:calc(100vw - 16px);padding:6px 8px 5px;font-size:12px}#usBar .h{gap:5px}#usBar b{flex:1 1 auto;font-size:14px;margin:0}#usBar .t{order:0}#usBar .t button{padding:5px 7px;font-size:11.5px}#usBar .c{margin-top:5px}#usBar .d{flex:1 1 0;text-align:center;padding:6px 2px;font-size:12.5px}#usBar .s{font-size:10px}}" +
      PLACE + "#usPop{position:fixed;z-index:61;font:400 13px " + FONT + ";color:#eaf4ff;background:rgba(10,16,30,.96);border:1px solid #4a6a8f;border-radius:10px;padding:8px 11px;line-height:1.55;max-width:min(94vw,330px)}#usPop b{font-size:14.5px}#usPop table{border-collapse:collapse;margin-top:3px}#usPop td{padding:2px 7px 2px 0;vertical-align:top}#usPop .r{color:#ff9d8c;font-weight:700}#usPop .l{color:#8fd0ff;font-weight:700}#usPop .w{color:#ffb4a8;font-weight:700}#usPop .s{font-size:11px;color:#b8c8dc}";
    document.head.appendChild(s);
  }
  function p2(n) { return ("0" + n).slice(-2); }
  function clock() {
    var e = bar && bar.querySelector(".c i"); if (!e || !D || !D.f.length) return; var j = new Date(at * 1000 + 9 * 3600000), n = nyDate(at * 1000), end = at >= D.f[D.f.length - 1][0] - 1;
    var s = EN ? "Satellite clouds, " + n[0].slice(5, 7).replace(/^0/, "") + "/" + +n[0].slice(8, 10) + " " + p2(n[1]) + ":" + n[2] + " New York time" + (end ? " (latest)" : "") : "衛星の雲 " + (j.getUTCMonth() + 1) + "月" + j.getUTCDate() + "日" + p2(j.getUTCHours()) + ":" + p2(j.getUTCMinutes()) + (end ? "（最新）" : ""); if (e.textContent !== s) { e.textContent = s; e.nextSibling.textContent = EN ? "" : "ニューヨーク " + (+n[0].slice(8, 10)) + "日" + p2(n[1]) + ":" + n[2]; }
  }
  function paint() {
    if (btn) { btn.textContent = L2("アメリカの天気", "US weather"); btn.title = L2("アメリカの方を見ている時に、アメリカの衛星の雲と天気予報を出す・消す", "Show or hide satellite clouds and the forecast when the map is over the United States"); try { C.zbSet(btn, show); } catch (e) { } }
    css(); if (!show || !on) { if (bar) bar.style.display = "none"; if (pop) pop.style.display = "none"; return; }
    if (!bar) { bar = document.createElement("div"); bar.id = "usBar"; bar.setAttribute("data-mobfold-skip", "1"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", L2("アメリカの天気予報", "US weather forecast")); document.body.appendChild(bar); bar.addEventListener("click", function (ev) { var b = ev.target.closest && ev.target.closest("button"); if (!b) return; if (b.className.indexOf("v") >= 0) { thin = !thin; try { localStorage.setItem("skyseaUstenThin", thin ? "1" : "0"); } catch (e) { } C.redraw(); } else if (b.className.indexOf("d") >= 0) { day = +b.getAttribute("data-d"); layoutKey = ""; } else { play = !play; loopT = 0; try { localStorage.setItem("skyseaUstenPlay", play ? "1" : "0"); } catch (e) { } } if (pop) pop.style.display = "none"; dirty = true; paint(); }); }
    var h = "<div class='h'><b>" + L2("アメリカの天気予報", "US weather") + "</b><span class='t'>";
    if (D && D.f.length > 2 && !still) h += "<button type='button' class='m'>" + (play ? L2("雲を止める", "Stop clouds") : L2("雲を動かす", "Move clouds")) + "</button>";
    if (D && C.view.z < 6.5) h += "<button type='button' class='v'>" + (thin ? L2("乗り物をはっきり", "Show vehicles") : L2("乗り物をうすく", "Fade vehicles")) + "</button>";
    h += "</span><span class='br'></span>";
    days.forEach(function (d, i) { h += "<button type='button' class='d" + (i === day ? " on" : "") + "' aria-pressed='" + (i === day) + "' data-d='" + i + "'>" + (d[1] + " " + dn(d[0])).trim() + "</button>"; });
    h += "</div><div class='c'>";
    if (D && D.f.length) h += "<i></i><span></span>";
    else h += C.esc(errT || (!D || D.wait ? L2("雲と予報を読んでいます…", "Loading clouds and forecast…") : L2("雲の絵は、いま読めません", "Cloud images are unavailable right now")));
    if (D && D.alT === undefined && tAl) h += L2("　警報は、いま読めません", " Warnings are unavailable right now.");
    h += "</div><div class='s'>" + L2("日にちは現地。赤が最高、青が最低の気温。雲は北緯50度まで<br>", "Local dates. Red: high, blue: low (°F). Clouds up to 50°N<br>") + SRC + "</div>";
    if (bar._h !== h) { bar._h = h; bar.innerHTML = h; } bar.style.display = "block"; clock();
  }
  function jt(t) { var j = new Date(t * 1000 + 9 * 3600000); return (j.getUTCMonth() + 1) + "/" + j.getUTCDate() + " " + p2(j.getUTCHours()) + ":" + p2(j.getUTCMinutes()); }
  function set(v) { C.redraw(); show = !!v; try { localStorage.setItem("skyseaUsten", show ? "1" : "0"); } catch (e) { } vKey = ""; if (show && inUs()) { seenUs = on = true; load(); } dirty = true; paint(); }
  function addUi() { var zb = document.querySelector(".zb"); if (zb && !btn) { btn = document.createElement("button"); btn.type = "button"; btn.id = "ustenB"; btn.onclick = function () { set(!show); }; zb.appendChild(btn); paint(); } }
  document.addEventListener("click", function (ev) {
    if (pop && !pop.contains(ev.target)) pop.style.display = "none"; if (!show || !on || !D || !ev.target || ev.target.id !== "map") return;
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i]; if (m.wait || Math.abs(ev.clientX - m.x) > m.s * 0.7 || ev.clientY < m.y - m.s * 0.6 || ev.clientY > m.y + m.s * 1.3) continue;
      css(); if (!pop) { pop = document.createElement("div"); pop.id = "usPop"; pop.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(pop); }
      if (m.al) pop.innerHTML = "<b>" + C.esc(m.al) + "</b><div>" + L2("アメリカ国立気象局が発表中です。身を守る行動は、現地の発表を見て決めてください。", "Issued by the National Weather Service. For safety, follow local officials.") + "</div>" + (m.till ? "<div class='s'>" + C.esc(L2("現地の " + +m.till.slice(8, 10) + "日" + m.till.slice(11, 16) + " まで", "Until " + m.till.slice(11, 16) + " local time")) + "</div>" : "");
      else {
        var h = "<b>" + C.esc(m.full) + "</b><table>";
        days.forEach(function (d) {
          var q = m.all[d[0]]; if (!q) return; var a = [[L2("昼", "Day:"), q.d], [L2("夜", "Night:"), q.n]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + " " + C.esc(x[1][1]) + (x[1][2] != null && x[1][2] >= 10 ? L2("（" + x[1][2] + "%）", " (" + x[1][2] + "%)") : ""); }).join("<br>");
          h += "<tr><td>" + d[1].replace("こんや", "きょう").replace("Tonight", "Today") + (d[1] ? "<br>" : "") + dn(d[0]) + "</td><td>" + a + (m.ws[d[0]] ? "<br><span class='w'>" + C.esc(m.ws[d[0]].join(L2("・", ", "))) + "</span>" : "") + "</td><td>" + (q.hi != null ? "<span class='r'>" + q.hi + "°</span>" : "") + (q.lo != null ? "<br><span class='l'>" + q.lo + "°</span>" : "") + "</td></tr>";
        });
        pop.innerHTML = h + "</table><div class='s'>" + L2("％は、雨や雪が降る見込み。警報はいま出ているもの", "%: chance of rain or snow. Warnings: issued now") + "</div>";
      }
      pop.style.display = "block"; pop.style.left = Math.max(6, Math.min(window.innerWidth - pop.offsetWidth - 6, ev.clientX + 14)) + "px"; pop.style.top = Math.max(6, Math.min(window.innerHeight - pop.offsetHeight - 6, ev.clientY - 30)) + "px"; return;
    }
  }, true);
  window.addEventListener("resize", function () { small = Math.min(window.innerWidth, window.innerHeight) <= 600; layoutKey = vKey = ""; dirty = true; });
  window.SkyUsten = { set: set, dim: dim, err: "", freeze: function (t) { still = true; if (t) at = t; dirty = true; }, state: function () { return { show: show, on: on, frames: D && D.f.length, ready: Object.keys(IM).filter(function (k) { return IM[k].ok; }).length, cities: Object.keys(FC).filter(fcOf).length, bad: Object.keys(FC).filter(function (i) { return !fcOf(i); }).length, al: D && D.al && D.al.length, wait: D && D.wait, w: D && D.w, days: days, marks: marks.map(function (m) { return m.wait ? "…" : (m.nm || m.al) + ":" + m.k; }), cost: +cost.toFixed(1), err: window.SkyUsten.err }; } };
  hookDim(); setTimeout(function () { hookDim(); addUi(); }, 0); setInterval(function () { hookDim(); addUi(); }, 1500);
  setInterval(function () { if (!document.hidden && show && on) load(); }, 120000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && show && on && Date.now() - lastLoad > 120000) load(); });
  requestAnimationFrame(tick);
})();
