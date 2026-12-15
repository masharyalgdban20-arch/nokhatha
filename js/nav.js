// شريط التنقل الثابت بين محطات الرحلة (أيقونة + نص دائمًا)
function buildNav(current) {
  var base = location.pathname.indexOf("/paths/") > -1 || location.pathname.indexOf("/ar/") > -1 ? "../" : "";
  var items = [
    ["home", "🧭 خريطة الرحلة", base + "index.html"],
    ["port", "⚓ ميناء اللؤلؤ", base + "paths/port.html"],
    ["sail", "🚀 الإبحار بين الكواكب", base + "paths/sail.html"],
    ["station", "🔭 محطة المنذر", base + "paths/station.html"],
    ["meet", "✨ ملتقى نواخذة الفضاء", base + "ar/index.html"],
    ["log", "📒 دفتر الطواش", base + "logbook.html"]
  ];
  var n = document.getElementById("nav"); if (!n) return;
  n.setAttribute("aria-label", "التنقل بين محطات الرحلة");
  n.innerHTML = items.map(function (it) { return '<a href="' + it[2] + '"' + (it[0] === current ? ' aria-current="page"' : "") + ">" + it[1] + "</a>"; }).join("");
}
