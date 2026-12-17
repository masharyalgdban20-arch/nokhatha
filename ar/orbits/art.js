/* نوخذة الفضاء – لغز المدارات المعطّلة | طبقة الفن: أصول Gemini (أرضيات، جدران، أجهزة، شخصيات، أيقونات)
   مع مؤثرات برمجية (إضاءة، أنابيب طاقة، أبواب منزلقة، كاميرا، خريطة مصغرة). تُحمَّل بعد engine.js وmissions.js */
"use strict";
var AA = "../assets/orbits/";
var ART = { pose:null, poseUntil:0, cele:0, flash:{}, flow:null, door:{}, dark:{}, pat:{}, lastX:0, lastY:0, face:"d", frame:0, ft:0 };
(function(){
  ["p_wheel","p_navcon","p_chest","p_monitor","p_holotable","p_probepad","p_sensor","p_ruler","p_clock","p_timecon","p_hourglass","p_board","p_desk","p_telescope","p_projector","p_invtable","p_core",
   "s_wall","s_window","mu_laugh","mu_smug","mu_glitch","mu_think","mu_sad","mu_happy"].forEach(function(n){ img(n, AA + n + ".webp"); });
  OD.PLANETS.forEach(function(p){ img("pl_" + p.id, AA + "pl_" + p.id + ".webp"); });
  ["d","u","r","a"].forEach(function(r){ for (var i = 0; i < 4; i++) img("m_" + r + i, AA + "m_" + r + i + ".webp"); });
  ["f_wood","f_blue","f_lab","f_brass","f_teal","f_obs","f_hall","f_core"].forEach(function(n){ img(n, AA + n + ".jpg"); });
  img("munther", AA + "munther_cut.png");
})();
var FLOOR = {cockpit:"f_wood", maps:"f_blue", dist:"f_lab", time:"f_brass", data:"f_teal", pred:"f_obs", hall:"f_hall", core:"f_core"};
var DEVIMG = {dev_maps:["p_holotable",150], dev_dist:["p_probepad",130], dev_time:["p_clock",160], dev_data:["p_board",150], dev_pred:["p_telescope",160], dev_hall:["p_invtable",120],
  dev_core:["p_core",190], train:["p_navcon",105], monitor:["p_monitor",110], legacy:["p_chest",70], helm:["p_wheel",110], dev_ar:["p_projector",120]};
var DECOR = [["dist","p_sensor",1420,540,130,30],["dist","p_ruler",1330,650,80,40],["time","p_timecon",210,880,105,38],["time","p_hourglass",190,1010,110,30],
  ["data","p_desk",1370,990,95,46],["pred","p_sensor",200,1420,120,30],["hall","p_board",1030,1270,120,36]];

function ready(k){ var i = IMG[k]; return i && i.complete && i.naturalWidth; }
/* نسخة معتمة للأجهزة المعطلة */
function darkOf(k){
  if (ART.dark[k]) return ART.dark[k]; if (!ready(k)) return null; var im = IMG[k], c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
  var g = c.getContext("2d"); g.drawImage(im, 0, 0); try { var d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (var i = 0; i < a.length; i += 4) { var l = (a[i]*.3 + a[i+1]*.59 + a[i+2]*.11)*.55; a[i] = l + 18; a[i+1] = l*.92; a[i+2] = l*1.05; } g.putImageData(d, 0, 0); } catch(e){}
  return (ART.dark[k] = c);
}
function patOf(g, k, sc){ var key = k + sc; if (ART.pat[key]) return ART.pat[key]; if (!ready(k)) return null; var p = g.createPattern(IMG[k], "repeat");
  try { p.setTransform(new DOMMatrix().scale(sc)); } catch(e){} return (ART.pat[key] = p); }
function drawImgBase(g, k, x, base, h, dark){ var im = dark ? darkOf(k) : (ready(k) ? IMG[k] : null); if (!im) return; var w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, w = h*w0/h0; g.drawImage(im, x - w/2, base - h, w, h); }

/* ---------- الكيانات: صور الأجهزة والزخارف ---------- */
var _buildEnts = buildEnts;
buildEnts = function(){
  _buildEnts();
  ents.forEach(function(e){ var d = DEVIMG[e.id]; if (d) { e.art = d[0]; e.ah = d[1]; } });
  DECOR.forEach(function(d, i){ ents.push({id:"decor" + i, room:d[0], x:d[2], y:d[3], kind:"decor", art:d[1], ah:d[4], block:d[5], r:0, label:""}); });
  WALK = rectsWalk();
};

