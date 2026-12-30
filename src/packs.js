import { pine, bush, campfire } from "./foliage.js";
import { forest } from "./forest.js";
export { meadow } from "./foliage.js";
// Weekly packs: one function per week. Add a new one and list it in main.js.
export function week1(W) { // island, bushes, pines; walk, egg, burn, drink
  const { S, box, chunk, block, acts, me, rnd, pick, T } = W;
  W.TREES.forEach(([x, z], n) => { block(Math.round(x), Math.round(z)); pine(W, x, z, n + 1); }); forest(W);
  const bushes = W.BUSHES.map(([x, z], n) => { const g = new T.Group(); g.position.set(x, 1, z); const a = bush(W, g, n + 1); S.add(g); block(x, z); return { g, a, x, z, burn: 0 }; });
  W.ticks.push(dt => bushes.forEach(b => { if (!b.burn) return; b.burn += dt; const on = b.burn < 6; if (on) for (let n = dt * 34; n > 0; n--) if (Math.random() < n) W.flame(new T.Vector3(b.x + rnd(-.65, .65), 1.5 + rnd(0, .7), b.z + rnd(-.65, .65)), undefined, rnd(.2, .34)); if (b.burn < 10 && Math.random() < dt * 6) W.smoke(new T.Vector3(b.x + rnd(-.3, .3), 2.1, b.z + rnd(-.3, .3)), rnd(.3, .45)); b.g.scale.setScalar(on ? 1 - b.burn * .1 : Math.min(1, .4 + (b.burn - 6) * .02)); b.a.forEach((m, i) => m.material.color.set(on ? "#2a2521" : ["#4f9a38", "#50a13c", "#d9455f"][i])); if (b.burn > 36) b.burn = 0; }));
  acts.walk = { name: "Walk", say: "Out for a stroll", len: 2.5, goal: () => W.spot(), begin: () => W.clip(pick(["LookAround", "Idle"])) };
  acts.egg = { name: "Bounce egg", say: "Playing with the golden egg", len: 10.8, goal: () => W.spot(), begin: () => W.clip("EggPlay") };
  acts.fire = { name: "Burn a bush", say: "That bush looked at him funny", len: 5, goal: s => { s.b = pick(bushes.filter(b => !b.burn)) || bushes[0]; const d = Math.hypot(s.b.x, s.b.z); return [s.b.x - s.b.x / d * 3.6, s.b.z - s.b.z / d * 3.6]; }, begin: () => {},
    run: (dt, t, s) => { W.face(s.b.x, s.b.z, dt); if (t > .7) W.clip("Fire"); if (t > 1.5 && t < 3.1) { const m = W.mouth(), d = new T.Vector3(s.b.x, 1.7, s.b.z).sub(m).normalize().multiplyScalar(6); for (let i = 0; i < 3; i++) W.flame(m, d, .34); } if (t > 2 && !s.b.burn) s.b.burn = .01; if (t > 3.4) W.clip("Idle"); } };
  acts.drink = { name: "Drink", say: "Having a drink from the lake", len: 6, goal: s => { const a = rnd(1.2, 2.5); s.p = W.lakeAt(a, 3); return W.lakeAt(a, -1.1); }, begin: () => W.clip("Idle"),
    run: (dt, t, s) => { W.face(s.p[0], s.p[1], dt); const k = Math.min(1, t / 1.2, (6 - t) / 1); me.pitch = .3 * k; me.head = (.55 + Math.sin(t * 8) * .06) * k; if (k > .9 && Math.random() < .12) W.puff(W.mouth().setY(.6), new T.Vector3(rnd(-.8, .8), rnd(1, 1.8), rnd(-.8, .8)), .6, .12, .05, "#bfe4ff", 5); }, end: () => { me.pitch = me.head = 0; } };
  acts.rest = { name: "Rest", say: "Looking around", hidden: true, len: 4, begin: () => W.clip("LookAround") };
}
export function week2(W) { // cave and campfire; sleep 23:00-06:00, dance
  const { S, box, block, acts, me, rnd, pick, T, CAVE } = W, bed = new T.Vector3(CAVE.bed[0], 1, CAVE.bed[1]), fire = [1, 2];
  box(S, "#b98b4a", 3.4, .16, 3.2, bed.x, 1.08, bed.z); box(S, "#c89a58", 2.6, .12, 2.4, bed.x, 1.2, bed.z); 
  const glow = new T.PointLight("#ff8a3c", 0, 15, 1.5); glow.position.set(bed.x - .5, 4.3, bed.z - .6); S.add(glow); block(...fire); campfire(W, ...fire);
  const camp = new T.PointLight("#ff9a4a", 0, 16, 1.5); camp.position.set(fire[0], 2.4, fire[1]); S.add(camp); let asleep = false, next = 3;
  W.ticks.push((dt, time) => { const dark = W.lum() < .5; camp.intensity = dark ? 11 + 7 * (W.load || 0) + Math.sin(time * 11) * 2 + Math.sin(time * 7.3) * 2 : 0; const load = W.load || 0, burning = dark || load > .12; if (burning) { for (let n = dt * (dark ? 20 + 34 * load : 10 + 44 * load); n > 0; n--) if (Math.random() < n) { const x = rnd(-.32, .32), z = rnd(-.32, .32); W.flame(new T.Vector3(fire[0] + x, 1.28, fire[1] + z), new T.Vector3(-x * .8, 1.25, -z * .8), rnd(.22, .34) * (dark ? 1 + .75 * load : .75 + load)); } if (Math.random() < dt * 1.6) W.smoke(new T.Vector3(fire[0] + rnd(-.1, .1), 2.3, fire[1]), rnd(.14, .22)); if (Math.random() < dt * 2.2) W.puff(new T.Vector3(fire[0] + rnd(-.2, .2), 1.6, fire[1] + rnd(-.2, .2)), new T.Vector3(rnd(-.4, .5), rnd(1.4, 2.4), rnd(-.4, .4)), rnd(.7, 1.4), .035, .02, "#ffb347", .5, 0); } glow.intensity += ((asleep ? 9 + Math.sin(time * 1.5) * 3 : 5) - glow.intensity) * dt * 2;
    if (asleep && (next -= dt) < 0) { const n = 3 + Math.random() * 6 | 0, p = new T.Vector3(CAVE.x - 1.6 + rnd(-.6, .6), rnd(2.8, 4), CAVE.z1 + .7); for (let i = 0; i < n; i++) setTimeout(() => asleep && W.smoke(p, rnd(.2, .34)), i * 260); next = rnd(4, 14); } });
  acts.sleep = { name: "Sleep", say: "Asleep in his cave", hidden: true, len: 1e9, goal: () => [bed.x, bed.z], begin: s => { W.clip("Idle", .45); asleep = true; next = 2; if (!W.night()) s.len = 25; },
    run: (dt, t, s, time) => { me.x += (bed.x - me.x) * dt * 2; me.z += (bed.z - me.z) * dt * 2; W.face(bed.x + 1.2, bed.z + 6, dt); const k = Math.min(1, t / 2); me.sink = .7 * k + Math.sin(time * 1.4) * .025; me.head = .38 * k; if (s.len === undefined && !W.night()) s.len = t; }, end: () => { asleep = false; me.sink = me.head = 0; } };
  const wake = acts.sleep.end; for (const n of Object.keys(acts)) if (n !== "sleep") { const g = acts[n].goal; acts[n].goal = s => { if (asleep) wake(); return g ? g(s) : null; }; if (!g) acts[n].goal = () => { if (asleep) wake(); return null; }; }
  acts.dance = { name: "Dance", say: "Dancing by the campfire", len: 9, goal: () => { if (asleep) wake(); return [fire[0] + 2, fire[1] + 4]; }, begin: s => { s.y = me.yaw; }, run: (dt, t, s) => { W.clip(t % 4.8 < 2.4 ? "Hop" : "WingFlap", 1.25); me.yaw = t > 6.5 ? me.yaw + dt * 7 : s.y + Math.sin(t * 3.2) * .7; me.head = Math.sin(t * 6.4) * .16; }, end: () => { me.head = 0; } };
}
