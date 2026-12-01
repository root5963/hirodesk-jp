(function(){var SUN=[[7,17],[6.5,17.5],[6,18],[5.25,18.5],[4.75,18.75],[4.5,19],[4.75,19],[5.25,18.5],[5.5,17.75],[6,17],[6.5,16.5],[6.75,16.5]];
function now(m){if(m==="light"||m==="dark")return m;var d=new Date(),h=d.getHours()+d.getMinutes()/60,s=SUN[d.getMonth()];return h>=s[0]&&h<s[1]?"light":"dark"}
function set(m){var first=!m;if(m){try{localStorage.setItem("noritsugiMode",m)}catch(e){}}else{try{m=localStorage.getItem("noritsugiMode")}catch(e){}}m=m||"auto";if(first){if(location.hash.indexOf("light")>=0)m="light";if(location.hash.indexOf("dark")>=0)m="dark"}document.documentElement.dataset.t=now(m);["auto","light","dark"].forEach(function(k){var b=document.getElementById("tm-"+k);if(b){b.classList.toggle("on",k===m);b.setAttribute("aria-pressed",k===m?"true":"false")}})}
var w=document.querySelector(".wrap")||document.body,d=document.createElement("div");d.className="tsel noprint";d.setAttribute("role","group");d.setAttribute("aria-label","画面の色");
var sp=document.createElement("span");sp.textContent="画面の色";d.appendChild(sp);
[["auto","🕒 じどう（昼は白・夜は黒）"],["light","☀ 明るい"],["dark","🌙 くらい"]].forEach(function(x){var b=document.createElement("button");b.id="tm-"+x[0];b.textContent=x[1];b.onclick=function(){set(x[0])};d.appendChild(b)});
w.appendChild(d);set();setInterval(function(){set()},60000)})();
