// صندوق كنوز المعرفة – حفظ تقدم التلميذ على هذا الجهاز وهذا المتصفح فقط (localStorage)
(function () {
  var KEY = "nokhatha_progress_v1";
  var PEARLS = {
    readiness: { name: "لؤلؤة الاستعداد", color: "#F7F0E3" },
    exploration: { name: "لؤلؤة الاستكشاف", color: "#168C93" },
    knowledge: { name: "لؤلؤة المعرفة", color: "#9B86C9" },
    achievement: { name: "لؤلؤة الإنجاز", color: "#D4B36A" }
  };
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  var api = {
    PEARLS: PEARLS,
    get: load,
    set: function (k, v) { var p = load(); p[k] = v; save(p); return p; },
    hasPearl: function (id) { var p = load(); return !!(p.pearls && p.pearls[id]); },
    // تُمنح اللؤلؤة مرة واحدة فقط ولا تُسحب
    award: function (id) {
      var p = load(); p.pearls = p.pearls || {};
      if (p.pearls[id]) return false;
      p.pearls[id] = new Date().toISOString(); save(p); return true;
    },
    render: function (el) {
      if (!el) return;
      var p = load(); var got = p.pearls || {};
      el.innerHTML = "";
      Object.keys(PEARLS).forEach(function (id) {
        var s = document.createElement("span");
        s.className = "pearl" + (got[id] ? " got" : "");
        s.innerHTML = '<i style="background:' + PEARLS[id].color + '"></i>' + PEARLS[id].name + (got[id] ? " ✓" : "");
        s.setAttribute("aria-label", PEARLS[id].name + (got[id] ? ": حصلت عليها" : ": لم تحصل عليها بعد"));
        el.appendChild(s);
      });
    }
  };
  window.NokhathaProgress = api;
})();
