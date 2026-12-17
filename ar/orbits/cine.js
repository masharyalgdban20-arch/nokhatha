/* المشاهد السينمائية: الإقلاع من ساحل البحرين، وإكمال المسار بعد التصحيح.
   الصور من Gemini، والحركة (الارتفاع، الرذاذ، الغيوم، النجوم، اللهب، الاهتزاز) مرسومة بالكود. */
var CINE = (function(){
  var A = "../assets/", IM = {};
  function L(k, src){ var i = new Image(); i.src = src; IM[k] = i; }
  L("coast", A + "scene_coast.jpg"); L("trans", A + "scene_transform.jpg"); L("ret", A + "scene_return.jpg"); L("cock", A + "cockpit.jpg");
  L("ship", A + "orbits/cine_ship.webp"); L("earth", A + "orbits/cine_earth.jpg"); L("space", A + "orbits/cine_space.jpg");
  ["mercury","venus","earth","mars","jupiter","saturn"].forEach(function(p){ L("p_" + p, A + "orbits/pl_" + p + ".webp"); });
  function ok(k){ var i = IM[k]; return i && i.complete && i.naturalWidth > 0; }

  var cv, g, W, H, raf = 0, skip = false, parts = [], stars = [];
  function setup(){
    cv = $("cineCv"); if (!cv) { cv = document.createElement("canvas"); cv.id = "cineCv"; $("cine").appendChild(cv); }
    g = cv.getContext("2d"); fit(); addEventListener("resize", fit);
    stars = []; for (var i = 0; i < 220; i++) stars.push({x:Math.random(), y:Math.random(), r:Math.random()*1.6 + .3, tw:Math.random()*6});
  }
  function fit(){ if (!cv) return; var d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W*d; cv.height = H*d; cv.style.width = W + "px"; cv.style.height = H + "px"; g.setTransform(d, 0, 0, d, 0, 0); }
  function calm(){ return !!SET.calm; }

  /* رسم صورة تغطي الشاشة مع تكبير/تحريك (Ken Burns) */
  function cover(k, zoom, fx, fy){
    if (!ok(k)) { g.fillStyle = "#061226"; g.fillRect(0, 0, W, H); return; }
    var im = IM[k], s = Math.max(W/im.naturalWidth, H/im.naturalHeight)*(zoom || 1), w = im.naturalWidth*s, h = im.naturalHeight*s;
    var x = (W - w)*(fx == null ? .5 : fx), y = (H - h)*(fy == null ? .5 : fy); g.drawImage(im, x, y, w, h);
  }
  function drawStars(a, t, drift){ g.save(); g.globalAlpha = a; g.fillStyle = "#fff";
    stars.forEach(function(s){ var x = ((s.x - (drift || 0)*s.r*.05) % 1 + 1) % 1; g.globalAlpha = a*(.5 + .5*Math.sin(t*2 + s.tw)); g.beginPath(); g.arc(x*W, s.y*H, s.r, 0, 7); g.fill(); }); g.restore(); }
  function ship(x, y, sc, ang, flame, t){
    var sz = Math.min(W, H)*.42*sc, im = IM.ship, w = sz, h = ok("ship") ? sz*im.naturalHeight/im.naturalWidth : sz*.75;
    g.save(); g.translate(x, y); g.rotate(ang || 0);
    if (flame > 0) { /* لهب المحرّكين من فوهتيهما نحو الأسفل والخلف */
      [[-.18, .43], [-.11, .47]].forEach(function(n, i){ var fx = n[0]*w, fy = n[1]*h, len = sz*(.12 + .22*flame)*(1 + .18*Math.sin(t*38 + i*2));
        g.save(); g.translate(fx, fy); g.rotate(Math.PI*.68);
        var gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, "rgba(235,252,255,.95)"); gr.addColorStop(.35, "rgba(77,198,235,.75)"); gr.addColorStop(1, "rgba(77,198,235,0)");
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, -sz*.025); g.quadraticCurveTo(len*.6, -sz*.03, len, 0); g.quadraticCurveTo(len*.6, sz*.03, 0, sz*.025); g.fill(); g.restore(); });
    }
    if (ok("ship")) g.drawImage(im, -w/2, -h/2, w, h);
    else { g.fillStyle = "#8a5a2b"; g.beginPath(); g.ellipse(0, sz*.1, sz*.4, sz*.1, 0, 0, Math.PI); g.fill(); g.fillStyle = "#f3e6c4"; g.beginPath(); g.moveTo(0, -sz*.35); g.lineTo(sz*.25, sz*.05); g.lineTo(-sz*.05, sz*.05); g.fill(); }
    g.restore();
  }
  function spawn(x, y, n, kind){ if (calm()) n = Math.ceil(n/3); for (var i = 0; i < n; i++) {
    var a = kind === "splash" ? -Math.PI/2 + (Math.random() - .5)*2.2 : Math.PI/2 + (Math.random() - .5)*.6, sp = kind === "splash" ? 120 + Math.random()*260 : 60 + Math.random()*140;
    parts.push({x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, life:0, max:kind === "splash" ? 1.1 : .7, k:kind, r:kind === "smoke" ? 10 + Math.random()*18 : 2 + Math.random()*3}); } }
  function stepParts(dt){ parts = parts.filter(function(p){ p.life += dt; p.x += p.vx*dt; p.y += p.vy*dt; if (p.k === "splash") p.vy += 420*dt; else { p.vx *= .97; p.vy *= .97; p.r += dt*14; }
    var a = 1 - p.life/p.max; if (a <= 0) return false; g.globalAlpha = a*(p.k === "smoke" ? .35 : .9);
    g.fillStyle = p.k === "splash" ? "#bfefff" : (p.k === "smoke" ? "#e9eef5" : "#8fe8ff"); g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.globalAlpha = 1; return true; }); }
  function caption(txt, a){ if (!txt) return; g.save(); g.globalAlpha = a; var fs = Math.max(18, Math.min(30, W/30)); g.font = "700 " + fs + "px Tajawal, sans-serif"; g.textAlign = "center"; g.direction = "rtl";
    var w = g.measureText(txt).width + 40; g.fillStyle = "rgba(8,20,40,.78)"; g.strokeStyle = "#D4B36A"; g.lineWidth = 2;
    var x = W/2, y = H*.12; g.beginPath(); g.roundRect ? g.roundRect(x - w/2, y - fs, w, fs*1.8, fs) : g.rect(x - w/2, y - fs, w, fs*1.8); g.fill(); g.stroke();
    g.fillStyle = "#F7F0E3"; g.fillText(txt, x, y + fs*.3); g.restore(); }
  function vignette(){ var gr = g.createRadialGradient(W/2, H/2, Math.min(W, H)*.35, W/2, H/2, Math.max(W, H)*.75); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.55)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

  /* تشغيل مقطع: draw(t, dt, p) حيث p من ٠ إلى ١؛ until: Promise تنهي المقطع (صوت) أو مدة ثابتة */
  function run(draw, dur, until){
    return new Promise(function(res){
      var t0 = performance.now(), last = t0, done = false, minDur = FAST ? 30 : dur*1000;
      var voiceDone = !until; if (until) until.then(function(){ voiceDone = true; });
      function frame(now){
        if (done) return; var t = (now - t0)/1000, dt = Math.min(.05, (now - last)/1000); last = now;
        var p = Math.min(1, (now - t0)/minDur);
        g.setTransform(Math.min(2, devicePixelRatio || 1), 0, 0, Math.min(2, devicePixelRatio || 1), 0, 0);
        draw(t, dt, p);
        if (skip || (p >= 1 && voiceDone)) { done = true; res(); return; }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
    });
  }
  function rumble(sec){ if (!window.AUD || SET.mute || SET.sfx === false || FAST) return; try { var c = AC || new (window.AudioContext || window.webkitAudioContext)(); AC = c; var t = c.currentTime;
    var len = c.sampleRate*sec, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0), l = 0; for (var i = 0; i < len; i++) { l = (l + .04*(Math.random()*2 - 1))/1.04; d[i] = l*4; }
    var s = c.createBufferSource(); s.buffer = b; var f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(90, t); f.frequency.linearRampToValueAtTime(900, t + sec*.7);
    var gn = c.createGain(); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(.35, t + sec*.35); gn.gain.exponentialRampToValueAtTime(.0001, t + sec);
    s.connect(f); f.connect(gn); gn.connect(c.destination); s.start(t); } catch(e){} }

  /* ---------- مشهد الإقلاع ---------- */
  function intro(replay){
    var cine = $("cine"); cine.classList.add("show","canvas"); $("skip").style.display = "block"; skip = false; setup(); parts = [];
    $("skip").onclick = function(){ skip = true; $("talk").click(); };
    var p = Promise.resolve();
    function seg(fn){ p = p.then(function(){ if (!skip) return fn(); }); }
    /* ١) الجد على الساحل */
    seg(function(){ var v = say("i1"); return run(function(t, dt, q){ cover("coast", 1.05 + q*.12, .5, .45); drawStars(.0, t); vignette(); }, 3, v); });
    /* ٢) التحوّل: مُنذِر يرحّب */
    seg(function(){ var v = say("i2"); return run(function(t, dt, q){ cover("trans", 1.04 + q*.06, .55, .5); vignette();
      if (!calm()) for (var i = 0; i < 2; i++) spawn(W*(.72 + Math.random()*.15), H*(.55 + Math.random()*.1), 1, "spark"); stepParts(dt); }, 3, v); });
    /* ٣) الإقلاع من البحر إلى الفضاء */
    seg(function(){ parts = []; rumble(7); if (window.AUD) AUD.FX.whoosh(); var cy = 0;
      return run(function(t, dt, q){
        var rise = Math.max(0, (q - .18)/.82), ease = rise*rise*(3 - 2*rise), shake = calm() ? 0 : (q < .35 ? q*10 : Math.max(0, 1 - rise*1.5)*4);
        var sx = (Math.random() - .5)*shake, sy = (Math.random() - .5)*shake;
        g.save(); g.translate(sx, sy);
        /* السماء: من الغروب إلى ظلام الفضاء */
        var top = mix([42,52,96], [3,7,20], ease), bot = mix([226,150,90], [6,14,34], Math.min(1, ease*1.4));
        var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        drawStars(Math.max(0, ease - .25)*1.3, t);
        /* وهج الأفق والبحر وساحل البحرين يبتعدان إلى الأسفل */
        var seaY = H*.68 + ease*H*1.1;
        var hg = g.createRadialGradient(W*.7, seaY, 0, W*.7, seaY, W*.6); hg.addColorStop(0, "rgba(255,200,120," + (.55*(1 - ease)) + ")"); hg.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = hg; g.fillRect(0, 0, W, H);
        g.fillStyle = "#1d2440"; var by = seaY; /* قلعة ونخيل */
        g.fillRect(W*.04, by - 46, W*.16, 46); g.fillRect(W*.05, by - 70, 26, 70); g.fillRect(W*.16, by - 64, 24, 64);
        for (var pm = 0; pm < 3; pm++) { var px = W*(.25 + pm*.05); var ph = 60 + pm*10, tx = px + 6; g.strokeStyle = "#1d2440"; g.lineWidth = 5; g.beginPath(); g.moveTo(px, by); g.quadraticCurveTo(px - 2, by - ph*.6, tx, by - ph); g.stroke();
          g.lineWidth = 4; for (var fr = 0; fr < 7; fr++) { var fa = -Math.PI/2 + (fr - 3)*.5, fl = 26 + (fr % 2)*6; g.beginPath(); g.moveTo(tx, by - ph); g.quadraticCurveTo(tx + Math.cos(fa)*fl*.7, by - ph + Math.sin(fa)*fl*.7 - 6, tx + Math.cos(fa)*fl, by - ph + Math.sin(fa)*fl + 10); g.stroke(); } }
        var sg = g.createLinearGradient(0, seaY, 0, H); sg.addColorStop(0, "#1f7d95"); sg.addColorStop(1, "#0a3550"); g.fillStyle = sg; g.fillRect(0, seaY, W, H);
        g.fillStyle = "rgba(255,210,150,.35)"; for (var w = 0; w < 7; w++) { var ww = W*(.15 + .1*Math.sin(w*1.7)); g.fillRect(W*.7 - ww/2, seaY + 6 + w*12 + Math.sin(t*2 + w)*2, ww, 2); }
        /* الغيوم تمر للأسفل */
        if (ease > .15 && ease < .85) { g.globalAlpha = Math.sin((ease - .15)/.7*Math.PI);
          for (var c = 0; c < 7; c++) { var cx = ((c*197 + 40) % W), cyy = ((c*131 + ease*H*2.4) % (H*1.4)) - H*.2;
            for (var pf = 0; pf < 4; pf++) { var rx = cx + (pf - 1.5)*55, rr = 60 + (pf % 2)*25, cg = g.createRadialGradient(rx, cyy, 0, rx, cyy, rr); cg.addColorStop(0, "rgba(255,255,255,.75)"); cg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = cg; g.beginPath(); g.arc(rx, cyy, rr, 0, 7); g.fill(); } } }
        g.globalAlpha = 1; var shipY = H*.6 - ease*H*.2, shipX = W*.5, flame = q < .15 ? q/.15*.4 : 1;
        if (q > .12 && rise < .3) spawn(shipX, seaY - 4, 6, "splash");
        if (rise > 0 && ease < .45) spawn(shipX - Math.min(W, H)*.06, shipY + Math.min(W, H)*.15, 2, "smoke");
        stepParts(dt); ship(shipX, shipY, 1 - ease*.25, -.05*ease, flame, t);
        g.restore(); vignette(); caption("مركبة اللؤلؤ الفضائية تُقلع!", Math.min(1, q*4)*(1 - Math.max(0, q - .85)/.15));
      }, 7);
    });
    /* ٤) فوق الأرض ونحو الكواكب */
    seg(function(){ parts = []; return run(function(t, dt, q){
      cover("earth", 1.08 - q*.05, .5, .6); drawStars(.0, t);
      var x = W*(.15 + q*.75), y = H*(.42 - q*.12); stepParts(dt); if (!calm()) spawn(x - Math.min(W, H)*.14, y + 6, 1, "spark");
      ship(x, y, .55 - q*.2, -.08, 1, t); vignette(); caption("الوجهة: مدارات الكواكب", Math.min(1, q*4)*(1 - Math.max(0, q - .8)/.2)); }, 5); });
    /* ٥) مُشوِّش يعطّل الملاحة */
    seg(function(){ cine.classList.add("glitch","alarm"); SFX.glitch(); var v = say("i3");
      return run(function(t){ cover("cock", 1.04, .5, .5); if (!calm() && Math.sin(t*13) > .7) { g.fillStyle = "rgba(120,80,200,.25)"; g.fillRect(0, Math.random()*H, W, 20 + Math.random()*40); } vignette(); }, 2, v); });
    seg(function(){ var v = say("i4"); return run(function(){ cover("cock", 1.06, .5, .5); vignette(); }, 2, v); });
    return p.then(function(){ end(); if (!replay) return showGoal(); });
  }
  function end(){ cancelAnimationFrame(raf); var c = $("cine"); c.classList.remove("show","canvas","glitch","alarm","calmglow"); $("skip").style.display = "none"; parts = []; if (g) g.clearRect(0, 0, W, H); }

  /* ---------- مشهد إكمال المسار ---------- */
  function outro(){
    var cine = $("cine"); cine.classList.add("show","canvas"); $("skip").style.display = "block"; skip = false; setup(); parts = [];
    $("skip").onclick = function(){ skip = true; $("talk").click(); };
    var P = OD.INNER, p = Promise.resolve();
    function seg(fn){ p = p.then(function(){ if (!skip) return fn(); }); }
    /* ١) خريطة الملاحة تُرسم على المدارات الصحيحة */
    seg(function(){ var placed = -1; return run(function(t, dt, q){
      g.fillStyle = "#061226"; g.fillRect(0, 0, W, H); drawStars(.6, t);
      var cx = W*.5, cy = H*.56, R = Math.min(W*.46, H*.95), RY = .38;
      g.fillStyle = "#ffd76a"; g.shadowColor = "#ffb52e"; g.shadowBlur = 30; g.beginPath(); g.arc(cx, cy, R*.07, 0, 7); g.fill(); g.shadowBlur = 0;
      P.forEach(function(id, i){ var r = R*(.25 + i*.22), show = q > .1 + i*.17;
        g.strokeStyle = "rgba(77,198,235," + (show ? .8 : .15) + ")"; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, r, r*RY, 0, 0, 7); g.stroke();
        if (show) { if (placed < i) { placed = i; if (window.AUD) AUD.FX.lap(); } var a = t*(1.6/(i + 1)) + i, px = cx + Math.cos(a)*r, py = cy + Math.sin(a)*r*RY, s = R*(.045 + i*.006);
          if (ok("p_" + id)) g.drawImage(IM["p_" + id], px - s, py - s, s*2, s*2); } });
      /* خط المسار الذهبي */
      if (q > .75) { var k = (q - .75)/.25; g.strokeStyle = "#ffd76a"; g.lineWidth = 3; g.setLineDash([10, 8]); g.lineDashOffset = -t*40; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + R*.9, cy - R*.9, cx + R*1.6*k, cy - R*.6*k); g.stroke(); g.setLineDash([]); }
      caption("استُعيدت بيانات الملاحة: كل كوكب في مداره الصحيح", Math.min(1, q*3)); }, 6); });
    /* ٢) السفينة تكمل مسارها بين الكواكب */
    seg(function(){ rumble(4); if (window.AUD) AUD.FX.whoosh(); return run(function(t, dt, q){
      cover("space", 1.15 + q*.08, .5 - q*.3, .5);
      /* نجوم مسرعة */
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1.5; if (!calm()) stars.slice(0, 90).forEach(function(s){ var x = ((s.x - t*.35*s.r) % 1 + 1) % 1*W, y = s.y*H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30*s.r, y); g.stroke(); });
      var x = W*(.2 + q*.6), y = H*(.55 + Math.sin(t*2)*.02); stepParts(dt); if (!calm()) spawn(x - Math.min(W, H)*.16, y + 8, 2, "spark");
      ship(x, y, .7, -.03, 1, t); vignette(); caption("مركبة اللؤلؤ تكمل مسارها!", Math.min(1, q*4)*(1 - Math.max(0, q - .85)/.15)); }, 6); });
    /* ٣) العودة: لؤلؤة الاستكشاف ومُنذِر */
    seg(function(){ if (SFX.pearl) SFX.pearl(); var v = say("c3"); return run(function(t, dt, q){ cover("ret", 1.03 + q*.05, .5, .5);
      var r = Math.min(W, H)*(.06 + .02*Math.sin(t*3)), gx = W*.555, gy = H*.47, gr = g.createRadialGradient(gx, gy, 0, gx, gy, r*3);
      gr.addColorStop(0, "rgba(255,250,235,.95)"); gr.addColorStop(.4, "rgba(255,230,170,.45)"); gr.addColorStop(1, "rgba(255,230,170,0)"); g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, r*3, 0, 7); g.fill();
      vignette(); }, 3, v); });
    return p.then(end);
  }
  function mix(a, b, k){ return [0, 1, 2].map(function(i){ return Math.round(a[i] + (b[i] - a[i])*k); }); }
  function rgb(c){ return "rgb(" + c.join(",") + ")"; }
  return { intro:intro, outro:outro };
})();

/* ربط المشاهد بالمحرّك */
cinematic = function(replay){ return CINE.intro(replay); };
finale = function(){
  S.finished = true; save();
  try { NokhathaProgress.award("exploration"); } catch(e){}
  return CINE.outro().then(function(){ return endSummary(); });
};