function rr2(g, x, y, w, h, r){ rr(g, x, y, w, h, r); }
drawRoom = function(g, k, t){
  var r = OD.ROOMS[k], open = !!S.open[k], fixed = k === "cockpit" ? S.tut : !!S.done[k];
  /* إطار خشبي بسماكة */
  g.fillStyle = "#3b2414"; rr2(g, r.x - 18, r.y - 30, r.w + 36, r.h + 48, 26); g.fill();
  var wp = patOf(g, "f_wood", .55); g.fillStyle = wp || "#6b4a32"; rr2(g, r.x - 14, r.y - 26, r.w + 28, r.h + 40, 24); g.fill();
  g.strokeStyle = "#D4B36A"; g.lineWidth = 4; rr2(g, r.x - 14, r.y - 26, r.w + 28, r.h + 40, 24); g.stroke();
  g.save(); rr2(g, r.x, r.y, r.w, r.h, 16); g.clip();
  var fp = patOf(g, FLOOR[k], .5); g.fillStyle = fp || r.floor; g.fillRect(r.x, r.y, r.w, r.h);
  /* الجدار الشمالي: قطع جدار + نافذة بانورامية */
  var wh = 78, wy = r.y - 6;
  if (ready("s_wall")) { var im = IMG.s_wall, ww = wh*im.naturalWidth/im.naturalHeight; for (var x = r.x - 10; x < r.x + r.w; x += ww - 2) g.drawImage(im, x, wy, ww, wh); }
  if (ready("s_window")) { var iw = IMG.s_window, w2 = wh*iw.naturalWidth/iw.naturalHeight; g.drawImage(iw, r.x + r.w/2 - w2/2, wy, w2, wh); if (r.w > 500) { g.drawImage(iw, r.x + 40, wy, w2, wh); g.drawImage(iw, r.x + r.w - 40 - w2, wy, w2, wh); } }
  var sh = g.createLinearGradient(0, r.y + wh - 8, 0, r.y + wh + 26); sh.addColorStop(0, "rgba(0,0,0,.45)"); sh.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sh; g.fillRect(r.x, r.y + wh - 8, r.w, 34);
  /* الإضاءة بحسب الحالة */
  if (!open) { g.fillStyle = "rgba(4,8,18,.66)"; g.fillRect(r.x, r.y, r.w, r.h); }
  else if (!fixed) { g.fillStyle = "rgba(10,6,22,.42)"; g.fillRect(r.x, r.y, r.w, r.h); g.fillStyle = "rgba(206,17,38," + (.06 + .06*Math.max(0, Math.sin(t*3))) + ")"; g.fillRect(r.x, r.y, r.w, r.h); }
  else { var lg = g.createRadialGradient(r.x + r.w/2, r.y + r.h*.55, 20, r.x + r.w/2, r.y + r.h*.55, r.w*.7); lg.addColorStop(0, "rgba(120,230,255,.16)"); lg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = lg; g.fillRect(r.x, r.y, r.w, r.h); }
  var fl = ART.flash[k]; if (fl) { var a = 1 - (t - fl)/1.6; if (a > 0) { g.fillStyle = "rgba(160,240,255," + (.5*a) + ")"; g.fillRect(r.x, r.y, r.w, r.h); } else delete ART.flash[k]; }
  g.restore();
  /* لوحة اسم الغرفة */
  var nx = (k === "cockpit" || k === "core") ? r.x + r.w*.25 : r.x + r.w/2, ny = r.y + r.h + 2;
  g.font = "700 18px Tajawal"; g.textAlign = "center"; var tw = g.measureText(r.n).width + 44;
  g.fillStyle = "rgba(16,36,61,.92)"; rr2(g, nx - tw/2, ny - 14, tw, 26, 12); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 2; g.stroke();
  g.fillStyle = !open ? "#9aa3b2" : (fixed ? "#9ff0e0" : "#ffb3b3"); g.fillText(r.n, nx + 8, ny + 5);
  g.fillStyle = !open ? "#9aa3b2" : (fixed ? "#4DC6EB" : "#CE1126"); g.beginPath(); g.arc(nx - tw/2 + 14, ny - 1, 6, 0, 7); g.fill();
};

