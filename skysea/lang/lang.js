// 言葉の切り替え：しくみ（文の表とボタンは別のファイル）  SKYSEA-EN-20261226
// ・日本語のときは、ページに一切手を加えない（前と同じ表示のまま）。
// ・英語のときだけ、画面に出る文（文字・説明・地図に描く字）を表で置きかえる。もとの部品のプログラムは変えない。
// ・表：lang/skysea.en.js（画面の文）・lang/names.en.js（地名・駅名など元データにある英語名）
// ・言葉は住所（/skysea/ と /en/skysea/）で決まり、えらんだ言葉は localStorage「hd_lang」（"ja" / "en"）に覚える。
// ・ボタンの形は lang/button.js だけを差し替えれば変わる。使う口：HD_LANG.lang ／ HD_LANG.set("en") ／ HD_LANG.t("日本語")
(function () {
  "use strict";
  if (window.HD_LANG) return;
  // 言葉は住所で決まる：/skysea/ は日本語、/en/skysea/ は英語（hirodesk.jp のほかのページと同じ）。えらんだ言葉は「hd_lang」に覚える（サイトの入口が使う）
  var KEY = "hd_lang", lang = window.HD_LANG_PAGE === "en" ? "en" : "ja", URLS = window.HD_LANG_URL || {};
  var api = window.HD_LANG = {
    lang: lang, en: lang === "en",
    save: function (l) { try { localStorage.setItem(KEY, l); } catch (e) { } },
    url: function (l) { return new URL(URLS[l] || "./", document.baseURI).href + location.search + location.hash; },
    set: function (l) { if (l !== "ja" && l !== "en" || l === lang) return; api.save(l); location.href = api.url(l); },
    t: function (s) { return s; }, miss: {}
  };
  document.documentElement.lang = lang;
  if (lang !== "en") return;

  var JA = /[\u3040-\u30ff\u3400-\u9fff\uff66-\uff9f々〆]/, FW = /[（）：・、。　～〜％＋－―「」『』／]/;
  var X = {}, B = {}, PT = [], H = {}, cache = new Map(), miss = api.miss;
  api.add = function (T) {   // T = { x: {文: 訳}, p: [[ひな形, 訳]], b: {段落の文: 訳のHTML} }
    var k; for (k in T.x || {}) X[k] = T.x[k];
    for (k in T.b || {}) B[k.replace(/\s+/g, "")] = T.b[k];
    (T.p || []).forEach(function (r) {
      var n = [], src = r[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\{(\d)(n?)\\\}/g, function (_, i, f) { n.push(+i); return f ? "([\\d,.:/\\-+]+)" : "([\\s\\S]+?)"; });
      PT.push([new RegExp("^" + src + "$"), r[1], n, r[0].replace(/\{\d n?\}|\{\dn?\}/g, " ").split(/\s+/).sort(function (a, b) { return b.length - a.length; })[0]]);
    });
    cache.clear();
  };
  function punct(s) {
    return s.replace(/（/g, " (").replace(/）/g, ") ").replace(/：/g, ": ").replace(/　/g, "  ").replace(/、/g, ", ").replace(/。/g, ". ").replace(/／/g, " / ").replace(/・/g, " · ")
      .replace(/[～〜]/g, "–").replace(/％/g, "%").replace(/＋/g, "+").replace(/－/g, "−").replace(/[「『]/g, "“").replace(/[」』]/g, "”").replace(/ +([),.:])/g, "$1").replace(/\( +/g, "(").replace(/  +/g, " ").replace(/ +$/, "");
  }
  function one(s, d) {   // 前後の空きを除いた1つの文
    if (Object.prototype.hasOwnProperty.call(X, s)) return X[s];
    if (!JA.test(s)) return FW.test(s) ? punct(s) : s;
    for (var i = 0; i < PT.length; i++) {
      var r = PT[i]; if (r[3] && s.indexOf(r[3]) < 0) continue;
      var m = r[0].exec(s); if (!m) continue;
      var a = {}; r[2].forEach(function (k, j) { a[k] = tr(m[j + 1], d + 1); });
      if (typeof r[1] === "function") return r[1](a, m);
      return r[1].replace(/\{(\d)\}/g, function (_, k) { return a[k] == null ? "" : a[k]; });
    }
    var nm = /^([^\d]+?)([\s:：]*)(\d[\d,.:]*)$/.exec(s); if (nm && Object.prototype.hasOwnProperty.call(X, nm[1])) return X[nm[1]] + (nm[2] ? punct(nm[2]) : " ") + nm[3];   // 「熊本117」のような、名前と数
    if (d > 9) return null;
    // 区切りで分けて、部分ごとに訳す（強い区切りから順に。かっこの中は、かっこの外と混ぜない）
    for (var v = 0; v < SEP.length; v++) { var ps = cut(s, SEP[v]); if (ps.length > 1) return join(s, ps, d); }
    var bm = brk(s); if (bm) return join(s, bm, d);
    if (/ /.test(s)) { var w = s.split(" ").map(function (x) { return x ? one(x, d + 1) : x; }); if (w.every(function (x) { return x != null && !JA.test(x); })) return w.join(" "); }   // 空きで区切った語が全部訳せるとき
    return null;
  }
  var SEP = [/[\n　]/, /。/, /：/, /、/, /[／]/, /・/], MARK = /^([\n　。：、／・（「『“()）」』”]|\s\/\s)$/;
  function brk(s) {   // 最初のかっこと、それに対応する閉じかっこで分ける
    var O = "（「『", E = "）」』", i = 0, j, n = 0; while (i < s.length && O.indexOf(s[i]) < 0) i++; if (i >= s.length) return null;
    for (j = i; j < s.length; j++) { if (O.indexOf(s[j]) >= 0) n++; else if (E.indexOf(s[j]) >= 0 && --n === 0) return [s.slice(0, i), s[i], s.slice(i + 1, j), s[j], s.slice(j + 1)]; }
    return null;
  }
  function cut(s, re) {   // かっこの外の区切りだけで分ける
    var o = [], b = "", n = 0;
    for (var i = 0; i < s.length; i++) { var c = s[i]; if ("（「『".indexOf(c) >= 0) n++; else if ("）」』".indexOf(c) >= 0) n = Math.max(0, n - 1); if (!n && re.test(c)) { o.push(b, c); b = ""; } else b += c; }
    if (!o.length) return [s]; o.push(b); return o;
  }
  function join(s, ps, d) {
    var out = "", all = true;
    ps.forEach(function (p) { if (!p) return; if (MARK.test(p)) { out += p; return; } if (!JA.test(p)) { out += p; return; } var v = tr0(p, d + 1); if (v == null) { all = false; out += p; } else out += v; });
    if (!all) miss[s] = (miss[s] || 0) + 1;
    return punct(out);
  }
  function tr0(s, d) { var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); if (!m[2]) return s; var v = one(m[2], d); return v == null ? null : m[1].replace(/　/g, " ") + v + m[3].replace(/　/g, " "); }
  function tr(s, d) { var v = tr0(s, d || 0); if (v == null) { miss[s.trim()] = (miss[s.trim()] || 0) + 1; return s; } return v; }
  function t(s) {
    if (s == null || s === "") return s; s = String(s);
    if (!JA.test(s) && !FW.test(s)) return s;
    var c = cache.get(s); if (c !== undefined) return c;
    c = tr(s, 0); if (cache.size > 6000) cache.clear(); cache.set(s, c); if (JA.test(c) && !miss[s.trim()]) miss[s.trim()] = 1; return c;
  }
  api.t = t;

  // ---- 地図に描く字（キャンバス） ----
  ["fillText", "strokeText", "measureText"].forEach(function (n) {
    var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype, f = P && P[n]; if (!f) return;
    P[n] = function () { var a = [].slice.call(arguments); if (typeof a[0] === "string") a[0] = t(a[0]); return f.apply(this, a); };
  });
  var al = window.alert; window.alert = function (s) { return al.call(window, t(s)); };

  // ---- ページの文字 ----
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1 }, INL = /^(B|I|EM|STRONG|SMALL|SPAN|A|BR|U)$/, ATT = ["title", "aria-label", "placeholder", "alt"];
  function skip(e) { for (; e && e.nodeType === 1; e = e.parentNode) if (SKIP[e.nodeName] || (e.hasAttribute && e.hasAttribute("data-nolang"))) return true; return false; }
  function block(e) {   // 太字やリンクが混ざった段落は、まるごと1つの文として訳す
    if (!e || e.nodeType !== 1 || !e.children.length || e.children.length > 24) return false;
    var tx = e.textContent; if (tx.length > 1500 || !JA.test(tx)) return false;
    var v = B[tx.replace(/\s+/g, "")]; if (v == null) return false;
    for (var i = 0, k = []; i < e.children.length; i++) { if (!INL.test(e.children[i].nodeName)) return false; if (e.children[i].nodeName !== "BR") k.push(e.children[i]); }
    e.innerHTML = v.replace(/<(\/?)(\d)>/g, function (_, c, j) { var n = k[+j]; if (!n) return ""; if (c) return "</" + n.nodeName.toLowerCase() + ">"; var o = n.cloneNode(false).outerHTML; return o.slice(0, o.lastIndexOf("</")); });
    return true;
  }
  function text(n) {
    var s = n.nodeValue; if (!s || (!JA.test(s) && !FW.test(s))) return;
    var p = n.parentNode; if (!p || skip(p)) return;
    for (var e = p, i = 0; e && i < 3 && e !== document.body; e = e.parentNode, i++) if (block(e)) return;
    var v = t(s); if (v !== s) n.nodeValue = v;
  }
  function attrs(e) { for (var i = 0; i < ATT.length; i++) { var v = e.getAttribute && e.getAttribute(ATT[i]); if (v && (JA.test(v) || FW.test(v))) { var w = t(v); if (w !== v) e.setAttribute(ATT[i], w); } } }
  function walk(n) {
    if (n.nodeType === 3) { text(n); return; }
    if (n.nodeType !== 1 || SKIP[n.nodeName] || n.hasAttribute("data-nolang")) return;
    attrs(n); if (block(n)) { [].forEach.call(n.querySelectorAll("*"), attrs); return; }
    for (var c = n.firstChild; c;) { var x = c.nextSibling; walk(c); c = x; }
  }
  new MutationObserver(function (L) {
    L.forEach(function (m) {
      if (m.type === "characterData") text(m.target);
      else if (m.type === "attributes") { if (!skip(m.target)) attrs(m.target); }
      else [].forEach.call(m.addedNodes, function (n) { if (n.isConnected && !skip(n.parentNode)) walk(n); });
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATT });
  api.refresh = function () { cache.clear(); walk(document.documentElement); if (document.title) document.title = t(document.title); try { if (window.SkyCore) SkyCore.redraw(); } catch (e) { } };
  document.addEventListener("DOMContentLoaded", function () { var ti = document.title, w = t(ti); if (w !== ti) document.title = w; });

  var base = (document.currentScript && document.currentScript.src || "lang/").replace(/[^\/]*$/, ""), ver = (/\?v=\w+/.exec(document.currentScript ? document.currentScript.src : "") || [""])[0];
  // 英語の名前・説明を持っているデータは、読むときに英語の列へ入れかえる
  var of = window.fetch, SWAP = [
    [/(^|\/)med\/c_[-\d]+_[-\d]+\.json/, function (j, e) { j.forEach(function (x, i) { if (e[i]) { x[0] = e[i][0]; x[4] = e[i][1]; } }); }, function (u) { return u.replace(/^.*?med\//, base + "med/"); }],      // 病院・診療所：厚労省の公開データの英語表記。無いものは公式のよみから (r)
    [/(^|\/)jp_bus\/latest\.json/, function (j, e) {          // バスの系統・愛称・会社：各社の公開データの英語。無いものは番号だけ
      var D = { "平日": "Weekday", "毎日": "Daily", "土日祝": "Weekend and holiday", "土曜": "Saturday", "日祝": "Sunday and holiday", "土": "Sat", "日": "Sun" };
      function f(v, k) { if (!v || !JA.test(v)) return v; var t = e[v] || api.t(v); if (!JA.test(t)) return t; if (k === "trip") { for (var d in D) t = t.split(d).join(D[d]); } var m = /\(([\w-]+)\)\s*$/.exec(t); if (k === "route") return m ? "Route " + m[1] : ""; if (k === "label") return m ? m[1] : t.replace(/[^\x20-\x7e]+/g, "").trim(); return t.replace(/[^\x20-\x7e]+/g, "").trim(); }
      (j.buses || []).forEach(function (b) { b.route = f(b.route, "route"); b.label = f(b.label, "label"); b.trip = f(b.trip, "trip"); }); for (var k in j.feeds || {}) ["org", "name"].forEach(function (c) { var v = j.feeds[k][c]; if (v && JA.test(v) && JA.test(api.t(v)) && e[v]) j.feeds[k][c] = e[v]; });
    }, function () { return base + "bus.en.json"; }],
    [/(^|\/)inat\.json/, function (j, e) { (j.pts || []).forEach(function (x) { if (x[4]) x[3] = e[x[4]] || x[4]; }); }, function () { return base + "inat.en.json"; }]          // 生き物：iNaturalist の英語名。無いものは学名
  ];
  window.fetch = function (u, o) {
    if (typeof u !== "string") return of.call(window, u, o);
    if (/(^|\/)daichi\/geo_legend\.json/.test(u)) u = u.replace("geo_legend.json", "geo_legend.en.json");
    for (var i = 0; i < SWAP.length; i++) if (SWAP[i][0].test(u)) return (function (f, g) {
      return Promise.all([of.call(window, u, o), of.call(window, g(u)).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })]).then(function (q) { var r = q[0]; if (!r.ok) return r; return r.json().then(function (j) { f(j, q[1]); return new Response(JSON.stringify(j), { status: 200, headers: { "Content-Type": "application/json" } }); }); });
    })(SWAP[i][1], SWAP[i][2]);
    return of.call(window, u, o);
  };

  document.write('<script src="' + base + 'skysea.en.js' + ver + '"><\/script><script src="' + base + 'names.en.js' + ver + '"><\/script><script src="' + base + 'enmap.js' + ver + '"><\/script><link rel="stylesheet" href="' + base + 'en.css' + ver + '">');
})();
