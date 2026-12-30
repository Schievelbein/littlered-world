// Clouds (week 3, 2026-12-28, Claude): soft natural clouds that drift with the wind, change shape slowly and take the colors of the hour.
// Each cloud is one flat picture that always faces the camera, painted once at start from a heap of lit balls. Cheap: about 20 pictures, no shadows cast.
export function clouds(W) {
  const { T, S, hash } = W, TW = 352, TH = 176, KINDS = 4, sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + rand() * (b - a);
  const vn = (x, y) => { const i = Math.floor(x), k = Math.floor(y), u = sm(0, 1, x - i), w = sm(0, 1, y - k); return (hash(i, k) * (1 - u) + hash(i + 1, k) * u) * (1 - w) + (hash(i, k + 1) * (1 - u) + hash(i + 1, k + 1) * u) * w; };
  const fbm = (x, y) => vn(x, y) * .5 + vn(x * 2.1 + 9, y * 2.1) * .27 + vn(x * 4.3, y * 4.3 + 5) * .15 + vn(x * 8.7 + 3, y * 8.7) * .08;
  // paint one kind: red = how much light falls there, alpha = how thick it is
  function paint(kind) { const balls = [], heaps = 3 + kind % 3; // x 0..2, y 0..1 (up)
    for (let i = 0; i < 9; i++) { const x = .34 + i * .165, e = 1 - Math.pow(Math.abs(x - 1) / .8, 2); balls.push([x, .27 + R(-.02, .02), .09 + .09 * e]); }
    for (let h = 0; h < heaps; h++) { const cx = R(.6, 1.4), top = R(.45, .72) * (1 - .45 * Math.abs(cx - 1)); for (let j = 0; j < 5; j++) { const f = j / 4; balls.push([cx + R(-.16, .16) * (1.2 - f), .3 + (top - .3) * f, .19 - .085 * f + R(-.02, .02)]); } }
    for (const b of balls.slice()) for (let k = 0; k < 4; k++) { const a = R(-.35, 3.5), q = R(.75, 1.05); balls.push([b[0] + Math.cos(a) * b[2] * q, b[1] + Math.sin(a) * b[2] * q * .9, b[2] * R(.3, .55)]); } // small billows on the big ones
    const n = TW * TH, D = new Float32Array(n), Z = new Float32Array(n), out = new Uint8Array(n * 4);
    for (let j = 0, p = 0; j < TH; j++) for (let i = 0; i < TW; i++, p++) { const f = fbm(i / 34 + kind * 31, j / 34), f2 = fbm(i / 13 + 50, j / 13 + kind * 17), x = i / TW * 2 + (f - .5) * .07 + (f2 - .5) * .035, y = j / TH + (f2 - .5) * .035 + (f - .5) * .05; let z = 0, d = 0;
      for (const b of balls) { const q = 1 - ((x - b[0]) ** 2 + (y - b[1]) ** 2) / (b[2] * b[2] * 1.5); if (q > 0) { d += q * q; const s = b[2] * Math.sqrt(q); z += s ** 6; } } D[p] = d * sm(.13, .33, y + (f - .5) * .12); Z[p] = Math.pow(z, 1 / 6) + f2 * .02; }
    for (let j = 0, p = 0; j < TH; j++) for (let i = 0; i < TW; i++, p++) { const at = (a, b) => Z[Math.min(TH - 1, Math.max(0, j + b)) * TW + Math.min(TW - 1, Math.max(0, i + a))], gx = (at(4, 0) - at(-4, 0)) * 11, gy = (at(0, 4) - at(0, -4)) * 11, l = 1 / Math.hypot(gx, gy, 1);
      const lamb = Math.max(0, (.45 * gx * -1 - .78 * gy + .44) * l), y = j / TH, body = .3 + .5 * lamb + .42 * sm(.18, .62, y), edgeSoft = 1 - sm(0, .55, D[p]); // sun from the upper right, darker belly, bright thin rims
      const frame = sm(0, .08, i / TW) * sm(0, .08, 1 - i / TW) * sm(0, .08, y) * sm(0, .06, 1 - y);
      out[p * 4] = 255 * Math.min(1, body + edgeSoft * .16); out[p * 4 + 1] = out[p * 4]; out[p * 4 + 2] = out[p * 4]; out[p * 4 + 3] = 255 * sm(.03, 1.15, D[p]) * frame * .96; }
    const t = new T.DataTexture(out, TW, TH, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
  const maps = Array.from({ length: KINDS }, (_, k) => paint(k)), shared = { lit: { value: new T.Color() }, shade: { value: new T.Color() }, haze: { value: new T.Color() }, time: { value: 0 } }, quad = new T.PlaneGeometry(1, 1);
  const make = (map, hazy) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...shared, map: { value: map }, op: { value: 1 }, far: { value: hazy }, ph: { value: R(0, 9) } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 u; uniform sampler2D map; uniform vec3 lit, shade, haze; uniform float op, far, time, ph; void main(){ vec2 w = u + .011 * vec2(sin(u.y * 13. + time * .11 + ph), cos(u.x * 15. - time * .09 + ph)) + .005 * vec2(cos(u.x * 31. + time * .17), sin(u.y * 27. - time * .15 + ph)); vec4 t = texture2D(map, w); if (t.a * op < .004) discard; gl_FragColor = vec4(mix(mix(shade, lit, smoothstep(.22, .95, t.r)), haze, far), t.a * op);\n#include <colorspace_fragment>\n}" });
  // [how many, z from, z to, y from, y to, width from, width to, wind, haze, strongest]
  const LAYERS = [[5, -96, -80, 15, 24, 30, 46, .3, .25, .95], [7, -56, -44, 7.8, 13, 15, 25, .4, .06, .97], [2, -34, -26, 9.5, 11.5, 8, 11, .5, .02, .9], [5, 46, 90, 13, 26, 18, 34, .4, .16, .9]], span = 84, list = [];
  LAYERS.forEach(([n, z0, z1, y0, y1, w0, w1, wind, hazy, strong]) => { for (let i = 0; i < n; i++) { const w = R(w0, w1), m = new T.Mesh(quad, make(maps[(list.length * 3 + i) % KINDS], hazy)); m.scale.set(w * (list.length % 2 ? -1 : 1), w * R(.42, .54), 1); m.material.side = T.DoubleSide; m.renderOrder = 1; m.position.set(-span + (i + R(.15, .85)) / n * span * 2, R(y0, y1), R(z0, z1)); S.add(m); list.push({ m, wind: wind * R(.85, 1.15), strong, ph: R(0, 6.28), y: m.position.y }); } });
  // morning mist: long flat banks at the foot of the mountains, 5:00 to 9:00
  const mist = [[-30, 2.2, -54, 62], [22, 2.9, -55, 70], [-4, 1.6, -47, 54]].map(([x, y, z, w], i) => { const m = new T.Mesh(quad, make(maps[i], .55)); m.scale.set(w, 9, 1); m.position.set(x, y + 1.6, z); m.renderOrder = 1; S.add(m); return { m, x, ph: i * 2 }; });
  const white = new T.Color("#ffffff"), c = new T.Color(), v = new T.Vector3();
  W.ticks.push((dt, time) => { const lum = W.lum(), h = W.hour(), low = sm(.35, .7, lum) * (1 - sm(.82, 1, lum)) * (1 - (W.gloom || 0)); shared.time.value = time;
    shared.lit.value.copy(W.sun.color).lerp(white, .1 + .75 * Math.max(W.gloom || 0, sm(.7, .95, lum))).multiplyScalar(.1 + .98 * lum + low * .25); c.set(low > .3 ? "#8d7a96" : "#7d95b3").multiplyScalar(.12 + .8 * lum); shared.shade.value.copy(W.sky).multiplyScalar(.6).lerp(c, .65); shared.haze.value.copy(W.sky); if (W.gloom) { shared.lit.value.lerp(W.sky, W.gloom * .45); shared.shade.value.multiplyScalar(1 - W.gloom * .22); }
    const gl = W.gloom || 0, some = Math.min(1, .62 + .38 * sm(.2, .6, lum) + gl * .4); // a few less at night, so the stars show
    for (const o of list) { const p = o.m.position; p.x += o.wind * dt; if (p.x > span) p.x -= span * 2; p.y = o.y + Math.sin(time * .06 + o.ph) * .35; const near = v.copy(p).distanceTo(W.cam.position), come = .5 + .5 * Math.sin(time * .008 + o.ph); // clouds slowly gather and thin out
      o.m.material.uniforms.op.value = o.strong * some * (.45 + .55 * Math.max(come, gl)) * sm(0, 14, span - Math.abs(p.x)) * sm(7, 20, near); o.m.visible = o.m.material.uniforms.op.value > .01; o.m.quaternion.copy(W.cam.quaternion); }
    const fog = sm(4.5, 6.2, h) * (1 - sm(7.8, 9.2, h)); for (const o of mist) { o.m.visible = fog > .01; if (!o.m.visible) continue; o.m.material.uniforms.op.value = fog * .5; o.m.position.x = o.x + Math.sin(time * .02 + o.ph) * 6; o.m.quaternion.copy(W.cam.quaternion); }
    W.cloudShade.time.value = time * .4; W.cloudShade.amount.value = .3 * sm(.6, 1, lum) * (1 - gl); });
}
