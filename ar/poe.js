// "كنوز السماء بين يديك" – المحاكاة المشتركة واستراتيجية: تنبّأ – لاحظ – فسّر
(function () {
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }); }
  // الأزمنة حقيقية (بالأيام الأرضية)، أما المسافات والأحجام فليست بمقياس حقيقي
  var PLANETS = [
    { id: "mercury", name: "عطارد", color: "#B9B2A6", r: 0.11, period: 88, size: 0.018, dist: 58 },
    { id: "venus", name: "الزهرة", color: "#E9C37C", r: 0.16, period: 225, size: 0.026, dist: 108 },
    { id: "earth", name: "الأرض", color: "#3E7BD6", r: 0.21, period: 365, size: 0.027, dist: 150 },
    { id: "mars", name: "المريخ", color: "#D2553A", r: 0.27, period: 687, size: 0.021, dist: 228 }
  ];
  var SIM = { days: 0, playing: false, daysPerSecond: 36.5, unlocked: false };
  var UNLOCK_DAYS = 730; // سنتان أرضيتان: تكفيان لملاحظة الفرق بين الكواكب الأربعة
  var listeners = [];
  var last = null;
  function loop(t) {
    if (last !== null && SIM.playing) {
      SIM.days += ((t - last) / 1000) * SIM.daysPerSecond;
      if (!SIM.unlocked && SIM.days >= UNLOCK_DAYS) { SIM.unlocked = true; state.onUnlock(); }
    }
    last = t;
    listeners.forEach(function (f) { f(SIM); });
    requestAnimationFrame(loop);
  }
  function angleOf(p) { return (SIM.days / p.period) * Math.PI * 2; }
  function laps(p) { return Math.floor(SIM.days / p.period); }

  var state = { step: 1, prediction: null, onUnlock: function () {} };

  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }

  function legendHTML() {
    return '<table class="data" aria-label="جدول الملاحظة"><thead><tr><th>الكوكب</th><th>ترتيبه من الشمس</th><th>عدد الدورات الكاملة</th></tr></thead><tbody>' +
      PLANETS.map(function (p, i) {
        return '<tr><td><span class="dot" style="background:' + p.color + '"></span> ' + p.name + '</td><td>' + ar(i + 1) + '</td><td id="lap-' + p.id + '">٠</td></tr>';
      }).join("") + "</tbody></table>";
  }

  function render(panel) {
    var s = state.step;
    var h = "";
    h += '<div class="steps" style="display:flex;gap:6px;justify-content:center;margin-bottom:8px">' +
      ["١ تنبّأ", "٢ لاحظ", "٣ فسّر"].map(function (t, i) {
        return '<span class="tag" style="' + (s === i + 1 ? "" : "background:#2c4a6d;color:#F7F0E3") + '">' + t + "</span>";
      }).join("") + "</div>";
    if (s === 1) {
      h += '<div class="munther"><b class="who">"مُنذِر":</b><span>قبل أن نُبحر يا نوخذة الفضاء: ستدور هذه الكواكب الأربعة حول الشمس معًا. <b>أيّ كوكب تتوقع أن يكمل دورة كاملة حول الشمس أولًا؟</b></span></div><div class="choices">' +
        PLANETS.map(function (p) { return '<button class="choice" data-pred="' + p.id + '"><span class="dot" style="background:' + p.color + '"></span>' + p.name + "</button>"; }).join("") + "</div>";
    } else if (s === 2) {
      h += '<div class="munther"><b class="who">"مُنذِر":</b><span>' + state.observeHint + ' اضغط "شغّل الزمن"، وراقب الجدول: كم دورة يكمل كل كوكب؟</span></div>' +
        '<p style="text-align:center;margin:6px 0">مرّ من الزمن: <b id="daycount">٠</b> يومًا (<b id="yearcount">٠</b> سنة أرضية)</p>' +
        legendHTML() +
        '<div style="text-align:center;margin-top:8px"><button class="btn" id="play">▶ شغّل الزمن</button><button class="btn ghost" id="reset">↺ من البداية</button></div>' +
        '<div style="text-align:center"><button class="btn gold" id="toExplain" disabled>انتقل إلى: فسّر ←</button><div class="note" id="unlockNote">يُفتح هذا الزر بعد مرور سنتين أرضيتين في المحاكاة.</div></div>';
    } else if (s === 3) {
      var pred = PLANETS.filter(function (p) { return p.id === state.prediction; })[0];
      h += '<div class="munther"><b class="who">"مُنذِر":</b><span>توقعتَ أن يكون <b>' + (pred ? pred.name : "—") + '</b> الأسرع. ما رأيك الآن بعد الملاحظة؟ <b>اختر العبارة التي تصف ما شاهدته:</b></span></div>' +
        legendHTML() +
        '<div class="choices" id="explain">' +
        '<button class="choice" data-k="a">كلما ابتعد الكوكب عن الشمس، احتاج زمنًا أقصر ليكمل دورة واحدة حولها.</button>' +
        '<button class="choice" data-k="b">كلما ابتعد الكوكب عن الشمس، احتاج زمنًا أطول ليكمل دورة واحدة حولها.</button>' +
        '<button class="choice" data-k="c">جميع الكواكب تحتاج الزمن نفسه لتكمل دورة واحدة حول الشمس.</button></div>' +
        '<div id="explainFb"></div>';
    }
    panel.innerHTML = h;
    bind(panel);
    updateCounters();
  }

  function updateCounters() {
    PLANETS.forEach(function (p) { var c = document.getElementById("lap-" + p.id); if (c) c.textContent = ar(laps(p)); });
    var d = document.getElementById("daycount"); if (d) d.textContent = ar(Math.floor(SIM.days));
    var y = document.getElementById("yearcount"); if (y) y.textContent = ar((SIM.days / 365).toFixed(1)).replace(".", "٫");
    var b = document.getElementById("toExplain"); if (b && SIM.unlocked) { b.disabled = false; var n = document.getElementById("unlockNote"); if (n) n.textContent = ""; }
  }

  function bind(panel) {
    panel.querySelectorAll("[data-pred]").forEach(function (b) {
      b.onclick = function () { state.prediction = b.getAttribute("data-pred"); state.step = 2; render(panel); };
    });
    var play = panel.querySelector("#play");
    if (play) {
      play.textContent = SIM.playing ? "⏸ أوقف الزمن" : "▶ شغّل الزمن";
      play.onclick = function () { SIM.playing = !SIM.playing; play.textContent = SIM.playing ? "⏸ أوقف الزمن" : "▶ شغّل الزمن"; };
    }
    var reset = panel.querySelector("#reset");
    if (reset) reset.onclick = function () { SIM.days = 0; };
    var toE = panel.querySelector("#toExplain");
    if (toE) toE.onclick = function () { SIM.playing = false; state.step = 3; render(panel); };
    panel.querySelectorAll("#explain .choice").forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-k"); var fb = document.getElementById("explainFb");
        panel.querySelectorAll("#explain .choice").forEach(function (x) { x.classList.remove("ok", "no"); });
        if (k === "b") {
          b.classList.add("ok");
          var pred = state.prediction === "mercury" ? "وتوقعك كان صحيحًا!" : "توقعك الأول كان مختلفًا، وهذا طبيعي؛ فالعلماء يغيّرون توقعاتهم عندما يلاحظون أدلة جديدة.";
          fb.innerHTML = '<div class="munther"><b class="who">"مُنذِر":</b><span>أحسنت يا نوخذة الفضاء! عطارد الأقرب أكمل أكثر الدورات، والمريخ الأبعد أكمل أقلها. إذن: <b>كلما ابتعد الكوكب عن الشمس، احتاج زمنًا أطول ليكمل دورة واحدة حولها.</b> ' + pred + '</span></div>' +
            '<p class="note">تذكّر: النموذج يُظهر الأزمنة بنسبها الصحيحة، لكنه لا يُظهر الأحجام والمسافات الحقيقية.</p>' +
            '<div style="text-align:center"><a class="btn gold" href="assessment.html">انطلق إلى التقييم النهائي: "رحلة البحث عن لؤلؤة المعرفة" ←</a></div>';
          try { window.NokhathaProgress && NokhathaProgress.set("goalActivityDone", true); } catch (e) {}
        } else {
          b.classList.add("no");
          fb.innerHTML = '<div class="munther"><b class="who">"مُنذِر":</b><span>' +
            (k === "a" ? "انظر إلى الجدول مرة أخرى: أيّ كوكب أكمل دورات أكثر، القريب أم البعيد؟ الكوكب الذي يكمل دورات أكثر يحتاج زمنًا أقصر للدورة الواحدة." :
              "لو كانت الكواكب تحتاج الزمن نفسه، لكان عدد دوراتها متساويًا. هل كانت الأعداد في الجدول متساوية؟") +
            ' حاول مرة أخرى.</span></div>';
        }
      };
    });
  }


  /* ===== وضع المهمة داخل لعبة "لغز المدارات المعطّلة": مقارنتان على الأقل ثم العودة بالدليل ===== */
  var M = { sel: [], insp: {}, pairs: [], mode: "3d", ready: false, resetAt: 0 };
  function byId(id) { return PLANETS.filter(function (p) { return p.id === id; })[0]; }
  function lapsSince(p) { return Math.floor((SIM.days) / p.period); }
  function fmtDays(n) { var f = n >= 3 && n <= 10 ? "أيام" : (n > 10 ? "يومًا" : "يوم"); return ar(n) + " " + f; }
  function mRender(panel) {
    var h = '<div class="munther"><b class="who">"مُنذِر":</b><span>' + (M.pairs.length >= 2 ? "اكتملت المقارنتان! يمكنك إضافة مقارنة أخرى، أو العودة إلى المركبة بالدليل." :
      "اختر كوكبين للمقارنة، وافحص بُعد كل منهما، وشغّل الزمن حتى يكمل كلاهما دورة واحدة على الأقل، ثم سجّل المقارنة. (المقارنات: " + ar(M.pairs.length) + " من ٢)") + '</span></div>';
    if (M.mode === "ar" && !M.ready) h += '<p class="note">وجّه الكاميرا إلى بطاقة "خريطة النوخذة الفضائي" حتى تظهر الكواكب، ثم ابدأ المقارنة.</p>';
    h += '<div class="choices" style="display:flex;flex-wrap:wrap;gap:6px">' + PLANETS.map(function (p) { var on = M.sel.indexOf(p.id) >= 0;
      return '<button class="choice' + (on ? " ok" : "") + '" data-sel="' + p.id + '" style="flex:1 1 40%"><span class="dot" style="background:' + p.color + '"></span>' + p.name + "</button>"; }).join("") + "</div>";
    if (M.sel.length === 2) {
      h += '<table class="data"><thead><tr><th>الكوكب</th><th>متوسط البُعد عن الشمس</th><th>الدورات الكاملة</th><th>زمن دورة واحدة</th></tr></thead><tbody>' + M.sel.map(function (id) { var p = byId(id);
        return '<tr><td><span class="dot" style="background:' + p.color + '"></span> ' + p.name + '</td><td>' + (M.insp[id] ? ar(p.dist) + " مليون كم" : '<button class="btn ghost" data-insp="' + id + '" style="min-height:36px;padding:2px 10px">🔍 افحص</button>') +
          '</td><td id="ml-' + id + '">٠</td><td id="mt-' + id + '">يظهر بعد دورة كاملة</td></tr>'; }).join("") + "</tbody></table>" +
        '<p style="text-align:center;margin:4px 0">مرّ من الزمن: <b id="mday">٠</b> يومًا أرضيًّا</p>' +
        '<div style="text-align:center"><button class="btn" id="mplay">' + (SIM.playing ? "⏸ أوقف" : "▶ شغّل") + '</button><button class="btn ghost" id="mreset">↺ أعد</button><button class="btn gold" id="mrec" disabled>📝 سجّل المقارنة</button></div><div id="mq"></div>';
    }
    if (M.pairs.length) h += '<p><b>مقارناتك:</b> ' + M.pairs.map(function (q) { return byId(q.a).name + " و" + byId(q.b).name; }).join("، ") + "</p>";
    h += '<div style="text-align:center"><button class="btn ' + (M.pairs.length >= 2 ? "gold" : "ghost") + '" id="mback">' + (M.pairs.length >= 2 ? "🚀 عُد إلى المركبة بالدليل" : "عُد إلى المركبة دون دليل") + "</button></div>";
    panel.innerHTML = h; mBind(panel); mUpdate();
  }
  function mUpdate() {
    var d = document.getElementById("mday"); if (d) d.textContent = ar(Math.floor(SIM.days));
    var allLap = true;
    M.sel.forEach(function (id) { var p = byId(id), l = lapsSince(p), c = document.getElementById("ml-" + id), t = document.getElementById("mt-" + id);
      if (c) c.textContent = ar(l); if (t && l >= 1) t.textContent = fmtDays(p.period); if (l < 1) allLap = false; });
    var r = document.getElementById("mrec"); if (r) r.disabled = !(M.sel.length === 2 && allLap && M.sel.every(function (id) { return M.insp[id]; }) && (M.mode !== "ar" || M.ready));
  }
  function mBind(panel) {
    panel.querySelectorAll("[data-sel]").forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-sel"), i = M.sel.indexOf(id);
      if (i >= 0) M.sel.splice(i, 1); else { if (M.sel.length === 2) M.sel.shift(); M.sel.push(id); } SIM.days = 0; SIM.playing = false; mRender(panel); }; });
    panel.querySelectorAll("[data-insp]").forEach(function (b) { b.onclick = function () { M.insp[b.getAttribute("data-insp")] = 1; mRender(panel); }; });
    var pl = panel.querySelector("#mplay"); if (pl) pl.onclick = function () { SIM.playing = !SIM.playing; pl.textContent = SIM.playing ? "⏸ أوقف" : "▶ شغّل"; };
    var rs = panel.querySelector("#mreset"); if (rs) rs.onclick = function () { SIM.days = 0; mUpdate(); };
    var rc = panel.querySelector("#mrec"); if (rc) rc.onclick = function () { SIM.playing = false; mQuiz(panel); };
    panel.querySelector("#mback").onclick = function () {
      if (M.pairs.length >= 2) try { NokhathaProgress.set("arMission", { pairs: M.pairs, mode: M.mode, at: new Date().toISOString() }); } catch (e) {}
      try { var sc = document.getElementById("scene"); if (sc && sc.systems["mindar-image-system"]) sc.systems["mindar-image-system"].stop(); } catch (e) {}
      location.href = "index.html?from=ar" + (/[?&]fast=1/.test(location.search) ? "&fast=1" : "");
    };
  }
  function mQuiz(panel) {
    var A = byId(M.sel[0]), B = byId(M.sel[1]), far = A.dist > B.dist ? A : B, first = A.period < B.period ? A : B, step = 0, ans = {};
    var qs = [["أيّ الكوكبين أبعد عن الشمس؟", far, "ارجع إلى عمود البُعد: العدد الأكبر من ملايين الكيلومترات أبعد."],
              ["أيّ الكوكبين أكمل دورته الأولى أولًا؟", first, "أعد التشغيل وراقب: أيّ الكوكبين عاد إلى موضعه أولًا؟ انظر إلى عمود الدورات وزمن الدورة."]];
    function show() {
      var q = qs[step], box = document.getElementById("mq");
      box.innerHTML = '<div class="munther"><b class="who">"مُنذِر":</b><span>' + q[0] + '</span></div><div class="choices">' + [A, B].map(function (p) { return '<button class="choice" data-a="' + p.id + '"><span class="dot" style="background:' + p.color + '"></span>' + p.name + "</button>"; }).join("") + '</div><div id="mqfb"></div>';
      box.querySelectorAll("[data-a]").forEach(function (b) { b.onclick = function () {
        if (b.getAttribute("data-a") === q[1].id) { ans[step] = q[1].id; step++; if (step < 2) show(); else done(); }
        else { b.classList.add("no"); document.getElementById("mqfb").innerHTML = '<p class="note">' + q[2] + "</p>"; } }; });
    }
    function done() {
      var key = [A.id, B.id].sort().join("-");
      if (!M.pairs.some(function (p) { return [p.a, p.b].sort().join("-") === key; }))
        M.pairs.push({ a: A.id, b: B.id, far: far.id, first: first.id, dA: A.dist, dB: B.dist, TA: A.period, TB: B.period });
      else { document.getElementById("mq").innerHTML = '<p class="note">سجّلت هذه المقارنة من قبل؛ اختر زوجًا مختلفًا للمقارنة التالية.</p>'; return; }
      M.sel = []; SIM.days = 0; mRender(panel);
    }
    show();
  }

  /* نموذج النظام الشمسي: صور كواكب Gemini كلوحات تواجه الكاميرا، وهالة وتسمية للكوكبين المختارين */
  function labelURL(txt){ var c = document.createElement("canvas"); c.width = 256; c.height = 72; var g = c.getContext("2d");
    g.fillStyle = "rgba(16,36,61,.88)"; g.strokeStyle = "#D4B36A"; g.lineWidth = 5; var r = 30; g.beginPath(); g.moveTo(r, 4); g.arcTo(252, 4, 252, 68, r); g.arcTo(252, 68, 4, 68, r); g.arcTo(4, 68, 4, 4, r); g.arcTo(4, 4, 252, 4, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#F7F0E3"; g.font = "700 38px Tajawal, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.fillText(txt, 128, 38); return c.toDataURL(); }
  function glowURL(){ var c = document.createElement("canvas"); c.width = c.height = 128; var g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,247,194,1)"); gr.addColorStop(.35, "rgba(255,200,67,.9)"); gr.addColorStop(1, "rgba(255,160,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c.toDataURL(); }
  /* كواكب كروية حقيقية بجلود (خرائط Gemini) تدور حول نفسها، شمس متوهجة، غبار نجوم، وكواكب بعيدة اختيارية */
  var OUTER = [
    { id: "jupiter", name: "المشتري", r: 0.36, period: 4333, size: 0.034, dist: 778, tex: "tx_jupiter" },
    { id: "saturn", name: "زحل", r: 0.44, period: 10759, size: 0.029, dist: 1427, tex: "tx_saturn", ring: true }
  ];
  var VIEW = { outer: false };
  function sunTexURL(){ var c = document.createElement("canvas"); c.width = 256; c.height = 128; var g = c.getContext("2d");
    g.fillStyle = "#ffb52e"; g.fillRect(0, 0, 256, 128);
    for (var i = 0; i < 900; i++) { var x = Math.random()*256, y = Math.random()*128, r = Math.random()*6 + 1; g.fillStyle = "rgba(" + (Math.random() < .5 ? "255,240,160" : "230,120,20") + "," + (Math.random()*.35) + ")"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    return c.toDataURL(); }
  function dotTex(){ var c = document.createElement("canvas"); c.width = c.height = 32; var g = c.getContext("2d"), gr = g.createRadialGradient(16,16,0,16,16,16);
    gr.addColorStop(0,"rgba(255,255,255,1)"); gr.addColorStop(.3,"rgba(255,240,200,.6)"); gr.addColorStop(1,"rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0,0,32,32); return new THREE.CanvasTexture(c); }
  function ringTexURL(){ var c = document.createElement("canvas"); c.width = 256; c.height = 8; var g = c.getContext("2d");
    for (var x = 0; x < 256; x++) { var a = .35 + .5*Math.abs(Math.sin(x*.21)) * (x % 37 < 4 ? .2 : 1); g.fillStyle = "rgba(225,205,150," + a.toFixed(2) + ")"; g.fillRect(x, 0, 1, 8); } return c.toDataURL(); }
  if (window.AFRAME && !AFRAME.components["solar-sim"]) AFRAME.registerComponent("solar-sim", {
    init: function () {
      var root = this.el, self = this; this.planets = []; this.cam = null; this.v = new THREE.Vector3();
      var light = document.createElement("a-entity"); light.setAttribute("light", "type:point; intensity:1.3; distance:0; decay:0; color:#fff3d6"); light.setAttribute("position", "0 0 0.02"); root.appendChild(light);
      var amb = document.createElement("a-entity"); amb.setAttribute("light", "type:ambient; intensity:0.25; color:#9fb6d9"); root.appendChild(amb);
      var glow = document.createElement("a-image"); glow.setAttribute("src", glowURL()); glow.setAttribute("width", 0.24); glow.setAttribute("height", 0.24);
      glow.setAttribute("material", "transparent:true; shader:flat; depthWrite:false; blending:additive"); root.appendChild(glow); this.glow = glow;
      var sun = document.createElement("a-sphere"); sun.setAttribute("radius", 0.042); sun.setAttribute("segments-width", 32); sun.setAttribute("segments-height", 16);
      sun.setAttribute("material", { src: sunTexURL(), shader: "flat" }); sun.setAttribute("position", "0 0 0.02"); root.appendChild(sun); this.sun = sun;
      /* غبار نجوم يطفو فوق البطاقة */
      var n = 160, pos = new Float32Array(n*3); for (var i = 0; i < n; i++) { pos[i*3] = (Math.random() - .5)*1.0; pos[i*3+1] = (Math.random() - .5)*.66; pos[i*3+2] = Math.random()*.18; }
      var geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff1c4, size: 0.012, map: dotTex(), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); root.object3D.add(this.dust);
      function add(p, outer) {
        var ring = document.createElement("a-ring"); ring.setAttribute("radius-inner", p.r - 0.002); ring.setAttribute("radius-outer", p.r + 0.002);
        ring.setAttribute("segments-theta", 128); ring.setAttribute("material", "color:#4DC6EB; opacity:0.55; transparent:true; side:double; shader:flat"); root.appendChild(ring);
        var holder = document.createElement("a-entity"); root.appendChild(holder);
        var ball = document.createElement("a-sphere"); ball.setAttribute("radius", p.size); ball.setAttribute("segments-width", 36); ball.setAttribute("segments-height", 18);
        ball.setAttribute("material", "src:../assets/orbits/" + (p.tex || ("tx_" + p.id)) + ".jpg; roughness:0.85; metalness:0; color:" + (p.id === "venus" ? "#e6c98f" : p.id === "saturn" ? "#efd9a2" : "#ffffff")); ball.setAttribute("rotation", "90 0 0"); holder.appendChild(ball);
        if (p.ring) { var sr = document.createElement("a-ring"); sr.setAttribute("radius-inner", p.size*1.35); sr.setAttribute("radius-outer", p.size*2.3); sr.setAttribute("segments-theta", 64);
          sr.setAttribute("material", { src: ringTexURL(), transparent: true, side: "double", shader: "flat" }); sr.setAttribute("rotation", "72 0 0"); }
        var bill = document.createElement("a-entity"); holder.appendChild(bill);
        if (p.ring) { var tilt = document.createElement("a-entity"); tilt.setAttribute("rotation", "0 0 18"); tilt.appendChild(sr); bill.appendChild(tilt); }
        var halo = document.createElement("a-ring"); halo.setAttribute("radius-inner", p.size*1.45); halo.setAttribute("radius-outer", p.size*1.7); halo.setAttribute("material", "color:#ffd76a; shader:flat; transparent:true; opacity:0.95; side:double"); halo.setAttribute("visible", false); bill.appendChild(halo);
        var lab = document.createElement("a-image"); lab.setAttribute("src", labelURL(p.name)); lab.setAttribute("width", 0.085); lab.setAttribute("height", 0.024); lab.setAttribute("position", "0 " + (p.size*2.1) + " 0.002");
        lab.setAttribute("material", "transparent:true; shader:flat; depthTest:false"); lab.setAttribute("visible", false); bill.appendChild(lab);
        self.planets.push({ p: p, el: holder, ring: ring, halo: halo, lab: lab, ball: ball, bill: bill, outer: outer, spin: Math.random()*6 });
      }
      PLANETS.forEach(function (p) { add(p, false); }); OUTER.forEach(function (p) { add(p, true); });
    },
    tick: function (t, dt) {
      if (!this.cam) { var c = this.el.sceneEl.camera; if (c) this.cam = c; }
      var cw = null; if (this.cam) { cw = this.v; this.cam.getWorldPosition(cw); }
      if (cw) this.glow.object3D.lookAt(cw);
      this.sun.object3D.rotation.z += (dt || 16)*0.0002;
      if (this.dust) { this.dust.rotation.z += (dt || 16)*0.00002; this.dust.material.opacity = 0.55 + 0.25*Math.sin(t*0.002); }
      this.planets.forEach(function (o) {
        var vis = !o.outer || VIEW.outer; o.el.object3D.visible = vis; o.ring.object3D.visible = vis; if (!vis) return;
        var a = angleOf(o.p), pick = M.sel.indexOf(o.p.id) >= 0, sel = !M.sel.length || pick;
        o.el.object3D.position.set(o.p.r * Math.cos(a), o.p.r * Math.sin(a), 0.02 + o.p.size*0.6);
        o.el.object3D.scale.setScalar(pick ? 1.3 : (sel ? 1 : 0.75));
        o.spin += (dt || 16)*0.0012; o.ball.object3D.rotation.y = o.spin;
        if (cw) o.bill.object3D.lookAt(cw);
        o.halo.object3D.visible = pick; o.lab.object3D.visible = pick || !M.sel.length;
        var rm = o.ring.getObject3D("mesh"); if (rm) rm.material.opacity = pick ? 0.95 : (M.sel.length ? 0.2 : 0.55);
      });
    }
  });
  window.POE = {
    PLANETS: PLANETS, SIM: SIM, ar: ar, angleOf: angleOf, laps: laps,
    onFrame: function (f) { listeners.push(f); },
    M: M, VIEW: (typeof VIEW !== "undefined" ? VIEW : {}), OUTER: (typeof OUTER !== "undefined" ? OUTER : []),
    isSel: function (id) { return !M.sel.length || M.sel.indexOf(id) >= 0; },
    initMission: function (panel, mode) {
      M.mode = mode; listeners.push(function () { mUpdate(); }); mRender(panel); requestAnimationFrame(loop);
      return { found: function () { if (!M.ready) { M.ready = true; mRender(panel); } } };
    },
    init: function (panel, opts) {
      state.observeHint = (opts && opts.observeHint) || "";
      state.onUnlock = updateCounters;
      listeners.push(function () { updateCounters(); });
      render(panel);
      requestAnimationFrame(loop);
    }
  };
})();
