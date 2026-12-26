// 都道府県と県庁所在地（緯度・経度はおおよそ）。天気・統計・こよみのページで共通に使う
window.HD_PREFS = [
 ["Hokkaido","Sapporo",43.0642,141.3469],["Aomori","Aomori",40.8244,140.7400],["Iwate","Morioka",39.7036,141.1527],["Miyagi","Sendai",38.2688,140.8721],
 ["Akita","Akita",39.7186,140.1024],["Yamagata","Yamagata",38.2404,140.3633],["Fukushima","Fukushima",37.7503,140.4676],["Ibaraki","Mito",36.3418,140.4468],
 ["Tochigi","Utsunomiya",36.5657,139.8836],["Gunma","Maebashi",36.3911,139.0608],["Saitama","Saitama",35.8569,139.6489],["Chiba","Chiba",35.6051,140.1233],
 ["Tokyo","Shinjuku",35.6895,139.6917],["Kanagawa","Yokohama",35.4478,139.6425],["Niigata","Niigata",37.9026,139.0236],["Toyama","Toyama",36.6953,137.2113],
 ["Ishikawa","Kanazawa",36.5947,136.6256],["Fukui","Fukui",36.0652,136.2216],["Yamanashi","Kofu",35.6642,138.5684],["Nagano","Nagano",36.6513,138.1810],
 ["Gifu","Gifu",35.3912,136.7223],["Shizuoka","Shizuoka",34.9769,138.3831],["Aichi","Nagoya",35.1802,136.9066],["Mie","Prefectural capital",34.7303,136.5086],
 ["Shiga","Otsu",35.0045,135.8686],["Kyoto","Kyoto",35.0214,135.7556],["Osaka","Osaka",34.6863,135.5200],["Hyogo","Kobe",34.6913,135.1830],
 ["Nara","Nara",34.6851,135.8329],["Wakayama","Wakayama",34.2260,135.1675],["Tottori","Tottori",35.5039,134.2377],["Shimane","Matsue",35.4723,133.0505],
 ["Okayama","Okayama",34.6618,133.9344],["Hiroshima","Hiroshima",34.3966,132.4596],["Yamaguchi","Yamaguchi",34.1859,131.4714],["Tokushima","Tokushima",34.0657,134.5593],
 ["Kagawa","Takamatsu",34.3401,134.0434],["Ehime","Matsuyama",33.8416,132.7657],["Kochi","Kochi",33.5597,133.5311],["Fukuoka","Fukuoka",33.6064,130.4183],
 ["Saga","Saga",33.2494,130.2988],["Nagasaki","Nagasaki",32.7448,129.8737],["Kumamoto","Kumamoto",32.7898,130.7417],["Oita","Oita",33.2382,131.6126],
 ["Miyazaki","Miyazaki",31.9111,131.4239],["Kagoshima","Kagoshima",31.5602,130.5581],["Okinawa","Naha",26.2124,127.6809]];
// えらんだ都道府県：このページで選んだもの → 入口でえらんだ地域（外向け）→ 三重県（家の中）
window.HD_PICK_PREF = function () {
  try { var v = localStorage.getItem("hd_pref_page"); if (v && HD_PREFS.some(function (p) { return p[0] === v; })) return v; } catch (e) { }
  if (window.HD_PUB_PLACE && window.HD_PUB_PLACE.pref) return window.HD_PUB_PLACE.pref;
  return "Mie";
};
window.HD_SAVE_PREF = function (v) { try { localStorage.setItem("hd_pref_page", v); } catch (e) { } };
window.HD_FILL_PREFS = function (sel, cur) {
  HD_PREFS.forEach(function (p) { var o = document.createElement("option"); o.value = o.textContent = p[0]; if (p[0] === cur) o.selected = true; sel.appendChild(o); });
};
