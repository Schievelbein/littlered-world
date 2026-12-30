// The switch from the island to the valley (2026-12-28, Claude): the big lake as it was, he waits on a small island for a tap; then the valley rises out of the water,
// the mountains come closer, and he takes his first flight over it. The installer writes until when it may play (after that the valley is simply there).
export function intro(W) {
  const { T, S, me, rnd, acts } = W, UNTIL = Number("__LRD_INTRO_UNTIL__") || 0, V = (x, y, z) => new T.Vector3(x, y, z), sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  const DEEP = -17, BACK = -34; let land = null, t = -1, said = 0, first = true, boom = 0; const tell = s => { if (parent !== window) parent.postMessage("lrd-caption-" + s, "*"); };
  const { ISLE } = W, onIsleTile = o => { const l = W.LOD.find(l => l.m === o); return l && Math.abs(l.c.x - ISLE.x) < 5 && Math.abs(l.c.z - ISLE.z) < 5; };
  function sink() { if (land) return; land = new T.Group(); const keep = o => o === W.lake || o.material === W.lake.material || o === W.G || o === W.range || o === W.bargeG || o.isLight || o.isPoints || o.isSprite || o.isCamera || o.type === "Object3D" || onIsleTile(o) || (o.isGroup && Math.hypot(o.position.x - ISLE.x, o.position.z - ISLE.z) < 3.5);
    S.children.filter(o => !keep(o)).forEach(o => land.add(o)); S.add(land); land.position.y = DEEP; W.range.position.z = BACK; W.intro = W.sunk = true; W.lake.material.opacity = 1; t = -1; said = 0; me.path = []; [me.x, me.z] = ISLE.perch; me.y = 1; me.yaw = .1; W.due = false; W.finish(); }
  function done() { if (!land) return; land.children.slice().forEach(o => S.add(o)); S.remove(land); land = null; W.range.position.set(0, 0, 0); W.lake.material.opacity = .88; W.intro = W.sunk = false; }
  W.playIntro = () => { if (!W.flying && !land) sink(); else if (land && t < 0) t = 0; return W.introAt(); }; W.introAt = () => ({ on: !!land, t: +t.toFixed(1) });
  document.getElementById("world").addEventListener("pointerdown", () => { if (land && t < 0) t = 0; });
  W.ticks.push((dt, time) => {
    if (first) { first = false; if (Date.now() < UNTIL && !W.night()) sink(); } if (!land) return;
    if (t < 0) { if (W.night()) { done(); me.x = 0; me.z = 6; return; } if (time > said) { said = time + 45; tell("Tap me! I have a surprise for you."); } return; }
    if (t === 0) tell("Hold on to your scales...");
    t += dt; const k = sm(2.2, 15.5, t), shake = sm(1, 3, t) * (1 - sm(13.5, 15.5, t)); land.position.set(Math.sin(time * 41) * .05 * shake, DEEP * (1 - k), Math.sin(time * 37) * .04 * shake); W.range.position.z = BACK * (1 - sm(2.5, 14.5, t)); W.range.position.y = Math.sin(time * 39) * .04 * shake;
    W.lake.material.opacity = 1 - .12 * sm(2.5, 7, t); W.sunk = k < .8;
    W.clip(t < 1.6 ? "LookAround" : t % 4 < 2 ? "WingFlap" : "Hop", 1.1);
    if ((boom -= dt) < 0 && shake > .2 && W.hiss) { boom = .55; W.hiss("lowpass", rnd(70, 130), 45, .8 * shake, .25, 1.3); W.hiss("bandpass", 700, 300, .12 * shake, .3, 1.1); }
    // white water where the land breaks the surface
    if (shake > .1 && k > .55) for (let n = dt * 60; n > 0; n--) if (Math.random() < n) { const [x, z] = W.lakeAt(rnd(0, 6.283), rnd(-3, 1.2)); W.puff(V(x, .7, z), V(rnd(-.6, .6), rnd(1.4, 3.6), rnd(-.6, .6)), rnd(.7, 1.3), rnd(.25, .5), 1.2, "#eef8ff", 3, 1); if (Math.random() < .25) W.ring(x, z, rnd(2, 4.5), 2); }
    else if (shake > .1) for (let n = dt * 26; n > 0; n--) if (Math.random() < n) { const a = rnd(0, 6.283), r = rnd(9, 30), x = ISLE.x + Math.cos(a) * r, z = ISLE.z + Math.sin(a) * r * .8; W.ring(x, z, rnd(2, 5), 2.2); W.puff(V(x, .6, z), V(0, rnd(.6, 1.6), 0), 1, .35, 1, "#eef8ff", 1, 1); }
    if (t > 16.4) { done(); tell("Welcome to our new valley! Come fly with me."); W.flyTo = [0, 6]; W.due = false; W.begin("fly"); } });
}
