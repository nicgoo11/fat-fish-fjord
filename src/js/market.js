/* Fat Fish Fjord: the winter market west of the yard, and the cold store. Drawing only, called by world.js with its own tools (`K`).
   Order of this file: small fish, the forest, the grove's standing things, lagoon, stall, grill, presents, bear, helpers, cold store, then the per-frame work. */
window.FJ = window.FJ || {};
FJ.makeMarket = K => {
  const { TAU, clamp, lerp, ss, wrap, seeded, Kit, rbox, ball, dome, caps, cyl, ring, lathe, tube, plate, spline, col, mix, rig, eyes, mound, rock, pine, logUp, patch, RIM, GLOSS, BROWN, SLAB, LAG, LAG_GLSL, lagE, lagW, landY, seaD,
    C, S, sim, scene, U, G, M, UX, UZ, RX, RZ, YAW, matte, gloss, rimU, rimP, glossP, flat, decal, putM, iattr, board, puff, bit, fly, slab, slabB, lin, rr1, confetti, snowBurst, ripple, onScreen, shadeC, canvasOf, texOf, disc, poly } = K;
  const { sin, cos, abs, min, max, PI, hypot, atan2, floor, random } = Math, GR = C.grove, Q = GR.grill, ST = C.store, TR = GR.tree, WL = -0.1; // WL: level of the lagoon's water
  const RED = 0xe23b3f, RED2 = 0xb9282f, WHITE = 0xfffaf2, GREEN = 0x1f8a63, INKY = 0x231d33;
  const O = new THREE.Object3D(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), axis = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), at2 = { x: 0, y: 0, z: 0 };

  /* ---------- Small fish: the school, the stacks and the spits all come out of one pool ---------- */
  const herringGeo = () => { // nose along +z, back up, middle at the origin, 0.8 long
    const k = new Kit(), N = 8, V = 8, pos = [], idx = [], prof = spline([[0, 0.2], [0.1, 0.6], [0.34, 1], [0.6, 0.84], [0.86, 0.38], [1, 0.22]]);
    for (let i = 0; i <= N; i++) { const u = i / N, r = prof(u); for (let j = 0; j < V; j++) { const a = j / V * TAU; pos.push(sin(a) * r * 0.125, cos(a) * r * 0.185, 0.4 - u * 0.62); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < V; j++) { const a = i * V + j, b = i * V + (j + 1) % V; idx.push(a, b, a + V, b, b + V, a + V); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const back = col(0x1f55a4), mid = col(0x86c4ea), side = col(0xe3eff5), white = col(0xffffff); k.add(g, (c, x, y) => c.copy(y > 0.04 ? back : y > -0.015 ? mid : y > -0.08 ? side : white), { ao: 0 });
    k.add(plate(s => { s.moveTo(-0.03, 0.035); s.lineTo(0.2, 0.17); s.lineTo(0.13, 0); s.lineTo(0.2, -0.17); s.lineTo(-0.03, -0.035); }, 0.03, 0, 1), 0x1d4f97, { p: [0, 0, -0.2], r: [0, PI / 2, 0], ao: 0 });
    k.add(plate(s => { s.moveTo(-0.08, -0.03); s.lineTo(0.05, 0.075); s.lineTo(0.1, -0.03); }, 0.025, 0, 1), 0x1d4f97, { p: [0, 0.17, 0.05], r: [0, PI / 2, 0], ao: 0 });
    for (const s of [-1, 1]) { k.add(new THREE.OctahedronGeometry(0.046, 0), 0xffffff, { p: [s * 0.078, 0.035, 0.285], ao: 0 }); k.add(new THREE.OctahedronGeometry(0.031, 0), 0x101830, { p: [s * 0.108, 0.035, 0.292], ao: 0 }); }
    return k.geometry();
  };
  const LITTLES = 230, hG = herringGeo(), sG = hG.clone(), iH = iattr(hG, 'iH', LITTLES, 4), SCH = 60, iS = iattr(sG, 'iH', SCH + 1, 4);
  const littleM = patch(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x666666, shininess: 60 }), 'little', { uni: { uRim: U.rim, uGloss: { value: 0.2 }, uT: U.time },
    vPars: 'attribute vec4 iH; varying float vBr; varying vec3 vLp; uniform float uT;', vMain: 'vBr = iH.x; vLp = position; transformed.x += iH.z*sin(uT*11.+iH.y-position.z*6.)*(.42-position.z)*.17;',
    fPars: glossP + BROWN, fColor: 'if (vBr > .01) diffuseColor.rgb = mix(diffuseColor.rgb, browned(diffuseColor.rgb*.75+.12, vLp.z*27.+vLp.y*9., step(abs(vLp.z+.02), .27)), vBr);', fOut: RIM + GLOSS });
  const littles = K.inst(hG, littleM, LITTLES, true), hA = littles.instanceMatrix.array, hI = iH.array; let nL = 0;
  // brown: 0 raw .. 1 grilled, ph and wig: phase and strength of the swimming tail
  const little = (x, y, z, yaw, roll, s, brown, ph, wig) => { if (nL >= LITTLES) return; putM(hA, nL, x, y, z, yaw, roll, s, s, s); const o = nL++ * 4; hI[o] = brown; hI[o + 1] = ph; hI[o + 2] = wig; };

  const shoal = K.inst(sG, littleM, SCH + 1, false), sA = shoal.instanceMatrix.array, sI = iS.array; let nS = 0; // the ones that swim: no hard shadows
  const swimmer = (x, y, z, yaw, roll, sx, sy, sz, ph, wig) => { putM(sA, nS, x, y, z, yaw, roll, sx, sy, sz); const o = nS++ * 4; sI[o] = 0; sI[o + 1] = ph; sI[o + 2] = wig; };

  /* ---------- Paint for everything festive ----------
     aPart: 0 plain, 1.xx a twinkling light (the fraction is its phase), 2 star, 3 shiny bauble, 5 steady lamp. iT per tree: star shown, phase, haze, 1 = stands still. */
  const uHaze = { value: new THREE.Color() }, uLit = { value: 0 }, uSee = { value: new THREE.Vector4(0, 0, 1, 0) }, STAR = 5.18;
  const festive = big => patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'festive' + (big ? 'T' : ''), { uni: { uRim: U.rim, uGloss: { value: 0.5 }, uT: U.time, uHaze, uLit, uSee },
    vPars: 'attribute float aPart; attribute vec4 iT; varying vec4 vD; uniform float uT, uLit;',
    vMain: `float fp = floor(aPart+.001), ph = fract(aPart+.001); vD = vec4(fp, .5+.5*sin(uT*(1.3+ph*2.4)+ph*43.+iT.y*6.), iT.z, 1.);
      ` + (big ? `if (fp > 1.5 && fp < 2.5) transformed = vec3(0., ${STAR}, 0.)+(transformed-vec3(0., ${STAR}, 0.))*uLit*(1.+.06*sin(uT*3.)); else if (fp > .5) transformed.xz *= mix(.5, 1., uLit); vD.w = uLit;`
        : 'if (fp > 1.5 && fp < 2.5 && iT.x < .5) transformed = vec3(0., 2., 0.); if (iT.w < .5) transformed.x += sin(uT*1.1+iT.y*6.)*.007*transformed.y*transformed.y;'),
    fPars: glossP + 'varying vec4 vD; uniform vec3 uHaze; uniform vec4 uSee; float b2(vec2 a){ a = floor(a); return fract(a.x*.5+a.y*a.y*.75); }',
    fCut: big ? 'if (uSee.w > .01) { float keep = 1.-uSee.w*.86*(1.-smoothstep(.62,1.06,length(gl_FragCoord.xy-uSee.xy)/uSee.z)); if (keep <= b2(.25*gl_FragCoord.xy)*.0625+b2(.5*gl_FragCoord.xy)*.25+b2(gl_FragCoord.xy)*.6875-.0001) discard; }' : '',
    fOut: `if (vD.x > 2.5 && vD.x < 3.5) { ${GLOSS} } ` + RIM + ' if (vD.x > .5 && vD.x < 1.5) outgoingLight = diffuseColor.rgb*mix(.45, .72+.75*vD.y*vD.y, vD.w)+vec3(.10,.05,.0)*vD.y; else if (vD.x > 1.5 && vD.x < 2.5) outgoingLight = diffuseColor.rgb*1.12+.05; else if (vD.x > 4.5) outgoingLight = diffuseColor.rgb*1.1; outgoingLight = mix(outgoingLight, uHaze, vD.z);' });
  const festM = festive(false), treeM = festive(true);

  const octa = new THREE.OctahedronGeometry(1, 0), bulb = (k, x, y, z, c, r = 0.062, ph = random()) => k.add(octa, c, { p: [x, y, z], s: r, part: 1 + ph * 0.95, ao: 0 });
  const pearl = (() => { const g = new THREE.IcosahedronGeometry(1, 0); g.attributes.normal.copy(g.attributes.position); return g; })(); // few triangles, shaded like a ball
  const starGeo = (R, r, d) => { const g = new THREE.BufferGeometry(), p = [0, 0, d, 0, 0, -d], idx = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + PI / 2, q = i % 2 ? r : R; p.push(cos(a) * q, sin(a) * q, 0); } for (let i = 0; i < 10; i++) { const a = 2 + i, b = 2 + (i + 1) % 10; idx.push(0, a, b, 1, b, a); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  // One tier of a spruce: a cone whose rim goes in and out like branch tips.
  const skirt = (pts, r, n, jag, drop) => { const g = lathe(pts, n * 2), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), z = A.getZ(i), q = cos(atan2(x, z) * n), rr = hypot(x, z) / r, m = 1 + jag * q * rr; A.setXYZ(i, x * m, A.getY(i) - drop * r * q * rr * rr, z * m); } g.computeVertexNormals(); return g; };
  const tier = (k, P, y, r, t, n, turn, plain) => {
    const a = col(mix(P.pine2, 0x10604a, 0.35)), b = col(mix(P.pine, 0x2aa06a, 0.4));
    k.add(skirt(plain ? [[r, 0], [r * 0.62, 0.36 * t], [0.012, t]] : [[r * 0.45, 0.12 * t], [r, 0], [r * 0.62, 0.36 * t], [0.012, t]], r, n, 0.13, 0.1), (c, x, py, z) => c.copy(a).lerp(b, ss(0.25, 0.95, hypot(x, z) / r)), { p: [0, y, 0], r: [0, turn, 0], ao: 0.12 });
    k.add(skirt(plain ? [[r * 0.78, 0.25 * t], [r * 0.45, 0.54 * t], [0.012, t * 1.06]] : [[r * 0.42, 0.44 * t], [r * 0.7, 0.3 * t], [r * 0.5, 0.52 * t], [0.012, t * 1.06]], r, n, 0.4, 0.06), P.snow, { p: [0, y, 0], r: [0, turn, 0], ao: 0.1 });
  };
  const BAUBLES = P => [P.main, P.yellow, RED, P.cream, P.yellow, 0x3aa7e8];
  const spruceGeo = (P, plain) => { // 3.1 m tall; the plain one stands further back
    const k = new Kit(true), T = plain ? [[0.34, 1.08, 1.15], [1.1, 0.82, 1.05], [1.86, 0.54, 1.05]] : [[0.34, 1.06, 1.02], [0.98, 0.87, 0.95], [1.58, 0.65, 0.86], [2.12, 0.43, 0.8]], cs = BAUBLES(P), last = T.length - 1, L1 = plain ? 9 : 20; if (!plain) k.add(cyl(0.12, 0.17, 0.5, 6), P.woodDark, { p: [0, 0.2, 0] });
    T.forEach(([y, r, t], i) => { tier(k, P, y, r, t, plain ? 6 : 7, i * 0.45, plain); const n = (plain ? 5 : 6) - i; for (let j = 0; j < n; j++) { const a = (j + 0.5 * (i & 1)) / n * TAU + i * 0.5; k.add(plain ? octa : pearl, cs[(i * 2 + j) % 6], { p: [sin(a) * r * 0.97, y, cos(a) * r * 0.97], s: (plain ? 0.155 : 0.145) - i * 0.01, part: 3, ao: 0.1 }); } });
    for (let i = 0; i < L1; i++) { const u = (i + 0.5) / L1, y = 0.5 + u * 2.2, a = u * TAU * 3.6; let m = 0; while (m < last && y > T[m + 1][0] + 0.05) m++; const q = T[m], r = q[1] * lerp(1.0, 0.2, clamp((y - q[0]) / q[2], 0, 1)) + 0.05; bulb(k, sin(a) * r, y, cos(a) * r, P.glow, plain ? 0.07 : 0.062, (i * 0.37) % 1); }
    k.add(starGeo(0.36, 0.155, 0.11), 0xffc928, { p: [0, 3.08, 0], r: [-0.4, YAW, 0], part: 2, ao: 0 }); return k.geometry();
  };

  /* Where the trees stand: dense to the north and the west, with a lane for the customers and one for the bear */
  const lane = (x, z) => z > -14.0 && abs(x + 20.6) < lerp(2.15, 1.9, clamp((-9 - z) / 4.5, 0, 1)) || z > -12.2 && abs(x + 30.6) < 1.5;
  const trees = (() => {
    const r = seeded(41), a = []; const free = (x, z, s) => { for (const t of a) if (hypot(t.x - x, t.z - z) < (t.s + s) * 0.62) return false; return true; };
    const put = (x, z, s) => a.push({ x, z, s, y: landY(x, z) - 0.04, yaw: r() * TAU, ph: r(), star: z > -13.5 || r() < 0.55 ? 1 : 0, plain: z < -11.8 || x < -37 ? 1 : 0, haze: min(0.55, ss(-13, -25, z) * 0.42 + ss(-38, -44, x) * 0.35), back: z < -10.6 || x < -36.2, late: hypot(x + 17, z + 1) * 0.034, on: 0, hol: x < -32.7 && z > -11.7 || x < -34.3, gone: hypot(x + 32.6, z + 4.9) * 0.05 }); // hol: makes room when the mushroom hollow opens
    for (const [x, z, s] of [[-17.3, -10.2, 1.05], [-16.9, -12.4, 1.2], [-23.3, -9.7, 0.82], [-24.9, -9.6, 1.05], [-26.6, -9.8, 0.92], [-28.2, -9.6, 1.05], [-18.0, -11.6, 0.95], [-33.4, -9.6, 1.15], [-35.3, -7.2, 1.0], [-35.6, -4.4, 1.1], [-35.3, -1.8, 0.95], [-35.7, 0.8, 1.08], [-35.4, 3.5, 0.95], [-35.7, 6.2, 1.05], [-35.1, 8.9, 0.85], [-19.3, 10.3, 0.42], [-21.2, 10.7, 0.6], [-24.2, 10.4, 0.45], [-25.5, 10.8, 0.62], [-28.6, 10.3, 0.5], [-30.2, 10.7, 0.64], [-31.6, 10.2, 0.45], [-33.1, 10.6, 0.7]]) put(x, z, s);
    for (let t = 0; t < 14000 && a.length < 172; t++) { const x = lerp(-41, -13.4, r()), z = lerp(-23.5, 10.5, Math.pow(r(), 1.7)), north = z < -10.2, west = x < -36.6; if (!north && !west || lane(x, z) || x > -16.2 && z > -17 || seaD(x, z) > -1.4) continue; const deep = max(ss(-10, -14, z), ss(-36, -39, x)), s = lerp(1.0, 1.3, deep) + r() * 0.42; if (free(x, z, s)) put(x, z, s); }
    return a.sort((p, q) => q.z + q.x * -0.68 - p.z + p.x * 0.68); // near ones first, so that they hide the rest cheaply
  })();

  /* ---------- Things that stand in the grove ---------- */
  const bow = (k, x, y, z, s, turn = 0) => k.at([x, y, z], [0, turn, 0], s, () => { for (const q of [-1, 1]) { k.add(ring(0.12, 0.05, 5, 9), RED, { p: [q * 0.14, 0.03, 0], s: [1.15, 0.8, 0.8], ao: 0.2 }); k.add(rbox(0.09, 0.26, 0.035, 0.015), RED2, { p: [q * 0.08, -0.17, 0], r: [0, 0, q * 0.32], ao: 0 }); } k.add(ball(0.075, 7, 5), RED2, { ao: 0 }); });
  const garland = (k, P, a, b, sag, bulbs, r = 0.085) => { const pts = [], at = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]; for (let i = 0; i <= 8; i++) pts.push(at(i / 8)); const n = max(8, Math.round(hypot(a[0] - b[0], a[2] - b[2]) * 5)), g = tube(pts, r, n, 5), A = g.attributes.position, N = g.attributes.normal, p1 = col(mix(P.pine, 0x2aa06a, 0.4)), p2 = col(mix(P.pine2, 0x10604a, 0.35));
    for (let i = 0; i < A.count; i++) { const j = floor(i / 6), q = (j & 1 ? 0.55 : -0.25) * r; A.setXYZ(i, A.getX(i) + N.getX(i) * q, A.getY(i) + N.getY(i) * q, A.getZ(i) + N.getZ(i) * q); } g.computeVertexNormals(); k.add(g, (c, x, y, z) => c.copy(sin(x * 31 + z * 27 + y * 19) > 0 ? p1 : p2), { ao: 0 });
    const cs = [P.glow, P.glow, 0xff8a6a, P.glow, 0xffe9b0]; for (let i = 0; i < bulbs; i++) { const o = at((i + 0.5) / bulbs); bulb(k, o[0], o[1] - r * 1.2, o[2] + 0.05, cs[i % 5], 0.075); } };
  const cane = (k, x, z, h, turn, lean = 0) => k.at([x, 0, z], [0, turn, lean], 1, () => { const pts = [[0, 0, 0], [0, h * 0.5, 0], [0, h - 0.3, 0], [0.06, h - 0.08, 0], [0.25, h, 0], [0.44, h - 0.1, 0], [0.48, h - 0.32, 0]], w = col(WHITE), d = col(RED); k.add(tube(pts, 0.095, 34, 8), (c, px, py) => c.copy(sin((py + px * 1.6) * 13) > 0 ? d : w), { ao: 0 }); k.add(dome(0.095, 8, 3), WHITE, { p: [0.48, h - 0.32, 0], r: [PI, 0, 0], ao: 0 }); });
  const parcel = (k, x, y, z, s, turn, c, c2, h = 0.72) => k.at([x, y, z], [0, turn, 0], s, () => { k.add(rbox(0.8, h, 0.8, 0.06), c, { p: [0, h / 2, 0] }); k.add(rbox(0.17, h + 0.03, 0.83, 0.02), c2, { p: [0, h / 2 + 0.01, 0], ao: 0 }); k.add(rbox(0.83, h + 0.03, 0.17, 0.02), c2, { p: [0, h / 2 + 0.01, 0], ao: 0 }); for (const q of [-1, 1]) k.add(ring(0.12, 0.045, 5, 9), c2, { p: [q * 0.12, h + 0.09, 0], r: [0.3, 0, q * 0.5], ao: 0 }); k.add(ball(0.07, 6, 5), c2, { p: [0, h + 0.06, 0], ao: 0 }); });
  const lampPost = (k, P, x, z, h, side = 1, foot = 0) => { k.add(cyl(0.06, 0.085, h, 8), P.woodDark, { p: [x, foot + h / 2, z] }); k.add(caps(0.04, 0.4, 2, 6), P.woodDark, { p: [x + side * 0.2, h - 0.08, z], r: [0, 0, PI / 2], ao: 0 }); k.add(dome(0.11, 8, 4), P.snow, { p: [x, h, z], ao: 0 }); hangLamp(k, P, x + side * 0.42, h - 0.16, z, 1); bow(k, x, h - 0.62, z + 0.09, 0.62); };
  const hangLamp = (k, P, x, y, z, s) => k.at([x, y, z], null, s, () => { k.add(cyl(0.06, 0.19, 0.13, 8), RED, { p: [0, -0.1, 0], ao: 0 }); k.add(dome(0.12, 8, 3), P.snow, { p: [0, -0.06, 0], s: [1, 0.5, 1], ao: 0 }); k.add(cyl(0.13, 0.11, 0.2, 8), P.glow, { p: [0, -0.26, 0], part: 5, ao: 0 }); k.add(cyl(0.14, 0.1, 0.06, 8), RED, { p: [0, -0.39, 0], ao: 0 }); });

  const standing = P => { // one merged mesh for all of it
    const k = new Kit(true), soft = new Kit(true), west = new Kit(true), r = seeded(9), Z = 8.55, posts = 7, heapOf = (x, z, q, h, sq = 1, to = soft) => to.add(dome(1, 16, 5), P.snow, { p: [x, -0.06, z], s: [q, h, q * sq], ao: 0.1 });
    // South palisade with garlands and bows on the side one looks at
    for (let i = 0; i <= 39; i++) logUp(k, P, -17.6 - i * 0.4 + (r() - 0.5) * 0.05, Z + (r() - 0.5) * 0.06, 0.95 + r() * 0.28, 0.2 + r() * 0.025, -0.05, r() * 0.5);
    for (let i = 0; i < posts; i++) { const x = -17.8 - i * 2.56; logUp(k, P, x, Z + 0.02, 1.62, 0.25, -0.05, 0.3); bow(soft, x, 1.18, Z + 0.33, 1.05); if (i) garland(soft, P, [x + 2.36, 1.24, Z + 0.3], [x + 0.2, 1.24, Z + 0.3], 0.42, 5); }
    // Gate: two posts, a garland across, a lantern
    for (const z of [-4.35, 1.15]) { k.add(cyl(0.17, 0.21, 2.75, 10), P.wood, { p: [-17.1, 1.35, z], ao: 0.3 }); for (let i = 0; i < 4; i++) k.add(ring(0.195, 0.045, 5, 12), i & 1 ? P.cream : RED, { p: [-17.1, 0.62 + i * 0.5, z], r: [PI / 2, 0.16, 0], ao: 0 }); k.add(dome(0.27, 12, 5), P.snow, { p: [-17.1, 2.7, z], ao: 0.1 }); heapOf(-17.1, z, 0.6, 0.26); bow(k, -17.1, 2.42, z + 0.24, 1.1, 0); }
    garland(k, P, [-17.1, 2.55, -4.2], [-17.1, 2.55, 1.0], 0.3, 11, 0.1); k.add(starGeo(0.34, 0.15, 0.11), 0xffc928, { p: [-17.05, 2.06, -1.6], r: [-0.3, YAW, 0], part: 5, ao: 0 }); k.add(caps(0.035, 0.42, 2, 6), P.woodDark, { p: [-17.1, 2.3, 1.42], r: [PI / 2, 0, 0], ao: 0 }); hangLamp(k, P, -17.1, 2.28, 1.66, 1.15);
    // Snow banks along the north and the west
    for (const [x, z, q, h] of [[-17.9, -9.0, 1.0, 0.5], [-24.0, -8.9, 1.15, 0.55], [-25.9, -9.1, 1.3, 0.7], [-28.2, -9.0, 1.2, 0.6]]) heapOf(x, z, q, h, 0.8); for (const [x, z, q, h] of [[-32.9, -8.6, 1.35, 0.75], [-34.0, -6.1, 1.4, 0.7], [-34.2, -3.4, 1.5, 0.85], [-34.0, -0.6, 1.4, 0.7], [-34.3, 2.2, 1.5, 0.8], [-34.1, 5.0, 1.4, 0.7], [-34.2, 7.8, 1.5, 0.75]]) heapOf(x, z, q, h, 0.8, west);
    rock(k, P, -22.2, 11.0, 0.5, 2, -0.1); rock(k, P, -27.4, 11.3, 0.62, 6, -0.15); rock(k, P, -33.4, 10.9, 0.7, 9, -0.1); rock(west, P, -32.7, 4.3, 0.34, 4); rock(west, P, -32.5, 0.2, 0.42, 7); rock(west, P, -33.6, -4.5, 0.95, 3, 0.1); rock(west, P, -33.3, -6.2, 0.7, 6, 0.05); rock(west, P, -33.35, -2.9, 0.62, 9, 0.05); // rocks close the way to the hollow rock(k, P, -23.4, 6.9, 0.36, 3); rock(k, P, -24.0, 6.6, 0.24, 8);
    for (const [x, z, h, s] of [[-24.9, -8.25, 2.1, 1], [-32.7, -7.6, 2.1, 1], [-33.2, 3.6, 2.2, 1], [-17.9, 8.2, 2.2, -1]]) lampPost(x < -32 ? west : k, P, x, z, h, s);
    cane(k, -23.35, -8.0, 1.75, -0.4, 0.1); cane(k, -18.0, -8.05, 1.6, PI + 0.3, 0.08); cane(west, -32.75, -3.75, 1.7, 0.4, -0.1);
    parcel(k, -17.75, 0.35, -8.75, 0.7, 0.3, 0x3aa7e8, WHITE, 0.6); parcel(k, -23.95, 0.1, -8.15, 0.82, 0.25, RED, 0xffd45a); parcel(k, -23.92, 0.68, -8.17, 0.58, -0.35, 0x2f9e78, WHITE, 0.66); parcel(k, -23.25, 0.0, -8.45, 0.6, 0.6, 0x7a6ff0, 0xffe07a);
    // Snowman
    k.at([-26.0, 0.12, -8.15], [0, 0.28, 0], 1.12, () => { k.add(ball(0.52, 14, 10), P.snow, { p: [0, 0.42, 0], s: [1.08, 0.94, 1.05], ao: 0.22 }); k.add(ball(0.38, 13, 9), P.snow, { p: [0, 1.08, 0], ao: 0.2 }); k.add(ball(0.29, 13, 9), P.snow, { p: [0, 1.6, 0], ao: 0.14 }); k.add(new THREE.ConeGeometry(0.07, 0.36, 7), 0xff8a2b, { p: [0, 1.6, 0.42], r: [PI / 2, 0, 0], ao: 0 });
      for (const s of [-1, 1]) { k.add(ball(0.045, 6, 5), INKY, { p: [s * 0.11, 1.69, 0.25], ao: 0 }); k.add(tube([[s * 0.32, 1.15, 0.05], [s * 0.62, 1.36, 0.12], [s * 0.84, 1.62, 0.14]], 0.032, 5, 5), P.woodDark, { ao: 0 }); k.add(tube([[s * 0.66, 1.4, 0.12], [s * 0.86, 1.4, 0.16]], 0.024, 2, 4), P.woodDark, { ao: 0 }); } for (const y of [0.92, 1.08, 1.24]) k.add(ball(0.045, 6, 5), INKY, { p: [0, y, 0.375 - abs(y - 1.08) * 0.35], ao: 0 });
      k.add(ring(0.27, 0.075, 6, 14), GREEN, { p: [0, 1.36, 0], r: [PI / 2, 0, 0], ao: 0.1 }); k.add(rbox(0.15, 0.4, 0.07, 0.03), GREEN, { p: [0.16, 1.14, 0.35], r: [-0.12, 0, 0.12], ao: 0 }); k.at([0.03, 1.82, -0.04], [-0.12, 0, -0.12], 1, () => { k.add(cyl(0.38, 0.38, 0.05, 14), 0x2b3b60, { ao: 0 }); k.add(cyl(0.25, 0.23, 0.36, 12), 0x2b3b60, { p: [0, 0.2, 0], ao: 0 }); k.add(cyl(0.255, 0.25, 0.09, 12), RED, { p: [0, 0.08, 0], ao: 0 }); }); });
    // Bench
    k.at([-28.1, 0, -8.0], [0, 0.12, 0], 1, () => { for (let i = 0; i < 3; i++) { k.add(rbox(1.5, 0.08, 0.16, 0.03), P.woodPale, { p: [0, 0.48, -0.18 + i * 0.19], ao: 0 }); if (i < 2) k.add(rbox(1.5, 0.15, 0.07, 0.03), P.wood, { p: [0, 0.74 + i * 0.22, -0.32 - i * 0.04], r: [-0.18, 0, 0], ao: 0 }); } for (const s of [-1, 1]) { k.add(rbox(0.1, 0.48, 0.46, 0.03), P.metal2, { p: [s * 0.58, 0.24, 0], ao: 0.1 }); k.add(rbox(0.08, 0.6, 0.08, 0.03), P.metal2, { p: [s * 0.58, 0.72, -0.36], r: [-0.18, 0, 0], ao: 0 }); } k.add(rbox(0.9, 0.09, 0.3, 0.045), P.snow, { p: [-0.2, 0.54, -0.04], ao: 0 }); k.add(rbox(1.3, 0.1, 0.12, 0.05), P.snow, { p: [0, 1.06, -0.38], ao: 0 }); });
    // Parcels under the big tree
    parcel(k, TR.x - 0.7, 0, TR.z + 0.5, 0.5, 0.5, RED, 0xffe07a); parcel(k, TR.x - 0.2, 0, TR.z + 0.92, 0.46, -0.2, 0x3aa7e8, WHITE, 0.55); parcel(k, TR.x + 0.42, 0, TR.z + 0.82, 0.5, 0.4, 0xffc233, RED);
    return [k, soft, west];
  };

  /* ---------- The big tree: 5 m, plain until it is lit ---------- */
  const TIERS = [[0.72, 1.34, 1.3], [1.5, 1.16, 1.25], [2.25, 0.96, 1.15], [2.92, 0.77, 1.05], [3.52, 0.58, 0.98], [4.06, 0.38, 0.92]];
  const bigTreeGeo = P => {
    const k = new Kit(true), cs = BAUBLES(P); k.add(cyl(0.2, 0.3, 1, 9), P.woodDark, { p: [0, 0.45, 0] }); mound(k, P, 0, 0, 0.8, 0.2);
    TIERS.forEach(([y, r, t], i) => { tier(k, P, y, r, t, 9, i * 0.35); const n = 9 - i; for (let j = 0; j < n; j++) { const a = (j + 0.5 * (i & 1)) / n * TAU + i * 0.35; k.add(ball(0.165 - i * 0.012, 7, 5), cs[(i * 2 + j) % 6], { p: [sin(a) * r * 0.98, y - 0.03, cos(a) * r * 0.98], part: 3, ao: 0.1 }); } });
    const rad = y => { let q = TIERS[0]; for (const e of TIERS) if (y > e[0] + 0.12) q = e; return q[1] * lerp(1.04, 0.24, clamp((y - q[0]) / q[2], 0, 1)) + 0.07; }, N = 84, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, y = 0.95 + u * 3.85, a = -u * TAU * 5.2, r = rad(y); pts.push([sin(a) * r, y, cos(a) * r]); if (i % 1 === 0) bulb(k, sin(a) * (r + 0.06), y, cos(a) * (r + 0.06), i % 4 === 2 ? 0xff9a72 : P.glow, 0.075, (i * 0.37) % 1); }
    k.add(tube(pts, 0.03, 130, 3), 0xffd45a, { part: 4, ao: 0 }); k.add(starGeo(0.52, 0.23, 0.16), 0xffcf2e, { p: [0, STAR, 0], r: [-0.4, YAW, 0], part: 2, ao: 0 }); return k.geometry();
  };

  /* ---------- Lagoon: bed painted by the ground shader, this is the water over it ---------- */
  const waterM = patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false }), 'lagoon', { uni: { uNoise: U.noise, uT: U.time, uAur: U.aur, uShallow: G.shallow, uDeep: G.deep, uFoam: G.foam, uGlint: G.glint, uRim: U.rim },
    vPars: 'varying vec3 vW;', vMain: 'vW = (modelMatrix * vec4(transformed, 1.)).xyz;', fPars: 'varying vec3 vW; uniform sampler2D uNoise; uniform float uT, uAur; uniform vec3 uShallow, uDeep, uFoam, uGlint, uRim; ' + LAG_GLSL,
    fColor: `vec2 p = vW.xz; float le = lagE(p); vec3 a = texture2D(uNoise, p*.085+vec2(uT*.013,uT*.008)).rgb, b = texture2D(uNoise, p*.10+vec2(-uT*.011,uT*.015)).rgb;
      float web = 1.-smoothstep(.0,.007,abs(a.r-b.r)), spark = (1.-smoothstep(.0,.010,abs(a.g-b.g)))*smoothstep(.5,.62,b.b); vec3 c = mix(uShallow, uDeep, .2+.3*smoothstep(.9,.1,le)); float al = mix(.10,.22,smoothstep(1.,.3,le));
      c = mix(c, uGlint, web*.7+spark*.5); al = max(al, (web*.16+spark*.34)*smoothstep(1.,.9,le));
      float f = le+(b.g-.5)*.075+sin(uT*1.0+a.r*9.)*.006, edge = smoothstep(.945,.962,f), wv = .90+.035*sin(uT*.55+a.g*5.), line = (1.-smoothstep(.003,.009,abs(f-wv)))*smoothstep(.44,.54,a.g);
      c = mix(c, uFoam, max(edge, line*.8)); al = max(al, max(edge*.96, line*.62)); diffuseColor = vec4(c, al*(1.-smoothstep(1.02,1.035,le)));`,
    fOut: 'outgoingLight += uAur*(vec3(.04,.4,.26)*pow(.5+.5*sin(dot(vW.xz, vec2(.5,.7))+uT*.3),5.))*.5;' });
  const water = new THREE.Mesh((() => { const N = 56, pos = [LAG.x, WL, LAG.z], idx = []; for (const e of [0.6, 1.035]) for (let j = 0; j <= N; j++) { const t = j / N * TAU, r = e / lagW(t); pos.push(LAG.x + cos(t) * r * LAG.rx, WL, LAG.z + sin(t) * r * LAG.rz); } for (let j = 0; j < N; j++) { const a = 1 + j, b = a + N + 1; idx.push(0, a + 1, a, a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })(), waterM);
  water.receiveShadow = true; water.renderOrder = 2; water.visible = false; scene.add(water);
  // The school: three loose rings of fish that open up around whoever wades in
  const F = { x: new Float32Array(SCH), z: new Float32Array(SCH), vx: new Float32Array(SCH), vz: new Float32Array(SCH), yaw: new Float32Array(SCH), k: new Float32Array(SCH), off: new Float32Array(SCH), rad: new Float32Array(SCH), y: new Float32Array(SCH), s: new Float32Array(SCH), roll: new Float32Array(SCH) }; { const r = seeded(3); for (let i = 0; i < SCH; i++) { const g = i % 3; F.off[i] = i / SCH * TAU * 7.4 + (r() - 0.5) * 0.7; F.rad[i] = clamp([0.68, 0.34, 0.54][g] + (r() - 0.5) * 0.24, 0.2, 0.8); F.y[i] = -0.36 - r() * 0.16; F.s[i] = 0.92 + r() * 0.34; F.x[i] = LAG.x + sin(F.off[i]) * F.rad[i] * LAG.rx; F.z[i] = LAG.z + cos(F.off[i]) * F.rad[i] * LAG.rz; } }
  const jump = { t: -1, x: 0, z: 0, yaw: 0, next: 2 };
  const school = dt => {
    const n = min(SCH, Math.round(S.school * 1.15)), p = S.player, sa = atan2(-K.L.z, -K.L.x), ox = cos(sa) * 0.42, oz = sin(sa) * 0.42, seal = S.helpers, k3 = min(1, dt * 3.4); let hx = 1e3, hz = 0; for (const h of seal) if (h.role === 'netter') { hx = h.x - 0.9; hz = h.z; }
    for (let i = 0; i < SCH; i++) {
      F.k[i] += ((i < n ? 1 : 0) - F.k[i]) * min(1, dt * 5); if (F.k[i] < 0.03) continue;
      const g = i % 3, a = F.off[i] + K.time * (g === 1 ? -0.42 : 0.34) + 0.25 * sin(K.time * 0.5 + i), wob = 1 + 0.1 * sin(K.time * 0.7 + i * 1.7); let tx = LAG.x + sin(a) * F.rad[i] * wob * LAG.rx - F.x[i], tz = LAG.z + cos(a) * F.rad[i] * wob * LAG.rz - F.z[i], vx = tx * 1.9, vz = tz * 1.9, d = hypot(vx, vz); const top = 1.9; if (d > top) { vx *= top / d; vz *= top / d; }
      for (let q = 0; q < 2; q++) { const dx = F.x[i] - (q ? hx : p.x), dz = F.z[i] - (q ? hz : p.z), e = hypot(dx, dz) || 1, near = (q ? 1.2 : 1.95) - e; if (near > 0) { const m = near * (q ? 2.5 : 4.2) / e; vx += dx * m; vz += dz * m; } }
      for (let q = 1; q < 4; q++) { const j = (i + q * 7 + (K.time * 8 | 0)) % SCH, dx = F.x[i] - F.x[j], dz = F.z[i] - F.z[j], e = hypot(dx, dz) || 1; if (e < 0.75 && F.k[j] > 0.5) { const m = (0.75 - e) * 5 / e; vx += dx * m; vz += dz * m; } } // a few neighbours at a time are enough
      F.vx[i] += (vx - F.vx[i]) * k3; F.vz[i] += (vz - F.vz[i]) * k3; F.x[i] += F.vx[i] * dt; F.z[i] += F.vz[i] * dt; const e = lagE(F.x[i], F.z[i]); if (e > 0.84) { const m = 0.84 / e; F.x[i] = LAG.x + (F.x[i] - LAG.x) * m; F.z[i] = LAG.z + (F.z[i] - LAG.z) * m; }
      const v = hypot(F.vx[i], F.vz[i]), to = wrap(atan2(F.vx[i], F.vz[i]) - F.yaw[i]), turn = to * min(1, dt * 7) * min(1, v * 2); F.yaw[i] += turn; F.roll[i] += (clamp(-to * 1.7, -1.15, 1.15) + 0.5 * Math.pow(max(0, sin(K.time * 0.9 + i * 2.3)), 14) - F.roll[i]) * min(1, dt * 6);
const q = F.s[i] * F.k[i]; swimmer(F.x[i], F.y[i] - 0.05 * ss(1.2, 2.6, v), F.z[i], F.yaw[i], F.roll[i], q * 1.8, q * 1.62, q * 1.8, i * 1.9, 0.5 + min(0.6, v * 0.28));
      board(8, F.x[i] + ox, -0.6, F.z[i] + oz, 1.25 * q, PI / 2 - F.yaw[i], -0.55, 0.02, 0.0, 0.10, 0.20, 0.5 * F.k[i]);
    }
    // Now and then one leaps for joy
    if (jump.t < 0) { jump.next -= dt; if (jump.next < 0 && n > 6) { const i = floor(random() * n); jump.t = 0; jump.x = F.x[i]; jump.z = F.z[i]; jump.yaw = F.yaw[i]; splash(jump.x, jump.z, 5, 0.8); } }
    else { jump.t += dt / 0.75; const t = jump.t; swimmer(jump.x + sin(jump.yaw) * t * 1.5, WL + sin(t * PI) * 1.05 - 0.1, jump.z + cos(jump.yaw) * t * 1.5, jump.yaw, sin(t * 9) * 0.8, 1.7, 1.6, 1.7, 0, 1.3); if (t >= 1) { splash(jump.x + sin(jump.yaw) * 1.5, jump.z + cos(jump.yaw) * 1.5, 6, 0.9); jump.t = -1; jump.next = 1.6 + random() * 3; } }
  };
  const splash = (x, z, n, power) => { const P = K.P; for (let i = 0; i < n; i++) bit(x + rr1() * 0.3, WL, z + rr1() * 0.3, rr1() * 1.7 * power, (2 + random() * 2.6) * power, rr1() * 1.7 * power, 0.6, 0.04 + random() * 0.05, i % 3 ? P.foam : P.shallow, 11); puff(9, x, WL + 0.04, z, 0, 0, 0, 0.7, 0.3, 1.9 * power, 0xffffff, 0.8); };

  /* ---------- Market stall: green and cream, string lights, a fish on a stick for a sign. Shelf where the other counters have it. ---------- */
  const stallKit = P => {
    const k = new Kit(true), w = 3.2, n = 8, sw = (w + 0.34) / n, g1 = P.night ? 0x1c8f7a : 0x1b7f58, tub = [[0.05, 0], [0.13, 0.02], [0.13, 0.03]];
    for (let i = 0; i < 9; i++) k.add(rbox(w / 9 - 0.02, 0.78, 0.12, 0.03), i % 2 ? g1 : P.cream, { p: [-w / 2 + (i + 0.5) * w / 9, 0.42, 0.34], ao: 0.25 });
    k.add(rbox(w - 0.1, 0.74, 0.56, 0.05), P.woodDark, { p: [0, 0.4, 0] }); k.add(rbox(w + 0.14, 0.13, 0.98, 0.055), P.woodPale, { p: [0, 0.88, 0], ao: 0 }); k.add(rbox(w - 0.16, 0.05, 0.74, 0.02), P.ice, { p: [0, 0.95, 0], ao: 0 });
    for (const s of [-1, 1]) { k.add(cyl(0.07, 0.08, 2.2, 9), (c, x, y, z) => c.set(sin(y * 14 + atan2(z, x)) > 0 ? RED : WHITE), { p: [s * (w / 2 + 0.04), 1.1, -0.42], ao: 0 }); }
    for (let i = 0; i < n; i++) { const x = -w / 2 - 0.17 + (i + 0.5) * sw, c = i % 2 ? P.cream : g1; k.add(rbox(sw + 0.004, 0.07, 0.38, 0.03), c, { p: [x, 2.2, -0.42], r: [0.2, 0, 0], ao: 0 }); k.add(rbox(sw + 0.004, 0.07, 0.38, 0.03), c, { p: [x, 2.07, -0.1], r: [0.6, 0, 0], ao: 0 }); k.add(cyl(sw / 2, sw / 2, 0.07, 12), c, { p: [x, 1.93, 0.05], r: [PI / 2 + 0.12, 0, 0], ao: 0.1 }); bulb(k, x + sw / 2, 1.83, 0.12, i % 3 ? P.glow : 0xff8a6a, 0.08); }
    k.add(caps(0.05, w + 0.3, 2, 7), P.woodDark, { p: [0, 2.23, -0.6], r: [0, 0, PI / 2], ao: 0 }); for (const [x, q] of [[-1.1, 0.8], [0.1, 1.0], [1.25, 0.55]]) k.add(rbox(q, 0.12, 0.26, 0.06), P.snow, { p: [x, 2.26, -0.48], r: [0.2, 0, 0], ao: 0 });
    garland(k, P, [-w / 2, 0.74, 0.46], [-0.02, 0.74, 0.46], 0.2, 4, 0.07); garland(k, P, [0.02, 0.74, 0.46], [w / 2, 0.74, 0.46], 0.2, 4, 0.07); for (const x of [-w / 2, 0, w / 2]) bow(k, x, 0.74, 0.5, 0.8);
    // Sign: a browned fish on a stick, on a tall pole at the east end
    k.add(cyl(0.05, 0.06, 3.1, 8), P.woodDark, { p: [w / 2 + 0.34, 1.55, -0.2] }); k.at([w / 2 + 0.34, 3.15, -0.12], [-0.38, YAW * 0.8, 0], 1, () => { k.add(cyl(0.56, 0.56, 0.1, 20), g1, { r: [PI / 2, 0, 0], ao: 0 }); k.add(cyl(0.48, 0.48, 0.13, 20), P.cream, { r: [PI / 2, 0, 0], ao: 0 }); k.at([0, 0, 0.09], [0, 0, 0.62], 1, () => {
      k.add(caps(0.026, 0.92, 2, 6), P.wood, { r: [0, 0, PI / 2], ao: 0 }); k.add(plate(s => { s.moveTo(-0.34, 0); s.bezierCurveTo(-0.2, 0.22, 0.1, 0.2, 0.2, 0.05); s.lineTo(0.36, 0.17); s.quadraticCurveTo(0.3, 0, 0.36, -0.17); s.lineTo(0.2, -0.05); s.bezierCurveTo(0.1, -0.2, -0.2, -0.22, -0.34, 0); }, 0.07, 0.025, 5), 0xe08a34, { ao: 0 }); for (let i = 0; i < 3; i++) k.add(rbox(0.035, 0.24 - abs(i - 1) * 0.05, 0.03, 0.01), 0x7a3a16, { p: [-0.13 + i * 0.12, 0, 0.065], r: [0, 0, 0.3], ao: 0 }); k.add(ball(0.03, 6, 5), INKY, { p: [-0.23, 0.03, 0.065], ao: 0 }); }); k.add(rbox(0.6, 0.12, 0.2, 0.06), P.snow, { p: [0, 0.55, 0], ao: 0 }); });
    return k;
  };

  /* ---------- Grill: basket at the west end, fire in the middle, board at the east end ---------- */
  const SPITS = 8, GAP = 0.25, SPIT0 = 0.72, SPITY = 1.12;
  const grillKit = P => {
    const k = new Kit(), hot = new Kit(), r = seeded(5), st = [P.rock, mix(P.rock, 0xffffff, 0.22), mix(P.rock, P.navy, 0.18)];
    k.add(rbox(2.02, 0.62, 1.12, 0.06), mix(P.rock, P.navy, 0.45), { p: [-0.14, 0.32, 0], ao: 0.2 });
    for (const z of [-0.58, 0.58]) for (let y = 0; y < 2; y++) for (let i = 0; i < 6; i++) k.add(rbox(0.37 + r() * 0.04, 0.32, 0.24, 0.09), st[floor(r() * 3)], { p: [-1.05 + i * 0.36 + (y & 1) * 0.06, 0.18 + y * 0.31, z], r: [0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08], ao: 0.15 }); for (const x of [-1.16, 0.9]) for (let y = 0; y < 2; y++) for (let i = 0; i < 3; i++) k.add(rbox(0.24, 0.32, 0.37, 0.09), st[floor(r() * 3)], { p: [x, 0.18 + y * 0.31, -0.36 + i * 0.36], ao: 0.15 });
    // Steel tub, coals, rails for the spits
    for (const z of [-0.6, 0.6]) k.add(rbox(2.16, 0.26, 0.1, 0.045), P.metal2, { p: [-0.14, 0.78, z], ao: 0.1 }); for (const x of [-1.18, 0.9]) k.add(rbox(0.1, 0.26, 1.24, 0.045), P.metal2, { p: [x, 0.78, 0], ao: 0.1 }); k.add(rbox(2.0, 0.08, 1.14, 0.03), 0x2a1a20, { p: [-0.14, 0.7, 0], ao: 0 });
    for (const z of [-0.6, 0.6]) { k.add(caps(0.045, 2.1, 2, 7), P.metal, { p: [-0.14, SPITY - 0.02, z], r: [0, 0, PI / 2], ao: 0 }); for (const x of [-1.18, 0.9]) { k.add(cyl(0.05, 0.05, 0.36, 7), P.metal, { p: [x, 0.98, z], ao: 0 }); k.add(ball(0.075, 8, 6), RED, { p: [x, SPITY + 0.03, z], ao: 0 }); } }
    const hc = [col(0xff5a1c), col(0xffa52a), col(0xc42a14), col(0xffd75a)]; for (let i = 0; i < 46; i++) hot.add(new THREE.IcosahedronGeometry(1, 0), (c, x, y) => c.copy(hc[(i * 7) % 4]).lerp(hc[2], y < 0 ? 0.6 : 0), { p: [-1.02 + (i % 12) * 0.16 + (r() - 0.5) * 0.08, 0.76 + r() * 0.06, -0.42 + floor(i / 12) * 0.27 + (r() - 0.5) * 0.12], s: [0.09 + r() * 0.04, 0.065, 0.09 + r() * 0.03], r: [r() * 3, r() * 3, 0], ao: 0 });
    // Basket for the raw ones
    k.at([-1.62, 0, 0.0], null, 1, () => { k.add(lathe([[0, 0.02], [0.3, 0.02], [0.4, 0.3], [0.43, 0.5], [0.38, 0.5], [0.33, 0.28], [0, 0.26]], 14), (c, x, y, z) => c.set((floor((atan2(z, x) + PI) / TAU * 14) + floor(y * 9)) & 1 ? P.woodPale : P.wood), { ao: 0.25 }); k.add(ring(0.42, 0.045, 6, 16), P.woodDark, { p: [0, 0.5, 0], r: [PI / 2, 0, 0], ao: 0 }); });
    // Board for the hot ones, on two short logs
    for (const z of [-0.5, 0.5]) k.add(cyl(0.16, 0.18, 0.56, 9), P.woodDark, { p: [1.34, 0.28, z] }); k.add(rbox(0.8, 0.11, 1.5, 0.05), P.woodPale, { p: [1.34, 0.6, 0], ao: 0 }); for (const x of [-0.18, 0.12]) k.add(rbox(0.03, 0.012, 1.4, 0.004), P.wood, { p: [1.34 + x, 0.655, 0], ao: 0 }); k.add(rbox(0.16, 0.1, 0.34, 0.05), P.woodPale, { p: [1.34, 0.6, 0.86], ao: 0 });
    return { k, hot };
  };
  const spitG = (() => { const k = new Kit(); k.add(caps(0.022, 1.36, 2, 5), 0xd7e0ea, { r: [PI / 2, 0, 0], ao: 0 }); k.add(ball(0.055, 7, 5), 0xf2674e, { p: [0, 0, 0.72], ao: 0 }); return k.geometry(); })();
  const doneSlot = i => { const c = i % 3, l = floor(i / 3); at2.x = Q.x + 1.34 + ((l * 5 + c) % 3 - 1) * 0.02; at2.z = Q.z - 0.46 + c * 0.45; at2.y = 0.655 + l * 0.135; at2.yaw = ((l * 3 + c * 5) % 5 - 2) * 0.03; return at2; };
  const ringTex = () => { // left: raw fish go in here; right: take the hot ones here
    const c = canvasOf(512, 256), g = c.getContext('2d'); for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 256 + 128, 128); g.fillStyle = i ? 'rgba(255,170,70,.34)' : 'rgba(90,190,235,.32)'; disc(g, 0, 0, 112); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 9; g.lineCap = 'round'; g.setLineDash([26, 21]); g.beginPath(); g.arc(0, 0, 112, 0, TAU); g.stroke(); g.setLineDash([]);
      g.save(); g.rotate(-0.6); g.fillStyle = '#ffffff'; g.translate(i ? 60 : 62, 0); poly(g, -14, -26, 26, 0, -14, 26); g.fill(); g.restore(); K.drawHerring(g, -20, 16, 40, !!i); g.restore(); } return texOf(c); };

  /* ---------- Presents ---------- */
  const giftM = patch(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x333333, shininess: 40 }), 'gift', { uni: { uRim: U.rim, uGloss: { value: 0.22 } }, vPars: 'attribute float aPart; attribute vec4 iA, iB; varying vec3 vLp, vLn; varying vec4 vA; varying float vP;', vMain: 'vLp = position; vLn = normal; vP = aPart; vA = iA; vColor.rgb *= aPart > .5 ? iB.rgb : iA.rgb;',
    fPars: glossP + 'varying vec3 vLp, vLn; varying vec4 vA; varying float vP;', fColor: 'if (vP < .5) { vec3 an = abs(vLn); vec2 q = an.y > .6 ? vLp.xz : an.x > an.z ? vLp.zy : vLp.xy; float m = 0.; if (vA.w < .5) m = 1.-smoothstep(.026,.034,length(fract(q*6.)/6.-.0833)); else if (vA.w < 1.5) m = smoothstep(.45,.55,.5+.5*sin((q.x+q.y)*24.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.97,.9), m*.72); }', fOut: RIM + GLOSS });
  const giftBase = new Kit(true), giftLid = new Kit(true); giftBase.add(rbox(0.7, 0.5, 0.7, 0.05), 0xffffff, { p: [0, 0.25, 0], ao: 0.25 }); for (const q of [0, 1]) giftBase.add(rbox(q ? 0.16 : 0.725, 0.505, q ? 0.725 : 0.16, 0.02), 0xffffff, { p: [0, 0.255, 0], part: 1, ao: 0.2 });
  giftLid.add(rbox(0.8, 0.18, 0.8, 0.05), 0xffffff, { ao: 0.1 }); for (const q of [0, 1]) giftLid.add(rbox(q ? 0.17 : 0.825, 0.2, q ? 0.825 : 0.17, 0.02), 0xffffff, { p: [0, 0.003, 0], part: 1, ao: 0 }); for (const q of [-1, 1]) { giftLid.add(ring(0.13, 0.055, 6, 11), 0xffffff, { p: [q * 0.15, 0.17, 0], r: [0.35, 0, q * 0.5], s: [1.15, 0.85, 1], part: 1, ao: 0 }); giftLid.add(rbox(0.1, 0.05, 0.3, 0.02), 0xffffff, { p: [q * 0.13, 0.11, 0.18], r: [0.2, q * 0.5, 0], part: 1, ao: 0 }); } giftLid.add(ball(0.09, 8, 6), 0xffffff, { p: [0, 0.14, 0], part: 1, ao: 0 });
  const GIFTS = 16, mkGift = kit => { const g = kit.geometry(), a = iattr(g, 'iA', GIFTS, 4), b = iattr(g, 'iB', GIFTS, 4), m = K.inst(g, giftM, GIFTS, true); return { m, a, b }; }, gBase = mkGift(giftBase), gLid = mkGift(giftLid);
  const PAPERS = [[RED, 0xffd45a], [0x2aa57c, WHITE], [0x3f9ff0, 0xffe07a], [0xffc233, RED], [0x8a6ff0, WHITE], [0xff7fae, 0x2f9e78], [0xfff3dc, RED]];
  const gv = Array.from({ length: GIFTS }, () => ({ id: 0, x: 0, z: 0, big: false, look: 0, age: 0, open: -1, seen: false, vx: 0, vz: 0, spin: 0, yaw: 0 })); let glintT = 0;
  const paintGift = (part, n, v) => { const c = PAPERS[v.look % 7], a = lin(c[0]), b = lin(c[1]), o = n * 4, A = part.a.array, B = part.b.array; A[o] = a.r; A[o + 1] = a.g; A[o + 2] = a.b; A[o + 3] = v.look % 3; B[o] = b.r; B[o + 1] = b.g; B[o + 2] = b.b; };
  const gifts = dt => {
    let nb = 0, nl = 0; for (const v of gv) v.seen = false; for (const g of S.gifts) { let v = null, free = null; for (const q of gv) { if (q.id === g.id) v = q; else if (!q.id && q.open < 0) free = q; } if (!v) { if (!free) continue; v = free; v.id = g.id; v.x = g.x; v.z = g.z; v.big = g.big; v.look = g.look; v.yaw = -0.35 + (g.look % 10) * 0.07; v.open = -1; } v.seen = true; v.age = g.age; }
    for (const v of gv) {
      if (v.id && !v.seen && v.open < 0) { v.id = 0; continue; } if (!v.id && v.open < 0) continue; const S0 = v.big ? 1.72 : 1; if (!onScreen(v.x, v.z, 2.5) && v.open < 0) continue; let y = 0, sx = 1, sy = 1, lx = 0, ly = 0, lz = 0, lr = 0;
      if (v.open >= 0) { v.open += dt; const t = v.open; if (t > 1.15) { v.open = -1; v.id = 0; continue; } const q = 1 - ss(0.35, 1.0, t); sx = q * (1 + 0.25 * sin(min(1, t * 6) * PI)); sy = q * (1 - 0.3 * sin(min(1, t * 6) * PI)); lx = v.vx * t; lz = v.vz * t; ly = 5.2 * t - 7.5 * t * t + 0.1; lr = v.spin * t; }
      else if (v.age < 0.9) { const t = v.age; if (t < 0.3) { y = 4.2 * (1 - t * t / 0.09); sx = min(1, t * 5); sy = sx * 1.1; } else { const u = t - 0.3; sy = 1 - 0.34 * Math.exp(-6.5 * u) * cos(19 * u); sx = 2 - sy; y = max(0, abs(sin(min(1, u / 0.42) * PI)) * 0.32 * (u < 0.42 ? 1 : 0)); } }
      else { const b = Math.pow(max(0, sin(K.time * 1.7 + v.look)), 18) * 0.09; sy = 1 + b; sx = 1 - b * 0.5; }
      if (sx < 0.02) continue; putM(gBase.m.instanceMatrix.array, nb, v.x, y, v.z, v.yaw, 0, S0 * sx, S0 * sy, S0 * sx); paintGift(gBase, nb++, v); const ls = S0 * (v.open >= 0 ? 1 - ss(0.75, 1.12, v.open) : sx); putM(gLid.m.instanceMatrix.array, nl, v.x + lx, y + 0.55 * S0 * sy + ly, v.z + lz, v.yaw + lr * 0.6, lr, max(0.01, ls), max(0.01, ls), max(0.01, ls)); paintGift(gLid, nl++, v);
    }
    for (const [p, n] of [[gBase, nb], [gLid, nl]]) { p.m.count = n; p.m.visible = n > 0; if (n) p.m.instanceMatrix.needsUpdate = p.a.needsUpdate = p.b.needsUpdate = true; }
    glintT -= dt; if (glintT < 0 && nb) { glintT = 0.32; const v = gv[floor(random() * GIFTS)]; if (v.id && v.open < 0 && v.age > 1) { const s = v.big ? 1.7 : 1; puff(7, v.x + rr1() * 0.4 * s, (0.4 + random() * 0.5) * s, v.z + 0.3 * s, 0, 0.15, 0, 0.5, 0.1, 0.42 * s, 0xfff6d0); } }
  };

  /* ---------- Landing net: hands at the origin, hoop 1.5 m ahead along +z ---------- */
  const netG = (() => { const k = new Kit(); k.add(caps(0.042, 1.45, 2, 7), 0xc9873f, { p: [0, 0, 0.45], r: [PI / 2, 0, 0], ao: 0 }); k.add(caps(0.055, 0.2, 2, 7), 0x2b9c98, { p: [0, 0, -0.2], r: [PI / 2, 0, 0], ao: 0 }); k.add(ring(0.36, 0.045, 6, 16), 0xe2453f, { p: [0, 0, 1.52], r: [PI / 2, 0, 0], ao: 0 });
    const a = col(0xfff3d8), b = col(0x7fc4c0), w = (c, x, y, z) => c.copy((floor((atan2(z, x) + PI) / TAU * 12 + 0.02) + Math.round(y * 9)) & 1 ? a : b), pts = [[0.02, -0.5], [0.16, -0.46], [0.28, -0.3], [0.34, -0.12], [0.355, 0]]; k.add(lathe(pts, 12), w, { p: [0, 0, 1.52], ao: 0.1 }); k.add(lathe(pts.slice().reverse().map(p => [p[0] * 0.95, p[1]]), 12), w, { p: [0, 0, 1.52], ao: 0.3 }); return k.geometry(); })();
  const lean = f => { for (const n of ['armL', 'armR', 'legL', 'legR']) f[n].castShadow = false; return f; }; // body and head make the shadow, each limb would cost a draw call of its own
  const withNet = f => { f.net = new THREE.Mesh(netG, matte); f.netB = new THREE.Mesh(netG, matte); for (const m of [f.net, f.netB]) { m.castShadow = m === f.net; m.visible = false; f.spine.add(m); } f.net.position.set(0, 0.9, 0.22); f.netB.rotation.order = 'ZXY'; f.netB.scale.setScalar(0.84); return f; };
  const netPose = (f, t, side) => { // 0..1 through one dip: reach out, sweep under water, lift at 0.5, tip it over the shoulder
    const p = t < 0.28 ? lerp(-0.4, 0.8, ss(0, 0.28, t)) : t < 0.5 ? 0.8 : t < 0.7 ? lerp(0.8, -1.05, ss(0.5, 0.7, t)) : lerp(-1.05, -0.4, ss(0.76, 1, t)), y = t < 0.28 ? -0.45 : t < 0.5 ? lerp(-0.45, 0.4, (t - 0.28) / 0.22) : lerp(0.4, -0.45, ss(0.6, 1, t));
    f.net.rotation.order = 'YXZ'; f.net.rotation.set(p, y + side, 0); f.armL.rotation.set(-1.05 + p * 0.5, side * 0.6, 0.38); f.armR.rotation.set(-1.05 + p * 0.5, side * 0.6, -0.38); f.spine.rotation.x = p * 0.24; f.spine.rotation.y = side * 0.35; f.spine.position.y += t > 0.5 && t < 0.75 ? 0.07 : 0; f.head.rotation.x = -0.1 + p * 0.22;
  };

  /* ---------- Helpers ---------- */
  const fisher = () => { // a seal pup in a green sou'wester
    const FUR = 0xb4c4dc, PALE = 0xf3f6fc, OIL = 0x2fae78, OIL2 = 0x1f8259, body = new Kit(), head = new Kit(), arm = new Kit(), leg = new Kit();
    body.add(lathe([[0, 0], [0.3, 0.02], [0.41, 0.18], [0.4, 0.42], [0.3, 0.68], [0, 0.76]], 16), FUR, { ao: 0.15 }); body.add(lathe([[0.455, 0.06], [0.45, 0.14], [0.43, 0.42], [0.325, 0.67], [0.24, 0.72]], 18), OIL, { ao: 0.18 }); body.add(ring(0.455, 0.032, 5, 20), OIL2, { p: [0, 0.08, 0], r: [PI / 2, 0, 0], ao: 0 }); body.add(rbox(0.09, 0.5, 0.05, 0.02), OIL2, { p: [0, 0.38, 0.405], r: [-0.2, 0, 0], ao: 0 }); for (const y of [0.22, 0.4, 0.56]) body.add(ball(0.036, 7, 5), 0xffd45a, { p: [0.06, y, 0.485 - y * 0.2], ao: 0 }); body.add(ring(0.25, 0.08, 6, 14), 0xfff1da, { p: [0, 0.71, 0], r: [PI / 2, 0, 0], ao: 0.1 });
    head.add(ball(0.34, 16, 12), FUR, { p: [0, 0.24, 0], s: [1.06, 0.95, 1], ao: 0.06 }); for (const s of [-1, 1]) { head.add(ball(0.155, 10, 8), PALE, { p: [s * 0.09, 0.15, 0.29], s: [1, 0.8, 0.75], ao: 0 }); for (let i = 0; i < 2; i++) head.add(caps(0.009, 0.16, 1, 4), 0x6a7690, { p: [s * 0.26, 0.15 - i * 0.05, 0.32], r: [0, 0, PI / 2 + s * (0.15 + i * 0.2)], ao: 0 }); head.add(ball(0.045, 6, 5), 0xf5b0b0, { p: [s * 0.25, 0.17, 0.23], s: [1, 0.7, 0.5], ao: 0 }); } head.add(ball(0.06, 9, 6), 0x2b2438, { p: [0, 0.225, 0.395], s: [1.25, 0.8, 0.8], ao: 0 }); eyes(head, 0.155, 0.31, 0.275, 0.075);
    head.at([0, 0.36, -0.07], [-0.3, 0, 0], 1, () => { head.add(dome(0.335, 16, 6, 0.52), OIL, { s: [1.04, 0.95, 1.04], ao: 0.08 }); head.add(lathe([[0.31, 0.03], [0.5, -0.06], [0.53, -0.04], [0.33, 0.09]], 18), OIL, { s: [1, 1, 1.18], p: [0, 0, -0.07], ao: 0 }); head.add(ring(0.335, 0.03, 5, 18), OIL2, { p: [0, 0.06, 0], r: [PI / 2, 0, 0], ao: 0 }); });
    arm.add(caps(0.1, 0.2, 3, 8), OIL, { p: [0, -0.13, 0], ao: 0.1 }); arm.add(ball(0.12, 8, 6), FUR, { p: [0, -0.32, 0.02], s: [0.7, 1.1, 1], ao: 0 }); leg.add(ball(0.17, 9, 6), FUR, { p: [0, -0.2, 0.08], s: [0.85, 0.5, 1.35], ao: 0.1 }); leg.add(cyl(0.12, 0.13, 0.2, 8), OIL2, { p: [0, -0.1, 0], ao: 0 });
    return withNet(lean(rig(matte, { body: [body, 0, 0.2, 0], head: [head, 0, 0.92, 0.03], armL: [arm, -0.37, 0.78, 0.02], armR: [arm, 0.37, 0.78, 0.02], legL: [leg, -0.17, 0.28, 0, true], legR: [leg, 0.17, 0.28, 0, true] })));
  };
  const chef = () => { // a very round penguin in a white hat and apron
    const N = 0x2f3b68, W = 0xffffff, OR = 0xff9a2e, body = new Kit(), head = new Kit(), wing = new Kit(), leg = new Kit(), tray = new Kit();
    body.add(lathe([[0, 0], [0.3, 0.02], [0.47, 0.22], [0.47, 0.45], [0.35, 0.74], [0, 0.82]], 18), N, { ao: 0.16 }); body.add(ball(0.42, 14, 10), 0xfff3e6, { p: [0, 0.42, 0.09], s: [0.92, 0.92, 0.95], ao: 0 }); body.add(ball(0.44, 16, 10), W, { p: [0, 0.3, 0.09], s: [0.98, 0.84, 0.99], ao: 0.12 }); body.add(rbox(0.36, 0.2, 0.05, 0.03), 0xe9eef8, { p: [0, 0.27, 0.51], ao: 0 }); body.add(rbox(0.36, 0.045, 0.06, 0.02), RED, { p: [0, 0.36, 0.515], ao: 0 }); body.add(ring(0.43, 0.028, 5, 22), RED, { p: [0, 0.52, 0.04], r: [PI / 2, 0, 0], ao: 0 }); body.add(ring(0.27, 0.075, 6, 14), RED, { p: [0, 0.77, 0.01], r: [PI / 2, 0, 0], ao: 0.1 });
    head.add(ball(0.32, 16, 12), N, { p: [0, 0.22, 0], s: [1.04, 0.96, 1], ao: 0 }); for (const s of [-1, 1]) { head.add(ball(0.19, 11, 9), W, { p: [s * 0.135, 0.2, 0.15], s: [0.98, 1.05, 0.86], ao: 0 }); head.add(ball(0.045, 6, 5), 0xf7a59a, { p: [s * 0.235, 0.13, 0.245], s: [1, 0.7, 0.5], ao: 0 }); } eyes(head, 0.15, 0.26, 0.295, 0.055, 0.35); head.add(new THREE.ConeGeometry(0.085, 0.2, 7), OR, { p: [0, 0.15, 0.38], r: [PI / 2, 0, 0], s: [1.3, 1, 0.75], ao: 0 });
    head.at([0, 0.44, -0.05], [-0.16, 0, 0], 1, () => { head.add(cyl(0.255, 0.245, 0.2, 14), W, { p: [0, 0.08, 0], ao: 0.12 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; head.add(ball(0.17, 10, 7), W, { p: [cos(a) * 0.17, 0.3, sin(a) * 0.17], ao: 0.12 }); } head.add(ball(0.2, 11, 8), W, { p: [0, 0.38, 0], ao: 0 }); });
    wing.add(ball(0.21, 10, 8), N, { p: [0, -0.2, 0], s: [0.42, 1.2, 0.74], ao: 0 }); leg.add(cyl(0.05, 0.05, 0.2, 7), OR, { p: [0, -0.09, 0], ao: 0 }); leg.add(rbox(0.25, 0.08, 0.33, 0.035), OR, { p: [0, -0.18, 0.07], ao: 0 }); tray.add(rbox(1.0, 0.07, 0.62, 0.035), 0xeabd86); for (const s of [-1, 1]) tray.add(rbox(0.07, 0.13, 0.6, 0.03), 0xc98a5a, { p: [s * 0.48, 0.04, 0], ao: 0 });
    return lean(rig(matte, { body: [body, 0, 0.2, 0], head: [head, 0, 0.92, 0.02], armL: [wing, -0.44, 0.78, 0], armR: [wing, 0.44, 0.78, 0], legL: [leg, -0.17, 0.22, 0.03, true], legR: [leg, 0.17, 0.22, 0.03, true], tray: [tray, 0, 0.62, 0.8] }));
  };
  const crew = (h, f, dt) => {
    const sx = sin(h.heading), cz = cos(h.heading), y0 = f.root.position.y, n = h.carry.length;
    if (h.role === 'cook') { f.spine.rotation.x = 0; f.head.rotation.x = -0.12; f.tray.visible = n > 0 || h.goal !== 'sell'; f.armL.rotation.set(-1.05, 0.3, -0.25); f.armR.rotation.set(-1.05, -0.3, 0.25); for (let j = 0; j < n; j++) slab(h.x + sx * 0.96, 0.82 + y0 + f.spine.position.y + j * SLAB.h * 0.95, h.z + cz * 0.96, h.heading + ((j * 7) % 5 - 2) * 0.05, f.spine.rotation.z * 0.6, 0.92, h.carry[j]); return; }
    const dip = h.scoop > 0 && !h.moving; f.net.visible = dip; f.netB.visible = !dip; if (dip) netPose(f, h.scoop, 0); else { f.spine.rotation.x = 0.05; f.head.rotation.x = -0.12; f.armL.rotation.set(-0.35, 0, -0.18); f.armR.rotation.set(-0.35, 0, 0.18); f.netB.position.set(-0.36, 0.34, -0.2); f.netB.rotation.set(-PI / 2, 0, 0.5); }
    for (let j = 0; j < n; j++) slab(h.x - sx * 0.62, 0.62 + y0 + f.spine.position.y + j * SLAB.h * 0.95, h.z - cz * 0.62, h.heading + ((j * 7) % 5 - 2) * 0.05, f.spine.rotation.z * 0.6, 0.9, h.carry[j]);
    if (y0 < -0.12) ripple(h.x, h.z, 0.8, 1.5);
  };

  /* ---------- The bear: root > hips > (body, head, front legs), hind legs hang on the root ---------- */
  const bearRig = () => {
    const F0 = 0xfdf6ec, F1 = 0xe9dccf, SC = RED, SC2 = 0xfff1da, root = new THREE.Group(), hips = new THREE.Group(), neck = new THREE.Group(), b = new Kit(), hd = new Kit(), jaw = new Kit(), fl = new Kit(), hl = new Kit();
    b.add(ball(0.82, 20, 14), F0, { p: [0, 0.3, 0.62], s: [0.98, 0.9, 1.36], ao: 0.3 }); b.add(ball(0.72, 16, 11), F0, { p: [0, 0.22, -0.08], s: [1.06, 1, 0.92], ao: 0.25 }); b.add(ball(0.62, 16, 11), F0, { p: [0, 0.46, 1.32], s: [1.05, 0.95, 0.9], ao: 0.15 }); b.add(ball(0.17, 8, 6), F0, { p: [0, 0.42, -0.78], ao: 0 }); b.add(ball(0.55, 14, 9), F1, { p: [0, 0.06, 0.8], s: [0.98, 0.7, 1.4], ao: 0 });
    b.at([0, 0.62, 1.72], [0.95, 0, 0], 1, () => { const p = [col(SC), col(SC2)]; b.add(ring(0.5, 0.125, 7, 22), (c, x, y) => c.copy(p[floor((atan2(y, x) + PI) / TAU * 12) & 1]), { r: [PI / 2, 0, 0], ao: 0.1 }); }); b.add(rbox(0.26, 0.6, 0.1, 0.04), (c, x, y) => c.set(floor((y + 0.3) * 6.6) & 1 ? SC2 : SC), { p: [0.34, 0.1, 1.98], r: [0.2, 0.2, 0.12], ao: 0 });
    hd.add(ball(0.52, 18, 13), F0, { s: [1.06, 0.95, 0.98], ao: 0.08 }); hd.add(ball(0.3, 13, 10), F0, { p: [0, -0.1, 0.44], s: [1.06, 0.76, 1.05], ao: 0 }); hd.add(ball(0.105, 10, 7), INKY, { p: [0, 0.03, 0.74], s: [1.3, 0.9, 0.8], ao: 0 }); eyes(hd, 0.23, 0.17, 0.42, 0.082); for (const s of [-1, 1]) { hd.add(ball(0.17, 10, 8), F0, { p: [s * 0.41, 0.4, -0.08], s: [1, 1, 0.6], ao: 0 }); hd.add(ball(0.1, 8, 6), 0xf0b0a6, { p: [s * 0.41, 0.4, 0.0], s: [1, 1, 0.5], ao: 0 }); hd.add(ball(0.09, 7, 5), 0xf6b4a4, { p: [s * 0.37, -0.02, 0.37], s: [1, 0.7, 0.5], ao: 0 }); }
    jaw.add(ball(0.23, 12, 7), F1, { p: [0, -0.04, 0.2], s: [1.05, 0.5, 1.12], ao: 0 }); jaw.add(ball(0.17, 10, 6), 0x7a2438, { p: [0, 0.03, 0.22], s: [1.02, 0.35, 1.15], ao: 0 }); jaw.add(ball(0.12, 9, 7), 0xff7f95, { p: [0.04, 0.04, 0.42], s: [0.95, 0.38, 1.5], r: [0.35, 0, 0], ao: 0 });
    fl.add(caps(0.255, 0.42, 4, 11), F0, { p: [0, -0.34, 0], ao: 0.1 }); fl.add(ball(0.28, 11, 8), F0, { p: [0, -0.7, 0.08], s: [1, 0.66, 1.2], ao: 0.12 }); for (const x of [-0.12, 0, 0.12]) fl.add(ball(0.045, 5, 4), 0x5b4a55, { p: [x, -0.74, 0.39], ao: 0 });
    hl.add(caps(0.29, 0.3, 4, 11), F0, { p: [0, -0.26, 0], ao: 0.1 }); hl.add(ball(0.29, 11, 8), F0, { p: [0, -0.55, 0.12], s: [1, 0.62, 1.3], ao: 0.12 }); hl.add(ball(0.15, 9, 6), 0xd9a79c, { p: [0, -0.7, 0.12], s: [1, 0.3, 1.2], ao: 0 }); for (const x of [-0.12, 0, 0.12]) hl.add(ball(0.045, 5, 4), 0x5b4a55, { p: [x, -0.58, 0.47], ao: 0 });
    const m = (kit, p, x, y, z) => { const e = kit.mesh(matte); e.position.set(x, y, z); p.add(e); return e; }; root.add(hips); hips.add(neck); m(b, hips, 0, 0, 0); m(hd, neck, 0, 0, 0); neck.position.set(0, 0.86, 1.92); const R = { root, hips, neck, jaw: m(jaw, neck, 0, -0.24, 0.32), fl: m(fl, hips, -0.42, 0.06, 1.3), fr: m(fl, hips, 0.42, 0.06, 1.3), hl: m(hl, root, -0.42, 0.7, -0.75), hr: m(hl, root, 0.42, 0.7, -0.75) };
    R.jaw.castShadow = false; root.visible = false; scene.add(root); return R;
  };
  let bear = null; const bv = { on: false, t: 0, gone: 0, x: 0, z: 0, yaw: 0, walk: 0, amp: 0, sit: 0, low: 0, chew: 0, loot: 0, heart: 0, joy: 0, hop: 0 };
  const bearStep = dt => {
    const b = S.bear; if (!b && !bv.on) return; if (!bear) bear = bearRig();
    let moving = true, wait = false, happy = false, raid = false;
    if (b) { if (!bv.on) { bv.on = true; bv.t = 0; bv.loot = 0; bv.yaw = b.heading; bv.sit = b.state === 'wait' ? 1 : 0; } bv.t += dt; bv.gone = 0; const back = b.state === 'come' ? 1 - ss(0, 1.5, b.t) : 0; bv.x = b.x - 0.4 * back; bv.z = b.z - 3.4 * back; bv.yaw = b.heading; moving = b.moving || back > 0; wait = b.state === 'wait'; happy = b.state === 'happy'; raid = b.state === 'raid'; if (happy && !bv.joy) bv.joy = 1; if (!happy) bv.joy = 0; }
    else { bv.gone += dt; if (bv.gone > 1.7) { bv.on = false; bear.root.visible = false; return; } bv.yaw += wrap(PI - bv.yaw) * min(1, dt * 5); bv.z -= 2.6 * dt; }
    if (!onScreen(bv.x, bv.z, 3)) { bear.root.visible = false; return; } bear.root.visible = true;
    const k6 = min(1, dt * 6); bv.sit += ((wait || happy ? 1 : 0) - bv.sit) * k6; bv.low += ((raid ? 1 : 0) - bv.low) * k6; bv.amp += ((moving ? 1 : 0) - bv.amp) * min(1, dt * 8); bv.walk += dt * (raid ? 6.5 : 7.6); bv.chew = max(0, bv.chew - dt);
    const a = bv.amp, w = bv.walk, sit = bv.sit, low = bv.low, hop = happy ? abs(sin(b.t * 6.6)) * 0.42 : 0, R = bear, sway = sin(K.time * 2.1) * 0.05 * sit;
    R.root.position.set(bv.x, hop, bv.z); R.root.rotation.y = bv.yaw; R.hips.position.set(0, lerp(0.8, 0.62, sit) - low * 0.16 + abs(sin(w)) * 0.05 * a, -0.75); R.hips.rotation.x = -1.02 * sit + low * 0.1 + sin(w * 2) * 0.02 * a - (happy ? 0.12 * sin(b.t * 13) : 0); R.hips.rotation.z = sin(w) * 0.05 * a + sway; R.hips.rotation.y = sin(w) * 0.05 * a;
    const step = q => sin(w + q) * 0.55 * a, wave = wait ? sin(K.time * 5.2) : 0, paw = sit * (happy ? 2.3 + 0.5 * sin(b.t * 13) : 0.35);
    R.fl.rotation.x = step(0) - paw * (happy ? 1 : 0.8 + 0.0 * wave); R.fr.rotation.x = step(PI) - (happy ? paw : sit * (1.55 + 0.32 * wave)); R.fl.position.y = 0.06 + max(0, cos(w)) * 0.1 * a; R.fr.position.y = 0.06 + max(0, -cos(w)) * 0.1 * a; R.fl.rotation.z = -0.12 * sit; R.fr.rotation.z = 0.12 * sit;
    R.hl.rotation.x = step(PI) * 0.9 - 1.42 * sit; R.hr.rotation.x = step(0) * 0.9 - 1.42 * sit; R.hl.rotation.y = -0.38 * sit; R.hr.rotation.y = 0.38 * sit; R.hl.position.y = R.hr.position.y = lerp(0.7, 0.36, sit) - low * 0.12;
    const chew = bv.chew > 0 ? abs(sin(K.time * 17)) : 0; R.neck.rotation.x = 0.98 * sit - low * 0.2 + sin(w * 2) * 0.05 * a + (wait ? -0.18 + 0.05 * sin(K.time * 2.6) : 0) + chew * 0.08; R.neck.rotation.z = wait ? 0.16 * sin(K.time * 1.3) : 0; R.neck.rotation.y = raid ? sin(K.time * 3) * 0.25 : 0; R.neck.position.y = 0.86 - low * 0.34; R.jaw.rotation.x = chew ? chew * 0.42 : wait ? 0.44 + 0.09 * sin(K.time * 8) : happy ? 0.5 : bv.loot ? 0.3 : 0.06;
    const fx = sin(bv.yaw), fz = cos(bv.yaw);
    if (wait) { const left = max(0, b.want - b.got), pop = min(1, b.t * 3), s = 1.75 * pop * (1.6 - 0.6 * pop), y = 3.8 + sin(K.time * 2.6) * 0.05; if (left) { board(15, bv.x, y, bv.z, s, 0, 1, 1.4, 1, 1, 1, 1); board(18 + clamp(left, 1, 9), bv.x, y, bv.z, s, 0, 1, 1.41, 1, 1, 1, 1); } }
    if (happy) { bv.heart -= dt; if (bv.heart < 0) { bv.heart = 0.13; puff(6, bv.x + rr1() * 0.9, 1.9 + random(), bv.z + rr1() * 0.4, rr1() * 0.4, 1.5, 0, 1.1, 0.35, 0.8); } }
    if (bv.loot) for (let i = 0; i < min(3, bv.loot); i++) little(bv.x + fx * 1.95, 1.26 + i * 0.12 + abs(sin(w)) * 0.05, bv.z + fz * 1.95, bv.yaw + PI / 2 + (i - 1) * 0.35, PI / 2, 1.05, S.built.grill ? 1 : 0, 0, 0);
    if (raid && random() < dt * 5) puff(8, bv.x - fx, 0.15, bv.z - fz, 0, 0.4, 0, 0.5, 0.3, 0.8, 0xffffff, 0.6);
  };

  /* ---------- Cold store: a netted pen beyond the fence, filled with a mound of slabs ---------- */
  const penKit = P => { // origin at the pen's middle on the ground
    const k = new Kit(), net = new Kit(), w = ST.w / 2, d = ST.d / 2, H = 1.25;
    k.add(rbox(ST.w + 0.3, 0.12, ST.d + 0.3, 0.05), P.woodDark, { p: [0, 0.04, 0], ao: 0 }); k.add(rbox(ST.w - 0.1, 0.06, ST.d - 0.1, 0.02), P.ice, { p: [0, 0.1, 0], ao: 0 });
    const side = (x0, z0, x1, z1, n) => { const L = hypot(x1 - x0, z1 - z0), t = atan2(-(z1 - z0), x1 - x0); k.add(rbox(L, 0.3, 0.1, 0.04), P.woodPale, { p: [(x0 + x1) / 2, 0.24, (z0 + z1) / 2], r: [0, t, 0], ao: 0.15 });
      for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, g = new THREE.PlaneGeometry(1, 1, 5, 2), A = g.attributes.position, nx = -(z1 - z0) / L, nz = (x1 - x0) / L; for (let j = 0; j < A.count; j++) { const u = A.getX(j) + 0.5, v = A.getY(j) + 0.5, q = lerp(u0, u1, u), out = 0.13 * sin(u * PI) * sin(v * PI); A.setXYZ(j, lerp(x0, x1, q) + nx * out, 0.34 + v * (H - 0.34 - 0.13 * 4 * u * (1 - u)), lerp(z0, z1, q) + nz * out); } g.computeVertexNormals(); net.add(g, 0xffffff, { ao: 0, uv: (u, v) => [lerp(u0, u1, u) * L * 1.75, v * 1.6] });
        const P3 = []; for (let j = 0; j <= 5; j++) { const u = j / 5, q = lerp(u0, u1, u); P3.push([lerp(x0, x1, q), H - 0.13 * 4 * u * (1 - u), lerp(z0, z1, q)]); } k.add(tube(P3, 0.04, 8, 5), P.cream, { ao: 0 }); } };
    side(-w, d, w, d, 2); side(-w, -d, -w, d, 3); side(w, d, w, -d, 3); side(w, -d, -w, -d, 2);
    for (const [x, z] of [[-w, d], [w, d], [-w, -d], [w, -d], [0, d], [-w, d / 3], [-w, -d / 3], [w, d / 3], [w, -d / 3]]) { k.add(cyl(0.09, 0.115, 1.5, 8), P.wood, { p: [x, 0.75, z], ao: 0.25 }); k.add(dome(0.14, 9, 4), P.snow, { p: [x, 1.48, z], ao: 0 }); }
    // Snowflake sign
    k.add(cyl(0.05, 0.06, 1.2, 7), P.woodDark, { p: [-w, 2.0, d], ao: 0 }); k.at([-w, 2.75, d + 0.06], [-0.4, YAW, 0], 1, () => { k.add(cyl(0.54, 0.54, 0.11, 20), 0x2f86d8, { r: [PI / 2, 0, 0], ao: 0 }); k.add(ring(0.52, 0.055, 5, 22), P.cream, { ao: 0 }); for (let i = 0; i < 3; i++) k.add(rbox(0.82, 0.085, 0.05, 0.02), WHITE, { p: [0, 0, 0.075], r: [0, 0, i * PI / 3], ao: 0 }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; for (const s of [-0.7, 0.7]) k.add(rbox(0.17, 0.06, 0.05, 0.02), WHITE, { p: [cos(a) * 0.24 + cos(a + s) * 0.07, sin(a) * 0.24 + sin(a + s) * 0.07, 0.075], r: [0, 0, a + s], ao: 0 }); } });
    return { k, net };
  };
  const HEAP = 220, hpG = K.sGeo.clone(), hpKind = iattr(hpG, 'aKind', HEAP, 2), heap = K.inst(hpG, K.slabMat, HEAP, true); heap.visible = false; let heapN = -1, heapH = 0, heapWas = 0, mistT = 0;
  const heapDraw = n => n <= 80 ? n : 80 + Math.round((n - 80) * 0.5), hash = i => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - floor(s); };
  const heapSpot = (i, R0, H) => { // nth slab: a widening spiral, squared off to fill the pen, draped over a mound
    const r = Math.sqrt((i + 0.5) / HEAP), t = i * 2.39996, c = cos(t), s = sin(t), sq = 1 / Math.pow(c * c * c * c + s * s * s * s, 0.25), e = min(1, r / R0); at2.x = ST.x + c * sq * r * (ST.w / 2 - 0.52); at2.z = ST.z + s * sq * r * (ST.d / 2 - 0.55); at2.y = 0.12 + H * Math.pow(1 - e * e, 0.8) + hash(i) * 0.12; at2.t = t; at2.e = e; return at2; };
  const cold = dt => {
    const n = max(0, S.tray.length - C.tray.cap); heap.visible = !!S.built.store && n > 0 && onScreen(ST.x, ST.z, 5); if (!heap.visible) return; heap.castShadow = S.player.x > -10.5; const f = clamp(n / (ST.cap - C.tray.cap), 0, 1), want = 0.22 + 2.15 * Math.pow(f, 0.62); heapH = heapN < 0 || abs(want - heapH) > 0.6 ? want : heapH + (want - heapH) * min(1, dt * 4);
    if (n !== heapN || abs(heapH - heapWas) > 0.004) { heapN = n; heapWas = heapH; const d = min(HEAP, heapDraw(n)), R0 = max(0.16, Math.sqrt(d / HEAP) * 1.04), A = heap.instanceMatrix.array, V = hpKind.array;
      for (let i = 0; i < d; i++) { const p = heapSpot(i, R0, heapH), a = hash(i + 0.3), b = hash(i + 0.7), lean = 0.85 * p.e * p.e * (0.35 + 0.65 * f) + (a - 0.5) * 0.5; O.position.set(p.x, p.y, p.z); qa.setFromAxisAngle(axis.set(sin(p.t), 0, -cos(p.t)), lean); qb.setFromAxisAngle(UP, b * TAU); O.quaternion.copy(qa).multiply(qb); O.scale.setScalar(1.18 + a * 0.3); O.updateMatrix(); O.matrix.toArray(A, i * 16); V[i * 2] = K.KIND_ID[S.tray[C.tray.cap + min(n - 1, floor(i * n / d))]] || 0; V[i * 2 + 1] = 0; }
      heap.count = d; heap.instanceMatrix.needsUpdate = hpKind.needsUpdate = true; }
    mistT -= dt; if (mistT < 0) { mistT = 0.55; puff(8, ST.x + rr1() * 2.2, 0.35 + random() * heapH, ST.z + rr1() * 3.5, 0.2, 0.12, 0, 2.4, 0.7, 1.9, 0xe4f6ff, 0.34); }
  };

  /* ---------- Built with the harbor's palette, thrown away with it ---------- */
  let things = null, edge = null, edgeP = null, holT = -1, stallG = null, grillG = null, penG = null, forest = null, spits = null, tree = null, pool = null, rings = null, coalM = null, growT = -1, litK = 0, litGoal = 0, smokeT = 0, steamT = 0, twinkT = 0, seeK = 0, night = 0; const ringMat = decal({}); ringMat.map = ringTex();
  const poolM = new THREE.MeshBasicMaterial({ map: K.glowM.map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const trodden = nightly => { // footprints on the paths, painted once
    const X0 = -33, Z0 = -7.6, W = 16, D = 16, q = 34, c = canvasOf(W * q, D * q), g = c.getContext('2d'), rnd = seeded(31), ink = nightly ? '110,70,130' : '168,108,72'; g.scale(q, q); g.translate(-X0, -Z0); g.lineCap = 'round';
    const print = (x, z, a, toes) => { g.save(); g.translate(x, z); g.rotate(a); if (toes) { g.strokeStyle = 'rgba(' + ink + ',.36)'; g.lineWidth = 0.05; for (const t of [-0.55, 0, 0.55]) { g.beginPath(); g.moveTo(0, 0.07); g.lineTo(sin(t) * 0.18, 0.07 - cos(t) * 0.18); g.stroke(); } } else { g.fillStyle = 'rgba(' + ink + ',.36)'; disc(g, 0, -0.05, 0.08, 0.125); disc(g, 0, 0.14, 0.065, 0.06); } g.restore(); };
    const walk = (p, toes, side) => { for (let i = 0; i < p.length - 1; i++) { const [x0, z0] = p[i], [x1, z1] = p[i + 1], L = hypot(x1 - x0, z1 - z0), n = floor(L / 0.38), nx = -(z1 - z0) / L, nz = (x1 - x0) / L; for (let j = 0; j < n; j++) { const t = j / n, o = (j & 1 ? 1 : -1) * 0.13 + side + (rnd() - 0.5) * 0.05; print(lerp(x0, x1, t) + nx * o, lerp(z0, z1, t) + nz * o, atan2(x1 - x0, -(z1 - z0)), toes); } } };
    walk([[-17.2, -0.9], [-18.6, 0.5], [-22.9, 1.2]], false, 0.25); walk([[-23.2, 0.4], [-23, -4.6], [-21.2, -5.5]], false, -0.2); walk([[-18.3, -4.6], [-18, -0.8], [-17, 0]], true, 0.3); walk([[-21.4, -5.6], [-24.2, -5.4]], true, 0.2); walk([[-22.6, 0.6], [-18.4, -0.2]], true, -0.3); walk([[-26.6, -5.8], [-25.0, -2.9], [-23.4, -2]], true, 0); walk([[-20.8, 7.0], [-22.6, 3.6]], false, 0); walk([[-30.4, -7.4], [-28.4, -5.8], [-27.4, -5.2]], false, 0.35); return texOf(c); };
  const trodT = {}, trodM = decal({}), trod = new THREE.Mesh(flat, trodM); trod.scale.set(16, 1, 16); trod.position.set(-25, 0.014, 0.4); trod.receiveShadow = true; trod.visible = false; scene.add(trod);

  const theme = home => {
    const P = K.P; night = P.night; uHaze.value.set(P.sky); trodM.map = trodT[night] || (trodT[night] = trodden(night)); trodM.needsUpdate = true;
    { const [k, soft, west] = standing(P); things = k.mesh(festM); things.add(soft.mesh(festM, { cast: false }), edge = west.mesh(festM)); home.add(things); } tree = new THREE.Mesh(bigTreeGeo(P), treeM); tree.position.set(TR.x, 0, TR.z); tree.castShadow = tree.receiveShadow = true; home.add(tree);
    forest = [0, 1].map(q => { const g = spruceGeo(P, q), a = iattr(g, 'iT', trees.length, 4), m = new THREE.InstancedMesh(g, festM, trees.length); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); home.add(m); return { m, a, n: 0 }; });
    const c = C.counters[2]; stallG = new THREE.Group(); stallG.add(stallKit(P).mesh(festM)); stallG.position.set(c.x, 0, c.z); home.add(stallG);
    { const { k, hot } = grillKit(P); coalM = new THREE.MeshBasicMaterial({ vertexColors: true }); grillG = new THREE.Group(); grillG.add(k.mesh(matte), hot.mesh(coalM, { cast: false, receive: false })); grillG.position.set(Q.x, 0, Q.z); home.add(grillG); }
    spits = new THREE.InstancedMesh(spitG.clone(), gloss, SPITS); spits.frustumCulled = false; spits.castShadow = true; spits.instanceMatrix.setUsage(THREE.DynamicDrawUsage); home.add(spits);
    { const k = new Kit(); for (const [p, i] of [[Q.in, 0], [Q.out, 1]]) k.add(flat, 0xffffff, { p: [p.x, 0.022, p.z], r: [0, YAW, 0], s: [2.35, 1, 2.35], ao: 0, uv: (u, v) => [u * 0.5 + i * 0.5, v] }); rings = new THREE.Mesh(k.geometry({ uv: true }), ringMat); rings.receiveShadow = true; rings.renderOrder = 1; home.add(rings); }
    { const { k, net } = penKit(P), n = net.mesh(M.net, { uv: true, cast: false }); n.renderOrder = 3; penG = new THREE.Group(); penG.add(k.mesh(matte), n); penG.position.set(ST.x, 0, ST.z); home.add(penG); }
    poolM.color.set(P.glow); pool = new THREE.Mesh(flat.clone(), poolM); pool.scale.set(7.6, 1, 7.6); pool.position.set(TR.x, 0.03, TR.z); pool.renderOrder = 1; home.add(pool);
    things.userData.pools = null; edgeP = null; if (night) for (const far of [0, 1]) { const k = new Kit(); for (const [x, z, r] of far ? [[-32.3, -7.2, 2.4], [-32.8, 3.8, 2.4]] : [[-17.1, 1.8, 2.6], [-20.6, -6.2, 3.4], [-24.5, -7.8, 2.4], [-18.3, 7.8, 2.2], [-20.7, -1.6, 2.6]]) k.add(flat, 0xffffff, { p: [x, 0.04, z], s: [r * 2, 1, r * 2], ao: 0 }); const m = new THREE.Mesh(k.geometry({ uv: true }), K.glowM); m.renderOrder = 1; home.add(m); if (far) edgeP = m; else things.userData.pools = m; }
    heapN = -1;
  };
  const layout = () => {
    const b = S.built, g = !!b.grove; things.visible = tree.visible = stallG.visible = water.visible = trod.visible = pool.visible = g; if (!g) forest[0].m.visible = forest[1].m.visible = false; if (things.userData.pools) things.userData.pools.visible = g; holT = b.hollow ? 9 : -1; edge.visible = !b.hollow; edge.position.y = 0; if (edgeP) edgeP.visible = g && !b.hollow; grillG.visible = rings.visible = spits.visible = !!b.grill; penG.visible = !!b.store; growT = g ? 9 : -1; litGoal = b.lights ? 1 : 0; litK = litGoal;
  };
  const built = id => {
    if (id === 'grove') { growT = 0; K.dropIn(stallG); K.dropIn(tree); things.position.y = -3; } else if (id === 'grill') K.dropIn(grillG); else if (id === 'store') K.dropIn(penG); else if (id === 'hollow') { holT = 0; edge.visible = true; }
    else if (id === 'lights') { litK = 0; K.quake(0.3); const cs = BAUBLES(K.P); for (let i = 0; i < 90; i++) { const u = random(), a = random() * TAU, r = lerp(1.5, 0.2, u); bit(TR.x + cos(a) * r, 0.9 + u * 4, TR.z + sin(a) * r, cos(a) * (1.5 + random() * 3.5), 2 + random() * 5, sin(a) * (1.5 + random() * 3.5), 1.2 + random() * 0.8, 0.1, cs[i % 6], 7, 1); } for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; puff(i & 1 ? 10 : 7, TR.x + cos(a) * 0.4, STAR, TR.z + sin(a) * 0.4, cos(a) * 2.6, 1.2 + random(), sin(a) * 2.6, 1.2, 0.35, 0.9, i & 1 ? 0xffffff : 0xfff0b0); } puff(9, TR.x, 0.1, TR.z, 0, 0, 0, 0.9, 1, 9, 0xffe9a8, 0.9); }
  };

  /* ---------- What the simulation tells ---------- */
  const near = role => { for (const h of S.helpers) if (h.role === role) return h; return null; };
  const event = e => {
    const P = K.P, p = S.player;
    switch (e.type) {
      case 'scoop': { const h = e.helper ? near('netter') : p, yaw = h.heading + (e.helper ? 0 : netSide), x = h.x + sin(yaw) * 1.35, z = h.z + cos(yaw) * 1.35; splash(x, z, 9, 1); if (!e.helper) for (let i = 0; i < e.n; i++) { const f = fly(true, 'herring', x + rr1() * 0.3, 0.1, z + rr1() * 0.3, 3, 0, 0, 0, 0.34 + i * 0.05, 1.7 + random() * 0.6, 1); if (f) f.spin = 9 + random() * 6; } break; }
      case 'gift-drop': break;
      case 'gift': { let v = null; for (const q of gv) if (q.id === e.id) v = q; if (v) { const a = random() * TAU; v.open = 0; v.vx = cos(a) * 1.8; v.vz = sin(a) * 1.8; v.spin = 7 + random() * 6; } confetti(e.x, e.big ? 1.3 : 0.7, e.z, e.big ? 60 : 26); const n = e.big ? 18 : 7; for (let i = 0; i < n; i++) fly(false, '', e.x + rr1() * 0.4, 0.5 + random() * 0.6, e.z + rr1() * 0.4, 3, 0, 0, 0, 0.5 + i * 0.045, 2 + random() * 1.4, 1.2); for (let i = 0; i < (e.big ? 9 : 5); i++) puff(i & 1 ? 10 : 7, e.x + rr1() * 0.6, 0.8 + random() * 0.8, e.z + rr1() * 0.4, rr1(), 1.6, 0, 0.8, 0.3, 0.6); K.quake(e.big ? 0.5 : 0.2); break; }
      case 'bear': snowBurst(e.x, e.z - 1.5, 12, 1.8); break;
      case 'bear-eat': { bv.chew = 0.55; const o = K.carrySpot(p.carry.length, p.carry.length + 1), h = bv.yaw; fly(true, e.kind, o.x, o.y, o.z, 4, e.x + sin(h) * 0.75, 2.0, e.z + cos(h) * 0.75, 0.26, 0.9); break; }
      case 'bear-happy': for (let i = 0; i < 9; i++) puff(i % 3 ? 6 : 7, e.x + rr1() * 0.9, 1.7 + random(), e.z + rr1() * 0.4, rr1() * 0.9, 1.6 + random(), 0, 1.2, 0.4, 0.85); break;
      case 'bear-raid': bv.loot = e.n; snowBurst(e.x, e.z, 8, 1.6); break;
      case 'grill-in': { const h = e.helper ? near(e.kind === 'shroom' ? 'forager' : 'netter') : null; let x, y, z; if (h) { x = h.x - sin(h.heading) * 0.6; y = 0.9; z = h.z - cos(h.heading) * 0.6; } else { const o = K.carrySpot(p.carry.length, p.carry.length + 1); x = o.x; y = o.y; z = o.z; } fly(true, e.kind, x, y, z, 4, Q.x - 1.62, 0.55, Q.z, 0.24, 0.7); break; }
      case 'grilled': { const o = doneSlot(max(0, S.grill.done.length - 1)); if (onScreen(Q.x, Q.z, 2)) { fly(true, e.kind, Q.x + SPIT0 + 0.2, SPITY, Q.z, 4, o.x, o.y, o.z, 0.2, 0.45); puff(8, Q.x + 0.9, 1.3, Q.z, 0.2, 0.9, 0, 0.6, 0.2, 0.7, 0xffffff, 0.6); } break; }
      case 'pickup': { const o = doneSlot(S.grill.done.length); fly(true, p.carry[p.carry.length - 1] || 'g-herring', o.x, o.y, o.z, 3, 0, 0, 0, 0.2, 0.7); break; }
    }
  };
  // The tray is full: the slab hops on to it and on over the fence into the pen.
  const toStore = kind => { const T = C.tray, y = 0.18 + 6.6 * SLAB.h; fly(true, kind, C.saw.x + 0.2, 1.1, C.saw.z, 4, T.x, y, T.z, 0.36, 1.1); const d = min(HEAP, heapDraw(max(1, S.tray.length - T.cap))), o = heapSpot(floor(random() * d * 0.6), max(0.16, Math.sqrt(d / HEAP) * 1.04), heapH), f = fly(true, kind, T.x, y, T.z, 4, o.x, o.y + 0.1, o.z, 1.0, 4.6, 1.2); if (f) f.t = -0.36; };

  /* ---------- Every frame ---------- */
  let netSide = 0, netK = 0;
  const otter = (me, p, dt, nc) => {
    if (!me.net) withNet(me); const grove = S.built.grove && p.x < C.westX0 + 0.4, dip = p.scoop > 0; me.net.visible = dip; me.netB.visible = !!grove && !dip; if (!grove) return;
    // At the rim the net reaches for the water, whichever way the otter looks
    const to = wrap(atan2(LAG.x - p.x, LAG.z - p.z) - p.heading), e = lagE(p.x, p.z); netK += ((e > 0.78 ? clamp(to, -2.3, 2.3) : 0) - netK) * min(1, dt * 10); netSide = netK;
    if (dip) netPose(me, p.scoop, netSide); else { me.netB.position.set(nc ? -0.36 : 0.12, 0.44, nc ? -0.12 : -0.38); me.netB.rotation.set(-PI / 2 - 0.12, 0, nc ? 0.55 : -0.78); }
  };
  const forestStep = dt => {
    if (growT < 0) return; if (growT < 5) growT += dt; forest[0].n = forest[1].n = 0; const sa = atan2(-K.L.z, -K.L.x), sx = cos(sa), sz = sin(sa);
    for (let i = 0; i < trees.length; i++) { const t = trees[i], g = t.hol && holT >= 0 ? holT > 2 ? 0 : 1 - ss(0, 0.4, holT - 0.05 - t.gone) : growT >= 5 ? 1 : clamp((growT - 0.25 - t.late * 1.5) * 1.9, 0, 1); if (g <= 0 || !onScreen(t.x, t.z, 3.6)) continue; const f = forest[t.plain || K.wide && t.back ? 1 : 0], A = f.m.instanceMatrix.array, V = f.a.array, n = f.n++, q = g - 1, e = g >= 1 ? 1 : 1 + 2.7 * q * q * q + 1.7 * q * q, s = max(0.02, t.s * e); putM(A, n, t.x, t.y, t.z, t.yaw, 0, s, s * (1.04 + 0.12 * t.ph), s); const o = n * 4; V[o] = t.star; V[o + 1] = t.ph; V[o + 2] = t.haze; V[o + 3] = 0; if (!t.plain) board(8, t.x + sx * s * 1.0, t.y + 0.09, t.z + sz * s * 1.0, 3.2 * s, sa, -1.35, 0.02, shadeC.r, shadeC.g, shadeC.b, 0.78); }
    for (let i = 0; i < 2; i++) { const f = forest[i]; f.m.count = f.n; f.m.visible = f.n > 0; if (f.n) f.m.instanceMatrix.needsUpdate = f.a.needsUpdate = true; }
  };
  const grillStep = dt => {
    if (!S.built.grill || !onScreen(Q.x, Q.z, 3.4)) { if (spits) spits.visible = false; return; } const g = S.grill, P = K.P, n = min(SPITS, g.raw.length), going = g.raw.length > 0 && g.done.length < Q.cap, slide = going ? g.t : 0, A = spits.instanceMatrix.array, down = grillG.position.y; let ns = 0;
    for (let i = 0; i < n; i++) { const x = SPIT0 - (i - slide) * GAP, kd = g.raw[i], br = clamp((slide - i + 1.8) / 2.6, 0, 1), roll = K.time * 2.6 + x * 2.4; if (kd === 'herring') little(Q.x + x, SPITY, Q.z, 0, roll, 0.98, br, 0, 0); else slabB(Q.x + x, SPITY - 0.06, Q.z, PI / 2, 0, 0.66, kd, br); putM(A, ns++, Q.x + x, SPITY, Q.z, 0, roll, 1, 1, 1); } spits.count = ns; spits.visible = ns > 0; if (ns) spits.instanceMatrix.needsUpdate = true;
    for (let i = SPITS, j = 0; i < g.raw.length && j < 18; i++, j++) { const a = j * 2.4, r = 0.16 * Math.sqrt(j % 6 + 0.4) * 0.8, kd = g.raw[i]; slabB(Q.x - 1.62 + cos(a) * r, 0.42 + floor(j / 6) * 0.15 + (j % 6) * 0.02, Q.z + sin(a) * r, a * 1.7, (hash(j) - 0.5) * 0.6, kd === 'herring' ? 0.86 : 0.7, kd, 0); }
    for (let i = 0; i < g.done.length; i++) { const o = doneSlot(i); slab(o.x, o.y, o.z, o.yaw, 0, 0.86, g.done[i]); }
    if (abs(down) < 0.02) { const m = going ? 1 : 0.55; for (let i = 0; i < 9; i++) { const t = K.time * (7 + i % 3) + i * 2.1, h = m * (0.5 + 0.16 * sin(t) + 0.08 * sin(t * 2.3)); board(28, Q.x - 1.0 + i * 0.22, 0.8 + h * 0.42, Q.z + (i % 3 - 1) * 0.3, h, 0.12 * sin(t * 0.7), 0.72, 0.1 + (i % 3) * 0.12, 1, 1, 1, 0.92); } }
    const q = (0.86 + 0.14 * sin(K.time * 3.1) + 0.06 * sin(K.time * 7.7)) * (going ? 1.1 : 0.85); coalM.color.setRGB(q, q, q);
    smokeT -= dt; if (going && smokeT < 0) { smokeT = 0.2; puff(8, Q.x + rr1() * 0.8, 1.6, Q.z - 0.2, 0.32 + rr1() * 0.1, 1.15, rr1() * 0.12, 2.0, 0.35, 1.5, night ? 0xb9b4e6 : 0xf4f1f6, 0.42); if (random() < 0.5) bit(Q.x + rr1() * 0.8, 1.1, Q.z + rr1() * 0.3, rr1() * 0.5, 1.6 + random(), rr1() * 0.4, 0.7, 0.035, 0xffb03a, 1.5); }
    steamT -= dt; if (g.done.length && steamT < 0) { steamT = 0.34; puff(8, Q.x + 1.34 + rr1() * 0.2, 0.9 + g.done.length * 0.045, Q.z + rr1() * 0.5, 0.05, 0.7, 0, 1.1, 0.16, 0.6, 0xffffff, 0.5); }
  };
  const see = { x: 0, y: 0, z: 0 };
  const treeStep = dt => {
    const p = S.player; litK = clamp(litK + (litGoal > litK ? dt / 1.1 : -dt), 0, litGoal || 0); const q = litK, e = q >= 1 ? 1 : q <= 0 ? 0 : 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * (q - 1) * (q - 1); uLit.value = e; poolM.opacity = e * (night ? 0.62 : 0.42) * (0.94 + 0.06 * sin(K.time * 2.2)); pool.visible = things.visible && e > 0.01; if (!things.visible) return;
    const dx = p.x - TR.x, dz = p.z - TR.z, up = dx * UX + dz * UZ, side = dx * RX + dz * RZ, hid = up > 0.35 && up < 4.7 && abs(side) < lerp(2.2, 0.7, clamp(up / 4.7, 0, 1)); seeK += ((hid ? 1 : 0) - seeK) * min(1, dt * 9); if (seeK > 0.01) { K.seenAt(p.x, 0.85, p.z, see); uSee.value.set(see.x, see.y, see.z * 1.35, seeK); } else uSee.value.w = 0;
    if (litK > 0.5) { twinkT -= dt; if (twinkT < 0) { twinkT = 0.13; const u = random(), a = random() * TAU, r = lerp(1.6, 0.3, u); if (sin(a) * UZ + cos(a) * UX < 0.35) puff(7, TR.x + cos(a) * r, 0.9 + u * 3.9, TR.z + sin(a) * r, 0, 0, 0, 0.5, 0.12, 0.55, 0xfff2b8, 0.95); } board(8, TR.x, STAR, TR.z, 2.3 + 0.2 * sin(K.time * 2.7), 0, 1, 0.3, 1, 0.86, 0.42, 0.5 * e); board(7, TR.x, STAR, TR.z, 1.5 + 0.25 * sin(K.time * 3.3), K.time * 0.35, 1, 0.9, 1, 0.97, 0.75, 0.75 * e); }
  };
  const begin = () => { nL = nS = 0; };
  const frame = dt => {
    if (growT >= 0 && things.position.y < 0) things.position.y = growT > 4 ? 0 : min(0, -3 * (1 - ss(0.35, 1.5, growT)));
    if (holT >= 0 && holT < 2.2) { holT += dt; edge.position.y = -3.2 * ss(0.05, 1.0, holT); if (holT > 1.1) edge.visible = false; } // the west edge makes way for the mushroom hollow
    forestStep(dt); grillStep(dt); treeStep(dt); cold(dt); bearStep(dt); gifts(dt);
    const L1 = !!S.built.grove && onScreen(LAG.x, LAG.z, 5.5); water.visible = L1 && growT > 1.0; if (water.visible) school(dt);
  };
  const end = () => { littles.count = nL; littles.visible = nL > 0; if (nL) littles.instanceMatrix.needsUpdate = iH.needsUpdate = true; shoal.count = nS; shoal.visible = nS > 0; if (nS) shoal.instanceMatrix.needsUpdate = iS.needsUpdate = true; };
  const reset = () => { bv.on = false; if (bear) bear.root.visible = false; for (const v of gv) { v.id = 0; v.open = -1; } heapN = -1; };
  return { little, theme, layout, built, event, toStore, helper: role => role === 'cook' ? chef() : fisher(), crew, otter, begin, frame, end, reset };
};
