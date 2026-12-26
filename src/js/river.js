/* Fat Fish Fjord: the east end of the river. Waterfall with its basin, log boom, river fish, drag net, crate and fish bales. Drawing only, called by world.js with its own tools (`K`).
   Order of this file: small fish, bales, the land round the basin, falling water, spray, boom, net and rack, then the per-frame work. */
window.FJ = window.FJ || {};
FJ.makeRiver = K => {
  const { TAU, clamp, lerp, ss, wrap, seeded, Kit, rbox, ball, dome, caps, cyl, ring, lathe, tube, plate, spline, col, mix, mound, rock, pine, logUp, patch, RIM, GLOSS, C, S, scene, U, G, UX, UZ, RX, RZ, YAW, PITCH,
    matte, gloss, netM, rimU, rimP, glossP, decal, putM, iattr, board, puff, bit, lin, rr1, snowBurst, onScreen, shadeC, seaD, POOL, poolE, SEA_Y, calm } = K;
  const { sin, cos, abs, min, max, PI, hypot, atan2, floor, random, exp, round, ceil, sqrt } = Math, R = C.river, T0 = R.trawl, RACK = T0.rack, CRATE = { x: T0.crate.x, z: 9.32 }, FOOT = POOL.deep;
  const frac = v => v - floor(v), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), axis = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

  /* ---------- River fish: slim and silver, one pool for the swarm, the net and the ones in the air ---------- */
  const fishGeo = () => { // nose along +z, back up, middle at the origin, 0.66 long
    const k = new Kit(), N = 5, V = 6, pos = [], idx = [], prof = spline([[0, 0.16], [0.12, 0.66], [0.36, 1], [0.66, 0.74], [1, 0.16]]);
    for (let i = 0; i <= N; i++) { const u = i / N, r = prof(u); for (let j = 0; j < V; j++) { const a = (j + 0.5) / V * TAU; pos.push(sin(a) * r * 0.078, cos(a) * r * 0.125, 0.33 - u * 0.5); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < V; j++) { const a = i * V + j, b = i * V + (j + 1) % V; idx.push(a, b, a + V, b, b + V, a + V); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const back = col(0x2c62b8), side = col(0xcfe6fa), belly = col(0xffffff); k.add(g, (c, x, y) => c.copy(y > 0.03 ? back : y > -0.03 ? side : belly), { ao: 0 });
    k.add(plate(s => { s.moveTo(-0.03, 0.03); s.lineTo(0.17, 0.13); s.lineTo(0.1, 0); s.lineTo(0.17, -0.13); s.lineTo(-0.03, -0.03); }, 0.02, 0, 1), 0x3f79cf, { p: [0, 0, -0.16], r: [0, PI / 2, 0], ao: 0 });
    for (const s of [-1, 1]) k.add(new THREE.OctahedronGeometry(0.028, 0), 0x14203f, { p: [s * 0.054, 0.025, 0.25], ao: 0 });
    return k.geometry();
  };
  const FISH = 170, fG = fishGeo(), iF = iattr(fG, 'iF', FISH, 4);
  const fishM = patch(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x8899aa, shininess: 70 }), 'riverfish', { uni: { uRim: U.rim, uGloss: { value: 0.3 }, uT: U.time, uShallow: G.shallow, uDeep: G.deep },
    vPars: 'attribute vec4 iF; uniform float uT; varying float vWet;', vMain: 'vWet = iF.z; transformed.x += iF.y*sin(uT*13.+iF.x-position.z*7.)*(.36-position.z)*.26;',
    fPars: glossP + 'varying float vWet; uniform vec3 uShallow, uDeep;', fColor: 'diffuseColor.rgb = mix(diffuseColor.rgb, mix(uShallow, uDeep, .35), vWet);', fOut: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .25);' + RIM + GLOSS });
  const shoal = K.inst(fG, fishM, FISH, false), fA = shoal.instanceMatrix.array, fI = iF.array; let nF = 0;
  const fish = (x, y, z, yaw, roll, sx, sy, sz, ph, wig, wet) => { if (nF >= FISH) return; putM(fA, nF, x, y, z, yaw, roll, sx, sy, sz); const o = nF++ * 4; fI[o] = ph; fI[o + 1] = wig; fI[o + 2] = wet; };

  /* ---------- Fish bale: eight of them, heads and tails in turn, tied twice ---------- */
  const baleGeo = () => { // as long as a slab, lies on y = 0
    const k = new Kit(), body = new THREE.CylinderGeometry(1, 1, 1, 6, 3).rotateZ(PI / 2), A = body.attributes.position, back = col(0x3470cc), pale = col(0x9cc6f0), side = col(0xd6e9f9), belly = col(0xffffff); // drops the end caps below
    for (let i = 0; i < A.count; i++) { const u = A.getX(i) + 0.5, r = u < 0.1 ? 0.34 : u < 0.5 ? 0.92 : u < 0.9 ? 1 : 0.3; A.setXYZ(i, A.getX(i), A.getY(i) * r, A.getZ(i) * r); } body.setIndex(Array.from(body.index.array).slice(0, 6 * 3 * 6)); body.computeVertexNormals();
    const tail = new THREE.BufferGeometry(); tail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -1, 0.6, 0.75, -0.62, 0.35, 0, -1, 0.6, -0.75], 3)); tail.setIndex([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]); tail.computeVertexNormals();
    for (let l = 0; l < 2; l++) for (let i = 0; i < 4; i++) { const f = (i + l) & 1 ? 1 : -1, z = (i - 1.5) * 0.125, y = 0.075 + l * 0.115; if (l === 0 && (i === 1 || i === 2)) continue; // the two in the middle are never seen
      k.add(body, (c, x, y2) => c.copy(y2 > 0.35 ? i & 1 ? back : pale : y2 > -0.4 ? side : belly), { p: [f * 0.02, y, z], s: [f * 0.66, 0.084, 0.074], ao: 0.1 }); k.add(tail, i & 1 ? 0x3470cc : 0x7fb2ea, { p: [-f * 0.28, y, z], s: [f * 0.085, 0.07, 0.062], ao: 0 }); k.add(new THREE.OctahedronGeometry(0.026, 0), 0x14203f, { p: [f * 0.27, y + 0.055, z + 0.02], ao: 0 }); }
    for (const x of [-0.13, 0.13]) { const pts = []; for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 8 * TAU; pts.push([x, 0.135 + cos(a) * 0.155, sin(a) * 0.3]); } k.add(tube(pts, 0.026, 10, 3), 0xf2674e, { ao: 0 }); }
    k.add(new THREE.OctahedronGeometry(0.042, 0), 0xffd9a0, { p: [0.13, 0.285, 0], s: [1.2, 0.8, 1.6], ao: 0 }); return k.geometry();
  };
  const BALES = 150, bales = K.inst(baleGeo(), matte, BALES, true), bA = bales.instanceMatrix.array; let nB = 0;
  const bale = (x, y, z, yaw, tilt, s) => { if (nB < BALES) putM(bA, nB++, x, y, z, yaw, tilt, s, s, s); };

  /* ---------- The basin: t runs round its edge, 0 west, PI / 2 north ---------- */
  const LIP = [-0.05, 1.86], lipK = t => { t = wrap(t - 0.9) + 0.9; return ss(LIP[0] - 0.13, LIP[0] + 0.02, t) * (1 - ss(LIP[1] - 0.02, LIP[1] + 0.13, t)); }; // 1 where the river pours in
  const edge = { x: 0, z: 0, fx: 0, fz: 0 }, edgeAt = (t, e = 0) => { const c = cos(t), s = sin(t), nx = c / POOL.rx, nz = s / POOL.rz, l = hypot(nx, nz); edge.fx = nx / l; edge.fz = nz / l; edge.x = POOL.x - c * POOL.rx - edge.fx * e; edge.z = POOL.z - s * POOL.rz - edge.fz * e; return edge; }; // f points inward, e metres outward
  const landGeo = P => { // rim and north bank, from the edge outward until it is under water or under the old ground
    const N = 150, E = [-0.12, 0.02, 0.3, 0.7, 1.15, 1.6, 1.9, 2.15, 2.4, 2.65, 2.95, 3.4, 4.2], pos = [], idx = [], M = E.length; for (let i = 0; i <= N; i++) { const t = i / N * TAU, near = 0.5 + 0.5 * sin(t + 0.55); // near: 1 at the back, 0 on the side of the camera
      E.forEach((e0, j) => { const e = e0 * (1 + 0.06 * sin(t * 7)), o = edgeAt(t, e), d = seaD(o.x, o.z), k = 1 - lipK(t), base = -0.95 * ss(-0.6, 0.4, d) - 2 * ss(0.4, 3, d); let y = base + ss(0.05, -0.6, d) * (0.1 + (0.12 + 0.5 * near) * exp(-Math.pow((e0 - 0.75) / 0.85, 2)) * k + 0.09 * sin(o.x * 2.1 + o.z * 1.4) * sin(o.z * 1.7) + 0.16 * exp(-Math.pow((o.z - 9.75) / 0.5, 2)) * ss(7.6, 9, o.x)) - 0.35 * ss(3.5, 4.2, e0); if (j < 2) y = lerp(j ? -0.44 : -0.62, j ? 0.12 + 0.24 * near : -0.18, k); pos.push(o.x, y, o.z); }); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const cliffGeo = () => { // inside of the basin: a stepped, faceted wall
    const N = 46, prof = [[0.06, 0.05], [-0.4, 0.02], [-1.25, -0.16], [-1.6, -0.5], [-2.9, -0.66], [-3.25, -1.02], [-4.7, -1.2], [FOOT - 0.3, -1.4]], M = prof.length, pos = [], idx = []; for (let i = 0; i <= N; i++) { const t = (i % N) / N * TAU; prof.forEach(([y, e], j) => { const w = j > 1 ? 1 : 0, o = edgeAt(t + w * 0.03 * sin(i * 3.7 + j * 2.3), e + w * (0.15 * sin(i * 2.1 + j * 1.9) + 0.1 * sin(i * 5.3 + j))), k = lipK(t); pos.push(o.x, j < 2 ? lerp(y + (j ? 0 : 0.1 + 0.2 * (0.5 + 0.5 * sin(t + 0.55))), -0.5 - j * 0.2, k) : y + w * 0.16 * sin(i * 1.7 + j * 2.9), o.z); }); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); return g;
  };
  const LIPROCKS = [[0.42, 0.1, 0.46], [1.02, 0.0, 0.6], [1.5, 0.16, 0.36]]; // where stones part the water: t, e, size
  const landKit = (P, lit) => {
    const k = new Kit(), snow = col(P.snow), snow2 = col(P.snow2), ice = col(P.ice), r = seeded(23);
    k.add(landGeo(P), (c, x, y, z, nx, ny) => { c.copy(snow2).lerp(snow, ss(-0.5, 0.4, sin(x * 1.3) * sin(z * 1.6) + ny - 0.8)).lerp(ice, ss(-0.85, -0.25, seaD(x, z)) * 0.8); }, { ao: 0 });
    for (const [t, e, s] of LIPROCKS) { const o = edgeAt(t, e); rock(k, P, o.x, o.z, s, t * 7, SEA_Y - 0.06); }
    // Stones and snow at both ends of the lip, on the north bank and round the rim
    for (const [t, e, s, y] of [[-0.2, 0.25, 0.62, -0.1], [-0.42, 0.5, 0.42, 0], [2.02, 0.3, 0.72, -0.1], [2.24, 0.75, 0.55, 0.12], [2.75, 0.45, 0.5, 0.2], [3.3, 0.9, 0.7, 0.1], [3.42, 0.4, 0.4, 0.15], [4.15, 0.7, 0.55, 0.05], [4.9, 0.6, 0.45, 0.02], [5.5, 0.55, 0.5, 0], [5.72, 0.9, 0.32, 0]]) { const o = edgeAt(t, e); rock(k, P, o.x, o.z, s, t * 5 + 1, y); }
    for (const [x, z, s] of [[11.6, 9.55, 0.42], [13.1, 9.9, 0.55], [7.75, 9.95, 0.4], [10.9, 10.35, 0.24]]) rock(k, P, x, z, s, x * 3, 0);
    for (const [t, e, q, h] of [[2.45, 1.2, 0.9, 0.62], [2.95, 1.35, 1.0, 0.6], [3.75, 1.1, 0.95, 0.4], [4.6, 1.2, 0.9, 0.3]]) { const o = edgeAt(t, e); mound(k, P, o.x, o.z, q, h, 0.05); } mound(k, P, 12.4, 9.6, 0.95, 0.42, 0, 0.7); mound(k, P, 14.3, 10.5, 0.9, 0.5, 0, 0.9);
    for (const [t, e, s] of [[2.62, 1.5, 0.72], [3.1, 1.75, 0.9], [3.55, 1.5, 0.62]]) { const o = edgeAt(t, e); pine(k, P, o.x, o.z, s, 0.1, t * 9); }
    // Ice that hangs over the edge: icicles all along the back, frozen curtains beside the water
    const b1 = col(P.berg), b2 = col(P.berg2), w = col(P.snow); for (let i = 0; i < 40; i++) { const t = lerp(LIP[1] + 0.08, 4.5, (i + r() * 0.7) / 40), h = 0.35 + 0.75 * Math.pow(r(), 2) + 0.7 * exp(-Math.pow((t - LIP[1] - 0.2) / 0.3, 2)), o = edgeAt(t, -0.1); (P.night && i % 3 === 0 ? lit : k).add(new THREE.ConeGeometry(0.1 + h * 0.06, h, 5), P.night ? P.berg2 : i % 3 ? P.berg2 : P.berg, { p: [o.x, 0.12 - h / 2, o.z], r: [PI, 0, 0], ao: 0 }); }
    for (const [t, h, q] of [[1.96, 2.7, 0.34], [2.07, 1.9, 0.3], [2.17, 1.3, 0.24], [2.28, 0.85, 0.2]]) { const o = edgeAt(t, -0.16), g = lathe([[0, -1], [0.3, -0.86], [0.62, -0.5], [0.9, -0.16], [1, 0], [0.7, 0.12], [0, 0.16]], 7).toNonIndexed(); g.computeVertexNormals(); k.add(g, (c, x, y, z) => c.copy(b1).lerp(b2, ss(-1, -0.2, y + 0.25 * sin(x * 5 + z * 7))).lerp(w, ss(-0.05, 0.1, y)), { p: [o.x, 0.16, o.z], s: [q, h, q], ao: 0 }); }
    return k;
  };
  const cliffKit = P => {
    const k = new Kit(), a = col(mix(mix(P.rock, 0x4a55b0, 0.34), P.berg, 0.25)), b = col(mix(mix(P.rock, 0x39408f, 0.62), P.deep, 0.22)), i1 = col(P.berg), i2 = col(P.berg2), snow = col(P.snow), deep = col(mix(P.deep, 0x1b2f86, P.night ? 0.5 : 0.42));
    k.add(cliffGeo(), (c, x, y, z, nx, ny) => { const t = atan2(z - POOL.z, x - POOL.x), v = sin(t * 9 + 1) + 0.7 * sin(t * 17 + y * 0.6), str = sin(y * 3.4 + t * 5); c.copy(a).lerp(b, ss(-0.4, 0.7, str) * 0.7); c.lerp(i1, ss(0.35, 0.9, v) * 0.85); c.lerp(i2, ss(1.0, 1.5, v) * 0.7); c.lerp(deep, ss(-0.7, FOOT + 1, y) * 0.86); if (ny > 0.42) c.lerp(snow, ss(0.42, 0.7, ny) * (0.9 - 0.5 * ss(-1, FOOT, y))); if (y > -0.55) c.lerp(snow, ss(-0.55, -0.2, y)); }, { ao: 0 });
    return k;
  };

  /* ---------- Falling water: one sheet that starts on the river, runs with it to the edge and drops in an arc ----------
     aF: metres across, seconds of travel, -1..0 before the edge and 0..1 on the way down (2 = the pool), foam; aA: opacity */
  const NQ = 54, NR = 16, ND = 17, NV = NR + ND + 1, gx = new Float32Array((NQ + 1) * NV), gy = new Float32Array((NQ + 1) * NV), gz = new Float32Array((NQ + 1) * NV), gt = new Float32Array((NQ + 1) * NV), lipX = [], FALLG = 5.0, V0 = 1.6, TD = sqrt(2 * (SEA_Y - FOOT) / FALLG), flowF = new Float32Array((NQ + 1) * 2);
  const waterGeo = (() => {
    const pos = [], aF = [], aA = [], idx = [], p = new THREE.Vector2();
    for (let i = 0; i <= NQ; i++) {
      const q = i / NQ, o = edgeAt(lerp(LIP[0], LIP[1], q)), ex = o.x, ez = o.z, fx = o.fx, fz = o.fz, x0 = 6.1, z0 = lerp(16.0, 10.3, Math.pow(q, 0.8)), d = hypot(ex - x0, ez - z0), h1 = d * 0.5, h2 = d * lerp(0.4, 0.2, q); flowF[i * 2] = fx; flowF[i * 2 + 1] = fz;
      let T = 0, lx = x0, lz = z0; const len = d * 1.08, edgeM = min(q, 1 - q) * 9;
      for (let j = 0; j < NV; j++) {
        const at = i * NV + j; let x, y, z, k, a, w = 0;
        if (j <= NR) { const s = j / NR, u = 1 - s; x = u * u * u * x0 + 3 * u * u * s * (x0 + h1) + 3 * u * s * s * (ex - fx * h2) + s * s * s * ex; z = u * u * u * z0 + 3 * u * u * s * z0 + 3 * u * s * s * (ez - fz * h2) + s * s * s * ez; T += hypot(x - lx, z - lz) / lerp(0.95, V0, s * s); y = SEA_Y + 0.014; k = -(1 - s) * len / 3.2; a = ss(0.02, 0.4, s) * ss(0, lerp(1.1, 0.3, s), edgeM); }
        else { const t = (j - NR) / ND * TD * 1.03, e = V0 * t * (1 + 0.1 * sin(i * 0.9)); x = ex + fx * e; z = ez + fz * e; y = SEA_Y + 0.014 - 0.5 * FALLG * t * t; T += TD * 1.03 / ND; k = min(1, (SEA_Y - y) / (SEA_Y - FOOT)); a = 1; }
        for (const [t, e, s] of LIPROCKS) { const r = edgeAt(t, e), dx = x - r.x, dz = z - r.z, l = hypot(dx, dz), side = abs(dx * fz - dz * fx); w = max(w, (1 - ss(s * 0.9, s * 1.7, l)) * 1.2, j > NR ? (1 - ss(s * 0.5, s * 1.3, side)) * (1 - k) * 0.9 : 0); if (j > NR) a = min(a, max(ss(0.35, 0.95, side / s), ss(0.12, 0.42, k))); }
        lx = x; lz = z; gx[at] = x; gy[at] = y; gz[at] = z; gt[at] = T; pos.push(x, y, z); aF.push(q * 9, T, k, w); aA.push(a); if (j === NR) lipX.push(T);
      }
    }
    for (let i = 0; i < NQ; i++) for (let j = 0; j < NV - 1; j++) { const a = i * NV + j, b = a + NV; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    // The pool below, foaming where the water comes down
    const M = 7, V = 44, b0 = pos.length / 3; for (let m = 0; m <= M; m++) for (let i = 0; i < V; i++) { const t = i / V * TAU, e = -lerp(1.0, 4.2, m / M), o = edgeAt(t, 0), s = 1 + e / 4.3; pos.push(lerp(POOL.x, o.x, s), FOOT, lerp(POOL.z, o.z, s)); aF.push(0, 0, 2, clamp(exp(-Math.pow((e + 2.35) / 1.15, 2)) * 1.25 * max(lipK(t), 0.25), 0, 1)); aA.push(1); }
    for (let m = 0; m < M; m++) for (let i = 0; i < V; i++) { const a = b0 + m * V + i, b = b0 + m * V + (i + 1) % V; idx.push(a, a + V, b, a + V, b + V, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(aF, 4)); g.setAttribute('aA', new THREE.Float32BufferAttribute(aA, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
  })();
  const uFall = { value: new THREE.Color() }, uFallK = { value: 0.5 };
  const water = new THREE.Mesh(waterGeo, patch(new THREE.MeshLambertMaterial({ transparent: true, side: THREE.DoubleSide }), 'waterfall', {
    uni: { uNoise: U.noise, uT: U.time, uAur: U.aur, uShallow: G.shallow, uDeep: G.deep, uFoam: G.foam, uFall, uFallK },
    vPars: 'attribute vec4 aF; attribute float aA; varying vec4 vF; varying float vA; varying vec3 vW;', vMain: 'vF = aF; vA = aA; vW = position;',
    fPars: 'varying vec4 vF; varying float vA; varying vec3 vW; uniform sampler2D uNoise; uniform float uT, uAur, uFallK; uniform vec3 uShallow, uDeep, uFoam, uFall; float lightK;',
    fColor: `float k = vF.z; vec3 c; float al = vA; lightK = uFallK;
      if (k > 1.5) { vec2 p = vW.xz; float a = texture2D(uNoise, p*.10+vec2(uT*.030,-uT*.022)).g, b = texture2D(uNoise, p*.17+vec2(-uT*.034,uT*.041)).g, f = vF.w;
        c = mix(uDeep*.60, mix(uShallow,uDeep,.45), smoothstep(.36,.66,a)*.7+f*.3); c = mix(c, uFoam, smoothstep(.62-.34*f, .70-.26*f, a*.5+b*.5)*(.35+.65*f)); }
      else {
        float v = vF.y-uT, x = vF.x+.12*sin(vF.y*1.3); float n1 = texture2D(uNoise, vec2(x*.17, v*.20)).g, n2 = texture2D(uNoise, vec2(x*.38+.3, v*.27)).g, n3 = texture2D(uNoise, vec2(x*.10+.6, v*.09)).r, n4 = texture2D(uNoise, vec2(x*.62, v*.12+.2)).b;
        float near = smoothstep(-1.,-.05,k), fall = smoothstep(-.01,.035,k);
        // Still the river, faster and paler toward the edge
        vec3 r = mix(uShallow, uDeep, .46-.16*near); r = mix(r, uDeep, smoothstep(.55,.68,n2)*.35); r = mix(r, uFoam, max(smoothstep(.60-.055*near,.65-.045*near,n1)*.75, smoothstep(.60-.06*near,.66-.05*near,n2)*.55));
        // On the way down: bands of blue, white on top of them, all white at the foot
        float s = n1*.46+n2*.36+n4*.18; vec3 w = mix(uFall, mix(uShallow,uFoam,.42), smoothstep(.40,.60,n3*.4+n4*.6)); w = mix(w, uFoam, smoothstep(.515-.10*k,.60-.10*k,s)*.95); w = mix(w, uFoam, smoothstep(.62,1.,k)*.85);
        c = mix(r, w, fall); float lip = smoothstep(-.10,-.005,k)*(1.-smoothstep(.02,.15,k)); c = mix(c, uFoam, lip*smoothstep(.36,.50,n2*.6+n4*.4)*.95); c = mix(c, uFoam, clamp(vF.w,0.,1.)*smoothstep(.30,.50,n2)); lightK = mix(.0, uFallK, fall);
        if (k > .0) al *= smoothstep(.0,.10, vF.x+.18-n4*.3)*smoothstep(.0,.10, 9.18-vF.x-n4*.3); al *= 1.-smoothstep(.90,1.,k)*.55; }
      diffuseColor = vec4(c, al);`,
    fOut: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, lightK); if (vF.z > 0.) outgoingLight += uAur*uShallow*.10;' }));
  water.frustumCulled = false; water.renderOrder = 1; scene.add(water);

  // Rainbow in the mist by day, a green and violet shimmer at night. Black is clear: the colours are added.
  const bowG = (() => { const N = 30, B = 8, pos = [], c = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= B; j++) { const a = lerp(-0.1, PI * 0.98, i / N), r = 2.5 + j / B * 1.15; pos.push(cos(a) * r, sin(a) * r, 0); c.push(0, 0, 0); } for (let i = 0; i < N; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, b = a + B + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); return g; })();
  const paintBow = P => { const A = bowG.attributes.color, sets = P.night ? [0x000000, 0x6a3cff, 0x8a4dff, 0x2fd0ff, 0x35ffb0, 0x5dffa0, 0x2fd08a, 0x0a4a30, 0x000000] : [0x000000, 0x6b4dff, 0x3f8cff, 0x35d8c0, 0x7de05a, 0xffe04a, 0xff9a3c, 0xff4f5a, 0x000000], q = new THREE.Color(); for (let i = 0; i <= 30; i++) for (let j = 0; j <= 8; j++) { q.set(sets[j]).multiplyScalar(sin(clamp(i / 30, 0, 1) * PI) * (P.night ? 0.34 : 0.42)); A.setXYZ(i * 9 + j, q.r, q.g, q.b); } A.needsUpdate = true; };
  const bow = new THREE.Mesh(bowG, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide })); bow.rotation.order = 'YXZ'; bow.rotation.set(-PITCH, YAW, 0); bow.position.set(12.9, -3.2, 14.6); bow.renderOrder = 7; bow.frustumCulled = false; scene.add(bow);

  /* Blocks that go over the edge. `over` finds the streamline of the water a block sits in, `drift` moves it along. */
  const over = v => { const j8 = i => { let j = 0; while (j < NR && gx[i * NV + j + 1] < v.x) j++; return j; }; let best = 0, bd = 1e9; for (let i = 0; i <= NQ; i++) { const j = j8(i), a = i * NV + j, k = clamp((v.x - gx[a]) / (gx[a + 1] - gx[a] || 1), 0, 1), d = hypot(lerp(gx[a], gx[a + 1], k) - v.x, lerp(gz[a], gz[a + 1], k) - v.z); if (d < bd) { bd = d; best = i; v.T = lerp(gt[a], gt[a + 1], k); v.ox = v.x - lerp(gx[a], gx[a + 1], k); v.oz = v.z - lerp(gz[a], gz[a + 1], k); } } v.Tq = best; v.age = 0; v.splash = false; };
  const drift = (v, dt, O) => {
    const i = v.Tq * NV, giant = v.size === 'giant', big = v.size === 'big'; v.age += dt; v.T += dt * lerp(0.45, giant ? 0.92 : 1.05, ss(0, 1.1, v.age)); const tl = v.T - lipX[v.Tq], end = gt[i + NV - 1]; if (v.T > end + 0.9) return false;
    let j = 0; while (j < NV - 2 && gt[i + j + 1] < v.T) j++; const a = i + j, k = (v.T - gt[a]) / (gt[a + 1] - gt[a]), c = max(0, 1 - v.age * 0.7), fx = flowF[v.Tq * 2], fz = flowF[v.Tq * 2 + 1], lean = tl < -0.7 ? 0 : Math.pow(ss(-0.7, TD + 0.25, tl), 1.25) * (giant ? 2.1 : 2.9), hy = giant ? 2.4 : big ? 1.32 : 0.86, out = v.r * 0.55 * ss(-0.2, 0.7, tl);
    const x = lerp(gx[a], gx[a + 1], min(k, 1)) + v.ox * c + fx * out, z = lerp(gz[a], gz[a + 1], min(k, 1)) + v.oz * c + fz * out, y = lerp(gy[a], gy[a + 1], k) + hy * (giant ? 0.72 : 0.32) * (1 - 0.4 * ss(0, 1.2, tl));
    axis.set(fz, 0, -fx); qa.setFromAxisAngle(axis, lean); qb.setFromAxisAngle(UP, v.yaw); O.position.set(x, y, z); O.quaternion.copy(qa).multiply(qb); O.scale.setScalar(1); O.updateMatrix(); v.fade = 0;
    if (tl < 0.2) board(14, x - fx * out, SEA_Y + 0.05, z - fz * out, v.r * 2.8, v.yaw, -1, 0.02, 1, 1, 1, 0.9 * (1 - ss(-0.1, 0.2, tl))); else if (random() < dt * (giant ? 60 : 30)) bit(x + rr1() * v.r, y + rr1() * v.r, z + rr1() * v.r, fx + rr1() * 1.4, 1.5 + random() * 2, fz + rr1() * 1.4, 0.8, 0.05 + random() * 0.08, random() < 0.5 ? P.foam : P.berg2, 7);
    if (!v.splash && v.T > end - 0.12) { v.splash = true; plunge(x, z, giant ? 2.1 : big ? 1.25 : 0.85, giant); }
    return true;
  };
  const plunge = (x, z, s, giant) => { // a column of white water out of the basin
    const y = FOOT + 0.2; for (let i = 0; i < 26 * s; i++) { const a = random() * TAU, v = (0.6 + random() * 1.7) * s; bit(x + cos(a) * 0.5 * s, y, z + sin(a) * 0.5 * s, cos(a) * v, 6.2 + random() * 4.6 * min(1.5, s), sin(a) * v, 1.5, 0.07 + random() * 0.11, i % 3 === 0 ? P.berg2 : i % 3 === 1 ? P.foam : P.shallow, 8.5); }
    for (let i = 0; i < 13; i++) { const a = i * 2.4, v = s * (0.35 + (i % 3) * 0.3); puff(8, x + cos(a) * 0.4 * s, y + i * 0.12, z + sin(a) * 0.4 * s, cos(a) * v, 1.6 + (i % 5) * 0.9 * min(1.4, s), sin(a) * v, 1.0 + (i % 4) * 0.2, 1.1 * s, 2.6 * s, 0xffffff, 0.9); } for (let i = 0; i < 3; i++) puff(9, x, FOOT + 0.1, z, 0, 0, 0, 0.8 + i * 0.3, s, s * (3 + i), 0xffffff, 0.9);
    K.quake(giant ? 0.95 : s > 1 ? 0.42 : 0.25);
  };

  /* The wave a giant block leaves: a crest that runs outward and flattens */
  const waveK = new Kit(); { const pts = [[0.72, 0], [0.84, 0.32], [0.93, 0.82], [0.985, 1], [1.03, 0.72], [1.07, 0]], g = lathe(pts, 44); waveK.add(g, (c, x, y) => c.set(0x9fe6ef).lerp(lin(0xffffff), ss(0.45, 0.95, y)), { ao: 0 }); }
  const waves = [0, 1].map(() => { const m = new THREE.Mesh(waveK.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide })); m.visible = false; m.frustumCulled = false; m.userData.t = 9; m.renderOrder = 3; scene.add(m); return m; });
  const wave = (x, z) => { waves.forEach((m, i) => { m.userData.t = -0.16 * i; m.position.set(x, SEA_Y - 0.05, z); }); };

  /* ---------- Log boom ---------- */
  const LOGS = 6, BZ0 = 10.34, BZ1 = 15.86, BX = 7.62, joint = Array.from({ length: LOGS + 1 }, () => ({ x: 0, v: 0, y: 0 }));
  const boomGeo = P => { // one link: a log along z with iron bands, an eye and a buoy at its far end
    const k = new Kit(), L = (BZ1 - BZ0) / LOGS, bark = col(mix(P.wood, P.woodPale, 0.35)), dark = col(P.wood), pale = col(P.woodPale); k.add(lathe([[0, -0.37], [0.24, -0.37], [0.278, -0.33], [0.285, 0], [0.278, 0.33], [0.24, 0.37], [0, 0.37]], 11), (c, x, y, z, nx, ny) => abs(ny) > 0.8 ? c.copy(pale) : c.copy(bark).lerp(dark, 0.5 + 0.5 * sin(atan2(x, z) * 5)), { p: [0, 0, -0.08], r: [PI / 2, 0, 0], ao: 0 });
    for (const z of [-0.33, 0.17]) k.add(cyl(0.307, 0.307, 0.08, 11), P.metal2, { p: [0, 0, z], r: [PI / 2, 0, 0], ao: 0 }); k.add(rbox(0.24, 0.08, 0.36, 0.035), P.snow, { p: [-0.03, 0.27, -0.08], r: [0, 0.1, 0.1], ao: 0 });
    k.add(ring(0.085, 0.03, 4, 9), P.metal, { p: [0, 0.03, 0.33], r: [0, PI / 2, 0], ao: 0 }); k.add(ring(0.085, 0.03, 4, 9), P.metal, { p: [0, 0.03, -L / 2 + 0.0], r: [PI / 2, 0, 0], ao: 0 });
    k.add(ball(0.21, 10, 8), P.main, { p: [0, 0.13, L / 2], ao: 0 }); k.add(cyl(0.216, 0.216, 0.075, 12), P.cream, { p: [0, 0.14, L / 2], ao: 0 }); k.add(cyl(0.03, 0.04, 0.12, 6), P.metal2, { p: [0, 0.37, L / 2], ao: 0 }); return k.geometry();
  };
  let boom = null, posts = null;

  /* ---------- Rack and crate on the bank, both part of the `trawl` build ---------- */
  const rackKit = P => {
    const k = new Kit(); k.at([RACK.x + 0.62, 0, RACK.z - 0.42], [0, 0.55, 0], 1, () => { // two A-frames and a bar
      for (const s of [-1, 1]) { for (const q of [-1, 1]) k.add(cyl(0.05, 0.065, 1.6, 7), P.wood, { p: [s * 0.95, 0.76, q * 0.24], r: [-q * 0.31, 0, 0], ao: 0.2 }); k.add(ring(0.075, 0.025, 4, 9), P.cream, { p: [s * 0.95, 1.46, 0], r: [0, PI / 2, 0], ao: 0 }); k.add(dome(0.1, 8, 4), P.snow, { p: [s * 0.95, 1.55, 0], ao: 0 }); } k.add(caps(0.055, 2.2, 2, 7), P.woodDark, { p: [0, 1.48, 0], r: [0, 0, PI / 2], ao: 0 }); });
    k.at([CRATE.x, 0, CRATE.z], [0, 0, 0], 1, () => { // a flat crate
      k.add(rbox(2.56, 0.1, 1.24, 0.03), P.woodDark, { p: [0, 0.06, 0] }); for (let i = 0; i < 6; i++) k.add(rbox(0.4, 0.05, 1.16, 0.02), i & 1 ? P.wood : P.woodPale, { p: [-1.04 + i * 0.416, 0.125, 0], ao: 0 });
      for (const s of [-1, 1]) { k.add(rbox(2.68, 0.13, 0.08, 0.03), P.woodPale, { p: [0, 0.16, s * 0.64], ao: 0.1 }); k.add(rbox(2.68, 0.1, 0.075, 0.03), P.wood, { p: [0, 0.3, s * 0.64], ao: 0 }); k.add(rbox(0.08, 0.13, 1.3, 0.03), P.woodPale, { p: [s * 1.31, 0.16, 0], ao: 0.1 }); k.add(rbox(0.075, 0.1, 1.3, 0.03), P.wood, { p: [s * 1.31, 0.3, 0], ao: 0 }); for (const q of [-1, 1]) k.add(rbox(0.14, 0.42, 0.14, 0.04), P.second, { p: [s * 1.31, 0.21, q * 0.64], ao: 0 }); k.add(tube([[s * 1.36, 0.28, -0.22], [s * 1.47, 0.17, 0], [s * 1.36, 0.28, 0.22]], 0.03, 6, 5), P.cream, { ao: 0 }); } });
    return k;
  };
  const foldedKit = P => { // the net on its rack: a thick roll, floats, two poles leaning on it
    const k = new Kit(), a = col(0xd8b184), b = col(0xa9794f); k.at([RACK.x + 0.62, 0, RACK.z - 0.42], [0, 0.55, 0], 1, () => {
      for (const [y, z, r, L] of [[1.22, 0.05, 0.21, 1.25], [0.98, 0.1, 0.17, 1.05]]) { const g = new THREE.CapsuleGeometry(r, L, 4, 12); k.add(g, (c, x, y2, z2) => c.copy(sin(y2 * 21 + atan2(x, z2) * 3) * sin(y2 * 21 - atan2(x, z2) * 3) > 0.12 ? b : a), { p: [0, y, z], r: [0, 0, PI / 2], ao: 0.15 }); }
      for (const x of [-0.42, 0.42]) k.add(ring(0.27, 0.035, 5, 12), P.main, { p: [x, 1.14, 0.06], r: [0, PI / 2, 0], ao: 0 }); for (let i = 0; i < 6; i++) k.add(ball(0.095, 8, 6), i & 1 ? P.cream : P.main, { p: [-0.62 + i * 0.25, 0.78 + (i % 3) * 0.05, 0.22], ao: 0 });
      for (const s of [-1, 1]) k.add(cyl(0.05, 0.055, 1.75, 7), P.woodPale, { p: [s * 0.72, 0.84, 0.3], r: [-0.22, 0, s * 0.07], ao: 0.1 }); });
    return k;
  };
  const rings = new THREE.Mesh((() => { const k = new Kit(), g = (rx, rz, x, z) => { const q = new THREE.RingGeometry(0.93, 1, 48).rotateX(-PI / 2), A = q.attributes.position; for (let i = 0; i < A.count; i++) { const l = hypot(A.getX(i), A.getZ(i)), X = A.getX(i) / l, Z = A.getZ(i) / l, e = Math.pow(Math.pow(abs(X), 3.4) + Math.pow(abs(Z), 3.4), -1 / 3.4), w = l > 0.96 ? 0.11 : 0; A.setXYZ(i, x + X * e * (rx + w), 0.02, z + Z * e * (rz + w)); } k.add(q, 0xffffff, { ao: 0 }); }; g(1.6, 0.92, CRATE.x, CRATE.z); g(0.86, 0.72, RACK.x - 0.05, RACK.z + 0.12); return k.geometry(); })(), decal({ color: 0xffffff, opacity: 0.55 })); rings.renderOrder = 1; rings.visible = false; scene.add(rings);
  let rack = null, folded = null;

  /* ---------- The net in use. Its own space: open side toward +z, the otter in front of it ---------- */
  const HALF = 1.2, MOUTH = 0.62, TAIL = -1.62, NU = 14, NW = 10, net = new THREE.Group(), bagG = new THREE.PlaneGeometry(1, 1, NU, NW), bagP = bagG.attributes.position; { const uv = bagG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8, uv.getY(i) * 7); }
  const bag = new THREE.Mesh(bagG, netM); bag.frustumCulled = false; bag.renderOrder = 3; net.add(bag); net.visible = false; scene.add(net); let frame = null;
  const widthAt = v => sqrt(max(0, 1 - Math.pow(v, 2.6))) * HALF, bulge = { h: 0, w: 1 };
  const shapeBag = (k, t) => { // v: 0 mouth .. 1 tail, u: across
    bulge.h = lerp(0.34, 0.98, ss(0, 1, k)); bulge.w = lerp(0.94, 1.12, k); const A = bagP.array; let o = 0;
    for (let j = 0; j <= NW; j++) for (let i = 0; i <= NU; i++) { const v = 1 - j / NW, u = i / NU * PI, swell = lerp(0.72, 1, ss(0, 0.45, v)) * (1 - Math.pow(v, 5)), w = widthAt(v * 0.995) * lerp(1, bulge.w, ss(0, 0.5, v)), wob = 0.035 * k * sin(t * 6.5 + v * 7 + i * 1.3); A[o++] = -cos(u) * w; A[o++] = 0.04 + sin(u) * (bulge.h * swell + (1 - v) * (1 - v) * 0.2 * (1 - k) + wob); A[o++] = lerp(MOUTH, TAIL - 0.12 * k, v); }
    bagP.needsUpdate = true;
  };
  const frameKit = P => {
    const k = new Kit(), pts = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * PI, v = sin(a); pts.push([-cos(a) * HALF * 1.03, 0.05, lerp(MOUTH, TAIL, Math.pow(v, 0.8))]); } k.add(tube(pts, 0.045, 40, 6), P.cream, { ao: 0 });
    for (let i = 1; i < 18; i += 2) k.add(ball(i % 4 === 1 ? 0.13 : 0.11, 9, 7), i % 4 === 1 ? P.main : P.yellow, { p: [pts[i][0], 0.07, pts[i][2]], ao: 0 });
    for (const s of [-1, 1]) { k.add(cyl(0.06, 0.07, 1.75, 8), P.woodPale, { p: [s * (HALF + 0.05), 0.45, MOUTH], r: [0.08, 0, -s * 0.1], ao: 0.1 }); k.add(ring(0.075, 0.03, 5, 10), P.metal2, { p: [s * (HALF + 0.1), 0.9, MOUTH + 0.03], r: [PI / 2, 0, 0], ao: 0 }); k.add(ring(0.075, 0.03, 5, 10), P.main, { p: [s * (HALF + 0.12), 1.12, MOUTH + 0.05], r: [PI / 2, 0, 0], ao: 0 }); k.add(ball(0.08, 8, 6), P.main, { p: [s * (HALF + 0.14), 1.33, MOUTH + 0.07], ao: 0 }); }
    k.add(tube([[-HALF - 0.1, 0.92, MOUTH + 0.03], [-0.6, 0.7, MOUTH + 0.02], [0, 0.62, MOUTH], [0.6, 0.7, MOUTH + 0.02], [HALF + 0.1, 0.92, MOUTH + 0.03]], 0.035, 16, 5), P.cream, { ao: 0 }); for (const x of [-0.62, 0, 0.62]) k.add(ball(0.09, 8, 6), x ? P.yellow : P.main, { p: [x, x ? 0.71 : 0.63, MOUTH], ao: 0 }); return k;
  };
  const ropes = [K.makeRope(), K.makeRope()]; for (const r of ropes) r.castShadow = false;
  // Seats of the fish in the bag: packed outward from the tail end, in two layers
  const HAUL = 45, seat = Array.from({ length: HAUL }, (_, i) => { const a = i * 2.39996, r = sqrt((i + 0.5) / HAUL); return { x: cos(a) * r, z: sin(a) * r, h: 1 - r * r, yaw: a * 1.7, ph: i * 1.9, l: (i * 7 % 5) / 5 }; });

  /* Fish that leap from the net into the crate, and the bales that wait for them */
  const LEAP = 48, leapers = Array.from({ length: LEAP }, () => ({ t: 9, d: 1, x: 0, z: 0, tx: 0, tz: 0, h: 1, s: 1, yaw: 0, ph: 0 })), last = { x: RACK.x, z: RACK.z, h: 0, load: 0, on: false }; let hold = 0, holdT = 0, popped = 0, popT = 9;
  const crateSpot = { x: 0, y: 0, z: 0, yaw: 0 }, crateSlot = i => { const c = i % 6, l = floor(i / 6); crateSpot.x = CRATE.x - 0.83 + (c % 3) * 0.83; crateSpot.z = CRATE.z - 0.29 + floor(c / 3) * 0.58; crateSpot.y = 0.15 + l * 0.235; crateSpot.yaw = ((l * 5 + c * 3) % 5 - 2) * 0.022; return crateSpot; };

  /* ---------- The swarm ---------- */
  const SWARM = 70, sx = new Float32Array(SWARM), sz = new Float32Array(SWARM), lane = new Float32Array(SWARM), sp = new Float32Array(SWARM), ph = new Float32Array(SWARM), size = new Float32Array(SWARM), head = new Float32Array(SWARM), live = new Uint8Array(SWARM), sq = new Float32Array(SWARM), pullIn = new Float32Array(SWARM); let nLive = 0, first = true;
  const drop = (i, x) => { sx[i] = x; lane[i] = 10.95 + random() * 4.3; sz[i] = lane[i]; sp[i] = 0.35 + random() * 0.5; ph[i] = random() * TAU; sq[i] = 0.8 + random() * 0.45; head[i] = -PI / 2; pullIn[i] = 0; };
  for (let i = 0; i < SWARM; i++) drop(i, lerp(-7.4, 7.9, random()));

  let P = K.P, landM = null, cliffM = null, churn = 0, drip = 0, load = 0, tension = 0;
  const theme = home => {
    P = K.P; const lit = new Kit(); uFall.value.set(mix(P.berg, P.deep, P.night ? 0.4 : 0.22)); uFallK.value = P.night ? 0.42 : 0.5; paintBow(P); landM = landKit(P, lit).mesh(matte); cliffM = cliffKit(P).mesh(matte, { cast: false, receive: false }); home.add(landM, cliffM); if (lit.idx.length) { landM.add(lit.mesh(K.glow, { cast: false, receive: false })); }
    if (boom) { scene.remove(boom); boom.geometry.dispose(); boom.dispose(); } boom = K.inst(boomGeo(P), matte, LOGS, true); boom.count = 0; boom.visible = false;
    { const k = new Kit(); for (const [z, s] of [[BZ0 - 0.22, 1], [BZ1 + 0.24, -1]]) { logUp(k, P, BX, z, 1.0, 0.17, -0.25); k.add(ring(0.19, 0.04, 5, 12), P.metal2, { p: [BX, 0.12, z], r: [PI / 2, 0, 0], ao: 0 }); k.add(ring(0.19, 0.035, 5, 12), P.main, { p: [BX, 0.42, z], r: [PI / 2, 0, 0], ao: 0 }); } posts = k.mesh(matte, { cast: false }); posts.visible = false; home.add(posts); }
    rack = rackKit(P).mesh(matte); folded = foldedKit(P).mesh(matte); home.add(rack, folded); if (frame) { net.remove(frame); frame.geometry.dispose(); } frame = frameKit(P).mesh(matte); net.add(frame); layout();
  };
  const layout = () => { if (!rack) return; const b = S.built; boom.visible = posts.visible = !!b.boom; rack.visible = rings.visible = !!b.trawl; folded.visible = !!b.trawl && !S.trawl.on; if (!b.trawl) hold = 0; };
  const built = id => {
    if (id === 'boom') { K.dropIn(boom); K.dropIn(posts); for (let i = 0; i < 40; i++) { const z = lerp(BZ0, BZ1, random()); bit(BX + rr1() * 0.4, SEA_Y, z, rr1() * 2, 3 + random() * 3, rr1() * 2, 1, 0.06 + random() * 0.08, i & 1 ? P.foam : P.shallow, 10); } for (let i = 0; i < 6; i++) puff(9, BX, SEA_Y + 0.06, lerp(BZ0, BZ1, (i + 0.5) / 6), 0, 0, 0, 1 + i * 0.1, 0.8, 3, 0xffffff, 0.85); }
    if (id === 'trawl') { K.dropIn(rack); K.dropIn(folded); snowBurst(RACK.x, RACK.z, 12, 2.4); snowBurst(CRATE.x, CRATE.z, 16, 2.6); }
  };
  const splashAt = (x, z, n) => { for (let i = 0; i < n; i++) bit(x + rr1() * 1.2, SEA_Y, z + rr1() * 1.2, rr1() * 2.2, 2.4 + random() * 3, rr1() * 2.2, 0.8, 0.05 + random() * 0.07, i & 1 ? P.foam : P.shallow, 10); puff(9, x, SEA_Y + 0.06, z, 0, 0, 0, 0.8, 1, 4, 0xffffff, 0.8); };
  const event = e => {
    if (e.type === 'trawl-take') { snowBurst(RACK.x + 0.4, RACK.z - 0.2, 8, 1.6); first = true; }
    else if (e.type === 'trawl-drop' || e.type === 'crate-full') { puff(8, last.x, 0.4, last.z, 0, 0.6, 0, 0.6, 0.8, 2.2, 0xffffff, 0.8); snowBurst(RACK.x + 0.4, RACK.z - 0.2, 8, 1.6); }
    else if (e.type === 'trawl-full') { splashAt(e.x, e.z, 26); for (let i = 0; i < 6; i++) puff(7, e.x + rr1(), 0.4 + random(), e.z + rr1(), 0, 0.8, 0, 0.8, 0.25, 0.7); }
    else if (e.type === 'trawl-in') { // everything leaps across; the bales show once the fish have landed
      const n = min(LEAP, max(10, round(last.load * 0.75))); hold = min(S.bales.length, e.n); holdT = 0.62; popT = 9; splashAt(last.x, last.z, 20);
      for (let i = 0; i < n; i++) { const f = leapers[i], st = seat[i % HAUL], c = cos(last.h), s = sin(last.h), lx = st.x * 0.8, lz = -0.7 + st.z * 0.7; f.t = -i / n * 0.75; f.d = 0.55 + random() * 0.2; f.x = last.x + c * lx + s * lz; f.z = last.z - s * lx + c * lz; f.tx = CRATE.x + rr1() * 0.95; f.tz = CRATE.z + rr1() * 0.4; f.h = 1.3 + random() * 1.1; f.s = 1.05 + random() * 0.3; f.ph = random() * TAU; f.yaw = atan2(f.tx - f.x, f.tz - f.z); }
    }
  };
  const reset = () => { for (const f of leapers) f.t = 9; hold = 0; for (const m of waves) m.userData.t = 9; load = 0; for (const j of joint) j.x = j.v = 0; first = true; };
  const begin = () => { nF = nB = 0; };

  /* ---------- Per-frame work ---------- */
  const spray = (t, n) => { // mist and drops are worked out from the clock, nothing to store
    const f = lin(P.foam), a = P.night ? 0.26 : 0.4, still = calm ? 0.35 : 1;
    for (let i = 0; i < 17; i++) { const u = frac(t * (0.10 + (i % 5) * 0.013) * still + i * 0.381), o = edgeAt(lerp(0.3, 1.8, frac(i * 0.618)), -1.9 - (i % 3) * 0.55 - u * 0.9), s = lerp(1.0, 2.9, u) * (0.8 + (i % 4) * 0.12); board(8, o.x + sin(t * 0.5 + i) * 0.2, FOOT + 0.5 + u * (2.1 + (i % 3) * 0.6), o.z, s, i, 1, 0.9, f.r, f.g, f.b, a * sin(u * PI) * (i % 3 === 2 ? 0.7 : 1)); }
    for (let i = 0; i < 10; i++) { const u = frac(t * 0.045 * still + i * 0.287), o = edgeAt(lerp(1.2, 3.9, frac(i * 0.618 + 0.2)) + u * 0.35, -1.9 - (i % 4) * 0.62); board(8, o.x, FOOT + 0.45 + u * 1.5, o.z, lerp(2.2, 4.0, u), i * 1.3, 1, 0.6, f.r, f.g, f.b, a * 0.8 * sin(u * PI)); } // haze that drifts across the basin
    for (let i = 0; i < 7; i++) { const o = edgeAt(lerp(0.1, 1.85, (i + 0.5) / 7), -2.3); board(8, o.x, FOOT + 0.25 + 0.1 * sin(t * 3 + i * 2), o.z, 1.9 + 0.25 * sin(t * 2.3 + i * 1.7), i, 1, 0.7, f.r, f.g, f.b, a * 1.35); }
    for (let i = 0; i < 9; i++) { const u = frac(t * 0.62 + i * 0.29), o = edgeAt(lerp(0.2, 1.8, frac(i * 0.7236 + floor(t * 0.62 + i * 0.29) * 0.37)), -2.35); board(14, o.x, FOOT + 0.06, o.z, 0.7 + u * 2.1, i, -1, 0.05, f.r, f.g, f.b, 0.75 * (1 - u)); }
    for (let i = 0; i < 26; i++) { const c = t * (0.55 + (i % 4) * 0.07) + i * 0.137, u = frac(c), o = edgeAt(lerp(0.02, 1.84, frac(i * 0.618 + floor(c) * 0.27)), 0.1 - u * 2.0), y = SEA_Y + 0.12 + (0.7 + (i % 3) * 0.35) * u - 3.1 * u * u; board(8, o.x, y, o.z, 0.13 + (i % 3) * 0.05, 0, 1, 0.25, f.r, f.g, f.b, 0.95 * (1 - u * u)); }
  };
  const swarm = (dt, t) => {
    const on = !!S.built.trawl && !!S.built.ice, want = on ? min(SWARM, round(S.swarm / T0.swarm * SWARM)) : 0, n = S.trawl; let k = 0, far = -1, fd = 1e9;
    for (let i = 0; i < SWARM; i++) if (live[i]) { k++; if (nLive > want) { const d = n.on ? hypot(sx[i] - n.x, sz[i] - n.z) : i; if (d < fd && pullIn[i] === 0) { fd = d; far = i; } } } nLive = k; if (far >= 0 && k > want) { if (n.on && fd < 3) pullIn[far] = 0.001; else live[far] = 0; } // caught ones slip into the bag
    if (k < want) for (let i = 0; i < SWARM; i++) if (!live[i] && size[i] < 0.02) { live[i] = 1; drop(i, first ? lerp(-7.4, 7.9, random()) : random() < 0.5 ? lerp(5.5, 8, random()) : lerp(-7.4, 7.9, random())); k++; if (!first || k >= want) break; } first = false;
    if (!k || !onScreen(0, 13, 9.5)) return; const p = S.player, ox = 0.16, oz = -0.09; // shadows fall on the river bed, away from the sun
    for (let i = 0; i < SWARM; i++) {
      size[i] += ((live[i] ? 1 : 0) - size[i]) * min(1, dt * 4); if (!live[i] && size[i] < 0.02) continue; let vz = (lane[i] - sz[i]) * 0.7 + sin(t * 0.8 + ph[i]) * 0.12, vx = -sp[i] * (1 + 0.5 * sin(t * 0.9 + ph[i] * 3)), x = sx[i], z = sz[i], fast = 0;
      if (pullIn[i] > 0) { pullIn[i] += dt * 2.2; const q = min(1, dt * 7); sx[i] += (n.x - x) * q; sz[i] += (n.z - z) * q; if (pullIn[i] > 1 || !n.on) { live[i] = 0; size[i] = 0; pullIn[i] = 0; } }
      else {
        for (let j = 0; j < S.ice.length; j++) { const b = S.ice[j], dx = x - b.x, dz = z - b.z, r = b.r + 0.5; if (dx > -r && dx < r + 1.3 && abs(dz) < r) { const s = dz > 0 ? 1 : -1, q = (r - abs(dz)) / r; vz += s * q * (dx > 0 ? 3.2 : 1.2); if (dx < r && dx > 0) vx += q * 0.7; fast = max(fast, q); } }
        if (p.wading) { const dx = x - p.x, dz = z - p.z; if (dx > -1 && dx < 1.7 && abs(dz) < 1) { const q = 1 - abs(dz); vz += (dz > 0 ? 1 : -1) * q * 3.4; fast = max(fast, q); } }
        sx[i] = x += (vx - fast * 0.4) * dt; sz[i] = z = clamp(z + vz * dt, 10.85, 15.45); if (x < -7.5) { drop(i, 8.1); size[i] = 0; }
      }
      const s = size[i] * sq[i], a = atan2(vx, vz); head[i] += wrap(a - head[i]) * min(1, dt * 5); const roll = 0.75 + 0.35 * sin(t * 1.3 + ph[i]), y = SEA_Y + 0.075; fish(sx[i], y, sz[i], head[i], (i & 1 ? 1 : -1) * roll, s, s * 0.8, s * 1.05, ph[i], 0.75 + fast * 0.5, 0.2);
      board(8, sx[i] + ox, SEA_Y + 0.02, sz[i] + oz, 0.72 * s, -head[i] + PI / 2, -0.5, 0.004, shadeC.r * 0.35, shadeC.g * 0.45, shadeC.b * 0.62, 0.42 * size[i]);
    }
  };
  const drag = (dt, t, me) => {
    const n = S.trawl, p = S.player, mx = sim_max(), k = clamp(n.load / mx, 0, 1); folded.visible = !!S.built.trawl && !n.on; net.visible = n.on; ropes[0].visible = ropes[1].visible = false; if (!n.on) { load = k; last.on = false; return; }
    load += (k - load) * min(1, dt * 6); const d = seaD(n.x, n.z), wet = ss(-0.35, 0.25, d), y = lerp(0.03, SEA_Y + 0.02, wet), c = cos(n.heading), s = sin(n.heading), speed = last.on ? hypot(n.x - last.x, n.z - last.z) / max(dt, 1e-3) : 0; tension += ((p.moving ? 1 : 0) - tension) * min(1, dt * 6);
    net.position.set(n.x, y + (wet > 0.5 ? sin(t * 2.3) * 0.025 : 0), n.z); net.rotation.set(-0.05 * tension, n.heading, sin(t * 1.9) * 0.025 * wet); shapeBag(load, t);
    for (let i = 0; i < 2; i++) { const q = i ? 1 : -1, hx = p.x + cos(p.heading) * q * 0.27 - sin(p.heading) * 0.12, hz = p.z - sin(p.heading) * q * 0.27 - cos(p.heading) * 0.12, X = q * (HALF + 0.1), Z = MOUTH + 0.03; K.setRope(ropes[i], hx, 1.04 + me.root.position.y, hz, n.x + c * X + s * Z, net.position.y + 0.9, n.z - s * X + c * Z, lerp(0.3, 0.04, tension)); } // over the shoulders to the pole on the same side
    const cnt = n.load < 0.5 ? 0 : clamp(ceil(load * HAUL), 1, HAUL), sprd = 0.45 + 0.55 * sqrt(load); for (let i = 0; i < cnt; i++) { const q = seat[i], w = t * 8 + q.ph, X = q.x * sprd * 0.95, Z = -0.62 + q.z * sprd * 0.86, H = 0.1 + (bulge.h - 0.16) * q.h * (0.35 + 0.65 * q.l) + 0.04 * sin(w * 1.3); fish(n.x + c * X + s * Z, net.position.y + H, n.z - s * X + c * Z, n.heading + q.yaw + 0.4 * sin(w * 0.7), 0.9 + 0.5 * sin(w), 1, 1, 1, q.ph, 1.5, 0); }
    if (wet > 0.5) { // churned water, drops, wake
      const go = min(1, speed / 1.4), a = 0.5 + 0.5 * go; board(14, n.x - s * 0.5, SEA_Y + 0.05, n.z - c * 0.5, 3.0 + 0.12 * sin(t * 5), t * 0.6, -1, 0.02, 1, 1, 1, 0.75 * a); board(14, n.x - s * 0.5, SEA_Y + 0.055, n.z - c * 0.5, 3.45 + 0.15 * sin(t * 4 + 1), -t * 0.45, -1, 0.02, 1, 1, 1, 0.5 * a);
      churn += dt * (0.8 + go * 6); while (churn > 1) { churn--; const q = random() < 0.5 ? 1 : -1, X = q * (1.1 + random() * 0.2), Z = lerp(MOUTH, -1.2, random()); puff(random() < 0.6 ? 9 : 8, n.x + c * X + s * Z, SEA_Y + 0.08, n.z - s * X + c * Z, -s * 0.4, 0.12, -c * 0.4, 0.9, 0.4, 1.5, 0xffffff, 0.7); }
      drip += dt * (3 + go * 10 + load * 8); while (drip > 1) { drip--; const X = rr1() * 1.1, Z = lerp(MOUTH, TAIL, random()); bit(n.x + c * X + s * Z, net.position.y + 0.3 + load * 0.5, n.z - s * X + c * Z, rr1() * 0.9, 1.2 + random() * 1.4, rr1() * 0.9, 0.6, 0.04 + random() * 0.04, random() < 0.5 ? P.foam : P.shallow, 9); }
    } else if (speed > 0.4 && random() < dt * 14) bit(n.x + rr1(), 0.06, n.z + rr1(), rr1(), 1.2, rr1(), 0.4, 0.05, P.snow, 9);
    last.x = n.x; last.z = n.z; last.h = n.heading; last.load = n.load; last.on = true;
  };
  const sim_max = () => K.sim.trawlMax();
  const crate = (dt, t) => {
    if (hold > 0) { holdT -= dt; if (holdT <= 0) { holdT = 0.09; hold--; popT = 0; popped = S.bales.length - hold - 1; const q = crateSlot(max(0, popped)); puff(8, q.x, q.y + 0.25, q.z, 0, 0.6, 0, 0.4, 0.4, 1.0, 0xffffff, 0.8); for (let i = 0; i < 4; i++) bit(q.x, q.y + 0.2, q.z, rr1() * 1.6, 2 + random() * 1.5, rr1() * 1.6, 0.6, 0.05, i & 1 ? P.foam : P.shallow, 9); } } popT += dt;
    for (let i = 0; i < LEAP; i++) { const f = leapers[i]; if (f.t >= 1) continue; f.t += dt / f.d; if (f.t < 0) { if (f.t > -1) fish(f.x, SEA_Y + 0.25 + 0.05 * sin(t * 12 + f.ph), f.z, f.ph, 1, f.s, f.s, f.s, f.ph, 1.5, 0); continue; } if (f.t >= 1) { if (i % 2 === 0) puff(8, f.tx, 0.35, f.tz, 0, 0.5, 0, 0.35, 0.2, 0.6, 0xffffff, 0.7); continue; } const u = f.t, x = lerp(f.x, f.tx, u), z = lerp(f.z, f.tz, u), y = lerp(SEA_Y + 0.2, 0.3, u) + sin(u * PI) * f.h; fish(x, y, z, f.yaw, sin(u * 9 + f.ph) * 0.9, f.s, f.s, f.s, f.ph, 1.6, 0); if (random() < dt * 9) bit(x, y, z, rr1() * 0.5, 0.4, rr1() * 0.5, 0.5, 0.045, P.foam, 9); }
    if (S.built.trawl && onScreen(CRATE.x, CRATE.z, 2.5)) { const n = max(0, S.bales.length - hold); for (let i = 0; i < n; i++) { const q = crateSlot(i), b = i === popped && popT < 0.35 ? 1 + 0.35 * sin(popT / 0.35 * PI) : 1; bale(q.x, q.y, q.z, q.yaw, 0, 1.03 * b); } }
  };
  const boomFrame = (dt, t) => {
    if (!S.built.boom || !onScreen(BX, 13, 3.5)) { boom.count = 0; return; } boom.count = LOGS; const A = boom.instanceMatrix.array, L = (BZ1 - BZ0) / LOGS;
    for (let i = 0; i <= LOGS; i++) { const j = joint[i], z = lerp(BZ0, BZ1, i / LOGS); let want = i % LOGS ? 0.07 + 0.05 * sin(t * 0.9 + i * 1.3) : 0; if (i % LOGS) for (let b = 0; b < S.ice.length; b++) { const q = S.ice[b], g = q.x + q.r - 7.3; if (g > 0) want += min(1, g * 5) * (q.size === 'giant' ? 0.62 : q.size === 'big' ? 0.42 : 0.28) * exp(-Math.pow((z - q.z) / (q.r * 0.95), 2)); } want = min(want, 0.75); j.v += ((want - j.x) * 60 - j.v * 7) * dt; j.x = clamp(j.x + j.v * dt, -0.2, 0.9); j.y = i % LOGS ? 0.05 * sin(t * 1.7 + i * 1.9) : 0.08; }
    for (let i = 0; i < LOGS; i++) { const a = joint[i], b = joint[i + 1], dx = b.x - a.x, l = hypot(dx, L), yaw = atan2(dx, L), roll = 0.13 * sin(t * 1.2 + i * 2.3), z = lerp(BZ0, BZ1, (i + 0.5) / LOGS), x = BX + (a.x + b.x) / 2, y = SEA_Y + 0.09 + (a.y + b.y) / 2; putM(A, i, x, y, z, yaw, roll, 1, 1, l / L); board(14, x - 0.02, SEA_Y + 0.04, z, 0.98 + 0.05 * sin(t * 2 + i), t * 0.2 + i, -1, 0.01, 1, 1, 1, 0.5 + abs(dx) * 0.6); }
    boom.instanceMatrix.needsUpdate = true;
  };
  const frameAll = (dt, me) => {
    const t = K.time, see = onScreen(11.2, 14.6, 6.4); water.visible = bow.visible = cliffM.visible = see; landM.visible = onScreen(12, 15, 8.5); if (see) { spray(t); bow.material.opacity = 0.75 + 0.25 * sin(t * 0.6); }
    for (const m of waves) { const w = m.userData; if (w.t > 1) { m.visible = false; continue; } w.t += dt / 1.05; const u = clamp(w.t, 0, 1), r = lerp(1.2, 6.4, 1 - (1 - u) * (1 - u)); m.visible = w.t > 0; m.scale.set(r, 0.95 * Math.pow(1 - u, 1.3) + 0.02, r); m.material.opacity = 0.85 * (1 - ss(0.55, 1, u)); }
    boomFrame(dt, t); swarm(dt, t); drag(dt, t, me); crate(dt, t);
  };
  const end = () => { shoal.count = nF; shoal.visible = nF > 0; if (nF) shoal.instanceMatrix.needsUpdate = iF.needsUpdate = true; bales.count = nB; bales.visible = nB > 0; if (nB) bales.instanceMatrix.needsUpdate = true; if (boom) boom.visible = !!S.built.boom && boom.count > 0; };

  return { theme, layout, built, event, reset, begin, frame: frameAll, end, bale, crateSlot, over, drift, wave };
};
