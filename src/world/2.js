      k.add(lathe([[0.1, 0.04], [r * 0.86, 0], [r, 0.07], [r * 0.9, 0.2], [r * 0.4, t * 0.66], [0.02, t]], 9), P.pine, { p: [0, h, 0], ao: 0.42, r: [0, h, 0] });
      k.add(lathe([[r * 0.62, 0.3], [r * 0.74, 0.33], [r * 0.62, 0.47], [r * 0.32, t * 0.8], [0.01, t + 0.07]], 9), P.snow, { p: [0, h, 0], ao: 0.12, r: [0, h, 0] });
    }
  });
  const logUp = (k, P, x, z, h, r, y = 0, shade = 0) => {
    const c = shade ? mix(P.wood, P.woodDark, shade) : P.wood;
    k.add(lathe([[r, 0], [r * 1.02, h - 0.24], [r * 0.62, h - 0.05], [0, h]], 8), c, { p: [x, y, z], ao: 0.32 });
    k.add(lathe([[r * 1.04, h - 0.21], [r * 0.98, h - 0.1], [r * 0.56, h + 0.05], [0, h + 0.09]], 8), P.snow, { p: [x, y, z], ao: 0 });
  };
  const mound = (k, P, x, z, r, h, y = 0, sq = 1) => k.add(dome(1, 24, 7), P.snow, { p: [x, y - 0.06, z], s: [r, h, r * sq], ao: 0.1 });
  const rock = (k, P, x, z, s, seed, y = 0) => {
    const g = new THREE.IcosahedronGeometry(1, 1), A = g.attributes.position, v = new THREE.Vector3(), w = q => 1 + 0.14 * sin(q.x * 3.1 + seed) + 0.12 * sin(q.z * 4.3 + seed * 2) + 0.08 * sin(q.y * 5 + seed);
    for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i); v.multiplyScalar(w(v)); A.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); const a = col(P.rock), b = col(P.snow); k.add(g, snowTop(a, b, 0.62), { p: [x, y + s * 0.2, z], s: [s, s * 0.7, s * 0.85], r: [0, seed, 0], ao: 0.3 });
  };
  const barrel = (k, P, x, z, s = 1, tint) => k.at([x, 0, z], [0, x * 3, 0], s, () => {
    k.add(lathe([[0, 0], [0.27, 0.01], [0.33, 0.3], [0.33, 0.46], [0.27, 0.76], [0.22, 0.76], [0.21, 0.7], [0, 0.7]], 12), tint || P.wood);
    for (const y of [0.16, 0.6]) k.add(ring(0.3, 0.028, 4, 14), P.metal2, { p: [0, y, 0], r: [PI / 2, 0, 0] });
  });
  const crate = (k, P, x, z, s, turn = 0, y = 0) => k.at([x, y, z], [0, turn, 0], s, () => {
    k.add(rbox(0.66, 0.5, 0.66, 0.04), P.wood, { p: [0, 0.27, 0] }); for (const q of [0.08, 0.46]) k.add(rbox(0.72, 0.1, 0.72, 0.03), P.woodPale, { p: [0, q, 0] });
  });
  const lantern = (k, lit, P, x, z, h = 1.9, y = 0) => {
    k.add(cyl(0.055, 0.075, h, 7), P.woodDark, { p: [x, y + h / 2, z] }); k.add(caps(0.035, 0.32, 2, 6), P.woodDark, { p: [x + 0.16, y + h - 0.06, z], r: [0, 0, PI / 2] });
    k.add(cyl(0.05, 0.15, 0.1, 8), P.metal2, { p: [x + 0.32, y + h - 0.17, z] }); k.add(cyl(0.12, 0.09, 0.05, 8), P.metal2, { p: [x + 0.32, y + h - 0.45, z] });
    lit.add(caps(0.1, 0.08, 2, 8), P.glow, { p: [x + 0.32, y + h - 0.31, z], ao: 0 });
  };
  const flags = (k, P, a, b, n, sag = 0.3) => {
    const cs = [P.main, P.yellow, P.second, P.cream], pts = [], at = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)];
    for (let i = 0; i <= 6; i++) pts.push(at(i / 6)); k.add(tube(pts, 0.018, 12, 4), P.cream, { ao: 0 });
    const turn = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    for (let i = 0; i < n; i++) k.add(plate(s => { s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.lineTo(0, -0.3); }, 0.02, 0.012, 2), cs[i % 4], { p: at((i + 0.5) / n), r: [0.12, turn, 0], ao: 0 });
  };
  const hullPlate = (L, W, H) => { // open boat hull, outer skin and inner skin
    const g = new THREE.BufferGeometry(), pos = [], idx = [], N = 14, M = 9, R = M + 1, half = (N + 1) * R;
    for (const q of [1, 0.94]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N * 2 - 1, w = Math.pow(max(0, 1 - Math.pow(abs(u), 2.6)), 0.62), a = j / M * PI, sheer = 0.22 * u * u * H; pos.push(q * u * L / 2 * (0.86 + 0.14 * abs(cos(a))), H + sheer - q * sin(a) * H * (0.35 + 0.65 * w), -q * cos(a) * W / 2 * w * (1 - 0.18 * sin(a))); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * R + j, b = a + R, c = a + half, d = b + half; idx.push(a, b, a + 1, b, b + 1, a + 1, c, c + 1, d, d, c + 1, d + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };

  /* ---------- Fish ---------- */
  // Body: ringed tube with a profile. Local +z is the nose, belly rests on y = 0.
  const FISHY = {
    salmon:  { fat: 1.27, w: 0.88, r: [[0, 0.16], [0.05, 0.46], [0.14, 0.75], [0.28, 0.96], [0.42, 1], [0.58, 0.93], [0.74, 0.66], [0.88, 0.37], [1, 0.25]] },
    tuna:    { fat: 1.22, w: 0.86, r: [[0, 0.1], [0.05, 0.4], [0.15, 0.73], [0.3, 0.97], [0.42, 1], [0.58, 0.9], [0.74, 0.56], [0.88, 0.25], [1, 0.14]] },
    glacier: { fat: 1.14, w: 0.82, r: [[0, 0.26], [0.04, 0.56], [0.12, 0.84], [0.26, 0.98], [0.4, 1], [0.56, 0.88], [0.72, 0.6], [0.88, 0.31], [1, 0.19]] },
    gold:    { fat: 1.27, w: 0.92, r: [[0, 0.18], [0.05, 0.5], [0.15, 0.8], [0.3, 0.97], [0.42, 1], [0.58, 0.9], [0.74, 0.62], [0.88, 0.35], [1, 0.24]] }
  };
  const girth = kind => FJ.FISH[kind].girth * FISHY[kind].fat; // drawn a good deal rounder than the sim thinks
  const BODY = 0.82; // share of the length that is body; the rest is tail fin
  const fishAt = (kind, z, out) => { // half width, half height and middle of the section at local z
    const F = FJ.FISH[kind], D = FISHY[kind], u = clamp((F.len / 2 - z) / (BODY * F.len), 0, 1), r = (D.fn || (D.fn = spline(D.r)))(u) * F.girth * D.fat;
    out.w = r * D.w; out.h = r; out.y = F.girth * D.fat * (0.93 + 0.2 * ss(0.62, 1, u) - 0.06 * ss(0.12, 0, u)); return out;
  };
  const fishGeo = kind => {
    const F = FJ.FISH[kind], K = SKIN[kind], G = girth(kind), L = F.len, k = new Kit(), N = 24, M = 20, o = {}, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const u = Math.pow(i / N, 1.25), z = L / 2 - u * BODY * L; fishAt(kind, z, o); const f = i === 0 ? 0.02 : 1;
      for (let j = 0; j < M; j++) { const a = j / M * TAU, c = cos(a), s = sin(a); pos.push(s * o.w * f, o.y + c * o.h * f * (c < 0 ? 0.93 : 1), z); uv.push(0.004 + u * 0.99, 1 - (1 - abs(a - PI) / PI) * 0.79 - 0.003); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    k.add(g, 0xffffff, { uv: (u, v) => [u, v], ao: 0.1 });

    // Fins: outlines have x = toward the tail, y = up.
    const a = col(K.fin), b = col(K.fin2), fin = (draw, p, r, s, thick = 0.07) => {
      const e = plate(draw, thick * G, 0.035 * G, 5); e.computeBoundingBox(); const B = e.boundingBox, w = B.max.x - B.min.x, h = B.max.y - B.min.y;
      k.add(e, (c, x, y) => c.copy(a).lerp(b, ss(0.35, 1, max((y - B.min.y) / h, (x - B.min.x) / w * 0.9))), { p, r, s: s * G, ao: 0, uv: (u, v, x, y) => FIN_UV(clamp((x - B.min.x) / w, 0, 1), clamp((y - B.min.y) / h, 0, 1)) });
    };
    const side = PI / 2, tz = -L / 2 + (1 - BODY) * L, ty = fishAt(kind, tz, o).y;
    const sickle = kind === 'tuna', t = (1 - BODY) * L / G; // tail length in girths
    fin(s => { const q = sickle ? 1.25 : 1.02, m = sickle ? 0.16 : 0.42; s.moveTo(-0.3, 0.14); s.bezierCurveTo(t * 0.25, 0.2, t * 0.4, q * 0.7, t * 1.05, q); s.bezierCurveTo(t * (sickle ? 0.62 : 0.95), q * 0.5, t * m * 1.6, 0.16, t * m * 1.35, 0); s.bezierCurveTo(t * m * 1.6, -0.16, t * (sickle ? 0.62 : 0.95), -q * 0.5, t * 1.05, -q * 0.92); s.bezierCurveTo(t * 0.4, -q * 0.66, t * 0.25, -0.2, -0.3, -0.14); }, [0, ty, tz + 0.02], [0, side, 0], 1, 0.09);
    const top = z => { fishAt(kind, z, o); return o.y + o.h; }, bot = z => { fishAt(kind, z, o); return o.y - o.h * 0.93; };
    if (sickle) {
      fin(s => { s.moveTo(-0.35, -0.12); s.bezierCurveTo(-0.1, 0.35, 0.2, 0.62, 0.62, 0.72); s.bezierCurveTo(0.42, 0.4, 0.42, 0.1, 0.55, -0.14); }, [0, top(L * 0.1) - 0.02, L * 0.1], [0, side, 0], 1);
      const y1 = col(0xffcb2e); for (let i = 0; i < 6; i++) { const z = -L * (0.06 + i * 0.042), q = 0.2 - i * 0.012; for (const up of [1, -1]) k.add(plate(s => { s.moveTo(-0.5, -0.2); s.quadraticCurveTo(0.1, 0.55, 0.95, 0.9); s.quadraticCurveTo(0.45, 0.35, 0.5, -0.2); }, 0.32, 0.08, 3), (c) => c.copy(y1), { p: [0, up > 0 ? top(z) - 0.03 : bot(z) + 0.03, z], r: [0, side, 0], s: [q * G * 1.25, up * q * G * 1.25, q * G * 1.25], ao: 0, uv: WHITE_UV }); }
    } else {
      const big = kind === 'glacier';
      fin(s => { s.moveTo(-0.75, -0.16); s.bezierCurveTo(-0.55, 0.45, -0.25, 0.62, 0.05, 0.6); s.bezierCurveTo(0.3, 0.42, 0.62, 0.34, 0.92, 0.4); s.quadraticCurveTo(0.76, 0.1, 0.84, -0.3); }, [0, top(L * 0.05) - 0.02, L * 0.05], [0, side, 0], big ? 0.92 : 1);
      fin(s => { s.moveTo(-0.2, -0.14); s.quadraticCurveTo(0, 0.32, 0.42, 0.36); s.quadraticCurveTo(0.3, 0.1, 0.34, -0.14); }, [0, top(-L * 0.2) - 0.03, -L * 0.2], [0, side, 0], big ? 1.1 : 0.9);
    }
    for (const sx of [1, -1]) {
      const z = L * 0.2; fishAt(kind, z, o); // side fins, swept back and out
      const e = s => { s.moveTo(-0.16, 0.12); s.bezierCurveTo(0.2, 0.36, 0.7, 0.3, 0.98, 0.04); s.bezierCurveTo(0.72, -0.2, 0.3, -0.32, -0.12, -0.16); };
      fin(e, [sx * o.w * 0.88, o.y - o.h * 0.34, z], [sx * 0.75, side - sx * 0.62, 0], sickle ? 0.95 : 0.82, 0.06);
      const zb = -L * 0.12; fishAt(kind, zb, o); fin(e, [sx * o.w * 0.5, o.y - o.h * 0.74, zb], [sx * 1.0, side - sx * 0.55, 0], 0.5, 0.06);
      // Eye: white ball, dark pupil, two sparks
      const ez = L / 2 - BODY * L * 0.125, er = G * (kind === 'glacier' ? 0.21 : 0.25); fishAt(kind, ez, o); const ex = o.w * 0.86, ey = o.y + o.h * 0.3;
      k.add(ball(er, 12, 9), 0xffffff, { p: [sx * ex, ey, ez], s: [0.62, 1, 1], uv: WHITE_UV, ao: 0.05 });
      k.add(ball(er * 0.66, 10, 8), 0x1b2140, { p: [sx * (ex + er * 0.3), ey, ez + er * 0.12], s: [0.62, 1, 1], uv: WHITE_UV, ao: 0 });
      k.add(ball(er * 0.24, 6, 5), 0xffffff, { p: [sx * (ex + er * 0.62), ey + er * 0.3, ez + er * 0.34], s: [0.6, 1, 1], uv: WHITE_UV, ao: 0 });
      if (kind === 'gold' || kind === 'glacier') k.add(tube([[sx * G * 0.12, o.y - G * 0.3, L / 2 - G * 0.14], [sx * G * 0.3, o.y - G * 0.52, L / 2 + G * 0.02], [sx * G * 0.42, o.y - G * 0.5, L / 2 - G * 0.2]], G * 0.035, 6, 5), K.fin2, { uv: WHITE_UV, ao: 0 });
    }
    // Lips
    fishAt(kind, L / 2 - 0.01, o); k.add(ring(1, 0.3, 6, 14), mix(K.fin, 0xffffff, 0.35), { p: [0, o.y - G * 0.02, L / 2 - G * 0.03], s: [G * 0.17, G * 0.12, G * 0.2], uv: WHITE_UV, ao: 0 });
    if (kind === 'glacier') for (const [x, z, s, r] of [[0.12, 0.3, 0.2, 0.3], [-0.2, 0.12, 0.26, -0.3], [0.22, -0.06, 0.17, 0.5], [-0.1, 0.42, 0.15, 0.1]]) { fishAt(kind, z * L, o); k.add(new THREE.OctahedronGeometry(1, 0), 0xd8fbff, { p: [x * G, o.y + o.h * 0.97, z * L], s: [s * 0.5, s * 1.3, s * 0.5], r: [0.2, r, -x * 1.6], uv: WHITE_UV, ao: 0 }); }
    return k.geometry({ uv: true });
  };

  // Slab: a pillowy cut, flesh on top. UVs point at the first kind; the instance attribute picks the column.
  const SLAB = { l: 0.78, w: 0.5, h: 0.17 };
  const slabGeo = () => {
    const n = 16, pos = [], nor = [], uv = [], idx = [], rim = [[0, 0.88, -0.7, 0.7], [0.28, 1, -0.1, 1], [0.7, 1, 0.25, 0.97], [1, 0.9, 0.85, 0.5]];
    const at = j => { const a = j / n * TAU, c = cos(a), s = sin(a); return [Math.sign(c) * Math.pow(abs(c), 0.55), Math.sign(s) * Math.pow(abs(s), 0.6), c, s]; };
    rim.forEach((q, i) => { for (let j = 0; j <= n; j++) { const [x, z, c, s] = at(j); pos.push(x * SLAB.l / 2 * q[1], q[0] * SLAB.h, z * SLAB.w / 2 * q[1]); nor.push(c * q[3], q[2], s * q[3]); uv.push(0.012 + (j / n * 2 % 1) * 0.226, 0.01 + i / 3 * 0.18); } });
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const b = pos.length / 3; pos.push(0, SLAB.h * 1.06, 0); nor.push(0, 1, 0); uv.push(0.125, 0.8);
    for (let j = 0; j <= n; j++) { const [x, z, c, s] = at(j); pos.push(x * SLAB.l / 2 * 0.9, SLAB.h, z * SLAB.w / 2 * 0.9); nor.push(c * 0.35, 0.93, s * 0.35); uv.push(0.125 + x * 0.115, 0.8 + z * 0.18); }
    for (let j = 0; j < n; j++) idx.push(b, b + j + 2, b + j + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  };
  const faceGeo = i => { // round cut face, normal along +z, radius 1
    const g = new THREE.CircleGeometry(1, 26), U = g.attributes.uv; for (let j = 0; j < U.count; j++) U.setXY(j, 0.125 + (U.getX(j) - 0.5) * 0.238 + i * 0.25, 0.4 + (U.getY(j) - 0.5) * 0.38);
    const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  };
  const NOTE = { l: 0.56, w: 0.29, h: 0.13 };
  const cashGeo = () => {
    const k = new Kit(); k.add(rbox(NOTE.l, NOTE.h, NOTE.w, 0.022), 0xffffff, { p: [0, NOTE.h / 2, 0], ao: 0.12, uv: (u, v, x, y, z, nx, ny) => ny > 0.4 ? [(x / NOTE.l + 0.5) * 0.492 + 0.004, 0.5 - z / NOTE.w * 0.96] : abs(x) < NOTE.l * 0.13 ? [0.6, 0.5] : [0.85, y / NOTE.h + 0.5] });
    return k.geometry({ uv: true });
  };

  /* ---------- Penguin for the crowd: one cheap mesh, the pattern is painted by the shader ----------
     parts: 0 body, 1 scarf (tint A), 4 / 5 flippers, 10 bobble hat, 11 ear muffs (tint B), 20 hat bits that stay white */
  const penguinGeo = () => {
    const k = new Kit(true), O = 0xff9a2e;
    k.add(lathe([[0, 0.03], [0.25, 0.05], [0.35, 0.2], [0.365, 0.4], [0.32, 0.62], [0.285, 0.78], [0.3, 0.92], [0.24, 1.07], [0.13, 1.15], [0, 1.17]], 11), 0x2e3c66, { ao: 0.2, r: [0, PI / 11, 0] });
    k.add(new THREE.ConeGeometry(0.075, 0.19, 5), O, { p: [0, 0.86, 0.35], r: [PI / 2, 0, 0], s: [1.15, 1, 0.8], ao: 0 });
    for (const s of [-1, 1]) {
      k.add(ball(0.13, 6, 3), O, { p: [s * 0.15, 0.05, 0.13], s: [0.85, 0.45, 1.3], ao: 0 });
      k.add(ball(0.2, 6, 4), 0x263257, { p: [s * 0.35, 0.47, 0.02], s: [0.34, 1.12, 0.72], r: [0, 0, s * 0.3], part: s < 0 ? 4 : 5, ao: 0 });
      k.add(ball(0.105, 6, 4), 0xffffff, { p: [s * 0.3, 0.95, 0], s: [0.7, 1, 1], part: 11, ao: 0.1 });
    }
    k.add(ring(0.285, 0.075, 4, 11), 0xffffff, { p: [0, 0.725, 0], r: [PI / 2, 0, 0], s: [1.06, 1.06, 1], part: 1, ao: 0.15 });
    k.add(new THREE.BoxGeometry(0.13, 0.27, 0.06), 0xeeeeee, { p: [0.14, 0.58, 0.345], r: [-0.12, 0, 0.12], part: 1, ao: 0.1 });
    k.at([0, 1.07, -0.075], [-0.38, 0, 0], 1, () => { // hat sits back so the eyes stay clear
      k.add(dome(0.262, 9, 3), 0xffffff, { s: [1, 1.05, 1], part: 10, ao: 0.1 }); k.add(ring(0.25, 0.05, 3, 10), 0xffffff, { p: [0, 0.01, 0], r: [PI / 2, 0, 0], part: 20, ao: 0.1 }); k.add(ball(0.095, 6, 4), 0xffffff, { p: [0, 0.32, 0], part: 20, ao: 0.1 });
    });
    k.add(ring(0.31, 0.03, 3, 8, PI), 0xffffff, { p: [0, 0.93, 0], part: 11, ao: 0 });
    return k.geometry();
  };

  /* ---------- Characters: a few rigid pieces each, hung on named joints ---------- */
  const rig = (mat, pieces) => {
    const root = new THREE.Group(), spine = new THREE.Group(), f = { root, spine }; root.add(spine);
    for (const n in pieces) { const [kit, x, y, z, low] = pieces[n], m = kit.mesh(mat, { receive: n === 'body' || n === 'head' }); m.position.set(x, y, z); (low ? root : spine).add(m); f[n] = m; }
    return f;
  };
  const eyes = (k, x, y, z, r, turn = 0.25) => { for (const s of [-1, 1]) { k.add(ball(r, 8, 7), 0x1c1a2c, { p: [s * x, y, z], s: [0.85, 1.12, 0.6], r: [0, s * turn, 0], ao: 0 }); k.add(ball(r * 0.36, 5, 4), 0xffffff, { p: [s * x + r * 0.24, y + r * 0.42, z + r * 0.5], ao: 0 }); } };

  const otter = mat => {
    const M = 0xf7b52c, M2 = 0xdd921a, FUR = 0x8f5b3b, PALE = 0xf6dfc0, RED = 0xe2453f, RED2 = 0xc42f33, TEAL = 0x2b9c98, BOOT = 0x2c4a6e;
    const body = new Kit(), head = new Kit(), arm = new Kit(), leg = new Kit(), tail = new Kit();
    body.add(lathe([[0, 0.02], [0.4, 0], [0.445, 0.03], [0.43, 0.12], [0.375, 0.34], [0.315, 0.54], [0.25, 0.68], [0, 0.72]], 18), M, { ao: 0.22, s: [1, 1, 0.92] });
    body.add(ring(0.43, 0.035, 5, 20), M2, { p: [0, 0.05, 0], r: [PI / 2, 0, 0], s: [1, 0.92, 1], ao: 0 });
    body.add(rbox(0.1, 0.56, 0.05, 0.02), M2, { p: [0, 0.32, 0.335], r: [-0.17, 0, 0], ao: 0 });
    for (const y of [0.16, 0.32, 0.48]) body.add(ball(0.036, 7, 5), PALE, { p: [0, y, 0.415 - y * 0.2], ao: 0 });
    for (const s of [-1, 1]) body.add(rbox(0.17, 0.12, 0.05, 0.03), M2, { p: [s * 0.24, 0.2, 0.3], r: [-0.15, s * 0.65, 0], ao: 0 });
    body.add(ring(0.235, 0.092, 7, 16), TEAL, { p: [0, 0.7, 0.01], r: [PI / 2, 0, 0], ao: 0.12 }); body.add(rbox(0.16, 0.34, 0.07, 0.03), TEAL, { p: [0.2, 0.52, 0.29], r: [-0.12, 0.35, 0.1], ao: 0 }); body.add(rbox(0.165, 0.06, 0.075, 0.02), 0xfff1da, { p: [0.215, 0.42, 0.31], r: [-0.12, 0.35, 0.1], ao: 0 });
    // Head
    head.add(ball(0.38, 18, 13), FUR, { p: [0, 0.27, 0], s: [1.1, 0.95, 0.98], ao: 0.1 });
    for (const s of [-1, 1]) { head.add(ball(0.185, 12, 9), PALE, { p: [s * 0.115, 0.165, 0.3], s: [1.08, 0.84, 0.8], ao: 0 }); head.add(ball(0.095, 9, 7), FUR, { p: [s * 0.4, 0.3, -0.03], s: [0.6, 1, 1], ao: 0 }); head.add(ball(0.05, 7, 5), 0xf2a29a, { p: [s * 0.3, 0.2, 0.25], s: [1, 0.7, 0.5], ao: 0 }); }
    head.add(ball(0.13, 9, 7), PALE, { p: [0, 0.08, 0.27], s: [1.1, 0.7, 0.8], ao: 0 }); head.add(ball(0.085, 10, 8), 0x33202b, { p: [0, 0.27, 0.415], s: [1.3, 0.85, 0.8], ao: 0 }); eyes(head, 0.18, 0.36, 0.3, 0.075);
    // Beanie, small and pushed well back so the face shows from above
    const rib = [col(RED), col(RED2)]; head.at([0, 0.41, -0.1], [-0.5, 0, 0], 1, () => {
      head.add(dome(0.33, 20, 7, 0.52), (c, x, y, z) => c.copy(rib[Math.round((Math.atan2(z, x) + PI) / TAU * 20) & 1]), { s: [1.05, 1.02, 1], ao: 0.05 });
      head.add(ring(0.325, 0.058, 6, 20), (c, x, y) => c.copy(rib[Math.round((Math.atan2(y, x) + PI) / TAU * 20) & 1]), { p: [0, 0.03, 0], r: [PI / 2, 0, 0], s: [1.05, 1.02, 1.15], ao: 0 }); head.add(ball(0.12, 10, 8), 0xfff1da, { p: [0, 0.4, 0], ao: 0.1 });
    });
    arm.add(caps(0.1, 0.26, 3, 9), M, { p: [0, -0.17, 0], ao: 0.1 }); arm.add(ring(0.1, 0.03, 5, 10), M2, { p: [0, -0.3, 0], r: [PI / 2, 0, 0], ao: 0 }); arm.add(ball(0.098, 9, 7), FUR, { p: [0, -0.385, 0], ao: 0 });
    leg.add(cyl(0.115, 0.12, 0.3, 10), BOOT, { p: [0, -0.16, 0] }); leg.add(rbox(0.25, 0.2, 0.4, 0.09, 2), BOOT, { p: [0, -0.3, 0.06] }); leg.add(rbox(0.265, 0.06, 0.42, 0.028), 0xfff1da, { p: [0, -0.385, 0.06], ao: 0 }); leg.add(ring(0.12, 0.03, 5, 10), 0xfff1da, { p: [0, -0.03, 0], r: [PI / 2, 0, 0], ao: 0 });
    tail.add(tube([[0, 0.06, 0], [0, 0, -0.2], [0, -0.1, -0.42], [0, -0.06, -0.66]], 0.105, 9, 8), FUR, { ao: 0.1, s: [1.25, 1, 1] }); tail.add(ball(0.1, 8, 6), FUR, { p: [0, -0.055, -0.67], s: [1.2, 0.95, 1.2], ao: 0 });
    return rig(mat, { body: [body, 0, 0.36, 0], head: [head, 0, 1.12, 0.02], armL: [arm, -0.31, 0.95, 0], armR: [arm, 0.31, 0.95, 0], legL: [leg, -0.16, 0.41, 0, true], legR: [leg, 0.16, 0.41, 0, true], tail: [tail, 0, 0.47, -0.32] });
  };
  const puffin = mat => {
    const K = 0x2b3150, W = 0xfffaf2, O = 0xff8a2b, AP = 0x3aa7d8, body = new Kit(), wing = new Kit(), leg = new Kit(), head = new Kit();
    body.add(lathe([[0, 0], [0.24, 0.02], [0.36, 0.2], [0.365, 0.4], [0.29, 0.66], [0, 0.72]], 16), K, { ao: 0.2 });
    body.add(ball(0.33, 14, 10), W, { p: [0, 0.34, 0.085], s: [0.93, 1.02, 0.94], ao: 0.1 });
    body.add(ball(0.345, 14, 9), AP, { p: [0, 0.24, 0.088], s: [0.95, 0.9, 0.96], ao: 0.12 }); body.add(rbox(0.32, 0.2, 0.06, 0.03), 0xffffff, { p: [0, 0.24, 0.41], ao: 0 }); body.add(ring(0.33, 0.03, 5, 18), 0xffffff, { p: [0, 0.5, 0.05], r: [PI / 2, 0, 0], ao: 0 });
    head.add(ball(0.29, 16, 12), K, { p: [0, 0.2, 0], ao: 0 }); for (const s of [-1, 1]) head.add(ball(0.175, 11, 9), W, { p: [s * 0.135, 0.19, 0.125], s: [0.95, 1.1, 0.86], ao: 0 }); eyes(head, 0.155, 0.24, 0.27, 0.05, 0.4);
    const beak = plate(s => { s.moveTo(0, -0.16); s.quadraticCurveTo(0.34, -0.12, 0.4, 0.0); s.quadraticCurveTo(0.3, 0.2, 0, 0.18); }, 0.1, 0.05, 6), b1 = col(O), b2 = col(0xffd23a), b3 = col(0x4a6fb0); head.add(beak, (c, x) => c.copy(x > 0.2 ? b1 : x > 0.1 ? b2 : b3), { p: [0, 0.14, 0.24], r: [0, -PI / 2, 0], ao: 0 });
    wing.add(ball(0.2, 10, 8), K, { p: [0, -0.2, 0], s: [0.42, 1.25, 0.72], ao: 0 });
    leg.add(cyl(0.045, 0.045, 0.2, 7), O, { p: [0, -0.09, 0], ao: 0 }); leg.add(rbox(0.22, 0.07, 0.3, 0.03), O, { p: [0, -0.18, 0.07], ao: 0 });
    const tray = new Kit(); tray.add(rbox(0.95, 0.06, 0.66, 0.03), 0xc98a5a); for (const s of [-1, 1]) { tray.add(rbox(0.06, 0.12, 0.66, 0.025), 0xeabd86, { p: [s * 0.46, 0.05, 0] }); tray.add(rbox(0.95, 0.12, 0.06, 0.025), 0xeabd86, { p: [0, 0.05, s * 0.31] }); }
    return rig(mat, { body: [body, 0, 0.2, 0], head: [head, 0, 0.84, 0.02], armL: [wing, -0.35, 0.72, 0], armR: [wing, 0.35, 0.72, 0], legL: [leg, -0.14, 0.22, 0.03, true], legR: [leg, 0.14, 0.22, 0.03, true], tray: [tray, 0, 0.6, 0.72] });
  };
  const walrus = mat => {
    const S = 0xa8705c, S2 = 0xc99480, D = 0x3467a8, D2 = 0x274f86, IV = 0xfff6df, body = new Kit(), arm = new Kit(), leg = new Kit(), head = new Kit();
    body.add(lathe([[0, 0], [0.42, 0.02], [0.58, 0.26], [0.6, 0.55], [0.5, 0.86], [0.36, 1.06], [0, 1.12]], 18), S, { ao: 0.15 });
    body.add(lathe([[0, -0.02], [0.44, 0], [0.605, 0.25], [0.622, 0.5], [0.6, 0.62], [0.55, 0.64]], 18), D, { ao: 0.2 }); body.add(ring(0.61, 0.035, 5, 20), D2, { p: [0, 0.61, 0], r: [PI / 2, 0, 0], ao: 0 });
    body.add(rbox(0.56, 0.34, 0.09, 0.05), D, { p: [0, 0.73, 0.49], r: [-0.28, 0, 0], ao: 0 }); body.add(rbox(0.3, 0.16, 0.05, 0.03), D2, { p: [0, 0.72, 0.545], r: [-0.28, 0, 0], ao: 0 });
    for (const s of [-1, 1]) { body.add(tube([[s * 0.22, 0.86, 0.47], [s * 0.27, 1.05, 0.26], [s * 0.27, 1.09, 0], [s * 0.24, 0.9, -0.38], [s * 0.2, 0.62, -0.58]], 0.055, 12, 6), D2, { ao: 0, s: [1.1, 1, 1.02] }); body.add(ball(0.05, 7, 5), 0xffc233, { p: [s * 0.22, 0.86, 0.505], ao: 0 }); }
    head.add(ball(0.37, 16, 12), S, { p: [0, 0.2, 0], s: [1.05, 0.95, 0.98], ao: 0.08 });
    for (const s of [-1, 1]) { head.add(ball(0.185, 12, 9), S2, { p: [s * 0.13, 0.1, 0.3], s: [1.02, 0.86, 0.85], ao: 0 }); head.add(new THREE.ConeGeometry(0.062, 0.4, 8), IV, { p: [s * 0.14, -0.13, 0.38], r: [PI + 0.18, 0, s * 0.1], ao: 0 }); for (let i = 0; i < 3; i++) head.add(ball(0.018, 4, 3), 0x5d3a36, { p: [s * (0.1 + i * 0.065), 0.1 + (i & 1) * 0.05, 0.455 - i * 0.02], ao: 0 }); }
    head.add(ball(0.075, 9, 6), 0x4a2b30, { p: [0, 0.21, 0.42], s: [1.3, 0.8, 0.8], ao: 0 }); eyes(head, 0.17, 0.32, 0.315, 0.05);
    head.at([0, 0.4, -0.12], [-0.35, 0, 0], 1, () => { head.add(dome(0.31, 16, 5, 0.46), 0xf2674e, { s: [1.05, 0.78, 1], ao: 0.1 }); head.add(rbox(0.46, 0.055, 0.2, 0.025), 0xd34e3a, { p: [0, 0.045, 0.33], r: [0.1, 0, 0], ao: 0 }); });
    arm.add(caps(0.13, 0.36, 3, 9), S, { p: [0, -0.22, 0], ao: 0.1 }); arm.add(ball(0.15, 9, 7), S, { p: [0, -0.46, 0.02], s: [0.9, 0.8, 1.1], ao: 0 });
    leg.add(cyl(0.18, 0.19, 0.3, 10), D, { p: [0, -0.1, 0] }); leg.add(rbox(0.34, 0.2, 0.46, 0.08, 2), 0x5a3a35, { p: [0, -0.24, 0.07] });
    return rig(mat, { body: [body, 0, 0.26, 0], head: [head, 0, 1.3, 0.1], armL: [arm, -0.54, 1.12, 0.02], armR: [arm, 0.54, 1.12, 0.02], legL: [leg, -0.24, 0.35, 0, true], legR: [leg, 0.24, 0.35, 0, true] });
  };
  // Young polar bear, the hired ice breaker.
  const bear = mat => {
    const F = 0xf6f7ff, F2 = 0xe3e6f7, V = 0xff7f27, V2 = 0xffe14d, body = new Kit(), head = new Kit(), arm = new Kit(), leg = new Kit();
    body.add(lathe([[0, 0], [0.36, 0.02], [0.47, 0.22], [0.46, 0.46], [0.36, 0.76], [0, 0.86]], 18), F, { ao: 0.15 });
    body.add(lathe([[0.475, 0.2], [0.492, 0.24], [0.485, 0.46], [0.395, 0.74], [0.3, 0.8]], 18), V, { ao: 0.12 }); body.add(ring(0.492, 0.035, 5, 20), V2, { p: [0, 0.36, 0], r: [PI / 2, 0, 0], ao: 0 });
    for (const s of [-1, 1]) body.add(tube([[s * 0.2, 0.36, 0.45], [s * 0.2, 0.6, 0.41], [s * 0.2, 0.8, 0.2], [s * 0.2, 0.74, -0.3], [s * 0.2, 0.36, -0.46]], 0.04, 10, 5), V2, { ao: 0 }); body.add(ball(0.09, 8, 6), F, { p: [0, 0.2, -0.46], ao: 0 });
    head.add(ball(0.35, 16, 12), F, { p: [0, 0.24, 0], s: [1.08, 0.95, 0.98], ao: 0.06 }); head.add(ball(0.18, 12, 9), F2, { p: [0, 0.15, 0.3], s: [1.15, 0.85, 0.95], ao: 0 }); head.add(ball(0.075, 9, 7), 0x2b2438, { p: [0, 0.225, 0.46], s: [1.3, 0.85, 0.8], ao: 0 }); eyes(head, 0.175, 0.32, 0.29, 0.062);
    for (const s of [-1, 1]) { head.add(ball(0.105, 9, 7), F, { p: [s * 0.36, 0.42, -0.06], s: [1, 1, 0.6], ao: 0 }); head.add(ball(0.05, 6, 5), 0xf5b0b0, { p: [s * 0.24, 0.17, 0.27], s: [1, 0.7, 0.5], ao: 0 }); }
    head.at([0, 0.42, -0.07], [-0.34, 0, 0], 1, () => { head.add(dome(0.325, 18, 6), 0xffc42e, { s: [1.02, 0.9, 1.02], ao: 0.08 }); head.add(ring(0.325, 0.04, 5, 20), 0xe39a12, { p: [0, 0.01, 0], r: [PI / 2, 0, 0], ao: 0 }); head.add(rbox(0.09, 0.05, 0.6, 0.02), 0xe39a12, { p: [0, 0.285, 0], ao: 0 }); head.add(cyl(0.1, 0.12, 0.12, 12), 0x44506e, { p: [0, 0.13, 0.33], r: [PI / 2 - 0.1, 0, 0], ao: 0 }); head.add(ball(0.085, 9, 6), 0xfffbd8, { p: [0, 0.14, 0.38], s: [1, 1, 0.5], ao: 0 }); });
    arm.add(caps(0.115, 0.26, 3, 9), F, { p: [0, -0.17, 0], ao: 0.08 }); arm.add(ball(0.13, 9, 7), F2, { p: [0, -0.37, 0.01], ao: 0 });
    leg.add(cyl(0.15, 0.16, 0.24, 10), F, { p: [0, -0.1, 0] }); leg.add(rbox(0.3, 0.18, 0.42, 0.08, 2), F2, { p: [0, -0.24, 0.06] });
    return rig(mat, { body: [body, 0, 0.26, 0], head: [head, 0, 1.06, 0.06], armL: [arm, -0.43, 0.94, 0.02], armR: [arm, 0.43, 0.94, 0.02], legL: [leg, -0.2, 0.34, 0, true], legR: [leg, 0.2, 0.34, 0, true] });
  };
  // Pickaxe: the handle runs down from the origin, the long tooth points to -z.
  const pickGeo = () => {
    const k = new Kit(), tooth = (s, l) => plate(q => { q.moveTo(0, -0.12); q.quadraticCurveTo(l * 0.55, -0.12, l, 0.16); q.quadraticCurveTo(l * 0.5, 0.1, 0, 0.13); }, 0.13, 0.03, 6);
    k.add(caps(0.055, 0.95, 3, 8), 0xb9743f, { p: [0, -0.55, 0], ao: 0 }); for (const y of [-0.16, -0.28]) k.add(ring(0.06, 0.022, 5, 10), 0xe2453f, { p: [0, y, 0], r: [PI / 2, 0, 0], ao: 0 });
    k.add(rbox(0.19, 0.24, 0.24, 0.045), 0x4b5a7a, { p: [0, -1.06, 0], ao: 0 }); k.add(tooth(1, 0.68), 0xb7c6dc, { p: [0, -1.06, -0.06], r: [0, PI / 2, 0], ao: 0 }); k.add(tooth(1, 0.44), 0xb7c6dc, { p: [0, -1.06, 0.06], r: [0, -PI / 2, 0], ao: 0 });
    return k.geometry();
  };
  const chestGeo = () => { // a little chest that is too full of notes to close
    const k = new Kit(); k.add(rbox(0.9, 0.42, 0.6, 0.05), 0xa9643a, { p: [0, 0.21, 0] }); for (const s of [-1, 1]) k.add(rbox(0.11, 0.46, 0.65, 0.03), 0xffc233, { p: [s * 0.3, 0.22, 0], ao: 0 });
    for (let i = 0; i < 4; i++) k.add(rbox(0.36, 0.09, 0.22, 0.02), i & 1 ? 0x58d3a5 : 0x2fb88c, { p: [-0.18 + (i % 2) * 0.36, 0.46 + (i > 1) * 0.07, -0.05 + (i > 1) * 0.1], r: [0.1, i * 0.4, 0.06], ao: 0 });
    k.at([0, 0.42, -0.28], [-0.95, 0, 0], 1, () => { k.add(rbox(0.9, 0.18, 0.6, 0.07), 0xbf7646, { p: [0, 0.06, 0.28], ao: 0 }); for (const s of [-1, 1]) k.add(rbox(0.11, 0.21, 0.64, 0.03), 0xffc233, { p: [s * 0.3, 0.065, 0.28], ao: 0 }); });
    k.add(rbox(0.16, 0.18, 0.06, 0.025), 0xffe07a, { p: [0, 0.32, 0.32], ao: 0 }); return k.geometry();
  };
  const seal = (mat, P) => {
    const G = 0xaebbd2, G2 = 0xe9eef8, body = new Kit(), head = new Kit(), desk = new Kit(), arm = new Kit();
    body.add(lathe([[0, 0], [0.32, 0.02], [0.4, 0.2], [0.35, 0.5], [0.25, 0.74], [0, 0.8]], 16), G, { ao: 0.2 }); body.add(ball(0.33, 12, 9), G2, { p: [0, 0.35, 0.1], s: [0.86, 1.05, 0.92], ao: 0 });
    for (const s of [-1, 1]) body.add(ball(0.2, 9, 6), G, { p: [s * 0.13, 0.06, -0.42], s: [0.55, 0.35, 1.1], r: [0, -s * 0.5, 0], ao: 0 });
    for (const s of [-1, 1]) body.add(new THREE.ConeGeometry(0.075, 0.15, 7), 0xf2674e, { p: [s * 0.08, 0.68, 0.27], r: [0, 0, s * PI / 2], ao: 0 }); body.add(ball(0.045, 7, 5), 0xf2674e, { p: [0, 0.68, 0.28], ao: 0 });
    head.add(ball(0.28, 15, 11), G, { p: [0, 0.16, 0], s: [1.06, 0.95, 1], ao: 0 }); for (const s of [-1, 1]) head.add(ball(0.12, 9, 7), G2, { p: [s * 0.075, 0.09, 0.23], s: [1, 0.8, 0.75], ao: 0 }); head.add(ball(0.05, 8, 6), 0x2b2438, { p: [0, 0.155, 0.31], s: [1.2, 0.8, 0.8], ao: 0 }); eyes(head, 0.13, 0.215, 0.225, 0.058);
    head.add(ring(0.275, 0.035, 5, 18), 0x1b8f6a, { p: [0, 0.27, 0], r: [PI / 2 - 0.08, 0, 0], ao: 0 }); head.add(new THREE.CylinderGeometry(0.4, 0.42, 0.035, 16, 1, false, -1.15, 2.3), 0x35c98f, { p: [0, 0.28, 0.02], r: [0.2, 0, 0], ao: 0 });
    arm.add(ball(0.16, 8, 6), G, { p: [0, -0.15, 0.03], s: [0.45, 1.15, 0.75], ao: 0 });
    desk.add(rbox(1.15, 0.5, 0.5, 0.06), P.wood, { p: [0, 0.25, 0] }); desk.add(rbox(1.3, 0.1, 0.64, 0.045), P.woodPale, { p: [0, 0.54, 0], ao: 0 }); for (let i = 0; i < 4; i++) desk.add(rbox(0.05, 0.44, 0.03, 0.01), P.woodDark, { p: [-0.42 + i * 0.28, 0.25, 0.25], ao: 0 });
    desk.add(rbox(0.42, 0.2, 0.34, 0.05), P.main, { p: [0.28, 0.69, 0], ao: 0 }); desk.add(rbox(0.36, 0.16, 0.08, 0.03), P.cream, { p: [0.28, 0.85, -0.08], ao: 0 }); for (let i = 0; i < 6; i++) desk.add(new THREE.BoxGeometry(0.07, 0.03, 0.05), P.cream, { p: [0.17 + (i % 3) * 0.11, 0.8, 0.04 + (i > 2) * 0.08], ao: 0 });
    return rig(mat, { body: [body, 0, 0.12, -0.55], head: [head, 0, 0.9, -0.5], armL: [arm, -0.33, 0.72, -0.42], armR: [arm, 0.33, 0.72, -0.42], desk: [desk, 0, 0, 0, true] });
  };

  /* ---------- Buildings and props that belong to a harbor ---------- */
  // Everything takes the palette P. `lit` collects glowing bits, `pools` the spots where lantern light falls on the snow.
  const stall = (P, lit, w) => { // counter with striped awning; origin at the counter's middle
    const k = new Kit(), n = 8, sw = (w + 0.3) / n;
    for (let i = 0; i < 9; i++) k.add(rbox(w / 9 - 0.02, 0.78, 0.12, 0.03), i % 2 ? P.wood : P.woodPale, { p: [-w / 2 + (i + 0.5) * w / 9, 0.42, 0.34], ao: 0.25 });
    k.add(rbox(w - 0.1, 0.74, 0.56, 0.05), P.woodDark, { p: [0, 0.4, 0] });
    k.add(rbox(w + 0.12, 0.13, 0.98, 0.055), P.woodPale, { p: [0, 0.88, 0], ao: 0 }); k.add(rbox(w - 0.16, 0.05, 0.74, 0.02), P.ice, { p: [0, 0.95, 0], ao: 0 });
    for (const s of [-1, 1]) k.add(cyl(0.065, 0.075, 2.05, 8), P.wood, { p: [s * (w / 2 + 0.02), 1.02, -0.42] });
    // Awning: one row of bowed stripes with round ends. Kept low and shallow so the customers behind it stay in view.
    for (let i = 0; i < n; i++) {
      const x = -w / 2 - 0.15 + (i + 0.5) * sw, c = i % 2 ? P.cream : P.main;
      k.add(rbox(sw + 0.004, 0.07, 0.34, 0.03), c, { p: [x, 2.05, -0.38], r: [0.2, 0, 0], ao: 0 }); k.add(rbox(sw + 0.004, 0.07, 0.36, 0.03), c, { p: [x, 1.93, -0.09], r: [0.6, 0, 0], ao: 0 });
      k.add(cyl(sw / 2, sw / 2, 0.07, 12), c, { p: [x, 1.8, 0.06], r: [PI / 2 + 0.12, 0, 0], ao: 0.1 });
    }
    k.add(caps(0.05, w + 0.25, 2, 7), P.woodDark, { p: [0, 2.07, -0.56], r: [0, 0, PI / 2], ao: 0 });
    // Fish sign on the front boards
    k.at([0, 0.44, 0.45], [-0.1, 0, 0], 0.82, () => {
      k.add(plate(s => { s.moveTo(-0.62, 0); s.bezierCurveTo(-0.42, 0.36, 0.1, 0.36, 0.36, 0.08); s.lineTo(0.66, 0.3); s.quadraticCurveTo(0.54, 0, 0.66, -0.3); s.lineTo(0.36, -0.08); s.bezierCurveTo(0.1, -0.36, -0.42, -0.36, -0.62, 0); }, 0.08, 0.04, 6), P.second, { ao: 0.1 });
      k.add(ball(0.055, 7, 5), P.cream, { p: [-0.36, 0.07, 0.08], ao: 0 }); k.add(tube([[-0.16, 0.16, 0.085], [-0.09, 0, 0.09], [-0.16, -0.16, 0.085]], 0.022, 6, 5), P.cream, { ao: 0 });
    });
    for (const s of [-1, 1]) lit.add(caps(0.075, 0.05, 2, 7), P.glow, { p: [s * (w / 2 + 0.02), 1.62, -0.28], ao: 0 });
    return k;
  };

  // Cutting station. The blade works in the plane x = +0.35; fish come in from +x, slabs leave toward -x.
  const SAWS = [{ r: 1.12, reach: 1.5, y: 2.15, z: -1.4, low: -0.34, high: 0.5, hub: 0.22 }, { r: 1.5, reach: 1.7, y: 2.65, z: -1.6, low: -0.36, high: 0.42, hub: 0.29 }];
  const sawStation = (P, lit, lv) => {
    const B = SAWS[lv], k = new Kit(), arm = new Kit(), blade = new Kit(), body = lv ? P.main : P.machine, trim = lv ? P.yellow : P.metal;
    k.add(rbox(2.5, 0.44, 1.7, 0.1, 2), body, { p: [0, 0.22, 0], ao: 0.3 }); k.add(rbox(2.36, 0.1, 1.5, 0.045), P.metal, { p: [0, 0.45, 0], ao: 0 }); k.add(new THREE.BoxGeometry(0.09, 0.012, 1.5), P.navy, { p: [0.35, 0.503, 0], ao: 0 });
    for (let i = 0; i < 10; i++) k.add(rbox(0.262, 0.15, 0.06, 0.02), i % 2 ? P.navy : P.yellow, { p: [-1.18 + i * 0.262, 0.22, 0.845], r: [0, 0, 0], ao: 0 });
    for (const s of [-1, 1]) for (const x of [-0.95, 0.95]) k.add(cyl(0.13, 0.16, 0.12, 9), P.navy, { p: [x, 0.05, s * 0.72], ao: 0 });
    // Roller bed that carries the fish in, chute that sends slabs out.
    for (const s of [-1, 1]) { k.add(rbox(1.9, 0.16, 0.1, 0.04), trim, { p: [2.15, 0.36, s * 0.55], ao: 0 }); for (const x of [1.6, 2.85]) k.add(rbox(0.11, 0.34, 0.11, 0.03), P.metal2, { p: [x, 0.17, s * 0.55] }); }
    for (let i = 0; i < 7; i++) k.add(cyl(0.085, 0.085, 1.04, 9), i % 2 ? P.metal2 : P.metal, { p: [1.36 + i * 0.27, 0.41, 0], r: [PI / 2, 0, 0], ao: 0 });
    k.add(rbox(0.72, 0.06, 1.16, 0.025), P.metal, { p: [-1.5, 0.37, 0], r: [0, 0, 0.42], ao: 0 }); for (const s of [-1, 1]) k.add(rbox(0.74, 0.16, 0.06, 0.025), trim, { p: [-1.5, 0.43, s * 0.58], r: [0, 0, 0.42], ao: 0 });
    // Tower
    const tz = B.z, th = B.y; k.add(rbox(lv ? 1.25 : 0.86, th + 0.28, 0.56, 0.12, 2), body, { p: [0.35, (th + 0.28) / 2, tz], ao: 0.3 }); k.add(rbox(lv ? 1.36 : 0.96, 0.18, 0.66, 0.07), trim, { p: [0.35, th * 0.62, tz], ao: 0 }); k.add(rbox(lv ? 1.36 : 0.96, 0.2, 0.7, 0.08), P.navy, { p: [0.35, 0.12, tz], ao: 0 });
    for (let i = 0; i < 3; i++) k.add(rbox(0.36, 0.05, 0.04, 0.015), P.navy, { p: [0.35, 0.7 + i * 0.13, tz + 0.29], ao: 0 });
    k.add(dome(0.13, 10, 5), P.metal2, { p: [0.35 + (lv ? 0.4 : 0.26), th + 0.27, tz], ao: 0 }); lit.add(dome(0.11, 10, 5), lv ? 0xff5a48 : P.yellow, { p: [0.35 + (lv ? 0.4 : 0.26), th + 0.33, tz], ao: 0 });
    if (lv) { // twin exhausts and side tank
      for (const x of [-0.2, 0.0]) { k.add(cyl(0.075, 0.075, 0.6, 9), P.metal2, { p: [x, th + 0.5, tz - 0.05], ao: 0 }); k.add(cyl(0.1, 0.1, 0.09, 9), trim, { p: [x, th + 0.8, tz - 0.05], ao: 0 }); }
      k.add(caps(0.3, 0.5, 4, 12), P.metal, { p: [-0.7, 0.86, tz + 0.05], ao: 0.15 }); for (const y of [0.68, 1.04]) k.add(ring(0.3, 0.035, 5, 14), trim, { p: [-0.7, y, tz + 0.05], r: [PI / 2, 0, 0], ao: 0 });
    }
    // Arm: along +z from the pivot, with motor and striped guard over the blade.
    arm.add(cyl(0.22, 0.22, 0.7, 14), trim, { r: [0, 0, PI / 2], ao: 0 }); for (const x of [-0.26, 0.26]) arm.add(rbox(0.13, 0.24, B.reach + 0.2, 0.05), trim, { p: [x, 0, B.reach / 2], ao: 0 });
    arm.add(cyl(0.24, 0.24, 0.46, 14), P.navy, { p: [0.5, 0.1, B.reach * 0.45], r: [0, 0, PI / 2], ao: 0 }); for (let i = 0; i < 3; i++) arm.add(ring(0.245, 0.03, 5, 14), P.metal, { p: [0.4 + i * 0.12, 0.1, B.reach * 0.45], r: [0, PI / 2, 0], ao: 0 }); arm.add(cyl(0.1, 0.1, 0.62, 10), P.metal2, { p: [0, 0, B.reach], r: [0, 0, PI / 2], ao: 0 });
    const seg = 8, a0 = 0.12, a1 = PI + 0.1; for (let i = 0; i < seg; i++) { const s0 = a0 + (a1 - a0) * i / seg, s1 = a0 + (a1 - a0) * (i + 1) / seg; arm.add(plate(s => { s.absarc(0, 0, B.r * 1.1, s0, s1, false); s.absarc(0, 0, B.r * 0.72, s1, s0, true); }, 0.2, 0.025, 4), i % 2 ? P.navy : P.yellow, { p: [0, 0, B.reach], r: [0, -PI / 2, 0], ao: 0 }); }
    // Blade
    const T = lv ? 22 : 18; blade.add(plate(s => { for (let i = 0; i <= T; i++) { const a = i / T * TAU; if (i) s.lineTo(cos(a - 0.05) * B.r * 0.86, sin(a - 0.05) * B.r * 0.86); if (i < T) s[i ? 'lineTo' : 'moveTo'](cos(a) * B.r, sin(a) * B.r); } }, 0.035, 0.012, 1), 0xb4c4da, { r: [0, PI / 2, 0], ao: 0 });
    for (const x of [-0.035, 0.035]) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; blade.add(tube([[x, cos(a) * B.r * 0.3, sin(a) * B.r * 0.3], [x, cos(a + 0.28) * B.r * 0.52, sin(a + 0.28) * B.r * 0.52], [x, cos(a + 0.36) * B.r * 0.74, sin(a + 0.36) * B.r * 0.74]], 0.024, 6, 4), 0x6b7ea3, { ao: 0 }); } }
    blade.add(cyl(B.hub, B.hub, 0.13, 14), P.main, { r: [0, 0, PI / 2], ao: 0 }); blade.add(cyl(B.hub * 0.5, B.hub * 0.5, 0.18, 6), P.yellow, { r: [0, 0, PI / 2], ao: 0 });
    return { k, arm, blade, B };
  };

  const trayKit = P => {
    const k = new Kit(); k.add(rbox(2.02, 0.12, 1.86, 0.04), P.woodDark, { p: [0, 0.07, 0] });
    for (let i = 0; i < 5; i++) k.add(rbox(0.38, 0.06, 1.8, 0.02), i % 2 ? P.wood : P.woodPale, { p: [-0.79 + i * 0.395, 0.145, 0], ao: 0 });
    for (const s of [-1, 1]) { k.add(rbox(2.12, 0.24, 0.1, 0.04), P.woodPale, { p: [0, 0.2, s * 0.94] }); k.add(rbox(0.1, 0.24, 1.94, 0.04), P.woodPale, { p: [s * 1.03, 0.2, 0] }); for (const q of [-1, 1]) k.add(rbox(0.16, 0.32, 0.16, 0.05), P.metal2, { p: [s * 1.03, 0.18, q * 0.94], ao: 0 }); }
    return k;
  };

  const smokehouse = (P, lit) => { // 3.4 x 2.8 footprint, door to the south
    const k = new Kit(); for (let i = 0; i < 7; i++) { const y = 0.24 + i * 0.25; for (const s of [-1, 1]) { k.add(caps(0.135, 2.9, 2, 7), i % 2 ? P.wood : mix(P.wood, P.woodDark, 0.25), { p: [0, y, s * 1.1], r: [0, 0, PI / 2], ao: 0.1 }); k.add(caps(0.135, 2.3, 2, 7), i % 2 ? mix(P.wood, P.woodDark, 0.2) : P.wood, { p: [s * 1.36, y + 0.06, 0], r: [PI / 2, 0, 0], ao: 0.1 }); } }
    k.add(rbox(3.2, 0.2, 2.7, 0.06), P.rock, { p: [0, 0.08, 0] }); k.add(rbox(2.6, 1.7, 2.1, 0.02), P.woodDark, { p: [0, 0.95, 0], ao: 0 });
    // Gable ends and roof
    for (const s of [-1, 1]) { k.add(plate(q => { q.moveTo(-1.25, 0); q.lineTo(1.25, 0); q.lineTo(0, 0.98); }, 0.12, 0.02, 2), P.woodPale, { p: [s * 1.36, 1.86, 0], r: [0, PI / 2, 0], ao: 0 });
      k.add(rbox(3.5, 0.12, 1.86, 0.05), P.main, { p: [0, 2.36, s * 0.72], r: [s * 0.67, 0, 0], ao: 0.1 }); k.add(rbox(3.3, 0.2, 1.42, 0.1, 2), P.snow, { p: [0, 2.6, s * 0.56], r: [s * 0.67, 0, 0], ao: 0.12 }); }
    k.add(caps(0.17, 3.1, 3, 9), P.snow, { p: [0, 3.05, 0], r: [0, 0, PI / 2], ao: 0 });
    k.add(rbox(0.56, 1.5, 0.56, 0.06), P.rock, { p: [0.85, 2.85, -0.45] }); k.add(rbox(0.7, 0.16, 0.7, 0.05), P.metal2, { p: [0.85, 3.6, -0.45], ao: 0 });
    // Door, window, fish hung to dry
    k.add(rbox(0.86, 1.36, 0.14, 0.05), P.second, { p: [-0.62, 0.84, 1.22], ao: 0.1 }); k.add(ball(0.055, 7, 5), P.yellow, { p: [-0.34, 0.84, 1.32], ao: 0 }); k.add(rbox(1.02, 0.12, 0.2, 0.04), P.woodPale, { p: [-0.62, 1.58, 1.23], ao: 0 });
    k.add(rbox(0.86, 0.66, 0.14, 0.04), P.woodPale, { p: [0.66, 1.12, 1.2], ao: 0 }); lit.add(rbox(0.66, 0.46, 0.08, 0.02), P.glow, { p: [0.66, 1.12, 1.26], ao: 0 }); k.add(rbox(0.05, 0.48, 0.1, 0.01), P.woodPale, { p: [0.66, 1.12, 1.28], ao: 0 });
    k.add(caps(0.04, 1.25, 2, 6), P.woodDark, { p: [-2.05, 1.62, 0.6], r: [PI / 2, 0, 0], ao: 0 }); for (const z of [-0.02, 1.22]) k.add(cyl(0.05, 0.065, 1.7, 7), P.woodDark, { p: [-2.05, 0.85, z] });
    for (let i = 0; i < 3; i++) k.at([-2.05, 1.2, 0.24 + i * 0.36], [0, 0, 0], 1, () => { k.add(ball(0.15, 9, 7), i === 1 ? 0xffb14a : 0xf0705a, { s: [0.62, 1.75, 1], ao: 0 }); k.add(new THREE.ConeGeometry(0.13, 0.22, 7), i === 1 ? 0xe08a2a : 0xd8523f, { p: [0, -0.31, 0], s: [0.5, 1, 1], ao: 0 }); });
    return k;
  };

  const drillKit = (P, lit) => { // derrick on its own ice plate
    const k = new Kit(), a = new Kit(); k.add(lathe([[0, -0.5], [1.8, -0.5], [1.9, -0.12], [1.75, -0.02], [0, 0]], 11), P.snow, { ao: 0.25 }); k.add(cyl(0.55, 0.55, 0.05, 16), P.deep, { p: [0, 0.01, 0], ao: 0 }); k.add(ring(0.56, 0.09, 5, 16), P.ice, { p: [0, 0.03, 0], r: [PI / 2, 0, 0], ao: 0 });
    for (let i = 0; i < 4; i++) { const t = i * PI / 2 + PI / 4, x = cos(t), z = sin(t); k.add(tube([[x * 1.25, 0, z * 1.25], [x * 0.75, 1.6, z * 0.75], [x * 0.3, 3.1, z * 0.3]], 0.075, 4, 6), P.main, { ao: 0.1 }); k.add(cyl(0.16, 0.2, 0.12, 8), P.metal2, { p: [x * 1.25, 0.05, z * 1.25], ao: 0 }); }
    for (const [y, r] of [[0.95, 0.96], [2.0, 0.63]]) k.add(ring(r * 1.0, 0.05, 5, 4), P.yellow, { p: [0, y, 0], r: [PI / 2, 0, 0], ao: 0 });
    k.add(rbox(0.86, 0.62, 0.86, 0.12, 2), P.machine, { p: [0, 3.25, 0], ao: 0.15 }); k.add(rbox(0.94, 0.14, 0.94, 0.05), P.yellow, { p: [0, 3.0, 0], ao: 0 }); k.add(cyl(0.09, 0.09, 0.5, 8), P.metal2, { p: [0.24, 3.75, -0.2], ao: 0 }); lit.add(ball(0.11, 8, 6), P.glow, { p: [-0.2, 3.66, 0.15], ao: 0 });
    a.add(cyl(0.09, 0.09, 3, 8), P.metal2, { p: [0, 1.5, 0], ao: 0 }); const h = []; for (let i = 0; i <= 40; i++) h.push([cos(i / 40 * TAU * 4) * 0.25, 0.1 + i / 40 * 2.1, sin(i / 40 * TAU * 4) * 0.25]); a.add(tube(h, 0.09, 64, 5), P.metal, { ao: 0 });
    return { k, a };
  };

  const buoys = P => { // net floats out in the bay
    const k = new Kit(), pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([9.8 + sin(t * PI) * 6.4 + sin(i * 2.1) * 0.2, SEA_Y + 0.02, lerp(-4.4, 7.4, t)]); }
    k.add(tube(pts, 0.035, 50, 4), P.cream, { ao: 0 }); pts.forEach((p, i) => { if (i % 7 === 0) { k.add(ball(0.42, 12, 9), P.main, { p: [p[0], p[1] + 0.16, p[2]], ao: 0.15 }); k.add(ring(0.42, 0.05, 5, 14), P.cream, { p: [p[0], p[1] + 0.17, p[2]], r: [PI / 2, 0, 0], ao: 0 }); k.add(cyl(0.035, 0.035, 0.8, 6), P.metal2, { p: [p[0], p[1] + 0.8, p[2]], ao: 0 }); k.add(plate(s => { s.moveTo(0, 0); s.lineTo(0.42, 0.14); s.lineTo(0, 0.28); }, 0.02, 0.012, 2), P.yellow, { p: [p[0], p[1] + 0.88, p[2]], r: [0, -0.6, 0], ao: 0 }); } else k.add(ball(0.2, 9, 7), i % 2 ? P.yellow : P.cream, { p: [p[0], p[1] + 0.05, p[2]], ao: 0.1 }); });
    return k;
  };

  const shipKit = (P, lit) => { // hull runs along x, bow at -x (the group is turned to face east)
    const k = new Kit(), hull = hullPlate(8, 2.9, 1.35), a = col(P.wood), b = col(P.woodDark), c2 = col(P.main), cr = col(P.cream);
    k.add(hull, (c, x, y) => c.copy(y > 1.15 ? cr : y > 0.82 ? c2 : Math.floor(y * 6) & 1 ? a : b), { ao: 0.1 });
    k.add(lathe([[0, 0], [1, 0], [1, 0.08], [0, 0.08]], 20), P.woodPale, { p: [0, 1.12, 0], s: [2.95, 1, 0.98], ao: 0 });
    const railPts = s => { const r = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1, w = Math.pow(max(0, 1 - Math.pow(abs(u) * 0.985, 2.6)), 0.62); r.push([u * 3.96, 1.4 + 0.3 * u * u, s * 1.45 * w]); } return r; }; for (const s of [-1, 1]) k.add(tube(railPts(s), 0.085, 24, 6), P.cream, { ao: 0 });
    k.add(cyl(0.1, 0.15, 5.9, 9), P.woodDark, { p: [0.2, 3.9, 0], ao: 0.1 }); k.add(tube([[-3.7, 1.6, 0], [-4.8, 2.05, 0], [-5.3, 2.2, 0]], 0.09, 5, 6), P.woodDark, { ao: 0 }); k.add(rbox(1.7, 0.85, 1.7, 0.12, 2), P.second, { p: [2.35, 1.6, 0] }); k.add(rbox(1.95, 0.16, 1.95, 0.07), P.cream, { p: [2.35, 2.08, 0], ao: 0 }); for (const s of [-1, 1]) lit.add(rbox(0.5, 0.34, 0.06, 0.02), P.glow, { p: [2.35, 1.68, s * 0.86], ao: 0 });
    // Sails: bowed triangles with wide stripes
    const sail = (A, B, C, belly, c0, c1) => { const g = new THREE.BufferGeometry(), pos = [], idx = [], n = 10, va = new THREE.Vector3(...A), vb = new THREE.Vector3(...B), vc = new THREE.Vector3(...C), v = new THREE.Vector3(); for (const side of [0.03, -0.03]) for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const t = i / n, u = j / n * (1 - t), w0 = 1 - t - u; v.set(0, 0, 0).addScaledVector(va, w0).addScaledVector(vb, u).addScaledVector(vc, t); v.z += belly * 9 * w0 * (u + 0.12) * (t + 0.1) + side; pos.push(v.x, v.y, v.z); } const m = (n + 1) * (n + 1); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = i * (n + 1) + j; for (const [o, f] of [[0, 1], [m, 0]]) { const T = [q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1].map(e => e + o); f ? idx.push(...T) : idx.push(T[0], T[2], T[1], T[3], T[5], T[4]); } } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); k.add(g, (c, x, y) => c.copy(Math.round(y * 1.35) & 1 ? c0 : c1), { ao: 0 }); };
    sail([0.38, 2.5, 0], [3.7, 2.7, 0], [0.32, 6.6, 0], 0.9, c2, cr); sail([-4.9, 2.2, 0], [0.0, 2.4, 0], [0.05, 6.0, 0], 0.8, cr, col(P.yellow));
    k.add(plate(s => { s.moveTo(0, 0); s.quadraticCurveTo(0.45, 0.22, 0.95, 0.06); s.lineTo(0.95, 0.42); s.quadraticCurveTo(0.45, 0.6, 0, 0.42); }, 0.03, 0.015, 5), P.yellow, { p: [0.2, 6.75, 0], ao: 0 });
    return k;
  };

