/* محطة الرصد المعزّز – واجهة المهمة (تعمل فوق POE.M وPOE.SIM) */
(function(){
  var AA = "../assets/orbits/", FAST = /[?&]fast=1/.test(location.search);
  function ar(n){ return String(n).replace(/\d/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function days(n){ return ar(n) + " " + (n >= 3 && n <= 10 ? "أيام" : (n > 10 ? "يومًا" : "يوم")); }
  function $(id){ return document.getElementById(id); }
  var M, SIM, P, MODE, H, speed = 1;
  function byId(id){ return P.filter(function(p){ return p.id === id; })[0]; }
  function laps(p){ return Math.floor(SIM.days/p.period); }
  function ui(){
    document.body.classList.add("station");
    document.body.insertAdjacentHTML("beforeend",
      '<div id="st-top"><button class="st-btn" id="st-back" aria-label="العودة إلى المركبة"><img class="st-ic" src="' + AA + 'ic_map.webp" alt="">المركبة</button>' +
      '<div class="t">محطة الرصد المعزّز<small>' + (MODE === "ar" ? "واقع معزز فوق بطاقة «خريطة النوخذة الفضائي»" : "بديل ثلاثي الأبعاد – ليس واقعًا معززًا") + '</small></div>' +
      '<button class="st-btn" id="st-outer" aria-pressed="false" title="أظهر المشتري وزحل للمشاهدة">🔭 البعيدة</button>' +
      '<div id="st-pearls" aria-label="المقارنات المسجلة"><i></i><i></i><span id="st-pc">٠/٢</span></div></div>' +
      (MODE === "ar" ? '<div id="st-scan"><div class="frame"><i></i><i></i><i></i><i></i><div class="line"></div></div><button id="st-ref" type="button" aria-label="كبّر صورة البطاقة"><img src="card_thumb.jpg" alt="بطاقة خريطة النوخذة الفضائي"><span><b>ابحث عن هذه البطاقة</b><small>وجّه الكاميرا إليها حتى تملأ الإطار · اضغط لتكبيرها</small></span></button></div>' : '') +
      '<div id="st-hud"><button class="grab" id="st-grab" aria-label="إظهار أو إخفاء اللوحة"></button><div id="st-body"></div></div>' +
      '<div id="st-modal" role="dialog" aria-modal="true"><div class="box" id="st-box"></div></div>');
    $("st-grab").onclick = function(){ $("st-hud").classList.toggle("min"); };
    $("st-back").onclick = back;
    $("st-outer").onclick = function(){ POE.VIEW.outer = !POE.VIEW.outer; this.setAttribute("aria-pressed", POE.VIEW.outer); this.classList.toggle("on", POE.VIEW.outer);
      if (POE.VIEW.outer && !this.dataset.told) { this.dataset.told = 1; modal('<h2>🔭 الكواكب البعيدة</h2><p>أضفنا المشتري وزحل للمشاهدة فقط. مداراتهما في النموذج مقرّبة جدًا وليست بالمقياس الحقيقي؛ فهما في الحقيقة أبعد بكثير.</p><div class="row"><button class="btn gold" id="st-ok">حسنًا</button></div>'); $("st-ok").onclick = close; } };
  }
  function modal(html){ $("st-box").innerHTML = html; $("st-modal").classList.add("on"); }
  function close(){ $("st-modal").classList.remove("on"); }
  function intro(){
    modal('<h2>📡 محطة الرصد المعزّز</h2><div class="mun"><img src="' + AA + 'munther_cut.png" alt="مُنذِر"><span>يا نوخذة الفضاء! بيانات الملاحة ناقصة. قارن كوكبين مرتين، وعُد إلى المركبة بالدليل.</span></div>' +
      (MODE === "ar" ? '<img class="thumb" src="card_thumb.jpg" alt="بطاقة خريطة النوخذة الفضائي">' : '<span class="badge3d">بديل ثلاثي الأبعاد على الشاشة – ليس واقعًا معززًا</span>') +
      '<div class="steps">' + (MODE === "ar" ? '<div><span class="k">١</span>جهّز البطاقة مطبوعة أو على شاشة أخرى، ثم وجّه الكاميرا إليها.</div>' : '<div><span class="k">١</span>اسحب النموذج بإصبعك لتراه من زوايا مختلفة.</div>') +
      '<div><span class="k">٢</span>اختر كوكبين، وافحص بُعد كلٍّ منهما عن الشمس.</div><div><span class="k">٣</span>شغّل الحركة حتى يكمل الكوكبان دورة، ثم سجّل المقارنة.</div></div>' +
      (MODE === "ar" ? '<p style="font-size:14px">الكاميرا تعمل داخل جهازك فقط؛ لا تُحفظ صور ولا تُرسل.</p>' : '') +
      '<div class="row"><button class="btn gold" id="st-go">' + (MODE === "ar" ? "📷 ابدأ الرصد" : "ابدأ الرصد") + '</button>' +
      (MODE === "ar" ? '<a class="btn ghost" style="color:#10243D" href="screen.html?mission=1' + (FAST ? "&fast=1" : "") + '">لا تعمل الكاميرا؟</a><a class="btn ghost" style="color:#10243D" href="card.html" target="_blank" rel="noopener">بطاقة الطباعة</a>' : '') + '</div>');
    if ($("st-ref")) $("st-ref").onclick = function(){ modal('<h2>🗺️ بطاقة «خريطة النوخذة الفضائي»</h2><img class="bigcard" src="card_thumb.jpg" alt="بطاقة خريطة النوخذة الفضائي"><p>وجّه الكاميرا إلى هذه البطاقة، مطبوعةً أو على شاشة جهاز آخر.</p><div class="row"><button class="btn gold" id="st-ok">رجوع إلى الرصد</button><a class="btn ghost" style="color:#10243D" href="card.html" target="_blank" rel="noopener">افتح البطاقة للطباعة</a></div>'); $("st-ok").onclick = close; };
    $("st-go").onclick = function(){ close(); if (MODE === "ar") { $("st-scan").classList.add("on"); if (H && H.start) H.start(); } render(); };
  }
  function render(){
    var h = '<div class="st-pick">' + P.map(function(p){ var i = M.sel.indexOf(p.id);
      return '<button class="st-pl' + (i >= 0 ? " on" : "") + '" data-pl="' + p.id + '" aria-pressed="' + (i >= 0) + '"><img src="' + AA + 'pl_' + p.id + '.webp" alt="">' + p.name + (i >= 0 ? '<span class="n">' + ar(i + 1) + '</span>' : '') + '</button>'; }).join("") + '</div>';
    if (M.sel.length < 2) h += '<div class="st-cards"><div class="st-empty">' + (M.sel.length ? "اختر كوكبًا ثانيًا للمقارنة" : "اختر كوكبين للمقارنة") + '</div></div>';
    else h += '<div class="st-cards">' + M.sel.map(function(id){ var p = byId(id);
      return '<div class="st-card"><img src="' + AA + 'pl_' + id + '.webp" alt=""><b>' + p.name + '</b>' +
        '<div class="row2">البُعد: ' + (M.insp[id] ? '<em>' + ar(p.dist) + ' مليون كم</em>' : '<button class="st-insp" data-insp="' + id + '"><img src="' + AA + 'ic_lens.webp" alt="">افحص</button>') + '</div>' +
        '<div class="row2">الدورات: <em id="sl-' + id + '">٠</em> · زمن الدورة: <em id="st-' + id + '">—</em></div></div>'; }).join("") + '</div>' +
      '<div class="st-ctrl"><button class="st-big ghost" id="st-reset" aria-label="إعادة">↺</button><button class="st-big" id="st-play" aria-label="تشغيل أو إيقاف">' + (SIM.playing ? "⏸" : "▶") + '</button>' +
      '<button class="st-big ghost" id="st-spd" aria-label="السرعة">×' + ar(speed) + '</button><span class="st-day" id="st-day">٠ يوم</span><button class="st-rec" id="st-rec" disabled><img class="st-ic" src="' + AA + 'ic_book.webp" alt="">سجّل المقارنة</button></div>' +
      '<p class="st-note" id="st-note"></p>';
    $("st-body").innerHTML = h; bind(); tick(true);
  }
  function bind(){
    [].forEach.call(document.querySelectorAll("[data-pl]"), function(b){ b.onclick = function(){ var id = b.dataset.pl, i = M.sel.indexOf(id);
      if (i >= 0) M.sel.splice(i, 1); else { if (M.sel.length === 2) M.sel.shift(); M.sel.push(id); } SIM.days = 0; SIM.playing = false; render(); }; });
    [].forEach.call(document.querySelectorAll("[data-insp]"), function(b){ b.onclick = function(){ M.insp[b.dataset.insp] = 1; render(); }; });
    if ($("st-play")) $("st-play").onclick = function(){ SIM.playing = !SIM.playing; this.textContent = SIM.playing ? "⏸" : "▶"; };
    if ($("st-reset")) $("st-reset").onclick = function(){ SIM.days = 0; tick(true); };
    if ($("st-spd")) $("st-spd").onclick = function(){ speed = speed === 4 ? 1 : speed*2; SIM.daysPerSecond = 36.5*speed*(FAST ? 20 : 1); this.textContent = "×" + ar(speed); };
    if ($("st-rec")) $("st-rec").onclick = function(){ SIM.playing = false; quiz(); };
  }
  var last = 0;
  function tick(force){
    var now = performance.now(); if (!force && now - last < 120) return; last = now;
    var d = $("st-day"); if (d) d.textContent = days(Math.floor(SIM.days));
    var all = true;
    M.sel.forEach(function(id){ var p = byId(id), l = laps(p), a = $("sl-" + id), b = $("st-" + id); if (a) a.textContent = ar(l); if (b) b.textContent = l >= 1 ? days(p.period) : "—"; if (l < 1) all = false; });
    var r = $("st-rec"), n = $("st-note");
    if (r) { var insp = M.sel.every(function(id){ return M.insp[id]; }), seen = MODE !== "ar" || M.ready;
      r.disabled = !(M.sel.length === 2 && all && insp && seen);
      if (n) n.textContent = !seen ? "وجّه الكاميرا إلى البطاقة أولًا" : (!insp ? "افحص بُعد الكوكبين" : (!all ? "شغّل الحركة حتى يكمل الكوكبان دورة واحدة على الأقل" : "جاهز! سجّل المقارنة")); }
    if (MODE === "ar" && $("st-scan")) $("st-scan").classList.toggle("on", !M.ready && !$("st-modal").classList.contains("on"));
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
        if (b.dataset.a === q[1].id) { step++; if (step < 2) show(); else done(); } else { b.classList.add("no"); document.querySelector("#st-box .hintx").textContent = "💡 " + q[2]; } }; });
    }
    function done(){
      var key = [A.id, B.id].sort().join("-");
      if (M.pairs.some(function(p){ return [p.a, p.b].sort().join("-") === key; })) { modal('<h2>سجّلت هذه المقارنة من قبل</h2><p>اختر زوجًا مختلفًا من الكواكب للمقارنة التالية.</p><div class="row"><button class="btn gold" id="st-ok">حسنًا</button></div>'); $("st-ok").onclick = function(){ close(); }; return; }
      M.pairs.push({a:A.id, b:B.id, far:far.id, first:first.id, dA:A.dist, dB:B.dist, TA:A.period, TB:B.period});
      pearls(); M.sel = []; SIM.days = 0;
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