/* ---------- الأبواب المنزلقة ---------- */
function drawDoors(g, t, dt){
  OD.DOORS.forEach(function(d){
    var open = !!S.open[d.room], cx0 = d.x + d.w/2, cy0 = d.y + d.h/2, near = open && Math.hypot(P.x - cx0, P.y - cy0) < 190, st = ART.door[d.room] || 0;
    st += ((near ? 1 : 0) - st)*Math.min(1, dt*6); ART.door[d.room] = st;
    g.fillStyle = open ? "#0e2232" : "#1a1420"; g.fillRect(d.x, d.y, d.w, d.h); if (open) { g.fillStyle = "rgba(77,198,235," + (.25*st) + ")"; g.fillRect(d.x, d.y, d.w, d.h); }
    var gap = st*(d.v ? d.w/2 - 6 : d.h/2 - 6);
    function panel(x, y, w, h){ if (w <= 0 || h <= 0) return; var gr = g.createLinearGradient(x, y, x + (d.v ? 0 : w), y + (d.v ? h : 0)); gr.addColorStop(0, "#5c6b80"); gr.addColorStop(1, "#2e3a4c"); g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.strokeStyle = "#b8924a"; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, w - 6, h - 6);
      g.fillStyle = open ? "rgba(77,198,235,.9)" : "rgba(206,17,38,.9)"; if (d.v) g.fillRect(x + 6, y + h/2 - 2, w - 12, 4); else g.fillRect(x + w/2 - 2, y + 6, 4, h - 12); }
    if (d.v) { panel(d.x, d.y, d.w/2 - gap, d.h); panel(d.x + d.w/2 + gap, d.y, d.w/2 - gap, d.h); }
    else { panel(d.x, d.y, d.w, d.h/2 - gap); panel(d.x, d.y + d.h/2 + gap, d.w, d.h/2 - gap); }
    g.strokeStyle = "#D4B36A"; g.lineWidth = 4; g.strokeRect(d.x, d.y, d.w, d.h);
    if (!open) { g.fillStyle = "#10243D"; g.beginPath(); g.arc(cx0, cy0, 15, 0, 7); g.fill(); g.strokeStyle = "#ffd76a"; g.lineWidth = 3; g.beginPath(); g.arc(cx0, cy0 - 4, 5, Math.PI, 0); g.stroke(); g.fillStyle = "#ffd76a"; g.fillRect(cx0 - 7, cy0 - 3, 14, 10); }
  });
}

/* ---------- أنابيب الطاقة ---------- */
function drawPipes(g, t){
  var rooms = ["maps","dist","time","data","pred","hall"], base = 1600;
  rooms.forEach(function(k, i){ var d = OD.DOORS.filter(function(x){ return x.room === k; })[0], left = d.x < 800, px = left ? 752 + (i >> 1)*7 : 848 - (i >> 1)*7, top = d.y + d.h/2, lit = !!S.done[k];
    g.strokeStyle = "#1c2633"; g.lineWidth = 9; g.beginPath(); g.moveTo(px, base); g.lineTo(px, top); g.lineTo(left ? 700 : 900, top); g.stroke();
    g.strokeStyle = lit ? "rgba(77,198,235,.85)" : "rgba(90,100,115,.7)"; g.lineWidth = 4; g.stroke();
    for (var y = base - 60; y > top; y -= 120) { g.fillStyle = "#b8924a"; g.fillRect(px - 7, y, 14, 6); }
    if (lit && !SET.calm) { for (var q = 0; q < 4; q++) { var f = ((t*.35 + q/4) % 1), yy = base - (base - top)*f; g.fillStyle = "rgba(200,250,255,.95)"; g.beginPath(); g.arc(px, yy, 3, 0, 7); g.fill(); } }
    var fw = ART.flow; if (fw && fw.room === k) { var p2 = Math.min(1, (t - fw.t0)/1.4), y2 = base - (base - top)*p2; g.fillStyle = "#ffffff"; g.shadowColor = "#4DC6EB"; g.shadowBlur = 18; g.beginPath(); g.arc(px, y2, 7, 0, 7); g.fill(); g.shadowBlur = 0; if (p2 >= 1) { ART.flow = null; ART.flash[k] = t; } }
  });
}

