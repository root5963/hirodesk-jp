// ページごとの window.EXPLAIN_DATA を読み、左から出る「用語の説明」の引き出しを作る。
// ・共通の帯（nav.js）があれば、帯に「？ 用語」ボタンが出る。帯が無いときは左下に丸いボタンを出す。
// ・画面の中のボタンや見出しの文字が用語と同じなら、マウスを乗せると一言の説明が出る。
// 元の画面のレイアウトは動かさない（上に重ねるだけ）。原本は panel_hub/explain_kit.js、各フォルダへ同じものを置く。
(function () {
  if (window.HD_EXPLAIN) return;
  var D = window.EXPLAIN_DATA;
  if (!D || !D.groups) return;
  var css =
    "#hdEx{position:fixed;left:0;top:0;bottom:0;width:min(460px,94vw);z-index:2147483646;background:rgba(9,13,24,.97);" +
    "border-right:1px solid #2c3a5e;box-shadow:6px 0 24px rgba(0,0,0,.5);color:#e6ecfa;transform:translateX(-105%);transition:transform .2s ease;" +
    "display:flex;flex-direction:column;font:14px/1.65 'Yu Gothic UI','Hiragino Sans','Noto Sans JP',Meiryo,sans-serif;color-scheme:dark}" +
    "#hdEx.open{transform:translateX(0)}" +
    "#hdEx .hdx-top{display:flex;align-items:center;gap:8px;padding:12px 14px 8px;border-bottom:1px solid #1f2a48}" +
    "#hdEx .hdx-top h2{margin:0;font-size:18px;color:#ffd76a;flex:1}" +
    "#hdEx .hdx-x{all:unset;cursor:pointer;padding:4px 12px;border-radius:8px;border:1px solid #444;background:#2c2c2c;color:#eee;font-weight:600}" +
    "#hdEx .hdx-x:hover{background:#3d3d3d}" +
    "#hdEx .hdx-lead{padding:6px 14px 0;color:#aebde6;font-size:12.5px}" +
    "#hdEx input{margin:8px 14px;padding:7px 10px;border-radius:8px;border:1px solid #2c3a5e;background:#111a30;color:#eef3ff;font:inherit}" +
    "#hdEx .hdx-list{overflow:auto;padding:0 14px 20px;flex:1}" +
    "#hdEx h4{margin:14px 0 4px;font-size:13px;color:#8fb3ff;letter-spacing:.05em;border-bottom:1px solid #1f2a48;padding-bottom:2px}" +
    "#hdEx details{background:#0f1730;border:1px solid #1f2a48;border-radius:9px;margin:6px 0;padding:6px 10px}" +
    "#hdEx details[open]{border-color:#3b5aa0;background:#111c3a}" +
    "#hdEx summary{cursor:pointer;list-style:none}#hdEx summary::-webkit-details-marker{display:none}" +
    "#hdEx summary b{color:#fff;font-size:15px}#hdEx summary .o{display:block;color:#8ff0b5;font-size:13px}" +
    "#hdEx .bd{margin-top:6px;color:#dfe6f5}#hdEx .bd b{color:#fff}" +
    "#hdEx .tp{margin-top:6px;padding:5px 9px;border-radius:7px;background:#16203a;color:#c9d6f5;font-size:12.5px}" +
    "#hdEx .hit{outline:2px solid #ffd76a}" +
    "#hdExBtn{position:fixed;left:12px;bottom:12px;z-index:2147483645;cursor:pointer;padding:7px 14px;border-radius:999px;border:1px solid #4ade80;" +
    "background:#166534;color:#fff;font:600 14px 'Yu Gothic UI',Meiryo,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.45)}";
  var st = document.createElement("style");
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var dr = document.createElement("div");
  dr.id = "hdEx";
  dr.setAttribute("role", "dialog");
  dr.setAttribute("aria-label", D.title || "Glossary");
  var html = '<div class="hdx-top"><h2>' + (D.title || "Glossary") + '</h2><button class="hdx-x" type="button">Close</button></div>' +
    '<div class="hdx-lead">' + (D.lead || "Tap a word to open a full explanation. You can also hover over the buttons on the screen to see a short note.") + '</div>' +
    '<input type="search" placeholder="Search for a word (e.g. ' + (D.example || "Height") + ')">' + '<div class="hdx-list"></div>';
  dr.innerHTML = html;
  var list = dr.querySelector(".hdx-list");
  var index = {};
  var items = [];
  D.groups.forEach(function (g) {
    var h = document.createElement("h4");
    h.textContent = g.name;
    list.appendChild(h);
    g.items.forEach(function (it) {
      var d = document.createElement("details");
      d.innerHTML = "<summary><b>" + it.k + "</b><span class='o'>" + it.one + "</span></summary><div class='bd'>" + it.body + "</div>" +
        (it.tip ? "<div class='tp'>" + it.tip + "</div>" : "");
      list.appendChild(d);
      var rec = { it: it, el: d, head: h, text: (it.k + " " + (it.a || []).join(" ") + " " + it.one + " " + it.body).replace(/<[^>]+>/g, "") };
      items.push(rec);
      [it.k].concat(it.a || []).forEach(function (w) { index[w] = rec; });
    });
  });
  var q = dr.querySelector("input");
  q.addEventListener("input", function () {
    var s = q.value.trim();
    var shown = {};
    items.forEach(function (r) {
      var ok = !s || r.text.indexOf(s) >= 0;
      r.el.style.display = ok ? "" : "none";
      if (ok) shown[r.it.k] = 1;
      if (s && ok && r.it.k.indexOf(s) >= 0) r.el.open = true;
    });
    list.querySelectorAll("h4").forEach(function (h) {
      var n = h.nextElementSibling, any = false;
      while (n && n.tagName !== "H4") { if (n.style.display !== "none") any = true; n = n.nextElementSibling; }
      h.style.display = any ? "" : "none";
    });
  });
  dr.querySelector(".hdx-x").addEventListener("click", function () { api.close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && dr.classList.contains("open")) api.close(); });

  var api = {
    open: function (term) {
      dr.classList.add("open");
      if (term && index[term]) {
        var r = index[term];
        r.el.open = true;
        r.el.classList.add("hit");
        setTimeout(function () { r.el.classList.remove("hit"); }, 1600);
        r.el.scrollIntoView({ block: "center" });
      }
    },
    close: function () { dr.classList.remove("open"); },
    toggle: function () { dr.classList.contains("open") ? api.close() : api.open(); }
  };
  window.HD_EXPLAIN = api;

  // 画面の文字が用語と同じなら、マウスを乗せたときに一言を出す
  function clean(s) { return s.replace(/[\s　]+/g, "").replace(/^[◆📻✈⚓■●▶⤢]+/, "").replace(/[：:（(].*$/, ""); }
  function attach(root) {
    if (!root || !root.querySelectorAll) return;
    var els = root.querySelectorAll("button,label,span,b,td,th,h2,h3,h4,div,a,summary,option");
    for (var i = 0; i < els.length && i < 4000; i++) {
      var el = els[i];
      if (el.title || el.childElementCount > 1 || (el.closest && el.closest("#hdEx"))) continue;
      var t = (el.textContent || "");
      if (t.length > 24) continue;
      var r = index[clean(t)];
      if (r) el.title = r.it.one + " (see \"? Terms\" for more)";
    }
  }
  var pend = null;
  function boot() {
    document.body.appendChild(dr);
    attach(document.body);
    try {
      new MutationObserver(function () {
        if (pend) return;
        pend = setTimeout(function () { pend = null; attach(document.body); }, 700);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    // 帯（nav.js）が無いときだけ、左下に自前のボタンを出す
    setTimeout(function () {
      if (window.__hubNavExplainBtn) return;
      var b = document.createElement("button");
      b.id = "hdExBtn";
      b.type = "button";
      b.textContent = "? Terms";
      b.title = "What the words on this screen mean (explained for high school students)";
      b.addEventListener("click", function () { api.toggle(); });
      document.body.appendChild(b);
    }, 1800);
  }
  if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);
})();
