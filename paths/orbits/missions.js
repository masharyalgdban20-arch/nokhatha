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
  if (ok) { SFX.ok(); fb.className = "fb ok"; fb.innerHTML = okMsg || pick(["أحسنت! 🌟", "ممتاز يا نوخذة!", "إجابة علمية دقيقة!"]); st.err = 0; return Promise.resolve(true); }
  SFX.no(); buzz(60); fb.className = "fb no";
  if (lvl === 1) { fb.innerHTML = "💡 " + msgs[0]; return Promise.resolve(false); }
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
        g.fillStyle = p.col; g.beginPath(); g.arc(q.x, q.y, p.r*.8 + 3, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "700 14px Tajawal"; g.textAlign = "center"; g.fillText(p.n, q.x, q.y - 14); });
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

/* ========== المهمة ٣: مختبر الزمن الفضائي ========== */
function timerRace(set, a, b, holder){
  var A = set.items[a], B = set.items[b], scale = 2600/Math.max(A.v, B.v);
  holder.innerHTML = '<div class="race">' + [A, B].map(function(it, i){ return '<div class="clock"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="bg"/><circle cx="50" cy="50" r="42" class="fg" id="ring' + i + '"/></svg><b>' + it.n + '</b><span id="tv' + i + '">' + OD.fmt(0, set.u) + '</span></div>'; }).join("") + '</div>' +
    '<div class="row"><button class="btn" id="play">▶ تشغيل</button><button class="btn ghost" id="pause">⏸ إيقاف مؤقت</button><button class="btn ghost" id="reset">↺ إعادة</button></div>';
  var t = 0, run = false, lastT = 0, done = [false, false], raf;
  function frame(now){ if (!document.body.contains(holder)) return; if (run) { t += FAST ? 99999 : (now - lastT); } lastT = now;
    [A, B].forEach(function(it, i){ var f = Math.min(1, t/(it.v*scale)); $("ring" + i).style.strokeDashoffset = 264*(1 - f); $("tv" + i).textContent = OD.fmt(Math.round(it.v*f), set.u);
      if (f >= 1 && !done[i]) { done[i] = true; SFX.pick(); $("ring" + i).parentNode.parentNode.classList.add("fin"); } });
    raf = requestAnimationFrame(frame); }
  $("play").onclick = function(){ run = true; holder.dataset.ran = "1"; }; $("pause").onclick = function(){ run = false; };
  $("reset").onclick = function(){ t = 0; run = false; done = [false, false]; [].forEach.call(holder.querySelectorAll(".clock"), function(x){ x.classList.remove("fin"); }); };
  requestAnimationFrame(frame);
}
function mTime(practiceMode){
  if (S.data.timerSet == null || practiceMode) S.data.timerSet = Math.floor(Math.random()*OD.TIMER_SETS.length);
  var set = OD.TIMER_SETS[S.data.timerSet], st = {err:0};
  return say("m3a").then(function(){ return new Promise(function(res){
    openOv(mHead("⏱️", "جهاز الزمن المحاكى", "مُشوِّش أوقف ساعات المركبة. شغّل الساعتين معًا وراقب: أيّ مهمة تنتهي أولًا؟ (المدد كلها بوحدة واحدة: " + OD.UNIT_PL[set.u] + ")") +
      '<div class="tasks">' + set.items.map(function(it){ return '<span class="chip">' + it.n + ': <b>' + OD.fmt(it.v, set.u) + '</b></span>'; }).join("") + '</div><div id="raceBox"></div>' +
      '<div class="row"><button class="btn gold" id="nx" disabled>التالي: أسئلة المختبر</button></div><div class="fb" id="mFb"></div>');
    timerRace(set, 0, 1, $("raceBox"));
    $("play").addEventListener("click", function(){ setTimeout(function(){ $("nx").disabled = false; }, FAST ? 0 : 2800); });
    $("nx").onclick = function(){
      var it = set.items, sorted = it.slice().sort(function(a, b){ return a.v - b.v; });
      var hint = ["المدد كلها بوحدة واحدة (" + OD.UNIT_PL[set.u] + ")، فنقارن الأعداد: العدد الأكبر مدة أطول.", "انظر إلى الساعتين: التي امتلأت أولًا مدتها أقصر. وفي الأعداد: " + ar(sorted[0].v) + " أصغر من " + ar(sorted[2].v) + "."];
      var head = mHead("⏱️", "أسئلة مختبر الزمن");
      runQs(head, [
        {t:"أيّ المهمتين تستغرق زمنًا أطول: " + it[0].n + " (" + OD.fmt(it[0].v, set.u) + ") أم " + it[1].n + " (" + OD.fmt(it[1].v, set.u) + ")؟", c:[it[0].n, it[1].n], k:it[0].v > it[1].v ? 0 : 1, skill:"time", st:st, hint:hint},
        {t:"رتّب مهام المركبة من الأقصر زمنًا إلى الأطول:", c:[sorted.map(function(x){ return x.n; }).join(" ← "), sorted.slice().reverse().map(function(x){ return x.n; }).join(" ← "), [sorted[1], sorted[0], sorted[2]].map(function(x){ return x.n; }).join(" ← ")], k:0, skill:"time", st:st, hint:hint},
        function(){ var s = shuffle(OD.UNIT_PAIRS.filter(function(p){ return p.same; }))[0], d = shuffle(OD.UNIT_PAIRS.filter(function(p){ return !p.same; }))[0];
          return {t:"أيّ زوج من المدد نستطيع مقارنته مباشرةً بمقارنة الأعداد؟", c:["«" + s.a + "» و«" + s.b + "»", "«" + d.a + "» و«" + d.b + "»"], k:0, skill:"time", st:st,
            hint:["انظر إلى الوحدة بعد كل عدد: هل هي نفسها في المدتين؟", "نقارن الأعداد مباشرةً فقط عندما تكون المدتان بالوحدة نفسها (ساعات مع ساعات، أيام مع أيام)."]}; }
      ]).then(function(){ closeOv(); return practiceMode ? null : award("time", 3, 3); }).then(res);
    };
  }); });
}
function replayTime(){ var set = OD.TIMER_SETS[S.data.timerSet || 0];
  return new Promise(function(res){ openOv('<h2>⏱️ ساعة الزمن الفضائي</h2><div id="raceBox"></div><div class="row"><button class="btn gold" id="cl">إغلاق</button></div>'); timerRace(set, 0, 2, $("raceBox")); $("cl").onclick = function(){ closeOv(); res(); }; }); }

