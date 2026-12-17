/* الصوتيات: أصوات الشخصيات (ElevenLabs) + أجواء المركبة + مؤثرات مركّبة برمجيًّا (WebAudio) */
var AUD = (function(){
  var VO_BASE = "../assets/orbits/vo_";
  /* المقاطع المتوفرة فعلًا (يُملأ من vo/list.js إن وُجد) */
  var HAVE = window.VO_LIST || {};
  if (SET.music == null) SET.music = true;
  if (SET.voice == null) SET.voice = true;
  if (SET.sfx == null) SET.sfx = true;
  var cache = {}, cur = null, amb = null, hum = null, started = false;
  function ctx(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); return AC; } catch(e){ return null; } }
  function on(kind){ return !SET.mute && !FAST && SET[kind]; }

  /* ---------- أصوات الشخصيات ---------- */
  function get(k){ if (!cache[k]) { var a = new Audio(VO_BASE + k + ".mp3"); a.preload = "auto"; cache[k] = a; } return cache[k]; }
  function stopVoice(){ if (cur) { try { cur.pause(); } catch(e){} cur.onended = null; cur = null; } duck(false); }
  /* يعيد Promise تنتهي عند انتهاء المقطع، أو null إن لم يُشغَّل صوت */
  function voice(k){
    stopVoice();
    if (!on("voice") || !HAVE[k]) return null;
    var a = get(k); a.currentTime = 0; a.volume = 1; cur = a; duck(true);
    return new Promise(function(res){
      var done = false; function fin(ok){ if (done) return; done = true; if (cur === a) { cur = null; duck(false); } res(ok); }
      a.onended = function(){ fin(true); }; a.onerror = function(){ fin(false); };
      var p = a.play(); if (p && p.catch) p.catch(function(){ fin(false); });
    });
  }
  function pickVoice(list){ var ok = list.filter(function(k){ return HAVE[k]; }); if (ok.length) voice(ok[Math.floor(Math.random()*ok.length)]); }

  /* ---------- الأجواء: حلقة الفضاء + طنين المركبة ---------- */
  function startAmb(){
    if (!on("music")) return;
    if (!amb) { amb = new Audio("../audio/amb_space.mp3"); amb.loop = true; amb.volume = 0; }
    var p = amb.play(); if (p && p.catch) p.catch(function(){});
    fade(amb, cur ? .08 : .22);
    var c = ctx(); if (!c || hum) return;
    /* طنين منخفض لمحركات المركبة: ضجيج مُرشَّح */
    var len = c.sampleRate*2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random()*2 - 1; last = (last + .02*w)/1.02; d[i] = last*3.5; }
    var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 160;
    var g = c.createGain(); g.gain.value = 0; src.connect(lp); lp.connect(g); g.connect(c.destination); src.start();
    hum = {src:src, g:g}; g.gain.linearRampToValueAtTime(.05, c.currentTime + 2);
  }
  function stopAmb(){ if (amb) fade(amb, 0, true); if (hum && AC) { hum.g.gain.linearRampToValueAtTime(0, AC.currentTime + .6); var h = hum; hum = null; setTimeout(function(){ try { h.src.stop(); } catch(e){} }, 800); } }
  var fadeT = null;
  function fade(a, to, pauseAfter){ clearInterval(a._f); a._f = setInterval(function(){ var v = a.volume + (to > a.volume ? .02 : -.02); if (Math.abs(to - a.volume) <= .02) { a.volume = to; clearInterval(a._f); if (pauseAfter && to === 0) a.pause(); } else a.volume = Math.max(0, Math.min(1, v)); }, 40); }
  function duck(d){ if (amb && !amb.paused) fade(amb, d ? .06 : .22); if (hum && AC) hum.g.gain.linearRampToValueAtTime(d ? .02 : .05, AC.currentTime + .3); }
  function refresh(){ if (on("music")) startAmb(); else stopAmb(); if (!on("voice")) stopVoice(); }
  function unlock(){ if (started) return; started = true; ctx(); refresh(); }
  ["pointerdown", "keydown", "touchstart"].forEach(function(ev){ addEventListener(ev, unlock, {once:false, passive:true}); });

  /* ---------- مؤثرات مركّبة ---------- */
  function env(g, t, a, peak, d){ g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function osc(f, d, type, vol, when, slideTo){ if (!on("sfx")) return; var c = ctx(); if (!c) return; var t = c.currentTime + (when || 0);
    var o = c.createOscillator(), g = c.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + d);
    env(g, t, .01, vol || .06, d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .05); }
  var NB = null;
  function noise(d, f, q, vol, when, slideTo, type){ if (!on("sfx")) return; var c = ctx(); if (!c) return; var t = c.currentTime + (when || 0);
    if (!NB) { NB = c.createBuffer(1, c.sampleRate, c.sampleRate); var x = NB.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = Math.random()*2 - 1; }
    var s = c.createBufferSource(); s.buffer = NB; var bp = c.createBiquadFilter(); bp.type = type || "bandpass"; bp.frequency.setValueAtTime(f, t); bp.Q.value = q || 1;
    if (slideTo) bp.frequency.exponentialRampToValueAtTime(slideTo, t + d);
    var g = c.createGain(); env(g, t, .01, vol || .1, d); s.connect(bp); bp.connect(g); g.connect(c.destination); s.start(t); s.stop(t + d + .05); }
  function chime(notes, gap, vol){ notes.forEach(function(f, i){ osc(f, .5, "sine", vol || .05, i*gap); osc(f*2, .3, "sine", (vol || .05)*.3, i*gap + .01); osc(f, .5, "sine", (vol || .05)*.35, i*gap + .18); }); }
  var FX = {
    tap:function(){ osc(900, .05, "triangle", .04); noise(.03, 3000, 2, .03); },
    pick:function(){ chime([880, 1320], .07, .05); },
    ok:function(){ chime([523, 659, 784, 1047], .09, .05); },
    no:function(){ osc(220, .18, "triangle", .05, 0, 160); osc(165, .22, "triangle", .04, .12, 130); },
    door:function(){ noise(.45, 400, 1.2, .12, 0, 2400); osc(90, .3, "sine", .05); osc(140, .12, "square", .015, .38); },
    power:function(){ osc(120, .9, "sawtooth", .03, 0, 880); noise(.8, 300, 1, .05, 0, 4000); chime([523, 784, 1047], .1, .045); },
    step:function(){ noise(.05, 180 + Math.random()*60, 1.5, .05, 0, 0, "lowpass"); },
    glitch:function(){ for (var i = 0; i < 5; i++) { osc(60 + Math.random()*500, .04, "square", .02, i*.05); } noise(.25, 1800, 8, .04); },
    evidence:function(){ chime([659, 880, 1175, 1568], .08, .05); noise(.6, 6000, 1, .02, .1, 9000, "highpass"); },
    pearl:function(){ for (var i = 0; i < 7; i++) osc(1400 + i*260 + Math.random()*80, .35, "sine", .03, i*.06); },
    key:function(){ noise(.06, 2500, 4, .08); osc(300, .1, "square", .02, .05); chime([392, 587], .12, .05); },
    lap:function(){ chime([784, 1175], .1, .04); },
    whoosh:function(){ noise(.5, 300, .8, .08, 0, 3000); }
  };
  return { voice:voice, pickVoice:pickVoice, stopVoice:stopVoice, refresh:refresh, FX:FX, unlock:unlock, has:function(k){ return !!HAVE[k]; } };
})();

