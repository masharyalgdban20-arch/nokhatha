/* نوخذة الفضاء – لغز المدارات المعطّلة | المهمات والألعاب المصغرة */
"use strict";
function runMission(k){
  if (k === "maps" && S.cards.length < 8 && !S.done.maps) return say("m1a");
  if (S.done[k] && k !== "core") return revisit(k);
  return ({maps:mMaps, dist:mDist, time:mTime, data:mData, pred:mPred, hall:mHall, core:mCore})[k]();
}
function revisit(k){ return new Promise(function(res){
  openOv('<h2>✓ ' + OD.ROOMS[k].n + '</h2><p>هذا الجهاز يعمل الآن. يمكنك إعادة المهمة للتدرّب؛ لن تُمنح الطاقة أو المكافأة مرة أخرى.</p><div class="row"><button class="btn" id="again">أعد المهمة للتدرّب</button><button class="btn gold" id="cl">إغلاق</button></div>');
  $("cl").onclick = function(){ closeOv(); res(); };
  $("again").onclick = function(){ closeOv(); inputLock = true; var f = ({maps:mMaps, dist:mDist, time:mTime, data:mData, pred:mPred, hall:mHall})[k]; f(true).then(res); };
}); }
/* تغذية راجعة متدرجة وفق عدد الأخطاء في الخطوة نفسها */
function feedback(skill, ok, st, msgs, okMsg){
  var lvl = ITS.attempt(skill, ok, ok ? 0 : ++st.err);
  var fb = $("mFb");
  if (ok) { SFX.ok(); if (window.AUD) AUD.pickVoice(["r_ok1","r_ok2","r_ok3"]); fb.className = "fb ok"; fb.innerHTML = okMsg || pick(["أحسنت! 🌟", "ممتاز يا نوخذة!", "إجابة علمية دقيقة!"]); st.err = 0; return Promise.resolve(true); }
  SFX.no(); buzz(60); fb.className = "fb no";
  if (lvl === 1) { if (window.AUD) AUD.pickVoice(["r_no1","r_no2"]); fb.innerHTML = "💡 " + msgs[0]; return Promise.resolve(false); }
  if (lvl === 2) { ITS.hint(skill); fb.innerHTML = "📘 " + msgs[1]; return Promise.resolve(false); }
  ITS.hint(skill); fb.innerHTML = "🎯 لنتدرّب قليلًا ثم نحاول بموقف جديد…";
  var html = $("box").innerHTML;
  return sleep(900).then(function(){ return practice(skill === "time" ? "time" : "dist"); }).then(function(){ st.err = 0; st.renew = true; return false; });
}
function mHead(ic, t, sub){ return '<h2>' + ic + ' ' + t + '</h2>' + (sub ? '<p class="sub">' + sub + '</p>' : ''); }
function choiceQ(q){ /* q: {t, c[], k, hint[2], ok, skill, st} */
  var ord = shuffle(q.c.map(function(_, i){ return i; }));
  return '<div class="q"><p>' + q.t + '</p><div class="opts">' + ord.map(function(i){ return '<button class="btn opt" data-i="' + i + '">' + q.c[i] + '</button>'; }).join("") + '</div></div>';
}
function bindChoice(q, done){
  var st = q.st || {err:0};
  [].forEach.call(document.querySelectorAll("#box .opt"), function(b){ b.onclick = function(){ if (b.disabled) return;
    var ok = +b.dataset.i === q.k;
    feedback(q.skill, ok, st, q.hint, q.ok).then(function(r){
      if (r) { [].forEach.call(document.querySelectorAll("#box .opt"), function(x){ x.disabled = true; }); b.classList.add("right"); setTimeout(done, FAST ? 10 : 1300); }
      else if (st.renew) { st.renew = false; done("renew"); }
      else b.classList.add("wrong"); }); }; });
}
/* سلسلة أسئلة اختيار داخل نافذة المهمة */
function runQs(head, qs, extra){
  return new Promise(function(res){
    var i = 0;
    function show(){
      if (i >= qs.length) { res(); return; }
      var q = typeof qs[i] === "function" ? qs[i]() : qs[i];
      if (FAST) window.__q = q;
      openOv(head + (extra ? extra() : '') + '<div class="prog">السؤال ' + ar(i + 1) + ' من ' + ar(qs.length) + '</div>' + (q.pre || '') + choiceQ(q) + '<div class="fb" id="mFb"></div>');
      if (q.after) q.after();
      bindChoice(q, function(r){ if (r !== "renew") i++; show(); });
    }
    show();
  });
}

/* ========== المهمة ١: إصلاح خريطة الملاحة ========== */
function mMaps(practiceMode){
  return new Promise(function(res){
    var placed = {}, sel = null, st = {err:0};
    function html(){
      var pool = shuffle(OD.PLANETS.filter(function(p){ return !placed[p.id]; }));
      return mHead("🗺️", "شاشة النظام الشمسي", "مُشوِّش خلط مواقع الكواكب! اسحب كل بطاقة إلى مدارها من الأقرب إلى الشمس إلى الأبعد (أو اضغط البطاقة ثم الموضع).") +
        '<div class="solar" id="solar"><div class="sun" aria-label="الشمس">☀</div>' + OD.PLANETS.map(function(p, i){ var got = placed[p.id] === i ? p : null;
          return '<div class="slot' + (got ? " got" : "") + '" data-s="' + i + '" style="--i:' + i + '"><span class="num">' + ar(i + 1) + '</span>' + (got ? planetHtml(p) : '') + '</div>'; }).join("") + '</div>' +
        '<div class="axis"><span>الأقرب إلى الشمس</span><span>الأبعد عن الشمس</span></div>' +
        '<div class="pool" id="pool">' + pool.map(function(p){ return '<button class="pcard" data-p="' + p.id + '">' + planetHtml(p) + '</button>'; }).join("") + '</div>' +
        '<div class="fb" id="mFb"></div>';
    }
    function draw(){ openOv(html()); bind(); }
    function drop(pid, slot){
      var i = OD.PLANETS.findIndex(function(p){ return p.id === pid; }), ok = i === slot;
      if (placed[pid] != null) return;
      feedback("order", ok, st, [
        "ليس هذا مدار " + OD.pl(pid).n + ". ابدأ بأقرب الكواكب إلى الشمس، ثم الذي يليه.",
        "الكواكب الأربعة الأقرب صغيرة وصخرية: عطارد، الزهرة، الأرض، المريخ. بعدها العمالقة: المشتري ثم زحل، ثم أورانوس ونبتون في أبعد المدارات. الموضع المضيء هو التالي."],
        "✨ " + OD.pl(pid).n + " ثبت في مداره!").then(function(r){
        if (r) { placed[pid] = slot; buzz(25); var fb = $("mFb").innerHTML; draw(); $("mFb").className = "fb ok"; $("mFb").innerHTML = fb;
          var s = document.querySelector('.slot[data-s="' + slot + '"]'); if (s) s.classList.add("pop");
          if (Object.keys(placed).length === 8) setTimeout(finish, FAST ? 10 : 900); }
        else { if (st.renew) { st.renew = false; draw(); } markNext(); var c = document.querySelector('.pcard[data-p="' + pid + '"]'); if (c) { c.classList.add("shake"); setTimeout(function(){ c.classList.remove("shake"); }, 500); } }
      });
    }
    function markNext(){ if (st.err < 2) return; var nx = OD.PLANETS.findIndex(function(p){ return placed[p.id] == null; });
      var s = document.querySelector('.slot[data-s="' + nx + '"]'); if (s) s.classList.add("next"); }
    function bind(){
      [].forEach.call(document.querySelectorAll(".pcard"), function(c){
        c.onclick = function(){ sel = c.dataset.p; [].forEach.call(document.querySelectorAll(".pcard"), function(x){ x.classList.toggle("sel", x === c); }); };
        c.onpointerdown = function(e){ if (e.pointerType === "mouse" && e.button) return; var g = c.cloneNode(true), moved = false, sx = e.clientX, sy = e.clientY;
          g.classList.add("ghost"); document.body.appendChild(g); place(e);
          function place(ev){ g.style.left = ev.clientX + "px"; g.style.top = ev.clientY + "px"; }
          function mv(ev){ if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) moved = true; place(ev);
            [].forEach.call(document.querySelectorAll(".slot"), function(s){ var r = s.getBoundingClientRect(); s.classList.toggle("hover", ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom); }); }
          function up(ev){ removeEventListener("pointermove", mv); removeEventListener("pointerup", up); g.remove();
            if (!moved) return; var hit = null; [].forEach.call(document.querySelectorAll(".slot"), function(s){ var r = s.getBoundingClientRect(); s.classList.remove("hover"); if (ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) hit = s; });
            if (hit && !hit.classList.contains("got")) drop(c.dataset.p, +hit.dataset.s); }
          addEventListener("pointermove", mv); addEventListener("pointerup", up); };
      });
      [].forEach.call(document.querySelectorAll(".slot"), function(s){ s.onclick = function(){ if (sel && !s.classList.contains("got")) drop(sel, +s.dataset.s); }; });
      markNext();
    }
    function finish(){ closeOv(); (practiceMode ? Promise.resolve() : award("maps", 1, 1)).then(res); }
    draw();
  });
}
function planetHtml(p){ return '<i class="pl' + (p.ring ? " ring" : "") + '" style="--c:' + p.col + ';--s:' + (14 + p.r) + 'px"></i><b>' + p.n + '</b>'; }