/* ========== المهمة ٤: مختبر تحليل البيانات ========== */
function mData(practiceMode){
  var set = OD.TIMER_SETS[S.data.timerSet || 0], st = {err:0};
  return say("m4a").then(function(){ return new Promise(function(res){
    var fill = {}, sel = null;
    var rowsA = OD.INNER.map(function(id){ return {k:"d_" + id, label:OD.pl(id).n, val:OD.pl(id).d, txt:ar(OD.pl(id).d) + " مليون كم"}; });
    var rowsB = set.items.map(function(it, i){ return {k:"t_" + i, label:it.n, val:it.v, txt:OD.fmt(it.v, set.u)}; });
    var all = rowsA.concat(rowsB);
    function draw(msg, cls){
      var pool = shuffle(all.filter(function(r){ return !fill[r.k]; }));
      openOv(mHead("📊", "لوحة تحليل البيانات", "الحاسوب لم يعد يربط البيانات. اضغط بطاقة قيمة من أدلتك، ثم الخانة المناسبة لها في الجدول.") +
        '<div class="two"><div><h3>جدول ١: بُعد الكواكب عن الشمس <small>(الدليل ٢)</small></h3>' + tbl(rowsA, "مليون كم") + '</div>' +
        '<div><h3>جدول ٢: مدد مهام المركبة <small>(الدليل ٣)</small></h3>' + tbl(rowsB, set.u) + '</div></div>' +
        '<div class="pool">' + pool.map(function(r){ return '<button class="vcard' + (sel === r.k ? " sel" : "") + '" data-k="' + r.k + '">' + r.txt + '</button>'; }).join("") + '</div>' +
        '<div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>' + (pool.length ? '' : '<div class="row"><button class="btn gold" id="nx">اعرض المقارنة البصرية ←</button></div>'));
      [].forEach.call(document.querySelectorAll(".vcard"), function(b){ b.onclick = function(){ sel = b.dataset.k; draw(); }; });
      [].forEach.call(document.querySelectorAll("[data-row]"), function(c){ c.onclick = function(){ if (!sel || fill[c.dataset.row]) return; var ok = sel === c.dataset.row, k = sel; sel = null;
        feedback("read", ok, st, ["هذه القيمة لا تخص هذا الصف. افتح الدفتر وابحث عن قيمة «" + all.filter(function(r){ return r.k === c.dataset.row; })[0].label + "».", "قيم المسافات بالمليون كم تذهب إلى جدول ١، وقيم المدد (" + OD.UNIT_PL[set.u] + ") إلى جدول ٢. ثم طابق الاسم مع قيمته في الدليل."]).then(function(r){
          if (r) fill[k] = 1; var m = $("mFb").innerHTML, cl = $("mFb").className; if (st.renew) { st.renew = false; m = ""; } draw(m, cl.replace("fb", "").trim()); }); }; });
      if ($("nx")) $("nx").onclick = bars;
    }
    function tbl(rows, u){ return '<table class="tb">' + rows.map(function(r){ return '<tr><td>' + r.label + '</td><td class="cell' + (fill[r.k] ? " ok" : "") + '" data-row="' + r.k + '">' + (fill[r.k] ? r.txt : '؟') + '</td></tr>'; }).join("") + '</table>'; }
    function bars(){
      var mx = Math.max.apply(null, rowsA.map(function(r){ return r.val; })), mt = Math.max.apply(null, rowsB.map(function(r){ return r.val; }));
      var vis = '<div class="two"><div><h3>بُعد الكواكب عن الشمس (مليون كم)</h3>' + rowsA.map(function(r){ return '<div class="bar"><span>' + r.label + '</span><i style="width:' + (r.val/mx*100) + '%;background:#4DC6EB"></i><b>' + ar(r.val) + '</b></div>'; }).join("") + '</div>' +
        '<div><h3>مدد مهام المركبة (' + OD.UNIT_PL[set.u] + ')</h3>' + rowsB.map(function(r){ return '<div class="bar"><span>' + r.label + '</span><i style="width:' + (r.val/mt*100) + '%;background:#D4B36A"></i><b>' + ar(r.val) + '</b></div>'; }).join("") + '</div></div>' +
        '<p class="small">لكل جدول تمثيل مستقل بوحدته؛ لا نضع المسافات والمدد على محور واحد.</p>';
      var far = rowsA.slice().sort(function(a, b){ return b.val - a.val; })[0], shortT = rowsB.slice().sort(function(a, b){ return a.val - b.val; })[0], st2 = {err:0};
      var evQ = function(ans){ return {t:"ما الدليل الذي اعتمدت عليه في إجابتك السابقة؟", c:["الدليل " + ans + ": " + OD.EVIDENCE[ans].n, "الدليل " + (ans === 2 ? 3 : 2) + ": " + OD.EVIDENCE[ans === 2 ? 3 : 2].n], k:0, skill:"evid", st:st2,
        hint:["فكّر: هل كان السؤال عن مسافة أم عن مدة؟", "أسئلة البُعد عن الشمس يدعمها الدليل ٢ (المسافات)، وأسئلة المدد يدعمها الدليل ٣."]}; };
      var hintR = ["اقرأ عمود القيم: العدد الأكبر في جدول المسافات هو الأبعد، والأصغر في جدول المدد هو الأقصر.", "قارن الأشرطة: الشريط الأطول في جدول المسافات للكوكب الأبعد، والأقصر في جدول المدد للمهمة الأقصر."];
      runQs(mHead("📊", "قراءة البيانات"), [
        {t:"أيّ كوكب في جدول ١ هو الأبعد عن الشمس؟", c:[far.label].concat(shuffle(rowsA.filter(function(r){ return r !== far; })).slice(0,2).map(function(r){ return r.label; })), k:0, skill:"read", st:st2, hint:hintR},
        function(){ return evQ(2); },
        {t:"أيّ مهمة في جدول ٢ تستغرق أقصر زمن؟", c:[shortT.label].concat(rowsB.filter(function(r){ return r !== shortT; }).map(function(r){ return r.label; })), k:0, skill:"read", st:st2, hint:hintR},
        function(){ return evQ(3); }
      ], function(){ return vis; }).then(function(){ closeOv(); return practiceMode ? null : award("data", 4, 4); }).then(res);
    }
    draw();
  }); });
}

