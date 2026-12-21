/* نوخذة الفضاء – لغز المدارات المعطّلة | المحرك: العالم، الحركة، التصادم، الواجهة، الحفظ، التكيّف */
"use strict";
var Q = new URLSearchParams(location.search), FAST = Q.has("fast");
function $(id){ return document.getElementById(id); }
function ar(n){ return String(n).replace(/\d/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function sleep(ms){ return new Promise(function(r){ setTimeout(r, FAST ? Math.min(ms, 25) : ms); }); }
function shuffle(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random()*(i+1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function stuName(){ try { return (NokhathaProgress.get().studentName || "").trim(); } catch(e){ return ""; } }

/* ---------- الإعدادات والحفظ ---------- */
var SKEY = "orbitsGame";
var SET = { mute:false, calm:false, big:false };
try { var _s = JSON.parse(localStorage.getItem("orbitsSettings")); if (_s) SET = Object.assign(SET, _s); } catch(e){}
if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) SET.calm = true;
function saveSet(){ try { localStorage.setItem("orbitsSettings", JSON.stringify(SET)); } catch(e){} }
function freshState(){
  var m = {}; Object.keys(OD.SKILLS).forEach(function(k){ m[k] = {att:0, err:0, hint:0, ok:0, mastery:"لم يبدأ"}; });
  return { v:1, x:720, y:190, energy:20, tut:false, open:{cockpit:true}, done:{}, evidence:{}, keys:[], badges:[], cards:[], chips:{}, model:m,
    log:[{t:"بداية الرحلة: الطاقة ٢٠٪، أنظمة الملاحة معطّلة."}], data:{}, hall:false, core:false, finished:false, events:{} };
}
var S = freshState();
function save(){ try { S.x = P.x; S.y = P.y; NokhathaProgress.set(SKEY, S); } catch(e){} }
function loadSaved(){ try { var s = NokhathaProgress.get()[SKEY]; return s && s.v === 1 ? s : null; } catch(e){ return null; } }
function logEv(t){ S.log.push({t:t, at:new Date().toISOString()}); if (S.log.length > 60) S.log.shift(); }

/* ---------- الصوت ---------- */
var AC = null;
function tone(f, d, type, vol){ if (SET.mute || FAST) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  var o = AC.createOscillator(), g = AC.createGain(); o.type = type || "sine"; o.frequency.value = f; g.gain.value = vol || .06;
  o.connect(g); g.connect(AC.destination); var t = AC.currentTime; g.gain.setValueAtTime(vol || .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d); } catch(e){} }
var SFX = {
  tap:function(){ tone(660, .08, "triangle"); }, pick:function(){ tone(880, .1, "triangle"); setTimeout(function(){ tone(1320, .12, "triangle"); }, 70); },
  ok:function(){ [523,659,784].forEach(function(f,i){ setTimeout(function(){ tone(f, .18, "triangle", .07); }, i*90); }); },
  no:function(){ tone(260, .16, "sine", .05); }, door:function(){ tone(180, .25, "sawtooth", .03); setTimeout(function(){ tone(240, .2, "sine", .04); }, 120); },
  power:function(){ [392,523,659,880].forEach(function(f,i){ setTimeout(function(){ tone(f, .22, "sine", .06); }, i*110); }); },
  step:function(){ tone(120 + Math.random()*30, .04, "sine", .02); }, glitch:function(){ tone(90, .12, "square", .025); }
};
function buzz(ms){ try { if (!SET.calm && navigator.vibrate) navigator.vibrate(ms); } catch(e){} }

/* ---------- الصور ---------- */
var IMG = {};
function img(k, src){ var i = new Image(); i.src = src; IMG[k] = i; return i; }
img("mishari", "../assets/suhail/spr_mishari.webp"); img("munther", "../assets/orbits/munther_cut.png");

/* أفاتار مُشوِّش يُرسم برمجيًّا (أصل مؤقت أصلي) */
function drawMush(g, cx, cy, s, t){
  var cols = ["#65529B","#7b63c4","#4DC6EB","#8a6fe0","#5a47a0"];
  for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) {
    if (Math.abs(i) + Math.abs(j) > 3) continue;
    var jx = (Math.sin(t*9 + i*3 + j) > .93 ? 3 : 0) * s/20;
    g.fillStyle = cols[(i + j + 10) % cols.length]; g.globalAlpha = .9;
    g.fillRect(cx + i*s*.2 - s*.095 + jx, cy + j*s*.2 - s*.095, s*.19, s*.19);
  }
  g.globalAlpha = 1; g.fillStyle = "#fff";
  g.beginPath(); g.arc(cx - s*.14, cy - s*.04, s*.09, 0, 7); g.arc(cx + s*.14, cy - s*.04, s*.09, 0, 7); g.fill();
  g.fillStyle = "#10243D"; g.beginPath(); g.arc(cx - s*.12, cy - s*.03, s*.045, 0, 7); g.arc(cx + s*.16, cy - s*.03, s*.045, 0, 7); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = s*.03; g.beginPath(); g.arc(cx, cy + s*.1, s*.1, .2, Math.PI - .2); g.stroke();
}
(function(){ var c = document.createElement("canvas"); c.width = c.height = 128; var g = c.getContext("2d");
  g.fillStyle = "#1b1535"; g.fillRect(0,0,128,128); drawMush(g, 64, 64, 110, 0); OD.WHO.mush.av = c.toDataURL(); })();

/* ---------- الحوار ---------- */
var talking = false;
function say(k){
  var L = OD.L[k], who = OD.WHO[L[0]], txt = L[1];
  $("tAv").src = who.av; $("tWho").textContent = who.n; $("tTxt").textContent = txt; $("talk").style.display = "grid"; talking = true;
  if (L[0] === "mush") SFX.glitch();
  return new Promise(function(res){
    var done = false, t;
    function fin(){ if (done) return; done = true; clearTimeout(t); $("talk").style.display = "none"; talking = false; $("talk").onclick = null; document.removeEventListener("keydown", kd); res(); }
    function kd(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fin(); } }
    $("talk").onclick = fin; document.addEventListener("keydown", kd);
    t = setTimeout(fin, FAST ? 30 : Math.max(2800, txt.length * 80));
  });
}
function sayText(who, txt){ OD.L._tmp = [who, txt]; return say("_tmp"); }
var toastT;
function toast(s){ $("toast").textContent = s; $("toast").classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function(){ $("toast").classList.remove("show"); }, 2200); }

/* ---------- التكيّف (قواعد واضحة، لا ذكاء اصطناعي توليدي) ---------- */
var ITS = {
  /* يسجّل محاولة ويعيد مستوى الدعم: ٠ نجاح، ١ تلميح، ٢ شرح، ٣ مهمة تدريبية */
  attempt:function(skill, ok, errCount){
    var m = S.model[skill]; m.att++;
    if (ok) { m.ok++; m.mastery = m.err === 0 ? "متقن" : (m.err <= 2 ? "قريب من الإتقان" : "يحتاج دعمًا"); save(); return 0; }
    m.err++; m.mastery = m.err <= 2 ? "قريب من الإتقان" : "يحتاج دعمًا"; save();
    return Math.min(3, errCount);
  },
  hint:function(skill){ S.model[skill].hint++; save(); },
  level:function(skill){ var m = S.model[skill]; return m.att ? m.mastery : "لم يبدأ"; }
};
/* مهمة تدريبية قصيرة: مقارنة بسيطة بخيارين، تعيد التلميذ بعدها إلى محاولة جديدة */
function practice(kind){
  return new Promise(function(res){
    var q;
    if (kind === "time") { var a = 3 + Math.floor(Math.random()*5), b = a + 2 + Math.floor(Math.random()*4);
      q = {t:"تدريب سريع: مهمة تستغرق " + ar(a) + " ساعات، وأخرى " + ar(b) + " ساعات. أيهما أطول؟", c:[ar(a) + " ساعات", ar(b) + " ساعات"], k:1,
        why:"المدتان بالوحدة نفسها (ساعات)، فنقارن العددين: " + ar(b) + " أكبر من " + ar(a) + "."}; }
    else { var pr = pick([["mercury","earth"],["venus","mars"],["mercury","mars"]]), A = OD.pl(pr[0]), B = OD.pl(pr[1]);
      q = {t:"تدريب سريع: انظر إلى المدارين. أيّ الكوكبين مداره أوسع، فهو أبعد عن الشمس؟", c:[A.n, B.n], k:1, orb:[A,B],
        why:"مدار " + B.n + " أوسع من مدار " + A.n + "، فـ" + B.n + " أبعد عن الشمس."}; }
    var order = shuffle([0,1]);
    openOv('<h2>🎯 تدريب قصير مع مُنذِر</h2>' + (q.orb ? '<canvas id="prc" width="320" height="220" style="display:block;margin:0 auto;max-width:100%"></canvas>' : '') +
      '<p>' + q.t + '</p><div class="row">' + order.map(function(i){ return '<button class="btn" data-i="' + i + '">' + q.c[i] + '</button>'; }).join("") + '</div><div class="fb" id="pfb"></div>');
    if (q.orb) { var g = $("prc").getContext("2d"); g.fillStyle = "#0b1a30"; g.fillRect(0,0,320,220); g.fillStyle = "#ffc843"; g.beginPath(); g.arc(160,110,14,0,7); g.fill();
      q.orb.forEach(function(p, i){ var r = 30 + p.d/228*70; g.strokeStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(160,110,r,0,7); g.stroke();
        var a = i ? .6 : 3.6; g.fillStyle = p.col; g.beginPath(); g.arc(160 + Math.cos(a)*r, 110 + Math.sin(a)*r, 8, 0, 7); g.fill();
        g.fillStyle = "#fff"; g.font = "700 14px Tajawal"; g.textAlign = "center"; g.fillText(p.n, 160 + Math.cos(a)*r, 110 + Math.sin(a)*r - 12); }); }
    [].forEach.call(document.querySelectorAll("#box [data-i]"), function(b){ b.onclick = function(){
      if (+b.dataset.i === q.k) { SFX.ok(); $("pfb").className = "fb ok"; $("pfb").textContent = "صحيح! " + q.why; setTimeout(function(){ closeOv(); res(); }, FAST ? 10 : 1600); }
      else { SFX.no(); $("pfb").className = "fb no"; $("pfb").textContent = "تأمل مرة أخرى: " + q.why; } }; });
  });
}
/* رسالة الدعم المتدرج */
function support(level, msgs){ var m = msgs[Math.min(level, msgs.length) - 1]; if (m) $("mFb") && ($("mFb").className = "fb no", $("mFb").innerHTML = m); }

