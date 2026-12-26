// ・プライベートジェットは会社コード（便名の頭3文字）が無いので、機種コード（GLF6・FA7X など）で当てる
// ・一覧は sat_art/bizjet_art.json（_bizjet_20261130.py が promote のあとに作る）
// ・SkyVehicles（vehicles/skysea_vehicles.js）の候補に足すだけ。vehicles/ のファイルは変えない
// ・絵：left＝機首左／right＝機首右／top＝真上・機首上（脚は上げた飛行中の絵。地上の機体は今までの描き方のまま）
(function () {
  "use strict";
  var BASE = (function () { var s = document.currentScript && document.currentScript.src || ""; return s ? s.replace(/[^\/]*(\?.*)?$/, "") : "sat_art/"; })();
  var tries = 0;
  function add(j) {
    if (!window.SkyVehicles || !SkyVehicles._add) { if (tries++ < 40) setTimeout(function () { add(j); }, 500); return; }
    (j.items || []).forEach(function (it) {
      var views = {}, first = null;
      ["left", "right", "top"].forEach(function (n) {
        var w = it.views && it.views[n];
        if (!w || !w.img) return;
        views[n] = { img: BASE + w.img, img128: w.img128 ? BASE + w.img128 : null };
        if (!first && n !== "top") first = views[n];
      });
      first = first || views.top;
      if (!first) return;
      SkyVehicles._add({
        id: "art910_" + it.id, mode: "aircraft", operator: null, operator_name: "プライベートジェット", model: it.name,
        img: first.img, img128: first.img128, views: views, match: { type: it.type }, requireOperator: false,
        approved: true, exists: true, livery: false, gear: "up", src: "art910", facesRight: false, noFlip: true
      });
    });
  }
  fetch(BASE + "bizjet_art.json?t=" + Math.floor(Date.now() / 600000), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(add).catch(function () { });
})();