/* ---------- رسم الكيانات ---------- */
drawEnt = function(g, e, t){
  if (e.hidden || (e.lensOnly && !lens)) return;
  var ok = e.fixed && e.fixed(), need = e.need && e.need(), base = e.y + 36, roomOpen = !e.room || S.open[e.room];
  if (e.art) {
    g.fillStyle = "rgba(0,0,0,.32)"; g.beginPath(); g.ellipse(e.x, base - 4, e.ah*.42, e.ah*.11, 0, 0, 7); g.fill();
    if (ok && e.kind !== "decor") { g.fillStyle = "rgba(77,198,235," + (.18 + .08*Math.sin(t*2.4)) + ")"; g.beginPath(); g.ellipse(e.x, base - 4, e.ah*.55, e.ah*.15, 0, 0, 7); g.fill(); }
    if (need) { g.strokeStyle = "rgba(255,215,106," + (.55 + .4*Math.sin(t*4)) + ")"; g.lineWidth = 5; g.beginPath(); g.ellipse(e.x, base, e.ah*.5 + Math.sin(t*4)*5, e.ah*.14, 0, 0, 7); g.stroke(); }
    var broken = e.kind !== "decor" ? !ok : !(S.done[e.room]), bob = ok && !SET.calm && (e.id === "dev_maps" || e.id === "dev_ar" || e.id === "dev_core") ? Math.sin(t*2)*3 : 0;
    drawImgBase(g, e.art, e.x, base + bob, e.ah, broken && roomOpen !== false);
    if (broken && roomOpen && e.kind !== "decor" && !SET.calm && Math.sin(t*7 + e.x) > .96) { g.fillStyle = "#ffd76a"; for (var s = 0; s < 4; s++) { g.beginPath(); g.arc(e.x + (Math.random() - .5)*e.ah*.5, base - e.ah*(.4 + Math.random()*.4), 2.5, 0, 7); g.fill(); } }
    if (e.id === "dev_core" && !S.core) { for (var q = 0; q < 3; q++) { if (S.data["layer" + q]) continue; g.strokeStyle = "rgba(139,111,224," + (.35 + .3*Math.sin(t*5 + q)) + ")"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(e.x, base - 90, 120 + q*26, 46 + q*12, Math.sin(t + q)*.1, 0, 7); g.stroke(); } }
    if (e.id === "dev_core") for (var l = 0; l < 5; l++) { g.fillStyle = l < S.keys.length ? "#ffd76a" : "#3b3060"; g.beginPath(); g.arc(e.x - 40 + l*20, base + 14, 6, 0, 7); g.fill(); }
  } else if (e.kind === "card") {
    var by = Math.sin(t*3 + e.x)*5; g.fillStyle = "rgba(255,215,106,.25)"; g.beginPath(); g.arc(e.x, e.y + by, 40 + Math.sin(t*4)*4, 0, 7); g.fill();
    g.fillStyle = "#F7F0E3"; rr(g, e.x - 28, e.y - 38 + by, 56, 72, 9); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 3; g.stroke();
    var pk = "pl_" + e.pl.id; if (ready(pk)) { var im = IMG[pk], h = 36, w = h*im.naturalWidth/im.naturalHeight; g.drawImage(im, e.x - w/2, e.y - 30 + by, w, h); }
    g.fillStyle = "#10243D"; g.font = "700 12px Tajawal"; g.textAlign = "center"; g.fillText(e.pl.n, e.x, e.y + 24 + by);
  } else if (e.kind === "chip") {
    g.fillStyle = "rgba(77,198,235," + (.6 + .3*Math.sin(t*6)) + ")"; rr(g, e.x - 16, e.y - 12, 32, 24, 4); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
  } else if (e.kind === "mush") {
    var mk = "mu_" + (ART.mushMood || "laugh"), y0 = e.y - 10 + Math.sin(t*2)*6;
    if (ready(mk)) { var mi = IMG[mk], hh = 110, ww = hh*mi.naturalWidth/mi.naturalHeight, glitch = !SET.calm && Math.sin(t*5) > .92;
      if (glitch) { for (var sI = 0; sI < 4; sI++) { var sy = mi.naturalHeight*sI/4, off = (Math.random() - .5)*14; g.drawImage(mi, 0, sy, mi.naturalWidth, mi.naturalHeight/4, e.x - ww/2 + off, y0 - hh + hh*sI/4, ww, hh/4); } }
      else g.drawImage(mi, e.x - ww/2, y0 - hh, ww, hh); }
  }
  if (e.label && (e === near || (e.big && S.open[e.room]))) { g.font = "700 17px Tajawal"; g.textAlign = "center";
    var tw = g.measureText(e.label).width + 22, ly = e.art ? base + 26 : base - 78; g.fillStyle = "rgba(8,20,40,.85)"; rr(g, e.x - tw/2, ly - 18, tw, 26, 10); g.fill();
    g.fillStyle = ok ? "#9ff0e0" : (need ? "#ffd76a" : "#F7F0E3"); g.fillText(e.label, e.x, ly); }
};