/* ========== المهمة ٥: لغز الجسم المجهول (التنبؤ) ========== */
function mPred(practiceMode){
  var vd = pick(OD.PRED_DIST), vt = pick(OD.PRED_TIME), A = OD.pl(vd[0]), B = OD.pl(vd[1]), st = {err:0};
  return say("m5a").then(function(){
    var draw = function(){ return '<canvas id="pc" width="420" height="260" aria-label="مدارا ' + A.n + ' و' + B.n + ' وبينهما مدار جسم افتراضي"></canvas>'; };
    var after = function(){ var c = $("pc"); if (!c) return; var g = c.getContext("2d"); g.fillStyle = "#081426"; g.fillRect(0,0,420,260);
      g.fillStyle = "#ffc843"; g.beginPath(); g.arc(40,130,18,0,7); g.fill();
      [[A, 150],[null, 235],[B, 330]].forEach(function(o){ g.strokeStyle = o[0] ? "rgba(255,255,255,.55)" : "#ff6bd5"; g.setLineDash(o[0] ? [] : [6,6]); g.lineWidth = 2; g.beginPath(); g.arc(40,130,o[1] - 40, -1.1, 1.1); g.stroke(); g.setLineDash([]);
        g.fillStyle = o[0] ? o[0].col : "#ff6bd5"; g.beginPath(); g.arc(o[1], 130, o[0] ? 10 : 8, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "700 15px Tajawal"; g.textAlign = "center"; g.fillText(o[0] ? o[0].n : "؟ الجسم الافتراضي", o[1], o[0] ? 108 : 160); }); };
    var u = vt.u, H = ["تذكّر الدليل: أيّ المدارين أقرب إلى الشمس؟ والجسم مداره بينهما.", "المدار الأوسع أبعد عن الشمس. مدار الجسم أوسع من مدار " + A.n + " وأضيق من مدار " + B.n + "، فهو أبعد من " + A.n + " وأقرب من " + B.n + "."];
    var H2 = ["المدة الجديدة أطول من " + vt.lo.n + " وأقصر من " + vt.hi.n + ". أين تقع بينهما؟", "على الخط الزمني: المهمة الجديدة بعد " + OD.fmt(vt.lo.v, u) + " وقبل " + OD.fmt(vt.hi.v, u) + "، أي في المنطقة الوسطى."];
    var qs = [
      {t:"رصدت المركبة جسمًا افتراضيًّا (في نموذج المحاكاة فقط، وليس كوكبًا حقيقيًّا) مداره بين مداري " + A.n + " و" + B.n + ". بماذا تتنبأ عن بُعده عن الشمس؟",
        c:["أبعد عن الشمس من " + A.n + "، وأقرب إليها من " + B.n, "أقرب إلى الشمس من " + A.n, "أبعد عن الشمس من " + B.n], k:0, skill:"pred", st:st, hint:H, pre:draw(), after:after},
      {t:"ما الدليل الذي اعتمدت عليه في تنبؤك؟", c:["الدليل ٢: بيانات متوسط بُعد الكواكب عن الشمس", "الدليل ٣: بيانات مدد مهام المركبة"], k:0, skill:"evid", st:{err:0}, hint:["التنبؤ كان عن البُعد عن الشمس.", "بيانات البُعد في الدليل ٢."], pre:draw(), after:after},
      {t:"مهمة إمداد جديدة تستغرق زمنًا أطول من «" + vt.lo.n + "» (" + OD.fmt(vt.lo.v, u) + ") وأقصر من «" + vt.hi.n + "» (" + OD.fmt(vt.hi.v, u) + "). أين تضعها على الخط الزمني؟",
        c:["بين " + OD.fmt(vt.lo.v, u) + " و" + OD.fmt(vt.hi.v, u), "أقل من " + OD.fmt(vt.lo.v, u), "أكثر من " + OD.fmt(vt.hi.v, u)], k:0, skill:"pred", st:st, hint:H2}
    ];
    return runQs(mHead("🔭", "جهاز الرصد", "استخدم الأدلة للتنبؤ في موقف جديد."), qs).then(function(){
      S.data.predNote = "الجسم الافتراضي بين مداري " + A.n + " و" + B.n + " أبعد من " + A.n + " وأقرب من " + B.n + "، ومهمة الإمداد الجديدة بين " + OD.fmt(vt.lo.v, u) + " و" + OD.fmt(vt.hi.v, u) + ".";
      closeOv(); return practiceMode ? null : award("pred", 5, 5); });
  });
}

/* ========== قاعة التحقيق العلمي ========== */
function mHall(practiceMode){
  return say("h1").then(function(){ return new Promise(function(res){
    var i = 0, claims = OD.CLAIMS, st = {err:0};
    function show(){
      if (i >= claims.length) { closeOv(); S.hall = true; (practiceMode ? Promise.resolve() : award("hall", null, null)).then(res); return; }
      var c = claims[i], verdict = null, fix = c.ok ? 0 : null, ev = null, open = false;
      function draw(msg, cls){
        openOv(mHead("🔍", "طاولة التحقيق", "الادعاء " + ar(i + 1) + " من " + ar(claims.length)) +
          '<div class="claim"><img src="' + OD.WHO.mush.av + '" alt="مُشوِّش"><p>«' + c.t + '»</p></div>' +
          '<ol class="steps"><li>اقرأ الادعاء.</li><li><button class="btn ghost small" id="ob">📒 افحص الأدلة في الدفتر</button>' + (open ? '<div class="evq">' + [1,2,3].map(function(n){ return '<details><summary>الدليل ' + ar(n) + ': ' + OD.EVIDENCE[n].n + '</summary>' + evidenceBody(n) + '</details>'; }).join("") + '</div>' : '') + '</li>' +
          '<li>حكمك: <span class="seg"><button class="btn' + (verdict === true ? " on" : "") + '" data-v="1">✓ صحيح</button><button class="btn' + (verdict === false ? " on" : "") + '" data-v="0">✗ خاطئ</button></span></li>' +
          (verdict === false ? '<li>اختر التصحيح: ' + (c.fix || ["الادعاء صحيح"]).map(function(f, j){ return '<button class="btn opt2' + (fix === j ? " on" : "") + '" data-f="' + j + '">' + f + '</button>'; }).join("") + '</li>' : '') +
          '<li>الدليل الذي يدعم قرارك: <span class="seg">' + [1,2,3].map(function(n){ return '<button class="btn' + (ev === n ? " on" : "") + '" data-e="' + n + '">الدليل ' + ar(n) + '</button>'; }).join("") + '</span></li></ol>' +
          '<div class="row"><button class="btn gold" id="chk"' + (verdict === null || ev === null || (verdict === false && fix === null) ? " disabled" : "") + '>تحقّق من قراري</button></div><div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>');
        $("ob").onclick = function(){ open = !open; draw(); };
        [].forEach.call(document.querySelectorAll("[data-v]"), function(b){ b.onclick = function(){ verdict = b.dataset.v === "1"; fix = verdict ? 0 : null; draw(); }; });
        [].forEach.call(document.querySelectorAll("[data-f]"), function(b){ b.onclick = function(){ fix = +b.dataset.f; draw(); }; });
        [].forEach.call(document.querySelectorAll("[data-e]"), function(b){ b.onclick = function(){ ev = +b.dataset.e; draw(); }; });
        $("chk").onclick = function(){
          var okV = verdict === c.ok, okF = c.ok || fix === c.fk, okE = ev === c.ev, ok = okV && okF && okE;
          var why = !okV ? "راجع الحكم: قارن الادعاء بما في الدليل." : (!okF ? "الحكم صحيح، لكن التصحيح لا يتفق مع الدليل." : "الحكم صحيح، لكن الدليل الذي اخترته لا يتحدث عن هذا الموضوع.");
          feedback("evid", ok, st, [why, why + " الدليل ١ للترتيب، والدليل ٢ للمسافات واتساع المدارات، والدليل ٣ للمدد ووحداتها."], "✓ قرار علمي مدعوم بالدليل!").then(function(r){
            if (r) setTimeout(function(){ i++; show(); }, FAST ? 10 : 1200);
            else { var m = $("mFb").innerHTML; if (st.renew) { st.renew = false; verdict = null; ev = null; fix = null; m = "حاول من جديد بعد التدريب."; } draw(m, "no"); } });
        };
      }
      draw();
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
      } else if (q === 1) { /* تشويش الزمن: ترتيب مدد بوحدة جديدة */
        var vals = [3, 5, 8, 10], u = "أسبوع", names = ["تجديد الأشرعة", "صيانة المحرك", "تدريب الطيارين", "رحلة الاستكشاف"];
        var items = vals.map(function(v, j){ return {n:names[j], v:v}; }), cur = items.slice(), a = Math.floor(Math.random()*3), selB = null;
        var t3 = cur[a]; cur[a] = cur[a + 1]; cur[a + 1] = t3;
        (function draw(msg, cls){
          openOv(mHead("🛡️", "الطبقة ٢ من ٣: تشويش الزمن", "رتّب مدد المهام من الأقصر إلى الأطول. اضغط مهمتين لتبادل مكانيهما. (كلها بالأسابيع)") +
            '<div class="list">' + cur.map(function(it, j){ return '<button class="li' + (selB === j ? " sel" : "") + '" data-j="' + j + '">' + ar(j + 1) + '. ' + it.n + ' – <b>' + OD.fmt(it.v, u) + '</b></button>'; }).join("") + '</div>' +
            '<div class="fb ' + (cls||"") + '" id="mFb">' + (msg||"") + '</div>');
          [].forEach.call(document.querySelectorAll(".li"), function(b){ b.onclick = function(){ var j = +b.dataset.j; if (selB === null) { selB = j; draw(); return; }
            var t4 = cur[selB]; cur[selB] = cur[j]; cur[j] = t4; selB = null; var ok = cur.every(function(x, k){ return k === 0 || cur[k-1].v <= x.v; });
            feedback("time", ok, st, ["الترتيب لم يكتمل. قارن الأعداد؛ كلها بالوحدة نفسها.", "الأقصر هو أصغر عدد (" + OD.fmt(3, u) + ") والأطول أكبر عدد (" + OD.fmt(10, u) + "). ابحث عن الرقمين خارج الترتيب."], "✓ عادت الساعات إلى الانتظام!").then(function(r){
              if (r) setTimeout(function(){ cleared(1); }, FAST ? 10 : 900); else { var m = $("mFb").innerHTML; if (st.renew) { st.renew = false; return layer(1); } draw(m, "no"); } }); }; });
        })();
      } else { /* موقف جديد مختلط */
        var p1 = pick([["mars","mercury"],["earth","venus"],["venus","mercury"]]), X = OD.pl(p1[0]), Y = OD.pl(p1[1]), m1 = 30 + Math.floor(Math.random()*20), m2 = m1 + 15;
        runQs(mHead("🛡️", "الطبقة ٣ من ٣: موقف جديد", "مُشوِّش يحاول خداعك بمواقف جديدة. استخدم ما تعلمته."), [
          {t:"محطة «الفنار» تدور على مدار " + X.n + "، ومحطة «الصدفة» على مدار " + Y.n + ". أيّ المحطتين أبعد عن الشمس؟", c:["الفنار (مدار " + X.n + ")", "الصدفة (مدار " + Y.n + ")"], k:0, skill:"dist", st:st,
            hint:["أيّ الكوكبين أبعد عن الشمس؟ المحطة على مداره تكون أبعد.", X.n + " أبعد عن الشمس من " + Y.n + " (انظر الدليل ٢)، فمداره أوسع."]},
          {t:"إصلاح البوصلة يستغرق " + OD.fmt(m2, "دقيقة") + "، وتلميع النوافذ " + OD.fmt(m1, "دقيقة") + ". أيّ المهمتين أقصر؟", c:["تلميع النوافذ", "إصلاح البوصلة"], k:0, skill:"time", st:{err:0},
            hint:["المدتان بالدقائق؛ قارن العددين.", ar(m1) + " أصغر من " + ar(m2) + "، فالمهمة التي تستغرق " + OD.fmt(m1, "دقيقة") + " أقصر."]}
        ]).then(function(){ cleared(2); });
      }
    }
    function keysStep(){
      openOv(mHead("🗝️", "تركيب مفتاح الملاحة", "زالت طبقات التشويش كلها! ركّب أجزاء المفتاح الخمسة في الحاسوب.") +
        '<div class="keys big">' + [1,2,3,4,5].map(function(i){ return '<span class="' + (S.keys.indexOf(i) >= 0 ? "on" : "") + '">' + ar(i) + '</span>'; }).join("") + '</div>' +
        (S.keys.length >= 5 ? '<div class="row"><button class="btn gold" id="ins">🔑 ركّب المفتاح</button></div>' : '<p class="fb no">ينقصك ' + ar(5 - S.keys.length) + ' من أجزاء المفتاح. أكمل المهمات.</p><div class="row"><button class="btn" id="cl">إغلاق</button></div>'));
      if ($("cl")) $("cl").onclick = function(){ closeOv(); res(); };
      if ($("ins")) $("ins").onclick = function(){ [].forEach.call(document.querySelectorAll(".keys span"), function(s, i){ setTimeout(function(){ s.classList.add("in"); SFX.pick(); }, i*(FAST ? 1 : 250)); });
        setTimeout(function(){ closeOv(); S.core = true; var m = getEnt("mush"); if (m) m.hidden = true; award("core", null, null).then(function(){ return say("c2"); }).then(function(){ return finale(); }).then(res); }, FAST ? 20 : 1600); };
    }
    next();
  }); });
}
