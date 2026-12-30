// Natural fire, smoke, dust and drops (2026-12-28, the owner: "a little more natural"). Replaces the little cubes; same puff/flame/smoke calls as before.
// All of them are soft pictures facing the camera, drawn in one go; the shapes come from a small noise picture that streams through them.
import * as T from "three";
export function particles(S, rnd, pick, N = 300) {
  const n = 128, D = new Uint8Array(n * n * 4), h = (x, y, p, s) => { const q = Math.sin((x % p) * 127.1 + (y % p) * 311.7 + s * 74.7) * 43758.5; return q - Math.floor(q); }, e = v => v * v * (3 - 2 * v);
  const vn = (x, y, p, s) => { const i = Math.floor(x), k = Math.floor(y), u = e(x - i), w = e(y - k); return (h(i, k, p, s) * (1 - u) + h(i + 1, k, p, s) * u) * (1 - w) + (h(i, k + 1, p, s) * (1 - u) + h(i + 1, k + 1, p, s) * u) * w; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4; for (let c = 0; c < 2; c++) { let v = 0, a = .5, f = 4; for (let k = 0; k < 4; k++) { v += a * vn(x / n * f, y / n * f, f, c * 9 + k); a *= .52; f *= 2; } D[o + c] = 255 * Math.min(1, v * 1.04); } D[o + 3] = 255; }
  const tex = new T.DataTexture(D, n, n, T.RGBAFormat); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
  const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = (name, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(name, a); return a; };
  const A = at("at", 3), V = at("vel", 3), Q = at("q", 4), K = at("tint", 3), U = { map: { value: tex }, time: { value: 0 }, lum: { value: 1 } };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec3 at, vel, tint; attribute vec4 q; varying vec2 u; varying vec4 z; varying vec3 c;
      void main() { u = position.xy; z = q; c = tint; vec4 p = viewMatrix * vec4(at, 1.); vec2 up = vec2(0., 1.); float len = 1.;
        if (q.z < .5) { vec2 d = (viewMatrix * vec4(vel, 0.)).xy; float s = length(d); if (s > .05) up = d / s; len = 1.15 + min(s * .1, .55); } else { float a = q.w * 6.28 + q.y * 1.4 * (q.w - .5); up = vec2(sin(a), cos(a)); }
        p.xy += (vec2(up.y, -up.x) * position.x + up * position.y * len) * q.x; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec2 u; varying vec4 z; varying vec3 c; uniform sampler2D map; uniform float time, lum;
      void main() { float k = z.y, n, a, v; vec3 o; vec2 s = u * .5 + .5;
        if (z.z < .5) { // flame: tapers upwards, torn by the noise, white-yellow heart, red edges
          n = texture2D(map, s * vec2(.55, .4) + vec2(z.w, z.w * 1.7 - time * .75)).r * .65 + texture2D(map, s * vec2(1.1, .8) + vec2(z.w * 2.3, -time * 1.3)).g * .35;
          float r = length(vec2(u.x * (1.12 + .95 * max(u.y, 0.)), u.y)); v = (1. - r) * 1.45 + (n - .5) * 1.5 - k * .62; a = smoothstep(.06, .5, v) * smoothstep(1., .86, max(abs(u.x), abs(u.y))) * smoothstep(0., .08, k);
          float t = v * 1.05 + .22 - k * .55; o = mix(vec3(.62, .07, .01), vec3(.98, .33, .04), smoothstep(.05, .4, t)); o = mix(o, vec3(1., .72, .2), smoothstep(.35, .72, t)); o = mix(o, vec3(1., .95, .7), smoothstep(.72, 1.15, t)); gl_FragColor = vec4(o * a, a * .62); }
        else if (z.z < 1.5) { // smoke and dust: billows that thin out
          n = texture2D(map, s * .5 + vec2(z.w, z.w * 1.3 - time * .03)).r * .7 + texture2D(map, s * 1.1 + vec2(-z.w, time * .04)).g * .3; v = (1. - length(u)) * 1.35 + (n - .5) * 1.25;
          a = smoothstep(.08, .95, v) * smoothstep(0., .14, k) * pow(1. - k, 1.15) * .62 * smoothstep(1., .8, length(u)); o = c * (.62 + .6 * n) * (.24 + .8 * lum); gl_FragColor = vec4(o * a, a); }
        else { a = smoothstep(1., .35, length(u)) * (1. - k * k) * .85; o = c * (.3 + .7 * lum) + .25 * smoothstep(.5, .1, length(u - vec2(-.25, .3))) * lum; gl_FragColor = vec4(o * a, a); }
        if (a < .004) discard; }` });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2; S.add(mesh); const ps = Array.from({ length: N }, () => ({ life: 0 })), col = new T.Color(); let pi = 0;
  function puff(p, v, life, s0, s1, c, grav = 0, kind = s1 > s0 ? 1 : 2) { Object.assign(ps[pi], { p: p.clone(), v, life, max: life, s0, s1, g: grav, kind }); col.set(c).convertLinearToSRGB(); K.setXYZ(pi, col.r, col.g, col.b); Q.setZ(pi, kind); Q.setW(pi, Math.random()); K.needsUpdate = true; pi = (pi + 1) % N; }
  const flame = (p, d = new T.Vector3(0, 1.6, 0), s = .3) => puff(p, d.clone().add(new T.Vector3(rnd(-.3, .3), rnd(0, .5), rnd(-.3, .3))), rnd(.45, .9), s * rnd(.8, 1.25), .05, "#ff9a1f", 0, 0);
  const smoke = (p, s = .22) => puff(p, new T.Vector3(rnd(-.15, .3), rnd(.5, .9), rnd(-.05, .25)), rnd(2.8, 4.4), s, s * 3.6, pick(["#d2d2d2", "#b7bbc0", "#9ca1a7"]), 0, 1);
  function update(dt, time, lum) { U.time.value = time % 2000; U.lum.value = lum; ps.forEach((o, i) => { if (!(o.life > 0)) { if (o.on) { o.on = false; Q.setX(i, 0); } return; } o.on = true; o.life -= dt; o.p.addScaledVector(o.v, dt); o.v.y -= o.g * dt; if (o.kind === 1) { o.v.x += (.32 - o.v.x) * dt * .35; o.v.y *= 1 - dt * .12; } // the wind takes the smoke
      const k = Math.min(1, 1 - Math.max(0, o.life) / o.max), s = o.life <= 0 ? 0 : o.kind === 0 ? o.s0 * 2.3 * (.55 + .75 * Math.sin(Math.PI * Math.min(1, k * .85 + .12))) : o.kind === 1 ? (o.s0 + (o.s1 - o.s0) * Math.sqrt(k)) * 1.5 : Math.max(o.s0, o.s1) * 1.1; A.setXYZ(i, o.p.x, o.p.y, o.p.z); V.setXYZ(i, o.v.x, o.v.y, o.v.z); Q.setX(i, s); Q.setY(i, k); }); A.needsUpdate = V.needsUpdate = Q.needsUpdate = true; }
  return { puff, flame, smoke, ps, noiseTex: tex, update };
}
