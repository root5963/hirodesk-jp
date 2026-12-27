/* 学習の記録を、アプリ側にもその場で書いておく。すぐに閉じても消えないように（Android の入れ物の中だけ） */
(function () {
  "use strict";
  var A = window.HDApp; if (!A || !A.kept) return;
  try { var m = JSON.parse(A.kept()); for (var k in m) localStorage.setItem(k, m[k]); } catch (e) { }
  var P = Storage.prototype, s = P.setItem, r = P.removeItem;
  P.setItem = function (k, v) { s.call(this, k, v); if (this === window.localStorage) A.keep(k, String(v)); };
  P.removeItem = function (k) { r.call(this, k); if (this === window.localStorage) A.keep(k, null); };
  window.addEventListener("storage", function (e) { if (e.storageArea === window.localStorage && e.key) A.keep(e.key, e.newValue); });   // 中のページが書いた分
})();