/* ---------- مشاري المتحرك ومُنذِر ---------- */
drawPlayer = function(g, t){
  var dx = P.x - ART.lastX, dy = P.y - ART.lastY; ART.lastX = P.x; ART.lastY = P.y;
  if (Math.abs(dx) + Math.abs(dy) > .3) ART.face = Math.abs(dx) > Math.abs(dy)*1.1 ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u");
  g.fillStyle = "rgba(0,0,0,.32)"; g.beginPath(); g.ellipse(P.x, P.y, 24, 8, 0, 0, 7); g.fill();
  dust.forEach(function(d){ g.fillStyle = "rgba(220,230,255," + (.3*(1 - d.t/.5)) + ")"; g.beginPath(); g.arc(d.x, d.y, 5 + d.t*30, 0, 7); g.fill(); });
  var k, flip = false, now = t;
  if (ART.pose && now < ART.poseUntil) k = {pick:"m_a1", tool:"m_a2", think:"m_a3"}[ART.pose];
  else if (P.moving) { var f = Math.floor(t*8) % 4, row = ART.face === "l" ? "r" : ART.face; flip = ART.face === "l"; k = "m_" + row + f; }
  else k = ART.face === "u" ? "m_u0" : (ART.face === "r" || ART.face === "l" ? "m_r0" : "m_a0"), flip = ART.face === "l";
  var h = 104, jump = 0;
  if (now < ART.cele) { jump = -Math.abs(Math.sin((ART.cele - now)*9))*22; for (var s = 0; s < 6; s++) { var a = t*3 + s; g.fillStyle = s % 2 ? "#ffd76a" : "#4DC6EB"; g.beginPath(); g.arc(P.x + Math.cos(a)*50, P.y - 70 + Math.sin(a)*40, 4, 0, 7); g.fill(); } }
  if (ready(k)) { var im = IMG[k], w = h*im.naturalWidth/im.naturalHeight; g.save(); g.translate(P.x, P.y + jump); if (flip) g.scale(-1, 1); g.drawImage(im, -w/2, -h, w, h); g.restore(); }
  else if (ready("mishari")) { var m0 = IMG.mishari; g.drawImage(m0, P.x - 30, P.y - 100, 60, 100); }
  var mu = IMG.munther; if (ready("munther")) { var mh = 56, mw = mh*mu.naturalWidth/mu.naturalHeight, my = MU.y + Math.sin(t*2.4)*5;
    g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(MU.x, MU.y + 62, 16, 5, 0, 0, 7); g.fill(); g.drawImage(mu, MU.x - mw/2, my - mh/2, mw, mh); }
};

/* ---------- الكاميرا والتكبير ---------- */
if (SET.zoom == null) SET.zoom = 1;
var _resize = resize; resize = function(){ _resize(); SC *= SET.zoom; };
var _step = step;
step = function(dt){
  var px = cam.x, py = cam.y; _step(dt);
  var side = ART.face === "l" ? 1 : -1, talkM = talking && $("tWho").textContent === "مُنذِر";
  var mx = P.x + side*(talkM ? 52 : 66), my = P.y - (talkM ? 70 : 92); MU.x = MU.x + (mx - MU.x)*Math.min(1, dt*3.5); MU.y = MU.y + (my - MU.y)*Math.min(1, dt*3.5);
  var rm = roomAt(P.x, P.y), tx = P.x, ty = P.y - 50;
  if (rm) { var r = OD.ROOMS[rm]; tx = P.x*.55 + (r.x + r.w/2)*.45; ty = (P.y - 40)*.55 + (r.y + r.h/2)*.45; }
  var hw = VW/SC/2, hh = VH/SC/2; tx = OD.W/2 > hw ? Math.max(hw - 40, Math.min(OD.W - hw + 40, tx)) : OD.W/2; ty = Math.max(hh - 80, Math.min(OD.H - hh + 60, ty));
  cam.x = px + (tx - px)*Math.min(1, dt*4); cam.y = py + (ty - py)*Math.min(1, dt*4);
};

