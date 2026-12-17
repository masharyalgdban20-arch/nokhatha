/* محطة الرصد المعزّز – واجهة المهمة (تعمل فوق POE.M وPOE.SIM) */
(function(){
  var AA = "../assets/orbits/", FAST = /[?&]fast=1/.test(location.search);
  function ar(n){ return String(n).replace(/\d/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function days(n){ return ar(n) + " " + (n >= 3 && n <= 10 ? "أيام" : (n > 10 ? "يومًا" : "يوم")); }
  function $(id){ return document.getElementById(id); }
  var M, SIM, P, MODE, H, speed = 1;
  /* الصوت: إعدادات اللعبة نفسها (كتم/أصوات/مؤثرات) */
  var ST = {}; try { ST = JSON.parse(localStorage.getItem("orbitsSettings")) || {}; } catch(e){}
  var VO = {st_goal:1, st_pair:1}, vcur = null, AC = null;
  function vo(k){ if (ST.mute || ST.voice === false || FAST || !VO[k]) return; try { if (vcur) vcur.pause(); vcur = new Audio(AA + "vo_" + k + ".mp3"); var p = vcur.play(); if (p && p.catch) p.catch(function(){}); } catch(e){} }
  function stopVo(){ try { if (vcur) vcur.pause(); } catch(e){} }
  function tone(f, d, when, vol){ if (ST.mute || ST.sfx === false || FAST) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .05); } catch(e){} }
  function chime(fs){ fs.forEach(function(f, i){ tone(f, .45, i*.08); tone(f*2, .25, i*.08 + .01, .02); }); }
  function click(){ tone(900, .05, 0, .03); }
  function byId(id){ return P.filter(function(p){ return p.id === id; })[0]; }
  function laps(p){ return Math.floor(SIM.days/p.period); }
  function ui(){
    document.body.classList.add("station");
    document.body.insertAdjacentHTML("beforeend",
      '<div id="st-top"><button class="st-btn" id="st-back" aria-label="العودة إلى المركبة"><img class="st-ic" src="' + AA + 'ic_map.webp" alt="">المركبة</button>' +
      '<div class="t">محطة الرصد المعزّز<small>' + (MODE === "ar" ? "واقع معزز فوق بطاقة «خريطة النوخذة الفضائي»" : "بديل ثلاثي الأبعاد – ليس واقعًا معززًا") + '</small></div>' +
      '<button class="st-btn" id="st-help" aria-label="كيف ألعب؟">❓ كيف ألعب؟</button>' +
      '<button class="st-btn" id="st-outer" aria-pressed="false" title="أظهر المشتري وزحل للمشاهدة">🔭 البعيدة</button>' +
      '<div id="st-pearls" aria-label="المقارنات المسجلة"><i></i><i></i><span id="st-pc">٠/٢</span></div></div>' +
      (MODE === "ar" ? '<div id="st-scan"><div class="frame"><i></i><i></i><i></i><i></i><div class="line"></div></div><button id="st-ref" type="button" aria-label="كبّر صورة البطاقة"><img src="card_thumb.jpg" alt="بطاقة خريطة النوخذة الفضائي"><span><b>ابحث عن هذه البطاقة</b><small>وجّه الكاميرا إليها حتى تملأ الإطار · اضغط لتكبيرها</small></span></button></div>' : '') +
      '<div id="st-hud"><button class="grab" id="st-grab" aria-label="إظهار أو إخفاء اللوحة"></button><div id="st-body"></div></div>' +
      '<div id="st-modal" role="dialog" aria-modal="true"><div class="box" id="st-box"></div></div>');
    $("st-grab").onclick = function(){ $("st-hud").classList.toggle("min"); };
    $("st-back").onclick = back;
    $("st-help").onclick = function(){ guide(false); };
    $("st-outer").onclick = function(){ POE.VIEW.outer = !POE.VIEW.outer; this.setAttribute("aria-pressed", POE.VIEW.outer); this.classList.toggle("on", POE.VIEW.outer);
      if (POE.VIEW.outer && !this.dataset.told) { this.dataset.told = 1; modal('<h2>🔭 الكواكب البعيدة</h2><p>أضفنا المشتري وزحل للمشاهدة فقط. مداراتهما في النموذج مقرّبة جدًا وليست بالمقياس الحقيقي؛ فهما في الحقيقة أبعد بكثير.</p><div class="row"><button class="btn gold" id="st-ok">حسنًا</button></div>'); $("st-ok").onclick = close; } };
  }
  function modal(html){ $("st-box").innerHTML = html; $("st-modal").classList.add("on"); }
  function close(){ $("st-modal").classList.remove("on"); }
  var GOAL = 'مهمتك أن تكتشف: <b>هل الكوكب الأبعد عن الشمس يحتاج زمنًا أطول أم أقصر ليكمل دورة واحدة حولها؟</b>';
  function stepsHtml(){
    var S1 = MODE === "ar" ? ["📷", "وجّه الكاميرا إلى البطاقة", "حتى يظهر النظام الشمسي فوقها."] : ["👆", "شاهد النموذج", "اسحب بإصبعك لتدويره وتراه من كل الجهات."];
    var L = [S1, ["🪐", "اختر كوكبين", "اضغط على كوكبين من الأزرار في الأسفل."], ["🔍", "افحص بُعدهما", "اضغط «افحص» في بطاقة كل كوكب لتعرف بُعده عن الشمس."],
      ["▶", "شغّل الحركة وراقب", "اضغط زر التشغيل وانتظر: أيّ الكوكبين يكمل دورته الأولى أولًا؟"], ["📒", "سجّل المقارنة", "اضغط «سجّل المقارنة» وأجب عن سؤالين."]];
    return '<div class="gsteps">' + L.map(function(x, i){ return '<div><span class="k">' + ar(i + 1) + '</span><span class="gi">' + x[0] + '</span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></div>'; }).join("") + '</div>' +
      '<p class="gnote">🔁 كرّر ذلك مرتين بزوجين مختلفين من الكواكب، فتمتلئ اللؤلؤتان <span class="pp"></span><span class="pp"></span> ويكتمل الدليل.</p>';
  }
  function guide(first){
    modal((first ? '<h2>📡 محطة الرصد المعزّز</h2>' : '<h2>❓ كيف ألعب؟</h2>') +
      '<div class="mun"><img src="' + AA + 'munther_cut.png" alt="مُنذِر"><span>' + GOAL + ' <button class="st-listen" id="st-lis" type="button" aria-label="استمع إلى المهمة">🔊 استمع</button></span></div>' +
      (first ? (MODE === "ar" ? '<img class="thumb" src="card_thumb.jpg" alt="بطاقة خريطة النوخذة الفضائي">' : '<span class="badge3d">بديل ثلاثي الأبعاد على الشاشة – ليس واقعًا معززًا</span>') : '') +
      stepsHtml() +
      (first && MODE === "ar" ? '<p style="font-size:14px">الكاميرا تعمل داخل جهازك فقط؛ لا تُحفظ صور ولا تُرسل.</p>' : '') +
      '<div class="row"><button class="btn gold" id="st-go">' + (first ? (MODE === "ar" ? "📷 ابدأ الرصد" : "ابدأ الرصد") : "فهمت، أكمل") + '</button>' +
      (first && MODE === "ar" ? '<a class="btn ghost" style="color:#10243D" href="screen.html?mission=1' + (FAST ? "&fast=1" : "") + '">لا تعمل الكاميرا؟</a><a class="btn ghost" style="color:#10243D" href="card.html" target="_blank" rel="noopener">بطاقة الطباعة</a>' : '') + '</div>');
    $("st-lis").onclick = function(){ vo("st_goal"); };
    if (!first) vo("st_goal");
    $("st-go").onclick = function(){ stopVo(); click(); close(); if (first && MODE === "ar") { $("st-scan").classList.add("on"); if (H && H.start) H.start(); } if (first) render(); else tick(true); };
  }
  function intro(){
    if ($("st-ref")) $("st-ref").onclick = function(){ modal('<h2>🗺️ بطاقة «خريطة النوخذة الفضائي»</h2><img class="bigcard" src="card_thumb.jpg" alt="بطاقة خريطة النوخذة الفضائي"><p>وجّه الكاميرا إلى هذه البطاقة، مطبوعةً أو على شاشة جهاز آخر.</p><div class="row"><button class="btn gold" id="st-ok">رجوع إلى الرصد</button><a class="btn ghost" style="color:#10243D" href="card.html" target="_blank" rel="noopener">افتح البطاقة للطباعة</a></div>'); $("st-ok").onclick = close; };
    guide(true);
  }
  var STEPN = ["اختر", "افحص", "شغّل", "سجّل"];
  function render(){
    var h = '<div class="st-mis" id="st-mis"><div class="mt" id="st-mt"></div><div class="dots">' + STEPN.map(function(n, i){ return '<span data-s="' + i + '"><i>' + ar(i + 1) + '</i>' + n + '</span>'; }).join("") + '</div></div>' +
      '<div class="st-pick">' + P.map(function(p){ var i = M.sel.indexOf(p.id);
      return '<button class="st-pl' + (i >= 0 ? " on" : "") + '" data-pl="' + p.id + '" aria-pressed="' + (i >= 0) + '"><img src="' + AA + 'pl_' + p.id + '.webp" alt="">' + p.name + (i >= 0 ? '<span class="n">' + ar(i + 1) + '</span>' : '') + '</button>'; }).join("") + '</div>';
    if (M.sel.length < 2) h += '<div class="st-cards"><div class="st-empty">' + (M.sel.length ? "اختر كوكبًا ثانيًا للمقارنة" : "اختر كوكبين للمقارنة") + '</div></div>';
    else h += '<div class="st-cards">' + M.sel.map(function(id){ var p = byId(id);
      return '<div class="st-card"><img src="' + AA + 'pl_' + id + '.webp" alt=""><b>' + p.name + '</b>' +
        '<div class="row2">البُعد: ' + (M.insp[id] ? '<em>' + ar(p.dist) + ' مليون كم</em>' : '<button class="st-insp" data-insp="' + id + '"><img src="' + AA + 'ic_lens.webp" alt="">افحص</button>') + '</div>' +
        '<div class="row2">الدورات: <em id="sl-' + id + '">٠</em> · زمن الدورة: <em id="st-' + id + '">—</em></div></div>'; }).join("") + '</div>' +
      '<div class="st-ctrl"><button class="st-big ghost" id="st-reset" aria-label="إعادة">↺</button><button class="st-big" id="st-play" aria-label="تشغيل أو إيقاف">' + (SIM.playing ? "⏸" : "▶") + '</button>' +
      '<button class="st-big ghost" id="st-spd" aria-label="السرعة">×' + ar(speed) + '</button><span class="st-day" id="st-day">٠ يوم</span><button class="st-rec" id="st-rec" disabled><img class="st-ic" src="' + AA + 'ic_book.webp" alt="">سجّل المقارنة</button></div>' +
      '';
    $("st-body").innerHTML = h; bind(); tick(true);
  }
  function bind(){
    [].forEach.call(document.querySelectorAll("[data-pl]"), function(b){ b.onclick = function(){ var id = b.dataset.pl, i = M.sel.indexOf(id);
      click(); if (i >= 0) M.sel.splice(i, 1); else { if (M.sel.length === 2) M.sel.shift(); M.sel.push(id); } SIM.days = 0; SIM.playing = false; firstDone = {}; render(); }; });
    [].forEach.call(document.querySelectorAll("[data-insp]"), function(b){ b.onclick = function(){ M.insp[b.dataset.insp] = 1; chime([523, 784]); render(); }; });
    if ($("st-play")) $("st-play").onclick = function(){ SIM.playing = !SIM.playing; this.textContent = SIM.playing ? "⏸" : "▶"; tick(true); };
    if ($("st-reset")) $("st-reset").onclick = function(){ SIM.days = 0; firstDone = {}; tick(true); };
    if ($("st-spd")) $("st-spd").onclick = function(){ speed = speed === 4 ? 1 : speed*2; SIM.daysPerSecond = 36.5*speed*(FAST ? 20 : 1); this.textContent = "×" + ar(speed); };
    if ($("st-rec")) $("st-rec").onclick = function(){ SIM.playing = false; quiz(); };
  }
  var last = 0, firstDone = {}, toastT;
  function toast(t){ var e = $("st-toast"); if (!e) { e = document.createElement("div"); e.id = "st-toast"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    e.textContent = t; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function(){ e.classList.remove("on"); }, 3200); }
  function tick(force){
    var now = performance.now(); if (!force && now - last < 120) return; last = now;
    var d = $("st-day"); if (d) d.textContent = days(Math.floor(SIM.days));
    var all = true;
    M.sel.forEach(function(id){ var p = byId(id), l = laps(p), a = $("sl-" + id), b = $("st-" + id); if (a) a.textContent = ar(l); if (b) b.textContent = l >= 1 ? days(p.period) : "—"; if (l < 1) all = false; });
    var r = $("st-rec"), seen = MODE !== "ar" || M.ready, insp = M.sel.length === 2 && M.sel.every(function(id){ return M.insp[id]; });
    if (r) r.disabled = !(M.sel.length === 2 && all && insp && seen);
    /* أول كوكب يكمل دورته: تنبيه واضح */
    M.sel.forEach(function(id){ var p = byId(id); if (laps(p) >= 1 && !firstDone[id]) { firstDone[id] = 1; chime([784, 1175]); if (Object.keys(firstDone).length === 1) vo("st_first"); toast("🎉 أكمل " + p.name + " دورته الأولى بعد " + days(p.period) + "!"); } });
    var step = M.sel.length < 2 ? 0 : (!insp ? 1 : (!all ? 2 : 3));
    var cmp = "المقارنة " + ar(Math.min(M.pairs.length + 1, 2)) + " من ٢ · ";
    var TXT = [M.sel.length ? "اختر كوكبًا ثانيًا لتقارنه بـ" + byId(M.sel[0]).name + "." : "اختر كوكبين من الأزرار في الأسفل.",
      "اضغط «افحص» في بطاقة كل كوكب لتعرف كم يبعد عن الشمس.",
      SIM.playing ? "راقب العدّاد «الدورات»: أيّ الكوكبين يكمل دورته الأولى أولًا؟ انتظر حتى يكمل الاثنان دورة." : "اضغط ▶ لتتحرك الكواكب، وراقب أيهما يكمل دورته الأولى أولًا.",
      "أكمل الكوكبان دورة! اضغط «سجّل المقارنة» وأجب عن السؤالين."];
    var mt = $("st-mt"); if (mt) mt.innerHTML = '<b>' + cmp + 'الخطوة ' + ar(step + 1) + ' من ٤</b>' + (seen ? TXT[step] : "وجّه الكاميرا إلى البطاقة أولًا حتى يظهر النموذج.");
    [].forEach.call(document.querySelectorAll("#st-mis [data-s]"), function(e){ var k = +e.dataset.s; e.className = k < step ? "ok" : (k === step ? "now" : ""); });
    var tgt = !seen ? [] : (step === 0 ? document.querySelectorAll(".st-pl:not(.on)") : step === 1 ? document.querySelectorAll(".st-insp") : step === 2 ? (SIM.playing ? [] : [$("st-play")]) : [r]);
    [].forEach.call(document.querySelectorAll(".st-next"), function(e){ if ([].indexOf.call(tgt, e) < 0) e.classList.remove("st-next"); });
    [].forEach.call(tgt, function(e){ if (e) e.classList.add("st-next"); });
    if (MODE === "ar" && $("st-scan")) $("st-scan").classList.toggle("on", !M.ready && !$("st-modal").classList.contains("on"));
    if (MODE === "ar") $("st-hud").classList.toggle("scan", !M.ready);
  }
  function quiz(){
    var A = byId(M.sel[0]), B = byId(M.sel[1]), far = A.dist > B.dist ? A : B, first = A.period < B.period ? A : B, step = 0;
    var Q = [["أيّ الكوكبين أبعد عن الشمس؟", far, "ارجع إلى البُعد في البطاقتين: العدد الأكبر من ملايين الكيلومترات أبعد."],
             ["أيّ الكوكبين أكمل دورته الأولى أولًا؟", first, "انظر إلى زمن الدورة: الكوكب الذي احتاج أيامًا أقل أكمل دورته أولًا."]];
    function show(msg){
      var q = Q[step];
      modal('<h2>سؤال الرصد ' + ar(step + 1) + ' من ٢</h2><p style="font-size:18px;font-weight:700">' + q[0] + '</p><div class="ans">' + [A, B].map(function(p){
        return '<button data-a="' + p.id + '"><img src="' + AA + 'pl_' + p.id + '.webp" alt="">' + p.name + '</button>'; }).join("") + '</div><div class="hintx">' + (msg || "") + '</div>');
      [].forEach.call(document.querySelectorAll("#st-box [data-a]"), function(b){ b.onclick = function(){
        if (b.dataset.a === q[1].id) { step++; if (step < 2) show(); else done(); } else { tone(220, .2); b.classList.add("no"); document.querySelector("#st-box .hintx").textContent = "💡 " + q[2]; } }; });
    }
    function done(){
      var key = [A.id, B.id].sort().join("-");
      if (M.pairs.some(function(p){ return [p.a, p.b].sort().join("-") === key; })) { modal('<h2>سجّلت هذه المقارنة من قبل</h2><p>اختر زوجًا مختلفًا من الكواكب للمقارنة التالية.</p><div class="row"><button class="btn gold" id="st-ok">حسنًا</button></div>'); $("st-ok").onclick = function(){ close(); }; return; }
      M.pairs.push({a:A.id, b:B.id, far:far.id, first:first.id, dA:A.dist, dB:B.dist, TA:A.period, TB:B.period});
      pearls(); M.sel = []; SIM.days = 0; firstDone = {}; chime([659, 880, 1175, 1568]); vo("st_pair");
      if (M.pairs.length >= 2) modal('<div class="st-pearl"></div><h2>اكتمل دليل الرصد المعزّز!</h2><p>سجّلت ' + ar(M.pairs.length) + ' مقارنات. عُد إلى المركبة ليُنقل الدليل إلى الدفتر.</p><div class="row"><button class="btn gold" id="st-home">🚀 عُد إلى المركبة بالدليل</button><button class="btn ghost" style="color:#10243D" id="st-more">قارن زوجًا آخر</button></div>');
      else modal('<div class="st-pearl"></div><h2>سُجّلت المقارنة الأولى</h2><p>بقيت مقارنة واحدة بزوج مختلف من الكواكب.</p><div class="row"><button class="btn gold" id="st-more">تابع</button></div>');
      if ($("st-home")) $("st-home").onclick = back; $("st-more").onclick = function(){ close(); render(); };
    }
    show();
  }
  function pearls(){ var is = document.querySelectorAll("#st-pearls i"); [].forEach.call(is, function(x, i){ x.classList.toggle("on", i < M.pairs.length); }); $("st-pc").textContent = ar(Math.min(M.pairs.length, 2)) + "/٢"; }
  function back(){
    if (M.pairs.length < 2) { modal('<h2>العودة دون دليل؟</h2><p>سجّلت ' + ar(M.pairs.length) + ' من مقارنتين. لن يُنقل الدليل إلى الدفتر حتى تكمل المقارنتين.</p><div class="row"><button class="btn gold" id="st-stay">أكمل الرصد</button><button class="btn ghost" style="color:#10243D" id="st-leave">عُد الآن</button></div>');
      $("st-stay").onclick = close; $("st-leave").onclick = leave; return; }
    try { NokhathaProgress.set("arMission", {pairs:M.pairs, mode:MODE, at:new Date().toISOString()}); } catch(e){}
    leave();
  }
  function leave(){ try { var sc = document.getElementById("scene"); if (sc && sc.systems["mindar-image-system"]) sc.systems["mindar-image-system"].stop(); } catch(e){}
    location.href = "index.html?from=ar" + (FAST ? "&fast=1" : ""); }
  window.STATION = { init:function(mode, handle){ MODE = mode; H = handle || {}; M = POE.M; SIM = POE.SIM; P = POE.PLANETS; SIM.daysPerSecond = 36.5*(FAST ? 20 : 1);
      ui(); pearls(); intro(); POE.onFrame(function(){ tick(false); }); },
    found:function(){ render(); } };
})();
