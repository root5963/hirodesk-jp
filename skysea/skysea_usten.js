// 空と海　世界の天気予報と、アメリカの方を見ている時の衛星の雲  USTEN-PUB-20261228 / SEKAI-20261228
// ・見ている人の画面が、公開データを直接読む
//     世界の町：ノルウェー気象局（MET Norway、api.met.no）の予報。CC BY 4.0。画面に出す町だけ、2時間に1回まで
//     アメリカの町：アメリカ国立気象局（api.weather.gov）の予報と警報。画面に出す町だけ、1時間に1回まで
//     雲：アメリカの気象衛星 GOES の赤外の絵（NOAA nowCOAST）。6時間ぶんを、くり返し動かす
// ・日本の町は出さない（日本は気象庁のデータの「雪と雨」を使う）。日本を近くで見ている時は、何も読まない・描かない
// ・町の場所と名前：Natural Earth（著作権なし）
// ・消す：「世界の天気」ボタン、またはアドレスの最後に ?usten=off
// ・データに手を加えている。どの気象局が作った画面でもない
(function () {
  "use strict";
  var C = window.SkyCore; if (!C || /[?&]usten=off/.test(location.search)) return;
  var EN = !!(window.HD_LANG && HD_LANG.en); function L2(ja, en) { return EN ? en : ja; }
  var FONT = "'Yu Gothic UI','Hiragino Sans',sans-serif", TAU = Math.PI * 2, SM = "<a href='https://www.met.no/en' target='_blank' rel='noopener'>" + L2("ノルウェー気象局", "MET Norway") + "</a>" + L2("（", " (") + "<a href='https://creativecommons.org/licenses/by/4.0/deed." + L2("ja", "en") + "' target='_blank' rel='noopener'>CC BY 4.0</a>" + L2("）", ")"),
    SRC = L2("出典：NOAA・アメリカ国立気象局、" + SM + "（加工）", "Source: NOAA, National Weather Service, " + SM + " (data processed)"), SRW = L2("出典：" + SM + "・アメリカ国立気象局（加工）", "Source: " + SM + ", US National Weather Service (data processed)");
  var show = true, play = true, thin = true; try { show = localStorage.getItem("skyseaUsten") !== "0"; play = localStorage.getItem("skyseaUstenPlay") !== "0"; thin = localStorage.getItem("skyseaUstenThin") !== "0"; } catch (e) { }
  var still = false; try { var mq = window.matchMedia("(prefers-reduced-motion: reduce)"); still = mq.matches; if (mq.addEventListener) mq.addEventListener("change", function () { still = mq.matches; dirty = true; }); } catch (e) { }
  var small = Math.min(window.innerWidth, window.innerHeight) <= 600;
  var D = null, day = 0, days = [], cl = null, cg = null, cv = null, g = null, dpr = 1, W = 0, H = 0, IM = {}, marks = [], dirty = true, layoutKey = "", btn = null, bar = null, pop = null, lastLoad = 0, cost = 0, loopT = 0, errT = "";

  // ---------- どこを見ているか：us＝アメリカの方（雲も出す）、w＝世界、空＝日本を近くで見ている（出さない）----------
  var us = false, jpc = false;
  function zone() {
    if (inUs()) return "us"; var wh = C.dims(), c = C.fromScr(wh[0] / 2, wh[1] / 2), lo = ((c[1] + 180) % 360 + 360) % 360 - 180;
    jpc = c[0] > 23 && c[0] < 46.3 && lo > 122.6 && lo < 154 && !(c[0] > 34.2 && lo < 129.2) && !(c[0] > 42.5 && lo < 138); return jpc && C.view.z >= 4.4 ? "" : "w";
  }
  function inUs() {
    if (C.view.z < 2.7) return false; var wh = C.dims(), c = C.fromScr(wh[0] / 2, wh[1] / 2), lo = ((c[1] + 180) % 360 + 360) % 360 - 180;
    return (c[0] > 13 && c[0] < 53 && lo > -166 && lo < -56) || (c[0] >= 53 && c[0] < 72 && lo > -170 && lo < -129);
  }

  // ---------- 広く見ている間は、乗り物と空港の札をうすくして、天気を見やすくする（台のボタンで切り替え）----------
  function dim() { return show && on && thin && !!D && C.view.z < 6.5 && (us || !jpc); }

  // ---------- データ ----------
  var CT = [["ニューヨーク","New York",40.71,-74.01,99,"OKX/33,42","NYZ072","NYC061"],["ロサンゼルス","Los Angeles",34.05,-118.24,98,"LOX/155,45","CAZ368","CAC037"],["シカゴ","Chicago",41.88,-87.63,97,"LOT/76,73","ILZ104","ILC031"],["マイアミ","Miami",25.76,-80.19,96,"MFL/110,50","FLZ173","FLC086"],["シアトル","Seattle",47.61,-122.33,95,"SEW/125,68","WAZ315","WAC033"],["デンバー","Denver",39.74,-104.99,94,"BOU/63,62","COZ040","COC031"],["ダラス","Dallas",32.78,-96.8,93,"FWD/89,104","TXZ119","TXC113"],["アトランタ","Atlanta",33.75,-84.39,92,"FFC/51,87","GAZ033","GAC121"],["サンフランシスコ","San Francisco",37.77,-122.42,91,"MTR/85,105","CAZ006","CAC075"],["ホノルル","Honolulu",21.31,-157.86,90,"HFO/154,145","HIZ033","HIC003"],["アンカレジ","Anchorage",61.22,-149.9,89,"AER/143,236","AKZ701","AKC020"],["ミネアポリス","Minneapolis",44.98,-93.27,88,"MPX/108,72","MNZ060","MNC053"],["ワシントン","Washington, D.C.",38.91,-77.04,87,"LWX/96,72","DCZ001","DCC001"],["ボストン","Boston",42.36,-71.06,86,"BOX/71,101","MAZ015","MAC025"],["フェニックス","Phoenix",33.45,-112.07,85,"PSR/159,58","AZZ543","AZC013"],["ヒューストン","Houston",29.76,-95.37,84,"HGX/63,95","TXZ213","TXC201"],["ソルトレイクシティ","Salt Lake City",40.76,-111.89,83,"SLC/100,175","UTZ105","UTC035"],["ニューオーリンズ","New Orleans",29.95,-90.07,82,"LIX/68,88","LAZ077","LAC071"],["セントルイス","St. Louis",38.63,-90.2,81,"LSX/95,75","MOZ064","MOC510"],["ラスベガス","Las Vegas",36.17,-115.14,80,"VEF/123,98","NVZ020","NVC003"],["カンザスシティ","Kansas City",39.1,-94.58,79,"EAX/44,51","MOZ037","MOC095"],["デトロイト","Detroit",42.33,-83.05,78,"DTX/66,34","MIZ076","MIC163"],["ビリングス","Billings",45.78,-108.5,77,"BYZ/103,91","MTZ235","MTC111"],["ポートランド","Portland",45.52,-122.68,76,"PQR/113,104","ORZ111","ORC051"],["シャーロット","Charlotte",35.23,-80.84,75,"GSP/119,65","NCZ071","NCC119"],["サンディエゴ","San Diego",32.72,-117.16,74,"SGX/57,14","CAZ043","CAC073"],["ビスマーク","Bismarck",46.81,-100.78,73,"BIS/110,47","NDZ035","NDC015"],["ナッシュビル","Nashville",36.16,-86.78,72,"OHX/50,57","TNZ027","TNC037"],["アルバカーキ","Albuquerque",35.08,-106.65,71,"ABQ/98,121","NMZ219","NMC001"],["オーランド","Orlando",28.54,-81.38,70,"MLB/26,68","FLZ045","FLC095"],["バッファロー","Buffalo",42.89,-78.88,69,"BUF/36,47","NYZ010","NYC029"],["ボイシ","Boise",43.62,-116.2,68,"BOI/134,86","IDZ014","IDC001"],["オクラホマシティ","Oklahoma City",35.47,-97.52,67,"OUN/97,94","OKZ025","OKC109"],["オマハ","Omaha",41.26,-95.93,66,"OAX/83,60","NEZ052","NEC055"],["エルパソ","El Paso",31.76,-106.49,65,"EPZ/100,56","TXZ418","TXC141"],["フィラデルフィア","Philadelphia",39.95,-75.17,64,"PHI/50,79","PAZ071","PAC101"],["ピッツバーグ","Pittsburgh",40.44,-79.99,63,"PBZ/78,66","PAZ021","PAC003"],["サンアントニオ","San Antonio",29.42,-98.49,62,"EWX/127,54","TXZ205","TXC029"],["フェアバンクス","Fairbanks",64.84,-147.72,61,"AFG/492,119","AKZ844","AKC090"],["ジュノー","Juneau",58.3,-134.42,60,"AJK/194,163","AKZ325","AKC110"],["メンフィス","Memphis",35.15,-90.05,59,"MEG/42,67","TNZ088","TNC157"],["シャイアン","Cheyenne",41.14,-104.82,58,"CYS/110,14","WYZ118","WYC021"],["スポケーン","Spokane",47.66,-117.43,57,"OTX/140,90","WAZ036","WAC063"],["リノ","Reno",39.53,-119.81,56,"REV/45,106","NVZ003","NVC031"],["サクラメント","Sacramento",38.58,-121.49,55,"STO/41,68","CAZ154","CAC067"],["ローリー","Raleigh",35.78,-78.64,54,"RAH/74,57","NCZ041","NCC183"],["ジャクソンビル","Jacksonville",30.33,-81.66,53,"JAX/66,64","FLZ125","FLC031"],["ポートランド（メイン州）","Portland, Maine",43.66,-70.26,52,"GYX/72,58","MEZ024","MEC005"],["インディアナポリス","Indianapolis",39.77,-86.16,51,"IND/58,69","INZ047","INC097"],["ラピッドシティ","Rapid City",44.08,-103.23,50,"UNR/97,58","SDZ026","SDC103"],["タンパ","Tampa",27.95,-82.46,49,"TBW/71,98","FLZ151","FLC057"],["リトルロック","Little Rock",34.75,-92.29,48,"LZK/82,73","ARZ044","ARC119"],["ヒロ","Hilo",19.72,-155.09,47,"HFO/270,74","HIZ053","HIC001"],["スーフォールズ","Sioux Falls",43.54,-96.73,46,"FSD/98,64","SDZ062","SDC099"]];
  var TZ = ["Africa/Abidjan","Africa/Accra","Africa/Addis_Ababa","Africa/Algiers","Africa/Asmara","Africa/Bamako","Africa/Bangui","Africa/Banjul","Africa/Bissau","Africa/Blantyre","Africa/Brazzaville","Africa/Bujumbura","Africa/Cairo","Africa/Casablanca","Africa/Conakry","Africa/Dakar","Africa/Dar_es_Salaam","Africa/Djibouti","Africa/Douala","Africa/Freetown","Africa/Gaborone","Africa/Harare","Africa/Johannesburg","Africa/Juba","Africa/Kampala","Africa/Khartoum","Africa/Kigali","Africa/Kinshasa","Africa/Lagos","Africa/Libreville","Africa/Lome","Africa/Luanda","Africa/Lubumbashi","Africa/Lusaka","Africa/Malabo","Africa/Maputo","Africa/Maseru","Africa/Mbabane","Africa/Mogadishu","Africa/Monrovia","Africa/Nairobi","Africa/Ndjamena","Africa/Niamey","Africa/Nouakchott","Africa/Ouagadougou","Africa/Porto-Novo","Africa/Sao_Tome","Africa/Tripoli","Africa/Tunis","Africa/Windhoek","America/Antigua","America/Argentina/Buenos_Aires","America/Argentina/Catamarca","America/Argentina/Cordoba","America/Argentina/Mendoza","America/Argentina/Rio_Gallegos","America/Asuncion","America/Bahia","America/Barbados","America/Belem","America/Belize","America/Boa_Vista","America/Bogota","America/Cambridge_Bay","America/Campo_Grande","America/Cancun","America/Caracas","America/Cayenne","America/Chihuahua","America/Ciudad_Juarez","America/Costa_Rica","America/Dawson_Creek","America/Dominica","America/Edmonton","America/El_Salvador","America/Fortaleza","America/Goose_Bay","America/Grenada","America/Guatemala","America/Guayaquil","America/Guyana","America/Halifax","America/Havana","America/Hermosillo","America/Iqaluit","America/Jamaica","America/La_Paz","America/Lima","America/Managua","America/Manaus","America/Mazatlan","America/Merida","America/Mexico_City","America/Moncton","America/Monterrey","America/Montevideo","America/Nassau","America/Nuuk","America/Panama","America/Paramaribo","America/Port-au-Prince","America/Port_of_Spain","America/Porto_Velho","America/Puerto_Rico","America/Rankin_Inlet","America/Recife","America/Regina","America/Resolute","America/Rio_Branco","America/Santarem","America/Santiago","America/Santo_Domingo","America/Sao_Paulo","America/St_Johns","America/St_Kitts","America/St_Lucia","America/St_Vincent","America/Swift_Current","America/Tegucigalpa","America/Tijuana","America/Toronto","America/Vancouver","America/Whitehorse","America/Winnipeg","Asia/Aden","Asia/Almaty","Asia/Amman","Asia/Anadyr","Asia/Ashgabat","Asia/Baghdad","Asia/Bahrain","Asia/Baku","Asia/Bangkok","Asia/Beirut","Asia/Bishkek","Asia/Brunei","Asia/Colombo","Asia/Damascus","Asia/Dhaka","Asia/Dili","Asia/Dubai","Asia/Dushanbe","Asia/Ho_Chi_Minh","Asia/Hong_Kong","Asia/Irkutsk","Asia/Jakarta","Asia/Jerusalem","Asia/Kabul","Asia/Kamchatka","Asia/Karachi","Asia/Kathmandu","Asia/Kolkata","Asia/Krasnoyarsk","Asia/Kuala_Lumpur","Asia/Kuwait","Asia/Magadan","Asia/Makassar","Asia/Manila","Asia/Muscat","Asia/Nicosia","Asia/Novosibirsk","Asia/Omsk","Asia/Phnom_Penh","Asia/Pyongyang","Asia/Qatar","Asia/Qyzylorda","Asia/Riyadh","Asia/Samarkand","Asia/Seoul","Asia/Shanghai","Asia/Singapore","Asia/Taipei","Asia/Tashkent","Asia/Tbilisi","Asia/Tehran","Asia/Thimphu","Asia/Ulaanbaatar","Asia/Vientiane","Asia/Vladivostok","Asia/Yakutsk","Asia/Yangon","Asia/Yekaterinburg","Asia/Yerevan","Atlantic/Bermuda","Atlantic/Cape_Verde","Atlantic/Reykjavik","Atlantic/Stanley","Australia/Adelaide","Australia/Brisbane","Australia/Darwin","Australia/Hobart","Australia/Melbourne","Australia/Perth","Australia/Sydney","Europe/Amsterdam","Europe/Andorra","Europe/Athens","Europe/Belgrade","Europe/Berlin","Europe/Bratislava","Europe/Brussels","Europe/Bucharest","Europe/Budapest","Europe/Chisinau","Europe/Copenhagen","Europe/Dublin","Europe/Helsinki","Europe/Istanbul","Europe/Kyiv","Europe/Lisbon","Europe/Ljubljana","Europe/London","Europe/Luxembourg","Europe/Madrid","Europe/Malta","Europe/Minsk","Europe/Monaco","Europe/Moscow","Europe/Oslo","Europe/Paris","Europe/Podgorica","Europe/Prague","Europe/Riga","Europe/Rome","Europe/Samara","Europe/San_Marino","Europe/Sarajevo","Europe/Skopje","Europe/Sofia","Europe/Stockholm","Europe/Tallinn","Europe/Tirane","Europe/Vaduz","Europe/Vienna","Europe/Vilnius","Europe/Volgograd","Europe/Warsaw","Europe/Zagreb","Europe/Zurich","Indian/Antananarivo","Indian/Comoro","Indian/Mahe","Indian/Maldives","Indian/Mauritius","Pacific/Apia","Pacific/Auckland","Pacific/Efate","Pacific/Fiji","Pacific/Funafuti","Pacific/Guadalcanal","Pacific/Majuro","Pacific/Palau","Pacific/Pohnpei","Pacific/Port_Moresby","Pacific/Tarawa","Pacific/Tongatapu"], CW = [["メキシコシティ","Mexico City",19.44,-99.13,104.3,92],["カイロ","Cairo",30.05,31.25,104.1,12],["モスクワ","Moscow",55.75,37.61,104.0,217],["北京","Beijing",39.93,116.39,104.0,169],["ジャカルタ","Jakarta",-6.17,106.83,104.0,145],["パリ","Paris",48.87,2.33,104.0,219],["ロンドン","London",51.5,-0.12,103.9,211],["ボゴタ","Bogotá",4.6,-74.09,103.9,62],["サンティアゴ","Santiago",-33.45,-70.67,103.8,110],["シンガポール","Singapore",1.29,103.85,103.7,170],["リヤド","Riyadh",24.64,46.77,103.6,166],["ケープタウン","Cape Town",-33.92,18.43,103.5,22],["ローマ","Rome",41.9,12.48,103.5,223],["ナイロビ","Nairobi",-1.28,36.81,103.5,40],["ムンバイ","Mumbai",19.02,72.86,97.3,151],["サンパウロ","São Paulo",-23.56,-46.63,97.3,112],["上海","Shanghai",31.22,121.43,97.2,169],["コルカタ","Kolkata",22.5,88.32,97.2,151],["リオデジャネイロ","Rio de Janeiro",-22.92,-43.23,97.1,112],["イスタンブール","Istanbul",41.11,29.01,97.0,207],["ラゴス","Lagos",6.45,3.39,97.0,28],["香港","Hong Kong",22.31,114.18,96.9,143],["シドニー","Sydney",-33.92,151.18,96.7,193],["ブエノスアイレス","Buenos Aires",-34.6,-58.4,93.1,51],["ソウル","Seoul",37.57,127.0,93.0,168],["マニラ","Manila",14.61,120.98,93.0,157],["リマ","Lima",-12.05,-77.05,92.9,87],["キンシャサ","Kinshasa",-4.33,15.31,92.9,27],["テヘラン","Tehran",35.67,51.42,92.9,174],["バンコク","Bangkok",13.75,100.51,92.8,132],["台北","Taipei",25.04,121.57,92.8,171],["マドリード","Madrid",40.4,-3.69,92.7,213],["バグダード","Baghdad",33.34,44.39,92.7,129],["カラカス","Caracas",10.5,-66.92,92.5,66],["ヨハネスブルグ","Johannesburg",-26.17,28.03,92.5,22],["ベルリン","Berlin",52.52,13.4,92.5,198],["アテネ","Athens",37.99,23.73,92.5,196],["アディスアベバ","Addis Ababa",9.04,38.7,92.5,2],["カーブル","Kabul",34.52,69.18,92.5,147],["キーウ","Kyiv",50.44,30.51,92.4,208],["ダカール","Dakar",14.72,-17.48,92.4,15],["ウィーン","Vienna",48.2,16.36,92.4,233],["タシュケント","Tashkent",41.31,69.29,92.3,172],["ストックホルム","Stockholm",59.35,18.1,92.1,229],["アムステルダム","Amsterdam",52.35,4.91,92.0,194],["ニューデリー","New Delhi",28.6,77.2,91.5,151],["ベンガルール","Bengaluru",12.97,77.56,85.8,151],["トロント","Toronto",43.7,-79.42,85.7,120],["モンテレイ","Monterrey",25.67,-100.33,85.6,94],["ウルムチ","Ürümqi",43.81,87.57,85.6,169],["成都","Chengdu",30.67,104.07,85.6,169],["メルボルン","Melbourne",-37.82,144.97,85.6,191],["カサブランカ","Casablanca",33.6,-7.62,85.5,13],["バンクーバー","Vancouver",49.28,-123.12,85.4,121],["ドバイ","Dubai",25.23,55.28,85.1,140],["ジュネーヴ","Geneva",46.21,6.14,85.1,238],["オークランド","Auckland",-36.85,174.76,85.1,245],["ダッカ","Dhaka",23.73,90.41,82.1,138],["ハルツーム","Khartoum",15.59,32.53,81.7,25],["ルアンダ","Luanda",-8.84,13.23,81.7,31],["ハノイ","Hanoi",21.04,105.85,81.6,142],["アンカラ","Ankara",39.93,32.86,81.6,207],["アビジャン","Abidjan",5.32,-4.04,81.6,0],["ブラジリア","Brasília",-15.78,-47.92,81.6,112],["ヤンゴン","Yangon",16.79,96.16,81.6,180],["平壌","Pyongyang",39.02,125.75,81.5,163],["ダルエスサラーム","Dar es Salaam",-6.8,39.27,81.5,16],["アルジェ","Algiers",36.77,3.05,81.5,3],["ダマスカス","Damascus",33.5,36.3,81.4,137],["リスボン","Lisbon",38.72,-9.15,81.4,209],["サヌア","Sanaa",15.36,44.2,81.3,124],["ブカレスト","Bucharest",44.44,26.1,81.3,201],["ハバナ","Havana",23.13,-82.37,81.3,82],["クウェート","Kuwait City",29.37,47.98,81.3,154],["サントドミンゴ","Santo Domingo",18.47,-69.9,81.3,111],["アクラ","Accra",5.55,-0.22,81.3,1],["トリポリ","Tripoli",32.89,13.18,81.3,47],["ブダペスト","Budapest",47.5,19.08,81.2,202],["ワルシャワ","Warsaw",52.25,21.0,81.2,236],["クアラルンプール","Kuala Lumpur",3.17,101.7,81.2,153],["ブリュッセル","Brussels",50.84,4.33,81.2,200],["プラハ","Prague",50.09,14.46,81.1,221],["ダブリン","Dublin",53.34,-6.25,81.0,205],["モンロビア","Monrovia",6.31,-10.8,81.0,39],["ヘルシンキ","Helsinki",60.18,24.93,81.0,206],["コペンハーゲン","Copenhagen",55.68,12.56,81.0,204],["オスロ","Oslo",59.92,10.75,80.9,218],["カラチ","Karachi",24.87,66.99,75.1,149],["深圳","Shenzhen",22.55,114.12,74.9,169],["広州","Guangzhou",23.15,113.32,74.9,169],["武漢","Wuhan",30.58,114.27,74.9,169],["天津","Tianjin",39.13,117.2,74.9,169],["チェンナイ","Chennai",13.09,80.28,74.9,151],["ラホール","Lahore",31.56,74.35,74.8,149],["重慶","Chongqing",29.57,106.59,74.8,169],["ハイデラバード","Hyderabad",17.4,78.48,74.8,151],["ホーチミン","Ho Chi Minh City",10.78,106.69,74.7,142],["バルセロナ","Barcelona",41.39,2.18,74.7,213],["サンクトペテルブルク","Saint Petersburg",59.94,30.31,74.7,217],["東莞","Dongguan",23.05,113.74,74.7,169],["瀋陽","Shenyang",41.81,123.45,74.7,169],["プネー","Pune",18.53,73.85,74.7,151],["アフマダーバード","Ahmedabad",23.03,72.58,74.7,151],["チッタゴン","Chattogram",22.33,91.8,74.7,138],["グアダラハラ","Guadalajara",20.67,-103.33,74.6,92],["貴陽","Guiyang",26.58,106.72,74.6,169],["アレクサンドリア","Alexandria",31.2,29.95,74.6,12],["西安","Xi'an",34.28,108.89,74.6,169],["南京","Nanjing",32.05,118.78,74.6,169],["ハルビン","Harbin",45.75,126.65,74.6,169],["スーラト","Surat",21.2,72.84,74.6,151],["ポルトアレグレ","Porto Alegre",-30.05,-51.2,74.6,112],["フォルタレザ","Fortaleza",-3.75,-38.58,74.6,75],["モントリオール","Montreal",45.5,-73.59,74.6,120],["レシフェ","Recife",-8.07,-34.92,74.6,105],["淄博","Zibo",36.8,118.05,74.5,169],["ジッダ","Jeddah",21.52,39.22,74.5,166],["カノ","Kano",12.0,8.52,74.5,28],["ミラノ","Milan",45.47,9.2,74.5,223],["スラバヤ","Surabaya",-7.25,112.75,74.5,145],["メデジン","Medellin",6.28,-75.58,74.5,62],["フランクフルト","Frankfurt",50.1,8.68,74.5,198],["太原","Taiyuan",37.88,112.54,74.5,169],["昆明","Kunming",25.07,102.68,74.5,169],["杭州","Hangzhou",30.25,120.17,74.5,169],["長春","Changchun",43.87,125.34,74.5,169],["テルアビブ","Tel Aviv",32.08,34.77,74.5,146],["ジャイプル","Jaipur",26.92,75.81,74.5,151],["カーンプル","Kanpur",26.46,80.32,74.5,151],["クリチバ","Curitiba",-25.42,-49.32,74.5,112],["サルヴァドール","Salvador",-12.97,-38.48,74.5,57],["アレッポ","Aleppo",36.23,37.17,74.4,137],["ダーバン","Durban",-29.86,30.98,74.4,22],["ナポリ","Naples",40.84,14.24,74.4,223],["蘭州","Lanzhou",36.06,103.79,74.4,169],["福州","Fuzhou",26.08,119.3,74.4,169],["バンドン","Bandung",-6.95,107.57,74.4,145],["グアヤキル","Guayaquil",-2.22,-79.92,74.4,79],["カリ","Cali",3.4,-76.5,74.4,62],["長沙","Changsha",28.2,112.97,74.4,169],["鄭州","Zhengzhou",34.76,113.66,74.4,169],["済南","Jinan",36.68,116.99,74.4,169],["南昌","Nanchang",28.68,115.88,74.4,169],["ナーグプル","Nagpur",21.17,79.09,74.4,151],["マシュハド","Mashhad",36.27,59.57,74.4,174],["マラカイボ","Maracaibo",10.73,-71.66,74.3,66],["プエブラ","Puebla",19.05,-98.2,74.3,92],["メダン","Medan",3.58,98.65,74.3,145],["南寧","Nanning",22.82,108.32,74.3,169],["包頭","Baotou",40.65,109.82,74.3,169],["パトナ","Patna",25.63,85.13,74.3,151],["ベレン","Belém",-1.45,-48.48,74.3,59],["ゴイアニア","Goiânia",-16.72,-49.3,74.3,112],["ハンブルク","Hamburg",53.55,10.0,74.2,198],["パース","Perth",-31.95,115.84,74.2,192],["メッカ","Mecca",21.43,39.82,74.1,166],["ミュンヘン","Munich",48.13,11.57,74.1,198],["チューリッヒ","Zürich",47.38,8.55,74.0,238],["エドモントン","Edmonton",53.55,-113.5,74.0,73],["チュニス","Tunis",36.8,10.18,70.4,48],["ポルトープランス","Port-au-Prince",18.54,-72.34,70.3,100],["アスンシオン","Asunción",-25.29,-57.64,70.3,56],["ベイルート","Beirut",33.87,35.51,70.3,133],["バクー","Baku",40.4,49.86,70.3,131],["ミンスク","Minsk",53.9,27.56,70.3,215],["モンテビデオ","Montevideo",-34.86,-56.17,70.2,95],["ロメ","Lomé",6.13,1.22,70.2,30],["ハラレ","Harare",-17.82,31.04,70.2,21],["カンパラ","Kampala",0.32,32.58,70.2,24],["ラバト","Rabat",34.03,-6.84,70.2,13],["マプト","Maputo",-25.95,32.59,70.2,35],["アブジャ","Abuja",9.09,7.53,70.2,28],["アンタナナリボ","Antananarivo",-18.91,47.51,70.2,239],["キト","Quito",-0.21,-78.5,70.2,79],["サンサルバドル","San Salvador",13.71,-89.2,70.2,74],["バマコ","Bamako",12.65,-8.0,70.2,5],["コナクリ","Conakry",9.53,-13.68,70.2,14],["ヤウンデ","Yaoundé",3.87,11.51,70.2,18],["プノンペン","Phnom Penh",11.55,104.91,70.2,162],["ラパス","La Paz",-16.5,-68.15,70.2,86],["ルサカ","Lusaka",-15.41,28.28,70.1,33],["プレトリア","Pretoria",-25.7,28.23,70.1,22],["パナマシティ","Panama City",8.97,-79.53,70.1,98],["サンホセ","San José",9.94,-84.09,70.1,70],["ブラザヴィル","Brazzaville",-4.26,15.28,70.1,10],["オタワ","Ottawa",45.42,-75.7,70.1,120],["ソフィア","Sofia",42.69,23.31,70.1,228],["ワガドゥグー","Ouagadougou",12.37,-1.53,70.1,44],["テグシガルパ","Tegucigalpa",14.1,-87.22,70.0,118],["ニアメ","Niamey",13.52,2.11,70.0,42],["ドゥシャンベ","Dushanbe",38.56,68.77,70.0,141],["マナグア","Managua",12.15,-86.27,70.0,88],["カトマンズ","Kathmandu",27.72,85.31,70.0,150],["モガディシュ","Mogadishu",2.07,45.36,70.0,38],["アンマン","Amman",31.95,35.93,70.0,126],["キングストン","Kingston",17.98,-76.77,70.0,85],["ンジャメナ","N'Djamena",12.12,15.05,70.0,41],["グアテマラシティ","Guatemala City",14.62,-90.53,70.0,78],["トビリシ","Tbilisi",41.73,44.79,70.0,173],["ベオグラード","Belgrade",44.82,20.47,70.0,197],["ティラナ","Tirana",41.33,19.82,70.0,231],["エレバン","Yerevan",40.18,44.51,70.0,182],["ネピドー","Naypyidaw",19.77,96.12,70.0,180],["エルサレム","Jerusalem",31.78,35.21,70.0,146],["アシガバート","Ashgabat",37.95,58.38,69.9,128],["フリータウン","Freetown",8.47,-13.24,69.9,19],["イスラマバード","Islamabad",33.7,73.16,69.9,149],["マスカット","Muscat",23.61,58.59,69.9,158],["ウランバートル","Ulaanbaatar",47.92,106.91,69.9,176],["リガ","Riga",56.95,24.1,69.9,222],["ビシュケク","Bishkek",42.88,74.58,69.9,134],["ザグレブ","Zagreb",45.8,16.0,69.9,237],["ヌアクショット","Nouakchott",18.09,-15.98,69.9,43],["ヴィエンチャン","Vientiane",17.97,102.6,69.9,177],["バンギ","Bangui",4.37,18.56,69.9,6],["コトヌー","Cotonou",6.4,2.52,69.9,45],["アブダビ","Abu Dhabi",24.47,54.37,69.8,140],["キシナウ","Chișinău",47.01,28.86,69.8,203],["アスマラ","Asmara",15.33,38.93,69.8,4],["リロングウェ","Lilongwe",-13.98,33.78,69.8,9],["リーブルビル","Libreville",0.39,9.46,69.8,29],["サラエヴォ","Sarajevo",43.85,18.38,69.8,226],["ブルームフォンテーン","Bloemfontein",-29.12,26.23,69.7,22],["ヴィリニュス","Vilnius",54.68,25.32,69.7,234],["ハルゲイサ","Hargeisa",9.56,44.07,69.7,38],["ビサウ","Bissau",11.87,-15.6,69.6,8],["マセル","Maseru",-29.32,27.48,69.6,36],["タリン","Tallinn",59.43,24.73,69.6,230],["バレッタ","Valletta",35.9,14.51,69.6,214],["ウェリントン","Wellington",-41.3,174.78,69.6,245],["ポートモレスビー","Port Moresby",-9.46,147.19,69.5,253],["アスタナ","Astana",51.18,71.43,69.5,165],["バンダルスリブガワン","Bandar Seri Begawan",4.88,114.93,69.5,135],["キャンベラ","Canberra",-35.28,149.13,69.5,193],["ディリ","Dili",-8.56,125.58,69.4,139],["ジョージタウン","Georgetown",6.8,-58.17,69.4,80],["パラマリボ","Paramaribo",5.84,-55.17,69.4,99],["ウィントフック","Windhoek",-22.57,17.08,69.4,49],["スクレ","Sucre",-19.04,-65.26,69.4,86],["ナッソー","Nassau",25.08,-77.35,69.4,96],["ニコシア","Nicosia",35.17,33.37,69.4,159],["コロンボ","Colombo",6.93,79.86,69.3,136],["ヤムスクロ","Yamoussoukro",6.82,-5.28,69.3,0],["ハボローネ","Gaborone",-24.65,25.91,69.3,20],["レイキャビク","Reykjavík",64.15,-21.95,69.2,185],["マラボ","Malabo",3.75,8.78,69.2,34],["スバ","Suva",-18.13,178.44,69.2,247],["マレ","Malé",4.17,73.5,69.1,242],["プライア","Praia",14.92,-23.52,69.1,184],["ティンプー","Thimphu",27.47,89.64,69.0,175],["ホニアラ","Honiara",-9.44,159.95,68.9,249],["サントメ","São Tomé",0.33,6.73,68.9,46],["アピア","Apia",-13.84,-171.74,68.8,244],["ポートビラ","Port Vila",-17.73,168.32,68.6,246],["ヌクアロファ","Nuku'alofa",-21.14,-175.22,68.6,255],["ヴィクトリア","Victoria",-4.62,55.45,68.5,241],["ベルモパン","Belmopan",17.25,-88.77,68.2,60],["高雄","Kaohsiung",22.63,120.27,63.4,171],["サンタクルス","Santa Cruz de la Sierra",-17.75,-63.23,63.3,86],["ブリスベン","Brisbane",-27.45,153.03,63.3,188],["バレンシア","Valencia",10.23,-67.98,63.2,66],["ムルターン","Multan",30.2,71.45,63.2,149],["ハイデラバード","Hyderabad",25.38,68.37,63.2,149],["ティフアナ","Tijuana",32.5,-117.08,63.2,119],["淮南","Huainan",32.63,116.98,63.2,169],["汕頭","Shantou",23.37,116.67,63.2,169],["パレンバン","Palembang",-2.98,104.75,63.2,145],["リヨン","Lyon",45.77,4.83,63.2,219],["チチハル","Qiqihar",47.35,123.99,63.2,169],["ヴィシャーカパトナム","Visakhapatnam",17.73,83.3,63.2,151],["エスファハーン","Isfahan",32.7,51.7,63.2,174],["ボーパール","Bhopal",23.25,77.41,63.2,151],["コーヤンブットゥール","Coimbatore",11.0,76.95,63.2,151],["マナウス","Manaus",-3.1,-60.0,63.2,89],["コルドバ","Córdoba",-31.4,-64.18,63.2,53],["ジャムシェードプル","Jamshedpur",22.79,86.2,63.1,151],["グラスゴー","Glasgow",55.88,-4.25,63.1,211],["セビリア","Seville",37.41,-5.98,63.1,213],["ペシャーワル","Peshawar",34.01,71.53,63.1,149],["ニジニ・ノヴゴロド","Nizhny Novgorod",56.33,44.0,63.1,217],["エカテリンブルク","Yekaterinburg",56.85,60.6,63.1,181],["サマーラ","Samara",53.2,50.15,63.1,224],["ノヴォシビルスク","Novosibirsk",55.03,82.96,63.1,160],["ダバオ","Davao",7.11,125.63,63.1,157],["スマラン","Semarang",-6.96,110.42,63.1,145],["マカッサル","Makassar",-5.14,119.43,63.1,156],["ルブンバシ","Lubumbashi",-11.68,27.48,63.1,32],["ベンガジ","Benghazi",32.12,20.06,63.1,47],["アルマトイ","Almaty",43.33,76.91,63.1,125],["シーラーズ","Shiraz",29.63,52.57,63.1,174],["アムリトサル","Amritsar",31.64,74.87,63.1,151],["ヴァーラーナシー","Varanasi",25.33,83.0,63.1,151],["アサンソル","Asansol",23.69,86.98,63.1,151],["マドゥライ","Madurai",9.92,78.12,63.1,151],["アデレード","Adelaide",-34.93,138.6,63.1,187],["コジコーデ","Kozhikode",11.25,75.77,63.0,151],["アデン","Aden",12.78,45.01,63.0,124],["フェズ","Fez",34.06,-5.0,63.0,13],["ポート・エリザベス","Port Elizabeth",-33.97,25.6,63.0,22],["ヴォルゴグラード","Volgograd",48.71,44.5,63.0,235],["ウファ","Ufa",54.79,56.04,63.0,181],["カザン","Kazan",55.75,49.12,63.0,217],["クラスノヤルスク","Krasnoyarsk",56.02,92.86,63.0,152],["メリダ","Mérida",20.97,-89.62,63.0,91],["ペルミ","Perm",58.0,56.25,63.0,181],["西寧","Xining",36.62,101.77,63.0,169],["桂林","Guilin",25.28,110.28,63.0,169],["銀川","Yinchuan",38.47,106.27,63.0,169],["ビライ","Bhilai",21.22,81.43,63.0,151],["フロリアノーポリス","Florianópolis",-27.58,-48.52,63.0,112],["カルガリー","Calgary",51.08,-114.08,63.0,73],["メンドーサ","Mendoza",-32.88,-68.82,63.0,54],["ウアンボ","Huambo",-12.75,15.76,63.0,31],["ブヴァネーシュヴァル","Bhubaneswar",20.27,85.83,62.9,151],["シウダーグアヤナ","Ciudad Guayana",8.37,-62.62,62.9,66],["サマルカンド","Samarkand",39.67,66.94,62.9,167],["トルヒーリョ","Trujillo",-8.12,-79.02,62.9,87],["マラケシュ","Marrakesh",31.63,-8.0,62.9,13],["セブ","Cebu",10.32,123.9,62.9,157],["チワワ","Chihuahua",28.65,-106.09,62.9,68],["アカプルコ","Acapulco",16.85,-99.92,62.9,92],["ソコト","Sokoto",13.06,5.24,62.9,28],["バレンシア","Valencia",39.49,-0.4,62.9,213],["パダン","Padang",-0.96,100.36,62.9,145],["パレルモ","Palermo",38.13,13.35,62.9,223],["モンバサ","Mombasa",-4.04,39.69,62.9,40],["カルタヘナ","Cartagena",10.4,-75.52,62.9,62],["バルパライソ","Valparaíso",-33.05,-71.62,62.9,110],["コンセプシオン","Concepción",-36.83,-73.05,62.9,110],["テッサロニキ","Thessaloniki",40.7,22.88,62.9,196],["カンポ・グランデ","Campo Grande",-20.45,-54.62,62.9,64],["カンダハール","Kandahar",31.61,65.69,62.9,147],["オラン","Oran",35.71,-0.62,62.9,3],["ブラワヨ","Bulawayo",-20.17,28.58,62.8,21],["バルナウル","Barnaul",53.35,83.75,62.8,161],["イルクーツク","Irkutsk",52.32,104.25,62.8,144],["ウラジオストク","Vladivostok",43.13,131.91,62.8,178],["ベラクルス","Veracruz",19.18,-96.16,62.8,92],["エヌグ","Enugu",6.45,7.5,62.8,28],["バンジャルマシン","Banjarmasin",-3.33,114.58,62.8,156],["ルクソール","Luxor",25.7,32.65,62.8,12],["キクウィト","Kikwit",-5.03,18.85,62.8,27],["ウィニペグ","Winnipeg",49.88,-97.17,62.8,123],["ケベック","Quebec City",46.84,-71.25,62.8,120],["ポートスーダン","Port Sudan",19.62,37.22,62.7,25],["ベイラ","Beira",-19.82,34.87,62.7,35],["トムスク","Tomsk",56.49,84.98,62.7,152],["トゥストラ・グティエレス","Tuxtla Gutiérrez",16.75,-93.15,62.7,92],["カンクン","Cancún",21.17,-86.83,62.7,65],["カシュガル","Kashgar",39.48,75.97,62.7,169],["カラガンダ","Karaganda",49.88,73.12,62.7,125],["フェイラ・デ・サンタナ","Feira de Santana",-12.25,-38.97,62.7,57],["マカパ","Macapá",0.03,-51.05,62.7,59],["マル・デル・プラタ","Mar del Plata",-38.0,-57.58,62.7,51],["ニューカッスル","Newcastle",-32.85,151.82,62.7,193],["サン・クリストバル","San Cristóbal",7.77,-72.25,62.6,66],["クスコ","Cuzco",-13.53,-71.97,62.6,87],["ニャラ","Nyala",12.06,24.89,62.6,25],["カッサラ","Kassala",15.46,36.39,62.6,25],["アルハンゲリスク","Arkhangelsk",64.57,40.55,62.6,217],["スルグト","Surgut",61.26,73.43,62.6,181],["イロイロ","Iloilo",10.71,122.55,62.6,157],["ザンジバルシティ","Zanzibar City",-6.16,39.2,62.6,16],["ホータン","Hotan",37.1,79.93,62.6,169],["コルヴェジ","Kolwezi",-10.72,25.47,62.6,32],["ハリファックス","Halifax",44.65,-63.6,62.6,81],["ポサーダス","Posadas",-27.36,-55.89,62.6,53],["クライストチャーチ","Christchurch",-43.54,172.63,62.6,245],["ムルマンスク","Murmansk",68.97,33.1,62.5,217],["チタ","Chita",52.06,113.47,62.5,179],["ムベヤ","Mbeya",-8.89,33.43,62.5,16],["アントファガスタ","Antofagasta",-23.65,-70.4,62.5,110],["ビクトリア","Victoria",48.43,-123.35,62.5,121],["マルア","Maroua",10.6,14.32,62.5,18],["ザンデール","Zinder",13.8,8.98,62.4,42],["タクナ","Tacna",-18.0,-70.25,62.4,87],["イカ","Ica",-14.07,-75.73,62.4,87],["ナカラ","Nacala",-14.52,40.72,62.4,35],["ブラーツク","Bratsk",56.16,101.62,62.4,144],["ヤクーツク","Yakutsk",62.03,129.74,62.4,179],["マタディ","Matadi",-5.82,13.45,62.4,27],["イキケ","Iquique",-20.25,-70.13,62.4,110],["サンタレン","Santarém",-2.43,-54.7,62.4,109],["ボア・ヴィスタ","Boa Vista",2.82,-60.67,62.4,61],["バイアブランカ","Bahía Blanca",-38.74,-62.27,62.4,51],["ベルゲン","Bergen",60.39,5.32,62.3,218],["ペトロパブロフスク・カムチャツキー","Petropavlovsk-Kamchatsky",53.06,158.62,62.3,148],["タラカン","Tarakan",3.3,117.63,62.3,156],["ラサ","Lhasa",29.65,91.1,62.3,169],["サスカトゥーン","Saskatoon",52.17,-106.67,62.3,117],["トロンハイム","Trondheim",63.42,10.42,62.2,218],["嘉峪関","Jiayuguan",39.82,98.3,62.2,169],["ブンバ","Bumba",2.19,22.46,62.2,27],["アベシェ","Abéché",13.84,20.83,62.2,41],["バルディビア","Valdivia",-39.8,-73.25,62.2,110],["プエルトモント","Puerto Montt",-41.47,-72.93,62.2,110],["ゴンダール","Gondar",12.61,37.46,62.2,2],["マラバ","Marabá",-5.35,-49.12,62.2,109],["レジャイナ","Regina",50.45,-104.62,62.2,106],["アガデス","Agadez",17.0,7.98,62.1,42],["ワーウ","Wau",7.7,27.99,62.1,23],["ポールジャンティ","Port-Gentil",-0.72,8.78,62.1,29],["プンタ・アレーナス","Punta Arenas",-53.16,-70.94,62.1,110],["セントジョンズ","St. John's",47.58,-52.68,62.1,113],["コモドーロ・リバダビア","Comodoro Rivadavia",-45.87,-67.5,62.1,52],["ガルダイア","Ghardaia",32.49,3.67,62.1,3],["タウンズビル","Townsville",-19.25,146.77,62.1,188],["マガダン","Magadan",59.57,150.81,62.0,155],["セブハ","Sabha",27.03,14.43,62.0,47],["サンダーベイ","Thunder Bay",48.45,-89.27,62.0,120],["ダーウィン","Darwin",-12.43,130.85,62.0,189],["サンフアン","San Juan",18.44,-66.07,62,103],["釜山","Busan",35.16,129.05,62,168],["エルデネト","Erdenet",49.05,104.12,61.9,176],["リオ・ガジェゴス","Río Gallegos",-51.63,-69.22,61.9,55],["リベラルタ","Riberalta",-10.98,-66.1,61.9,86],["タマンラセット","Tamanrasset",22.79,5.52,61.9,3],["ホバート","Hobart",-42.85,147.3,61.9,190],["カイエンヌ","Cayenne",4.93,-52.33,61.8,67],["トンブクトゥ","Timbuktu",16.77,-3.02,61.8,5],["クルゼイロ・ド・スル","Cruzeiro do Sul",-7.63,-72.67,61.8,108],["レティシア","Leticia",-4.2,-69.96,61.8,62],["ビリェナ","Vilhena",-12.72,-60.12,61.8,102],["ジ＝パラナ","Ji-Paraná",-10.83,-61.97,61.8,102],["トロムソ","Tromsø",69.64,18.99,61.7,218],["ハミルトン","Hamilton",32.29,-64.78,61.7,183],["アタール","Atar",20.52,-13.05,61.6,43],["シャーロットタウン","Charlottetown",46.25,-63.13,61.6,93],["ジェンネ","Djenné",13.9,-4.55,61.5,5],["グルートフォンテイン","Grootfontein",-19.57,18.12,61.4,49],["ホワイトホース","Whitehorse",60.72,-135.05,61.4,122],["アリススプリングス","Alice Springs",-23.7,133.88,61.4,189],["イエローナイフ","Yellowknife",62.44,-114.4,61.3,73],["ヌーク","Nuuk",64.2,-51.73,61.2,97],["プリンスルパート","Prince Rupert",54.32,-130.33,61.2,121],["ンデレ","N'Délé",8.41,20.65,61.1,6],["オボ","Obo",5.4,26.5,61.1,6],["メノングエ","Menongue",-14.67,17.7,61.1,31],["アナディリ","Anadyr",64.74,177.47,61.0,127],["ティクシ","Tiksi",71.63,128.83,60.8,179],["ミトゥー","Mitú",1.2,-70.17,60.8,62],["パラナ","Palana",59.08,159.95,60.6,148],["プエルト・デセアド","Puerto Deseado",-47.75,-65.9,60.5,55],["スタンリー","Stanley",-51.7,-57.85,60.3,186],["ネーン","Nain",56.55,-61.69,60.1,81],["ディクソン","Dikson",73.51,80.55,60.0,152],["チャーチル","Churchill",58.77,-94.17,60.0,123],["ナウヤート","Naujaat",66.53,-86.28,60.0,104],["シウダー・フアレス","Ciudad Juárez",31.69,-106.42,60,69],["アークティックベイ","Arctic Bay",73.03,-85.17,59.8,84],["フォートグッドホープ","Fort Good Hope",66.27,-128.63,59.8,73],["ニシュネヤンスク","Nizhneyansk",71.43,136.07,59.6,178],["レゾリュート","Resolute",74.68,-94.9,59.4,107],["ドーハ","Doha",25.29,51.53,59.2,164],["フォートセバーン","Fort Severn",55.98,-87.65,59.1,120],["ジブチ","Djibouti",11.6,43.15,59.0,17],["キガリ","Kigali",-1.95,30.06,58.9,26],["ポートルイス","Port Louis",-20.17,57.5,58.8,243],["マナーマ","Manama",26.24,50.58,58.8,130],["プリシュティナ","Pristina",42.67,21.17,58.7,197],["スコピエ","Skopje",42.0,21.43,58.7,227],["ブラチスラヴァ","Bratislava",48.15,17.12,58.6,199],["ポートオブスペイン","Port of Spain",10.65,-61.52,58.5,101],["リュブリャナ","Ljubljana",46.06,14.51,58.5,210],["ブジュンブラ","Bujumbura",-3.38,29.36,58.5,11],["ブリッジタウン","Bridgetown",13.1,-59.62,58.3,58],["ポドゴリツァ","Podgorica",42.47,19.27,58.2,220],["ムババーネ","Mbabane",-26.32,31.13,58.0,37],["ジュバ","Juba",4.83,31.58,58.0,23],["キングスタウン","Kingstown",13.15,-61.21,57.7,116],["バンジュール","Banjul",13.45,-16.59,57.6,7],["カストリーズ","Castries",14.0,-61.0,57.6,115],["セントジョンズ","Saint John's",17.12,-61.85,57.6,50],["セントジョージズ","St. George's",12.05,-61.74,57.5,77],["ロゾー","Roseau",15.3,-61.39,57.4,72],["バセテール","Basseterre",17.3,-62.72,57.3,114],["レオン","León",21.15,-101.7,52.2,92],["トレオン","Torreón",25.57,-103.42,52.1,94],["サン・ルイス・ポトシ","San Luis Potosí",22.17,-101.0,52.0,92],["マサトラン","Mazatlán",23.24,-106.42,52,90],["タンピコ","Tampico",22.25,-97.86,52,94],["メヒカリ","Mexicali",32.65,-115.48,51.9,119],["クリアカン","Culiacán",24.83,-107.38,51.9,90],["エルモシージョ","Hermosillo",29.1,-110.95,51.8,83],["マタモロス","Matamoros",25.88,-97.5,51.7,94],["オアハカ","Oaxaca",17.08,-96.67,51.7,92],["ヌエボ・ラレド","Nuevo Laredo",27.5,-99.55,51.5,94],["ラパス","La Paz",24.14,-110.32,51.3,90],["ノガレス","Nogales",31.3,-110.94,51.3,83],["コリマ","Colima",19.23,-103.72,51.3,92],["カンペチェ","Campeche",19.83,-90.5,51.3,91],["グアイマス","Guaymas",27.93,-110.89,51.0,83],["ノースベイ","North Bay",46.3,-79.45,50.7,120],["シドニー","Sydney",46.07,-60.18,50.6,81],["ブランドン","Brandon",49.83,-99.95,50.5,123],["ティミンズ","Timmins",48.47,-81.33,50.5,120],["フォートマクマレー","Fort McMurray",56.73,-111.38,50.3,73],["フォート・セント・ジョン","Fort St. John",56.25,-120.83,50.3,71],["トンプソン","Thompson",55.75,-97.87,50.1,123],["ラブラドール・シティ","Labrador City",52.94,-66.92,50.0,76],["イカルイト","Iqaluit",63.75,-68.5,49.8,84],["ピース・リバー","Peace River",56.23,-117.28,49.7,73],["アルビアト","Arviat",61.11,-94.06,49.3,104],["ケンブリッジ・ベイ","Cambridge Bay",69.12,-105.03,49.2,63],["イグルーリク","Igloolik",69.26,-81.79,49.2,84],["クグルクトゥク","Kugluktuk",67.8,-115.13,49.1,107],["ドーソン・シティ","Dawson City",64.07,-139.42,49.1,122],["クージュアラピク","Kuujjuarapik",55.28,-77.77,49.1,120],["クージュアク","Kuujjuaq",58.1,-68.4,49.1,120],["タロヨーク","Taloyoak",69.53,-93.53,48.9,63],["フォートスミス","Fort Smith",60.0,-111.88,48.7,73],["チェスターフィールド・インレット","Chesterfield Inlet",63.34,-90.7,48.6,104],["モロニ","Moroni",-11.7,43.24,36.1,240],["ルクセンブルク","Luxembourg",49.61,6.13,36.0,212],["アンドラ・ラ・ベリャ","Andorra la Vella",42.5,1.52,35.7,195],["モナコ","Monaco",43.74,7.41,35.6,216],["サウス・タラワ","South Tarawa",1.34,173.02,35.5,254],["マジュロ","Majuro",7.1,171.38,35.4,250],["マルキョク","Melekeok",7.49,134.63,34.8,251],["パリキール","Palikir",6.92,158.15,34.7,252],["フナフティ","Funafuti",-8.52,179.22,34.7,248],["ファドゥーツ","Vaduz",47.13,9.52,24.6,232],["サンマリノ","San Marino",43.94,12.44,24.5,225]];   // 世界の町：名前・英語の名前・緯度・経度・順番・時間帯
  var NU = CT.length, NA = NU + CW.length, HOME = false, MET = "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=";
  var WMS = "https://nowcoast.noaa.gov/geoserver/satellite/ows?service=WMS&version=1.3.0&", API = "https://api.weather.gov/", BOX = [50.5, -165, 14, -54], HR = 3600;
  var FC = {}, run = 0, wait = [], tCloud = 0, tAl = 0, bCloud = false, bAl = false, WARNJ = { "Winter Storm": "冬の嵐の警報", "Blizzard": "ふぶきの警報", "Ice Storm": "こおる雨の警報", "Lake Effect Snow": "大雪の警報", "Snow Squall": "ふぶきの警報", "Flood": "洪水の警報", "Flash Flood": "急な洪水の警報", "Coastal Flood": "高潮の警報", "Storm Surge": "高潮の警報", "High Wind": "強い風の警報", "Extreme Wind": "強い風の警報", "Hurricane": "ハリケーン警報", "Tropical Storm": "熱帯の嵐の警報", "Extreme Cold": "きびしい寒さの警報", "Extreme Heat": "きびしい暑さの警報", "Excessive Heat": "きびしい暑さの警報", "Red Flag": "山火事に注意の警報", "Dust Storm": "砂あらしの警報", "High Surf": "高い波の警報", "Avalanche": "なだれの警報", "Freeze": "強い霜の警報", "Tsunami": "津波警報", "Tornado": "たつまき警報", "Severe Thunderstorm": "はげしい雷雨の警報" };
  function warnName(e) { var k = e.replace(/ Warning$/, ""); return EN ? e : WARNJ[k] || null; }
  function get(u, txt) {
    var c = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (c) c.abort(); }, 25000);
    return fetch(u, c ? { signal: c.signal } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return txt ? r.text() : r.json(); }).then(function (v) { clearTimeout(tm); return v; }, function (e) { clearTimeout(tm); throw e; });
  }
  var needAsk = false, seesUs = false;
  function touch() { layoutKey = ""; dirty = true; }

  // 雲：灰色の絵 → 白い雲だけが残る、すき通った絵。絵のはしは、だんだん消す
  function cook(im) {
    var w = im.naturalWidth, h = im.naturalHeight, c = mk(w, h), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    var d = x.getImageData(0, 0, w, h), a = d.data, n = 8, mw = Math.ceil(w / n), mh = Math.ceil(h / n), m = new Float32Array(mw * mh), i, X, Y, k;
    for (Y = 0; Y < mh; Y++) for (X = 0; X < mw; X++) m[Y * mw + X] = a[(Math.min(h - 1, Y * n + 4) * w + Math.min(w - 1, X * n + 4)) * 4] > 40 ? 1 : 0;
    var R = Math.max(2, Math.round(w / 1600 * 26 * 0.95 / n));
    for (k = 0; k < 6; k++) {   // ぼかし（たて・よこ3回ずつ）。絵の外は0とみなす
      var o = new Float32Array(mw * mh), hz = k % 2 === 0, L = hz ? mw : mh, M = hz ? mh : mw, st = hz ? 1 : mw, sm = hz ? mw : 1;
      for (Y = 0; Y < M; Y++) { var q = 0, b = Y * sm; for (X = 0; X <= Math.min(R, L - 1); X++) q += m[b + X * st]; for (X = 0; X < L; X++) { o[b + X * st] = q / (2 * R + 1); if (X + R + 1 < L) q += m[b + (X + R + 1) * st]; if (X - R >= 0) q -= m[b + (X - R) * st]; } }
      m = o;
    }
    for (i = 0; i < a.length; i += 4) { var v = a[i], u = v <= 136 ? 0 : v >= 196 ? 1 : (v - 136) / 60, t = v <= 140 ? 0 : v >= 205 ? 1 : (v - 140) / 65; a[i] = 205 + 50 * t; a[i + 1] = 218 + 37 * t; a[i + 2] = 236 + 19 * t; a[i + 3] = 245 * Math.pow(u, 0.9); }
    x.putImageData(d, 0, 0);
    var mc = mk(mw, mh), mx = mc.getContext("2d"), md = mx.createImageData(mw, mh); for (i = 0; i < m.length; i++) md.data[i * 4 + 3] = Math.max(0, Math.min(255, (m[i] * 255 - 132) * 2.15)); mx.putImageData(md, 0, 0);
    x.globalCompositeOperation = "destination-in"; x.imageSmoothingEnabled = true; x.drawImage(mc, 0, 0, mw * n, mh * n); x.globalCompositeOperation = "source-over"; return c;
  }
  function mxy(la, lo) { return [lo * 20037508.342789244 / 180, Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 6378137]; }
  function clouds() {
    if (bCloud || Date.now() - tCloud < 600000) return; bCloud = true;
    get(WMS + "request=GetCapabilities", 1).then(function (x) {
      var m = /<Name>goes_longwave_imagery<\/Name>[\s\S]*?<Dimension name="time"[^>]*>([^<]*)</.exec(x), T = m[1].split(",").map(function (v) { return Date.parse(v.trim()) / 1000; }).filter(function (v) { return v > 0; }).sort(function (a, b) { return a - b; }), last = T[T.length - 1], want = [last];
      if (Date.now() / 1000 - last > 3 * HR) throw new Error("old");   // 3時間より古い雲は「今」として出さない
      for (var g0 = last - last % HR; g0 >= last - 6 * HR; g0 -= HR) { var n = T.reduce(function (a, b) { return Math.abs(b - g0) < Math.abs(a - g0) ? b : a; }); if (Math.abs(n - g0) <= 420 && last - n >= 900 && want.indexOf(n) < 0) want.push(n); }
      var a = mxy(BOX[2], BOX[1]), b = mxy(BOX[0], BOX[3]), w = HOME ? 1500 : small ? 800 : 1100, h = Math.round(w * (b[1] - a[1]) / (b[0] - a[0])), keep = {}; want.forEach(function (t) { if (IM[t]) keep[t] = IM[t]; }); var old = IM; IM = keep;
      if (!keep[last]) for (var k in old) if (D.f.length && +k === D.f[D.f.length - 1][0]) IM[k] = old[k];   // 新しい絵がとどくまで、前の絵を残す
      var i = 0; bCloud = false; tCloud = Date.now(); errT = "";
      function set() { D.f = Object.keys(IM).filter(function (k) { return IM[k].ok; }).map(function (k) { return [+k, k]; }).sort(function (x, y) { return x[0] - y[0]; }); if (i >= want.length) D.wait = false; touch(); paint(); }
      (function next() {
        if (i >= want.length) { set(); return; } var t = want[i++]; if (IM[t] && IM[t].ok) { next(); return; }
        var im = new Image(), done = false, end = function () { if (done) return; done = true; set(); next(); }; im.crossOrigin = "anonymous";
        im.onload = function () { try { IM[t] = { ok: true, im: cook(im) }; } catch (e) { SkyUsten.err = String(e).slice(0, 200); } end(); }; im.onerror = end; setTimeout(end, 25000);
        im.src = WMS + "request=GetMap&layers=goes_longwave_imagery&styles=&crs=EPSG:3857&bbox=" + [a[0], a[1], b[0], b[1]].map(function (v) { return v.toFixed(0); }).join(",") + "&width=" + w + "&height=" + h + "&format=image/jpeg&time=" + new Date(t * 1000).toISOString().slice(0, 17) + "00Z";
      })();
    }).catch(function (e) { bCloud = false; tCloud = Date.now() - 480000; D.wait = false; if (D.f.length && Date.now() / 1000 - D.f[D.f.length - 1][0] > 3 * HR) D.f = []; SkyUsten.err = "cloud " + e; paint(); });
  }

  // 予報：画面に出す町だけ、4つずつ聞く
  function kind(s, pop) {
    var l = s.toLowerCase(), wet = /rain|drizzle|shower|snow|flurr|sleet|freezing (rain|drizzle)|thunder|t-storm|ice pellets|wintry/.test(l.replace(/blowing snow/g, ""));
    if (wet && (pop >= 30 || (pop == null && /likely/.test(l)))) {
      var may = pop != null && pop < 60, sn = /snow|flurr|wintry/.test(l), fz = /freezing (rain|drizzle)|sleet|ice pellets/.test(l), r = /rain|drizzle|showers/.test(l.replace(/freezing (rain|drizzle)/g, "").replace(/snow showers/g, "snow")), th = /thunder|t-storm/.test(l), k = "r", w = ["雨", "rain"];
      if (sn && !r && !fz) { k = "s"; w = ["雪", "snow"]; } else if (fz && !sn) { k = "m"; w = ["こおる雨", "freezing rain"]; } else if (sn) { k = "m"; w = ["雨か雪", "rain or snow"]; } else if (th) { k = "t"; w = ["雷雨", "thunderstorms"]; }
      return [k + (may ? "1" : "2"), L2(w[0] + (may ? "かも" : ""), (may ? "chance of " : "") + w[1])];
    }
    if (/partly/.test(l)) return ["c2", L2("晴れとくもり", "sun and clouds")]; if (/mostly (sunny|clear)/.test(l)) return ["c1", L2("晴れ", "clear")];
    if (/cloudy/.test(l)) return ["c3", L2("くもり", "cloudy")]; if (/sunny|clear/.test(l)) return ["c1", L2("晴れ", "clear")];
    if (/fog/.test(l)) return ["f", L2("きり", "fog")]; if (/smoke|haze/.test(l)) return ["f", L2("けむり・かすみ", "smoke or haze")]; if (wet) return ["c3", L2("くもり", "cloudy")];
    return null;
  }
  function skyIcon(u) { var m = /\/(?:wind_)?(skc|few|sct|bkn|ovc)\b/.exec(u || ""); return !m ? null : m[1] === "skc" || m[1] === "few" ? ["c1", L2("晴れ", "clear")] : m[1] === "sct" ? ["c2", L2("晴れとくもり", "sun and clouds")] : ["c3", L2("くもり", "cloudy")]; }
  function take(i, j) {
    var o = {}, z0 = /([+-])(\d\d):(\d\d)$/.exec(j.properties.periods[0].startTime); function put(d) { return o[d] = o[d] || {}; }
    j.properties.periods.slice(0, 8).forEach(function (p) {
      var d = p.startTime.slice(0, 10), h = +p.startTime.slice(11, 13), late = h >= 15, pop = p.probabilityOfPrecipitation && p.probabilityOfPrecipitation.value, k = kind(p.shortForecast || "", pop) || skyIcon(p.icon);
      if (p.isDaytime) { put(d).hi = p.temperature; if (k) put(d).d = [k[0], k[1], pop]; }
      else { put(late ? addD(d, 1) : d).lo = p.temperature; if (k) put(late ? d : addD(d, -1)).n = [k[0], k[1], pop]; }
    });
    FC[i] = { t: Date.now(), d: o, n: 0, off: z0 ? (z0[1] === "-" ? -1 : 1) * (+z0[2] * 60 + +z0[3]) : null }; delete OF[i];
  }
  // 町の今の日にちと時（時間帯は10分おきに計算し直す）
  var OF = {};
  function offs(i) {
    var o = OF[i], now = Date.now(); if (o && now - o.t < 600000) return o.v; var v = null;
    if (i < NU) v = FC[i] && FC[i].off != null ? FC[i].off : Math.round(CT[i][3] / 15) * 60;
    else { var c = CW[i - NU]; try { var p = {}; new Intl.DateTimeFormat("en-CA", { timeZone: TZ[c[5]], year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(now)).forEach(function (x) { p[x.type] = x.value; }); v = Math.round((Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) - now) / 900000) * 15; } catch (e) { v = Math.round(c[3] / 15) * 60; } }
    OF[i] = { t: now, v: v }; return v;
  }
  function dayOf(i, k) {   // k＝きょう0・あす1・あさって2 → その町の［日にち, 夜の絵にするか］
    if (us) return [days[k][0], days[k][2]];
    var l = new Date(Date.now() + offs(i) * 60000); return [addD(l.toISOString().slice(0, 10), k), k === 0 && l.getUTCHours() >= (i < NU ? 18 : 16)];
  }
  function deg(v, i) { if (v == null) return null; if (EN && us && i >= NU) v = v * 1.8 + 32; if (EN && !us && i < NU) v = (v - 32) / 1.8; v = Math.round(v); return v === 0 ? 0 : v; }

  // ノルウェー気象局の予報（1時間・6時間おき）を、日ごとの 昼（6〜18時）・夜・最高・最低 にまとめる
  function part(b) {
    if (!b || b.h < 3) return null; var f = b.w / b.h, m = b.mm, mm = Math.round(m * 10) / 10;
    if (m >= 1 || b.w >= 3) {
      var a = b.r + b.s + b.m, k = "r", w = ["雨", "rain"]; if (b.s >= a * 0.8) { k = "s"; w = ["雪", "snow"]; } else if (b.m >= a * 0.5) { k = "m"; w = ["みぞれ", "sleet"]; } else if (b.s + b.m >= a * 0.2) { k = "m"; w = ["雨か雪", "rain or snow"]; } else if (b.t >= 1) { k = "t"; w = ["雷雨", "thunderstorms"]; }
      return [k + (f < 0.5 ? "1" : "2"), L2((f < 0.25 ? "一時" : f < 0.5 ? "時々" : "") + w[0], w[1] + (f < 0.25 ? " for a short time" : f < 0.5 ? " at times" : "")), null, mm];
    }
    if (b.f >= b.h * 0.5) return ["f", L2("きり", "fog"), null, 0]; var c = b.c / b.h;
    return c < 0.8 ? ["c1", L2("晴れ", "clear"), null, 0] : c < 2.2 ? ["c2", L2("晴れとくもり", "sun and clouds"), null, 0] : ["c3", L2("くもり", "cloudy"), null, 0];
  }
  function takeW(i, j) {
    var o = {}, B = {}, F = {}, z = offs(i) * 60000, S = j.properties.timeseries, end = Date.now() + 5 * 86400000;
    function put(d) { return o[d] = o[d] || {}; }
    function hi(d, v) { var q = put(d); if (v != null && !(q.hi >= v)) q.hi = v; }
    function lo(d, v) { var q = put(d); if (v != null && !(q.lo <= v)) q.lo = v; }
    S.forEach(function (e) {
      var t = Date.parse(e.time); if (t > end) return; var L = new Date(t + z), d = L.toISOString().slice(0, 10), h = L.getUTCHours() + L.getUTCMinutes() / 60, x = e.data, T = x.instant.details.air_temperature, st = x.next_1_hours ? 1 : x.next_6_hours ? 6 : 0, P = st === 1 ? x.next_1_hours : x.next_6_hours;
      if (F[d] == null) F[d] = h; if (h >= 6 && h <= 21) hi(d, T); if (h <= 9) lo(d, T); if (!st) return;
      var X6 = x.next_6_hours && x.next_6_hours.details; if (st === 1 && X6 && X6.air_temperature_max != null) { if (h >= 6 && h <= 15) hi(d, X6.air_temperature_max); if (h <= 3) lo(d, X6.air_temperature_min); }
      var m = h + st / 2, dd = d; if (m >= 24) { m -= 24; dd = addD(d, 1); } if (st === 6) { if (m >= 9 && m <= 21) hi(dd, P.details.air_temperature_max); if (m <= 9) lo(dd, P.details.air_temperature_min); }
      var key = m >= 6 && m < 18 ? dd + "d" : (m < 6 ? addD(dd, -1) : dd) + "n", b = B[key] = B[key] || { h: 0, mm: 0, w: 0, r: 0, s: 0, m: 0, t: 0, f: 0, c: 0 }, y = (P.summary || {}).symbol_code || "", p = P.details.precipitation_amount || 0;
      var wh = st === 1 ? (p >= 0.1 ? 1 : 0) : p < 0.5 ? 0 : p < 2 ? 2 : p < 5 ? 4 : 6; b.h += st; b.mm += p; b.w += wh;
      if (wh) { if (/sleet/.test(y)) b.m += p; else if (/snow/.test(y)) b.s += p; else b.r += p; if (/thunder/.test(y)) b.t += st; }
      if (/fog/.test(y)) b.f += st; b.c += st * (/clearsky/.test(y) ? 0 : /fair/.test(y) ? 1 : /partlycloudy/.test(y) ? 2 : 3);
    });
    Object.keys(B).forEach(function (k) { var q = put(k.slice(0, 10)), v = part(B[k]); if (v) q[k.slice(10)] = v; });
    Object.keys(o).forEach(function (d) { if (!(F[d] < 16)) delete o[d].hi; if (!(F[d] <= 6)) delete o[d].lo; });   // その日の途中からの数字は、最高・最低として出さない
    return o;
  }
  // 読んだ予報は、この端末に2時間だけ残す（開き直しても読み直さない）
  var LS = "skyseaSekai" + (EN ? "En" : "") + "1", saveT = 0, stopM = 0, nM = 0;
  try { var sv = JSON.parse(localStorage.getItem(LS) || "{}"); Object.keys(sv).forEach(function (n) { if (Date.now() - sv[n][0] < 7200000) CW.some(function (c, k) { if (c[1] + c[5] !== n) return false; FC[NU + k] = { t: sv[n][0], d: sv[n][1], n: 0 }; return true; }); }); } catch (e) { }
  function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { var o = {}; Object.keys(FC).forEach(function (i) { var c = CW[i - NU], f = FC[i]; if (c && f.d && Date.now() - f.t < 7200000) o[c[1] + c[5]] = [f.t, f.d]; }); localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { } }, 1500); }
  function ttl(i) { return (i < NU ? 1 : 2) * HR * 1000; }
  function askM(i) {
    var c = CW[i - NU]; if (Date.now() < stopM || nM >= 300) return Promise.reject(new Error("stop")); nM++;
    return get(MET + c[2] + "&lon=" + c[3]).then(function (j) { if (!j.properties) throw new Error("met"); FC[i] = { t: Date.now(), d: takeW(i, j), n: 0 }; save(); }, function (e) { if (/^(403|429)$/.test(e.message)) stopM = Date.now() + 1800000; throw e; });   // 断られたら30分休む
  }
  function pump() {
    while (run < 3 && wait.length) (function (i) {
      run++; (i < NU ? get(API + "gridpoints/" + CT[i][5] + "/forecast?units=" + (EN ? "us" : "si")).then(function (j) { take(i, j); }) : askM(i)).catch(function () { var f = FC[i] = FC[i] || { t: 0, d: null, n: 0 }; f.n++; f.next = Date.now() + 30000 * f.n; })
        .then(function () { if (FC[i]) FC[i].q = 0; touch(); setTimeout(function () { run--; if (!run && !wait.length) paint(); pump(); }, i < NU ? 0 : 120); });
    })(wait.shift());
  }
  function ask(i) { var f = FC[i]; if (f && (f.q || (f.d && Date.now() - f.t < ttl(i)) || f.n > 3 || (f.next || 0) > Date.now())) return; f = FC[i] = f || { t: 0, d: null, n: 0 }; f.q = 1; wait.push(i); setTimeout(pump, 0); }
  function fcOf(i) { var f = FC[i]; return f && f.d && Date.now() - f.t < 6 * HR * 1000 ? f.d : null; }

  // 警報：町の区域に出ているものと、たつまき・急な洪水・はげしい雷雨（全国）
  function alerts() {
    if (bAl || Date.now() - tAl < 600000) return; bAl = true; var Z = []; CT.forEach(function (c) { [c[6], c[7]].forEach(function (z) { if (Z.indexOf(z) < 0) Z.push(z); }); });
    Promise.all([get(API + "alerts/active?status=actual&zone=" + Z.join(",")), get(API + "alerts/active?status=actual&event=" + encodeURIComponent("Tornado Warning,Flash Flood Warning,Severe Thunderstorm Warning"))]).then(function (r) {
      var w = {}, al = [], E = { "Tornado Warning": ["v", 3], "Flash Flood Warning": ["h", 2], "Severe Thunderstorm Warning": ["t", 1] };
      r[0].features.forEach(function (f) {
        var p = f.properties, nm = / Warning$/.test(p.event) && warnName(p.event), U = (p.geocode || {}).UGC || []; if (!nm) return;
        var d0 = (p.onset || p.effective).slice(0, 10), e = p.ends || p.expires, d1 = e.slice(11, 16) === "00:00" ? addD(e.slice(0, 10), -1) : e.slice(0, 10), n = 0;
        CT.forEach(function (c, i) { if (U.indexOf(c[6]) < 0 && U.indexOf(c[7]) < 0) return; for (var d = d0, n = 0; d <= d1 && n < 6; d = addD(d, 1), n++) { var x = (w[i] = w[i] || {}); (x[d] = x[d] || []); if (x[d].indexOf(nm) < 0) x[d].push(nm); } });
      });
      r[1].features.forEach(function (f) {
        var p = f.properties, q = E[p.event], G = f.geometry; if (!q || !G) return; var R = G.type === "Polygon" ? G.coordinates[0] : G.type === "MultiPolygon" ? G.coordinates[0][0] : null; if (!R) return;
        al.push([R.reduce(function (a, b) { return a + b[1]; }, 0) / R.length, R.reduce(function (a, b) { return a + b[0]; }, 0) / R.length, q[0], warnName(p.event), q[1], p.ends || p.expires || ""]);
      });
      al.sort(function (a, b) { return b[4] - a[4]; }); D.al = al.slice(0, 120); D.w = w; D.alT = tAl = Date.now(); bAl = false; touch(); paint();
    }).catch(function (e) { bAl = false; tAl = Date.now() - 510000; if (!D.alT || Date.now() - D.alT > 1500000) { D.al = null; D.w = {}; } SkyUsten.err = "alert " + e; paint(); });
  }
  function load() {
    if (!show || !on || document.hidden) return; lastLoad = Date.now();
    if (!D) { D = { box: BOX, f: [], fc: { t: 0, c: CT.concat(CW).map(function (c) { return [EN ? c[1] : c[0], c[2], c[3], c[4]]; }) }, al: null, w: {}, wait: true }; C.redraw(); }
    setDays(); touch(); needAsk = true; if (us) clouds(); if (us || seesUs) alerts(); paint();
  }
  function nyDate(ms) {   // ニューヨークの日付と時（夏時間も自動）
    try { var p = {}; new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; }); return [p.year + "-" + p.month + "-" + p.day, +p.hour, p.minute]; }
    catch (e) { var d = new Date(ms - 5 * 3600000); return [d.toISOString().slice(0, 10), d.getUTCHours(), ("0" + d.getUTCMinutes()).slice(-2)]; }
  }
  function addD(s, n) { return new Date(Date.parse(s + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10); }
  function dn(s) { if (EN) return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(s + "T00:00:00Z").getUTCDay()] + " " + +s.slice(8, 10); return +s.slice(8, 10) + "日（" + "日月火水木金土".charAt(new Date(s + "T00:00:00Z").getUTCDay()) + "）"; }
  function setDays() {
    if (!D) return; var t0 = nyDate(Date.now()), d0 = t0[0], night = t0[1] >= 18;
    days = [[d0, night ? L2("こんや", "Tonight") : L2("きょう", "Today"), night], [addD(d0, 1), L2("あす", "Tomorrow"), false], [addD(d0, 2), L2("あさって", ""), false]];
  }

  // ---------- 画用紙 ----------
  function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function sheet() {
    var m = C.g().canvas; if (!m) return false;
    if (!cl) {
      var z = getComputedStyle(m).zIndex;
      cl = document.createElement("canvas"); cl.id = "ustenCloud"; cv = document.createElement("canvas"); cv.id = "ustenCv";
      [cv, cl].forEach(function (c) { c.setAttribute("data-mobfold-skip", "1"); c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:fixed;left:0;top:0;pointer-events:none"; if (z && z !== "auto") c.style.zIndex = z; m.insertAdjacentElement("afterend", c); });
      cg = cl.getContext("2d"); g = cv.getContext("2d");
    }
    var wh = C.dims(); W = wh[0]; H = wh[1]; dpr = Math.min(2, window.devicePixelRatio || 1);
    size1(cl, 0.5); size1(cv, dpr); return true;
  }
  function size1(c, k) { var w = Math.round(W * k), h = Math.round(H * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = W + "px"; c.style.height = H + "px"; layoutKey = ""; dirty = true; } }
  function wipe() { if (cg) { cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, cl.width, cl.height); } if (g) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); } marks = []; layoutKey = ""; }

  // ---------- 雲（6時間を8秒で動かし、いちばん新しい所で3秒止まる）----------
  var RUN = 8000, HOLD = 3200, at = 0;
  function cloudT(now) {
    var f = D.f; if (!f.length) return 0; var a = f[0][0], b = f[f.length - 1][0]; if (still || !play || f.length < 3) return b;
    if (!loopT) loopT = now - RUN; var q = (now - loopT) % (RUN + HOLD); return q >= RUN ? b : a + (b - a) * q / RUN;
  }
  function drawClouds(t) {
    cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = "source-over"; cg.clearRect(0, 0, cl.width, cl.height);
    var f = D.f.filter(function (x) { return IM[x[1]] && IM[x[1]].ok; }); if (!f.length) return; at = t;
    var i = 0; while (i < f.length - 1 && f[i + 1][0] <= t) i++;
    var j = Math.min(f.length - 1, i + 1), q = i === j ? 0 : Math.max(0, Math.min(1, (t - f[i][0]) / (f[j][0] - f[i][0]))), z = C.view.z, A = z < 5.5 ? 0.86 : Math.max(0.2, 0.86 - (z - 5.5) * 0.22);
    var B = D.box, p = C.toScr(B[0], B[1]), r = C.toScr(B[2], B[3]), w = r[0] - p[0], h = r[1] - p[1];
    cg.setTransform(0.5, 0, 0, 0.5, 0, 0); cg.imageSmoothingEnabled = true; cg.imageSmoothingQuality = "medium";
    cg.globalAlpha = A * (1 - q); cg.drawImage(IM[f[i][1]].im, p[0], p[1], w, h);
    if (q > 0.01) { cg.globalCompositeOperation = "lighter"; cg.globalAlpha = A * q; cg.drawImage(IM[f[j][1]].im, p[0], p[1], w, h); }
    cg.globalAlpha = 1; cg.globalCompositeOperation = "source-over";
  }

  // ---------- 天気の絵（100×100 の中に描く）----------
  var ICON = {};
  function icon(k, s) {
    var key = k + "|" + Math.round(s) + "|" + dpr; if (ICON[key]) return ICON[key]; if (Object.keys(ICON).length > 60) ICON = {};
    var c = mk(s * 1.3 * dpr, s * 1.3 * dpr), x = c.getContext("2d"); x.scale(s / 100 * dpr, s / 100 * dpr); x.translate(65, 65); x.lineJoin = x.lineCap = "round";
    var n = k.charAt(0) === "n", b = n ? k.slice(1) : k, t = b.charAt(0), may = b.charAt(1) === "1";
    if (b === "c1") (n ? moon : sun)(x, 0, 0, 1);
    else if (b === "c2") { (n ? moon : sun)(x, -14, -14, 0.8); cloud(x, 12, 16, 0.78, 0); }
    else if (b === "c3") { cloud(x, 14, -12, 0.66, 1); cloud(x, -4, 8, 0.96, 0); }
    else if (t === "f") { cloud(x, 0, -14, 0.86, 1); x.strokeStyle = "#1d3048"; x.lineWidth = 11; fogL(x); x.strokeStyle = "#e8f1fa"; x.lineWidth = 6.5; fogL(x); }
    else if (t === "t") { cloud(x, 0, -12, 1, 2); bolt(x, -4, 26, 1); }
    else if (t === "v") tornado(x);
    else if (t === "s") { if (may) { cloud(x, -12, -20, 0.76, 1); x.save(); x.translate(18, 14); x.scale(0.7, 0.7); snowman(x); x.restore(); } else snowman(x); }
    else { if (may) { cloud(x, -12, -20, 0.76, 1); x.save(); x.translate(15, 14); x.scale(0.68, 0.68); umbrella(x, t); x.restore(); } else umbrella(x, t); }
    return (ICON[key] = c);
  }
  function fogL(x) { x.beginPath(); [[-36, 14, 30], [-24, 28, 40], [-38, 42, 22]].forEach(function (l) { x.moveTo(l[0], l[1]); x.quadraticCurveTo((l[0] + l[2]) / 2 - 8, l[1] - 6, (l[0] + l[2]) / 2, l[1]); x.quadraticCurveTo((l[0] + l[2]) / 2 + 9, l[1] + 6, l[2], l[1]); }); x.stroke(); }
  function sun(x, cx, cy, k) {
    x.save(); x.translate(cx, cy); x.scale(k, k); x.fillStyle = "#ffb01f"; x.strokeStyle = "#9a4a00"; x.lineWidth = 2.6;
    for (var i = 0; i < 12; i++) { x.save(); x.rotate(i * TAU / 12); x.beginPath(); x.moveTo(-6, -31); x.lineTo(0, i % 2 ? -43 : -49); x.lineTo(6, -31); x.closePath(); x.stroke(); x.fill(); x.restore(); }
    var q = x.createRadialGradient(-9, -10, 3, 0, 0, 28); q.addColorStop(0, "#fff6b8"); q.addColorStop(0.55, "#ffd23c"); q.addColorStop(1, "#ff9d14"); x.beginPath(); x.arc(0, 0, 27, 0, TAU); x.fillStyle = q; x.fill(); x.stroke(); x.restore();
  }
  function moon(x, cx, cy, k) {
    x.save(); x.translate(cx, cy); x.scale(k, k); x.beginPath(); x.arc(0, 0, 36, 0.62, TAU - 0.95, false); x.bezierCurveTo(0, -20, -2, 14, 29.3, 20.9); x.closePath();
    var q = x.createLinearGradient(-30, -30, 20, 30); q.addColorStop(0, "#fffbe0"); q.addColorStop(1, "#ffd766"); x.fillStyle = q; x.fill(); x.strokeStyle = "#7a5a10"; x.lineWidth = 2.6; x.stroke();
    x.fillStyle = "#fff3b0"; [[26, -20, 6], [40, 2, 4]].forEach(function (s) { x.beginPath(); for (var i = 0; i < 8; i++) { var r = i % 2 ? s[2] * 0.42 : s[2] * 1.4, a = i * Math.PI / 4; x.lineTo(s[0] + Math.sin(a) * r, s[1] - Math.cos(a) * r); } x.closePath(); x.fill(); }); x.restore();
  }
  function cloud(x, cx, cy, k, dark) {
    x.save(); x.translate(cx, cy); x.scale(k, k); x.beginPath(); x.moveTo(-30, 24); x.bezierCurveTo(-52, 24, -52, -4, -31, -4); x.bezierCurveTo(-32, -26, -4, -33, 4, -16); x.bezierCurveTo(16, -27, 36, -16, 32, 0); x.bezierCurveTo(52, 0, 50, 24, 32, 24); x.closePath();
    var q = x.createLinearGradient(0, -30, 0, 26); q.addColorStop(0, dark === 2 ? "#aab7c9" : dark ? "#d5deea" : "#ffffff"); q.addColorStop(1, dark === 2 ? "#5f6f88" : dark ? "#94a5bb" : "#c3d3e6"); x.fillStyle = q; x.fill(); x.lineWidth = 3 / k; x.strokeStyle = "#34495f"; x.stroke(); x.restore();
  }
  function bolt(x, cx, cy, k) { x.save(); x.translate(cx, cy); x.scale(k, k); x.beginPath(); x.moveTo(8, -26); x.lineTo(-13, 4); x.lineTo(0, 4); x.lineTo(-8, 25); x.lineTo(18, -6); x.lineTo(4, -6); x.lineTo(15, -26); x.closePath(); x.fillStyle = "#ffe03b"; x.fill(); x.strokeStyle = "#7a4a00"; x.lineWidth = 2.8; x.stroke(); x.restore(); }
  function tornado(x) { var L = [[-42, -38, 42], [-34, -22, 36], [-22, -6, 28], [-12, 10, 20], [-4, 26, 13], [2, 40, 8]]; ["#2a3342", "#cfd8e4"].forEach(function (c, i) { x.strokeStyle = c; x.lineWidth = i ? 8 : 13; L.forEach(function (l) { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[1]); x.stroke(); }); }); }
  // 雪だるまと傘は、日本の「雪と雨」（skysea_tenki.js）と同じ絵
  function ball(x, cx, cy, r) { var q = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); q.addColorStop(0, "#ffffff"); q.addColorStop(0.62, "#eef5fc"); q.addColorStop(1, "#b4cbe2"); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = q; x.fill(); x.lineWidth = 3; x.strokeStyle = "#3d5a78"; x.stroke(); }
  function snowman(x) {
    x.strokeStyle = "#5b3a1e"; x.lineWidth = 5; x.beginPath(); x.moveTo(-26, 12); x.lineTo(-50, -7); x.moveTo(-42, -1); x.lineTo(-51, 3); x.moveTo(26, 12); x.lineTo(50, -9); x.moveTo(42, -3); x.lineTo(43, -14); x.stroke();
    ball(x, 0, 20, 30); ball(x, 0, -20, 22);
    x.fillStyle = "#22303f"; [[-8, -24, 3.4], [8, -24, 3.4], [0, 16, 3], [0, 28, 3]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], p[2], 0, TAU); x.fill(); });
    x.strokeStyle = "#22303f"; x.lineWidth = 2.6; x.beginPath(); x.arc(0, -17, 9, 0.35, Math.PI - 0.35); x.stroke();
    x.fillStyle = "#ff8a1f"; x.beginPath(); x.moveTo(-1, -20); x.lineTo(16, -15.5); x.lineTo(-1, -14); x.closePath(); x.fill();
    x.fillStyle = "#e23b3b"; x.strokeStyle = "#8f1717"; x.lineWidth = 2; x.beginPath(); x.moveTo(-20, -6); x.quadraticCurveTo(0, 7, 20, -6); x.lineTo(21, 2); x.quadraticCurveTo(0, 15, -21, 2); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(9, 6); x.lineTo(20, 4); x.lineTo(23, 24); x.lineTo(13, 26); x.closePath(); x.fill(); x.stroke();
    var b = x.createLinearGradient(-16, 0, 16, 0); b.addColorStop(0, "#5aa7ef"); b.addColorStop(1, "#1d5fae"); x.fillStyle = b; x.strokeStyle = "#123c6e"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(-17, -36); x.lineTo(17, -36); x.lineTo(12, -57); x.lineTo(-12, -57); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-21, -36); x.lineTo(21, -36); x.lineWidth = 6; x.stroke();
  }
  function umbrella(x, kind) {
    var st = kind === "h", mix = kind === "m", c1 = st ? "#ff5a4d" : mix ? "#9dbcff" : "#5cc0ff", c2 = st ? "#b3141c" : mix ? "#3d59b8" : "#1266c4", ed = st ? "#4e0509" : mix ? "#1a2860" : "#082e5e";
    x.save(); x.strokeStyle = "#3a2410"; x.lineWidth = 8; x.beginPath(); x.moveTo(0, -46); x.lineTo(0, 36); x.arc(9, 36, 9, Math.PI, 0, true); x.stroke(); x.strokeStyle = "#b9803f"; x.lineWidth = 4; x.stroke();
    var q = x.createLinearGradient(-30, -45, 30, 5); q.addColorStop(0, c1); q.addColorStop(1, c2);
    x.beginPath(); x.moveTo(-50, 2); x.bezierCurveTo(-48, -30, -24, -44, 0, -44); x.bezierCurveTo(24, -44, 48, -30, 50, 2); x.quadraticCurveTo(41, -8, 33, 1); x.quadraticCurveTo(25, -9, 16.5, 1); x.quadraticCurveTo(8, -9, 0, 1); x.quadraticCurveTo(-8, -9, -16.5, 1); x.quadraticCurveTo(-25, -9, -33, 1); x.quadraticCurveTo(-41, -8, -50, 2); x.closePath();
    x.fillStyle = q; x.fill(); x.lineWidth = 3.6; x.strokeStyle = ed; x.stroke(); x.lineWidth = 2; x.globalAlpha = 0.55; x.beginPath(); x.moveTo(0, -44); x.quadraticCurveTo(-15, -28, -16.5, 1); x.moveTo(0, -44); x.quadraticCurveTo(15, -28, 16.5, 1); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = "rgba(255,255,255,.42)"; x.beginPath(); x.ellipse(-22, -27, 11, 4.5, -0.75, 0, TAU); x.fill();
    if (mix) { x.fillStyle = "#fbfdff"; x.strokeStyle = "#7f9cbd"; x.beginPath(); x.moveTo(-34, -28); x.bezierCurveTo(-24, -48, -10, -54, 1, -53); x.bezierCurveTo(14, -53, 28, -45, 35, -27); x.quadraticCurveTo(28, -34, 21, -28); x.quadraticCurveTo(13, -36, 5, -29); x.quadraticCurveTo(-4, -36, -12, -28); x.quadraticCurveTo(-22, -35, -34, -28); x.closePath(); x.fill(); x.stroke(); }
    x.restore();
  }
  function hash(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function fall(m, t) {   // 絵の下に、雨つぶ・雪を少しだけ降らせる
    var k = m.k.replace("n", ""), c = k.charAt(0), n = k.charAt(1) === "1" ? 3 : 6, s = m.s, y0 = m.y + s * 0.36, h = s * 0.42; if ("rsmth".indexOf(c) < 0) return; if (c === "h") n = 9;
    for (var i = 0; i < n; i++) {
      var r = hash(m.id * 31 + i), sn = c === "s" || (c === "m" && i % 2), u = (t * (sn ? 0.3 + r * 0.14 : 0.85 + r * 0.4) + r) % 1, x = m.x + ((i + 0.5) / n - 0.5) * s * 1.05 + (sn ? Math.sin(t * 1.3 + i * 2) * s * 0.05 : 0), y = y0 + u * h;
      g.globalAlpha = u < 0.15 ? u / 0.15 : u > 0.8 ? (1 - u) / 0.2 : 1; g.beginPath();
      if (sn) { var z = s * 0.05; g.arc(x, y, z + 0.9, 0, TAU); g.fillStyle = "rgba(40,72,115,.6)"; g.fill(); g.beginPath(); g.arc(x, y, z, 0, TAU); g.fillStyle = "#fff"; g.fill(); }
      else { g.moveTo(x + s * 0.025, y - s * 0.07); g.lineTo(x - s * 0.025, y + s * 0.07); g.lineCap = "round"; g.lineWidth = 3.6; g.strokeStyle = "rgba(8,34,70,.7)"; g.stroke(); g.lineWidth = 2; g.strokeStyle = "#a9deff"; g.stroke(); }
    }
    g.globalAlpha = 1;
  }

  // ---------- どこに出すか（大きな町から順に、重ならないように）----------
  function layout() {
    var a = C.toScr(40, -98), b = C.toScr(41, -97), key = [a[0].toFixed(1), a[1].toFixed(1), b[0].toFixed(1), W, H, D.fc && D.fc.t, D.al && D.al.length, day, us].join("|"); if (key === layoutKey) return; layoutKey = key; marks = []; seesUs = false; needAsk = true;
    var z = C.view.z, s = Math.max(small ? 28 : 34, Math.min(small ? 44 : 54, (small ? 30 : 38) + (z - 4) * 4)), L = [], cLo = C.fromScr(W / 2, H / 2)[1];
    if (day === 0 && us) (D.al || []).forEach(function (w, i) { if (w[5] && Date.parse(w[5]) < Date.now()) return; L.push({ id: 900 + i, lat: w[0], lon: w[1], k: w[2] === "t" ? "t2" : w[2], al: w[3], till: w[5], p: 1000 + w[4] }); });
    D.fc.c.forEach(function (c, i) {
      if (Math.abs(((c[2] - cLo) % 360 + 540) % 360 - 180) > 179) return; var F = fcOf(i), d = dayOf(i, day); if (!F) { if (!FC[i] || FC[i].n <= 3) L.push({ id: i + 1, lat: c[1], lon: c[2], wait: 1, p: c[3] }); return; }
      var q = F[d[0]]; if (!q) return; var nt = d[1] || !q.d, w = nt ? q.n : q.d; if (!w) return;
      L.push({ id: i + 1, lat: c[1], lon: c[2], nm: c[0].replace(/（.*|,.*/, ""), full: c[0], k: (nt ? "n" : "") + w[0], tx: w[1], pop: w[2], hi: d[1] ? null : deg(q.hi, i), lo: deg(d[1] ? (F[addD(d[0], 1)] || {}).lo : q.lo, i), w: (D.w[i] || {})[d[0]], ws: D.w[i] || {}, all: F, p: c[3] });
    });
    L.sort(function (x, y) { return y.p - x.p; });
    var max = small ? 30 : 64;
    L.forEach(function (m) {
      if (marks.length >= max) return;
      var q = C.toScr(m.lat, m.lon); if (q[0] < -s || q[0] > W + s || q[1] < -s || q[1] > H + s * 2) return;
      for (var i = 0; i < marks.length; i++) { var o = marks[i]; if (Math.abs(o.x - q[0]) < s * 1.75 && Math.abs(o.y - q[1]) < s * 1.66) return; }
      m.x = q[0]; m.y = q[1]; m.s = s; marks.push(m); if (!m.al && m.id <= NU) seesUs = true;
    });
  }
  function txt(t, x, y, col, sz, al) { g.font = "700 " + sz + "px " + FONT; g.textAlign = al || "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = sz * 0.36; g.strokeStyle = "rgba(4,12,28,.92)"; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
  function plate(m, y, f) {   // 地図の国の名前と重なっても読めるように、字のうしろに台を敷く
    if (!m.pw) { g.font = "700 " + f * 0.94 + "px " + FONT; m.pw = Math.max(g.measureText(m.nm).width, m.hi != null && m.lo != null ? f * 4 : 0) + f * 0.7; }
    g.fillStyle = "rgba(8,18,36,.62)"; g.beginPath(); if (g.roundRect) g.roundRect(m.x - m.pw / 2, y - f * 0.68, m.pw, f * (m.hi != null || m.lo != null ? 2.5 : 1.36), f * 0.35); else g.rect(m.x - m.pw / 2, y - f * 0.68, m.pw, f * 2.5); g.fill();
  }
  function drawMarks(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); layout();
    marks.forEach(function (m) {
      if (m.wait) return; var s = m.s, f = Math.max(11.5, s * 0.33), q = icon(m.k, s); g.drawImage(q, m.x - s * 0.65, m.y - s * 0.65, s * 1.3, s * 1.3);
      if (!still) fall(m, t); var y = m.y + s * 0.5 + f * 0.62;
      if (m.al) { tag(m.al, m.x, y + 3, f, "rgba(190,20,28,.95)"); return; }
      plate(m, y, f); txt(m.nm, m.x, y, "#ffffff", f * 0.94); y += f * 1.16;
      if (m.hi != null && m.lo != null) { txt(m.hi + "°", m.x - 3, y, "#ff9d8c", f * 1.12, "right"); txt(m.lo + "°", m.x + 5, y, "#8fd0ff", f * 1.12, "left"); }
      else if (m.hi != null) txt(m.hi + "°", m.x, y, "#ff9d8c", f * 1.12); else if (m.lo != null) txt(m.lo + "°", m.x, y, "#8fd0ff", f * 1.12);
      if (m.w) tag(L2("警報", "Warning"), m.x + s * 0.5, m.y - s * 0.46, f * 0.84, "rgba(190,20,28,.95)");
    });
  }
  function tag(t, x, y, f, bg) { g.font = "700 " + f + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; var w = g.measureText(t).width + f * 0.8, h = f * 1.45; g.beginPath(); g.rect(x - w / 2, y - h / 2, w, h); g.fillStyle = bg; g.fill(); g.lineWidth = 1.2; g.strokeStyle = "rgba(255,255,255,.85)"; g.stroke(); g.fillStyle = "#fff"; g.fillText(t, x, y + 0.5); }

  // ---------- 動かす ----------
  var vKey = "", last = 0, stillT = 0, on = false, barT = 0, wideZ = true;
  function tick(now) {
    requestAnimationFrame(tick); if (document.hidden) return;
    if (!show) { if (on) { on = false; wipe(); paint(); } return; }
    var v = C.view, k = v.cx.toFixed(7) + v.cy.toFixed(7) + v.z.toFixed(4), moved = k !== vKey;
    if (moved || !vKey) { stillT = now; var zn = zone(), u = zn !== "", u2 = zn === "us"; if (u !== on || u2 !== us) { on = u; us = u2; if (!u || !us) wipe(); if (u) { loopT = 0; if (!D || Date.now() - lastLoad > 120000 || (us && Date.now() - tCloud > 600000)) load(); else setDays(); } layoutKey = ""; dirty = true; if (pop) pop.style.display = "none"; paint(); C.redraw(); } else if (u && (v.z < 6.5) !== wideZ) { wideZ = v.z < 6.5; paint(); } }
    if (!on || !D) { vKey = k; return; }
    if (needAsk && !moved && now - stillT > 450) { needAsk = false; marks.forEach(function (m) { if (!m.al) ask(m.id - 1); }); if (seesUs && !us) alerts(); setTimeout(paint, 60); }   // 地図が止まってから読む
    if (!moved && !dirty && (now - last < Math.max(80, cost * 4) || still)) return;
    if (!sheet()) return; var t0 = performance.now(); vKey = k; dirty = false; last = now;
    try { if (us) drawClouds(cloudT(now)); drawMarks(now / 1000 % 100000); if (now - barT > 240) { barT = now; clock(); } } catch (e) { window.SkyUsten.err = String(e && e.stack || e).slice(0, 300); }
    var c = performance.now() - t0; cost = cost ? cost * 0.85 + c * 0.15 : c;
  }

  // ---------- 上の台・ボタン・町を押した時の札 ----------
  // 台の置き場所：携帯は、上の「時点」の札と、波・雪の出典の行の下
  var PLACE = "@media(max-width:759px){#usBar{top:calc(124px + env(safe-area-inset-top,0px))!important;z-index:4!important}}#usBar .br{display:none}@media(max-width:600px){#usBar .br{display:block;flex:0 0 100%;height:0}}";
  function css() {
    if (document.getElementById("usCss")) return; var s = document.createElement("style"); s.id = "usCss";
    s.textContent = "#usBar{position:fixed;z-index:54;left:50%;top:56px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(calc(100vw - 16px),700px);background:rgba(10,18,34,.93);border:1px solid #3d6ea5;border-radius:12px;padding:7px 10px 6px;color:#eaf4ff;font:400 12.5px " + FONT + ";line-height:1.45}" +
      "#usBar .h{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#usBar b{font-size:14.5px;margin-right:4px}#usBar button{all:unset;cursor:pointer;box-sizing:border-box;padding:5px 10px;border-radius:9px;background:#1b2a42;border:1px solid #42618a;color:#fff;font:700 13px " + FONT + ";white-space:nowrap}#usBar button.on{background:#c2410c;border-color:#fdba74}#usBar button:focus-visible{outline:2px solid #6ea8fe}" +
      "#usBar .s a{color:#a9cdf7}#usBar .t{order:9;display:flex;gap:5px}#usBar .t button{padding:4px 8px;font-size:12px;border-color:#34506f;color:#cfe0f5}#usBar .c{margin-top:4px;font-variant-numeric:tabular-nums}#usBar .c i{font-style:normal;display:inline-block;min-width:12.6em}#usBar .s{font-size:10.5px;color:#b4c6dd}" +
      "@media(max-width:600px){#usBar{top:70px;width:calc(100vw - 16px);padding:6px 8px 5px;font-size:12px}#usBar .h{gap:5px}#usBar b{flex:1 1 auto;font-size:14px;margin:0}#usBar .t{order:0}#usBar .t button{padding:5px 7px;font-size:11.5px}#usBar .c{margin-top:5px}#usBar .d{flex:1 1 0;text-align:center;padding:6px 2px;font-size:12.5px}#usBar .s{font-size:10px}}" +
      PLACE + "#usPop{position:fixed;z-index:61;font:400 13px " + FONT + ";color:#eaf4ff;background:rgba(10,16,30,.96);border:1px solid #4a6a8f;border-radius:10px;padding:8px 11px;line-height:1.55;max-width:min(94vw,330px)}#usPop b{font-size:14.5px}#usPop table{border-collapse:collapse;margin-top:3px}#usPop td{padding:2px 7px 2px 0;vertical-align:top}#usPop .r{color:#ff9d8c;font-weight:700}#usPop .l{color:#8fd0ff;font-weight:700}#usPop .w{color:#ffb4a8;font-weight:700}#usPop .s{font-size:11px;color:#b8c8dc}";
    document.head.appendChild(s);
  }
  function p2(n) { return ("0" + n).slice(-2); }
  function clock() {
    var e = us && bar && bar.querySelector(".c i"); if (!e || !D || !D.f.length) return; var j = new Date(at * 1000 + 9 * 3600000), n = nyDate(at * 1000), end = at >= D.f[D.f.length - 1][0] - 1;
    var s = EN ? "Satellite clouds, " + n[0].slice(5, 7).replace(/^0/, "") + "/" + +n[0].slice(8, 10) + " " + p2(n[1]) + ":" + n[2] + " New York time" + (end ? " (latest)" : "") : "衛星の雲 " + (j.getUTCMonth() + 1) + "月" + j.getUTCDate() + "日" + p2(j.getUTCHours()) + ":" + p2(j.getUTCMinutes()) + (end ? "（最新）" : ""); if (e.textContent !== s) { e.textContent = s; e.nextSibling.textContent = EN ? "" : "ニューヨーク " + (+n[0].slice(8, 10)) + "日" + p2(n[1]) + ":" + n[2]; }
  }
  function paint() {
    if (btn) { btn.textContent = L2("世界の天気", "World weather"); btn.title = L2("世界の町の天気予報を出す・消す。アメリカの方では、衛星の雲も動く", "Show or hide the forecast for cities around the world, with satellite clouds over the United States"); try { C.zbSet(btn, show); } catch (e) { } }
    css(); if (!show || !on) { if (bar) bar.style.display = "none"; if (pop) pop.style.display = "none"; return; }
    if (!bar) { bar = document.createElement("div"); bar.id = "usBar"; bar.setAttribute("data-mobfold-skip", "1"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", L2("天気予報", "Weather forecast")); document.body.appendChild(bar); bar.addEventListener("click", function (ev) { var b = ev.target.closest && ev.target.closest("button"); if (!b) return; if (b.className.indexOf("v") >= 0) { thin = !thin; try { localStorage.setItem("skyseaUstenThin", thin ? "1" : "0"); } catch (e) { } C.redraw(); } else if (b.className.indexOf("d") >= 0) { day = +b.getAttribute("data-d"); layoutKey = ""; } else { play = !play; loopT = 0; try { localStorage.setItem("skyseaUstenPlay", play ? "1" : "0"); } catch (e) { } } if (pop) pop.style.display = "none"; dirty = true; paint(); }); }
    var h = "<div class='h'><b>" + (us ? L2("北アメリカの天気予報", "North America weather") : L2("世界の天気予報", "World weather")) + "</b><span class='t'>";
    if (us && D && D.f.length > 2 && !still) h += "<button type='button' class='m'>" + (play ? L2("雲を止める", "Stop clouds") : L2("雲を動かす", "Move clouds")) + "</button>";
    if (D && C.view.z < 6.5 && (us || !jpc)) h += "<button type='button' class='v'>" + (thin ? L2("乗り物をはっきり", "Show vehicles") : L2("乗り物をうすく", "Fade vehicles")) + "</button>";
    h += "</span><span class='br'></span>";
    days.forEach(function (d, i) { h += "<button type='button' class='d" + (i === day ? " on" : "") + "' aria-pressed='" + (i === day) + "' data-d='" + i + "'>" + (us ? (d[1] + " " + dn(d[0])).trim() : d[1] || "In 2 days") + "</button>"; });
    h += "</div><div class='c'>";
    var left = D ? marks.filter(function (m) { return m.wait; }).length : 1;
    if (!us) h += left ? (Date.now() < stopM ? L2("予報は、いま読めません", "The forecast is unavailable right now") : L2("予報を読んでいます…", "Loading the forecast…")) : L2("町をおすと、3日ぶんが出ます", "Tap a city for three days");
    else if (D && D.f.length) h += "<i></i><span></span>";
    else h += C.esc(errT || (!D || D.wait ? L2("雲と予報を読んでいます…", "Loading clouds and forecast…") : L2("雲の絵は、いま読めません", "Cloud images are unavailable right now")));
    if (us && D && D.alT === undefined && tAl) h += L2("　警報は、いま読めません", " Warnings are unavailable right now.");
    h += "</div><div class='s'>" + (us ? L2("日にちは現地。赤が最高、青が最低の気温。雲は北緯50度まで<br>", "Local dates. Red: high, blue: low (°F). Clouds up to 50°N<br>") + SRC : L2("それぞれの町の日にち。赤が最高、青が最低の気温。月の絵は夜<br>", "Each city's own date. Red: high, blue: low (°C). Moon: night<br>") + SRW) + "</div>";
    if (bar._h !== h) { bar._h = h; bar.innerHTML = h; } bar.style.display = "block"; clock();
  }
  function jt(t) { var j = new Date(t * 1000 + 9 * 3600000); return (j.getUTCMonth() + 1) + "/" + j.getUTCDate() + " " + p2(j.getUTCHours()) + ":" + p2(j.getUTCMinutes()); }
  function set(v) { C.redraw(); show = !!v; try { localStorage.setItem("skyseaUsten", show ? "1" : "0"); } catch (e) { } vKey = ""; if (show) on = us = false; dirty = true; paint(); }
  function addUi() { var zb = document.querySelector(".zb"); if (zb && !btn) { btn = document.createElement("button"); btn.type = "button"; btn.id = "ustenB"; btn.onclick = function () { set(!show); }; zb.appendChild(btn); paint(); } }
  document.addEventListener("click", function (ev) {
    if (pop && !pop.contains(ev.target)) pop.style.display = "none"; if (!show || !on || !D || !ev.target || ev.target.id !== "map") return;
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i]; if (m.wait || Math.abs(ev.clientX - m.x) > m.s * 0.7 || ev.clientY < m.y - m.s * 0.6 || ev.clientY > m.y + m.s * 1.3) continue;
      css(); if (!pop) { pop = document.createElement("div"); pop.id = "usPop"; pop.setAttribute("data-mobfold-skip", "1"); document.body.appendChild(pop); }
      if (m.al) pop.innerHTML = "<b>" + C.esc(m.al) + "</b><div>" + L2("アメリカ国立気象局が発表中です。身を守る行動は、現地の発表を見て決めてください。", "Issued by the National Weather Service. For safety, follow local officials.") + "</div>" + (m.till ? "<div class='s'>" + C.esc(L2("現地の " + +m.till.slice(8, 10) + "日" + m.till.slice(11, 16) + " まで", "Until " + m.till.slice(11, 16) + " local time")) + "</div>" : "");
      else {
        var h = "<b>" + C.esc(m.full) + "</b><table>";
        var mi = m.id - 1, met = mi >= NU;
        days.forEach(function (d0, k) {
          var d = [dayOf(mi, k)[0], d0[1]], q = m.all[d[0]]; if (!q) return; var a = [[L2("昼", "Day:"), q.d], [L2("夜", "Night:"), q.n]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + " " + C.esc(x[1][1]) + (x[1][2] != null && x[1][2] >= 10 ? L2("（" + x[1][2] + "%）", " (" + x[1][2] + "%)") : x[1][3] >= 1 ? L2("（" + Math.round(x[1][3]) + "mm）", " (" + Math.round(x[1][3]) + " mm)") : ""); }).join("<br>");
          h += "<tr><td>" + d[1].replace("こんや", "きょう").replace("Tonight", "Today") + (d[1] ? "<br>" : "") + dn(d[0]) + "</td><td>" + a + (m.ws[d[0]] ? "<br><span class='w'>" + C.esc(m.ws[d[0]].join(L2("・", ", "))) + "</span>" : "") + "</td><td>" + (q.hi != null ? "<span class='r'>" + deg(q.hi, mi) + "°</span>" : "") + (q.lo != null ? "<br><span class='l'>" + deg(q.lo, mi) + "°</span>" : "") + "</td></tr>";
        });
        pop.innerHTML = h + "</table><div class='s'>" + (met ? L2("mmは、雨や雪の量（水にした深さ）。警報は、ここには出ません。現地の発表を見てください", "mm: rain, or snow as water. Warnings are not shown here. Please check local authorities") : L2("％は、雨や雪が降る見込み。警報はいま出ているもの", "%: chance of rain or snow. Warnings: issued now")) + "</div>";
      }
      pop.style.display = "block"; pop.style.left = Math.max(6, Math.min(window.innerWidth - pop.offsetWidth - 6, ev.clientX + 14)) + "px"; pop.style.top = Math.max(6, Math.min(window.innerHeight - pop.offsetHeight - 6, ev.clientY - 30)) + "px"; return;
    }
  }, true);
  window.addEventListener("resize", function () { small = Math.min(window.innerWidth, window.innerHeight) <= 600; layoutKey = vKey = ""; dirty = true; });
  window.SkyUsten = { set: set, dim: dim, err: "", freeze: function (t) { still = true; if (t) at = t; dirty = true; }, state: function () { return { show: show, on: on, us: us, nM: nM, frames: D && D.f.length, ready: Object.keys(IM).filter(function (k) { return IM[k].ok; }).length, cities: Object.keys(FC).filter(fcOf).length, bad: Object.keys(FC).filter(function (i) { return !fcOf(i); }).length, al: D && D.al && D.al.length, wait: D && D.wait, w: D && D.w, days: days, marks: marks.map(function (m) { return m.wait ? "…" : (m.nm || m.al) + ":" + m.k; }), cost: +cost.toFixed(1), err: window.SkyUsten.err }; } };
  setTimeout(function () { addUi(); }, 0); setInterval(function () { addUi(); }, 1500);
  setInterval(function () { if (!document.hidden && show && on) load(); }, 120000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && show && on && Date.now() - lastLoad > 120000) load(); });
  requestAnimationFrame(tick);
})();