/* ---------- الرسم الكامل ---------- */
var lastRT = 0;
render = function(now){
  var t = now/1000, dt = Math.min(.05, t - lastRT || 0); lastRT = t; var g = cx;
  g.setTransform(DPR,0,0,DPR,0,0); g.fillStyle = "#040914"; g.fillRect(0,0,VW,VH);
  g.save(); g.translate(VW/2, VH/2); g.scale(SC, SC); g.translate(-cam.x, -cam.y);
  STARS.forEach(function(s){ g.fillStyle = "rgba(255,255,255," + (.3 + .5*Math.abs(Math.sin(t*.8 + s[3]))) + ")"; g.fillRect(s[0] + cam.x*.12, s[1] + cam.y*.12, s[2], s[2]); });
  /* الهيكل الخشبي الذهبي */
  g.fillStyle = "#2b1a0e"; rr(g, 46, 16, 1508, 1848, 130); g.fill();
  var hp = patOf(g, "f_wood", .7); g.fillStyle = hp || "#5c3d26"; rr(g, 56, 26, 1488, 1828, 124); g.fill();
  g.strokeStyle = "#D4B36A"; g.lineWidth = 10; g.stroke();
  var inner = patOf(g, "f_lab", .45); g.fillStyle = inner || "#12243a"; rr(g, 90, 60, 1420, 1760, 100); g.fill(); g.fillStyle = "rgba(5,12,26,.72)"; rr(g, 90, 60, 1420, 1760, 100); g.fill();
  for (var p = 0; p < 9; p++) { var py = 200 + p*190; [72, 1528].forEach(function(px){ g.fillStyle = "#D4B36A"; g.beginPath(); g.arc(px, py, 15, 0, 7); g.fill(); g.fillStyle = "#0b1a30"; g.beginPath(); g.arc(px, py, 10, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(px - 3, py - 4, 2, 2); }); }
  g.fillStyle = "#fff"; g.fillRect(760, 30, 26, 32); g.fillStyle = "#CE1126"; g.beginPath(); g.moveTo(774, 30);
  for (var z = 0; z < 5; z++) { g.lineTo(780, 30 + z*6.4 + 3.2); g.lineTo(774, 30 + (z+1)*6.4); } g.lineTo(840, 62); g.lineTo(840, 30); g.closePath(); g.fill();
  /* الممر */
  var c = OD.CORRIDOR, cp = patOf(g, "f_teal", .45); g.fillStyle = cp || "#3a4d63"; g.fillRect(c.x, c.y, c.w, c.h);
  g.fillStyle = "rgba(4,10,22," + (.55 - S.energy/100*.4) + ")"; g.fillRect(c.x, c.y, c.w, c.h);
  var lit = S.energy/100; for (var y3 = c.y + 20; y3 < c.y + c.h; y3 += 60) { var on = (c.y + c.h - y3)/c.h < lit + .05;
    g.fillStyle = on ? "rgba(77,198,235," + (.55 + .3*Math.sin(t*3 - y3/80)) + ")" : "rgba(206,17,38,.4)"; g.fillRect(c.x + c.w/2 - 3, y3, 6, 22); }
  Object.keys(OD.ROOMS).forEach(function(k){ drawRoom(g, k, t); });
  drawPipes(g, t); drawDoors(g, t, dt);
  var list = ents.slice().sort(function(a, b){ return (a.y + (a.art ? 36 : 0)) - (b.y + (b.art ? 36 : 0)); }), drawn = false;
  list.forEach(function(e){ if (!drawn && e.y + (e.art ? 36 : 0) > P.y) { drawPlayer(g, t); drawn = true; } drawEnt(g, e, t); });
  if (!drawn) drawPlayer(g, t);
  parts.forEach(function(q){ g.fillStyle = q.c; g.globalAlpha = 1 - q.t/.9; g.beginPath(); g.arc(q.x, q.y, 5, 0, 7); g.fill(); g.globalAlpha = 1; });
  g.restore();
  if (lens) { var grd = g.createRadialGradient(VW/2, VH/2, Math.min(VW,VH)*.25, VW/2, VH/2, Math.max(VW,VH)*.7); grd.addColorStop(0, "rgba(77,198,235,0)"); grd.addColorStop(1, "rgba(16,36,61,.55)"); g.fillStyle = grd; g.fillRect(0,0,VW,VH); }
  drawMini(t);
  hudCounters();
};

/* ---------- الخريطة المصغرة ---------- */
function targetRoom(){ if (!S.tut) return "cockpit"; if (S.done.time && !S.evidence[4]) return "time"; for (var i = 0; i < OD.SEQ.length; i++) if (!S.done[OD.SEQ[i]]) return OD.SEQ[i]; return "cockpit"; }
drawMini = function(t){
  t = t || 0; var w = mini.clientWidth, h = mini.clientHeight; if (!w) return; var d = Math.min(2, devicePixelRatio || 1);
  if (mini.width !== Math.round(w*d)) { mini.width = Math.round(w*d); mini.height = Math.round(h*d); }
  var g = mx, s = Math.min(w/OD.W, h/OD.H)*.96; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,mini.width,mini.height);
  g.setTransform(d*s, 0, 0, d*s, (w - OD.W*s)/2*d, (h - OD.H*s)/2*d);
  g.fillStyle = "#5c3d26"; rr(g, 56, 26, 1488, 1828, 124); g.fill(); g.strokeStyle = "#D4B36A"; g.lineWidth = 24; g.stroke();
  g.fillStyle = "#0b1626"; rr(g, 90, 60, 1420, 1760, 100); g.fill();
  var c = OD.CORRIDOR; g.fillStyle = "#3a4d63"; g.fillRect(c.x, c.y, c.w, c.h);
  var cur = roomAt(P.x, P.y), tgt = targetRoom();
  Object.keys(OD.ROOMS).forEach(function(k){ var r = OD.ROOMS[k], fixed = k === "cockpit" ? S.tut : S.done[k];
    g.fillStyle = !S.open[k] ? "#3a3a46" : (fixed ? "#168C93" : "#8a2433"); g.fillRect(r.x, r.y, r.w, r.h);
    if (k === cur) { g.strokeStyle = "#fff"; g.lineWidth = 20; g.strokeRect(r.x, r.y, r.w, r.h); }
    if (k === tgt) { g.strokeStyle = "rgba(255,215,106," + (.5 + .5*Math.sin(t*4)) + ")"; g.lineWidth = 30; g.strokeRect(r.x - 10, r.y - 10, r.w + 20, r.h + 20); } });
  if (tgt && tgt !== cur) { var td = OD.DOORS.filter(function(x){ return x.room === tgt; })[0], ty = td.v ? (tgt === "core" ? 1580 : 370) : td.y + td.h/2, fromY = cur ? (function(){ var cd = OD.DOORS.filter(function(x){ return x.room === cur; })[0]; return cd.v ? (cur === "core" ? 1580 : 370) : cd.y + cd.h/2; })() : P.y;
    g.strokeStyle = "#ffd76a"; g.lineWidth = 16; g.setLineDash([40, 30]); g.lineDashOffset = -t*80; g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(800, fromY); g.lineTo(800, ty); g.lineTo(td.x + td.w/2, td.y + td.h/2); g.stroke(); g.setLineDash([]); }
  if (S.tut && S.cards.length < 8) ents.forEach(function(e){ if (e.kind === "card" && !e.hidden) { g.fillStyle = "#ffd76a"; g.beginPath(); g.arc(e.x, e.y, 22, 0, 7); g.fill(); } });
  var ang = {d:Math.PI/2, u:-Math.PI/2, r:0, l:Math.PI}[ART.face] || 0;
  g.save(); g.translate(P.x, P.y); g.rotate(ang); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(70, 0); g.lineTo(-40, 45); g.lineTo(-20, 0); g.lineTo(-40, -45); g.closePath(); g.fill(); g.restore();
};
mini.style.pointerEvents = "auto"; mini.style.cursor = "pointer"; mini.title = "افتح خريطة السفينة";
mini.addEventListener("click", function(){ if (!inputLock) { inputLock = true; bigMap().then(function(){ inputLock = false; }); } });

