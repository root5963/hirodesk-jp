// 英語のページだけで読む小さな部品。ENSITE-20261226（build.py が /en/pub/en.js に書き出す）
// ・えらんだ都道府県は、日本語のページと同じ入れ物に日本語の名前で覚える。英語のページでは読み書きのときに英語の名前へ直す。
// ・気象庁などが日本語だけで出している短い言葉（風・波・気象台の名前・震源の名前）を英語にする。知らない言葉が入っていたら日本語のまま出す。
(function () {
  "use strict";
  if (window.HDEN) return;
  window.HD_PUB_HOME = "../../en/";
  var PJ = {"北海道":"Hokkaido","京都":"Kyoto","青森県":"Aomori","岩手県":"Iwate","宮城県":"Miyagi","秋田県":"Akita","山形県":"Yamagata","福島県":"Fukushima","茨城県":"Ibaraki","栃木県":"Tochigi","群馬県":"Gunma","埼玉県":"Saitama","千葉県":"Chiba","東京都":"Tokyo","神奈川県":"Kanagawa","新潟県":"Niigata","富山県":"Toyama","石川県":"Ishikawa","福井県":"Fukui","山梨県":"Yamanashi","長野県":"Nagano","岐阜県":"Gifu","静岡県":"Shizuoka","愛知県":"Aichi","三重県":"Mie","滋賀県":"Shiga","京都府":"Kyoto","大阪府":"Osaka","兵庫県":"Hyogo","奈良県":"Nara","和歌山県":"Wakayama","鳥取県":"Tottori","島根県":"Shimane","岡山県":"Okayama","広島県":"Hiroshima","山口県":"Yamaguchi","徳島県":"Tokushima","香川県":"Kagawa","愛媛県":"Ehime","高知県":"Kochi","福岡県":"Fukuoka","佐賀県":"Saga","長崎県":"Nagasaki","熊本県":"Kumamoto","大分県":"Oita","宮崎県":"Miyazaki","鹿児島県":"Kagoshima","沖縄県":"Okinawa","甲府":"Kofu"}, PE = {}, k;
  for (k in PJ) PE[PJ[k]] = k;
  var H = window.HDEN = {
    M: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    W: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    ja: function (s) { return /[\u3005-\u3007\u3041-\u309f\u30a1-\u30fa\u3400-\u9fff]/.test(String(s || "")); },
    pref: function (s) { return PJ[s] || s; },
    walk: function (o, d) {   // データの中の日本語の名前を英語に入れかえる
      function f(v) {
        if (Array.isArray(v)) { if (typeof v[0] === "number" && typeof v[v.length - 1] === "number") return; for (var i = 0; i < v.length; i++) { if (typeof v[i] === "string") { if (d[v[i]] !== undefined) v[i] = d[v[i]]; } else if (v[i] && typeof v[i] === "object") f(v[i]); } }
        else for (var q in v) { if (typeof v[q] === "string") { if (d[v[q]] !== undefined) v[q] = d[v[q]]; } else if (v[q] && typeof v[q] === "object") f(v[q]); }
      }
      if (o) f(o); return o;
    },
    country: function (iso, alt) {
      if (iso === "ZZ" || !iso) return "Unknown";
      try { return new Intl.DisplayNames(["en"], { type: "region" }).of(iso) || alt || iso; } catch (e) { return alt || iso; }
    }
  };
  // ---- えらんだ都道府県 ----
  function sw(key, v, m) {
    if (v == null) return v;
    if (key === "hd_place") { try { var o = JSON.parse(v); if (o && o.pref && m[o.pref]) { o.pref = m[o.pref]; return JSON.stringify(o); } } catch (e) { } return v; }
    return Object.prototype.hasOwnProperty.call(m, v) ? m[v] : v;
  }
  try {
    var SP = Storage.prototype, g = SP.getItem, s = SP.setItem;
    SP.getItem = function (key) { return sw(key, g.call(this, key), PJ); };
    SP.setItem = function (key, v) { return s.call(this, key, sw(key, String(v), PE)); };
  } catch (e) { }
  // ---- 気象庁の言葉 ----
  var TEL = {"100":"Clear","101":"Partly cloudy","102":"Clear, occasional scattered showers","103":"Clear, frequent scattered showers","104":"Clear, snow flurries","105":"Clear, frequent snow flurries","106":"Clear, occasional scattered showers or snow flurries","107":"Clear, frequent scattered showers or snow flurries","108":"Clear, occasional scattered showers and/or thunder","110":"Clear, partly cloudy later","111":"Clear, cloudy later","112":"Clear, occasional scattered showers later","113":"Clear, frequent scattered showers later","114":"Clear,rain later","115":"Clear, occasional snow flurries later","116":"Clear, frequent snow flurries later","117":"Clear,snow later","118":"Clear, rain or snow later","119":"Clear, rain and/or thunder later","120":"Occasional scattered showers in the morning and evening, clear during the day","121":"Occasional scattered showers in the morning, clear during the day","122":"Clear, occasional scattered showers in the evening","123":"Clear in the plains, rain and thunder near moutainous areas","124":"Clear in the plains, snow near moutainous areas","125":"Clear, rain and thunder in the afternoon","126":"Clear, rain in the afternoon","127":"Clear, rain in the evening","128":"Clear, rain in the night","130":"Fog in the morning, clear later","131":"Fog around dawn, clear later","132":"Cloudy in the morning and evening, clear during the day","140":"Clear, frequent scattered showers and thunder","160":"Clear, snow flurries or occasional scattered showers","170":"Clear, frequent snow flurries or scattered showers","181":"Clear, snow or rain later","200":"Cloudy","201":"Mostly cloudy","202":"Cloudy, occasional scattered showers","203":"Cloudy, frequent scattered showers","204":"Cloudy, occasional snow flurries","205":"Cloudy frequent snow flurries","206":"Cloudy, occasional scattered showers or snow flurries","207":"Cloudy, frequent sccatered showers or snow flurries","208":"Cloudy, occasional scattered showers and/or thunder","209":"Fog","210":"Cloudy, partly cloudy later","211":"Cloudy, clear later","212":"Cloudy, occasional scattered showers later","213":"Cloudy, frequent scattered showers later","214":"Cloudy, rain later","215":"Cloudy, snow flurries later","216":"Cloudy, frequent snow flurries later","217":"Cloudy, snow later","218":"Cloudy, rain or snow later","219":"Cloudy, rain and/or thunder later","220":"Occasional sccatered showers in the morning and evening, cloudy during the day","221":"Cloudy occasional sccatered showers in the morning","222":"Cloudy, occasional sccatered showers in the evening","223":"Cloudy in the morning and evening, partly cloudy during the day,","224":"Cloudy, rain in the afternoon","225":"Cloudy, rain in the evening","226":"Cloudy, rain in the night","228":"Cloudy, snow in the afternoon","229":"Cloudy, snow in the evening","230":"Cloudy, snow in the night","231":"Cloudy, fog or drizzling on the sea and near seashore","240":"Cloudy, frequent sccatered showers and thunder","250":"Cloudy, frequent snow and thunder","260":"Cloudy, snow flurries or occasional scattered showers","270":"Cloudy, frequent snow flurries or scattered showers","281":"Cloudy, snow or rain later","300":"Rain","301":"Rain, partly cloudy","302":"Showers throughout the day","303":"Rain,frequent snow flurries","304":"Rainorsnow","306":"Heavyrain","308":"Rainstorm","309":"Rain,occasional snow","311":"Rain,clear later","313":"Rain,cloudy later","314":"Rain, frequent snow flurries later","315":"Rain,snow later","316":"Rain or snow, clear later","317":"Rain or snow, cloudy later","320":"Rain in the morning, clear later","321":"Rain in the morning, cloudy later","322":"Occasional snow in the morning and evening, rain during the day","323":"Rain, clear in the afternoon","324":"Rain, clear in the evening","325":"Rain, clear in the night","326":"Rain, snow in the evening","327":"Rain,snow in the night","328":"Rain, expect occasional heavy rainfall","329":"Rain, occasional sleet","340":"Snoworrain","350":"Rain and thunder","361":"Snow or rain, clear later","371":"Snow or rain, cloudy later","400":"Snow","401":"Snow, frequent clear","402":"Snowthroughout the day","403":"Snow,frequent sccatered showers","405":"Heavysnow","406":"Snowstorm","407":"Heavysnowstorm","409":"Snow, occasional sccatered showers","411":"Snow,clear later","413":"Snow,cloudy later","414":"Snow,rain later","420":"Snow in the morning, clear later","421":"Snow in the morning, cloudy later","422":"Snow, rain in the afternoon","423":"Snow, rain in the evening","425":"Snow, expect occasional heavy snowfall","426":"Snow, sleet later","427":"Snow, occasional sleet","450":"Snow and thunder"}, OFC = {"稚内地方気象台":"Wakkanai Local Meteorological Office","旭川地方気象台":"Asahikawa Local Meteorological Office","網走地方気象台":"Abashiri Local Meteorological Office","帯広測候所":"Obihiro Weather Station","釧路地方気象台":"Kushiro Local Meteorological Office","室蘭地方気象台":"Muroran Local Meteorological Office","札幌管区気象台":"Sapporo Regional Meteorological Headquarters","函館地方気象台":"Hakodate Local Meteorological Office","青森地方気象台":"Aomori Local Meteorological Office","盛岡地方気象台":"Morioka Local Meteorological Office","仙台管区気象台":"Sendai Regional Meteorological Headquarters","秋田地方気象台":"Akita Local Meteorological Office","山形地方気象台":"Yamagata Local Meteorological Office","福島地方気象台":"Fukushima Local Meteorological Office","水戸地方気象台":"Mito Local Meteorological Office","宇都宮地方気象台":"Utsunomiya Local Meteorological Office","前橋地方気象台":"Maebashi Local Meteorological Office","熊谷地方気象台":"Kumagaya Local Meteorological Office","銚子地方気象台":"Choshi Local Meteorological Office","気象庁":"the Japan Meteorological Agency","横浜地方気象台":"Yokohama Local Meteorological Office","新潟地方気象台":"Niigata Local Meteorological Office","富山地方気象台":"Toyama Local Meteorological Office","金沢地方気象台":"Kanazawa Local Meteorological Office","福井地方気象台":"Fukui Local Meteorological Office","甲府地方気象台":"Kofu Local Meteorological Office","長野地方気象台":"Nagano Local Meteorological Office","岐阜地方気象台":"Gifu Local Meteorological Office","静岡地方気象台":"Shizuoka Local Meteorological Office","名古屋地方気象台":"Nagoya Local Meteorological Office","津地方気象台":"Tsu Local Meteorological Office","彦根地方気象台":"Hikone Local Meteorological Office","京都地方気象台":"Kyoto Local Meteorological Office","大阪管区気象台":"Osaka Regional Meteorological Headquarters","神戸地方気象台":"Kobe Local Meteorological Office","奈良地方気象台":"Nara Local Meteorological Office","和歌山地方気象台":"Wakayama Local Meteorological Office","鳥取地方気象台":"Tottori Local Meteorological Office","松江地方気象台":"Matsue Local Meteorological Office","岡山地方気象台":"Okayama Local Meteorological Office","広島地方気象台":"Hiroshima Local Meteorological Office","下関地方気象台":"Shimonoseki Local Meteorological Office","徳島地方気象台":"Tokushima Local Meteorological Office","高松地方気象台":"Takamatsu Local Meteorological Office","松山地方気象台":"Matsuyama Local Meteorological Office","高知地方気象台":"Kochi Local Meteorological Office","福岡管区気象台":"Fukuoka Regional Meteorological Headquarters","佐賀地方気象台":"Saga Local Meteorological Office","長崎地方気象台":"Nagasaki Local Meteorological Office","熊本地方気象台":"Kumamoto Local Meteorological Office","大分地方気象台":"Oita Local Meteorological Office","宮崎地方気象台":"Miyazaki Local Meteorological Office","名瀬測候所":"Naze Weather Station","鹿児島地方気象台":"Kagoshima Local Meteorological Office","沖縄気象台":"Okinawa Regional Meteorological Observatory","南大東島地方気象台":"Minamidaitojima Local Meteorological Office","宮古島地方気象台":"Miyakojima Local Meteorological Office","石垣島地方気象台":"Ishigakijima Local Meteorological Office"};
  H.office = function (x) { return OFC[x] || x; };
  H.wx = function (code, ja) { return TEL[code] || ja || ""; };
  var DIR = { "北": "N", "北東": "NE", "東": "E", "南東": "SE", "南": "S", "南西": "SW", "西": "W", "北西": "NW" };
  var TIME = { "未明": "after midnight", "明け方": "dawn", "朝": "morning", "昼前": "late morning", "昼過ぎ": "early afternoon", "夕方": "late afternoon", "夜のはじめ頃": "early evening", "夜のはじめ": "early evening", "夜遅く": "late night", "日中": "daytime", "夜": "night", "朝晩": "morning and evening", "昼前後": "around noon", "朝夕": "morning and evening", "夜明け前": "before dawn" };
  function half(t) { return String(t || "").replace(/[０-９．]/g, function (c) { return c === "．" ? "." : String.fromCharCode(c.charCodeAt(0) - 65248); }); }
  function toks(t) { return half(t).replace(/[ 　]+/g, " ").trim().split(" ").filter(Boolean); }
  function timed(t) {   // 「昼過ぎ から」など
    var m = /^(.+?)(から|まで|は|に|には|にかけて)?$/.exec(t); if (!m) return null;
    if (!TIME[m[1]]) return null;
    return m[2] === "から" ? "from " + TIME[m[1]] : m[2] === "まで" || m[2] === "にかけて" ? "until " + TIME[m[1]] : "in the " + TIME[m[1]];
  }
  function phrase(t, one) {
    var a = toks(t), o = [], i, x, y;
    for (i = 0; i < a.length; i++) {
      x = a[i]; y = a[i + 1] || "";
      if (/^(から|まで|は|に|には|にかけて)$/.test(y) && timed(x + y)) { o.push(timed(x + y)); i++; continue; }
      if (timed(x)) { o.push(timed(x)); continue; }
      if (y === "では" || y === "で") {
        var P = { "海上": "at sea", "沿岸": "on the coast", "沿岸の海域": "along the coast", "湾の外": "outside the bay", "外海": "on the open sea", "山地": "in the mountains", "内陸": "inland", "平地": "on the plains", "陸上": "on land", "北部": "in the north", "南部": "in the south", "東部": "in the east", "西部": "in the west" }[x];
        if (!P) P = (window.HD_ANM || {})[x] ? "around " + window.HD_ANM[x] : "in part of the area"; o.push((o.length && o[o.length - 1] === "but" ? "" : ";") + P + ":"); i++; continue;
      }
      y = one(x); if (y == null) return null; o.push(y);
    }
    return o.join(" ").replace(/ ,/g, ",").replace(/ ;/g, "; ").replace(/^;/, "").replace(/:? then/g, ", then").replace(/at first ([A-Z]+ wind(?: (?:fairly |very )?strong)?)/g, "$1 at first").replace(/,, /g, ", ").replace(/;\s+/g, "; ").trim();
  }
  H.wind = function (t) {
    var r = phrase(t, function (x) {
      var m = /^(北東|北西|南東|南西|北|東|南|西)の風$/.exec(x); if (m) return DIR[m[1]] + " wind";
      return { "後": "then", "のち": "then", "やや強く": "fairly strong", "強く": "strong", "非常に強く": "very strong", "はじめ": "at first", "一時": "at times", "時々": "at times", "または": "or", "か": "or", "ただし": "but" }[x];
    });
    return r || t;
  };
  H.wave = function (t) {
    var r = phrase(t, function (x) {
      var m = /^([\d.]+)メートル$/.exec(x); if (m) return m[1] + " m";
      return { "後": "then", "のち": "then", "うねり": "with swell", "うねりを伴う": "with swell", "を": "", "伴う": "", "を伴う": "", "はじめ": "at first", "ただし": "but", "から": "to", "ところにより": "in places", "しける": "(rough sea)", "大しけ": "(very rough sea)", "か": "or" }[x];
    });
    return r ? r.replace(/\s+/g, " ") : t;
  };
  // ---- 震源の名前（気象庁の「震央地名」の形に合わせて組み立てる。知らない名前は日本語のまま） ----
  var PB = { "三陸": "Sanriku", "関東": "Kanto", "東海道南方": "southern Tokaido", "根室半島": "Nemuro Peninsula", "浦河": "Urakawa", "十勝": "Tokachi", "釧路": "Kushiro", "択捉島": "Etorofu", "国後島": "Kunashiri", "色丹島": "Shikotan", "能登半島": "Noto Peninsula", "房総半島": "Boso Peninsula", "紀伊半島": "Kii Peninsula", "伊豆半島": "Izu Peninsula", "渡島半島": "Oshima Peninsula", "積丹半島": "Shakotan Peninsula", "津軽半島": "Tsugaru Peninsula", "薩摩半島": "Satsuma Peninsula", "新島・神津島": "Niijima and Kozushima", "三宅島": "Miyakejima", "八丈島": "Hachijojima", "青ヶ島": "Aogashima", "父島": "Chichijima", "小笠原諸島": "Ogasawara Islands", "鳥島": "Torishima", "硫黄島": "Iwo Jima", "伊豆大島": "Izu Oshima", "種子島": "Tanegashima", "屋久島": "Yakushima", "奄美大島": "Amami Oshima", "トカラ列島": "Tokara Islands", "沖縄本島": "Okinawa Island", "南大東島": "Minamidaitojima", "宮古島": "Miyakojima", "石垣島": "Ishigakijima", "西表島": "Iriomotejima", "与那国島": "Yonagunijima", "五島列島": "Goto Islands", "壱岐・対馬": "Iki and Tsushima", "隠岐島": "Oki Islands", "佐渡": "Sado", "四国": "Shikoku", "台湾": "Taiwan", "薩南諸島": "Satsunan Islands", "千島列島": "Kuril Islands", "カムチャツカ半島": "Kamchatka Peninsula", "サハリン": "Sakhalin", "フィリピン": "the Philippines", "マリアナ諸島": "Mariana Islands", "日本海": "Sea of Japan", "東シナ海": "East China Sea", "オホーツク海": "Sea of Okhotsk", "硫黄列島": "Volcano Islands", "北海道": "Hokkaido",
    "日高地方": "Hidaka", "根室地方": "Nemuro", "網走地方": "Abashiri", "北見地方": "Kitami", "紋別地方": "Mombetsu", "釧路地方": "Kushiro", "十勝地方": "Tokachi", "上川地方": "Kamikawa", "宗谷地方": "Soya", "留萌地方": "Rumoi", "石狩地方": "Ishikari", "空知地方": "Sorachi", "後志地方": "Shiribeshi", "胆振地方": "Iburi", "渡島地方": "Oshima", "檜山地方": "Hiyama" };
  var PS = { "アリューシャン列島": "Aleutian Islands", "アリューシャン列島ラット諸島": "Rat Islands, Aleutian Islands", "アリューシャン列島アンドリアノフ諸島": "Andreanof Islands, Aleutian Islands", "駿河湾": "Suruga Bay", "遠州灘": "Enshu-nada Sea", "相模湾": "Sagami Bay", "東京湾": "Tokyo Bay", "伊勢湾": "Ise Bay", "三河湾": "Mikawa Bay", "熊野灘": "Kumano-nada Sea", "紀伊水道": "Kii Channel", "播磨灘": "Harima-nada Sea", "瀬戸内海中部": "Central Seto Inland Sea", "伊予灘": "Iyo-nada Sea", "安芸灘": "Aki-nada Sea", "周防灘": "Suo-nada Sea", "豊後水道": "Bungo Channel", "日向灘": "Hyuga-nada Sea", "天草灘": "Amakusa-nada Sea", "有明海": "Ariake Sea", "橘湾": "Tachibana Bay", "陸奥湾": "Mutsu Bay", "若狭湾": "Wakasa Bay", "富山湾": "Toyama Bay", "大阪湾": "Osaka Bay", "土佐湾": "Tosa Bay", "津軽海峡": "Tsugaru Strait", "内浦湾": "Uchiura Bay", "石狩湾": "Ishikari Bay", "鹿児島湾": "Kagoshima Bay", "伊豆半島東方沖": "Sea east of the Izu Peninsula", "玄界灘": "Genkai-nada Sea", "響灘": "Hibiki-nada Sea", "福岡県北西沖": "Sea northwest of Fukuoka", "観測点から推定": "Estimated from stations" };
  var PA = { "飛騨地方": "Hida", "美濃東部": "Eastern Mino", "美濃中西部": "Central and Western Mino", "南予": "Nanyo", "中予": "Chuyo", "東予": "Toyo", "阿蘇地方": "Aso", "熊本地方": "Kumamoto area", "球磨地方": "Kuma", "天草・芦北地方": "Amakusa and Ashikita", "能登地方": "Noto", "加賀地方": "Kaga", "嶺北": "Reihoku", "嶺南": "Reinan", "会津": "Aizu", "中通り": "Nakadori", "浜通り": "Hamadori", "薩摩地方": "Satsuma", "大隅地方": "Osumi", "上越地方": "Joetsu", "中越地方": "Chuetsu", "下越地方": "Kaetsu", "多摩東部": "Eastern Tama", "多摩西部": "Western Tama", "23区": "Tokyo's 23 wards", "２３区": "Tokyo's 23 wards", "庄内地方": "Shonai", "最上地方": "Mogami", "村山地方": "Murayama", "置賜地方": "Okitama", "津軽北部": "Northern Tsugaru", "津軽南部": "Southern Tsugaru", "三八上北地方": "Sanpachi-Kamikita", "下北地方": "Shimokita", "内陸北部": "Northern inland", "内陸南部": "Southern inland", "沿岸北部": "Northern coastal", "沿岸南部": "Southern coastal", "伊豆地方": "Izu", "筑豊地方": "Chikuho", "北九州地方": "Kitakyushu", "筑後地方": "Chikugo", "福岡地方": "Fukuoka area", "島原半島": "Shimabara Peninsula", "北部平野部": "Northern plains", "南部平野部": "Southern plains", "北部山沿い": "Northern hills", "南部山沿い": "Southern hills", "秩父地方": "Chichibu" };
  var PD = { "北部": "Northern", "南部": "Southern", "東部": "Eastern", "西部": "Western", "中部": "Central", "北東部": "Northeastern", "北西部": "Northwestern", "南東部": "Southeastern", "南西部": "Southwestern", "中東部": "Central and Eastern", "中西部": "Central and Western", "中南部": "Central and Southern", "中北部": "Central and Northern", "北中部": "North-central" };
  var PO = { "東方沖": "east of", "西方沖": "west of", "南方沖": "south of", "北方沖": "north of", "南東沖": "southeast of", "南西沖": "southwest of", "北東沖": "northeast of", "北西沖": "northwest of", "はるか沖": "far off", "遥か沖": "far off", "沖": "off", "近海": "near" };
  H.place = function (x) {
    x = String(x || ""); if (!H.ja(x)) return x;
    if (PS[x]) return PS[x];
    var b, n, r, m;
    m = /^(.+?)付近$/.exec(x); if (m && (b = PJ[m[1]] || PB[m[1]])) return "Near " + b;
    for (n in PO) if (x.length > n.length && x.slice(-n.length) === n) { r = x.slice(0, -n.length); if ((b = PJ[r] || PB[r])) return "Sea " + PO[n] + " " + b; }
    for (n in PD) if (x.length > n.length && x.slice(-n.length) === n) { r = x.slice(0, -n.length); if ((b = PJ[r] || PB[r])) return PD[n] + " " + b; }
    if (PB[x] || PJ[x]) return PB[x] || PJ[x];
    m = /^(.{2,3}?[都道府県])(.+)$/.exec(x); if (m && PJ[m[1]] && PA[m[2]]) return / (inland|coastal|plains|hills)$/.test(PA[m[2]]) ? PA[m[2]] + " " + PJ[m[1]] : PA[m[2]] + ", " + PJ[m[1]];
    m = /^(.+?)([北南東西]部|中部)?の?(.*)$/.exec(x);
    return x;
  };

  // ---- 世界の美術館 ----
  var REG = {"アジア":"Asia","ヨーロッパ":"Europe","北アメリカ":"North America","南アメリカ":"South America","アフリカ":"Africa","オセアニア":"Oceania","南極":"Antarctica","中東":"Middle East","その他":"Other","国が分からない":"Country unknown","北・中央アメリカ":"North and Central America","北アメリカ・中央アメリカ":"North and Central America","中南米":"Latin America","北米":"North America","南米":"South America"};
  H.museumC = function (k, j) {
    j.name = H.country(k, j.name);
    (j.rows || []).forEach(function (r) {
      if (r[1] && r[1] !== r[0] && H.ja(r[0])) { var t = r[0]; r[0] = r[1]; r[1] = t; }
      var c = window.HD_CITY && window.HD_CITY[r[3]]; if (c) r[3] = c;
    });
    return j;
  };
  H.museumD = function (j) {
    if (!j) return j;
    (j.regions || []).forEach(function (r) { r.name = REG[r.name] || r.name; (r.c || []).forEach(function (c) { c[1] = H.country(c[0], c[1]); }); });
    (j.jp || []).forEach(function (p) { p[0] = PJ[p[0]] || (H.ja(p[0]) ? "Prefecture unknown" : p[0]); });
    j.stage = /集めている途中/.test(j.stage || "") ? "more are being added" : H.ja(j.stage) ? "" : j.stage;
    return j;
  };
})();
