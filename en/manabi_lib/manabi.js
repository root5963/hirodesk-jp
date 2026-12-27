/* まなびの森：高校の全教科を1つにまとめたしくみ
   入口は4つ：教科から／テーマから（教科をまたぐ）／年表から（日本史・世界史・科学をいっしょに）／ことばで探す */
"use strict";
(function () {
  var CFG = window.MANABI, DATA = {}, app = document.getElementById("app"), KEY = "manabi";
  var COURSES = [], CMAP = {};
  CFG.subjects.forEach(function (s) { s.courses.forEach(function (c) { c.subject = s; COURSES.push(c); CMAP[c.id] = c; }); });
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var done = lsGet(KEY + "_done", {}), kid = lsGet(KEY + "_kid", false);
  function fx(o){if(typeof o==="string")return o.replace(/\$\$?[^$]+\$\$?/g,function(m){return m.replace(/<(?=[a-zA-Z\/!?])/g,"&lt;");});if(o&&typeof o==="object")for(var k in o)o[k]=fx(o[k]);return o;} /* MATHLT-20261227 式の中の < を画面の印とまちがえない */
  window.STUDY_DATA = function (cid, units) { units = fx(units); DATA[cid] = units; units.forEach(function (u) { u.course = cid; }); };
  var HINTS = {};
  window.STUDY_HINTS = function (m) { m = fx(m); for (var k in m) HINTS[k] = m[k]; };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function units() { var a = []; COURSES.forEach(function (c) { (DATA[c.id] || []).forEach(function (u) { a.push(u); }); }); return a; }
  function findUnit(uid) { var l = DATA, c, i; for (c in l) for (i = 0; i < l[c].length; i++) if (l[c][i].id === uid) return { c: c, i: i, u: l[c][i] }; return null; }
  function subj(id) { for (var i = 0; i < CFG.subjects.length; i++) if (CFG.subjects[i].id === id) return CFG.subjects[i]; return null; }
  function theme(id) { for (var i = 0; i < CFG.themes.length; i++) if (CFG.themes[i].id === id) return CFG.themes[i]; return null; }
  function math(el) { if (window.renderMathInElement) try { window.renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false }); } catch (e) { } }
  function say(t, lang) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = lang || "en-US"; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) { } }
  function pid(u, k, i) { return u.id + ":" + k + i; }
  function countDone(u) { var n = 0, t = 0; (u.practice || []).forEach(function (p, i) { t++; if (done[pid(u, "p", i)]) n++; }); return [n, t]; }
  function setKid(v) {
    kid = !!v; lsSet(KEY + "_kid", kid); document.body.classList.toggle("kidmode", kid);
    var b = document.querySelectorAll(".mode button"); for (var i = 0; i < b.length; i++) b[i].classList.toggle("on", (b[i].dataset.k === "1") === kid);
  }
  function modeBox() { return '<div class="mode" role="group" aria-label="Choose a view"><button type="button" class="kid" data-k="1">Easy (younger)</button><button type="button" data-k="0">High school</button></div>'; }
  var ART = "/manabi_lib/art/";
  function pic(path, cls) { return '<figure class="art ' + (cls || "") + '"><img src="' + ART + path + '" alt="" loading="lazy" onerror="this.parentNode.remove()"></figure>'; }
  function tpic(path, icon) { return '<span class="tpic"><span class="em" aria-hidden="true">' + icon + '</span><img src="' + ART + path + '" alt="" loading="lazy" onerror="this.remove()"></span>'; }
  function owl(k, cls) { return '<img class="owl ' + (cls || "") + '" src="' + ART + 'guide/guide_' + k + '.png" alt="" aria-hidden="true" onerror="this.remove()">'; }
  function top(sub) {
    return '<header><a class="home" href="#">🌳 ' + esc(CFG.title) + '</a>' + (sub ? '<span class="hsub">' + sub + '</span>' : "") + '</header>' +
      '<div class="bar">' + modeBox() + '<input class="search" id="q" type="search" placeholder="Search all subjects"></div>';
  }
  function card(u) {
    var c = CMAP[u.course], d = countDone(u);
    return '<a class="ucard" href="#u=' + encodeURIComponent(u.id) + '" style="border-left:4px solid ' + c.subject.color + '"><div class="no">' + esc(c.subject.icon + " " + c.name + (u.no ? "  " + u.no : "")) + '</div><div class="t">' + esc(u.title) + '</div><div class="k">' + (u.kids || "") + '</div>' +
      (d[0] ? '<div class="pr">Done ' + d[0] + ' / ' + d[1] + '</div>' : "") + '</a>';
  }
  function grid(list) { return list.length ? '<div class="grid">' + list.map(card).join("") + '</div>' : '<p class="empty">' + owl("read") + ' is still being prepared. Units appear here as they are finished.</p>'; }
  function foot() { return '<div class="foot">' + CFG.foot + '</div>'; }
  function render(html, title) { app.innerHTML = html + foot(); wire(); math(app); document.title = (title ? title + " | " : "") + CFG.title + " | HiroDesk"; window.scrollTo(0, 0); }

  function home() {
    var all = units(), s = '<section class="forest"><img class="forest-img" src="' + ART + 'hero/manabi_hero.jpg" alt="" aria-hidden="true" onerror="this.onerror=null;this.src=\'/manabi_lib/forest.svg?v=1\'">' +
      '<div class="forest-txt"><h1>' + esc(CFG.title) + '</h1><p class="forest-sub">Made to be easy to follow, from elementary to high school.</p></div></section>' +
      '<div class="forest-floor">' + owl("hello", "big") + '<p><span class="nb">If something is unclear or too hard, we will make an easier page for it.</span> <span class="nb">Please send us messages. We keep updating as they come.</span></p>' +
      '<a class="btn msgbtn" href="../contact/">✉️ Send a message</a></div><p class="lead">' + CFG.lead + '</p>' +
      '<div class="bar">' + modeBox() + '<input class="search" id="q" type="search" placeholder="Search all subjects"><button class="btn" id="rnd" type="button">🎲 Random question</button></div>';
    s += '<h2 class="sh">📚 By subject</h2><div class="tiles">' + CFG.subjects.map(function (x) {
      var n = 0; x.courses.forEach(function (c) { n += (DATA[c.id] || []).length; });
      return '<a class="tile" href="#s=' + x.id + '" style="--c:' + x.color + '">' + tpic("subjects/subj_" + x.id + ".jpg", x.icon) + '<span class="tl"><b>' + esc(x.name) + '</b><small>' + (n ? n + " units" : "Coming soon") + '</small></span></a>';
    }).join("") + '</div>';
    s += '<h2 class="sh">🧭 By theme (across subjects)</h2><div class="tiles th">' + CFG.themes.map(function (t) {
      var n = all.filter(function (u) { return (u.tags || []).indexOf(t.id) >= 0; }).length;
      return '<a class="tile" href="#t=' + t.id + '" style="--c:#5f9f7a">' + tpic("themes/theme_" + t.id + ".jpg", t.icon) + '<span class="tl"><b>' + esc(t.name) + '</b><small>' + (n ? n + " units" : "Coming soon") + '</small></span></a>';
    }).join("") + '</div>';
    s += '<h2 class="sh">🕰 By timeline</h2><p class="note">Japanese history, world history and scientific discoveries on one timeline. What was happening around the world at the same time?</p><a class="btn" href="#y">Open the timeline</a>';
    var rec = lsGet(KEY + "_recent", []).map(function (id) { var f = findUnit(id); return f && f.u; }).filter(Boolean);
    if (rec.length) s += '<h2 class="sh">👣 Units you looked at recently</h2>' + grid(rec.slice(0, 6));
    render(s, "");
  }
  function subject(sid, cid) {
    var x = subj(sid); if (!x) return home();
    cid = cid && CMAP[cid] ? cid : lsGet(KEY + "_c_" + sid, x.courses[0].id); if (!CMAP[cid] || CMAP[cid].subject !== x) cid = x.courses[0].id;
    lsSet(KEY + "_c_" + sid, cid);
    var c = CMAP[cid], s = top(x.icon + " " + esc(x.name)) + pic("banners/banner_" + sid + ".jpg", "banner");
    s += '<div class="chips">' + x.courses.map(function (k) { return '<a class="chip' + (k.id === cid ? " on" : "") + '" href="#s=' + sid + '&c=' + k.id + '">' + esc(k.name) + '<small>' + esc(k.grade || "") + '</small></a>'; }).join("") + '</div>';
    s += '<div class="crumb">' + (x.courses.length > 1 ? pic("courses/course_" + cid + ".jpg", "cthumb") : "") + esc(c.name) + (c.about ? "  " + esc(c.about) : "") + '</div>' + grid(DATA[cid] || []);
    if ((DATA[cid] || []).some(function (u) { return u.practice; })) s += '<div class="bar"><button class="btn" id="rnd" type="button" data-c="' + cid + '">🎲 ' + esc(c.name) + ': random question</button></div>';
    render(s, c.name + " | " + x.name);
  }
  function themeView(tid) {
    var t = theme(tid); if (!t) return home();
    var s = top("🧭 Theme: " + t.icon + " " + esc(t.name)) + pic("themes/theme_" + tid + ".jpg", "tban") + '<p class="note">' + (t.about || "") + '</p>';
    var all = units().filter(function (u) { return (u.tags || []).indexOf(tid) >= 0; });
    CFG.subjects.forEach(function (x) {
      var l = all.filter(function (u) { return CMAP[u.course].subject === x; });
      if (l.length) s += '<h2 class="sh">' + x.icon + " " + esc(x.name) + '</h2>' + grid(l);
    });
    if (!all.length) s += '<p class="empty">' + owl("read") + 'Units for this theme are still being prepared.</p>';
    render(s, "Theme: " + t.name);
  }
  function timeline() {
    var ev = [];
    units().forEach(function (u) { (u.timeline || []).forEach(function (e) { ev.push({ y: e[0], t: e[1], u: u }); }); });
    ev.sort(function (a, b) { return a.y - b.y; });
    var f = lsGet(KEY + "_tlf", ""), s = top("🕰 Timeline (Japan, world, science)"); s += pic("hero/timeline.jpg", "banner");
    s += '<div class="chips"><button class="chip' + (!f ? " on" : "") + '" data-tlf="">All</button>' + CFG.subjects.filter(function (x) { return x.timeline; }).map(function (x) {
      return '<button class="chip' + (f === x.id ? " on" : "") + '" data-tlf="' + x.id + '">' + x.icon + " " + esc(x.name) + '</button>';
    }).join("") + '</div>';
    var list = ev.filter(function (e) { return !f || CMAP[e.u.course].subject.id === f; }), last = null;
    s += list.length ? '<ol class="tl">' + list.map(function (e) {
      var x = CMAP[e.u.course].subject, cen = e.y < 0 ? "BC, century " + Math.ceil(-e.y / 100) + "th century" : Math.floor((e.y - 1) / 100 + 1) + "th century", hd = "";
      if (cen !== last) { hd = '<li class="cen">' + cen + '</li>'; last = cen; }
      return hd + '<li style="--c:' + x.color + '"><span class="yr">' + (e.y < 0 ? "BC " + (-e.y) : e.y) + '</span><span class="tx">' + x.icon + " " + e.t + ' <a href="#u=' + encodeURIComponent(e.u.id) + '">→ ' + esc(e.u.title) + '</a></span></li>';
    }).join("") + '</ol>' : '<p class="empty">' + owl("read") + 'More events appear on the timeline as history and science units are added.</p>';
    render(s, "Timeline");
  }
  function search(q) {
    var w = q.trim().toLowerCase(), all = units().filter(function (u) {
      if (!w) return false;
      var t = [u.title, u.keys, u.kids, (u.points || []).join(" "), (u.tags || []).map(function (x) { var th = theme(x); return th ? th.name : x; }).join(" ")].join(" ").toLowerCase();
      return t.indexOf(w) >= 0;
    });
    var s = top("🔍 Results for \"" + esc(q) + "\": " + all.length + " units") + grid(all);
    render(s, "Search: " + q);
    var qi = document.getElementById("q"); if (qi) qi.value = q;
  }
  function exBlock(u, e, i, kind) {
    var id = pid(u, kind, i), lv = e.lv || 1, cls = (kind === "p" && lv >= 2) || (kind === "e" && i > 0) ? " hs" : "";
    var h = '<div class="ex' + cls + '" id="' + kind + i + '"><div class="q">' + (kind === "e" ? "Example" : "Problem") + " " + (i + 1) +
      (kind === "p" ? '<span class="lv">' + ["", "★ Basic", "★★ Standard", "★★★ Advanced"][lv] + "</span>" : "") + '</div><div>' + e.q + '</div>';
    if (e.en) h += '<div class="en">' + esc(e.en) + '<button class="say" type="button" data-say="' + esc(e.en) + '" aria-label="Read aloud">🔊</button></div>';
    var hs = e.hint || (HINTS[u.id] && HINTS[u.id][kind + i]);
    if (hs && hs.length) {
      h += '<div class="hints">' + hs.map(function (x, j) { return '<div class="hint" hidden><b>💡 Hint ' + (j + 1) + ': </b> ' + x + '</div>'; }).join("") +
        owl("hint") + '<button class="hintbtn" type="button" data-hint="1">💡 Show a hint (1/' + hs.length + ')</button></div>';
    }
    h += '<details class="ans"' + (kind === "e" ? " open" : "") + '><summary>' + (kind === "e" ? "How to solve it" : "Show the answer and method") + '</summary><div class="body">' + e.a +
      (e.ans ? '<div class="final">Answer: ' + e.ans + '</div>' : "") + '</div></details>';
    if (kind === "p") h += '<button class="done' + (done[id] ? " on" : "") + '" type="button" data-done="' + esc(id) + '">' + (done[id] ? "✓ Done" : "Tap when done") + '</button>';
    return h + '</div>';
  }
  function unit(uid) {
    var f = findUnit(uid), u = f.u, c = CMAP[f.c], x = c.subject, list = DATA[f.c];
    var rec = lsGet(KEY + "_recent", []).filter(function (z) { return z !== uid; }); rec.unshift(uid); lsSet(KEY + "_recent", rec.slice(0, 12));
    var s = top('<a href="#s=' + x.id + '&c=' + c.id + '">' + x.icon + " " + esc(x.name) + " &gt; " + esc(c.name) + '</a>') + '<article class="unit"><div class="no">' + esc(u.no || "") + '</div><h2>' + esc(u.title) + '</h2>' + pic("units/" + x.id + "/" + u.id + "_cover.jpg", "cover");
    if (u.tags && u.tags.length) s += '<div class="tags">' + u.tags.map(function (t) { var th = theme(t); return th ? '<a class="tag" href="#t=' + t + '">' + th.icon + " " + esc(th.name) + '</a>' : ""; }).join("") + '</div>';
    if (u.kidsLong || u.kids) s += '<section class="sec kid">' + pic("units/" + x.id + "/" + u.id + "_scene.jpg", "scene") + '<h3>🌱 In simple words</h3><div>' + (u.kidsLong || u.kids) + '</div></section>';
    if (u.toy && window.TOYS && window.TOYS[u.toy]) s += '<section class="toy" id="toy"></section>';
    if (u.points) s += '<section class="sec"><h3>📌 Key points</h3><ul>' + u.points.map(function (z) { return "<li>" + z + "</li>"; }).join("") + '</ul></section>';
    if (u.form) s += '<section class="sec"><h3>🧩 The shape</h3>' + u.form + '</section>';
    if (u.body) s += '<section class="sec"><h3>📖 In detail</h3>' + u.body + '</section>';
    if (u.steps) s += '<section class="sec hs"><h3>🛠 How to approach it</h3><ol>' + u.steps.map(function (z) { return "<li>" + z + "</li>"; }).join("") + '</ol></section>';
    var lang = x.id === "jpn" ? "en-US" : "en-US";
    if (u.sentences) s += '<section class="sec"><h3>' + (x.id === "jpn" ? "📜 Original text and translation (🔊 to listen)" : "💬 Example sentences (🔊 to listen)") + '</h3>' + u.sentences.map(function (z) {
      return '<div class="ex"><div class="en">' + esc(z[0]) + '<button class="say" type="button" data-lang="' + lang + '" data-say="' + esc(z[0]) + '" aria-label="Read aloud">🔊</button></div><div class="ja">' + esc(z[1]) + '</div>' + (z[2] ? '<div class="note">' + z[2] + '</div>' : "") + '</div>';
    }).join("") + '</section>';
    if (u.timeline) s += '<section class="sec"><h3>🕰 Timeline</h3><ul class="mini-tl">' + u.timeline.map(function (e) { return '<li><b>' + (e[0] < 0 ? "BC " + (-e[0]) : e[0]) + ': </b> ' + e[1] + '</li>'; }).join("") + '</ul><a href="#y">See the timeline for all subjects →</a></section>';
    s += pic("units/" + x.id + "/" + u.id + "_use.jpg", "rest");
    if (u.examples) s += '<section class="sec"><h3>✏️ Worked examples</h3>' + u.examples.map(function (e, i) { return exBlock(u, e, i, "e"); }).join("") + '</section>';
    if (u.practice) s += '<section class="sec"><h3>📝 Practice problems</h3><p class="note kidonly">Start with the ★ problems.</p>' + u.practice.map(function (e, i) { return exBlock(u, e, i, "p"); }).join("") + '</section>';
    var pre = (HINTS[u.id] && HINTS[u.id].pre) || u.pre;
    if (pre && pre.length) s += '<section class="sec"><h3>🧭 If you are lost, start here</h3><p class="note">The problems in this unit use ideas from the units below. If you get stuck, take a look there and come back.</p>' + grid(pre.map(function (id) { var f2 = findUnit(id); return f2 && f2.u; }).filter(Boolean)) + '</section>';
    if (u.mistakes) s += '<section class="sec hs"><h3>⚠️ Common mistakes</h3><ul class="mis">' + u.mistakes.map(function (z) { return "<li>" + z + "</li>"; }).join("") + '</ul></section>';
    if (u.more) s += '<section class="sec hs"><h3>🔭 Going further</h3><div>' + u.more + '</div></section>';
    // つながり：同じテーマの、ほかの教科の単元
    var rel = units().filter(function (z) { return z !== u && (z.tags || []).some(function (t) { return (u.tags || []).indexOf(t) >= 0; }) && z.course !== u.course; }).slice(0, 6);
    if (rel.length) s += '<section class="sec"><h3>🔗 Links to other subjects</h3>' + grid(rel) + '</section>';
    s += '</article>';
    var pv = list[f.i - 1], nx = list[f.i + 1];
    s += '<div class="pager">' + (pv ? '<a class="btn" href="#u=' + encodeURIComponent(pv.id) + '">◀ ' + esc(pv.title) + '</a>' : '<span></span>') +
      (nx ? '<a class="btn" href="#u=' + encodeURIComponent(nx.id) + '">' + esc(nx.title) + ' ▶</a>' : '<a class="btn" href="#s=' + x.id + '&c=' + c.id + '">Back to the unit list</a>') + '</div>';
    render(s, u.title + " | " + c.name);
    if (u.toy && window.TOYS && window.TOYS[u.toy]) { try { window.TOYS[u.toy](document.getElementById("toy")); } catch (e) { } }
  }
  function random(cid) {
    var pool = [];
    units().forEach(function (u) { if (cid && u.course !== cid) return; (u.practice || []).forEach(function (p, i) { if (!kid || (p.lv || 1) <= 1) pool.push([u, i]); }); });
    if (!pool.length) return;
    var x = pool[Math.floor(Math.random() * pool.length)];
    location.hash = "u=" + encodeURIComponent(x[0].id);
    setTimeout(function () { var el = document.getElementById("p" + x[1]); if (el) { el.scrollIntoView({ block: "center" }); el.style.outline = "2px solid #ffd36b"; } }, 80);
  }
  function wire() {
    var b = document.querySelectorAll(".mode button"); for (var i = 0; i < b.length; i++) b[i].onclick = function () { setKid(this.dataset.k === "1"); };
    setKid(kid);
    var qi = document.getElementById("q");
    if (qi) { qi.addEventListener("keydown", function (e) { if (e.key === "Enter" && qi.value.trim()) location.hash = "q=" + encodeURIComponent(qi.value.trim()); }); }
    var r = document.getElementById("rnd"); if (r) r.onclick = function () { random(r.dataset.c || ""); };
    var tf = document.querySelectorAll("[data-tlf]"); for (i = 0; i < tf.length; i++) tf[i].onclick = function () { lsSet(KEY + "_tlf", this.dataset.tlf); timeline(); };
  }
  document.addEventListener("click", function (e) {
    var hb = e.target.closest && e.target.closest("[data-hint]");
    if (hb) {
      var box = hb.parentNode, hl = box.querySelectorAll(".hint"), n = 0;
      for (var q = 0; q < hl.length; q++) if (!hl[q].hidden) n++;
      if (n < hl.length) { hl[n].hidden = false; math(hl[n]); n++; }
      hb.textContent = n < hl.length ? "💡 Next hint (" + (n + 1) + "/" + hl.length + ")" : "See \"Show the answer and method\" below";
      if (n >= hl.length) hb.disabled = true;
      return;
    }
    var t = e.target.closest && e.target.closest("[data-say],[data-done]"); if (!t) return;
    if (t.dataset.say) return say(t.dataset.say, t.dataset.lang);
    var id = t.dataset.done; if (done[id]) delete done[id]; else done[id] = 1; lsSet(KEY + "_done", done);
    t.classList.toggle("on", !!done[id]); t.textContent = done[id] ? "✓ Done" : "Tap when done";
  });
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#/, "")), m, p = {};
    h.split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) p[kv.slice(0, i)] = kv.slice(i + 1); else if (kv) p[kv] = ""; });
    if (p.u && findUnit(p.u)) return unit(p.u);
    if (p.s) return subject(p.s, p.c);
    if (p.t) return themeView(p.t);
    if ("y" in p) return timeline();
    if (p.q) return search(p.q);
    home();
  }
  window.addEventListener("hashchange", route);
  var HF = CFG.hintFiles || [], left = COURSES.length + HF.length;
  HF.forEach(function (f) {
    var sc = document.createElement("script"); sc.src = f + "?v=" + (CFG.v || 1);
    sc.onload = sc.onerror = function () { if (--left === 0) route(); };
    document.head.appendChild(sc);
  });
  COURSES.forEach(function (c) {
    if (!c.file) { if (--left === 0) route(); return; }
    var sc = document.createElement("script"); sc.src = c.file + "?v=" + (CFG.v || 1);
    sc.onload = sc.onerror = function () { if (--left === 0) route(); };
    document.head.appendChild(sc);
  });
  if (!COURSES.length) route();
})();