/* ---------- العالم ---------- */
var cv = $("game"), cx = cv.getContext("2d"), mini = $("mini"), mx = mini.getContext("2d");
var DPR = 1, VW = 0, VH = 0, SC = 1;
function resize(){ DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW*DPR; cv.height = VH*DPR;
  SC = Math.min(VW/540, VH/560); SC = Math.max(.45, Math.min(SC, 1.6)); }
addEventListener("resize", resize);

var P = {x:720, y:190, dir:1, moving:false, t:0}, MU = {x:760, y:200}, cam = {x:800, y:300}, target = null, onArrive = null;
var ents = [], keys = {}, joyV = {x:0,y:0}, inputLock = true, near = null, lens = false, parts = [];

function roomAt(x, y){ for (var k in OD.ROOMS) { var r = OD.ROOMS[k]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return k; } return null; }
function rectsWalk(){
  var a = [], m = 34; for (var k in OD.ROOMS) { var r = OD.ROOMS[k]; a.push([r.x + m, r.y + m + 20, r.x + r.w - m, r.y + r.h - 18]); }
  var c = OD.CORRIDOR; a.push([c.x + 14, c.y, c.x + c.w - 14, c.y + c.h]);
  OD.DOORS.forEach(function(d){ if (S.open[d.room]) { if (d.v) a.push([d.x + 10, d.y - 40, d.x + d.w - 10, d.y + d.h + 40]); else a.push([d.x - 40, d.y + 20, d.x + d.w + 40, d.y + d.h - 10]); } });
  return a;
}
var WALK = [];
function walkable(x, y){ for (var i = 0; i < WALK.length; i++) { var r = WALK[i]; if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) {
  for (var j = 0; j < ents.length; j++) { var e = ents[j]; if (e.block && !e.hidden && Math.hypot(x - e.x, (y - e.y)*1.4) < e.block) return false; } return true; } } return false; }

function ent(o){ o.r = o.r || 120; ents.push(o); return o; }
function getEnt(id){ for (var i = 0; i < ents.length; i++) if (ents[i].id === id) return ents[i]; return null; }
function buildEnts(){
  ents = [];
  ent({id:"train", room:"cockpit", x:640, y:240, kind:"console", label:"جهاز التدريب", need:function(){ return !S.tut; }, fixed:function(){ return S.tut; }, block:40,
    use:function(){ return tutorialDone(); }});
  ent({id:"monitor", room:"cockpit", x:960, y:240, kind:"console", label:"محطة المراقبة", block:40, fixed:function(){ return true; }, use:function(){ return monitorPanel(); }});
  ent({id:"legacy", room:"cockpit", x:800, y:150, kind:"chest", label:"إرث النوخذة", block:36, fixed:function(){ return true; }, use:function(){ return legacy(); }});
  ent({id:"helm", room:"cockpit", x:800, y:262, kind:"helm", label:"عجلة القيادة", block:34, fixed:function(){ return S.core; }, use:function(){ return helm(); }});
  OD.CARD_SPOTS.forEach(function(p, i){ var pl = OD.PLANETS[i];
    ent({id:"card_" + pl.id, room:"maps", x:p[0], y:p[1] + 40, kind:"card", pl:pl, label:"التقط بطاقة " + pl.n, r:90, hidden:S.cards.indexOf(pl.id) >= 0,
      use:function(){ this.hidden = true; S.cards.push(pl.id); SFX.pick(); buzz(30); burst(this.x, this.y, pl.col);
        toast("بطاقة " + pl.n + " (" + ar(S.cards.length) + " من ٨)"); save(); if (S.cards.length === 8) return say("m1b"); return Promise.resolve(); }}); });
  var DEV = {maps:[400,480,"شاشة النظام الشمسي"], dist:[1210,490,"منصة المسبار"], time:[390,890,"جهاز الزمن المحاكى"], data:[1210,880,"لوحة تحليل البيانات"],
    pred:[390,1290,"جهاز الرصد"], hall:[1210,1360,"طاولة التحقيق"], core:[800,1745,"الحاسوب المركزي"]};
  Object.keys(DEV).forEach(function(k){ var d = DEV[k];
    ent({id:"dev_" + k, room:k, x:d[0], y:d[1], kind:k === "hall" ? "table" : (k === "core" ? "core" : "console"), big:true, label:d[2], block:k === "hall" ? 90 : 56, r:150,
      need:function(){ return S.open[k] && !S.done[k]; }, fixed:function(){ return !!S.done[k]; }, use:function(){ return runMission(k); }}); });
  ent({id:"dev_ar", room:"time", x:560, y:1000, kind:"portal", label:"محطة الرصد المعزّز", block:44, r:130,
    need:function(){ return S.done.time && !S.evidence[4]; }, fixed:function(){ return !!S.evidence[4]; }, hidden:false, use:function(){ return S.done.time ? openAR() : sayText("munther", "أصلح «جهاز الزمن المحاكى» أولًا، ثم تُفتح محطة الرصد."); }});
  OD.CHIPS.forEach(function(c, i){ ent({id:"chip" + i, room:c.room, x:c.x, y:c.y, kind:"chip", label:"رقاقة بيانات", r:80, lensOnly:true, hidden:!!S.chips[i],
    use:function(){ this.hidden = true; S.chips[i] = 1; SFX.pick(); save(); return say(c.msg); }}); });
  ent({id:"mush", room:"hall", x:1380, y:1300, kind:"mush", label:"مُشوِّش", r:110, hidden:!!S.core, use:function(){ return say(S.hall ? "c1" : "h1"); }});
  WALK = rectsWalk();
}

/* ---------- الإدخال ---------- */
addEventListener("keydown", function(e){
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  keys[e.key.toLowerCase()] = true;
  if ((e.key === "e" || e.key === "E" || e.key === "ث" || e.key === "Enter") && near && !inputLock && !talking) { e.preventDefault(); useEnt(near); }
  if (e.key === "Escape") { if ($("ov").classList.contains("show") && $("ov").dataset.kind === "pause") closeOv(); else if (!inputLock) pauseMenu(); }
  if (/^Arrow/.test(e.key)) e.preventDefault();
});
addEventListener("keyup", function(e){ keys[e.key.toLowerCase()] = false; });
var joy = $("joy"), knob = joy.querySelector("i"), joyOn = false;
joy.addEventListener("pointerdown", function(e){ joyOn = true; joy.setPointerCapture(e.pointerId); joyMove(e); });
joy.addEventListener("pointermove", function(e){ if (joyOn) joyMove(e); });
joy.addEventListener("pointerup", joyEnd); joy.addEventListener("pointercancel", joyEnd);
function joyMove(ev){ var r = joy.getBoundingClientRect(), x = ev.clientX - r.left - r.width/2, y = ev.clientY - r.top - r.height/2, d = Math.hypot(x,y), m = r.width/2 - 22;
  if (d > m) { x *= m/d; y *= m/d; } knob.style.transform = "translate(" + x + "px," + y + "px)"; joyV = {x:x/m, y:y/m}; target = null; }
