// A demo of the touch screen around LittleRed's world. The icons and gauges are examples with made-up values; swap in your own.
(function () {
  "use strict";
  const $ = id => document.getElementById(id), frame = $("w"), world = () => { try { return frame.contentWindow.LRW; } catch (e) { return null; } }, make = (tag, parent, html) => { const e = document.createElement(tag); if (html) e.innerHTML = html; parent.appendChild(e); return e; };
  document.addEventListener("pointerdown", () => { const w = world(); if (w) w.touch(); }, true);

  // ---------- what he says: a caption, and the browser's own voice if it has one ----------
  let capTimer = 0, voiceOn = true, lines = [];
  function caption(text) { $("cap").textContent = text; $("cap").style.display = "block"; clearTimeout(capTimer); capTimer = setTimeout(() => { $("cap").style.display = "none"; }, 8000); }
  function say(text) {
    caption(text); const w = world(); if (!voiceOn || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text); u.pitch = 1.5; u.rate = 1.02; u.onstart = () => { if (w && !w.fly().t) w.trick("Talk", true, () => {}); }; u.onend = u.onerror = () => { if (w) w.endTrick(); }; speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  fetch("assets/lines.txt").then(r => r.text()).then(t => { lines = t.split("\n").map(l => l.trim()).filter(l => l && l[0] !== "#").sort(() => Math.random() - .5); });
  const chatter = () => { const l = lines.shift() || "Hi! I'm Little Red."; lines.push(l); say(l); };

  // ---------- the commands ----------
  const trick = n => w => w.trick(n, false, () => {}), act = n => w => w.start(n), SKY = ["auto", "snow", "rain", "storm", "clear"], HOURS = [["now", null], ["noon", 12], ["sunset", 17.4], ["night", 0]]; let sky = 0, hour = 0, season = 0;
  const COMMANDS = [["ROAR", "🐲", trick("Roar")], ["FIRE", "🔥", trick("Fire")], ["EGG", "🥚", trick("EggPlay")], ["HOP", "🦘", trick("Hop")], ["WINGS", "🪽", trick("WingFlap")], ["LOOK", "👀", trick("LookAround")], ["TALK", "💬", chatter], ["WALK", "🐾", act("walk")], ["FLY", "🦅", act("fly")], ["SWIM", "🌊", act("swim")], ["DRINK", "💧", act("drink")], ["DANCE", "🎶", act("dance")], ["BURN", "🌳", act("fire")], ["SHARK", "🦈", w => w.shark()], ["FIREWORKS", "🎆", w => w.fireworks()],
    ["TIME", "🕒", w => { hour = (hour + 1) % HOURS.length; w.setHour(HOURS[hour][1]); caption("Time: " + HOURS[hour][0]); }], ["WEATHER", "⛅", w => { sky = (sky + 1) % SKY.length; w.weather(SKY[sky]); caption("Weather: " + SKY[sky]); }], ["SEASON", "📅", w => { const s = w.seasons(); season = (season + 1) % s.length; w.season(s[season]); caption("Season: " + s[season]); }]];
  const go = c => { const w = world(); if (w) { w.touch(); c[2](w); } }, list = $("list"), grid = list.querySelector("div"); let listTimer = 0;
  const show = on => { list.classList.toggle("on", on); clearTimeout(listTimer); if (on) listTimer = setTimeout(() => show(false), 30000); };
  for (const c of COMMANDS) { const html = "<span aria-hidden='true'>" + c[1] + "</span>" + c[0]; make("button", $("bar"), html).onclick = () => go(c); make("button", grid, html).onclick = () => { show(false); go(c); }; }
  list.querySelector("h2 button").onclick = () => show(false);

  // ---------- touch the world: the list. Touch LittleRed: his diary ----------
  const diary = $("diary"); async function openDiary() { const { pages } = await (await fetch("/local/diary")).json(), p = pages[pages.length - 1]; diary.replaceChildren(); make("h2", diary).textContent = p.title; make("small", diary).textContent = p.date; make("p", diary).textContent = p.text; make("small", diary).textContent = p.foot || ""; diary.classList.add("on"); }
  document.addEventListener("pointerdown", e => { if (diary.classList.contains("on") && !diary.contains(e.target)) diary.classList.remove("on"); if (list.classList.contains("on") && !list.contains(e.target)) show(false); }, true);
  window.addEventListener("message", e => {
    if (e.source !== frame.contentWindow) return; const d = e.data;
    if (d && d.lrdTap !== undefined) { if (diary.classList.contains("on")) return diary.classList.remove("on"); if (list.classList.contains("on")) return show(false); return d.him ? openDiary() : show(true); }
    const m = /^lrd-(say|caption)-(.+)$/.exec(d); if (m) return m[1] === "say" ? say(m[2]) : caption(m[2]); if (d === "lrd-birthday") caption("Happy birthday!");
  });

  // ---------- example icons, status and gauges ----------
  for (const [icon, name] of [["🖥️", "Terminal"], ["📁", "Files"], ["🌐", "Browser"], ["🖼️", "Photos"], ["🎵", "Music"]]) make("button", $("left"), "<span aria-hidden='true'>" + icon + "</span>" + name).onclick = () => caption(name + " is only an example. Connect it to something of yours.");
  const mute = make("button", $("left"), "<span aria-hidden='true'>🔊</span>Voice"); mute.onclick = () => { voiceOn = !voiceOn; mute.querySelector("span").textContent = voiceOn ? "🔊" : "🔇"; if (!voiceOn && window.speechSynthesis) speechSynthesis.cancel(); };
  const pills = ["Services", "Backup", "Computer", "Network"].map(n => { const p = make("div", $("top"), n + "<small></small>"); p.className = "pill"; return p; });
  const gauges = [["TEMP", "°C", 58, 12], ["LOAD", "%", 24, 18], ["MEMORY", "%", 42, 8], ["DISK", "%", 61, 1]].map(([name, unit, mid, swing], i) => { const g = make("div", $("right"), '<svg viewBox="0 0 62 52"><path stroke="rgba(255,255,255,.18)" d="M12 46A26 26 0 1 1 50 46"/><path pathLength="100" d="M12 46A26 26 0 1 1 50 46"/><text x="31" y="34"></text></svg>' + name); g.className = "g"; return { v: 0, mid, swing, unit, i, arc: g.querySelectorAll("path")[1], text: g.querySelector("text") }; });
  setInterval(() => {
    const t = Date.now() / 1000; for (const g of gauges) { g.v = g.mid + g.swing * Math.sin(t / (17 + g.i * 9) + g.i * 2); g.arc.setAttribute("stroke-dasharray", g.v.toFixed(1) + " 200"); g.arc.setAttribute("stroke", g.v > 80 ? "#ff4b3e" : g.v > 66 ? "#ffb020" : "#48c774"); g.text.textContent = Math.round(g.v) + g.unit; }
    const amber = t % 240 > 210; pills.forEach((p, i) => { p.classList.toggle("amber", amber && i === 1); p.querySelector("small").textContent = amber && i === 1 ? "running" : "ok"; });
    const w = world(); if (w && w.status) { w.status({ ok: amber ? "amber" : "green", gpu: gauges[1].v }); w.room("here"); }   // the lighthouse shows the status, the campfire grows with the load
  }, 1000);
  setInterval(() => { const w = world(), h = new Date().getHours(); if (w && !document.hidden && h >= 7 && h < 23 && w.state().act === "rest" && Math.random() < .4) chatter(); }, 90000);
})();