/* استبدال مؤثرات المحرّك القديمة بالمركّبة الأغنى */
(function(){ for (var k in AUD.FX) SFX[k] = AUD.FX[k]; })();

/* ربط الحوار بأصوات الشخصيات: النص يبقى على الشاشة، والصوت يقرؤه */
(function(){
  var DYN = { "عجلة القيادة": "helm", "الحاسوب يعمل": "core_on", "أصلح «جهاز الزمن": "ar_need" };
  var _sayText = sayText;
  sayText = function(who, txt, key){
    if (!key) for (var p in DYN) if (txt.indexOf(p) === 0) key = DYN[p];
    OD.L._tmp = [who, txt]; OD.L._tmpKey = key || null; return say("_tmp");
  };
  var _say = say;
  say = function(k){
    var vk = k === "_tmp" ? OD.L._tmpKey : k, L = OD.L[k];
    var p = vk ? AUD.voice(vk) : null;
    if (!p) return _say(k);
    /* مع الصوت: يبقى الحوار حتى ينتهي المقطع، ويمكن تخطيه بالضغط */
    var txt = L[1], who = OD.WHO[L[0]];
    $("tAv").src = who.av; $("tWho").textContent = who.n; $("tTxt").textContent = txt; $("talk").style.display = "grid"; talking = true;
    if (L[0] === "mush") SFX.glitch();
    $("talk").classList.add("speaking");
    return new Promise(function(res){
      var done = false;
      function fin(){ if (done) return; done = true; AUD.stopVoice(); $("talk").classList.remove("speaking"); $("talk").style.display = "none"; talking = false; $("talk").onclick = null; document.removeEventListener("keydown", kd); res(); }
      function kd(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fin(); } }
      $("talk").onclick = fin; document.addEventListener("keydown", kd);
      p.then(function(ok){ setTimeout(fin, ok ? 700 : Math.max(2800, txt.length*80)); });
    });
  };
})();
