// LittleRed's world as the living background of the tablet portal: tricks and speech asked for by the portal page. 2026-12-27, Claude.
export function tricks(W) { const { acts, me, T } = W; let o = null; const d = new T.Vector3();
  acts.trick = { name: "Trick", say: "Showing off", hidden: true, len: 1e9, goal: () => { if (me.sink > 0) acts.sleep.end(); return null; }, begin: s => { s.len = o.hold ? 90 : o.len; W.clip(o.clip); },
    run: (dt, t) => { const a = Math.atan2(W.cam.position.x - me.x, W.cam.position.z - me.z) + (o.clip === "Fire" ? .95 : 0); W.face(me.x + Math.sin(a) * 5, me.z + Math.cos(a) * 5, dt);
      if (o.clip === "Fire" && t > .9 && t < 2.1) { d.set(Math.sin(me.yaw), .06, Math.cos(me.yaw)).multiplyScalar(6); const m = W.mouth(); for (let i = 0; i < 3; i++) W.flame(m, d, .34); } }, end: () => { const f = o.done; o.done = null; f && f(); } };
  W.trick = (clip, hold, done) => { const c = W.clips()[clip]; if (!c) { done && done(); return; } if (W.flying) return W.flying.trick(clip, hold, done, c.getClip().duration); o = { clip, hold, done, len: c.getClip().duration }; W.begin("trick"); }; W.endTrick = () => { if (W.flying) return W.flying.endTrick(); if (W.doing() === "trick") W.finish(); }; }
//
// How it fits together: the portal page calls LRW.trick(clip, hold, done) in the world's frame. "hold" keeps the clip going until LRW.endTrick(),
// which is how he moves his mouth for as long as the voice speaks. Any other trick plays once and then calls done(), so lrd-acts.js knows he is
// free again. A trick works anywhere, also in his cave at night: he stops, turns to the camera, shows off, and then goes back to what the hour asks for.
// Fire is special: he turns a little to the side so the flames can be seen, and they come from his mouth between 0.9 and 2.1 seconds.
// Sounds for these tricks are made by lrd-acts.js on the portal page. The world's own tricks (walk, egg, burn, drink, dance) keep their own sounds.
// The world itself stays quiet and slow in the background: rests between tricks (calm mode), softer sound, 30 pictures a second, 20 when nobody has touched the tablet for 10 minutes, 10 while he sleeps.