function joyEnd(){ joyOn = false; joyV = {x:0,y:0}; knob.style.transform = ""; }
cv.addEventListener("pointerdown", function(e){ if (inputLock) return; var w = toWorld(e.clientX, e.clientY), hit = null;
  ents.forEach(function(en){ if (!en.hidden && (!en.lensOnly || lens) && Math.hypot(w.x - en.x, w.y - en.y) < 60) hit = en; });
  if (hit) { goTo(hit.x, hit.y + 50, function(){ if (near === hit) useEnt(hit); }); } else goTo(w.x, w.y, null); });
function toWorld(sx, sy){ return {x:(sx - VW/2)/SC + cam.x, y:(sy - VH/2)/SC + cam.y}; }
$("act").onclick = function(){ if (near && !inputLock) useEnt(near); };

/* المشي التلقائي عبر الممر */
function goTo(x, y, cb){
  var from = roomAt(P.x, P.y), to = roomAt(x, y), pts = [];
  function doorOf(r){ for (var i = 0; i < OD.DOORS.length; i++) if (OD.DOORS[i].room === r) return OD.DOORS[i]; }
  if (from !== to) {
    if (from) { var d1 = doorOf(from); pts.push(d1.v ? [800, d1.y + d1.h/2] : [d1.x + d1.w/2, d1.y + d1.h/2]); pts.push([800, d1.v ? (from === "core" ? 1580 : 370) : d1.y + d1.h/2]); }
    if (to) { var d2 = doorOf(to); if (!S.open[to]) { toast("الباب مغلق 🔒"); } else { pts.push([800, d2.v ? (to === "core" ? 1580 : 370) : d2.y + d2.h/2]); pts.push(d2.v ? [800, d2.y + d2.h/2] : [d2.x + d2.w/2, d2.y + d2.h/2]); } }
  }
  if (!to || S.open[to]) pts.push([x, y]);
  target = pts.length ? {pts:pts, i:0} : null; onArrive = cb;
}

/* ---------- الحلقة ---------- */
var last = 0, stepT = 0, dust = [];
function step(dt){
  var vx = 0, vy = 0, sp = 300;
  if (!inputLock && !talking) {
    if (keys.arrowleft || keys.a || keys["ش"]) vx -= 1; if (keys.arrowright || keys.d || keys["ي"]) vx += 1;
    if (keys.arrowup || keys.w || keys["ص"]) vy -= 1; if (keys.arrowdown || keys.s || keys["س"]) vy += 1;
    if (joyV.x || joyV.y) { vx = joyV.x; vy = joyV.y; }
    if (vx || vy) target = null;
    if (target) { var tp = target.pts[target.i], dx = tp[0] - P.x, dy = tp[1] - P.y, dd = Math.hypot(dx, dy);
      if (dd < 12) { target.i++; if (target.i >= target.pts.length) { target = null; var cb = onArrive; onArrive = null; if (cb) setTimeout(cb, 30); } }
      else { vx = dx/dd; vy = dy/dd; } }
  }
  var m = Math.hypot(vx, vy); if (m > 1) { vx /= m; vy /= m; }
  P.moving = m > .05;
  if (P.moving) { var nx = P.x + vx*sp*dt, ny = P.y + vy*sp*dt;
    var ox = P.x, oy = P.y; if (walkable(nx, P.y)) P.x = nx; if (walkable(P.x, ny)) P.y = ny;
    if (target && Math.hypot(P.x - ox, P.y - oy) < sp*dt*.3) { /* التفاف حول عائق أثناء المشي التلقائي */
      var side = step.side || 1; for (var tr2 = 0; tr2 < 2; tr2++) { var px2 = P.x - vy*side*sp*dt, py2 = P.y + vx*side*sp*dt;
        if (walkable(px2, py2)) { P.x = px2; P.y = py2; break; } side = -side; step.side = side; } }
    if (Math.abs(vx) > .1) P.dir = vx > 0 ? 1 : -1; P.t += dt;
    stepT += dt; if (stepT > .32) { stepT = 0; SFX.step(); dust.push({x:P.x, y:P.y, t:0}); } }
  MU.x += (P.x - 70*P.dir - MU.x)*Math.min(1, dt*3); MU.y += (P.y - 90 - MU.y)*Math.min(1, dt*3);
  cam.x += (P.x - cam.x)*Math.min(1, dt*5); cam.y += (P.y - 50 - cam.y)*Math.min(1, dt*5);
  near = null; var best = 1e9;
  if (!inputLock) ents.forEach(function(e){ if (e.hidden || (e.lensOnly && !lens)) return; var d = Math.hypot(P.x - e.x, P.y - (e.y + 30)); if (d < e.r && d < best) { best = d; near = e; } });
  var a = $("act"); if (near && !talking) { a.textContent = near.label; a.classList.add("show"); } else a.classList.remove("show");
  var rm = roomAt(P.x, P.y); if (rm !== step.room) { step.room = rm; if (rm) { $("where").textContent = OD.ROOMS[rm].n; } }
  dust.forEach(function(d){ d.t += dt; }); dust = dust.filter(function(d){ return d.t < .5; });
  parts.forEach(function(p){ p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 220*dt; }); parts = parts.filter(function(p){ return p.t < .9; });
}
function burst(x, y, col){ if (SET.calm) return; for (var i = 0; i < 14; i++) { var a = Math.random()*7, s = 80 + Math.random()*160; parts.push({x:x, y:y, vx:Math.cos(a)*s, vy:Math.sin(a)*s - 120, t:0, c:col || "#ffd76a"}); } }

