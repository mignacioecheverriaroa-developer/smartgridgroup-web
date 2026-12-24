/* =========================================================
   Smart Grid Group · escena 3D (WebGL nativo, sin librerías)
   Las mismas partículas forman tres figuras según el scroll:
     A. un árbol con raíces  ->  B. una red de 5 nodos  ->  C. el cubo del logo
   Uso: const s = SGScene.create(canvas); s.set(progreso 0..3); s.start(); s.stop();
   ========================================================= */
window.SGScene = (() => {
  'use strict';
  const TAU = Math.PI * 2;
  const DEEP = -5.2;          // altura (y) donde se forman la red y el cubo, bajo las raíces
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  // Azar con semilla: el árbol es siempre el mismo
  let seed = 20261;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.9;

  /* ---------- Vectores ---------- */
  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /* ---------- Figura A: árbol ---------- */
  function growTree() {
    const segs = [], tips = [];
    // dir: dirección, up: hacia dónde tiende (1 ramas, -1 raíces)
    const branch = (p, dir, len, rad, depth, dist, up, max) => {
      const steps = 7;
      let q = p, d = dir;
      for (let i = 0; i < steps; i++) {
        d = norm([d[0] + gauss() * 0.13, d[1] + gauss() * 0.1 + up * (depth > 1 ? 0.035 : 0.01), d[2] + gauss() * 0.13]);
        const n = add(q, d, len / steps);
        const r0 = rad * (1 - 0.35 * i / steps), r1 = rad * (1 - 0.35 * (i + 1) / steps);
        segs.push({ a: q, b: n, r0, r1, d0: dist + len * i / steps, d1: dist + len * (i + 1) / steps, root: up < 0 });
        q = n;
      }
      const end = dist + len;
      if (depth >= max) { tips.push({ p: q, d: end, root: up < 0 }); return; }
      const kids = depth === 0 ? 5 : (rnd() < 0.42 ? 3 : 2);
      const spin = rnd() * TAU;
      for (let k = 0; k < kids; k++) {
        const a = spin + k * TAU / kids + gauss() * 0.3;
        const side = norm(cross(d, [0.3, 0.2, 1]));
        const other = cross(d, side);
        const open = (up > 0 ? 0.62 : 0.8) + rnd() * 0.32;
        const nd = norm([0, 1, 2].map((i) => d[i] + (side[i] * Math.cos(a) + other[i] * Math.sin(a)) * open));
        branch(q, nd, len * (up > 0 ? 0.68 + rnd() * 0.15 : 0.72 + rnd() * 0.15), rad * 0.6, depth + 1, end, up, max);
      }
    };
    branch([0, 0, 0], [0.04, 1, 0], 1.3, 0.17, 0, 0, 1, 6);
    // Raíces: salen abiertas desde la base
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + gauss() * 0.25;
      branch([Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12], norm([Math.cos(a) * 0.9, -0.55 - rnd() * 0.7, Math.sin(a) * 0.9]), 1.15, 0.09, 1, 0, -1, 5);
    }
    return { segs, tips };
  }

  // Elige un elemento con probabilidad proporcional a su peso
  function picker(list, weight) {
    const acc = []; let sum = 0;
    for (const it of list) acc.push(sum += weight(it));
    return () => { const v = rnd() * sum; let lo = 0, hi = acc.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; acc[m] < v ? lo = m + 1 : hi = m; } return list[lo]; };
  }

  /* ---------- Figura B: 5 nodos iguales ---------- */
  const NODES = Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + i * TAU / 5;
    return [Math.cos(a) * 3.15, DEEP - Math.sin(a) * 2.35, Math.sin(i * 2.4) * 1.1];
  });
  const LINKS = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) LINKS.push([i, j]);

  /* ---------- Figura C: cubo isométrico del logo ---------- */
  const iso = (x, y, z) => {           // coordenadas del cubo (-1..1) giradas a vista isométrica
    const c = Math.SQRT1_2, X = (x - z) * c, Z = (x + z) * c;
    const s = 1 / Math.sqrt(3), k = Math.sqrt(2 / 3), S = 1.75;
    return [X * S, (y * k - Z * s) * S + DEEP, (y * s + Z * k) * S];
  };
  const EDGES = [[[-1,1,-1],[1,1,-1]],[[1,1,-1],[1,1,1]],[[1,1,1],[-1,1,1]],[[-1,1,1],[-1,1,-1]],[[-1,1,1],[-1,-1,1]],[[1,1,1],[1,-1,1]],[[1,1,-1],[1,-1,-1]],[[-1,-1,1],[1,-1,1]],[[1,-1,1],[1,-1,-1]]];

  // Calcula las partículas por tandas cortas para no bloquear la página
  const breathe = () => new Promise((r) => setTimeout(r));
  async function build(N) {
    seed = 20261;
    const { segs, tips } = growTree();
    await breathe();
    const maxD = Math.max(...tips.filter((t) => !t.root).map((t) => t.d));
    const maxR = Math.max(...tips.filter((t) => t.root).map((t) => t.d));
    const wood = picker(segs.filter((s) => !s.root), (s) => Math.pow(s.r0, 1.15));
    const root = picker(segs.filter((s) => s.root), (s) => Math.pow(s.r0, 0.6));
    const tip = picker(tips.filter((t) => !t.root), () => 1);
    const S = 15, data = new Float32Array(N * S);

    const onSeg = (s, sg) => {
      const t = rnd(), r = mix(s.r0, s.r1, t), a = rnd() * TAU;
      const p = add(s.a, [s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]], t);
      return [[p[0] + Math.cos(a) * r, p[1] + gauss() * 0.02, p[2] + Math.sin(a) * r], sg * mix(s.d0, s.d1, t)];
    };

    let t0 = performance.now();
    for (let i = 0; i < N; i++) {
      if (i % 400 === 0 && performance.now() - t0 > 8) { await breathe(); t0 = performance.now(); }
      // A: árbol
      const u = rnd(); let A, dist, kind;
      if (u < 0.36) { [A, dist] = onSeg(wood(), 1); dist /= maxD; kind = 0; }
      else if (u < 0.74) { const t = tip(), k = 0.21; A = add(t.p, [gauss() * k, gauss() * k * 0.8, gauss() * k]); dist = t.d / maxD; kind = 1; }
      else if (u < 0.955) { [A, dist] = onSeg(root(), 1); dist /= maxR; kind = 2; }
      else { A = [gauss() * 8, rnd() * 6.5 - 0.1, gauss() * 5]; dist = rnd(); kind = 3; }

      // B: red
      let B, bk, bt = 0; const v = rnd();
      if (v < 0.42) {
        const n = NODES[i % 5], d = norm([gauss(), gauss(), gauss()]), shell = rnd() < 0.55;
        const r = shell ? 0.62 : Math.pow(rnd(), 0.8) * 0.3; B = add(n, d, r); bk = shell ? 0 : 1;
      } else if (v < 0.86) {
        const [p, q] = LINKS[(rnd() * 10) | 0]; bt = rnd(); const a = NODES[p], b = NODES[q], arc = Math.sin(bt * Math.PI) * 0.55;
        const c = (p + q) % 2 ? 1 : -1;
        B = [mix(a[0], b[0], bt) + gauss() * 0.014, mix(a[1], b[1], bt) + arc * 0.4 * c + gauss() * 0.014, mix(a[2], b[2], bt) + arc * c]; bk = 2;
      } else { B = [gauss() * 7, DEEP + gauss() * 4.4, gauss() * 5]; bk = 3; }

      // C: cubo
      let C, ck; const w = rnd();
      if (w < 0.36) { const e = EDGES[(rnd() * 9) | 0], t = rnd(); C = iso(...[0, 1, 2].map((k) => mix(e[0][k], e[1][k], t) + gauss() * 0.012)); ck = 0; }
      else if (w < 0.9) { const f = (rnd() * 3) | 0, q = 0.95, a = Math.round((rnd() * 2 - 1) * 9) / 9 * q, b = Math.round((rnd() * 2 - 1) * 9) / 9 * q, along = (rnd() * 2 - 1) * q;
        const g = rnd() < 0.5 ? [a, along] : [along, b];        // retícula sobre cada cara
        C = iso(...(f === 0 ? [g[0], 1, g[1]] : f === 1 ? [g[0], g[1], 1] : [1, g[1], g[0]])); ck = 1 + f; }
      else { C = [gauss() * 7, DEEP + gauss() * 4.4, gauss() * 5]; ck = 4; }

      data.set([...A, ...B, ...C, dist, kind, bk, bt, ck, rnd()], i * S);
    }
    return { data, stride: S };
  }

  /* ---------- Shaders ---------- */
  const VERT = `
  precision highp float;
  attribute vec3 aA, aB, aC; attribute vec3 aK; attribute vec3 aL;
  uniform mat4 uView, uProj; uniform float uT, uP, uGrow, uMirror, uPx, uSpin, uFocus; uniform vec2 uShift, uMouse;
  varying vec3 vC; varying float vA;
  const vec3 AMBER = vec3(1.0, .70, .34), LEAF = vec3(.10, .86, .58), CYAN = vec3(.10, .74, .92), WHITE = vec3(.92, 1.0, .96);
  float ease(float a, float b, float x){ float t = clamp((x-a)/(b-a), 0., 1.); return t*t*(3.-2.*t); }
  vec3 spinY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x*c + p.z*s, p.y, p.z*c - p.x*s); }
  void main(){
    float dist = aK.x, kind = aK.y, bk = aK.z, bt = aL.x, ck = aL.y, seed = aL.z;
    float d1 = seed * .34, m1 = ease(1.12 + d1, 1.56 + d1, uP), m2 = ease(2.1 + d1, 2.55 + d1, uP);

    // --- A: árbol con viento y savia que sube
    vec3 a = aA; float leaf = step(.5, kind) * step(kind, 1.5), root = step(1.5, kind) * step(kind, 2.5), dust = step(2.5, kind);
    float wind = dist * dist * (1. - root) * (1. - dust);
    a.x += (sin(uT * .7 + a.y * .6) * .07 + sin(uT * 1.9 + seed * 40.) * .025) * wind;
    a.z += cos(uT * .55 + a.x * .5) * .06 * wind;
    a += dust * vec3(sin(uT * .22 + seed * 60.), sin(uT * .3 + seed * 90.) * .5, cos(uT * .18 + seed * 30.)) * .5;
    float w = fract((root > .5 ? 1. - dist : 1. + dist) * .5 - uT * .12 + floor(seed * 3.) * .045);
    float sap = pow(w, 14.) + pow(1. - w, 40.);
    vec3 cA = mix(mix(AMBER * .8, LEAF, dist * .75), mix(LEAF, CYAN, clamp(a.y / 4.4 - .3 + seed * .35, 0., 1.)), leaf);
    cA = mix(cA, AMBER, leaf * step(.93, seed)); cA = mix(cA, mix(AMBER, LEAF, dist), root); cA = mix(cA, AMBER, dust);
    float iA = mix(.8, .5, leaf) + sap * 1.5; iA = mix(iA, .10 + .7 * ease(.2, 1., uP) + sap * 1.6, root);
    iA = mix(iA, .5 + .5 * sin(uT * 1.4 + seed * 70.), dust);
    float grown = dust > .5 ? ease(.7, 1.2, uGrow) : ease(dist - .02, dist + .12, uGrow);
    iA *= grown;
    if (leaf > .5) a = mix(a * vec3(.9, .94, .9), a, grown);

    // --- B: red de cinco nodos
    vec3 b = aB; float link = step(1.5, bk) * step(bk, 2.5), bd = step(2.5, bk), core = step(.5, bk) * step(bk, 1.5);
    b += bd * vec3(sin(uT * .2 + seed * 60.), cos(uT * .24 + seed * 90.), 0.) * .5;
    float pw = fract(bt - uT * .22 + floor(seed * 4.) * .25), pulse = pow(pw, 22.);
    vec3 cB = mix(mix(LEAF, CYAN, seed), WHITE, core * .5); cB = mix(cB, mix(CYAN * .8, AMBER, clamp(pulse * 2., 0., 1.)), link); cB = mix(cB, LEAF * .7, bd);
    float iB = .42 + core * .5; iB = mix(iB, .22 + pulse * 2.4, link); iB = mix(iB, .3, bd);

    // --- C: cubo del logo
    vec3 c = aC; float edge = step(ck, .5), cd = step(3.5, ck);
    c += cd * vec3(sin(uT * .2 + seed * 60.), cos(uT * .24 + seed * 90.), 0.) * .5;
    float scan = pow(fract((c.y - c.x * .5) * .18 - uT * .16), 12.);
    vec3 cC = ck < 1.5 ? LEAF : (ck < 2.5 ? mix(LEAF, CYAN, .55) : CYAN * .8); cC = mix(cC, WHITE, edge * .55); cC = mix(cC, LEAF * .7, cd);
    float iC = mix(.34 + scan * .9, .95, edge); iC = mix(iC, .3, cd);

    // --- Transición entre figuras: las partículas viajan en remolino
    vec3 p = mix(a, b, m1); float f1 = sin(m1 * 3.14159);
    p = mix(p, c, m2); float f = f1 + sin(m2 * 3.14159);
    p += f * vec3(sin(seed * 91. + uT * .5 + p.y), sin(seed * 57. + p.x * .9), cos(seed * 73. + uT * .4 + p.y)) * vec3(1.1, .5, 1.1);
    vec3 col = mix(mix(cA, cB, m1), cC, m2); float I = mix(mix(iA, iB, m1), iC, m2) * (1. - f * .35);

    p = spinY(p, uSpin);
    if (uMirror > .5) {                       // reflejo en el agua, solo del árbol
      if (kind > 1.5 || m1 > 0.) I = 0.;
      p.y = -p.y; p.x += sin(p.y * 5. + uT * 1.3) * .05 * (1. - p.y * .5);
      I *= .30 * exp(p.y * .28) * (1. - ease(.05, .6, uP));
    }
    vec4 mv = uView * vec4(p, 1.); vec4 clip = uProj * mv;
    vec2 ndc = clip.xy / clip.w, dm = ndc - (uMouse - uShift); float push = exp(-dot(dm, dm) * 26.);
    clip.xy += normalize(dm + 1e-4) * push * .035 * clip.w; I += push * .18;
    clip.xy += uShift * clip.w;
    gl_Position = clip;
    // Profundidad de campo: lejos del foco, más grande y más tenue
    float z = -mv.z, blur = clamp(abs(z - uFocus) / uFocus - .16, 0., 1.);
    float big = 1. + 1.3 * step(.965, seed);
    gl_PointSize = clamp(uPx * big * (1. + blur * 4.) / z, 1., 90.);
    vA = I / (1. + blur * 7.) * step(.4, z); vC = col;
  }`;
  const FRAG = `
  precision mediump float; varying vec3 vC; varying float vA;
  void main(){
    float r = length(gl_PointCoord - .5) * 2.; if (r > 1. || vA < .004) discard;
    float g = exp(-r * r * 4.5) - .011; float hot = exp(-r * r * 22.);
    gl_FragColor = vec4((vC * g + hot * .35 * (vC + .4)) * vA, 0.);   // alfa 0: la luz se suma al fondo
  }`;

  /* ---------- Matrices (columna mayor) ---------- */
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const look = (e, c) => { const z = norm(add(e, c, -1)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); const d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]); };

  function create(canvas, { onFrame } = {}) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const small = innerWidth < 768;
    let count = small ? 17000 : 40000;
    let data = null, stride = 0, wanted = false, after = null;
    const F = 4;
    let U, W = 0, H = 0, raf = 0, last = 0, time = 0, grow = 0, target = 0, p = 0, slow = 0, dpr = 1;
    const mouse = [9, 9], par = [0, 0], parT = [0, 0];

    function setup() {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      ['aA', 'aB', 'aC', 'aK', 'aL'].forEach((n, i) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, stride * F, i * 3 * F); });
      U = {}; for (const n of ['uView', 'uProj', 'uT', 'uP', 'uGrow', 'uMirror', 'uPx', 'uSpin', 'uFocus', 'uShift', 'uMouse']) U[n] = gl.getUniformLocation(prog, n);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
    }
    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75) * (slow > 1 ? 0.7 : 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function draw(dt) {
      time += dt; grow = Math.min(1.3, grow + dt * 0.42); p += (target - p) * (1 - Math.exp(-dt * 7));
      par[0] += (parT[0] - par[0]) * Math.min(1, dt * 3); par[1] += (parT[1] - par[1]) * Math.min(1, dt * 3);
      const asp = W / H, tall = asp < 0.9;
      const down = smooth(0, 1, p), net = smooth(1.1, 2, p), cube = smooth(2.1, 3, p);
      // Recorrido de la cámara: árbol -> raíces -> red -> cubo
      const zoom = tall ? clamp(0.95 / asp, 1, 1.7) : 1;       // en pantallas altas, la cámara se aleja
      const lookY = mix(mix(tall ? 1.5 : 2.2, -1.9, down), DEEP, net);
      const eyeY = mix(mix(1.15, -1.6, down), DEEP + 0.4, net);
      const dist = mix(mix(mix(9.2, 8.2, down), 11, net), 9.6, cube) * (tall ? mix(zoom, clamp(1.02 / asp, 1.2, 2.2), net) : 1);
      const eye = [par[0] * 0.9, eyeY - par[1] * 0.45, dist];
      const V = look(eye, [0, lookY, 0]), P = persp(0.72, asp, 0.1, 60);
      const shift = tall ? [0, mix(mix(0.34, 0.26, down), 0.34, net)] : [mix(mix(0.42, 0.36, down), 0.38, net), 0];
      const spin = mix(Math.sin(time * 0.12) * 0.25 + p * 0.5, Math.sin(time * 0.25) * 0.28, net) * (1 - cube) + Math.sin(time * 0.35) * 0.16 * cube;

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix4fv(U.uView, false, V); gl.uniformMatrix4fv(U.uProj, false, P);
      gl.uniform1f(U.uT, time); gl.uniform1f(U.uP, p); gl.uniform1f(U.uGrow, grow); gl.uniform1f(U.uSpin, spin); gl.uniform1f(U.uFocus, dist);
      gl.uniform1f(U.uPx, canvas.height * (small ? 0.062 : 0.05)); gl.uniform2fv(U.uShift, shift); gl.uniform2fv(U.uMouse, mouse);
      gl.uniform1f(U.uMirror, 0); gl.drawArrays(gl.POINTS, 0, count);
      if (p < 0.6) { gl.uniform1f(U.uMirror, 1); gl.drawArrays(gl.POINTS, 0, count >> 1); }

      if (onFrame) {
        // Posición en pantalla de cada nodo, para las etiquetas HTML
        const c = Math.cos(spin), s = Math.sin(spin);
        const pts = NODES.map(([x, y, z]) => {
          const q = [x * c + z * s, y, z * c - x * s];
          const v = [0, 1, 2].map((r) => V[r] * q[0] + V[4 + r] * q[1] + V[8 + r] * q[2] + V[12 + r]);
          return [(P[0] * v[0] / -v[2] + shift[0] + 1) / 2 * W, (1 - (P[5] * v[1] / -v[2] + shift[1])) / 2 * H];
        });
        onFrame(p, pts, down, 0.72 * P[5] / dist * H / 2);     // último dato: radio del nodo en píxeles
      }
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      const raw = last ? (now - last) / 1000 : 0.016; last = now;
      // Si el equipo no alcanza, baja partículas y resolución
      if (raw > 0.034 && raw < 0.5) { if (++slow % 40 === 0 && count > 9000) { count = Math.round(count * 0.65); resize(); } }
      draw(Math.min(raw, 0.05));
    }
    const onMove = (e) => { if (e.pointerType === 'touch') return; const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2; mouse[0] = x; mouse[1] = y; parT[0] = x; parT[1] = y; };
    addEventListener('pointermove', onMove, { passive: true });
    new ResizeObserver(resize).observe(canvas);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); const w = wanted; api.stop(); wanted = w; });
    canvas.addEventListener('webglcontextrestored', () => { setup(); resize(); if (wanted) api.start(); });

    const api = {
      set(v) { target = v; },
      start() { wanted = true; if (data && !raf) { last = 0; raf = requestAnimationFrame(loop); } },
      stop() { wanted = false; cancelAnimationFrame(raf); raf = 0; },
      still(v = 0) { if (!data) { after = v; return; } p = target = v; grow = 1.3; if (!time) time = 4; draw(0); }   // un solo cuadro (sin movimiento)
    };
    build(count).then((r) => {
      data = r.data; stride = r.stride; setup(); resize();
      if (after !== null) api.still(after); else if (wanted) api.start();
    });
    return api;
  }
  return { create };
})();