/* ---------- عدادات الواجهة والأيقونات ---------- */
function icon(n){ return '<img class="ic" src="' + AA + 'ic_' + n + '.webp" alt="">'; }
(function(){
  var B = {mapBtn:["map","الخريطة"], bookBtn:["book","دفتر الأدلة"], bagBtn:["bag","الحقيبة"], taskBtn:["tasks","المهمات"], helpBtn:["munther","مساعدة مُنذِر"]};
  Object.keys(B).forEach(function(id){ $(id).innerHTML = icon(B[id][0]) + '<span class="lbl">' + B[id][1] + '</span>'; });
  $("setBtn").innerHTML = icon("set"); $("pauseBtn").innerHTML = icon("pause");
  var en = $("enWrap"); en.firstChild.textContent = ""; en.insertAdjacentHTML("afterbegin", icon("energy"));
  var top = document.querySelector(".top"), ref = $("setBtn").previousElementSibling;
  var cnt = document.createElement("span"); cnt.className = "pill"; cnt.id = "evP"; cnt.title = "الأدلة وأجزاء المفتاح"; top.insertBefore(cnt, $("setBtn").previousElementSibling);
  var cards = document.createElement("span"); cards.className = "pill"; cards.id = "cardsP"; cards.style.display = "none"; top.insertBefore(cards, cnt);
  var z = document.createElement("div"); z.className = "zoom"; z.innerHTML = '<button class="hb" id="zin" aria-label="تقريب">+</button><button class="hb" id="zout" aria-label="إبعاد">−</button>'; document.body.appendChild(z);
  $("zin").onclick = function(){ SET.zoom = Math.min(1.5, +(SET.zoom + .15).toFixed(2)); saveSet(); resize(); };
  $("zout").onclick = function(){ SET.zoom = Math.max(.65, +(SET.zoom - .15).toFixed(2)); saveSet(); resize(); };
})();
var _renderHud = renderHud;
renderHud = function(){ _renderHud(); $("muteBtn").innerHTML = icon("sound") + (SET.mute ? '<i class="slash"></i>' : ''); };
var lastCnt = "";
function hudCounters(){
  var a = ar(Object.keys(S.evidence).length) + "/٦|" + ar(S.keys.length) + "/٥", b = S.tut && S.cards.length < 8 ? ar(S.cards.length) + "/٨" : "";
  if (a + b === lastCnt) return; lastCnt = a + b;
  $("evP").innerHTML = icon("book") + ar(Object.keys(S.evidence).length) + "/٦ " + icon("key") + ar(S.keys.length) + "/٥";
  $("cardsP").style.display = b ? "flex" : "none"; if (b) $("cardsP").innerHTML = '<img class="ic" src="' + AA + 'pl_saturn.webp" alt="">بطاقات الكواكب ' + b;
}
/* تطير البطاقة أو الدليل إلى الدفتر */
function flyTo(src, wx, wy, target){
  if (SET.calm) return; var el = document.createElement("img"); el.src = src; el.className = "fly";
  var sx = (wx - cam.x)*SC + VW/2, sy = (wy - cam.y)*SC + VH/2, tr = (target || $("bookBtn")).getBoundingClientRect();
  el.style.left = sx + "px"; el.style.top = sy + "px"; document.body.appendChild(el);
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.style.left = (tr.left + tr.width/2) + "px"; el.style.top = (tr.top + tr.height/2) + "px"; el.style.transform = "translate(-50%,-50%) scale(.3)"; el.style.opacity = ".2"; }); });
  setTimeout(function(){ el.remove(); var t2 = target || $("bookBtn"); t2.classList.add("bump"); setTimeout(function(){ t2.classList.remove("bump"); }, 500); }, 900);
}

