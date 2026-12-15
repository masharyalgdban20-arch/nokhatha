// "كنوز السماء بين يديك" – المحاكاة المشتركة واستراتيجية: تنبّأ – لاحظ – فسّر
(function () {
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }); }
  // الأزمنة حقيقية (بالأيام الأرضية)، أما المسافات والأحجام فليست بمقياس حقيقي
  var PLANETS = [
    { id: "mercury", name: "عطارد", color: "#B9B2A6", r: 0.11, period: 88, size: 0.018 },
    { id: "venus", name: "الزهرة", color: "#E9C37C", r: 0.16, period: 225, size: 0.026 },
    { id: "earth", name: "الأرض", color: "#3E7BD6", r: 0.21, period: 365, size: 0.027 },
    { id: "mars", name: "المريخ", color: "#D2553A", r: 0.27, period: 687, size: 0.021 }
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

  window.POE = {
    PLANETS: PLANETS, SIM: SIM, ar: ar, angleOf: angleOf, laps: laps,
    onFrame: function (f) { listeners.push(f); },
    init: function (panel, opts) {
      state.observeHint = (opts && opts.observeHint) || "";
      state.onUnlock = updateCounters;
      listeners.push(function () { updateCounters(); });
      render(panel);
      requestAnimationFrame(loop);
    }
  };
})();
