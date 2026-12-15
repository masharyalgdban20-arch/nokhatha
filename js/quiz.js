// محرك التقييمات المشترك: سؤال في كل شاشة، تغذية راجعة من "مُنذِر"، محك نجاح، ولآلئ لا تُسحب
(function () {
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }); }
  window.runQuiz = function (cfg) {
    // cfg: {el, resultEl, questions:[{t,c,k,ok,no,skill}], pass, pearl, onPass:{html}, onFail:{html}, saveKey}
    var i = 0, score = 0, answered = false, missed = [];
    var el = cfg.el, res = cfg.resultEl;
    function show() {
      answered = false;
      var q = cfg.questions[i];
      el.innerHTML = '<p class="note">السؤال ' + ar(i + 1) + " من " + ar(cfg.questions.length) + "</p>" +
        (q.img ? '<img src="' + q.img + '" alt="' + (q.alt || "") + '" style="width:100%;border-radius:12px;margin-bottom:8px">' : "") +
        "<h3>" + q.t + '</h3><div class="choices">' +
        q.c.map(function (t, j) { return '<button class="choice" data-j="' + j + '">' + t + "</button>"; }).join("") + '</div><div class="qfb"></div>';
      el.querySelectorAll(".choice").forEach(function (b) {
        b.onclick = function () {
          if (answered) return; answered = true;
          var j = +b.getAttribute("data-j"), good = j === q.k;
          if (good) score++; else missed.push(q.skill || "");
          b.classList.add(good ? "ok" : "no");
          if (!good) el.querySelector('[data-j="' + q.k + '"]').classList.add("ok");
          el.querySelector(".qfb").innerHTML = '<div class="munther"><b class="who">"مُنذِر":</b><span>' + (good ? q.ok : q.no) +
            '</span></div><div style="text-align:center"><button class="btn gold nextq">' + (i < cfg.questions.length - 1 ? "السؤال التالي ←" : "اعرض نتيجتي") + "</button></div>";
          el.querySelector(".nextq").onclick = function () { i++; if (i < cfg.questions.length) show(); else finish(); };
        };
      });
    }
    function finish() {
      el.style.display = "none";
      var pass = score >= cfg.pass;
      if (cfg.saveKey) NokhathaProgress.set(cfg.saveKey, { score: score, of: cfg.questions.length, pass: pass, at: new Date().toISOString() });
      if (pass && cfg.pearl) NokhathaProgress.award(cfg.pearl);
      if (cfg.pearlsEl) NokhathaProgress.render(cfg.pearlsEl);
      res.innerHTML = '<div class="card" style="text-align:center"><h2>نتيجتك: ' + ar(score) + " من " + ar(cfg.questions.length) + "</h2>" +
        (pass ? cfg.onPass : cfg.onFail(missed)) + "</div>";
    }
    show();
  };
  // قراءة صوتية اختيارية بالعربية عبر خاصية المتصفح (لا تعمل تلقائيًّا)
  window.speakAr = function (text) {
    try {
      if (!("speechSynthesis" in window)) return false;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/"/g, ""));
      u.lang = "ar-SA"; u.rate = 0.9;
      var v = speechSynthesis.getVoices().filter(function (x) { return /^ar/i.test(x.lang); })[0];
      if (v) u.voice = v;
      speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  };
  window.arDigits = ar;
})();