/* ========== المهمة ٢: مختبر المسافات (مسبار) ========== */
var ORB = {mercury:60, venus:95, earth:128, mars:170};
function mDist(practiceMode){
  return say("m2a").then(function(){ return new Promise(function(res){
    var got = {}, anim = null, raf;
    openOv(mHead("📏", "منصة المسبار", "اضغط على كوكب (أو اسحب المسبار إليه) ليطير المسبار من الشمس ويقيس متوسط بُعد الكوكب عنها.") +
      '<div class="lab"><canvas id="sim" width="400" height="400" aria-label="نموذج تعليمي: الشمس ومدارات الكواكب الداخلية"></canvas><div><table class="tb" id="meas"></table>' +
      '<p class="small">⚠ نموذج تعليمي: الأحجام والمسافات في الرسم ليست بالمقياس الحقيقي. القيم تقريبية من NASA.</p>' +
      '<div class="row"><button class="btn gold" id="nx" disabled>التالي: أسئلة المختبر</button></div></div></div><div class="fb" id="mFb"></div>');
    var c = $("sim"), g = c.getContext("2d"), probe = {x:200, y:200}, ang = {mercury:.4, venus:2.3, earth:4.1, mars:5.5}, drag = false;
    function table(){ $("meas").innerHTML = '<tr><th>الكوكب</th><th>متوسط البُعد</th></tr>' + OD.INNER.map(function(id){ var p = OD.pl(id); return '<tr><td>' + p.n + '</td><td>' + (got[id] ? ar(got[id]) + ' مليون كم' : '— اقِسه') + '</td></tr>'; }).join("");
      $("nx").disabled = Object.keys(got).length < 4; }
    function pos(id){ return {x:200 + Math.cos(ang[id])*ORB[id], y:200 + Math.sin(ang[id])*ORB[id]}; }
    function hitP(x, y){ var h = null; OD.INNER.forEach(function(id){ var p = pos(id); if (Math.hypot(x - p.x, y - p.y) < 22) h = id; }); return h; }
    function xy(e){ var r = c.getBoundingClientRect(); return {x:(e.clientX - r.left)*400/r.width, y:(e.clientY - r.top)*400/r.height}; }
    function fly(id){ if (anim) return; var p = pos(id); anim = {id:id, t:0, to:p}; SFX.tap(); }
    c.onpointerdown = function(e){ var q = xy(e); if (Math.hypot(q.x - probe.x, q.y - probe.y) < 26 && !anim) { drag = true; c.setPointerCapture(e.pointerId); return; } var h = hitP(q.x, q.y); if (h) fly(h); };
    c.onpointermove = function(e){ if (!drag) return; var q = xy(e); probe.x = q.x; probe.y = q.y; };
    c.onpointerup = function(e){ if (!drag) return; drag = false; var q = xy(e), h = hitP(q.x, q.y); probe.x = 200; probe.y = 200; if (h) fly(h); };
    function frame(){
      if (!document.body.contains(c)) return;
      g.fillStyle = "#081426"; g.fillRect(0,0,400,400);
      var sg = g.createRadialGradient(200,200,2,200,200,30); sg.addColorStop(0,"#fff7c2"); sg.addColorStop(1,"#ffb020"); g.fillStyle = sg; g.beginPath(); g.arc(200,200,22,0,7); g.fill();
      OD.INNER.forEach(function(id){ var p = OD.pl(id), q = pos(id); g.strokeStyle = got[id] ? "rgba(77,198,235,.7)" : "rgba(255,255,255,.3)"; g.lineWidth = 1.5; g.beginPath(); g.arc(200,200,ORB[id],0,7); g.stroke();
        if (!(window.drawPlanetImg && drawPlanetImg(g, id, q.x, q.y, p.r*.9 + 7))) { g.fillStyle = p.col; g.beginPath(); g.arc(q.x, q.y, p.r*.8 + 3, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.font = "700 14px Tajawal"; g.textAlign = "center"; g.fillText(p.n, q.x, q.y - 14); });
      var px = probe.x, py = probe.y;
      if (anim) { anim.t = Math.min(1, anim.t + (FAST ? 1 : .018)); px = 200 + (anim.to.x - 200)*anim.t; py = 200 + (anim.to.y - 200)*anim.t;
        g.strokeStyle = "#ffd76a"; g.setLineDash([6,5]); g.beginPath(); g.moveTo(200,200); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
        var val = Math.round(OD.pl(anim.id).d*anim.t); g.fillStyle = "#ffd76a"; g.font = "700 18px Tajawal"; g.fillText(ar(val) + " مليون كم", (200 + px)/2, (200 + py)/2 - 10);
        if (anim.t >= 1) { got[anim.id] = OD.pl(anim.id).d; SFX.pick(); table(); anim = null; } }
      g.fillStyle = "#F7F0E3"; g.beginPath(); g.moveTo(px, py - 10); g.lineTo(px + 8, py + 8); g.lineTo(px - 8, py + 8); g.fill(); g.fillStyle = "#4DC6EB"; g.fillRect(px - 12, py, 24, 4);
      raf = requestAnimationFrame(frame);
    }
    table(); frame();
    $("nx").onclick = function(){ cancelAnimationFrame(raf); distQs(practiceMode).then(res); };
  }); });
}
function distQs(practiceMode){
  var st = {err:0}, head = mHead("📏", "أسئلة مختبر المسافات");
  var pairs = shuffle([["venus","mars"],["mercury","earth"],["earth","mars"],["mercury","venus"]]);
  var hint = ["ارجع إلى جدول القياسات: العدد الأكبر من ملايين الكيلومترات يعني أبعد عن الشمس.", "قارن الرقمين في الجدول، أو انظر إلى المدارين: المدار الأوسع (الأبعد عن الشمس في الرسم) هو للكوكب الأبعد."];
  var qs = [
    function(){ var pr = pairs[0], A = OD.pl(pr[0]), B = OD.pl(pr[1]); return {t:"أيّ الكوكبين أبعد عن الشمس: " + A.n + " (" + ar(A.d) + " مليون كم) أم " + B.n + " (" + ar(B.d) + " مليون كم)؟", c:[A.n, B.n], k:1, skill:"dist", st:st, hint:hint}; },
    function(){ var pr = pairs[1], A = OD.pl(pr[0]), B = OD.pl(pr[1]); return {t:"أيّ الكوكبين أقرب إلى الشمس: " + B.n + " أم " + A.n + "؟", c:[A.n, B.n], k:0, skill:"dist", st:st, hint:hint}; },
    function(){ var pr = pairs[2], A = OD.pl(pr[0]), B = OD.pl(pr[1]); return {t:"مدار " + B.n + " أوسع من مدار " + A.n + ". ماذا يعني ذلك؟", c:[B.n + " أبعد عن الشمس من " + A.n, B.n + " أقرب إلى الشمس من " + A.n, "لا علاقة لاتساع المدار بالبُعد عن الشمس"], k:0, skill:"dist", st:st,
      hint:["تذكّر: المدار دائرة حول الشمس، فكلما اتسع كان الكوكب على مسافة أكبر منها.", "في المختبر كان مدار المريخ أوسع المدارات، وكان المريخ أبعد الكواكب الأربعة (٢٢٨ مليون كم). المدار الأوسع = أبعد عن الشمس."]}; },
    function(){ return {t:"رتّب: أيّ ترتيب يبدأ بالأقرب إلى الشمس وينتهي بالأبعد؟", c:["عطارد ← الزهرة ← الأرض ← المريخ", "المريخ ← الأرض ← الزهرة ← عطارد", "الأرض ← عطارد ← المريخ ← الزهرة"], k:0, skill:"dist", st:st, hint:hint}; }
  ];
  return runQs(head, qs).then(function(){ closeOv(); return practiceMode ? null : award("dist", 2, 2); });
}
function replayDist(){ return infoPanel("📏 جهاز قياس المسافات", evidenceBody(2)); }

/* ========== المهمة ٣: مختبر الزمن الفضائي (أزمنة الدوران الحقيقية) ========== */
function orbitSim(holder, opts){
  /* محاكاة: الكواكب تنطلق معًا من خط البداية؛ الزمن المحاكى بالأيام الأرضية. الأزمنة حقيقية، والمسافات والأحجام ليست بالمقياس. */
  opts = opts || {}; var sel = opts.sel || OD.INNER.slice(), days = 0, run = false, speed = 1, lastT = 0, laps = {}, firstLap = {}, raf;
  holder.innerHTML = '<div class="simwrap"><canvas id="osim" width="420" height="420" aria-label="محاكاة دوران الكواكب الداخلية حول الشمس"></canvas><div>' +
    '<div class="simday">الزمن المحاكى: <b id="sd">٠</b> يومًا أرضيًّا</div>' +
    '<div class="pick">' + OD.INNER.map(function(id){ var p = OD.pl(id); return '<label><input type="checkbox" data-pl="' + id + '"' + (sel.indexOf(id) >= 0 ? " checked" : "") + '> ' + p.n + '</label>'; }).join("") + '</div>' +
    '<table class="tb" id="lapT"></table>' +
    '<div class="row"><button class="btn" id="sPlay">▶ تشغيل</button><button class="btn ghost" id="sPause">⏸ إيقاف</button><button class="btn ghost" id="sReset">↺ إعادة</button>' +
    '<label class="spd">السرعة <select id="sSpd"><option value="1">×١</option><option value="2">×٢</option><option value="4">×٤</option></select></label></div></div></div>' +
    '<p class="small">⚠ نموذج تعليمي: الأزمنة بنسبها الحقيقية (بالأيام الأرضية)، أما المسافات والأحجام فليست بالمقياس الحقيقي. المدارات مبسّطة إلى دوائر، وهي في الحقيقة إهليلجية. هذا دوران الكوكب حول الشمس، لا حول نفسه.</p>';
  var c = $("osim"), g = c.getContext("2d");
  function table(){ $("lapT").innerHTML = '<tr><th>الكوكب</th><th>الدورات الكاملة</th><th>أول عودة إلى خط البداية</th></tr>' + sel.map(function(id){ var p = OD.pl(id);
    return '<tr><td>' + p.n + '</td><td>' + ar(laps[id] || 0) + '</td><td>' + (firstLap[id] ? OD.fmt(firstLap[id], "يوم") : "—") + '</td></tr>'; }).join(""); }
  function frame(now){ if (!document.body.contains(c)) return;
    if (run) { days += (FAST ? 3000 : Math.min(50, now - lastT)/1000*45*speed); }
    lastT = now;
    g.fillStyle = "#081426"; g.fillRect(0,0,420,420);
    g.strokeStyle = "rgba(255,215,106,.8)"; g.setLineDash([4,4]); g.beginPath(); g.moveTo(210,210); g.lineTo(410,210); g.stroke(); g.setLineDash([]);
    var sg = g.createRadialGradient(210,210,2,210,210,30); sg.addColorStop(0,"#fff7c2"); sg.addColorStop(1,"#ffb020"); g.fillStyle = sg; g.beginPath(); g.arc(210,210,22,0,7); g.fill();
    var ch = false;
    OD.INNER.forEach(function(id){ var p = OD.pl(id), R = ORB[id]*1.1, on = sel.indexOf(id) >= 0;
      g.strokeStyle = on ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.12)"; g.lineWidth = 1.5; g.beginPath(); g.arc(210,210,R,0,7); g.stroke();
      if (!on) return;
      var l = Math.floor(days/p.T); if (l !== (laps[id] || 0)) { laps[id] = l; ch = true; if (l >= 1 && !firstLap[id]) { firstLap[id] = p.T; SFX.pick(); if (opts.onLap) opts.onLap(id); } }
      var a = -(days/p.T)*Math.PI*2, x = 210 + Math.cos(a)*R, y = 210 + Math.sin(a)*R;
      if (!(window.drawPlanetImg && drawPlanetImg(g, id, x, y, p.r*.9 + 7))) { g.fillStyle = p.col; g.beginPath(); g.arc(x, y, p.r*.8 + 3, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.font = "700 13px Tajawal"; g.textAlign = "center"; g.fillText(p.n, x, y - 12); });
    $("sd").textContent = ar(Math.floor(days)); if (ch) table();
    raf = requestAnimationFrame(frame); }
  $("sPlay").onclick = function(){ run = true; holder.dataset.ran = "1"; }; $("sPause").onclick = function(){ run = false; };
  $("sReset").onclick = function(){ days = 0; laps = {}; run = false; table(); };
  $("sSpd").onchange = function(){ speed = +this.value; };
  [].forEach.call(holder.querySelectorAll("[data-pl]"), function(b){ b.onchange = function(){ var id = b.dataset.pl; if (b.checked) { if (sel.indexOf(id) < 0) sel.push(id); } else sel = sel.filter(function(x){ return x !== id; }); table(); }; });
  table(); requestAnimationFrame(frame);
  return { first:function(){ return firstLap; } };
}
function mTime(practiceMode){
  var st = {err:0};
  return say("m3a").then(function(){ return say("m3b"); }).then(function(){ return new Promise(function(res){
    openOv(mHead("⏱️", "جهاز الزمن المحاكى", "شغّل المحاكاة. كل كوكب يُسجَّل زمن دورته عندما يعود إلى خط البداية الذهبي أول مرة. انتظر حتى تُسجَّل أزمنة الكواكب الأربعة.") +
      '<div id="simBox"></div><div class="row"><button class="btn gold" id="nx" disabled>التالي: أسئلة المختبر</button></div><div class="fb" id="mFb"></div>');
    var sim = orbitSim($("simBox"), { onLap:function(){ var f = sim && sim.first(); if (f && OD.INNER.every(function(id){ return f[id]; })) { $("nx").disabled = false; S.data.periods = 1; save(); } } });
    $("nx").onclick = function(){
      var pr = shuffle([["mercury","venus"],["earth","mars"],["venus","earth"],["mercury","mars"]])[0], A = OD.pl(pr[0]), B = OD.pl(pr[1]);
      var hint = ["ارجع إلى عمود «أول عودة إلى خط البداية»: كم يومًا احتاج كل كوكب؟", "الزمنان بالوحدة نفسها (أيام أرضية)، فنقارن العددين: العدد الأكبر زمن دورة أطول."];
      runQs(mHead("⏱️", "أسئلة مختبر الزمن"), [
        {t:"أيّ الكوكبين يحتاج زمنًا أطول ليكمل دورة واحدة حول الشمس: " + A.n + " أم " + B.n + "؟", c:[A.n, B.n], k:A.T > B.T ? 0 : 1, skill:"time", st:st, hint:hint},
        {t:"رتّب الكواكب من الأقصر زمن دورة إلى الأطول:", c:["عطارد ← الزهرة ← الأرض ← المريخ", "المريخ ← الأرض ← الزهرة ← عطارد", "الأرض ← الزهرة ← عطارد ← المريخ"], k:0, skill:"time", st:st, hint:hint},
        {t:"في المحاكاة، كم دورة تقريبًا يكمل عطارد بينما تكمل الأرض دورة واحدة؟", c:["نحو أربع دورات", "دورة واحدة أيضًا", "نصف دورة"], k:0, skill:"time", st:st,
          hint:["شغّل المحاكاة حتى تعود الأرض إلى خط البداية، وانظر إلى عدّاد عطارد.", "زمن دورة عطارد ٨٨ يومًا، والأرض ٣٦٥ يومًا؛ و٣٦٥ تقارب أربعة أضعاف ٨٨."]}
      ]).then(function(){ closeOv(); return practiceMode ? null : award("time", 3, 3); }).then(res);
    };
  }); });
}
function replayTime(){ return new Promise(function(res){ openOv('<h2>⏱️ ساعة الزمن الفضائي</h2><div id="simBox"></div><div class="row"><button class="btn gold" id="cl">إغلاق</button></div>'); orbitSim($("simBox")); $("cl").onclick = function(){ closeOv(); res(); }; }); }

/* ========== محطة الرصد المعزّز (كنوز السماء بين يديك) ========== */
function openAR(){
  if (S.evidence[4]) return infoPanel("📡 محطة الرصد المعزّز", evidenceBody(4) + '<p>يمكنك إعادة الرصد للتدرّب: <a class="btn ghost" href="scan.html?mission=1">الواقع المعزز</a> <a class="btn ghost" href="screen.html?mission=1">البديل ثلاثي الأبعاد</a></p>');
  save();
  return say("ar1").then(function(){ return new Promise(function(res){
    openOv(mHead("📡", "محطة الرصد المعزّز", "«كنوز السماء بين يديك»: سترى الشمس والكواكب ومداراتها فوق بطاقة «خريطة النوخذة الفضائي» في مكانك الحقيقي.") +
      '<ol class="steps"><li>جهّز البطاقة مطبوعة أو على شاشة أخرى. <a class="btn ghost small" href="card.html" target="_blank" rel="noopener">بطاقة الطباعة</a></li>' +
      '<li>اضغط «افتح الكاميرا»، ثم وافق على استخدامها. الكاميرا تعمل داخل جهازك فقط، ولا تُحفظ أي صورة ولا تُرسل.</li>' +
      '<li>اختر كوكبين، وشغّل حركتهما، وافحص بُعد كل منهما وزمن دورته، ثم سجّل المقارنة. نفّذ مقارنتين على الأقل.</li>' +
      '<li>اضغط «عُد إلى المركبة» ليُنقل دليلك إلى الدفتر.</li></ol>' +
      '<div class="note small">تقدمك في المركبة محفوظ قبل الانتقال.</div>' +
      '<div class="row"><a class="btn gold" href="scan.html?mission=1' + (FAST ? '&fast=1' : '') + '">📷 افتح الكاميرا (الواقع المعزز)</a><a class="btn ghost" href="screen.html?mission=1' + (FAST ? '&fast=1' : '') + '">لا تعمل الكاميرا؟ البديل ثلاثي الأبعاد</a><button class="btn ghost" id="cl">ليس الآن</button></div>');
    $("cl").onclick = function(){ closeOv(); res(); };
  }); });
}
/* يُستدعى عند بدء اللعبة: ينقل دليل الرصد إذا اكتملت المقارنات */
function checkARReturn(){
  var m; try { m = NokhathaProgress.get().arMission; } catch(e){}
  if (!m || !m.pairs || m.pairs.length < 2 || S.evidence[4]) return Promise.resolve();
  S.evidence[4] = true; S.data.ar = m; S.open.data = true; WALK = rectsWalk(); logEv("وصل «دليل الرصد المعزّز» (" + (m.mode === "ar" ? "واقع معزز" : "بديل ثلاثي الأبعاد") + ")، وفُتح باب مختبر تحليل البيانات.");
  save(); renderHud(); SFX.door();
  return new Promise(function(res){
    openOv('<div class="reward"><div class="big">📡</div><h2>دليل الرصد المعزّز</h2>' + evidenceBody(4) + '<p>🚪 فُتح باب: <b>مختبر تحليل البيانات</b></p><div class="row"><button class="btn gold" id="rw">تابع الرحلة</button></div></div>');
    $("rw").onclick = function(){ closeOv(); res(); };
  }).then(function(){ return say("ar2"); });
}

/* ========== المهمة ٤: مختبر تحليل البيانات (الهدف) ========== */
function mData(practiceMode){
  if (!S.evidence[4]) return say("ar3");
  var st = {err:0};
  return say("m4a").then(function(){ return new Promise(function(res){
    var fill = {}, sel = null, order = shuffle(OD.INNER.slice());
    var cells = [];
    OD.INNER.forEach(function(id){ var p = OD.pl(id); cells.push({k:"d_" + id, txt:ar(p.d) + " مليون كم"}); cells.push({k:"t_" + id, txt:OD.fmt(p.T, "يوم")}); });
    function draw(msg, cls){
      var pool = shuffle(cells.filter(function(c){ return !fill[c.k]; }));
      openOv(mHead("📊", "لوحة تحليل البيانات", "اربط كل كوكب بمتوسط بُعده (الدليل ٢) وزمن دورته (الدليل ٣). اضغط بطاقة قيمة ثم الخانة المناسبة.") +
        '<table class="tb dtab"><tr><th>الكوكب</th><th>متوسط البُعد عن الشمس</th><th>زمن دورة واحدة حول الشمس</th></tr>' + order.map(function(id){ var p = OD.pl(id);
          return '<tr><td>' + planetHtml(p) + '</td>' + ["d_","t_"].map(function(pre){ var k = pre + id; return '<td class="cell' + (fill[k] ? " ok" : "") + '" data-row="' + k + '">' + (fill[k] ? cells.filter(function(c){ return c.k === k; })[0].txt : "؟") + '</td>'; }).join("") + '</tr>'; }).join("") + '</table>' +
        '<div class="pool">' + pool.map(function(c){ return '<button class="vcard' + (sel === c.k ? " sel" : "") + '" data-k="' + c.k + '">' + c.txt + '</button>'; }).join("") + '</div>' +
        '<div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>' + (pool.length ? '' : '<div class="row"><button class="btn gold" id="nx">حلّل البيانات ←</button></div>'));
      [].forEach.call(document.querySelectorAll(".vcard"), function(b){ b.onclick = function(){ sel = b.dataset.k; draw(); }; });
      [].forEach.call(document.querySelectorAll("[data-row]"), function(c){ c.onclick = function(){ if (!sel || fill[c.dataset.row]) return; var ok = sel === c.dataset.row, k = sel; sel = null;
        var isD = c.dataset.row[0] === "d", pl = OD.pl(c.dataset.row.slice(2));
        feedback("read", ok, st, [(isD ? "ابحث في الدليل ٢ عن بُعد " : "ابحث في الدليل ٣ عن زمن دورة ") + pl.n + ".", "قيم ملايين الكيلومترات للبُعد، وقيم الأيام لزمن الدورة. وتذكّر: " + pl.n + " بُعده " + ar(pl.d) + " مليون كم."]).then(function(r){
          if (r) fill[k] = 1; var m = $("mFb").innerHTML; if (st.renew) { st.renew = false; m = ""; } draw(m, r ? "ok" : "no"); }); }; });
      if ($("nx")) $("nx").onclick = analyse;
    }
    function analyse(){
      var sorted = false, rel = {a:null, b:null}, evs = {}, st2 = {err:0};
      function view(msg, cls){
        var rows = sorted ? OD.INNER.slice() : order;
        var md = 228, mt = 687;
        openOv(mHead("📊", "ابحث عن النمط", "رتّب الجدول بحسب البُعد عن الشمس، ثم قارن عمود زمن الدورة. ماذا تلاحظ؟") +
          '<div class="row"><button class="btn' + (sorted ? " on" : "") + '" id="srt">⇅ رتّب الصفوف من الأقرب إلى الأبعد</button></div>' +
          '<div class="two"><div><h3>متوسط البُعد عن الشمس (مليون كم)</h3>' + rows.map(function(id){ var p = OD.pl(id); return '<div class="bar"><span>' + p.n + '</span><i style="width:' + (p.d/md*100) + '%;background:#4DC6EB"></i><b>' + ar(p.d) + '</b></div>'; }).join("") + '</div>' +
          '<div><h3>زمن دورة واحدة (يوم أرضي)</h3>' + rows.map(function(id){ var p = OD.pl(id); return '<div class="bar"><span>' + p.n + '</span><i style="width:' + (p.T/mt*100) + '%;background:#D4B36A"></i><b>' + ar(p.T) + '</b></div>'; }).join("") + '</div></div>' +
          '<p class="small">تمثيلان منفصلان: المسافة بالمليون كيلومتر، والزمن بالأيام الأرضية؛ لا نضعهما على محور واحد.</p>' +
          (sorted ? '<h3>ركّب استنتاجك:</h3><p class="relb">كلما <span class="seg"><button class="btn' + (rel.a === "up" ? " on" : "") + '" data-a="up">زاد</button><button class="btn' + (rel.a === "down" ? " on" : "") + '" data-a="down">قلّ</button></span> بُعد الكوكب عن الشمس، ' +
            '<span class="seg"><button class="btn' + (rel.b === "up" ? " on" : "") + '" data-b="up">زاد</button><button class="btn' + (rel.b === "down" ? " on" : "") + '" data-b="down">قلّ</button><button class="btn' + (rel.b === "same" ? " on" : "") + '" data-b="same">لم يتغيّر</button></span> الزمن اللازم ليكمل دورة حولها.</p>' +
            '<h3>اختر دليلين على الأقل يدعمان استنتاجك:</h3><div class="seg wrap">' + [1,2,3,4].map(function(n){ return '<button class="btn' + (evs[n] ? " on" : "") + '" data-e="' + n + '">الدليل ' + ar(n) + ': ' + OD.EVIDENCE[n].n + '</button>'; }).join("") +
            '<button class="btn' + (evs.g ? " on" : "") + '" data-e="g">رسالة الجد عن الصبر</button></div>' +
            '<div class="row"><button class="btn gold" id="chk"' + (rel.a && rel.b && Object.keys(evs).length >= 2 ? "" : " disabled") + '>تحقّق من استنتاجي</button></div>' : '') +
          '<div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>');
        $("srt").onclick = function(){ sorted = true; SFX.tap(); view("رُتّبت الصفوف من الأقرب إلى الأبعد. انظر الآن إلى أشرطة الزمن من الأعلى إلى الأسفل…", "ok"); };
        [].forEach.call(document.querySelectorAll("[data-a]"), function(b){ b.onclick = function(){ rel.a = b.dataset.a; view(); }; });
        [].forEach.call(document.querySelectorAll("[data-b]"), function(b){ b.onclick = function(){ rel.b = b.dataset.b; view(); }; });
        [].forEach.call(document.querySelectorAll("#box [data-e]"), function(b){ b.onclick = function(){ var e = b.dataset.e; if (evs[e]) delete evs[e]; else evs[e] = 1; view(); }; });
        if ($("chk")) $("chk").onclick = function(){
          var okRel = (rel.a === "up" && rel.b === "up") || (rel.a === "down" && rel.b === "down"), good = ["2","3","4"].filter(function(n){ return evs[n]; }).length, bad = evs.g || evs["1"] && good < 2;
          var okEv = good >= 2 && !evs.g;
          if (!okRel) { feedback("rel", false, st2, ["انظر إلى الصفوف المرتبة: من عطارد (الأقرب) إلى المريخ (الأبعد)، كيف تتغير أطوال أشرطة الزمن؟", "قارن مثالين: عطارد ٥٨ مليون كم و٨٨ يومًا، والمريخ ٢٢٨ مليون كم و٦٨٧ يومًا. البُعد زاد، فماذا حدث للزمن؟"]).then(function(){ view($("mFb").innerHTML, "no"); }); return; }
          ITS.attempt("rel", true, 0);
          if (!okEv) { feedback("evid", false, {err:1}, ["استنتاجك صحيح، لكن اختر أدلة فيها بيانات البُعد وزمن الدورة (مثل الدليل ٢ والدليل ٣ ودليل الرصد ٤)، لا رسالة الجد.", ""]).then(function(){ view($("mFb").innerHTML, "no"); }); return; }
          ITS.attempt("evid", true, 0); SFX.ok();
          S.data.relation = (rel.a === "up" ? "كلما زاد بُعد الكوكب عن الشمس، زاد الزمن اللازم ليكمل دورة حولها." : "كلما قلّ بُعد الكوكب عن الشمس، قلّ الزمن اللازم ليكمل دورة حولها.");
          S.data.relEv = Object.keys(evs); save();
          $("mFb").className = "fb ok"; $("mFb").innerHTML = "🌟 اكتشفت العلاقة بنفسك: " + S.data.relation;
          setTimeout(function(){ closeOv(); (practiceMode ? Promise.resolve() : award("data", 5, 4)).then(res); }, FAST ? 10 : 2200);
        };
      }
      view();
    }
    draw();
  }); });
}

/* ========== المهمة ٥: لغز الجسم المجهول (التنبؤ بالزمن) ========== */
function mPred(practiceMode){
  var v = pick(OD.PRED_BODY), A = OD.pl(v[0]), B = OD.pl(v[1]), st = {err:0};
  return say("m5a").then(function(){ return new Promise(function(res){
    var zone = null, ev = null;
    function canvasDraw(){ var c = $("pc"); if (!c) return; var g = c.getContext("2d"); g.fillStyle = "#081426"; g.fillRect(0,0,420,230);
      g.fillStyle = "#ffc843"; g.beginPath(); g.arc(40,115,18,0,7); g.fill();
      [[A, 150],[null, 235],[B, 330]].forEach(function(o){ g.strokeStyle = o[0] ? "rgba(255,255,255,.55)" : "#ff6bd5"; g.setLineDash(o[0] ? [] : [6,6]); g.lineWidth = 2; g.beginPath(); g.arc(40,115,o[1] - 40, -1.1, 1.1); g.stroke(); g.setLineDash([]);
        g.fillStyle = o[0] ? o[0].col : "#ff6bd5"; g.beginPath(); g.arc(o[1], 115, o[0] ? 10 : 8, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "700 15px Tajawal"; g.textAlign = "center"; g.fillText(o[0] ? o[0].n : "؟ الجسم الافتراضي", o[1], o[0] ? 93 : 145); }); }
    function draw(msg, cls){
      openOv(mHead("🔭", "جهاز الرصد", "رصدنا في نموذج المحاكاة جسمًا افتراضيًّا (وليس كوكبًا حقيقيًّا) يدور حول الشمس، ومداره بين مداري " + A.n + " و" + B.n + ".") +
        '<canvas id="pc" width="420" height="230" aria-label="مدار جسم افتراضي بين مدارين"></canvas>' +
        '<p class="q"><b>تنبّأ: أين يقع زمن دورته على خط الزمن؟</b></p><div class="tline" dir="ltr">' +
        [["lo","أقصر من " + OD.fmt(A.T,"يوم")],["mid","بين " + OD.fmt(A.T,"يوم") + " و" + OD.fmt(B.T,"يوم")],["hi","أطول من " + OD.fmt(B.T,"يوم")]].map(function(z){ return '<button class="tz' + (zone === z[0] ? " on" : "") + '" data-z="' + z[0] + '">' + z[1] + '</button>'; }).join("") +
        '</div><p><b>اعتمدتُ على:</b> <span class="seg wrap">' + [5,3,1].map(function(n){ return '<button class="btn' + (ev === n ? " on" : "") + '" data-e="' + n + '">الدليل ' + ar(n) + ': ' + OD.EVIDENCE[n].n + '</button>'; }).join("") + '</span></p>' +
        '<div class="row"><button class="btn gold" id="chk"' + (zone && ev ? "" : " disabled") + '>سجّل التنبؤ</button></div><div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>');
      canvasDraw();
      [].forEach.call(document.querySelectorAll("[data-z]"), function(b){ b.onclick = function(){ zone = b.dataset.z; draw(); }; });
      [].forEach.call(document.querySelectorAll("#box [data-e]"), function(b){ b.onclick = function(){ ev = +b.dataset.e; draw(); }; });
      $("chk").onclick = function(){
        var ok = zone === "mid" && ev === 5;
        feedback("pred", ok, st, [zone !== "mid" ? "تذكّر العلاقة التي اكتشفتها: الجسم أبعد من " + A.n + " وأقرب من " + B.n + "، فماذا تتوقع لزمن دورته؟" : "التنبؤ صحيح، لكن ما الدليل الذي يربط البُعد بزمن الدورة؟",
          "كلما زاد البُعد زاد زمن الدورة؛ فزمن الجسم أطول من زمن " + A.n + " (" + OD.fmt(A.T,"يوم") + ") وأقصر من زمن " + B.n + " (" + OD.fmt(B.T,"يوم") + "). والدليل هو الدليل ٥ (العلاقة)."], "🔭 تنبؤ علمي مبني على الدليل!").then(function(r){
          if (r) { S.data.predNote = "الجسم الافتراضي بين مداري " + A.n + " و" + B.n + ": زمن دورته بين " + OD.fmt(A.T,"يوم") + " و" + OD.fmt(B.T,"يوم") + " (استنادًا إلى الدليل ٥)."; save();
            setTimeout(function(){ closeOv(); (practiceMode ? Promise.resolve() : award("pred", 6, 5)).then(res); }, FAST ? 10 : 1300); }
          else { if (st.renew) { st.renew = false; v = pick(OD.PRED_BODY); A = OD.pl(v[0]); B = OD.pl(v[1]); zone = null; ev = null; } draw($("mFb") ? $("mFb").innerHTML : "", "no"); } });
      };
    }
    draw();
  }); });
}

/* ========== قاعة التحقيق العلمي ========== */
/* ========== طاولة التحقيق: الكواكب تشهد + العدسة تكشف الكلمة الكاذبة ========== */
function hallGuide(){
  return new Promise(function(res){
    openOv(mHead("🔍", "كيف تعمل طاولة التحقيق؟", "مُشوِّش سيقول جُملًا عن الكواكب. بعضها صادق وبعضها فيه كلمة كاذبة!") +
      '<ol class="hg">' +
      '<li><b>👂 استمع إلى شهود الكواكب</b><small>اضغط كل كوكب ليخبرك ببُعده عن الشمس وزمن دورته.</small></li>' +
      '<li><b>🔍 اكشف الكلمة الكاذبة بالعدسة</b><small>إن كان كلام مُشوِّش يخالف الشهود، شغّل العدسة واضغط الكلمة الكاذبة.</small></li>' +
      '<li><b>✓ أو صدّق الكلام</b><small>إن اتفق كلامه مع الشهود، اضغط «الكواكب تؤكد كلامه».</small></li></ol>' +
      '<div class="hex"><b>🧭 مثال:</b><p>مُشوِّش: «الأرض أبعد عن الشمس من المريخ».</p><p>الأرض تشهد: ١٥٠ مليون كم. المريخ يشهد: ٢٢٨ مليون كم.</p><p>إذن كلمة <u>«أبعد»</u> كاذبة، والصحيح: الأرض <b>أقرب</b> إلى الشمس من المريخ.</p></div>' +
      '<div class="row"><button class="btn gold" id="hgGo">فهمت، لنبدأ التحقيق</button>' + (window.AUD && AUD.has("hall_g2") ? '<button class="btn ghost" id="hgVo">🔊 استمع</button>' : '') + '</div>');
    if (window.AUD) { AUD.voice("hall_g2"); if ($("hgVo")) $("hgVo").onclick = function(){ AUD.voice("hall_g2"); }; }
    $("hgGo").onclick = function(){ if (window.AUD) AUD.stopVoice(); res(); };
  });
}
function mHall(practiceMode){
  return say("h1").then(hallGuide).then(function(){ return new Promise(function(res){
    var i = 0, claims = OD.CLAIMS, st = {err:0};
    function show(){
      if (i >= claims.length) { closeOv(); S.hall = true; (practiceMode ? Promise.resolve() : award("hall", null, null)).then(res); return; }
      var c = claims[i], heard = {}, lens = false, solved = false, say1 = null, auto = i === 0;
      /* تقسيم الادعاء: الكلمة الكاذبة قطعة واحدة، والباقي كلمات */
      var toks = [], t = c.t;
      if (!c.ok) { var k = t.indexOf(c.w); t.slice(0, k).split(" ").forEach(function(x){ if (x) toks.push({x:x}); }); toks.push({x:c.w, lie:true}); t.slice(k + c.w.length).split(" ").forEach(function(x){ if (x) toks.push({x:x}); }); }
      else t.split(" ").forEach(function(x){ if (x) toks.push({x:x}); });
      function allHeard(){ return c.pl.every(function(id){ return heard[id]; }); }
      function draw(msg, cls){
        var ready = allHeard();
        openOv(mHead("🔍", "طاولة التحقيق", "الادعاء " + ar(i + 1) + " من " + ar(claims.length) + ' · <button class="btn ghost small" id="hgHelp">❓ كيف أحقق؟</button>') +
          '<div class="claim' + (lens ? " lensing" : "") + (solved ? " solved" : "") + '"><img src="' + OD.WHO.mush.av + '" alt="مُشوِّش"><p>«' +
            (solved && !c.ok ? c.good.replace(c.fix, '<span class="cw fixed">' + c.fix + '</span>') : toks.map(function(o, j){ return '<span class="cw' + (o.lie && solved ? " fixed" : "") + '" data-w="' + j + '">' + o.x + '</span>'; }).join(" ")) + '»</p></div>' +
          '<div class="wit"><b>👂 شهود الكواكب</b>' + (ready ? '' : '<small>اضغط كل كوكب لتسمع شهادته</small>') + '<div class="wits">' +
            c.pl.map(function(id){ var p = OD.pl(id); return '<button class="wp' + (heard[id] ? " heard" : "") + (say1 === id ? " talk" : "") + '" data-p="' + id + '"><img src="../assets/orbits/pl_' + id + '.webp" alt=""><span>' + p.n + '</span>' + (heard[id] ? '<i>✓</i>' : '') + '</button>'; }).join("") +
          '</div>' + (say1 ? '<div class="bubble"><img src="../assets/orbits/pl_' + say1 + '.webp" alt="">' + OD.TESTIMONY[say1] + '</div>' : '') + '</div>' +
          (solved ? '' : '<div class="row hallact"><button class="btn' + (lens ? " gold" : "") + '" id="lensB"' + (ready ? "" : " disabled") + '>🔍 ' + (lens ? "العدسة تعمل: اضغط الكلمة الكاذبة" : "شغّل العدسة") + '</button>' +
            '<button class="btn" id="trueB"' + (ready ? "" : " disabled") + '>✓ الكواكب تؤكد كلامه</button></div>' +
            (ready ? '' : '<p class="sub" style="text-align:center">استمع إلى كل الشهود أولًا.</p>')) +
          '<div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>' +
          (solved ? '<div class="evnote">📒 الدليل الداعم: شهادة ' + c.pl.map(function(id){ return OD.pl(id).n; }).join(" و") + ' — <b>الدليل ' + ar(c.ev) + ': ' + OD.EVIDENCE[c.ev].n + '</b></div><div class="row"><button class="btn gold" id="nxt">' + (i + 1 < claims.length ? "الادعاء التالي ◀" : "إنهاء التحقيق") + '</button></div>' : ''));
        $("hgHelp").onclick = function(){ hallGuide().then(function(){ draw(msg, cls); }); };
        [].forEach.call(document.querySelectorAll(".wp"), function(b){ b.onclick = function(){ testify(b.dataset.p); }; });
        if ($("lensB")) $("lensB").onclick = function(){ lens = !lens; SFX.tap(); draw(lens ? "🔍 مرّر العدسة على كلمات مُشوِّش واضغط الكلمة التي تخالف شهادة الكواكب." : ""); };
        if ($("trueB")) $("trueB").onclick = function(){ judge(c.ok, c.ok ? null : ["استمع جيدًا: هل قالت الكواكب ما قاله مُشوِّش؟ في كلامه كلمة تخالف شهادتهم.", "💡 " + c.h]); };
        [].forEach.call(document.querySelectorAll(".cw"), function(sp){ sp.onclick = function(){
          if (!lens) { draw("شغّل العدسة أولًا 🔍، ثم اضغط الكلمة."); return; }
          var o = toks[+sp.dataset.w];
          if (o.lie) judge(true, null, true);
          else judge(false, c.ok ? ["الكواكب أكّدت هذا الكلام! لا توجد فيه كلمة كاذبة.", "💡 " + c.h] : ["هذه الكلمة تتفق مع شهادة الكواكب. ابحث عن الكلمة التي تخالفها.", "💡 " + c.h]);
        }; });
        if ($("nxt")) $("nxt").onclick = function(){ i++; show(); };
      }
      function testify(id){
        heard[id] = true; say1 = id; SFX.pick();
        var p = window.AUD ? AUD.voice("pt_" + id) : null;
        draw();
        if (auto) { var next = c.pl.filter(function(x){ return !heard[x]; })[0]; if (next) (p || sleep(FAST ? 10 : 2500)).then(function(){ if (!solved && say1 === id) testify(next); }); }
      }
      function judge(ok, msgs, viaLens){
        if (window.AUD) AUD.stopVoice();
        if (ok) { feedback("evid", true, st, null, ""); solved = true; lens = false; say1 = null;
          if (viaLens) { SFX.glitch(); }
          draw(c.ok ? "✓ صدقت! الكواكب تؤكد كلامه هذه المرة." : "✓ كشفتَ التشويش! «" + c.w + "» ← «" + c.fix + "»", "ok"); return; }
        feedback("evid", false, st, msgs).then(function(r){ var m = $("mFb").innerHTML; if (st.renew) { st.renew = false; lens = false; m = "حاول من جديد بعد التدريب."; } draw(m, "no"); });
      }
      draw(auto ? "🤖 مُنذِر: سأُسمعك الشهود في هذا الادعاء الأول. استمع جيدًا!" : "");
      if (auto) setTimeout(function(){ testify(c.pl[0]); }, FAST ? 10 : 600);
    }
    show();
  }); });
}

/* ========== الحاسوب المركزي: المواجهة ========== */
function mCore(){
  if (S.core) return sayText("munther", "الحاسوب يعمل، والملاحة مفتوحة. اذهب إلى عجلة القيادة في القمرة!");
  return say("c1").then(function(){ return new Promise(function(res){
    function next(){ for (var q = 0; q < 3; q++) if (!S.data["layer" + q]) return layer(q); keysStep(); }
    function cleared(q){ S.data["layer" + q] = 1; save(); SFX.power(); burst(800, 1700, "#8a6fe0"); next(); }
    function layer(q){
      var st = {err:0};
      if (q === 0) { /* تشويش المسافات: تبادل كوكبين مداريهما */
        var arr = OD.INNER.slice(), sw = Math.floor(Math.random()*3), selA = null; var tmp = arr[sw]; arr[sw] = arr[sw + 1]; arr[sw + 1] = tmp;
        (function draw(msg, cls){
          openOv(mHead("🛡️", "الطبقة ١ من ٣: تشويش المسافات", "مُشوِّش بدّل مكاني كوكبين على المدارات! اضغط الكوكبين المتبادلين لتعيدهما (المدار ١ الأقرب إلى الشمس).") +
            '<div class="orbits"><div class="sun" aria-label="الشمس">☀</div>' + arr.map(function(id, j){ var p = OD.pl(id); return '<button class="orb' + (selA === j ? " sel" : "") + '" data-j="' + j + '" style="--j:' + j + '"><span>مدار ' + ar(j + 1) + '</span>' + planetHtml(p) + '</button>'; }).join("") + '</div>' +
            '<div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>');
          [].forEach.call(document.querySelectorAll(".orb"), function(b){ b.onclick = function(){ var j = +b.dataset.j; if (selA === null) { selA = j; draw(); return; }
            var t2 = arr[selA]; arr[selA] = arr[j]; arr[j] = t2; selA = null; var ok = arr.join() === OD.INNER.join();
            feedback("dist", ok, st, ["ما زال الترتيب غير صحيح. الكوكب الأقرب إلى الشمس في المدار الأضيق.", "الترتيب الصحيح من المدار الأضيق: عطارد، الزهرة، الأرض، المريخ. ابحث عن الكوكبين خارج مكانيهما."], "✓ عادت الكواكب إلى مداراتها!").then(function(r){
              if (r) setTimeout(function(){ cleared(0); }, FAST ? 10 : 900); else { var m = $("mFb").innerHTML; if (st.renew) { st.renew = false; return layer(0); } draw(m, "no"); } }); }; });
        })();
      } else if (q === 1) { /* تشويش الزمن: أزمنة دوران بكواكب جديدة */
        var items = ["mercury","earth","mars","jupiter","saturn"].map(function(id){ var p = OD.pl(id); return {n:p.n, v:p.T}; }), cur = items.slice(), a = 1 + Math.floor(Math.random()*3), selB = null;
        var t3 = cur[a]; cur[a] = cur[a + 1]; cur[a + 1] = t3;
        (function draw(msg, cls){
          openOv(mHead("🛡️", "الطبقة ٢ من ٣: تشويش الزمن", "مُشوِّش خلط سجل أزمنة الدوران، وأضاف كواكب بعيدة لم ندرسها في المختبر. رتّب الأزمنة من الأقصر إلى الأطول؛ اضغط كوكبين لتبادل مكانيهما (كلها بالأيام الأرضية).") +
            '<div class="list">' + cur.map(function(it, j){ return '<button class="li' + (selB === j ? " sel" : "") + '" data-j="' + j + '">' + ar(j + 1) + '. ' + it.n + ' – <b>' + OD.fmt(it.v, "يوم") + '</b></button>'; }).join("") + '</div>' +
            '<div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>');
          [].forEach.call(document.querySelectorAll(".li"), function(b){ b.onclick = function(){ var j = +b.dataset.j; if (selB === null) { selB = j; draw(); return; }
            var t4 = cur[selB]; cur[selB] = cur[j]; cur[j] = t4; selB = null; var ok = cur.every(function(x, k){ return k === 0 || cur[k-1].v <= x.v; });
            feedback("time", ok, st, ["الترتيب لم يكتمل. كل الأزمنة بالأيام، فقارن الأعداد.", "ابدأ بأصغر عدد (" + OD.fmt(88, "يوم") + ") وانتهِ بأكبرها (" + OD.fmt(10759, "يوم") + "). ابحث عن الكوكبين خارج مكانيهما."], "✓ عاد سجل الأزمنة إلى الانتظام!").then(function(r){
              if (r) setTimeout(function(){ cleared(1); }, FAST ? 10 : 900); else { var m = $("mFb").innerHTML; if (st.renew) { st.renew = false; return layer(1); } draw(m, "no"); } }); }; });
        })();
      } else { /* تشويش العلاقة: موقف جديد */
        var J = OD.pl("jupiter"), Sa = OD.pl("saturn");
        runQs(mHead("🛡️", "الطبقة ٣ من ٣: تشويش العلاقة", "مُشوِّش يحاول خداعك بموقف جديد خارج الكواكب الأربعة. استخدم العلاقة التي اكتشفتها والأدلة."), [
          {t:"مُشوِّش يدّعي: «زحل أبعد عن الشمس من المشتري، لكنه يكمل دورته في زمن أقصر». ما التصحيح؟", c:["زحل أبعد من المشتري، ويحتاج زمنًا أطول ليكمل دورته (" + OD.fmt(Sa.T, "يوم") + " مقابل " + OD.fmt(J.T, "يوم") + ").", "زحل أقرب إلى الشمس من المشتري.", "الكوكبان يحتاجان الزمن نفسه."], k:0, skill:"rel", st:st,
            hint:["زحل يأتي بعد المشتري في ترتيب الكواكب. ماذا تقول العلاقة عن زمن دورته؟", "كلما زاد البُعد زاد زمن الدورة؛ وزحل أبعد من المشتري، فزمنه أطول."]},
          {t:"في النموذج، جسم افتراضي مداره أبعد من مدار المشتري. بماذا تتنبأ عن زمن دورته؟", c:["أطول من " + OD.fmt(J.T, "يوم"), "أقصر من " + OD.fmt(J.T, "يوم"), "مساوٍ لزمن الأرض"], k:0, skill:"pred", st:{err:0},
            hint:["الجسم أبعد من المشتري.", "الأبعد يحتاج زمنًا أطول؛ فزمنه أطول من زمن المشتري."]},
          {t:"ما الدليل الذي يدعم تصحيحاتك؟", c:["الدليل ٥: العلاقة بين البُعد وزمن الدورة، مع بيانات المسافات والأزمنة", "رسالة مُشوِّش الغامضة", "شكل الكواكب وألوانها"], k:0, skill:"evid", st:{err:0}, hint:["أيّ دليل يربط البُعد بالزمن؟", "الدليل ٥ يجمع بيانات الدليلين ٢ و٣ ومشاهدات الرصد ٤."]}
        ]).then(function(){ cleared(2); });
      }
    }
    function keysStep(){
      openOv(mHead("🗝️", "تركيب مفتاح الملاحة", "زالت طبقات التشويش كلها! ركّب أجزاء المفتاح الخمسة في الحاسوب.") +
        '<div class="keys big">' + [1,2,3,4,5].map(function(i){ return '<span class="' + (S.keys.indexOf(i) >= 0 ? "on" : "") + '">' + ar(i) + '</span>'; }).join("") + '</div>' +
        (S.keys.length >= 5 ? '<div class="row"><button class="btn gold" id="ins">🔑 ركّب المفتاح</button></div>' : '<p class="fb no">ينقصك ' + ar(5 - S.keys.length) + ' من أجزاء المفتاح. أكمل المهمات.</p><div class="row"><button class="btn" id="cl">إغلاق</button></div>'));
      if ($("cl")) $("cl").onclick = function(){ closeOv(); res(); };
      if ($("ins")) $("ins").onclick = function(){ [].forEach.call(document.querySelectorAll(".keys span"), function(s, i){ setTimeout(function(){ s.classList.add("in"); (SFX.key || SFX.pick)(); }, i*(FAST ? 1 : 250)); });
        setTimeout(function(){ closeOv(); S.core = true; var m = getEnt("mush"); if (m) m.hidden = true; award("core", null, null).then(function(){ return say("c2"); }).then(function(){ return finale(); }).then(res); }, FAST ? 20 : 1600); };
    }
    next();
  }); });
}
