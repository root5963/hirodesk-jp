//   1 スクロールさせない（画面の上から下までに収める。入りきらない分は「ほか◯件」）
//   2 上から下へ1つを1行で。下まで来たら右の列へ続ける
//   3 種類別に分ける（見出しの行に、いまの結論を1行）
//   4 折りたたみ式（見出しを押すと開く。開くのは1度に1つ）
//   5 優しく作る（パッと見て分かる量だけ）
// 使い方：var f = SkyFold.make({ id, title, color, sections: function () { return [{ k, t, sum, body: function (fit) { return html; } }] }, onAct, onClose, open })
//   body(fit) の fit(行の数, 上に使う高さ) → { rows, cols, max }。一覧は SkyFold.list(行のhtmlの配列, fit, ほかの件数の文) で作る
(function () {
  "use strict";
  if (window.SkyFold) return;
  var ROW = 27, COLW = 268, TOP = 58, ALL = [];
  function css() {
    if (document.getElementById("sfCss")) return;
    var s = document.createElement("style"); s.id = "sfCss";
    s.textContent =
      ".sf-box{position:fixed;left:10px;top:" + TOP + "px;z-index:2147482100;box-sizing:border-box;max-width:calc(100vw - 20px);overflow:hidden;" +
      "font:15px 'Yu Gothic UI','Hiragino Sans',sans-serif;line-height:1.4;color:#eaf2ff;background:rgba(14,22,32,.97);border:1px solid var(--sfc,#c9821f);border-radius:14px;padding:10px 12px;box-shadow:0 6px 22px rgba(0,0,0,.45)}" +
      ".sf-top{display:flex;align-items:center;gap:8px;margin-bottom:6px}.sf-top b{font-size:17px;white-space:nowrap}.sf-top span{flex:1}" +
      ".sf-btn{all:unset;cursor:pointer;font-weight:600;font-size:13px;padding:5px 11px;border-radius:9px;background:#1c2630;color:#dfe7ee;border:1px solid #3a4654;white-space:nowrap}.sf-btn:hover{background:#27343f}" +
      ".sf-btn.on{background:#3a2c12;border-color:#ffb74d;color:#ffd58a}" +
      ".sf-sec{display:flex;align-items:center;gap:8px;height:34px;padding:0 8px;margin-top:4px;border-radius:9px;background:#17212c;border:1px solid #2b3a49;cursor:pointer;white-space:nowrap;min-width:300px}" +
      ".sf-sec:hover{border-color:var(--sfc,#c9821f)}.sf-sec.open{background:#22303f;border-color:var(--sfc,#c9821f)}" +
      ".sf-sec i{font-style:normal;color:var(--sfc,#c9821f);width:14px}.sf-sec b{font-size:15px}.sf-sec em{font-style:normal;flex:1;text-align:right;font-size:13.5px;color:#c9d6e3;overflow:hidden;text-overflow:ellipsis}" +
      ".sf-body{padding:8px 4px 4px 4px}" +
      ".sf-list{display:grid;grid-auto-flow:column;grid-auto-columns:" + COLW + "px;column-gap:14px}" +
      ".sf-row{height:" + ROW + "px;line-height:" + ROW + "px;display:flex;gap:6px;align-items:center;white-space:nowrap;overflow:hidden;font-size:14px;border-bottom:1px solid #223041;cursor:pointer}" +
      ".sf-row:hover{background:#1d2a38}.sf-row .n{flex:1;overflow:hidden;text-overflow:ellipsis}.sf-row .g{flex:none;color:#9fb0c3;font-size:12.5px}" +
      ".sf-row .c{flex:none;min-width:46px;text-align:center;border-radius:5px;padding:0 4px;font-weight:700;font-size:12px;color:#fff;line-height:19px;height:19px}" +
      ".sf-row.more{cursor:default;color:#9fb0c3;border-bottom:0}" +
      ".sf-note{font-size:12.5px;line-height:1.5;color:#9fb0c3;margin-top:6px;max-width:" + (COLW * 2 + 14) + "px}.sf-note a{color:#7fb7ff}" +
      ".sf-line{height:" + ROW + "px;line-height:" + ROW + "px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;max-width:" + (COLW * 2 + 14) + "px}" +
      ".sf-in{all:unset;box-sizing:border-box;width:" + COLW + "px;height:32px;padding:0 10px;border-radius:9px;background:#0e151c;border:1px solid #3a4654;color:#fff;font-size:15px}.sf-in:focus{border-color:#6ea8fe}" +
      "@media(max-width:600px){.sf-sec{min-width:0}.sf-list{grid-auto-columns:calc(100vw - 50px)}}";
    document.head.appendChild(s);
  }
  // 一覧に使える行と列の数。used＝箱の中で一覧のほかに使う高さ（見出しなど）
  function fit(used) {
    var h = window.innerHeight - TOP - 22 - (used || 0), w = window.innerWidth - 44;
    var rows = Math.max(3, Math.floor(h / ROW)), cols = Math.max(1, Math.min(3, Math.floor((w + 14) / (COLW + 14))));
    return { rows: rows, cols: cols, max: rows * cols };
  }
  // 行の配列を「上から下→右の列」に並べる。入りきらない分は最後の1行を「ほか◯件」にする
  function list(rows, f, moreText) {
    var n = rows.length, show = rows;
    if (n > f.max) show = rows.slice(0, f.max - 1).concat(["<div class='sf-row more'>ほか " + (n - f.max + 1) + " 件" + (moreText || "") + "</div>"]);
    var r = Math.min(f.rows, Math.max(1, show.length));
    return "<div class='sf-list' style='grid-template-rows:repeat(" + r + "," + ROW + "px)'>" + show.join("") + "</div>";
  }
  function make(o) {
    css();
    var box = document.createElement("div"), open = o.open || null, shown = false;
    box.className = "sf-box"; box.id = o.id; box.style.setProperty("--sfc", o.color || "#c9821f"); box.style.display = "none";
    function paint() {
      box.style.display = shown ? "block" : "none";
      if (!shown) return;
      var S = o.sections() || [], e = window.SkyCore.esc;
      var h = "<div class='sf-top'><b>" + o.title + "</b><span></span>" + (o.tools ? o.tools() : "") + "<button type='button' class='sf-btn' data-sf='close'>閉じる</button></div>";
      // 見出しの行（＋開いている1つの中身）。used＝一覧のほかに使う高さ
      var used = 50 + S.length * 38 + 12;
      S.forEach(function (s) {
        var op = s.k === open;
        h += "<div class='sf-sec" + (op ? " open" : "") + "' data-sf='sec' data-k='" + s.k + "' title='押すと" + (op ? "閉じます" : "開きます") + "'><i>" + (op ? "▾" : "▸") + "</i><b>" + s.t + "</b><em>" + e(s.sum || "") + "</em></div>";
        if (op) h += "<div class='sf-body'>" + s.body(function (extra) { return fit(used + 12 + (extra || 0)); }) + "</div>";
      });
      box.innerHTML = h;
    }
    box.addEventListener("click", function (ev) {
      var t = ev.target;
      while (t && t !== box && !(t.getAttribute && (t.getAttribute("data-sf") || t.getAttribute("data-a")))) t = t.parentNode;
      if (!t || t === box) return;
      var sf = t.getAttribute("data-sf");
      if (sf === "close") { shown = false; paint(); if (o.onClose) o.onClose(); return; }
      if (sf === "sec") { var k = t.getAttribute("data-k"); open = open === k ? null : k; if (o.onOpen) o.onOpen(open); paint(); return; }
      if (o.onAct) o.onAct(t.getAttribute("data-a"), t, ev);
    });
    ["wheel", "mousedown", "touchstart", "pointerdown", "dblclick", "keydown"].forEach(function (n) { box.addEventListener(n, function (ev) { ev.stopPropagation(); }, { passive: true }); });   // 箱の上の操作で地図が動かないように
    document.body.appendChild(box);
    window.addEventListener("resize", function () { if (shown) paint(); });
    // 同じ場所（左上）に出るので、1つ開いたら、ほかの箱は閉じる
    var me = { close: function () { if (shown) { shown = false; paint(); if (o.onClose) o.onClose(); } } };
    ALL.push(me);
    return { box: box, paint: paint, show: function (v) { if (v && !shown) ALL.forEach(function (x) { if (x !== me) x.close(); }); shown = !!v; paint(); }, shown: function () { return shown; }, open: function (k) { if (k !== undefined) { open = k; paint(); } return open; },
      // 無人の確認用：箱が画面の中に収まっているか・送り（スクロール）が出ていないか
      check: function () { var r = box.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), win: [window.innerWidth, window.innerHeight], inside: r.bottom <= window.innerHeight && r.right <= window.innerWidth, scroll: box.scrollHeight > box.clientHeight + 1 }; } };
  }
  window.SkyFold = { make: make, fit: fit, list: list, ROW: ROW, COLW: COLW };
})();
