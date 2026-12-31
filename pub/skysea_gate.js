// 入口の「空と海」の地図（日本語 / と英語 /en/ の両方で同じファイルを使う）。SKYSEA-GATE-20261226
// ・作り方：サーバー workspace/_irig_work_20261226/build_gate.py（地図の公開用の写しから、位置と時刻を読んで作る。手で直さない）
// ・言葉はアドレスで決める（/en/ で始まるページは英語）。入口の HTML には <div id="skyseaGate"></div> とこのファイルの1行だけを入れる
// ・見られるものは、公開用の地図に入っている層だけを書く（船・世界の飛行機・近鉄は書かない）
(function () {
  "use strict";
  var D = {"v":"202612262110","ja_at":"2026年12月26日 21:10","en_at":"December 26, 2026, 21:10","n":{"air":188,"rail":877,"bus":153,"lm":25,"eq":19,"vol":5},"pc":{"w":1000,"h":455,"k":1.0,"air":[[482.6,240.5,279],[487.3,287.3,71],[502.4,267.1,257],[507.5,300.2,226],[514.9,258.8,75],[521.3,282.0,74],[522.5,236.4,269],[528.9,264.6,252],[536.4,280.9,242],[539.4,235.0,268],[543.5,256.4,258],[550.2,287.2,237],[554.7,271.3,243],[558.5,196.8,247],[559.9,256.1,256],[563.5,218.4,241],[569.8,237.3,271],[571.4,303.2,51],[572.0,285.5,84],[574.4,266.7,191],[583.7,201.1,233],[585.5,293.5,56],[586.2,246.7,259],[597.7,281.4,67],[603.8,236.1,232],[608.7,251.6,253],[613.6,283.6,56],[617.6,187.8,31],[618.8,230.7,243],[622.2,268.2,52],[623.9,252.6,268],[626.2,215.7,229],[632.9,238.9,273],[636.1,203.7,3],[643.7,219.7,150],[649.2,259.1,64],[649.5,239.8,114]],"eq":[[621.4,194.4,"#4f9de0"],[642.9,236.8,"#2fae6e"],[483.9,335.3,"#2fae6e"],[482.1,273.8,"#4f9de0"],[469.6,314.3,"#d9b400"],[464.3,314.3,"#4f9de0"],[625.0,247.7,"#d9b400"],[632.1,232.3,"#2fae6e"],[662.5,185.3,"#4f9de0"],[651.8,260.8,"#2fae6e"],[498.2,288.8,"#2fae6e"],[667.9,183.1,"#4f9de0"],[671.4,150.9,"#4f9de0"],[623.2,247.7,"#4f9de0"],[466.1,310.1,"#4f9de0"],[650.0,221.3,"#4f9de0"],[446.4,374.6,"#4f9de0"],[446.4,374.6,"#4f9de0"],[623.2,212.4,"#4f9de0"]],"vol":[[467.1,329.2,"#ff5252"],[460.8,345.9,"#ffb300"],[450.2,369.7,"#ffb300"],[475.1,302.0,"#ffb300"],[471.2,322.6,"#ffb300"]],"lines":["629.5 240.7L751.8 258.6","573.8 254.4L644.6 356.1","554.1 263.2L519.6 176.2","671.4 150.9L769.6 62.7","467.1 329.2L533.9 390.9"]},"sp":{"w":1000,"h":1156,"k":2.5,"air":[[269.3,619.5,279],[281.3,738.7,71],[319.8,687.2,257],[332.6,771.6,226],[351.5,666.0,75],[368.0,725.3,74],[370.9,609.1,269],[387.2,680.7,252],[405.3,731.6,38],[414.0,605.3,268],[424.3,659.9,258],[429.3,702.7,78],[444.6,766.3,83],[462.7,508.1,247],[466.1,659.3,256],[471.9,709.8,62],[475.4,563.1,241],[491.4,611.3,271],[495.4,779.3,51],[503.1,686.3,191],[526.7,519.1,233],[531.3,754.5,56],[533.0,635.3,259],[562.2,723.7,67],[578.0,608.2,232],[590.4,647.7,253],[602.8,729.3,56],[612.9,485.1,31],[616.1,594.4,243],[624.6,690.1,52],[629.0,650.3,268],[634.8,556.2,229],[651.9,615.4,273],[660.1,525.7,3],[679.4,566.5,150],[693.5,666.7,64],[694.2,617.7,114]],"eq":[[622.7,502.0,"#4f9de0"],[677.3,609.9,"#2fae6e"],[272.7,861.1,"#2fae6e"],[268.2,704.3,"#4f9de0"],[236.4,807.6,"#d9b400"],[222.7,807.6,"#4f9de0"],[631.8,637.9,"#d9b400"],[650.0,598.7,"#2fae6e"],[727.3,478.9,"#4f9de0"],[700.0,671.2,"#2fae6e"],[309.1,742.6,"#2fae6e"],[740.9,473.1,"#4f9de0"],[750.0,391.2,"#4f9de0"],[627.3,637.9,"#4f9de0"],[227.3,796.8,"#4f9de0"],[695.5,570.4,"#4f9de0"],[177.3,961.2,"#4f9de0"],[177.3,961.2,"#4f9de0"],[627.3,547.7,"#4f9de0"]],"vol":[[229.9,845.5,"#ff5252"],[213.9,888.0,"#ffb300"],[187.0,948.7,"#ffb300"],[250.2,776.1,"#ffb300"],[240.3,828.6,"#ffb300"]],"lines":["643.2 620.0L822.7 737.2","501.4 654.9L618.2 935.0","451.4 677.3L263.6 530.6","750.0 391.2L840.9 90.5","229.9 845.5L336.4 1018.3"]},"pins":[{"k":"air","img":"plane.webp","q":"?lat=36.5&lon=138&z=5.6","w":104,"mw":74,"pc":[82.32,35.71],"sp":[86.82,42.92]},{"k":"rail","img":"tram.webp","q":"?lat=35.735&lon=139.745&z=12","w":112,"mw":74,"pc":[75.18,56.84],"sp":[82.27,63.77]},{"k":"bus","img":"bus.webp","q":"?lat=35.0935&lon=136.6318&z=12.5","w":118,"mw":78,"pc":[64.46,78.26],"sp":[61.82,80.89]},{"k":"lm","img":"osaka.webp","q":"?lat=34.687&lon=135.526&z=13","w":92,"mw":52,"pc":[51.96,38.73],"sp":[26.36,45.9]},{"k":"eq","q":"?lat=36.5&lon=138&z=5.6#bousai","w":0,"mw":0,"pc":[76.96,13.78],"sp":[84.09,7.83]},{"k":"vol","q":"?lat=31.9&lon=130.7&z=7#bousai","w":0,"mw":0,"pc":[53.39,85.92],"sp":[33.64,88.09]}],"deco":[{"img":"fuji.webp","w":58,"mw":44,"pc":[61.12,54.64],"sp":[59.68,55.37]},{"img":"torii.webp","w":34,"mw":26,"pc":[49.68,59.7],"sp":[30.55,60.45]},{"img":"clock.webp","w":44,"mw":34,"pc":[65.8,15.61],"sp":[71.59,16.22]},{"img":"shuri.webp","w":44,"mw":34,"pc":[41.46,94.77],"sp":[10.45,95.18]}]};
  var box = document.getElementById("skyseaGate"); if (!box || !D) return;
  var C = window.SKYSEA_GATE || {}, EN = C.en != null ? C.en : /^\/en(\/|$)/.test(location.pathname);
  var IMG = C.img || "/img/skysea_gate/", GO = C.go || (EN ? "/en/skysea/" : "/skysea/");
  var JP = "?lat=36.5&lon=138&z=5.6";   // 入り口の絵と同じ、日本全体から始める
  // GATEBTN-20261231 札はボタンの形にし、押すとその種類だけの地図へ（地図の側は skysea/skysea_only.js）。名所の絵と題名の札も押せる。サーバーで作り直すときも、ここを残す
  var Z = window.innerWidth < 600 ? 4.9 : 5.6, ALLJ = "lat=36&lon=137&z=" + Z;
  var Q = { air: "?show=air&" + ALLJ, rail: "?show=rail&lat=35.735&lon=139.745&z=12", bus: "?show=bus&lat=35.0935&lon=136.6318&z=12.5", lm: "?show=lm&" + ALLJ, eq: "?show=eq&" + ALLJ, vol: "?show=vol&lat=31.4&lon=130.5&z=" + (window.innerWidth < 600 ? 6.6 : 7) };
  var DQ = { "fuji.webp": ["35.36083&lon=138.7275&z=11", "富士山", "Mount Fuji"], "torii.webp": ["34.2972&lon=132.3187&z=13", "嚴島神社の大鳥居", "Itsukushima Shrine torii gate"], "clock.webp": ["43.06253&lon=141.35361&z=14", "札幌市時計台", "Sapporo Clock Tower"], "shuri.webp": ["26.217&lon=127.71937&z=14", "首里城", "Shuri Castle"] };
  var V = "?v=" + D.v;
  var T = EN ? {
    name: "Sky and Sea", kick: "Explore the map", lead: "Planes, trains, buses, quakes, volcanoes and castles on one map.",
    go: "Open the map", more: "You can also see rain clouds, hospitals, wildlife, sea borders, disaster risk and more.",
    aria: "Open the map “Sky and Sea”",
    when: "Marks and numbers on this map are from " + D.en_at + " (Japan time). Overlapping plane marks are thinned out.",
    src: "Sources: aircraft ADSB.lol (ODbL); trains Tokyo Metropolitan Bureau of Transportation and others; buses Mie Kotsu and others; earthquakes and volcanoes (alert level 2 or higher) Japan Meteorological Agency website, processed; terrain Terrain Tiles. Full sources are inside the map. Pictures were made with AI.",
    air: ["Planes", D.n.air + " near Japan"], rail: ["Trains", D.n.rail + " worldwide"], bus: ["Buses", D.n.bus + " in Japan"], lm: ["Castles and sights", D.n.lm + " places"],
    eq: ["Earthquakes", D.n.eq + " in 3 days"], vol: ["Volcanoes", D.n.vol + " on alert"]
  } : {
    name: "空と海", kick: "地図で見る", lead: "飛行機、電車、バス、地震、火山、お城。ぜんぶ1枚の地図で見られます。",
    go: "地図をひらく", more: "ほかに、雨雲、病院、生き物、海の境目、災害の危険なども見られます。",
    aria: "地図「空と海」をひらく",
    when: "地図の印と数は、" + D.ja_at + "のものです。重なる飛行機の印は、少なくしています。",
    src: "出典：飛行機 ADSB.lol（ODbL）／電車 東京都交通局ほか／バス 三重交通ほか／地震と火山（噴火警戒レベル2以上） 気象庁ホームページ（加工して利用）／地形 Terrain Tiles。くわしい出典は地図の中にあります。乗りものと名所の絵はAIで作りました。",
    air: ["飛行機", D.n.air + "機"], rail: ["電車", "日本と外国 " + D.n.rail + "本"], bus: ["バス", D.n.bus + "台"], lm: ["お城と名所", D.n.lm + "か所"],
    eq: ["地震", "3日間に " + D.n.eq + "回"], vol: ["火山", "警戒中 " + D.n.vol + "つ"]
  };
  var css = "#skyseaGate{margin:14px 0 4px;font-family:\"Noto Sans JP\",\"Yu Gothic UI\",\"Hiragino Sans\",\"Meiryo\",system-ui,sans-serif}" +
    "#skyseaGate *{box-sizing:border-box}" +
    ".sg{position:relative;border-radius:16px;overflow:hidden;background:var(--card);border:1px solid var(--line);box-shadow:0 3px 14px rgba(20,50,90,.22)}" +
    ".sg-m{position:relative;aspect-ratio:" + D.pc.w + "/" + D.pc.h + ";overflow:hidden;background:#154285}" +
    ".sg-m>picture>img{position:absolute;inset:0;width:100%;height:100%;display:block}" +
    ".sg-m>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.sg-sp{display:none}" +
    ".sg-all{position:absolute;inset:0;z-index:1}" +
    ".sg-p{position:absolute;z-index:3;left:var(--x);top:var(--y);transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;text-decoration:none;min-width:48px;min-height:44px;justify-content:center;transition:transform .15s}" +
    ".sg-p img{display:block;width:var(--w);height:auto;filter:drop-shadow(0 3px 4px rgba(0,20,50,.55))}" +
    ".sg-p b{display:block;margin-top:3px;padding:3px 11px 4px;border-radius:12px;background:#fff;color:#12283d;border:2px solid #BC4F08;font-size:16px;font-weight:800;line-height:1.25;text-align:center;white-space:nowrap;box-shadow:0 3px 0 #BC4F08,0 6px 10px rgba(0,20,50,.45)}" +
    ".sg-p b i{font-style:normal;color:#BC4F08;margin-left:4px}.sg-p:active b{transform:translateY(3px);box-shadow:0 0 0 #BC4F08;background:#FFE9D6}.sg-p,.sg-d,.sg-hl{-webkit-tap-highlight-color:rgba(188,79,8,.25);touch-action:manipulation}" +
    ".sg-p b small{display:block;font-size:12.5px;font-weight:600;color:#33475a}" +
    ".sg-p:hover{transform:translate(-50%,-50%) scale(1.06)}.sg-p:focus-visible,.sg-all:focus-visible,.sg-go:focus-visible{outline:3px solid #FFD25E;outline-offset:2px}" +
    ".sg-d{position:absolute;z-index:2;left:var(--x);top:var(--y);width:var(--w);transform:translate(-50%,-62%);display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;filter:drop-shadow(0 2px 3px rgba(0,20,50,.5))}.sg-d img{display:block;width:var(--w);height:auto}.sg-d:hover img{transform:scale(1.08)}.sg-d:focus-visible,.sg-hl:focus-visible{outline:3px solid #FFD25E;outline-offset:2px}.sg-h{position:relative}.sg-hl{position:absolute;inset:0;border-radius:12px}" +
    ".sg-t{position:absolute;z-index:4;left:26px;top:50%;transform:translateY(-50%);width:35%;max-width:410px;padding:20px 24px 22px;border-radius:14px;background:rgba(255,255,255,.93);color:#12283d;box-shadow:0 4px 18px rgba(0,20,50,.35)}" +
    ".sg-k{font-size:14px;font-weight:700;color:#A5470A}.sg-n{margin:0;font-size:44px;font-weight:800;line-height:1.2;letter-spacing:.02em;color:#0F2A47}" +
    ".sg-l{margin:8px 0 0;font-size:17px;font-weight:600;line-height:1.65}.sg-o{margin:8px 0 0;font-size:14.5px;line-height:1.65;color:#2F4356}" +
    ".sg-go{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:16px;min-height:54px;padding:10px 20px;border-radius:12px;background:#BC4F08;color:#fff;font-size:19px;font-weight:800;text-decoration:none;box-shadow:0 2px 0 #7d3303;transition:background .15s}.sg-go:hover{background:#9f4205}.sg-go i{font-style:normal;font-size:24px;line-height:1}" +
    ".sg-f{padding:8px 16px 10px;font-size:12.5px;line-height:1.6;color:var(--text)}.sg-f summary{cursor:pointer;display:inline-block;padding:2px 0;text-decoration:underline;text-underline-offset:3px}.sg-f details{display:inline}.sg-f details p{margin:2px 0 0}" +
    ".sg-eq{transform-box:fill-box;transform-origin:center;animation:sgp 2.6s ease-out infinite}@keyframes sgp{0%{transform:scale(.6);opacity:.95}100%{transform:scale(1.9);opacity:0}}@media (prefers-reduced-motion:reduce){.sg-eq{animation:none;opacity:.6}}" +
    ".sg-word{word-break:auto-phrase;line-break:strict}" +
    "[data-theme=dark] .sg-m>picture>img{filter:brightness(.78) saturate(.9)}[data-theme=dark] .sg-t{background:rgba(20,30,45,.94);color:#F0F2F5}[data-theme=dark] .sg-n{color:#fff}[data-theme=dark] .sg-k{color:#FFB26B}[data-theme=dark] .sg-o{color:#C9D3DE}[data-theme=dark] .sg-p b{background:#141E2D;color:#F5F7FA;border-color:#FF9A4D;box-shadow:0 3px 0 #FF9A4D,0 6px 10px rgba(0,0,0,.5)}[data-theme=dark] .sg-p b i{color:#FFB26B}[data-theme=dark] .sg-p:active b{background:#3A2A1C}[data-theme=dark] .sg-p b small{color:#C9D3DE}" +
    "@media (max-width:1000px){" + ".sg-pc{display:none}.sg-sp{display:block}.sg-m{aspect-ratio:" + D.sp.w + "/" + D.sp.h + "}" +
    ".sg-p{left:var(--mx);top:var(--my)}.sg-p img{width:var(--mw)}.sg-d{left:var(--mx);top:var(--my);width:var(--mw)}.sg-d img{width:var(--mw)}.sg-p b{font-size:14px;padding:2px 8px 3px;border-radius:10px;margin-top:1px}.sg-p b small{font-size:12px}" +
    "}" +
    "@media (min-width:641px) and (max-width:1000px){.sg{display:grid;grid-template-columns:minmax(350px,52%) 1fr}.sg-f{grid-column:1/3}.sg-t{position:static;transform:none;width:auto;max-width:none;border-radius:0;box-shadow:none;background:none!important;color:var(--head);display:flex;flex-direction:column;justify-content:center;padding:16px 22px}.sg-n{color:var(--head);font-size:40px}.sg-k{color:var(--head)}.sg-o{color:var(--text)}}" +
    "@media (max-width:640px){#skyseaGate{margin:10px 0 4px}" +
    ".sg-t{display:contents}.sg-h{position:absolute;z-index:4;left:8px;top:8px;width:52%;padding:8px 11px 9px;border-radius:12px;background:rgba(255,255,255,.93);box-shadow:0 2px 8px rgba(0,20,50,.35)}[data-theme=dark] .sg-h{background:rgba(20,30,45,.94)}" +
    ".sg-k{font-size:12.5px;line-height:1.3}.sg-n{font-size:29px;line-height:1.2}.sg-n{white-space:nowrap}.sg-en .sg-n{font-size:clamp(20px,6.4vw,26px)}.sg-l{margin-top:3px;font-size:13.5px;line-height:1.5;color:#12283d}[data-theme=dark] .sg-l{color:#F0F2F5}" +
    ".sg-go{margin:10px 12px 0;font-size:18px}.sg-o{margin:8px 14px 0;font-size:14px;color:var(--text)}[data-theme=dark] .sg-o{color:var(--text)}.sg-f{padding:4px 14px 10px}}" +
    "@media (max-width:379px){.sg-p b{font-size:13px;padding:2px 6px 3px}.sg-p img{width:calc(var(--mw)*.9)}.sg-l{font-size:13px}.sg-h{padding:7px 9px}}";
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function url(q) { return esc(GO + (q || "")); }
  function pos(p) { return "--x:" + p.pc[0] + "%;--y:" + p.pc[1] + "%;--w:" + p.w + "px;--mx:" + p.sp[0] + "%;--my:" + p.sp[1] + "%;--mw:" + p.mw + "px"; }
  function svg(L, cls) {   // 本物の位置の印：飛行機（向きつき）・地震（丸）・火山（三角）・引き出し線
    var s = "", k = L.k;
    L.lines.forEach(function (l) { s += '<path d="M' + l + '" fill="none" stroke="#06203c" stroke-opacity=".55" stroke-width="' + 4.2 * k + '"/><path d="M' + l + '" fill="none" stroke="#fff" stroke-width="' + 2 * k + '"/>'; });
    L.eq.forEach(function (q, i) { s += '<circle class="sg-eq" style="animation-delay:' + (-(i * 0.37) % 2.6).toFixed(2) + 's" cx="' + q[0] + '" cy="' + q[1] + '" r="' + 9 * k + '" fill="none" stroke="' + q[2] + '" stroke-width="' + 2.4 * k + '"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + 5 * k + '" fill="' + q[2] + '" stroke="#fff" stroke-width="' + 1.4 * k + '"/>'; });
    L.vol.forEach(function (q) { var r = 8 * k; s += '<path d="M' + q[0] + " " + (q[1] - r) + "L" + (q[0] + r) + " " + (q[1] + r * .75) + "H" + (q[0] - r) + 'Z" fill="' + q[2] + '" stroke="#fff" stroke-width="' + 1.6 * k + '" stroke-linejoin="round"/>'; });
    L.air.forEach(function (a) { s += '<path transform="translate(' + a[0] + " " + a[1] + ") rotate(" + a[2] + ") scale(" + .62 * k + ')" d="M0-10C1.3-10 1.8-7.500 1.800-4.500L10 2.500V5L1.800 2.500V7L4.500 9V11L0 9.700-4.500 11V9L-1.800 7V2.500L-10 5V2.500L-1.800-4.500C-1.800-7.500-1.300-10 0-10Z" fill="#fff" stroke="#0a2340" stroke-width="1.500" stroke-linejoin="round"/>'; });
    return '<svg class="' + cls + '" viewBox="0 0 ' + L.w + " " + L.h + '" aria-hidden="true">' + s + "</svg>";
  }
  var h = '<section class="sg' + (EN ? " sg-en" : "") + '" lang="' + (EN ? "en" : "ja") + '" aria-label="' + esc(T.name) + '"><div class="sg-m">' +
    '<picture><source media="(max-width:1000px)" srcset="' + IMG + "map_sp.jpg" + V + '"><img src="' + IMG + "map_pc.jpg" + V + '" alt=""></picture>' + svg(D.pc, "sg-pc") + svg(D.sp, "sg-sp") +
    '<a class="sg-all" href="' + url(JP) + '" aria-label="' + esc(T.aria) + '" tabindex="-1"></a>';
  D.deco.forEach(function (p) { var d = DQ[p.img], im = '<img src="' + IMG + p.img + V + '" alt="">'; h += d ? '<a class="sg-d" href="' + url("?show=lm&lat=" + d[0]) + '" aria-label="' + esc(EN ? d[2] : d[1]) + '" style="' + pos(p) + '">' + im + "</a>" : '<span class="sg-d" style="' + pos(p) + '">' + im + "</span>"; });
  D.pins.forEach(function (p) { h += '<a class="sg-p" href="' + url(Q[p.k] || p.q) + '" style="' + pos(p) + '">' + (p.img ? '<img src="' + IMG + p.img + V + '" alt="">' : "") + "<b>" + esc(T[p.k][0]) + '<i aria-hidden="true">›</i><small>' + esc(T[p.k][1]) + "</small></b></a>"; });
  h += '</div><div class="sg-t"><div class="sg-h sg-word"><div class="sg-k">' + esc(T.kick) + '</div><h2 class="sg-n">' + esc(T.name) + '</h2><p class="sg-l">' + esc(T.lead) + '</p><a class="sg-hl" href="' + url(JP) + '" aria-label="' + esc(T.aria) + '" tabindex="-1"></a></div>' +
    '<a class="sg-go" href="' + url(JP) + '">' + esc(T.go) + '<i aria-hidden="true">›</i></a><p class="sg-o sg-word">' + esc(T.more) + "</p></div>" +
    '<div class="sg-f">' + esc(T.when) + " <details><summary>" + (EN ? "Sources" : "出典") + "</summary><p>" + esc(T.src) + "</p></details></div></section>";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  box.innerHTML = h;
  // 英語の入口では、下の「Sky and Sea」の扉も英語の地図へ（英語のページを毎朝組み立て直しても、日本語の地図へ行かないように）
  function doorEn() { var d = document.querySelectorAll("a.door[data-href]"); for (var i = 0; i < d.length; i++) if (/^\/?skysea\/$/.test(d[i].getAttribute("data-href"))) { d[i].setAttribute("data-href", GO); if (d[i].hasAttribute("href")) d[i].href = GO; } }
  if (EN) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", doorEn); else doorEn(); }
  function fit() {   // 札が地図のはしで切れないように、はみ出す分だけ内がわへ寄せる
    var m = box.querySelector(".sg-m").getBoundingClientRect(), a = box.querySelectorAll(".sg-p");
    for (var i = 0; i < a.length; i++) { a[i].style.marginLeft = "0"; var r = a[i].getBoundingClientRect(), d = Math.min(0, m.right - 5 - r.right) || Math.max(0, m.left + 5 - r.left); if (d) a[i].style.marginLeft = Math.round(d) + "px"; }
  }
  fit(); window.addEventListener("resize", fit); window.addEventListener("load", fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