/* ---------- الرسم ---------- */
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
var STARS = []; for (var i = 0; i < 260; i++) STARS.push([Math.random()*2400 - 400, Math.random()*2600 - 360, Math.random()*1.6 + .3, Math.random()*6]);
function drawRoom(g, k, t){
  var r = OD.ROOMS[k], open = !!S.open[k], fixed = k === "cockpit" ? S.tut : !!S.done[k];
  g.fillStyle = "#6b4a32"; rr(g, r.x - 14, r.y - 14, r.w + 28, r.h + 28, 26); g.fill();
  g.strokeStyle = "#D4B36A"; g.lineWidth = 4; rr(g, r.x - 14, r.y - 14, r.w + 28, r.h + 28, 26); g.stroke();
  g.save(); rr(g, r.x, r.y, r.w, r.h, 18); g.clip();
  g.fillStyle = r.floor; g.fillRect(r.x, r.y, r.w, r.h);
  var ts = 60; for (var x = r.x; x < r.x + r.w; x += ts) for (var y = r.y; y < r.y + r.h; y += ts) if (((x - r.x)/ts + (y - r.y)/ts) % 2 === 0) { g.fillStyle = r.alt; g.fillRect(x, y, ts, ts); }
  if (k === "cockpit") { g.fillStyle = "rgba(145,99,68,.55)"; for (var y2 = r.y; y2 < r.y + r.h; y2 += 22) g.fillRect(r.x, y2, r.w, 2); }
  /* نافذة بانورامية على الجدار العلوي */
  g.fillStyle = "#06101f"; rr(g, r.x + 40, r.y + 6, r.w - 80, 34, 12); g.fill();
  for (var s = 0; s < 14; s++) { g.fillStyle = "rgba(255,255,255," + (.4 + .4*Math.sin(t*2 + s)) + ")"; g.fillRect(r.x + 50 + (s*53 + k.length*17) % (r.w - 100), r.y + 12 + (s*7) % 22, 2, 2); }
  if (k === "maps" || k === "pred") { g.fillStyle = "#ffc843"; g.beginPath(); g.arc(r.x + r.w - 90, r.y + 23, 8, 0, 7); g.fill(); }
  /* إضاءة الحالة */
  g.fillStyle = !open ? "rgba(0,0,0,.55)" : (fixed ? "rgba(77,198,235," + (.06 + .03*Math.sin(t*2)) + ")" : "rgba(206,17,38," + (.08 + .05*Math.sin(t*3)) + ")");
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
  /* اسم الغرفة ورمز الحالة */
  g.font = "700 22px Tajawal"; g.textAlign = "center"; g.fillStyle = open ? "#F7F0E3" : "#8c97a8";
  var tag = !open ? "🔒 " : (fixed ? "✓ " : "⚠ ");
  g.fillText(tag + r.n, (k === "cockpit" || k === "core") ? r.x + r.w*.27 : r.x + r.w/2, r.y + r.h - 14);
}
function drawEnt(g, e, t){
  if (e.hidden || (e.lensOnly && !lens)) return;
  var ok = e.fixed && e.fixed(), need = e.need && e.need();
  if (need) { g.strokeStyle = "rgba(255,215,106," + (.5 + .4*Math.sin(t*4)) + ")"; g.lineWidth = 5; g.beginPath(); g.ellipse(e.x, e.y + 40, (e.big ? 90 : 60) + Math.sin(t*4)*5, 24, 0, 0, 7); g.stroke(); }
  g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(e.x, e.y + 34, e.big ? 70 : 40, 14, 0, 0, 7); g.fill();
  if (e.kind === "console") {
    var w = e.big ? 150 : 96, h = e.big ? 80 : 58;
    g.fillStyle = "#cfd6df"; rr(g, e.x - w/2, e.y - h/2 + 6, w, h, 12); g.fill(); g.fillStyle = "#916344"; rr(g, e.x - w/2, e.y + h/2 - 4, w, 14, 6); g.fill();
    g.fillStyle = ok ? "#168C93" : "#7a1f2b"; rr(g, e.x - w/2 + 10, e.y - h/2 + 14, w - 20, h - 26, 8); g.fill();
    g.strokeStyle = "#D4B36A"; g.lineWidth = 3; rr(g, e.x - w/2, e.y - h/2 + 6, w, h, 12); g.stroke();
    g.strokeStyle = ok ? "rgba(255,255,255,.75)" : "rgba(255,180,180,.7)"; g.lineWidth = 2; g.beginPath();
    for (var i = 0; i < 6; i++) { var px = e.x - w/2 + 18 + i*(w - 36)/5, py = e.y + (ok ? Math.sin(t*3 + i)*8 : ((i*37 + Math.floor(t*8)) % 3 - 1)*10); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
  } else if (e.kind === "table") {
    g.fillStyle = "#916344"; g.beginPath(); g.ellipse(e.x, e.y, 110, 56, 0, 0, 7); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 4; g.stroke();
    g.fillStyle = ok ? "#168C93" : "#3b2c5e"; g.beginPath(); g.ellipse(e.x, e.y - 4, 80, 38, 0, 0, 7); g.fill();
    for (var c = 0; c < 4; c++) { var a = c*Math.PI/2 + t*.3; g.fillStyle = "#F7F0E3"; g.fillRect(e.x + Math.cos(a)*50 - 12, e.y + Math.sin(a)*22 - 8, 24, 16); }
  } else if (e.kind === "core") {
    g.fillStyle = "#1b1535"; rr(g, e.x - 120, e.y - 70, 240, 120, 18); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 4; g.stroke();
    for (var l = 0; l < 5; l++) { var filled = l < S.keys.length; g.fillStyle = filled ? "#ffd76a" : "#3b3060"; g.beginPath(); g.arc(e.x - 80 + l*40, e.y + 24, 10, 0, 7); g.fill(); }
    if (!S.core) { for (var q = 0; q < 3; q++) { if (S.data["layer" + q]) continue; g.strokeStyle = "rgba(139,111,224," + (.4 + .3*Math.sin(t*5 + q)) + ")"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(e.x, e.y - 10, 140 + q*26, 70 + q*14, 0, 0, 7); g.stroke(); } }
    g.fillStyle = S.core ? "#4DC6EB" : "#8a6fe0"; g.beginPath(); g.arc(e.x, e.y - 20, 26 + Math.sin(t*3)*3, 0, 7); g.fill();
  } else if (e.kind === "chest") {
    g.fillStyle = "#7a4e26"; rr(g, e.x - 40, e.y - 22, 80, 46, 6); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#D4B36A"; g.fillRect(e.x - 6, e.y - 6, 12, 12);
  } else if (e.kind === "helm") {
    g.strokeStyle = "#916344"; g.lineWidth = 7; g.beginPath(); g.arc(e.x, e.y - 10, 28, 0, 7); g.stroke();
    for (var s2 = 0; s2 < 8; s2++) { var an = s2*Math.PI/4 + (S.core ? t : 0); g.beginPath(); g.moveTo(e.x, e.y - 10); g.lineTo(e.x + Math.cos(an)*40, e.y - 10 + Math.sin(an)*40); g.stroke(); }
  } else if (e.kind === "card") {
    var by = Math.sin(t*3 + e.x)*5; g.fillStyle = "#F7F0E3"; rr(g, e.x - 26, e.y - 36 + by, 52, 66, 8); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 3; g.stroke();
    g.fillStyle = e.pl.col; g.beginPath(); g.arc(e.x, e.y - 8 + by, 14, 0, 7); g.fill();
    if (e.pl.ring) { g.strokeStyle = "#b99a55"; g.lineWidth = 2; g.beginPath(); g.ellipse(e.x, e.y - 8 + by, 22, 6, -.3, 0, 7); g.stroke(); }
    g.fillStyle = "#10243D"; g.font = "700 12px Tajawal"; g.textAlign = "center"; g.fillText(e.pl.n, e.x, e.y + 22 + by);
  } else if (e.kind === "portal") {
    var on = S.done.time; g.fillStyle = "#1b1535"; g.beginPath(); g.ellipse(e.x, e.y + 10, 54, 22, 0, 0, 7); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 3; g.stroke();
    if (on) { for (var o2 = 0; o2 < 3; o2++) { g.strokeStyle = "rgba(77,198,235," + (.7 - o2*.2) + ")"; g.lineWidth = 2; g.beginPath(); g.ellipse(e.x, e.y - 20 - o2*10, 24 + o2*12, 8 + o2*4, 0, 0, 7); g.stroke(); }
      g.fillStyle = "#ffc843"; g.beginPath(); g.arc(e.x, e.y - 30, 7 + Math.sin(t*3), 0, 7); g.fill(); [0,1,2].forEach(function(i3){ var a3 = t*(1.6 - i3*.4) + i3*2; g.fillStyle = ["#a9a39a","#4aa3df","#d0643c"][i3]; g.beginPath(); g.arc(e.x + Math.cos(a3)*(24 + i3*12), e.y - 30 + Math.sin(a3)*(8 + i3*4), 3.5, 0, 7); g.fill(); }); }
  } else if (e.kind === "chip") {
    g.fillStyle = "rgba(77,198,235," + (.6 + .3*Math.sin(t*6)) + ")"; rr(g, e.x - 16, e.y - 12, 32, 24, 4); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
  } else if (e.kind === "mush") { drawMush(g, e.x, e.y - 30 + Math.sin(t*2)*6, 90, t); }
  if (e === near || (e.big && S.open[e.room])) { g.font = "700 17px Tajawal"; g.textAlign = "center"; g.fillStyle = "rgba(8,20,40,.8)";
    var tw = g.measureText(e.label).width + 18, ly = e.y - (e.big ? 70 : 50); rr(g, e.x - tw/2, ly - 18, tw, 26, 10); g.fill();
    g.fillStyle = ok ? "#9ff0e0" : (need ? "#ffd76a" : "#F7F0E3"); g.fillText((need ? "⚠ " : (ok && e.big ? "✓ " : "")) + e.label, e.x, ly); }
}
function drawPlayer(g, t){
  var im = IMG.mishari, h = 100;
  g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(P.x, P.y, 26, 9, 0, 0, 7); g.fill();
  dust.forEach(function(d){ g.fillStyle = "rgba(220,230,255," + (.3*(1 - d.t/.5)) + ")"; g.beginPath(); g.arc(d.x, d.y, 5 + d.t*30, 0, 7); g.fill(); });
  if (im.complete && im.naturalWidth) { var w = h*im.naturalWidth/im.naturalHeight, bob = P.moving && !SET.calm ? -Math.abs(Math.sin(P.t*10))*6 : 0, sq = P.moving && !SET.calm ? 1 + Math.sin(P.t*20)*.02 : 1;
    g.save(); g.translate(P.x, P.y + bob); g.scale(P.dir*sq, 1/sq); g.drawImage(im, -w/2, -h, w, h); g.restore(); }
  var mu = IMG.munther; if (mu.complete && mu.naturalWidth) { var mh = 54, mw = mh*mu.naturalWidth/mu.naturalHeight; g.drawImage(mu, MU.x - mw/2, MU.y - mh/2 + Math.sin(t*2.4)*5, mw, mh); }
}
function render(now){
  var t = now/1000, g = cx;
  g.setTransform(DPR,0,0,DPR,0,0); g.fillStyle = "#050b18"; g.fillRect(0,0,VW,VH);
  g.save(); g.translate(VW/2, VH/2); g.scale(SC, SC); g.translate(-cam.x, -cam.y);
  STARS.forEach(function(s){ g.fillStyle = "rgba(255,255,255," + (.3 + .5*Math.abs(Math.sin(t*.8 + s[3]))) + ")"; g.fillRect(s[0] + (cam.x*.1), s[1] + (cam.y*.1), s[2], s[2]); });
  /* الهيكل */
  g.fillStyle = "#5c3d26"; rr(g, 60, 30, 1480, 1820, 120); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#12243a"; rr(g, 90, 60, 1420, 1760, 100); g.fill();
  for (var p = 0; p < 9; p++) { var py = 200 + p*190; [76, 1524].forEach(function(px){ g.fillStyle = "#D4B36A"; g.beginPath(); g.arc(px, py, 13, 0, 7); g.fill(); g.fillStyle = "#0b1a30"; g.beginPath(); g.arc(px, py, 8, 0, 7); g.fill(); }); }
  /* علم البحرين على المقدمة */
  g.fillStyle = "#fff"; g.fillRect(760, 40, 26, 32); g.fillStyle = "#CE1126"; g.beginPath(); g.moveTo(774, 40);
  for (var z = 0; z < 5; z++) { g.lineTo(780, 40 + z*6.4 + 3.2); g.lineTo(774, 40 + (z+1)*6.4); } g.lineTo(840, 72); g.lineTo(840, 40); g.closePath(); g.fill();
  /* الممر */
  var c = OD.CORRIDOR; g.fillStyle = "#3a4d63"; g.fillRect(c.x, c.y, c.w, c.h); g.fillStyle = "#33465b"; for (var y = c.y; y < c.y + c.h; y += 40) g.fillRect(c.x, y, c.w, 2);
  var lit = S.energy/100; for (var y3 = c.y + 20; y3 < c.y + c.h; y3 += 60) { var on = (y3 - c.y)/c.h < lit + .05;
    g.fillStyle = on ? "rgba(77,198,235," + (.55 + .3*Math.sin(t*3 - y3/80)) + ")" : "rgba(206,17,38,.45)"; g.fillRect(c.x + c.w/2 - 3, y3, 6, 26); }
  Object.keys(OD.ROOMS).forEach(function(k){ drawRoom(g, k, t); });
  OD.DOORS.forEach(function(d){ var open = !!S.open[d.room]; g.fillStyle = open ? "#3a4d63" : "#4a2730"; g.fillRect(d.x, d.y, d.w, d.h);
    if (!open) { g.fillStyle = "#CE1126"; if (d.v) g.fillRect(d.x, d.y + d.h/2 - 4, d.w, 8); else g.fillRect(d.x + d.w/2 - 4, d.y, 8, d.h);
      g.font = "22px sans-serif"; g.textAlign = "center"; g.fillText("🔒", d.x + d.w/2, d.y + d.h/2 + 8); }
    else { g.fillStyle = "#D4B36A"; if (d.v) { g.fillRect(d.x, d.y, 8, d.h); g.fillRect(d.x + d.w - 8, d.y, 8, d.h); } else { g.fillRect(d.x, d.y, d.w, 6); g.fillRect(d.x, d.y + d.h - 6, d.w, 6); } } });
  var list = ents.slice().sort(function(a, b){ return a.y - b.y; }), drawn = false;
  list.forEach(function(e){ if (!drawn && e.y > P.y - 30) { drawPlayer(g, t); drawn = true; } drawEnt(g, e, t); });
  if (!drawn) drawPlayer(g, t);
  parts.forEach(function(p){ g.fillStyle = p.c; g.globalAlpha = 1 - p.t/.9; g.beginPath(); g.arc(p.x, p.y, 5, 0, 7); g.fill(); g.globalAlpha = 1; });
  if (lens) { g.restore(); g.save(); var grd = g.createRadialGradient(VW/2, VH/2, Math.min(VW,VH)*.25, VW/2, VH/2, Math.max(VW,VH)*.7); grd.addColorStop(0, "rgba(77,198,235,0)"); grd.addColorStop(1, "rgba(16,36,61,.55)"); g.fillStyle = grd; g.fillRect(0,0,VW,VH); }
  g.restore();
  drawMini();
}
function drawMini(){
  var w = mini.clientWidth, h = mini.clientHeight; if (!w) return; var d = Math.min(2, devicePixelRatio || 1);
  if (mini.width !== Math.round(w*d)) { mini.width = Math.round(w*d); mini.height = Math.round(h*d); }
  var g = mx, s = Math.min(w/OD.W, h/OD.H); g.setTransform(d*s, 0, 0, d*s, (w - OD.W*s)/2*d, (h - OD.H*s)/2*d);
  g.fillStyle = "#0b1626"; g.fillRect(0,0,OD.W,OD.H); var c = OD.CORRIDOR; g.fillStyle = "#3a4d63"; g.fillRect(c.x, c.y, c.w, c.h);
  Object.keys(OD.ROOMS).forEach(function(k){ var r = OD.ROOMS[k]; g.fillStyle = !S.open[k] ? "#3a3a46" : ((k === "cockpit" ? S.tut : S.done[k]) ? "#168C93" : "#7a1f2b"); g.fillRect(r.x, r.y, r.w, r.h); });
  g.fillStyle = "#ffd76a"; g.beginPath(); g.arc(P.x, P.y, 50, 0, 7); g.fill();
}
function loop(now){ var dt = Math.min(.05, (now - last)/1000 || 0); last = now; step(dt); render(now); requestAnimationFrame(loop); }

/* ---------- الواجهة ---------- */
function openOv(html, kind){ $("box").innerHTML = html; $("ov").dataset.kind = kind || ""; $("ov").classList.add("show"); inputLock = true; $("box").scrollTop = 0;
  setTimeout(function(){ var f = $("box").querySelector("button,select,[tabindex]"); if (f) f.focus(); }, 30); }
function closeOv(){ $("ov").classList.remove("show"); inputLock = false; }
function useEnt(e){ if (inputLock || talking) return; inputLock = true; SFX.tap(); var p = e.use(); (p && p.then ? p : Promise.resolve()).then(function(){ if (!$("ov").classList.contains("show")) inputLock = false; renderHud(); save(); }); }
function curMission(){ if (!S.tut) return "تعلّم التحكم في قمرة القيادة"; if (S.done.time && !S.evidence[4]) return "محطة الرصد المعزّز"; for (var i = 0; i < OD.SEQ.length; i++) { var k = OD.SEQ[i]; if (!S.done[k]) return OD.ROOMS[k].n; } return "أبحر بالسفينة من قمرة القيادة"; }
function renderHud(){
  $("enTxt").textContent = ar(S.energy) + "٪"; $("enBar").style.width = S.energy + "%"; $("enBar").setAttribute("aria-valuenow", S.energy);
  $("mission").textContent = curMission();
  var n = OD.SEQ.filter(function(k){ return S.done[k]; }).length; $("doneN").textContent = ar(n) + " / " + ar(OD.SEQ.length);
  $("muteBtn").textContent = SET.mute ? "🔇" : "🔊"; document.body.classList.toggle("big", SET.big);
}
function addEnergy(){ var from = S.energy; S.energy = Math.min(100, S.energy + 16); SFX.power(); buzz([40,30,80]); renderHud();
  var e = $("enWrap"); e.classList.remove("pulse"); void e.offsetWidth; e.classList.add("pulse"); logEv("ارتفعت الطاقة من " + ar(from) + "٪ إلى " + ar(S.energy) + "٪."); }
function award(k, ev, part){
  if (S.done[k]) return Promise.resolve();
  S.done[k] = true; if (ev) S.evidence[ev] = true; if (part && S.keys.indexOf(part) < 0) S.keys.push(part);
  if (OD.BADGES[k] && S.badges.indexOf(k) < 0) S.badges.push(k);
  if (k !== "hall" && k !== "core") addEnergy();
  var nx = OD.SEQ[OD.SEQ.indexOf(k) + 1]; if (k === "time" && !S.evidence[4]) nx = null;
  if (nx) { S.open[nx] = true; SFX.door(); logEv("فُتح باب " + OD.ROOMS[nx].n + "."); }
  if (k === "time") logEv("فُتحت «محطة الرصد المعزّز» في مختبر الزمن.");
  WALK = rectsWalk(); renderHud(); save(); burst(P.x, P.y - 60);
  var b = OD.BADGES[k];
  if (ev && SFX.evidence) SFX.evidence(); else SFX.ok();
  return new Promise(function(res){
    openOv('<div class="reward"><div class="big">' + (b ? b.ic : "✨") + '</div><h2>أُصلح الجهاز!</h2>' +
      (ev ? '<p>📒 حصلت على <b>الدليل ' + ar(ev) + ': ' + OD.EVIDENCE[ev].n + '</b></p>' : '') +
      (part ? '<p>🗝️ حصلت على <b>الجزء ' + ar(part) + ' من مفتاح الملاحة</b></p>' : '') +
      (k !== "hall" && k !== "core" ? '<p>⚡ طاقة المركبة: <b>' + ar(S.energy) + '٪</b></p>' : '') +
      (b ? '<p>🏅 شارة: <b>' + b.n + '</b></p>' : '') + (nx ? '<p>🚪 فُتح باب: <b>' + OD.ROOMS[nx].n + '</b></p>' : '') + (k === "time" ? '<p>📡 فُتحت: <b>محطة الرصد المعزّز</b> في هذه الغرفة</p>' : '') +
      '<div class="row"><button class="btn gold" id="rw">تابع الرحلة</button></div></div>');
    $("rw").onclick = function(){ closeOv(); res(); };
  }).then(function(){
    if (k === "dist" && !S.events.e1) { S.events.e1 = 1; return say("e1"); }
    if (k === "time" && !S.events.e2) { S.events.e2 = 1; return say("e2"); }
    if (k === "maps" && !S.events.g1) { S.events.g1 = 1; return say("g1"); }
    if (k === "pred") return say("e3");
  });
}

/* ---------- القمرة ---------- */
function tutorialDone(){ if (S.tut) return say("t2"); S.tut = true; S.open.maps = true; WALK = rectsWalk(); SFX.door(); logEv("اكتمل التدريب، وفُتح باب غرفة الخرائط."); save(); renderHud(); return say("t2"); }
function legacy(){
  return new Promise(function(res){
    openOv('<h2>🧰 إرث النوخذة</h2><div class="split"><img src="../assets/scene_coast.jpg" alt="الجد ومشاري عند ساحل المحرّق وقلعة بو ماهر" style="width:100%;border-radius:14px">' +
      '<div><p>صندوق الجد الخشبي: فيه خريطة بحرية قديمة وبوصلة، ومكان فارغ للؤلؤة.</p>' + (S.core ? '<p><b>اللؤلؤة الفيروزية تضيء في الصندوق! ✨</b></p>' : '<p>"يُفتح الصندوق حين تعود الملاحة إلى العمل."</p>') +
      '<div class="note small">قلعة بو ماهر ومسار اللؤلؤ في المحرّق حقيقيان (مسار اللؤلؤ موقع تراث عالمي لليونسكو)؛ أما تحوّل السفينة إلى مركبة فضائية فخيال قصصي.</div></div></div>' +
      '<div class="row"><button class="btn" id="gm">🎙️ رسالة الجد</button><button class="btn gold" id="cl">إغلاق</button></div>');
    $("gm").onclick = function(){ closeOv(); say("g1").then(res); }; $("cl").onclick = function(){ closeOv(); res(); };
  });
}
function helm(){ if (!S.core) return sayText("munther", "عجلة القيادة لا تستجيب… الملاحة مقفلة حتى نصلح الحاسوب المركزي في آخر الممر."); return finale(); }
function monitorPanel(){
  var st = Object.keys(OD.ROOMS).filter(function(k){ return k !== "cockpit"; }).map(function(k){
    var s = !S.open[k] ? "🔒 مغلق" : (S.done[k] ? "✓ يعمل" : "⚠ يحتاج إلى إصلاح"); return '<tr><td>' + OD.ROOMS[k].n + '</td><td>' + s + '</td></tr>'; }).join("");
  var ba = [["ترتيب الكواكب", "maps", "مخلوط: نبتون أولًا؟!", "عطارد ← … ← نبتون"], ["بُعد الكواكب الداخلية", "dist", "؟؟؟ مليون كم", "من ٥٨ إلى ٢٢٨ مليون كم"],
    ["أزمنة دوران الكواكب", "time", "الساعات متوقفة", "من ٨٨ إلى ٦٨٧ يومًا"]].map(function(r){ return '<tr><td>' + r[0] + '</td><td>' + r[2] + '</td><td>' + (S.done[r[1]] ? r[3] : "— لم تُصحَّح بعد") + '</td></tr>'; }).join("");
  return new Promise(function(res){
    openOv('<h2>🖥️ محطة المراقبة</h2><h3>حالة الأجهزة</h3><table class="tb">' + st + '</table><h3>البيانات قبل التصحيح وبعده</h3><table class="tb"><tr><th>البيانات</th><th>قبل</th><th>بعد</th></tr>' + ba + '</table>' +
      '<h3>سجل الأحداث</h3><div class="log">' + S.log.slice(-8).reverse().map(function(l){ return '<div>• ' + esc(l.t) + '</div>'; }).join("") + '</div>' +
      '<div class="row"><button class="btn gold" id="cl">إغلاق</button></div>');
    $("cl").onclick = function(){ closeOv(); res(); };
  });
}

/* ---------- الدفتر والحقيبة والخريطة والمهمات والمساعدة ---------- */
function evidenceBody(n){
  var inner = OD.INNER.map(function(id){ return OD.pl(id); });
  if (n === 1) return '<div class="chips">' + OD.PLANETS.map(function(p, i){ return '<span>' + ar(i+1) + '. ' + p.n + '</span>'; }).join("") + '</div>';
  if (n === 2) return '<table class="tb"><tr><th>الكوكب</th><th>متوسط البُعد عن الشمس</th></tr>' + inner.map(function(p){ return '<tr><td>' + p.n + '</td><td>' + ar(p.d) + ' مليون كم</td></tr>'; }).join("") + '</table><div class="small">قيم تقريبية من بيانات NASA. الرسم في المختبر ليس بالمقياس الحقيقي.</div>';
  if (n === 3) return '<table class="tb"><tr><th>الكوكب</th><th>زمن دورة واحدة حول الشمس</th></tr>' + inner.map(function(p){ return '<tr><td>' + p.n + '</td><td>' + OD.fmt(p.T, "يوم") + ' (أرضيًّا)</td></tr>'; }).join("") + '</table><div class="small">قيست في محاكاة الزمن؛ القيم تقريبية من NASA.</div>';
  if (n === 4) { var m = S.data.ar; if (!m) return '<p>لم يكتمل الرصد بعد.</p>';
    return '<p class="small">' + (m.mode === "ar" ? "📷 رُصد بالواقع المعزز فوق بطاقة «خريطة النوخذة الفضائي»." : "🖥️ رُصد في البديل ثلاثي الأبعاد (ليس واقعًا معززًا).") + '</p><table class="tb"><tr><th>المقارنة</th><th>الأبعد عن الشمس</th><th>أكمل دورته أولًا</th></tr>' +
      m.pairs.map(function(q){ var A = OD.pl(q.a), B = OD.pl(q.b); return '<tr><td>' + A.n + ' و' + B.n + '</td><td>' + OD.pl(q.far).n + '</td><td>' + OD.pl(q.first).n + '</td></tr>'; }).join("") + '</table>'; }
  if (n === 5) return '<p><b>' + esc(S.data.relation || "كلما زاد بُعد الكوكب عن الشمس، زاد الزمن اللازم ليكمل دورة حولها.") + '</b></p><table class="tb"><tr><th>الكوكب</th><th>البُعد</th><th>زمن الدورة</th></tr>' + inner.map(function(p){ return '<tr><td>' + p.n + '</td><td>' + ar(p.d) + ' مليون كم</td><td>' + OD.fmt(p.T, "يوم") + '</td></tr>'; }).join("") + '</table>';
  if (n === 6) return '<p>' + esc(S.data.predNote || "") + '</p>';
}
function notebook(){
  return new Promise(function(res){
    openOv('<h2>📒 دفتر أسرار المدارات</h2>' + [1,2,3,4,5,6].map(function(n){ var got = S.evidence[n];
      return '<details class="ev' + (got ? '' : ' locked') + '"' + (got ? '' : ' aria-disabled="true"') + '><summary>' + (got ? '📜' : '🔒') + ' الدليل ' + ar(n) + ': ' + (got ? OD.EVIDENCE[n].n : 'لم يُكتشف بعد') +
        '<small> – ' + OD.EVIDENCE[n].src + '</small></summary>' + (got ? evidenceBody(n) : '') + '</details>'; }).join("") +
      '<div class="row"><button class="btn gold" id="cl">إغلاق</button></div>', "book");
    [].forEach.call(document.querySelectorAll("details.locked"), function(d){ d.addEventListener("toggle", function(){ if (d.open) { d.open = false; toast("أنجز المهمة المرتبطة لتفتح هذا الدليل"); } }); });
    $("cl").onclick = function(){ closeOv(); res(); };
  });
}
function bag(){
  var T = [
    {id:"lens", ic:"🔍", n:"عدسة التحقيق", d:lens ? "مفعّلة: تكشف رقائق البيانات" : "تكشف الأشياء المخفية", ok:true},
    {id:"dist", ic:"📏", n:"جهاز قياس المسافات", d:"يعيد عرض قياساتك", ok:!!S.done.dist},
    {id:"time", ic:"⏱️", n:"ساعة الزمن الفضائي", d:"تعيد تشغيل ساعتين للمقارنة", ok:!!S.done.time},
    {id:"map", ic:"🗺️", n:"خريطة المدارات", d:"انتقل إلى أي غرفة مفتوحة", ok:true},
    {id:"book", ic:"📒", n:"دفتر الأدلة ومسجّل البيانات", d:ar(Object.keys(S.evidence).length) + " من ٦ أدلة", ok:true},
    {id:"keys", ic:"🗝️", n:"أجزاء مفتاح الملاحة", d:ar(S.keys.length) + " من ٥", ok:true},
    {id:"box", ic:"🎁", n:"صندوق كنوز المعرفة", d:ar(S.badges.length) + " شارات", ok:true}];
  return new Promise(function(res){
    openOv('<h2>🎒 حقيبة المحقق العلمي</h2><div class="tools">' + T.map(function(t){ return '<button class="tool" data-t="' + t.id + '"' + (t.ok ? '' : ' disabled') + '><span class="ic">' + t.ic + '</span><b>' + t.n + '</b><small>' + (t.ok ? t.d : "🔒 تُفتح بعد مهمتها") + '</small></button>'; }).join("") +
      '</div><div class="row"><button class="btn gold" id="cl">إغلاق</button></div>', "bag");
    $("cl").onclick = function(){ closeOv(); res(); };
    [].forEach.call(document.querySelectorAll("[data-t]"), function(b){ b.onclick = function(){ var t = b.dataset.t; closeOv();
      if (t === "lens") { lens = !lens; toast(lens ? "🔍 العدسة مفعّلة" : "العدسة مطفأة"); if (lens && !S.events.lens) { S.events.lens = 1; say("lens").then(res); } else res(); }
      else if (t === "dist") replayDist().then(res); else if (t === "time") replayTime().then(res);
      else if (t === "map") bigMap().then(res); else if (t === "book") notebook().then(res);
      else if (t === "keys") keysPanel().then(res); else if (t === "box") badgesPanel().then(res); }; });
  });
}
function keysPanel(){ return infoPanel("🗝️ مفتاح الملاحة", '<div class="keys">' + [1,2,3,4,5].map(function(i){ return '<span class="' + (S.keys.indexOf(i) >= 0 ? "on" : "") + '">' + ar(i) + '</span>'; }).join("") + '</div><p>تُركَّب الأجزاء الخمسة في الحاسوب المركزي بعد إزالة طبقات التشويش.</p>'); }
function badgesPanel(){ return infoPanel("🎁 صندوق كنوز المعرفة", '<div class="tools">' + Object.keys(OD.BADGES).map(function(k){ var b = OD.BADGES[k], got = S.badges.indexOf(k) >= 0;
  return '<div class="tool' + (got ? "" : " dim") + '"><span class="ic">' + (got ? b.ic : "🔒") + '</span><b>' + b.n + '</b></div>'; }).join("") + '</div>'); }
function infoPanel(t, body){ return new Promise(function(res){ openOv('<h2>' + t + '</h2>' + body + '<div class="row"><button class="btn gold" id="cl">إغلاق</button></div>'); $("cl").onclick = function(){ closeOv(); res(); }; }); }
function bigMap(){
  return new Promise(function(res){
    openOv('<h2>🗺️ خريطة سفينة اللؤلؤ</h2><div class="mapgrid">' + ["cockpit","maps","dist","time","data","pred","hall","core"].map(function(k){ var r = OD.ROOMS[k], o = !!S.open[k], d = k === "cockpit" ? S.tut : !!S.done[k];
      return '<button class="mroom ' + (!o ? "lock" : (d ? "done" : "todo")) + ' r-' + k + '" data-r="' + k + '"' + (o ? '' : ' disabled') + '>' + (!o ? "🔒 " : (d ? "✓ " : "⚠ ")) + r.n + '</button>'; }).join("") +
      '</div><p class="small">اضغط غرفة مفتوحة لينتقل إليها مشاري. ✓ أُصلحت · ⚠ تحتاج إلى إصلاح · 🔒 مغلقة</p><div class="row"><button class="btn gold" id="cl">إغلاق</button></div>', "map");
    $("cl").onclick = function(){ closeOv(); res(); };
    [].forEach.call(document.querySelectorAll("[data-r]"), function(b){ b.onclick = function(){ var r = OD.ROOMS[b.dataset.r]; closeOv(); goTo(r.x + r.w/2, r.y + r.h - 60, null); res(); }; });
  });
}
function missionsPanel(){
  var rows = [["cockpit","تعلّم التحكم",S.tut]].concat(OD.SEQ.map(function(k){ return [k, OD.ROOMS[k].n, S.done[k]]; }));
  return infoPanel("📋 سجل المهمات", '<ol class="mlist">' + rows.map(function(r){ var o = r[0] === "cockpit" || S.open[r[0]];
    return '<li class="' + (r[2] ? "done" : (o ? "now" : "")) + '">' + (r[2] ? "✓" : (o ? "◀" : "🔒")) + ' ' + r[1] + '</li>'; }).join("") + '</ol><p>المهمة الحالية: <b>' + curMission() + '</b></p>');
}
function helpPanel(){
  var tip = !S.tut ? "اقترب من «جهاز التدريب» في قمرة القيادة واضغط «تفاعل»." : (function(){ for (var i = 0; i < OD.SEQ.length; i++) { var k = OD.SEQ[i]; if (!S.done[k]) {
    if (k === "maps" && S.cards.length < 8) return "اجمع بطاقات الكواكب في غرفة الخرائط: بقي " + ar(8 - S.cards.length) + ".";
    if (k === "data" && !S.evidence[4]) return "اذهب إلى «محطة الرصد المعزّز» في مختبر الزمن، ونفّذ مقارنتين على الأقل."; return "اذهب إلى «" + OD.ROOMS[k].n + "» وتفاعل مع الجهاز ذي الحلقة الذهبية."; } } return "اذهب إلى عجلة القيادة في القمرة."; })();
  return new Promise(function(res){
    openOv('<h2>🤖 مساعدة مُنذِر</h2><div class="munther-tip">' + tip + '</div><div class="row"><button class="btn" id="go">خذني إلى هناك</button><button class="btn ghost" id="rep">🔁 أعد آخر تعليمات</button><button class="btn gold" id="cl">إغلاق</button></div>');
    $("cl").onclick = function(){ closeOv(); res(); }; $("rep").onclick = function(){ closeOv(); say(OD.L._last || "t1").then(res); };
    $("go").onclick = function(){ closeOv(); var k = !S.tut ? null : OD.SEQ.filter(function(x){ return !S.done[x]; })[0];
      var e = !S.tut ? getEnt("train") : (k === "maps" && S.cards.length < 8 ? ents.filter(function(x){ return x.kind === "card" && !x.hidden; })[0] : (k === "data" && !S.evidence[4] ? getEnt("dev_ar") : getEnt("dev_" + k))) || getEnt("helm");
      goTo(e.x, e.y + 50, null); res(); };
  });
}
function pauseMenu(){
  openOv('<h2>⏸️ إيقاف مؤقت</h2><div class="set"><label><input type="checkbox" id="sMute"' + (SET.mute ? " checked" : "") + '> كتم الأصوات</label>' +
    '<label><input type="checkbox" id="sMus"' + (SET.music !== false ? " checked" : "") + '> 🎵 موسيقى وأجواء المركبة</label>' +
    '<label><input type="checkbox" id="sVo"' + (SET.voice !== false ? " checked" : "") + '> 🗣️ أصوات الشخصيات</label>' +
    '<label><input type="checkbox" id="sFx"' + (SET.sfx !== false ? " checked" : "") + '> ✨ المؤثرات الصوتية</label>' +
    '<label><input type="checkbox" id="sCalm"' + (SET.calm ? " checked" : "") + '> تقليل الحركة والاهتزاز</label>' +
    '<label><input type="checkbox" id="sBig"' + (SET.big ? " checked" : "") + '> تكبير النصوص</label></div>' +
    '<p class="credits" style="font-size:12px;opacity:.75;margin:6px 0">أصوات الشخصيات: مولّدة بـ ElevenLabs · الصور: مولّدة بـ Gemini · بيانات الكواكب: NASA</p>' +
    '<div class="row"><button class="btn gold" id="res">متابعة</button><button class="btn ghost" id="intro">🎬 إعادة المقدمة</button><button class="btn ghost" id="rep">📋 تقرير المعلم</button><button class="btn ghost" id="new">رحلة جديدة</button></div>', "pause");
  $("sMute").onchange = function(){ SET.mute = this.checked; saveSet(); renderHud(); if (window.AUD) AUD.refresh(); };
  $("sMus").onchange = function(){ SET.music = this.checked; saveSet(); if (window.AUD) AUD.refresh(); };
  $("sVo").onchange = function(){ SET.voice = this.checked; saveSet(); if (window.AUD) AUD.refresh(); };
  $("sFx").onchange = function(){ SET.sfx = this.checked; saveSet(); }; $("sCalm").onchange = function(){ SET.calm = this.checked; saveSet(); };
  $("sBig").onchange = function(){ SET.big = this.checked; saveSet(); renderHud(); };
  $("res").onclick = closeOv; $("intro").onclick = function(){ closeOv(); inputLock = true; cinematic(true).then(function(){ inputLock = false; }); };
  $("rep").onclick = function(){ teacherReport(); };
  $("new").onclick = function(){ openOv('<h2>بدء رحلة جديدة؟</h2><p>سيُحذف تقدمك في هذه اللعبة على هذا الجهاز (الأدلة والطاقة والشارات). هل أنت متأكد؟</p><div class="row"><button class="btn" id="y">نعم، ابدأ من جديد</button><button class="btn gold" id="n">لا، ارجع</button></div>');
    $("y").onclick = function(){ NokhathaProgress.set(SKEY, null); location.reload(); }; $("n").onclick = pauseMenu; };
}
$("bookBtn").onclick = function(){ if (!inputLock) { inputLock = true; notebook().then(function(){ inputLock = false; }); } };
$("bagBtn").onclick = function(){ if (!inputLock) { inputLock = true; bag().then(function(){ inputLock = false; }); } };
$("mapBtn").onclick = function(){ if (!inputLock) { inputLock = true; bigMap().then(function(){ inputLock = false; }); } };
$("taskBtn").onclick = function(){ if (!inputLock) { inputLock = true; missionsPanel().then(function(){ inputLock = false; }); } };
$("helpBtn").onclick = function(){ if (!inputLock) { inputLock = true; helpPanel().then(function(){ inputLock = false; }); } };
$("pauseBtn").onclick = function(){ if (!inputLock) pauseMenu(); };
$("setBtn").onclick = function(){ if (!inputLock) pauseMenu(); };
$("muteBtn").onclick = function(){ SET.mute = !SET.mute; saveSet(); renderHud(); if (window.AUD) AUD.refresh(); };
var _say = say; say = function(k){ if (k !== "_tmp" && OD.L[k] && OD.L[k][0] === "munther") OD.L._last = k; return _say(k); };

/* ---------- تقرير المعلم ---------- */
function teacherReport(){
  var rows = Object.keys(OD.SKILLS).map(function(k){ var m = S.model[k]; return '<tr><td>' + OD.SKILLS[k] + '</td><td>' + ar(m.att) + '</td><td>' + ar(m.err) + '</td><td>' + ar(m.hint) + '</td><td><b>' + ITS.level(k) + '</b></td></tr>'; }).join("");
  var tips = [];
  if (S.model.dist.err > 2) tips.push("مراجعة مقارنة بُعد كوكبين عن الشمس وربط اتساع المدار بالبُعد.");
  if (S.model.time.err > 2) tips.push("مراجعة مقارنة أزمنة الدوران بالوحدة نفسها.");
  if (S.model.rel.err > 1) tips.push("مناقشة العلاقة بين البُعد وزمن الدورة بأمثلة من الجدول (عطارد والمريخ).");
  if (S.model.order.err > 2) tips.push("مراجعة ترتيب الكواكب.");
  if (!tips.length) tips.push("استنتج العلاقة ودعمها بالأدلة؛ جاهز للتقييم النهائي المستقل.");
  NokhathaProgress.set("sailReport", {model:S.model, done:S.done, energy:S.energy, at:new Date().toISOString()});
  openOv('<h2>📋 تقرير المعلم</h2><table class="tb"><tr><th>المهارة</th><th>محاولات</th><th>أخطاء</th><th>تلميحات</th><th>المستوى</th></tr>' + rows + '</table>' +
    '<div class="note"><b>توصية:</b> ' + tips.join(" ") + '</div><p class="small">يعتمد التكيّف على قواعد برمجية محددة (ليس ذكاءً اصطناعيًّا توليديًّا). البيانات محفوظة على هذا الجهاز فقط.</p>' +
    '<div class="row"><button class="btn gold" id="cl">إغلاق</button></div>');
  $("cl").onclick = function(){ closeOv(); if (S.finished) endSummary(); };
}

/* ---------- المقدمة والنهاية ---------- */
function cinematic(replay){
  var sc = [["../assets/scene_coast.jpg","i1"],["../assets/scene_transform.jpg","i2"],["../assets/cockpit.jpg","i3"],["../assets/cockpit.jpg","i4"]];
  var cv2 = $("cine"); cv2.classList.add("show"); $("skip").style.display = "block";
  var skipped = false; $("skip").onclick = function(){ skipped = true; $("talk").click(); };
  var p = Promise.resolve();
  sc.forEach(function(s, i){ p = p.then(function(){ if (skipped) return;
    cv2.style.backgroundImage = "url(" + s[0] + ")"; cv2.classList.toggle("alarm", i >= 2);
    if (i === 2) { cv2.classList.add("glitch"); SFX.glitch(); } return say(s[1]); }); });
  return p.then(function(){ cv2.classList.remove("show","alarm","glitch"); $("skip").style.display = "none";
    if (!replay) return showGoal(); });
}
function showGoal(){ return new Promise(function(res){ openOv('<div class="reward"><div class="big">🚀</div><h2>المهمة الرئيسة</h2><p class="lead">استعِد طاقة المركبة، واكتشف سرّ المدارات، وأنقذ سفينة اللؤلؤ الفضائية.</p><p>⚡ الطاقة الآن: <b>٢٠٪</b></p><div class="row"><button class="btn gold" id="go">ابدأ اللعب</button></div></div>');
  $("go").onclick = function(){ closeOv(); res(); }; }); }
function finale(){
  S.finished = true; save();
  try { NokhathaProgress.award("exploration"); } catch(e){}
  if (SFX.pearl) SFX.pearl();
  var cv2 = $("cine"); cv2.style.backgroundImage = "url(../assets/scene_return.jpg)"; cv2.classList.add("show","calmglow");
  return say("c3").then(function(){ cv2.classList.remove("show","calmglow"); return endSummary(); });
}
function endSummary(){
  var m = S.model, hints = Object.keys(m).reduce(function(a, k){ return a + m[k].hint; }, 0);
  return new Promise(function(res){
    openOv('<div class="reward"><div class="pearl"></div><h2>لؤلؤة الاستكشاف</h2><p class="lead">لقد أنقذت سفينة اللؤلؤ الفضائية، وجمعت الأدلة، واستخدمت العلم لتصحيح المعلومات. أنت مستعدّ الآن للمهمة التالية.</p>' +
      '<table class="tb"><tr><td>المهمات المنجزة</td><td>' + ar(OD.SEQ.filter(function(k){ return S.done[k]; }).length) + ' من ٧</td></tr><tr><td>الأدلة</td><td>' + ar(Object.keys(S.evidence).length) + ' من ٦</td></tr>' +
      '<tr><td>طاقة المركبة</td><td>' + ar(S.energy) + '٪</td></tr><tr><td>التلميحات التي استفدت منها</td><td>' + ar(hints) + '</td></tr><tr><td>الشارات</td><td>' + S.badges.map(function(b){ return OD.BADGES[b].ic; }).join(" ") + '</td></tr></table>' +
      '<div class="note">«كما عاد أجدادنا من البحر حاملين اللؤلؤ، تعود اليوم حاملًا اكتشافك.» يُمنح «وسام نوخذة الفضاء» بعد اجتياز التقييم النهائي.</div>' +
      '<div class="row"><a class="btn gold" href="../paths/sail-challenge.html">إلى تقييم المسار: «تحدّي الملاحة الفضائية» ←</a><button class="btn ghost" id="rep">📋 تقرير المعلم</button><button class="btn ghost" id="cl">ارجع إلى المركبة</button></div></div>');
    $("rep").onclick = teacherReport; $("cl").onclick = function(){ closeOv(); res(); };
  });
}

/* ---------- البداية ---------- */
function start(){
  resize(); buildEnts(); renderHud(); requestAnimationFrame(loop);
  var saved = loadSaved();
  if (saved && Q.has("from")) { S = saved; Object.keys(OD.SKILLS).forEach(function(k){ S.model[k] = S.model[k] || {att:0,err:0,hint:0,ok:0,mastery:"لم يبدأ"}; });
    P.x = S.x; P.y = S.y; if (!walkable(P.x, P.y)) { P.x = 720; P.y = 190; } buildEnts(); renderHud(); inputLock = true; checkARReturn().then(function(){ inputLock = false; }); return; }
  if (saved && (saved.tut || saved.cards.length)) {
    openOv('<div class="reward"><div class="big">⚓</div><h2>نوخذة الفضاء</h2><p>لديك رحلة محفوظة على هذا الجهاز (الطاقة ' + ar(saved.energy) + '٪).</p><div class="row"><button class="btn gold" id="cont">متابعة الرحلة</button><button class="btn ghost" id="nw">بدء رحلة جديدة</button></div></div>');
    $("cont").onclick = function(){ S = saved; Object.keys(OD.SKILLS).forEach(function(k){ S.model[k] = S.model[k] || {att:0,err:0,hint:0,ok:0,mastery:"لم يبدأ"}; });
      P.x = S.x; P.y = S.y; if (!walkable(P.x, P.y)) { P.x = 720; P.y = 190; } buildEnts(); renderHud(); closeOv(); inputLock = true; checkARReturn().then(function(){ inputLock = false; }); };
    $("nw").onclick = function(){ openOv('<h2>بدء رحلة جديدة؟</h2><p>سيُحذف التقدم المحفوظ في هذه اللعبة. هل أنت متأكد؟</p><div class="row"><button class="btn" id="y">نعم</button><button class="btn gold" id="n">لا</button></div>');
      $("y").onclick = function(){ closeOv(); newGame(); }; $("n").onclick = start; };
  } else newGame();
}
function newGame(){ S = freshState(); P.x = 720; P.y = 190; buildEnts(); renderHud(); inputLock = true;
  cinematic(false).then(function(){ return say("t1"); }).then(function(){ inputLock = false; save(); }); }
