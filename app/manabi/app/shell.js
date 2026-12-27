/* まなびの森アプリの外わく：ホーム・きょうの3問・設定・下のボタン。中の各ページは iframe で開く */
"use strict";
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var APP = window.HDApp || null;   // Android の入れ物があるときだけ使える部品（読み上げ・お知らせ・外のページ）
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  /* 式（$ の間）の中の < を、画面の印とまちがえて消さないように */
  function fx(s) { return String(s == null ? "" : s).replace(/\$\$?[^$]+\$\$?/g, function (m) { return m.replace(/</g, "&lt;"); }); }
  window.hdFx = fx;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var lang = raw("hd_lang"); if (lang !== "ja" && lang !== "en") lang = /^ja/i.test(navigator.language || "ja") ? "ja" : "en";
  try { localStorage.setItem("hd_lang", lang); } catch (e) { }
  var T = window.HD_TEXT[lang], EN = lang === "en", base = EN ? "en/" : "";
  document.documentElement.lang = lang; document.title = T.app;
  var ICON = {
    home: '<path d="M4 11.5 12 4l8 7.5M6.5 10v9.5h11V10"/>',
    manabi: '<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.500 2-1.500 5-1.900 8-1.500V5c-3-.4-6 0-8 1.500zM12 6.500v13"/>',
    stars: '<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10.500" ry="3.400" transform="rotate(-20 12 12)"/>',
    elements: '<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>',
    koyomi: '<path d="M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z"/>'
  };
  var TABS = ["home", "manabi", "stars", "elements", "koyomi"], cur = "", frames = {}, past = {};

  // ---- 下のボタンと、中のページ ----
  $("tabs").innerHTML = TABS.map(function (t) {
    return '<button type="button" data-tab="' + t + '"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">' + ICON[t] + '</g></svg><span>' + esc(T.tab[t]) + '</span></button>';
  }).join("");
  $("tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (!b) return; close(); if (b.dataset.tab === cur && cur === "manabi") go("manabi", "#"); else go(b.dataset.tab); });
  function go(t, hash) {
    if (cur === "stars" && t !== "stars" && frames.stars) { frames.stars.remove(); delete frames.stars; }   // 星の画面は計算が重いので、はなれたら止める
    cur = t;
    Array.prototype.forEach.call($("tabs").children, function (b) { var on = b.dataset.tab === t; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    $("home").hidden = t !== "home";
    if (t === "home") home();
    else if (!frames[t]) {
      var f = document.createElement("iframe"); f.title = T.tab[t]; f.src = base + t + "/index.html" + (hash || ""); past[t] = [];
      frames[t] = f; $("frames").appendChild(f);
    } else if (hash !== undefined) { try { frames[t].contentWindow.location.hash = hash; } catch (e) { } }
    for (var k in frames) frames[k].hidden = k !== t;
  }
  // 中のページから呼ばれる物
  window.hdHash = function (t, h) { var p = past[t] || (past[t] = []); if (p[p.length - 1] !== h) p.push(h); if (p.length > 60) p.shift(); };
  window.hdOpen = function (u) { if (APP) APP.open(u); else window.open(u, "_blank", "noopener"); };
  window.hdDoc = function (u) { fetch(u).then(function (r) { return r.text(); }).then(function (t) { sheet(T.license, '<pre class="doc">' + esc(t) + "</pre>"); }).catch(function () { }); };
  window.hdZoom = function () { return get("hd_big", false) ? 1.15 : 1; };
  // 戻るボタン（Android）。1 を返したら中で戻った、0 ならアプリを閉じる
  window.hdBack = function () {
    if (!$("sheet").hidden) { close(); return 1; }
    if (cur === "manabi") { var p = past.manabi || []; if (p.length > 1) { p.pop(); var h = p[p.length - 1]; try { frames.manabi.contentWindow.location.replace(h || "#"); } catch (e) { } return 1; } }
    if (cur !== "home") { go("home"); return 1; }
    return 0;
  };

  // ---- 地域（こよみ・星・ホームでそろえる） ----
  function pref() { var p = get("hd_place", null), v = p && p.pref; return window.HD_PREFS.some(function (x) { return x[0] === v; }) ? v : "東京都"; }
  function setPref(v) { put("hd_place", { pref: v, fixed: true }); try { localStorage.setItem("hd_pref_page", v); sessionStorage.removeItem("hd_place_now"); } catch (e) { } }
  if (!get("hd_place", null)) setPref("東京都");
  window.addEventListener("storage", function (e) {
    if (e.key === "hd_pref_page" && e.newValue && e.newValue !== pref()) setPref(e.newValue);
    if (e.key === "hd_place") { try { localStorage.setItem("hd_pref_page", pref()); } catch (x) { } if (frames.koyomi) { frames.koyomi.remove(); delete frames.koyomi; } }
  });
  function pname(v) { return EN ? (T.pref[v] || v) : v; }

  /* GPS-20261227 押したときだけ場所を聞き、都道府県を決める。場所そのものは残さない */
  function moved(v) { setPref(v); ["koyomi", "stars"].forEach(function (t) { if (frames[t]) { frames[t].remove(); delete frames[t]; } }); if (cur === "koyomi" || cur === "stars") go(cur); if ($("sp")) $("sp").value = v; }
  function locate(box, btn) {
    if (btn) btn.disabled = true; box.className = "gm"; box.textContent = T.finding;
    function end() { if (btn) btn.disabled = false; }
    window.HDGeo.here("geo/muni.bin", false).then(function (r) {
      end(); var N = window.HD_MUNI, me = N[r.me], ps = []; moved(me[2]);
      r.near.forEach(function (c) { var p = N[c] && N[c][2]; if (p && p !== me[2] && ps.indexOf(p) < 0) ps.push(p); });
      box.className = "gm ok"; box.innerHTML = "<b>" + esc(T.got(EN ? (me[1] ? me[1] + ", " : "") + pname(me[2]) : me[2] + me[0], pname(me[2]))) + "</b>" + (ps.length ? "<span>" + esc(T.maybe) + "</span>" + ps.map(function (p) { return '<button type="button" data-p="' + p + '">' + esc(pname(p)) + "</button>"; }).join("") : "");
      box.onclick = function (e) { var b = e.target.closest("[data-p]"); if (b) { moved(b.dataset.p); box.innerHTML = "<b>" + esc(T.place + (EN ? ": " : "：") + pname(b.dataset.p)) + "</b>"; } };
    }).catch(function (x) { end(); box.className = "gm ng"; box.textContent = x.e === "denied" ? T.nogps : x.e === "out" ? T.nojp : T.noloc; });
  }
  window.hdHere = function () { sheet(T.here, '<div id="hm"></div><p class="sm">' + esc(T.hereN) + "</p>"); locate($("hm")); };
  window.hdHereText = T.hereS;

  /* SND-20261227 音：操作の音と、くつろぎの曲（鳴らす係は snd.js） */
  var SND = window.HDSnd;
  window.hdFx_ = function (n) { SND.fx(n); }; window.hdDuck = function (s) { SND.duck(s); };
  function sndShow() {
    var s = SND.get(), n = $("note"); if (n) { n.setAttribute("aria-pressed", s.on); n.setAttribute("aria-label", s.on ? T.stop : T.play); n.title = s.on ? T.stop : T.play; }
    if ($("trs")) Array.prototype.forEach.call($("trs").children, function (b) { b.setAttribute("aria-pressed", s.on ? b.dataset.t === s.bgm : b.dataset.t === ""); });
  }
  SND.watch(sndShow);
  function rng(id, v, label) { return '<label class="set"><span>' + esc(label) + '</span><input type="range" id="' + id + '" min="0" max="100" step="5" value="' + v + '"></label>'; }
  function sndSec() {
    var s = SND.get();
    return '<h3>' + esc(T.snd) + "</h3>" + sw("fxo", s.fx, T.sfx, T.sfxN) + rng("fxv", s.fv, T.sfxV) + '<p class="bl">' + esc(T.bgm) + '</p><div class="trs" id="trs"><button type="button" data-t="">' + esc(T.off) + "</button>" +
      SND.list.map(function (k) { return '<button type="button" data-t="' + k + '">' + esc(T.tr[k]) + "</button>"; }).join("") + "</div>" + rng("bgv", s.bv, T.bgmV) + '<p class="sm">' + esc(T.sndN) + " " + esc(APP ? T.sndA : T.sndI) + "</p>";
  }
  function sndBind() {
    $("fxo").onchange = function () { SND.setFx(this.checked); if (this.checked) SND.fx("tap"); };
    $("fxv").oninput = function () { SND.fxVol(this.value); }; $("fxv").onchange = function () { SND.fx("ok"); }; $("bgv").oninput = function () { SND.bgmVol(this.value); };
    $("trs").onclick = function (e) { var b = e.target.closest("[data-t]"); if (!b) return; if (b.dataset.t) SND.play(b.dataset.t); else SND.stop(); }; sndShow();
  }
  // 押したものに合わせて、小さな音を出す（しくみは変えず、押されたことだけを見る）
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button,input[type=checkbox],a"); if (!b || b.id === "note" || b.id === "fxo" || b.closest("#trs")) return;
    if (b.dataset.tab || b.dataset.go) SND.fx("tab"); else if (b.id === "qhb") SND.fx("hint"); else if (b.id === "qa" || b.id === "start") SND.fx("open");
    else if (b.closest(".two")) { var ok = b.classList.contains("ok"); setTimeout(function () { SND.fx(document.querySelector("#body .res") ? "fin" : ok ? "ok" : "again"); }, 0); }
    else SND.fx("tap");
  }, true);

  // ---- 日付と空 ----
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function plus(s, n) { var a = s.split("-").map(Number); return day(new Date(a[0], a[1] - 1, a[2] + n)); }
  function hm(t) { if (!t) return "—"; var d = new Date(t.date.getTime() + 9 * 36e5); return d.getUTCHours() + ":" + String(d.getUTCMinutes()).padStart(2, "0"); }
  function moon(deg) {
    var r = 46, p = deg * Math.PI / 180, rx = Math.abs(r * Math.cos(p)).toFixed(2), w = deg < 180, sw = w ? (deg < 90 ? 0 : 1) : (deg > 270 ? 1 : 0);
    return '<svg class="moon" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#2a3340"/><path fill="#f6e7b0" d="M0,-46 A46,46 0 0 ' + (w ? 1 : 0) + " 0,46 A" + rx + ",46 0 0 " + sw + ' 0,-46Z"/><circle r="46" fill="none" stroke="#56647a"/></svg>';
  }
  function phase(d) { var i = d < 11.25 || d >= 348.75 ? 0 : d < 78.75 ? 1 : d < 101.25 ? 2 : d < 168.75 ? 3 : d < 191.25 ? 4 : d < 258.75 ? 5 : d < 281.25 ? 6 : 7; return T.phase[i]; }
  function sky() {
    var A = window.Astronomy, el = $("sky"); if (!A || !el) return;
    var p = window.HD_PREFS.filter(function (x) { return x[0] === pref(); })[0], o = new A.Observer(p[2], p[3], 0);
    var j = new Date(Date.now() + 9 * 36e5), m0 = new Date(Date.UTC(j.getUTCFullYear(), j.getUTCMonth(), j.getUTCDate()) - 9 * 36e5), at = new Date(m0.getTime() + 21 * 36e5);
    var nm = A.SearchMoonPhase(0, new Date(at.getTime() - 31 * 864e5), 31), ph = A.MoonPhase(at);
    el.innerHTML = moon(ph) + '<div class="skyt"><b>' + esc(phase(ph)) + "</b>" + (nm ? "<span>" + esc(T.age) + " " + ((at - nm.date) / 864e5).toFixed(1) + "</span>" : "") + "</div>" +
      '<div class="sun"><span>' + esc(T.rise) + "<b>" + hm(A.SearchRiseSet("Sun", o, +1, m0, 1)) + "</b></span><span>" + esc(T.set) + "<b>" + hm(A.SearchRiseSet("Sun", o, -1, m0, 1)) + "</b></span></div>";
  }

  // ---- まなびの森の中身（きょうの3問で使う） ----
  var UN = {}, ORDER = [], HINT = {}, ready = false, waits = [];
  window.STUDY_DATA = function (cid, list) { list.forEach(function (u) { u.course = cid; UN[u.id] = u; ORDER.push(u.id); }); };
  window.STUDY_HINTS = function (m) { for (var k in m) HINT[k] = m[k]; };
  function js(src, cb) { var s = document.createElement("script"); s.src = src; s.onload = s.onerror = cb; document.head.appendChild(s); }
  function load() {
    var C = window.MANABI, L = (C.hintFiles || []).slice(); COURSE = {};
    C.subjects.forEach(function (s) { s.courses.forEach(function (c) { COURSE[c.id] = { s: s, c: c }; if (c.file) L.push(c.file); }); });
    var n = L.length + 3, end = function () { if (--n === 0) { ready = true; waits.forEach(function (f) { f(); }); waits = []; } };
    L.forEach(function (f) { js(base + "manabi/" + f, end); });
    js("koyomi/lib/astronomy.browser.min.js", function () { sky(); end(); });
    js("manabi_lib/katex/katex.min.js", function () { js("manabi_lib/katex/auto-render.min.js", end); end(); });
  }
  var COURSE = {};
  function math(el) { if (window.renderMathInElement) try { window.renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false }); } catch (e) { } }

  // ---- きょうの3問。できなかった問題は、あした・3日後・1週間後・2週間後にもう一度出す ----
  var STEP = [1, 3, 7, 14];
  function Q() { var q = get("hd_quiz", null) || {}; q.days = q.days || {}; q.box = q.box || {}; q.level = q.level || "all"; q.off = q.off || {}; return q; }
  function find(id) { var i = id.lastIndexOf(":p"), u = UN[id.slice(0, i)]; return u && u.practice && u.practice[+id.slice(i + 2)] ? { u: u, i: +id.slice(i + 2), p: u.practice[+id.slice(i + 2)] } : null; }
  function today() {
    var q = Q(), d = day(); if (q.now && q.now.d === d && q.now.ids.every(find)) return q;
    var done = get("manabi_done", {}), ids = Object.keys(q.box).filter(function (k) { return q.box[k].due <= d && find(k); }).sort(function (a, b) { return q.box[a].due < q.box[b].due ? -1 : 1; }).slice(0, 2), pool = [], old = [];
    ORDER.forEach(function (uid) {
      var u = UN[uid], s = COURSE[u.course]; if (!s || q.off[s.s.id]) return;
      (u.practice || []).forEach(function (p, i) { if (q.level === "easy" && (p.lv || 1) > 1) return; var id = uid + ":p" + i; if (ids.indexOf(id) >= 0 || q.box[id]) return; (done[id] ? old : pool).push(id); });
    });
    var seed = 0; for (var i = 0; i < d.length; i++) seed = (seed * 31 + d.charCodeAt(i)) >>> 0;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var subj = ids.map(function (k) { return COURSE[find(k).u.course].s.id; });
    while (ids.length < 3) {   // なるべく、ちがう教科から1問ずつ
      var from = pool.length ? pool : old; if (!from.length) break;
      var c = from.filter(function (k) { return subj.indexOf(COURSE[UN[k.slice(0, k.lastIndexOf(":p"))].course].s.id) < 0; }); if (!c.length) c = from;
      var k = c[Math.floor(rnd() * c.length)]; ids.push(k); subj.push(COURSE[find(k).u.course].s.id); from.splice(from.indexOf(k), 1);
    }
    q.now = { d: d, ids: ids, res: {} }; put("hd_quiz", q); return q;
  }
  function streak(q) { var d = day(), n = 0; if (!q.days[d]) d = plus(d, -1); while (q.days[d]) { n++; d = plus(d, -1); } return n; }
  function quiz(k) {
    var q = today(), ids = q.now.ids; if (!ids.length) { sheet(T.quiz, "<p>" + esc(T.none) + "</p>"); return; }
    if (k === undefined) { k = 0; while (k < ids.length && q.now.res[ids[k]]) k++; }
    if (k >= ids.length) return result(q);
    var f = find(ids[k]), s = COURSE[f.u.course].s, h = (HINT[f.u.id] || {})["p" + f.i] || f.p.hint || [], shown = 0;
    sheet(T.quiz + "　" + (k + 1) + " / " + ids.length,
      '<div class="qs" style="--c:' + s.color + '">' + s.icon + " " + esc(s.name) + "｜" + esc(f.u.title) + '</div><div class="qq">' + fx(f.p.q) + "</div>" + (f.p.en ? '<div class="qen">' + esc(f.p.en) + "</div>" : "") +
      '<div id="qh"></div>' + (h.length ? '<button type="button" class="b2" id="qhb">💡 ' + esc(T.hint) + "（1/" + h.length + "）</button>" : "") +
      '<button type="button" class="b1" id="qa">' + esc(T.answer) + '</button><div id="qr" hidden><div class="qans">' + fx(f.p.a) + (f.p.ans ? '<div class="fin">' + esc(T.ans) + fx(f.p.ans) + "</div>" : "") + "</div><p class=\"ask\">" + esc(T.how) + '</p><div class="two"><button type="button" class="ng">' + esc(T.again) + '</button><button type="button" class="ok">' + esc(T.ok) + "</button></div></div>");
    var b = $("body"); math(b);
    if (h.length) $("qhb").onclick = function () { var x = document.createElement("div"); x.className = "hint"; x.innerHTML = fx(h[shown++]); $("qh").appendChild(x); math(x); if (shown >= h.length) this.remove(); else this.textContent = "💡 " + T.next + "（" + (shown + 1) + "/" + h.length + "）"; };
    $("qa").onclick = function () { this.remove(); if ($("qhb")) $("qhb").remove(); $("qr").hidden = false; $("qr").scrollIntoView({ block: "nearest" }); };
    function mark(ok) {
      var q = Q(), id = ids[k], d = day(), x = q.box[id]; q.now.res[id] = ok ? 1 : 2;
      if (ok) { if (x) { x.b++; if (x.b >= STEP.length) delete q.box[id]; else x.due = plus(d, STEP[x.b]); } var dn = get("manabi_done", {}); dn[id] = 1; put("manabi_done", dn); }
      else q.box[id] = { b: 0, due: plus(d, STEP[0]) };
      if (Object.keys(q.now.res).length >= ids.length) q.days[d] = 1;
      put("hd_quiz", q); quiz(k + 1);
    }
    b.querySelector(".ok").onclick = function () { mark(true); }; b.querySelector(".ng").onclick = function () { mark(false); };
  }
  function result(q) {
    var n = 0, ids = q.now.ids; ids.forEach(function (i) { if (q.now.res[i] === 1) n++; });
    sheet(T.quiz, '<div class="res"><div class="big">' + n + " / " + ids.length + "</div><p>" + esc(n === ids.length ? T.all : T.some) + "</p><p class=\"st\">" + esc(T.streak(streak(q))) + "</p></div>" +
      '<div class="list">' + ids.map(function (i) { var f = find(i), s = COURSE[f.u.course].s; return '<button type="button" class="row" data-u="' + esc(f.u.id) + '"><span>' + (q.now.res[i] === 1 ? "✓" : "↻") + "　" + s.icon + " " + esc(f.u.title) + "</span><i>›</i></button>"; }).join("") + '</div><p class="sm">' + esc(T.more) + "</p>");
  }

  // ---- ホーム ----
  function home() {
    var d = new Date(), q = Q(), n = q.now && q.now.d === day() ? Object.keys(q.now.res).length : 0, st = streak(q), full = n >= 3;
    $("home").innerHTML = '<header><h1>' + esc(T.app) + '</h1><div class="hr"><button type="button" id="note">♪</button><button type="button" id="gear" aria-label="' + esc(T.settings) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/></g></svg>' + esc(T.settings) + "</button></div></header>" +
      '<button type="button" class="card today" data-go="koyomi"><span class="date">' + esc(T.date(d)) + '</span><span class="pl">' + esc(pname(pref())) + '</span><span id="sky" class="sky"></span></button>' +
      '<section class="card q3"><h2>' + esc(T.quiz) + "</h2><p>" + esc(full ? T.fin : T.lead) + '</p><div class="dots">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < n ? "on" : "") + '"></i>'; }).join("") + "<span>" + esc(st ? T.streak(st) : T.first) + '</span></div><button type="button" class="b1" id="start">' + esc(full ? T.see : n ? T.cont : T.start) + "</button></section>" +
      '<div id="rec"></div><h2 class="sh">' + esc(T.walk) + '</h2><div class="tiles">' + TABS.slice(1).map(function (t) { return '<button type="button" class="tile" data-go="' + t + '"><img src="img/' + t + '.webp" alt=""><b>' + esc(T.tab[t]) + "</b><small>" + esc(T.about[t]) + "</small></button>"; }).join("") + "</div>";
    sky(); recent(); sndShow();
    if (!ready) waits.push(function () { if (cur === "home") recent(); });
  }
  function recent() {
    var r = get("manabi_recent", []).map(function (i) { return UN[i]; }).filter(Boolean).slice(0, 2), el = $("rec"); if (!el || !r.length) return;
    el.innerHTML = '<h2 class="sh">' + esc(T.resume) + '</h2><div class="list">' + r.map(function (u) { var s = COURSE[u.course].s; return '<button type="button" class="row" data-u="' + esc(u.id) + '"><span>' + s.icon + " " + esc(u.title) + "</span><i>›</i></button>"; }).join("") + "</div>";
  }
  document.addEventListener("click", function (e) {
    var g = e.target.closest("[data-go]"), u = e.target.closest("[data-u]"), x = e.target.closest("a[data-ext]");
    if (g) go(g.dataset.go); else if (u) { close(); go("manabi", "#u=" + encodeURIComponent(u.dataset.u)); }
    else if (x) { e.preventDefault(); window.hdOpen(x.href); }
    else if (e.target.closest("#gear")) settings();
    else if (e.target.closest("#note")) SND.toggle();
    else if (e.target.closest("#start")) { if (ready) quiz(); else waits.push(function () { quiz(); }); }
    else if (e.target.closest("#x")) close();
  });

  // ---- 上に重ねる画面 ----
  function sheet(title, html) { $("title").textContent = title; $("body").innerHTML = html; $("sheet").hidden = false; $("body").scrollTop = 0; }
  function close() { if ($("sheet").hidden) return; $("sheet").hidden = true; $("body").innerHTML = ""; if (cur === "home") home(); }

  // ---- 設定 ----
  function sw(id, on, label, note) { return '<label class="set"><span>' + esc(label) + (note ? "<small>" + esc(note) + "</small>" : "") + '</span><input type="checkbox" id="' + id + '"' + (on ? " checked" : "") + "></label>"; }
  function settings() {
    var q = Q(), N = APP ? JSON.parse(APP.notifyState()) : null, C = window.MANABI;
    sheet(T.settings,
      '<label class="set"><span>' + esc(T.lang) + '</span><select id="sl"><option value="ja"' + (EN ? "" : " selected") + '>日本語</option><option value="en"' + (EN ? " selected" : "") + ">English</option></select></label>" +
      '<label class="set"><span>' + esc(T.place) + "<small>" + esc(T.placeN) + '</small></span><select id="sp">' + window.HD_PREFS.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === pref() ? " selected" : "") + ">" + esc(pname(p[0])) + "</option>"; }).join("") + "</select></label>" + '<button type="button" class="b2 hb" id="bh">📍 ' + esc(T.here) + '</button><div id="hm"></div><p class="sm hn">' + esc(T.hereN) + "</p>" +
      sw("sb", get("hd_big", false), T.big, "") +
      (N ? sw("sn", N.on, T.notify, T.notifyN) + '<label class="set" id="ntr"' + (N.on ? "" : " hidden") + "><span>" + esc(T.time) + '</span><input type="time" id="nt" value="' + String(N.h).padStart(2, "0") + ":" + String(N.m).padStart(2, "0") + '"></label>' : "") +
      sndSec() +
      '<h3>' + esc(T.quiz) + "</h3>" + sw("se", q.level === "easy", T.easy, T.easyN) +
      '<div class="subs">' + C.subjects.map(function (s) { return '<label><input type="checkbox" data-s="' + s.id + '"' + (q.off[s.id] ? "" : " checked") + "> " + s.icon + " " + esc(s.name) + "</label>"; }).join("") + "</div>" +
      '<h3>' + esc(T.aboutApp) + '</h3><div class="list"><button type="button" class="row" id="bc"><span>' + esc(T.credits) + '</span><i>›</i></button><button type="button" class="row" id="bp"><span>' + esc(T.privacy) + '</span><i>›</i></button><button type="button" class="row" id="bm"><span>' + esc(T.message) + '</span><i>↗</i></button>' +
      (window.HD_OFFLINE && !APP ? '<button type="button" class="row" id="bo"><span>' + esc(T.offline) + '</span><i>↓</i></button>' : "") +
      '<button type="button" class="row warn" id="bd"><span>' + esc(T.erase) + '</span></button></div><p class="sm">' + esc(T.app) + "　" + esc(window.HD_VER) + "</p>");
    $("sl").onchange = function () { try { localStorage.setItem("hd_lang", this.value); } catch (e) { } location.reload(); };
    $("sp").onchange = function () { setPref(this.value); ["koyomi", "stars"].forEach(function (t) { if (frames[t]) { frames[t].remove(); delete frames[t]; } }); };
    $("bh").onclick = function () { locate($("hm"), this); }; sndBind();
    $("sb").onchange = function () { put("hd_big", this.checked); zoom(); for (var k in frames) if (k !== cur) { frames[k].remove(); delete frames[k]; } };
    function qset(f) { var q = Q(); f(q); if (q.now && !Object.keys(q.now.res).length) delete q.now; put("hd_quiz", q); }
    $("se").onchange = function () { var v = this.checked; qset(function (q) { q.level = v ? "easy" : "all"; }); };
    Array.prototype.forEach.call($("body").querySelectorAll("[data-s]"), function (c) { c.onchange = function () { qset(function (q) { if (c.checked) delete q.off[c.dataset.s]; else q.off[c.dataset.s] = 1; }); }; });
    if (N) {
      var send = function () { var t = $("nt").value.split(":"); APP.notify($("sn").checked, +t[0] || 0, +t[1] || 0, T.nTitle, T.nText); $("ntr").hidden = !$("sn").checked; };
      $("sn").onchange = send; $("nt").onchange = send;
    }
    $("bc").onclick = function () { page("credits", T.credits); }; $("bp").onclick = function () { page(APP ? "privacy_app" : "privacy_web", T.privacy); };
    $("bm").onclick = function () { window.hdOpen("https://hirodesk.jp/" + base + "contact/"); };
    if ($("bo")) $("bo").onclick = function () { offline(this); };
    $("bd").onclick = function () { if (confirm(T.eraseQ)) { ["hd_quiz", "manabi_done", "manabi_recent"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } }); for (var k in frames) { frames[k].remove(); delete frames[k]; } close(); } };
  }
  window.hdNotify = function (on) { var c = $("sn"); if (c) { c.checked = on; $("ntr").hidden = !on; } if (!on) sheet(T.notify, "<p>" + esc(T.denied) + "</p>"); };
  function page(n, title) { fetch("app/" + n + "_" + lang + ".html").then(function (r) { return r.text(); }).then(function (h) { sheet(title, '<div class="text">' + h + "</div>"); }); }
  // iPhone・iPad・パソコン版：絵も全部この機器に入れて、電波がなくても使えるようにする
  function offline(b) {
    var L = window.HD_OFFLINE, i = 0, bad = 0, sp = b.querySelector("span"); b.disabled = true;
    caches.open("manabi-art-1").then(function (c) {
      (function next() { if (i >= L.length) { sp.textContent = bad ? T.offNg : T.offOk; b.disabled = !bad; return; } var u = L[i++]; sp.textContent = T.offNow + " " + i + " / " + L.length; c.match(u).then(function (r) { return r || c.add(u); }).catch(function () { bad++; }).then(next); })();
    });
  }
  function zoom() { document.documentElement.style.setProperty("--z", window.hdZoom()); }

  zoom(); go("home"); setTimeout(load, 30);
  window.hdStart = function (w) { if (w === "quiz") { go("home"); if (ready) quiz(); else waits.push(function () { quiz(); }); } };   // お知らせを押して開いたとき
  document.addEventListener("visibilitychange", function () { if (!document.hidden && cur === "home" && $("sheet").hidden) home(); });
  if (!APP && "serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () { });
})();
