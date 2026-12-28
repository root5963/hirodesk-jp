// 英語のときの下地の地図：OpenStreetMap のデータ（OpenFreeMap／OpenMapTiles の形のタイル）を、この画面の中で描く。日本語の字が焼き込まれた絵を使わない  SKYSEA-EN2-20261226
// ・字は「name:en」、無いときは公式のよみ（よみがな・住所データ）からのローマ字。よみが分からない名前は出さない（まちがった名前を出さないため）。
// ・使う口：ENMAP.od(z,x,y,cb)＝下地の色（256×256）／ENMAP.canvas(z,x,y,cb)＝くっきり地図の絵／ENMAP.labels(g,箱)＝字
(function () {
  "use strict";
  if (window.ENMAP || !(window.HD_LANG && HD_LANG.en)) return;
  var TJ = "https://tiles.openfreemap.org/planet", tpl = null, tplP = null, MAXZ = 14;
  function getTpl() {
    return tpl ? Promise.resolve(tpl) : tplP || (tplP = fetch(TJ).then(function (r) { return r.json(); }).then(function (j) { tpl = j.tiles[0]; return tpl; }).catch(function (e) { tplP = null; throw e; }));
  }
  // ---------- タイルを読む（MVT） ----------
  var td = new TextDecoder("utf-8");
  function rd(b, o) { var r = 0, s = 1, x; do { x = b[o.i++]; r += (x & 127) * s; s *= 128; } while (x >= 128); return r; }
  function each(b, from, to, fn) {
    var o = { i: from };
    while (o.i < to) {
      var k = rd(b, o), f = k >> 3, t = k & 7, v = 0, s = 0, e = 0;
      if (t === 0) v = rd(b, o); else if (t === 2) { var n = rd(b, o); s = o.i; e = o.i = s + n; } else if (t === 5) { s = o.i; o.i += 4; } else if (t === 1) { s = o.i; o.i += 8; } else return;
      fn(f, t, v, s, e);
    }
  }
  function val(b, s, e) {
    var out = null, dv = new DataView(b.buffer, b.byteOffset);
    each(b, s, e, function (f, t, v, s2, e2) { out = f === 1 ? td.decode(b.subarray(s2, e2)) : f === 2 ? dv.getFloat32(s2, true) : f === 3 ? dv.getFloat64(s2, true) : f === 6 ? (v % 2 ? -(v + 1) / 2 : v / 2) : v; });
    return out;
  }
  function pk(b, s, e) { var o = { i: s }, a = []; while (o.i < e) a.push(rd(b, o)); return a; }
  var WANT = { water: 1, waterway: 1, landcover: 1, landuse: 1, park: 1, boundary: 1, transportation: 1, building: 1, aeroway: 1, place: 2, water_name: 2, mountain_peak: 2, transportation_name: 2, poi: 2, aerodrome_label: 2 };
  function decode(buf) {
    var b = new Uint8Array(buf), L = {};
    each(b, 0, b.length, function (f, t, v, s, e) {
      if (f !== 3) return;
      var name = "", keys = [], vals = [], fs = [], ext = 4096;
      each(b, s, e, function (f2, t2, v2, s2, e2) { if (f2 === 1) name = td.decode(b.subarray(s2, e2)); else if (f2 === 2) fs.push([s2, e2]); else if (f2 === 3) keys.push(td.decode(b.subarray(s2, e2))); else if (f2 === 4) vals.push([s2, e2]); else if (f2 === 5) ext = v2; });
      if (!WANT[name]) return;
      vals = vals.map(function (q) { return val(b, q[0], q[1]); });
      L[name] = fs.map(function (q) {
        var ft = { t: 0, p: {}, g: [] };
        each(b, q[0], q[1], function (f3, t3, v3, s3, e3) {
          if (f3 === 3) ft.t = v3;
          else if (f3 === 2) { var tg = pk(b, s3, e3); for (var i = 0; i + 1 < tg.length; i += 2) ft.p[keys[tg[i]]] = vals[tg[i + 1]]; }
          else if (f3 === 4) {
            var o = { i: s3 }, x = 0, y = 0, cur = null;
            while (o.i < e3) {
              var c = rd(b, o), id = c & 7, n = c >> 3;
              if (id === 7) { if (cur) cur.push(cur[0], cur[1]); continue; }
              while (n--) { var dx = rd(b, o), dy = rd(b, o); x += dx & 1 ? -((dx + 1) / 2) : dx / 2; y += dy & 1 ? -((dy + 1) / 2) : dy / 2; if (id === 1) ft.g.push(cur = []); cur.push(x / ext, y / ext); }
            }
          }
        });
        return ft;
      });
    });
    return L;
  }
  // ---------- 元のタイル（14まで） ----------
  var SRC = new Map(), run = 0, wait = [];
  function pump() { while (run < 8 && wait.length) { run++; wait.pop()(); } }
  function src(z, x, y) {
    var k = z + "/" + x + "/" + y, s = SRC.get(k); if (s) { SRC.delete(k); SRC.set(k, s); return s.p; }
    s = { L: null, lab: null, z: z, x: x, y: y };
    s.p = new Promise(function (ok, ng) {
      wait.push(function () {
        getTpl().then(function (u) { return fetch(u.replace("{z}", z).replace("{x}", x).replace("{y}", y)); }).then(function (r) { if (r.status === 404 || r.status === 204) return new ArrayBuffer(0); if (!r.ok) throw r.status; return r.arrayBuffer(); })
          .then(function (b) { s.L = decode(b); s.lab = names(s); ok(s); lay = null; if (window.SkyCore) SkyCore.redraw(); }).catch(function (e) { SRC.delete(k); ng(e); }).then(function () { run--; pump(); });
      });
      pump();
    });
    s.p.catch(function () { });
    SRC.set(k, s); if (SRC.size > 160) SRC.delete(SRC.keys().next().value);
    return s.p;
  }
  // ---------- 描く ----------
  var LAND = "#f2efe9", WATER = "rgb(170,211,223)";
  var COVER = { wood: "#bcd9ab", grass: "#d3e8b8", farmland: "#eef0d5", ice: "#eef6f8", sand: "#f3e6c0", wetland: "#cfe3d2", rock: "#e4ded6" };
  var USE = { residential: "#e4e0dc", suburb: "#e4e0dc", neighbourhood: "#e4e0dc", commercial: "#f0dcd8", retail: "#f3d6d0", industrial: "#e8dcea", railway: "#e6dfe6", school: "#f3f0d3", university: "#f3f0d3", college: "#f3f0d3", kindergarten: "#f3f0d3", hospital: "#f8e2e0", cemetery: "#c5d6bd", stadium: "#cde8cf", pitch: "#b9dfc3", military: "#ecd9d3" };
  // 道：[ふちの色, 中の色, 太さ（14のときの px）, 出し始める縮尺]
  var ROAD = { motorway: ["#c2437a", "#ec8fa8", 5, 6], trunk: ["#c5563b", "#f8ae95", 4.4, 7], primary: ["#b37d1c", "#fbd49a", 4, 8], secondary: ["#8a8f1a", "#f5f7ae", 3.4, 9], tertiary: ["#a9a9a9", "#ffffff", 2.8, 11], minor: ["#bdbdbd", "#ffffff", 2, 12], service: ["#cccccc", "#ffffff", 1.1, 14], busway: ["#bdbdbd", "#ffffff", 2, 13], raceway: ["#bdbdbd", "#ffd6dd", 2, 13] };
  var RO = ["service", "raceway", "busway", "minor", "tertiary", "secondary", "primary", "trunk", "motorway"];
  function path(g, ft, T) { for (var i = 0; i < ft.g.length; i++) { var a = ft.g[i]; g.moveTo(a[0] * T.s + T.x, a[1] * T.s + T.y); for (var j = 2; j < a.length; j += 2) g.lineTo(a[j] * T.s + T.x, a[j + 1] * T.s + T.y); } }
  function fill(g, list, T, col, stroke) { if (!list.length) return; g.beginPath(); list.forEach(function (f) { path(g, f, T); }); g.fillStyle = col; g.fill("evenodd"); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 0.7; g.stroke(); } }
  function line(g, list, T, col, w, dash) { if (!list.length) return; g.beginPath(); list.forEach(function (f) { path(g, f, T); }); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); }
  function by(L, key, fn) { var o = {}; (L || []).forEach(function (f) { var k = fn ? fn(f) : f.p[key]; if (k != null) (o[k] = o[k] || []).push(f); }); return o; }
  function paint(g, s, z, x, y, N) {
    var d = z - s.z, m = 1 << d, T = { s: N * m, x: -(x - s.x * m) * N, y: -(y - s.y * m) * N }, L = s.L, q = N / 256, i, o;
    g.fillStyle = LAND; g.fillRect(0, 0, N, N); g.lineJoin = g.lineCap = "round";
    o = by(L.landcover, "class"); for (i in o) if (COVER[i]) fill(g, o[i], T, COVER[i]);
    o = by(L.landuse, "class"); for (i in o) if (USE[i]) fill(g, o[i], T, USE[i]);
    if (z >= 9) fill(g, (L.park || []).filter(function (f) { return f.t === 3 && /garden|park|protected|national/.test(f.p.class || "") && z >= 13; }), T, "rgba(190,226,180,.55)");
    fill(g, (L.water || []).filter(function (f) { return f.p.brunnel !== "tunnel"; }), T, WATER);
    o = by((L.waterway || []).filter(function (f) { return f.p.brunnel !== "tunnel"; }), "class"); for (i in o) line(g, o[i], T, WATER, (i === "river" ? (z < 11 ? 1.4 : 2.6) : z < 13 ? 0.8 : 1.4) * q);
    fill(g, (L.aeroway || []).filter(function (f) { return f.t === 3; }), T, "#dcd8e4"); line(g, (L.aeroway || []).filter(function (f) { return f.t === 2; }), T, "#bdb7cc", (z >= 13 ? 5 : 2) * q);
    if (z >= 14) fill(g, L.building || [], T, "#d8cdc2", "#bcae9f");
    line(g, (L.boundary || []).filter(function (f) { return f.p.maritime !== 1 && f.p.admin_level <= 4; }), T, "rgba(150,90,160,.55)", 1.1 * q, [5 * q, 3 * q]);
    var R = by(L.transportation, null, function (f) { return f.t === 2 && f.p.brunnel !== "tunnel" ? f.p.class : null; }), k = Math.pow(1.45, z - 14);
    line(g, R.path || [], T, z >= 14 ? "#c59b83" : "rgba(0,0,0,0)", 0.9 * q, [2.5 * q, 2.5 * q]); line(g, R.track || [], T, z >= 14 ? "#b59a62" : "rgba(0,0,0,0)", 0.9 * q, [4 * q, 2 * q]);
    line(g, R.ferry || [], T, "#7fa9c9", 0.9 * q, [4 * q, 4 * q]);
    RO.forEach(function (c) { var l = R[c]; if (l && z >= ROAD[c][3] && z >= 11) line(g, l, T, ROAD[c][0], (Math.max(0.9, ROAD[c][2] * k) + 1.3) * q); });
    RO.forEach(function (c) { var l = R[c]; if (l && z >= ROAD[c][3]) line(g, l, T, z >= 11 ? ROAD[c][1] : ROAD[c][0], Math.max(z >= 11 ? 0.9 : 0.8, ROAD[c][2] * k) * q); });
    var rl = (R.rail || []).concat(R.transit || []);
    if (z >= 11) { line(g, rl, T, "#6f6f76", (z >= 14 ? 2.6 : 1.7) * q); line(g, rl, T, "#f4f4f4", (z >= 14 ? 1.3 : 0.7) * q, [6 * q, 6 * q]); } else line(g, rl, T, "#7a7a86", 0.8 * q);
  }
  function make(z, x, y, N, cb) {
    var sz = Math.min(z, MAXZ), d = z - sz;
    src(sz, x >> d, y >> d).then(function (s) { var c = document.createElement("canvas"); c.width = c.height = N; paint(c.getContext("2d", { willReadFrequently: true }), s, z, x, y, N); cb(c); }).catch(function () { cb(null); });
  }
  // ---------- 名前 ----------
  var JA = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/, KANA = /^[\u3041-\u30ff\s・]+$/, LAT = /^[\x20-\x7e\u00a0-\u024f\u1e00-\u1eff\u2010-\u2026]+$/;
  var K2 = {}; ("ア a イ i ウ u エ e オ o カ ka キ ki ク ku ケ ke コ ko サ sa シ shi ス su セ se ソ so タ ta チ chi ツ tsu テ te ト to ナ na ニ ni ヌ nu ネ ne ノ no ハ ha ヒ hi フ fu ヘ he ホ ho マ ma ミ mi ム mu メ me モ mo ヤ ya ユ yu ヨ yo ラ ra リ ri ル ru レ re ロ ro ワ wa ヲ o ン n ガ ga ギ gi グ gu ゲ ge ゴ go ザ za ジ ji ズ zu ゼ ze ゾ zo ダ da ヂ ji ヅ zu デ de ド do バ ba ビ bi ブ bu ベ be ボ bo パ pa ピ pi プ pu ペ pe ポ po ヴ vu " +
    "キャ kya キュ kyu キョ kyo シャ sha シュ shu ショ sho チャ cha チュ chu チョ cho ニャ nya ニュ nyu ニョ nyo ヒャ hya ヒュ hyu ヒョ hyo ミャ mya ミュ myu ミョ myo リャ rya リュ ryu リョ ryo ギャ gya ギュ gyu ギョ gyo ジャ ja ジュ ju ジョ jo ビャ bya ビュ byu ビョ byo ピャ pya ピュ pyu ピョ pyo ファ fa フィ fi フェ fe フォ fo ティ ti ディ di トゥ tu ドゥ du シェ she ジェ je チェ che ウィ wi ウェ we ウォ wo ヴァ va ヴィ vi ヴェ ve ヴォ vo ァ a ィ i ゥ u ェ e ォ o ヵ ka ヶ ke").split(" ").forEach(function (v, i, a) { if (i % 2) K2[a[i - 1]] = v; });
  // 語の境目の「う」「お」は、のばす音ではないので縮めない（丸の内 マルノ|ウチ → Marunouchi）
  var BD = { "内": "ウチ", "上": "ウエ", "植": "ウエ", "浦": "ウラ", "裏": "ウラ", "丘": "オカ", "岡": "オカ", "海": "ウミ", "梅": "ウメ", "馬": "ウマ", "牛": "ウシ", "歌": "ウタ", "沖": "オキ", "奥": "オク", "瓜": "ウリ", "魚": "ウオ", "鬼": "オニ", "帯": "オビ", "尾": "オ(?![オウ])", "雄": "オ(?![オウ])" };
  function roma(s, kj) {
    s = s.replace(/[\u3041-\u3096]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }); var o = "", dbl = false;
    kj = kj && !/青梅|青海|近江/.test(kj) ? kj : "";
    for (var q in BD) if (kj.indexOf(q) >= 0) s = s.replace(new RegExp("([オコソトノホモヨロゴゾドボポョクスツヌフムユルグズブプュウ])(" + BD[q] + ")", "g"), "$1\u0001$2");
    if (!/[\u4e00-\u9fff]/.test(kj)) s = s.replace(/ノ(?=ウエ(?!イ)|ウチ|ウラ|オカ)/g, "ノ\u0001").replace(/ツ(?=ウラ)/g, "ツ\u0001");
    for (var i = 0; i < s.length;) { var c = s[i], k = K2[s.substr(i, 2)] ? s.substr(i, 2) : c; if (c === "ッ") { dbl = true; i++; continue; } if (c === "ー") { i++; continue; } var r = K2[k]; if (r === undefined) { o += c === "\u0001" ? c : /[\s・]/.test(c) ? " " : ""; i += 1; continue; } if (dbl) { r = (/^ch/.test(r) ? "t" : r[0]) + r; dbl = false; } o += r; i += k.length; }
    o = o.replace(/ou|oo/g, "o").replace(/uu/g, "u").replace(/\u0001/g, "").replace(/n(?=[bmp])/g, "m"); return o.replace(/(^|\s)[a-z]/g, function (m) { return m.toUpperCase(); }).trim();
  }
  var HAS = " 24_124 24_125 26_127 26_142 27_128 27_129 27_142 28_129 30_130 30_131 31_129 31_130 31_131 32_128 32_129 32_130 32_131 32_132 32_133 33_129 33_130 33_131 33_132 33_133 33_134 33_135 33_136 33_139 34_129 34_130 34_131 34_132 34_133 34_134 34_135 34_136 34_137 34_138 34_139 35_132 35_133 35_134 35_135 35_136 35_137 35_138 35_139 35_140 36_133 36_135 36_136 36_137 36_138 36_139 36_140 37_136 37_137 37_138 37_139 37_140 37_141 38_138 38_139 38_140 38_141 39_139 39_140 39_141 39_142 40_139 40_140 40_141 41_140 41_141 42_139 42_140 42_141 42_142 42_143 42_144 43_140 43_141 43_142 43_143 43_144 43_145 44_141 44_142 44_143 44_144 44_145 45_141 45_142 ", TOWN = {}, base = (document.currentScript && document.currentScript.src || "lang/").replace(/[^\/]*(\?.*)?$/, "");
  function town(la, lo) { var k = Math.floor(la) + "_" + Math.floor(lo); if (!(k in TOWN)) { TOWN[k] = null; if (HAS.indexOf(" " + k + " ") >= 0) fetch(base + "town/t_" + k + ".json").then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { TOWN[k] = j; SRC.forEach(function (s) { if (s.L) s.lab = names(s); }); lay = null; if (window.SkyCore) SkyCore.redraw(); }).catch(function () { TOWN[k] = {}; }); } return TOWN[k]; }
  function nz(s) { return s.normalize("NFKC").replace(/[ヶがガ]/g, "ケ").replace(/[ノ之]/g, "の").replace(/^(大字|字)/, "").replace(/[〇一二三四五六七八九十\d]+丁目$/, ""); }
  function nm(p, la, lo, tw) {          // → [名前, よみからのローマ字か]
    var n = p.name || "", e = p["name:en"]; if (e && LAT.test(e)) return [e, 0];
    if (n && LAT.test(n)) return [n, 0];
    e = p["name:ja-Latn"]; if (e && LAT.test(e)) return [e, 1];
    e = p["name:ja-Hira"]; if (e && KANA.test(e)) return [roma(e, n), 1];
    if (tw) { var t = town(la, lo), v = t && t[nz(n)]; if (v) { if (typeof v === "string") return [v, 1]; var b = null, bd = 1e9; v.forEach(function (q) { var d = Math.abs(q[1] - la) + Math.abs(q[2] - lo); if (d < bd) { bd = d; b = q[0]; } }); if (bd < 0.06) return [b, 1]; } }
    if (n && KANA.test(n)) return [roma(n), 1];
    e = p["name:latin"]; if (e && n && !JA.test(n) && LAT.test(e)) return [e, 0];
    return null;
  }
  // 種類：[字の大きさ, 太さ, 色, ふち, 先に置く順]
  var ST = { city: [15, 700, "#fff3cf"], town: [13.5, 700, "#fff3cf"], village: [12.5, 600, "#fdf1da"], suburb: [12.5, 600, "#f3ecdf"], quarter: [12, 600, "#eee9df"], neighbourhood: [11.5, 500, "#e8e4dc"], hamlet: [11.5, 500, "#e8e4dc"], island: [12.5, 600, "#e6f3dc"], water: [12, 600, "#cfeaff", 1], peak: [11.5, 600, "#e9d9bd"], air: [12, 600, "#dcd6ff"], rail: [12, 700, "#bfe0ff"], poi: [11.5, 500, "#f6dccb"], road: [10.5, 700, "#fff"] };
  var RK = { city: 0, town: 1, air: 2, rail: 3, water: 4, island: 4, village: 4, peak: 6, suburb: 5, quarter: 6, road: 6.5, neighbourhood: 7, hamlet: 7, poi: 8 };
  function names(s) {
    var L = s.L, out = [], n = Math.pow(2, s.z);
    function add(kind, f, minz, r, tw, txt, sub) {
      var a = f.g[0]; if (!a) return; var i = f.t === 1 ? 0 : (a.length >> 2) * 2, gx = a[i], gy = a[i + 1]; if (gx < 0 || gx >= 1 || gy < 0 || gy >= 1) return;
      var wx = (s.x + gx) / n, wy = (s.y + gy) / n, la = Math.atan(Math.sinh(Math.PI * (1 - 2 * wy))) * 180 / Math.PI, lo = wx * 360 - 180, v = txt ? [txt, 0] : nm(f.p, la, lo, tw); if (!v || !v[0]) return;
      if (tw && s.z >= 11) town(la, lo);
      out.push({ k: kind, t: v[0] + (sub || ""), r: RK[kind] * 1000 + (r || 0), wx: wx, wy: wy, la: la, lo: lo, mz: minz || 0, i: v[1], ja: kind === "rail" ? f.p.name || "" : "" });
    }
    (L.place || []).forEach(function (f) { var c = f.p.class; if (c === "isolated_dwelling" || c === "farm") c = "hamlet"; if (c === "borough") c = "suburb"; if (c === "island" || c === "islet") add("island", f, 0, 0, 1); else if (ST[c]) add(c, f, c === "neighbourhood" || c === "quarter" || c === "hamlet" ? 12.6 : c === "suburb" ? 11 : 0, f.p.rank || 0, 1); });
    (L.water_name || []).forEach(function (f) { add("water", f, 0, 0, 1); });
    (L.mountain_peak || []).forEach(function (f) { add("peak", f, 10, f.p.rank || 0, 0, null, f.p.ele ? " " + Math.round(f.p.ele).toLocaleString("en-US") + " m" : ""); });
    (L.aerodrome_label || []).forEach(function (f) { add("air", f, 9.5, 0); });
    (L.poi || []).forEach(function (f) { var c = f.p.class; if (c === "railway") add("rail", f, 12.5, f.p.rank || 0, 0); else if (/^(castle|hospital|museum|stadium|college|park|attraction|zoo|aquarium|theme_park|harbor|town_hall|library|place_of_worship|school|cemetery|golf)$/.test(c)) add("poi", f, /castle|museum|stadium|zoo|aquarium|theme|attraction/.test(c) ? 14 : 15, f.p.rank || 0); else add("poi", f, 16.5, f.p.rank || 0); });
    var seen = {}; (L.transportation_name || []).forEach(function (f) { var r = f.p.ref && String(f.p.ref).split(/[;,]/)[0].trim(); if (r && LAT.test(r) && String(r).length <= 6 && /motorway|trunk|primary/.test(f.p.class) && !seen[r]) { seen[r] = 1; add("road", f, 9.5, 0, 0, String(r)); } else if (!r && s.z === 14 && /primary|secondary|tertiary|trunk/.test(f.p.class)) { var e = f.p["name:en"]; if (e && LAT.test(e) && !seen[e]) { seen[e] = 1; add("poi", f, 15.5, 5, 0, e); } } });
    return out;
  }
  // ---------- 字を置く ----------
  var lay = null;
  function labels(g, boxes) {
    var C = window.SkyCore; if (!C) return; var v = C.view, wh = C.dims(), W = wh[0], H = wh[1], z = v.z; if (z < 8) return;
    var sz = Math.min(MAXZ, Math.max(8, Math.round(z))), key = [sz, Math.round(z * 8), Math.round(v.cx * 256 * Math.pow(2, z) / 40), Math.round(v.cy * 256 * Math.pow(2, z) / 40), W, H, boxes.length].join("|");
    var S = 256 * Math.pow(2, z);
    function xy(q) { return [(q.wx - v.cx) * S + W / 2, (q.wy - v.cy) * S + H / 2]; }
    if (!lay || lay.key !== key) {
      var n = Math.pow(2, sz), ts = S / n, x0 = Math.floor(v.cx * n - W / 2 / ts - 0.2), x1 = Math.floor(v.cx * n + W / 2 / ts + 0.2), y0 = Math.max(0, Math.floor(v.cy * n - H / 2 / ts - 0.2)), y1 = Math.min(n - 1, Math.floor(v.cy * n + H / 2 / ts + 0.2)), all = [], miss = false;
      for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) { var s = SRC.get(sz + "/" + ((x % n) + n) % n + "/" + y); if (s && s.lab) all = all.concat(s.lab); else { miss = true; src(sz, ((x % n) + n) % n, y); } }
      if (miss && lay && lay.sz === sz) { all = null; } else if (miss) { for (var d = 1; d <= 3; d++) SRC.forEach(function (s) { if (s.z === sz - d && s.lab) all = all.concat(s.lab); }); }
      if (all) {
        all = all.filter(function (q) { return z >= q.mz && !(q.k === "rail" && window.SkyEki && SkyEki.takes(q)); }).sort(function (a, b) { return a.r - b.r; });
        var bx = boxes.map(function (b) { return b.slice(); }), put = [], txt = {}, lim = Math.min(170, W * H / 5200);
        for (var i = 0; i < all.length && put.length < lim; i++) {
          var q = all[i], p = xy(q); if (p[0] < -40 || p[1] < -20 || p[0] > W + 40 || p[1] > H + 20) continue;
          var f = ST[q.k], fs = f[0], up = q.t.length > 24 ? wrap(q.t) : [q.t]; if (txt[q.t] && Math.abs(txt[q.t][0] - p[0]) + Math.abs(txt[q.t][1] - p[1]) < (q.k === "road" ? 260 : 420)) continue;
          g.font = f[1] + " " + fs + "px system-ui, sans-serif"; var tw = 0; up.forEach(function (u) { tw = Math.max(tw, g.measureText(u).width); }); var th = fs * 1.15 * up.length, oy = q.k === "rail" || q.k === "peak" || q.k === "poi" ? 9 + th / 2 : 0;
          var b = [p[0] - tw / 2 - 4, p[1] + oy - th / 2 - 2, p[0] + tw / 2 + 4, p[1] + oy + th / 2 + 2], hit = false;
          for (var k = 0; k < bx.length; k++) if (b[0] < bx[k][2] && b[2] > bx[k][0] && b[1] < bx[k][3] && b[3] > bx[k][1]) { hit = true; break; }
          if (hit) continue; bx.push(b); txt[q.t] = p; put.push({ q: q, l: up, w: tw, oy: oy });
        }
        lay = { key: miss ? "" : key, sz: sz, put: put };
      }
    }
    g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    lay && lay.put.forEach(function (e) {
      var q = e.q, p = xy(q), f = ST[q.k], fs = f[0];
      if (q.k === "road") { var w = e.w + 9; g.fillStyle = /^E/.test(q.t) ? "#1d7a46" : "#2857a8"; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.2; g.beginPath(); if (g.roundRect) g.roundRect(p[0] - w / 2, p[1] - 8, w, 16, 4); else g.rect(p[0] - w / 2, p[1] - 8, w, 16); g.fill(); g.stroke(); }
      if (q.k === "rail" || q.k === "peak" || q.k === "poi") { g.beginPath(); if (q.k === "peak") { g.moveTo(p[0], p[1] - 5); g.lineTo(p[0] + 5, p[1] + 4); g.lineTo(p[0] - 5, p[1] + 4); g.closePath(); } else g.arc(p[0], p[1], q.k === "rail" ? 4 : 2.6, 0, 6.2832); g.fillStyle = f[2]; g.strokeStyle = "rgba(6,10,18,.9)"; g.lineWidth = 1.6; g.stroke(); g.fill(); }
      g.font = (f[3] ? "italic " : "") + f[1] + " " + fs + "px system-ui, sans-serif"; g.lineWidth = 3.2; g.strokeStyle = "rgba(6,10,18,.86)"; g.fillStyle = f[2];
      e.l.forEach(function (u, i) { var yy = p[1] + e.oy + (i - (e.l.length - 1) / 2) * fs * 1.15; if (q.k !== "road") g.strokeText(u, p[0], yy); g.fillText(u, p[0], yy); });
    });
    g.restore();
  }
  function wrap(t) { var w = t.split(" "), o = [""], i; for (i = 0; i < w.length; i++) { if (o[o.length - 1] && (o[o.length - 1] + " " + w[i]).length > 22) o.push(w[i]); else o[o.length - 1] += (o[o.length - 1] ? " " : "") + w[i]; } return o.slice(0, 3); }
  window.ENMAP = { roma: roma,
    od: function (z, x, y, cb) { make(z, x, y, 256, function (c) { if (!c) return cb(null); var a = c.getContext("2d").getImageData(0, 0, 256, 256).data; a.ink = z <= 9 ? 0.9 : 1; cb(a); }); },
    canvas: function (z, x, y, cb) { make(z, x, y, 512, cb); },
    labels: labels, relay: function () { lay = null; }, rails: function (fn) { SRC.forEach(function (s) { (s.lab || []).forEach(function (q) { if (q.k === "rail") fn(q); }); }); }, roma: roma, stat: function () { var a = 0, b = 0; SRC.forEach(function (s) { a++; if (s.lab) b += s.lab.length; }); return { src: a, names: b, put: lay ? lay.put.length : 0, run: run, wait: wait.length }; },
    dump: function () { var o = {}; SRC.forEach(function (s) { ["place", "poi"].forEach(function (k) { (s.L && s.L[k] || []).forEach(function (f) { var c = f.p.class; o[k + "/" + c] = o[k + "/" + c] || [0, 0]; o[k + "/" + c][0]++; if (nm(f.p, 0, 0)) o[k + "/" + c][1]++; }); }); }); return o; }
  };
})();
