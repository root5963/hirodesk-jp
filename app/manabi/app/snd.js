/* SND-20261227 音の係。曲・環境音・操作の音は、どれも snd_build.py で作った自作の音。
   曲は、えらんだとき（か ♪ を押したとき）だけ鳴る。開いただけでは鳴らない。画面を閉じると止まり、戻ると続く。
   iPhone は「消音」に従い、ほかのアプリの音楽を止めない（ambient）。Android の操作の音はマナーモードに従う。 */
"use strict";
window.HDSnd = (function () {
  var P = 0.5, LEN = { asa: 106.66667, hoshi: 102.85714, hida: 102.85714, ogawa: 75, ame: 75 }, K = Object.keys(LEN);   // 曲の前後に、つなぎ用の余り（0.5秒ずつ）が付いている
  var S = { fx: true, fv: 50, bgm: "asa", bv: 50 }, on = false, C = null, G = {}, fxb = {}, cur = null, seq = 0, duckT = 0, tell = null;
  try { var o = JSON.parse(localStorage.getItem("hd_snd") || "{}"); for (var k in S) if (typeof o[k] === typeof S[k]) S[k] = o[k]; } catch (e) { }
  if (K.indexOf(S.bgm) < 0) S.bgm = "asa";
  function save() { try { localStorage.setItem("hd_snd", JSON.stringify(S)); } catch (e) { } }
  function vol(v) { return 2 * Math.pow(Math.max(0, Math.min(100, v)) / 100, 1.5); }   // 50 で、作ったままの小さめの音
  function ctx() {
    if (!C) {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) { }
      C = new A(); ["b", "d", "f"].forEach(function (n) { G[n] = C.createGain(); });
      G.b.gain.value = vol(S.bv); G.f.gain.value = vol(S.fv); G.b.connect(G.d); G.d.connect(C.destination); G.f.connect(C.destination);
    }
    if (C.state !== "running" && !document.hidden) { var p = C.resume(); if (p && p.catch) p.catch(function () { }); }
    return C;
  }
  function load(u) {
    return fetch("snd/" + u).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, ng) { var p = C.decodeAudioData(b, ok, ng); if (p && p.catch) p.catch(ng); }); });
  }
  /* くり返しのつなぎ目：終わりの0.15秒を、頭の直前の同じ部分へ少しずつ重ねて、段差をなくす */
  function seam(b, k) {
    var r = b.sampleRate, a = Math.round(P / 2 * r), e = a + Math.round(LEN[k] * r), n = Math.round(0.15 * r), c, i, d;
    for (c = 0; c < b.numberOfChannels; c++) { d = b.getChannelData(c); for (i = 0; i < n; i++) d[e - n + i] += (d[a - n + i] - d[e - n + i]) * i / n; }
    return [a / r, e / r];
  }
  function ramp(g, v, s) { var t = C.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s); }
  function drop(s) { if (!cur) return; var x = cur; cur = null; ramp(x.g.gain, 0, s); try { x.s.stop(C.currentTime + s + 0.1); } catch (e) { } setTimeout(function () { x.s.disconnect(); x.g.disconnect(); x.s.buffer = null; }, s * 1000 + 400); }
  function note() { if (tell) tell(); }
  function play(k) {
    if (k) { S.bgm = k; save(); }
    if (!ctx()) return; on = true; var id = ++seq; k = S.bgm; note();
    if (cur && cur.k === k) return;
    drop(1.2);
    load("bgm_" + k + ".m4a").then(function (b) {
      if (id !== seq || !on) return;
      var s = C.createBufferSource(), g = C.createGain(); s.loop = true; var l = seam(b, k); s.buffer = b; s.loopStart = l[0]; s.loopEnd = l[1];
      g.gain.value = 0; s.connect(g); g.connect(G.b); s.start(0, P); ramp(g.gain, 1, 2.5); cur = { k: k, s: s, g: g };
    }).catch(function () { if (id === seq) { on = false; note(); } });
  }
  function stop() { on = false; seq++; if (C) drop(1); note(); }
  function fx(n) {
    if (!S.fx || !S.fv || document.hidden) return; var A = window.HDApp; try { if (A && A.quiet && A.quiet()) return; } catch (e) { }
    if (!ctx()) return; var t0 = Date.now();
    (fxb[n] || (fxb[n] = load("fx_" + n + ".wav"))).then(function (b) { if (Date.now() - t0 > 400) return; var s = C.createBufferSource(); s.buffer = b; s.connect(G.f); s.start(); }).catch(function () { delete fxb[n]; });
  }
  /* 読み上げの間は、曲を小さくする */
  function duck(sec) { if (!C) return; clearTimeout(duckT); ramp(G.d.gain, sec ? 0.25 : 1, sec ? 0.3 : 1.2); if (sec) duckT = setTimeout(function () { duck(0); }, sec * 1000); }
  document.addEventListener("visibilitychange", function () { if (!C) return; if (document.hidden) C.suspend(); else if (on) ctx(); });
  document.addEventListener("pointerup", function () { if (C && on && C.state !== "running") ctx(); }, true);   // 電話などで止められたあと、さわったら続きから
  return {
    list: K, get: function () { return { fx: S.fx, fv: S.fv, bgm: S.bgm, bv: S.bv, on: on, state: C ? C.state : "", now: cur && cur.k }; },
    play: play, stop: stop, toggle: function () { if (on) stop(); else play(); }, fx: fx, duck: duck, watch: function (f) { tell = f; }, ctx: function () { return C; }, seam: seam, nodes: G,
    setFx: function (v) { S.fx = !!v; save(); }, fxVol: function (v) { S.fv = +v; save(); if (C) G.f.gain.value = vol(S.fv); }, bgmVol: function (v) { S.bv = +v; save(); if (C) ramp(G.b.gain, vol(S.bv), 0.1); }
  };
})();