/* ---------- خطافات الحالة والحركة ---------- */
var _useEnt = useEnt;
useEnt = function(e){
  if (inputLock || talking) return;
  ART.pose = e.kind === "card" ? "pick" : (e.art ? "tool" : null); ART.poseUntil = performance.now()/1000 + (e.kind === "card" ? .7 : 1.1);
  if (e.kind === "card") flyTo(AA + "pl_" + e.pl.id + ".webp", e.x, e.y, $("cardsP").style.display === "none" ? $("bookBtn") : $("cardsP"));
  _useEnt(e);
};
var _award = award;
award = function(k, ev, part){
  if (S.done[k]) return _award(k, ev, part);
  var t = performance.now()/1000; ART.cele = t + 1.3; ART.flow = {room:k, t0:t};
  if (ev) setTimeout(function(){ flyTo(AA + "ic_book.webp", P.x, P.y - 60, $("bookBtn")); }, 300);
  if (part) setTimeout(function(){ flyTo(AA + "ic_key.webp", P.x, P.y - 60, $("evP")); }, 700);
  return _award(k, ev, part);
};
var MOOD = {i3:"laugh", m3a:"smug", e1:"think", h1:"laugh", c1:"smug", c2:"sad"};
var _say2 = say;
say = function(k){
  var L = OD.L[k];
  if (L && L[0] === "mush") { var m = MOOD[k] || "laugh"; ART.mushMood = m; OD.WHO.mush.av = AA + "mu_" + m + ".webp"; }
  if (L && L[0] === "munther") { ART.pose = "think"; ART.poseUntil = performance.now()/1000 + 1.2; }
  var p = _say2(k);
  if (k === "c2") p = p.then(function(){ ART.mushMood = "happy"; OD.WHO.mush.av = AA + "mu_happy.webp"; });
  return p;
};
OD.WHO.mush.av = AA + "mu_laugh.webp";

/* ---------- صور الكواكب في النوافذ ---------- */
planetHtml = function(p){ return '<img class="plimg" draggable="false" src="' + AA + 'pl_' + p.id + '.webp" alt=""><b>' + p.n + '</b>'; };
function drawPlanetImg(g, id, x, y, r){ var k = "pl_" + id; if (ready(k)) { var im = IMG[k], h = r*2, w = h*im.naturalWidth/im.naturalHeight; g.drawImage(im, x - w/2, y - h/2, w, h); return true; } return false; }
var ICONMAP = {"🗺️":"map","📒":"book","🎒":"bag","📋":"tasks","🔍":"lens","🗝️":"key","⚙️":"set","📏":null};
var _mHead = mHead;
mHead = function(ic, t, sub){ var m = ICONMAP[ic]; return _mHead(m ? icon(m) : ic, t, sub); };
