// 特集の記事のいちばん下に出す案内。TSUZUKI-20261231
// ・「次に読む」「人に教える」「疑問を送る」「続きを読む（SNS）」の4つ。日本語と英語。
// ・/pub/lang.js が、特集の記事（/tokushu/○○/ と /en/tokushu/○○/）、特集の一覧、入口（/ と /en/）で読み込む。新しい記事にも自動で出る。
// ・入口では、特集の見出しの下に「新しい特集」を3つ、いちばん下の説明の前に「疑問を送る」「続きを読む」を出す。一覧では、いちばん下に後ろの2つを出す。
// ・次に読む記事は、特集の一覧ページから、同じ話題の印が多い順に3つえらぶ。
// ・外の会社のプログラムは読み込まない。教えるボタンは、ただのリンク。押した記録も取らない。
// ・宣伝に使わない記事（NOSHARE）では「人に教える」を出さず、「次に読む」の候補にも入れない。
(function () {
  "use strict";
  var m = location.pathname.match(/^\/(en\/)?(?:tokushu\/(?:([^\/]+)\/)?)?(index\.html)?$/);
  if (!m || document.getElementById("hdTsuzuki")) return;
  var en = !!m[1], slug = m[2] || "", top = !slug && !/tokushu/.test(location.pathname), list = en ? "/en/tokushu/" : "/tokushu/";
  var NOSHARE = ["dollar-debt", "treasury-holders", "kakuseizai", "unicef", "kifu-keisan"];
  var T = en ? {
    next: "Read next", fresh: "New features", all: "See all features", tell: "Know someone who would like this?", copy: "Copy link", copied: "Copied",
    ask: "Is there something you have always wondered about?", askSub: "Send me your question. I will look for the data and may turn it into an article.", askBtn: "Send a question",
    follow: "Get the next article", followSub: "New articles are announced here. Follow whichever you use."
  } : {
    next: "次に読む", fresh: "新しい特集", all: "特集の一覧を見る", tell: "この記事を、だれかに教える", copy: "リンクをコピー", copied: "コピーしました",
    ask: "「これ、本当かな」と思うことはありますか", askSub: "あなたの疑問を、公開されているデータで調べます。次の記事になるかもしれません。", askBtn: "疑問を送る",
    follow: "次の記事を受け取る", followSub: "新しい記事は、ここでお知らせします。使っているものをえらんでください。"
  };
  var FOLLOW = [
    ["X", "https://x.com/NuraiNurao"], ["Threads", "https://www.threads.com/@radiojac"],
    ["Bluesky", "https://bsky.app/profile/hirodesk.bsky.social"], ["Facebook", "https://www.facebook.com/1538913859305266"],
    ["mixi2", "https://mixi.social/@hirodesk"], ["Pinterest", "https://www.pinterest.com/hirodesk/"]
  ];
  var CSS = ":host{all:initial;display:block}*{box-sizing:border-box}" +
    ".b{max-width:768px;margin:32px auto;padding:0 16px;font-family:'BIZ UDPGothic','Hiragino Sans','Noto Sans JP','Yu Gothic UI',Meiryo,system-ui,sans-serif;font-size:17px;line-height:1.7;color:#1f2733}" +
    ".in{background:#fff;border:1px solid #cfd6df;border-radius:14px;padding:8px 24px}" +
    "section{padding:20px 0;border-top:1px solid #e1e6ec}section:first-child{border-top:0}" +
    "h2{margin:0 0 8px;font-size:20px;line-height:1.5}p{margin:0 0 12px;color:#46515f;font-size:16px}" +
    "ul{list-style:none;margin:0;padding:0}.n li{border-bottom:1px solid #edf0f4}.n a{display:block;padding:12px 0;color:#12518f;font-weight:700;text-decoration:none}" +
    ".n a:hover{text-decoration:underline}.r{display:flex;flex-wrap:wrap;gap:10px}.all{display:inline-block;margin-top:12px;color:#12518f}" +
    ".r a,.r button{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border:1px solid #8fa0b3;border-radius:22px;background:#fff;color:#1f2733;font:inherit;font-size:16px;text-decoration:none;cursor:pointer}" +
    ".r a:hover,.r button:hover{background:#eef3f8}.r a.m{background:#12518f;border-color:#12518f;color:#fff;font-weight:700}.r a.m:hover{background:#0d3f70}" +
    "a:focus-visible,button:focus-visible{outline:3px solid #e08a00;outline-offset:2px}@media(max-width:480px){.in{padding:4px 16px}}@media print{.b{display:none}}";
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function link(text, href, cls) { var a = el("a", text, cls); a.href = href; if (/^https:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } return a; }
  function sec(title, sub) { var s = el("section"); s.appendChild(el("h2", title)); if (sub) s.appendChild(el("p", sub)); return s; }
  function row(s, items) { var d = el("div", "", "r"); items.forEach(function (i) { d.appendChild(i); }); s.appendChild(d); return s; }

  // 入口は、明るい・暗いの切り替えに合わせて、ページの色を使う
  var TOPCSS = ".b{max-width:none;margin:14px 0;padding:0;color:var(--text,#1f2733)}.in{background:var(--card,#fff);border-color:var(--line,#cfd6df)}h2{color:var(--head,#1f2733)}p{color:var(--sub,#46515f)}" +
    "section,.n li{border-color:var(--line,#e1e6ec)}.n a,.all{color:var(--head,#12518f)}.r a:not(.m){background:transparent;color:var(--head,#1f2733);border-color:var(--sub,#8fa0b3)}.r a:not(.m):hover{text-decoration:underline}";
  // 記事と一覧は、ページの地の色が暗いときだけ、暗い色にする
  var DARK = ".k{color:#e6eaf0}.k .in{background:#1d252c;border-color:#3a4650}.k p{color:#b4bec9}.k section,.k .n li{border-color:#34404a}.k .n a,.k .all{color:#8fcdf0}" +
    ".k .r a:not(.m),.k .r button{background:transparent;color:#e6eaf0;border-color:#7d8b98}.k .r a:not(.m):hover,.k .r button:hover{background:#2b3640}";
  function isDark() {
    for (var i = 0, e = [document.body, document.documentElement]; i < 2; i++) {
      var c = (getComputedStyle(e[i]).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 90;
    }
    return false;
  }
  function frame(id) {
    var host = el("div"); host.id = id; host.lang = en ? "en" : "ja";
    var root = host.attachShadow({ mode: "open" });
    root.appendChild(el("style", CSS + (top ? TOPCSS : DARK)));
    var box = el("div", "", "b"), inn = el("div", "", "in"); box.appendChild(inn); root.appendChild(box);
    if (!top) {
      var paint = function () { box.classList.toggle("k", isDark()); };
      paint();
      if (window.matchMedia) { var mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", function () { setTimeout(paint, 50); }); }
      new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    }
    return { host: host, inn: inn };
  }
  function askFollow(inn) {
    inn.appendChild(row(sec(T.ask, T.askSub), [link(T.askBtn, en ? "/en/contact/" : "/contact/", "m")]));
    inn.appendChild(row(sec(T.follow, T.followSub), FOLLOW.map(function (f) { return link(f[0], f[1]); })));
  }

  function build() {
    var f = frame("hdTsuzuki"), host = f.host, inn = f.inn, share = slug && NOSHARE.indexOf(slug) < 0;
    if (!slug && !top) {
      askFollow(inn);
      var ft = document.querySelectorAll("footer"), fl = ft[ft.length - 1];
      if (fl) fl.parentNode.insertBefore(host, fl); else document.body.appendChild(host);
      return;
    }
    if (top) {
      var tb = document.getElementById("tokushubar"), ff = document.getElementById("foot");
      if (ff) { var g = frame("hdTsuzukiF"); askFollow(g.inn); ff.parentNode.insertBefore(g.host, ff); }
      if (!tb) return;
      tb.parentNode.insertBefore(host, tb.nextSibling);
    }

    var nx = sec(top ? T.fresh : T.next), ul = el("ul", "", "n"); nx.appendChild(ul); nx.appendChild(link(T.all, list, "all")); inn.appendChild(nx);
    fetch(list).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
      var cards = [].slice.call(new DOMParser().parseFromString(h, "text/html").querySelectorAll("a.card")).map(function (c, i) {
        var t = c.querySelector(".t"), s = (c.getAttribute("href") || "").replace(/\/+$/, "").split("/").pop();
        return { s: s, t: t ? t.textContent.trim() : "", i: i, g: [].map.call(c.querySelectorAll(".tag"), function (x) { return x.textContent.trim(); }) };
      });
      var me = cards.filter(function (c) { return c.s === slug; })[0], tags = me ? me.g : [];
      cards.filter(function (c) { return c.t && /^[\w-]+$/.test(c.s) && c.s !== slug && NOSHARE.indexOf(c.s) < 0; })
        .map(function (c) { c.n = c.g.filter(function (g) { return tags.indexOf(g) >= 0; }).length; return c; })
        .sort(function (a, b) { return b.n - a.n || a.i - b.i; }).slice(0, 3)
        .forEach(function (c) { var li = el("li"); li.appendChild(link(c.t, list + c.s + "/")); ul.appendChild(li); });
    }).catch(function () { });

    if (share) {
      var can = document.querySelector('link[rel="canonical"]'), og = document.querySelector('meta[property="og:title"]');
      var url = can ? can.href : location.origin + location.pathname, title = og ? og.content : document.title;
      var u = encodeURIComponent(url), t = encodeURIComponent(title), both = encodeURIComponent(title + "\n" + url);
      var cp = el("button", T.copy); cp.type = "button";
      cp.addEventListener("click", function () {
        if (!navigator.clipboard) { window.prompt(T.copy, url); return; }
        navigator.clipboard.writeText(url).then(function () { cp.textContent = T.copied; setTimeout(function () { cp.textContent = T.copy; }, 2500); }, function () { window.prompt(T.copy, url); });
      });
      inn.appendChild(row(sec(T.tell), [
        link("LINE", "https://social-plugins.line.me/lineit/share?url=" + u), link("X", "https://x.com/intent/post?text=" + t + "&url=" + u),
        link("Threads", "https://www.threads.com/intent/post?text=" + both), link("Bluesky", "https://bsky.app/intent/compose?text=" + both),
        link("Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + u), cp
      ]));
    }
    if (top) return;
    askFollow(inn);

    var backs = document.querySelectorAll(".back,.hd-back.bottom"), foots = document.querySelectorAll("footer");
    var last = backs[backs.length - 1], foot = foots[foots.length - 1], at = null;
    if (last && !last.closest("header") && last.getBoundingClientRect().top + window.pageYOffset > document.documentElement.scrollHeight * 0.6) at = last;
    if (foot && (!at || (foot.compareDocumentPosition(at) & 4))) at = foot;
    if (at) at.parentNode.insertBefore(host, at); else document.body.appendChild(host);
  }
  if (document.readyState === "complete") build(); else window.addEventListener("load", build);
})();
