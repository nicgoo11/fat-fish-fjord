  // Where the river comes from: an ice cave whose mouth faces east, at x about -8.
  const glacierMouth = (k, lit, P) => {
    const a = col(P.berg), b = col(P.berg2), w = col(P.snow), dark = col(mix(P.berg, P.deep, 0.55)), ice = (g, seed, amt) => { g = g.index ? g.toNonIndexed() : g; const A = g.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), q = 1 + amt * sin(x * 2.3 + seed) * cos(z * 2.9 + seed * 1.7) + amt * 0.7 * sin(y * 3.7 + seed); A.setXYZ(i, x * q, y * q, z * q); } g.computeVertexNormals(); return g; };
    const paint = (c, x, y, z, nx, ny) => { c.copy(dark).lerp(a, ss(-0.9, 0.1, ny)).lerp(b, 0.75 * ss(-0.1, 0.9, ny + 0.45 * sin(x * 7 + z * 9 + y * 5))); if (ny > 0.72) c.copy(w); };
    // Three nested arches, the front one lowest
    for (const [x, R, r, seed] of [[-8.75, 2.95, 0.72, 1], [-9.7, 3.15, 0.95, 4], [-10.6, 2.9, 1.0, 7]]) k.add(ice(new THREE.TorusGeometry(R, r, 6, 11, PI), seed, 0.035), paint, { p: [x, SEA_Y - 0.1, 12.95], r: [0, PI / 2, 0], s: [1, x < -10 ? 0.8 : 0.94, 1], ao: 0.3 });
    k.add(new THREE.CircleGeometry(3.2, 18, 0, PI), (c, x, y) => c.copy(dark).lerp(a, ss(2.4, 0.2, y) * 0.55), { p: [-10.2, SEA_Y - 0.1, 12.95], r: [0, PI / 2, 0], ao: 0 });
    for (const [x, y, z, sx, sy, sz, seed] of [[-9.1, 0.1, 9.6, 1.1, 1.35, 0.95, 2], [-10.6, 0.1, 10.0, 1.2, 1.7, 1.0, 5], [-9.0, 0.0, 16.4, 1.1, 1.25, 0.95, 3], [-10.5, 0.1, 16.2, 1.2, 1.9, 1.1, 9], [-10.1, 3.2, 12.9, 1.05, 0.85, 1.7, 6], [-7.9, -0.1, 9.75, 0.55, 0.7, 0.5, 8], [-7.7, -0.1, 16.3, 0.6, 0.8, 0.55, 11]]) k.add(ice(new THREE.IcosahedronGeometry(1, 1), seed, 0.09), paint, { p: [x, y, z], s: [sx, sy, sz], r: [0, seed, 0], ao: 0.3 });
    // Icicles over the mouth, crystals at its feet
    for (let i = 0; i < 9; i++) { const t = (i + 0.7) / 9.4 * PI, h = 0.34 + 0.3 * abs(sin(i * 2.3)); k.add(new THREE.ConeGeometry(0.11, h, 6), P.berg2, { p: [-8.45, SEA_Y - 0.1 + sin(t) * 2.3 - h * 0.35, 12.95 + cos(t) * 2.3], r: [PI, 0, 0], ao: 0 }); }
    for (const [x, z, h, t] of [[-7.7, 10.35, 0.9, 0.3], [-7.35, 10.1, 0.6, -0.3], [-7.5, 15.95, 1.0, -0.25], [-7.05, 16.2, 0.62, 0.3]]) (P.night ? lit : k).add(new THREE.CylinderGeometry(0.03, 0.2, h, 5), P.night ? P.berg : P.berg2, { p: [x, h * 0.3, z], r: [t * 0.6, x, t], ao: 0 });
    if (P.night) lit.add(new THREE.CircleGeometry(2.3, 18, 0, PI), (c, x, y) => c.copy(dark).lerp(a, ss(1.9, 0, y)), { p: [-10.15, SEA_Y - 0.1, 12.95], r: [0, PI / 2, 0], ao: 0 });
  };

  // Everything that never moves, plus a few groups that do. Returns meshes ready to add.
  const buildPlace = (P, M, rnd) => {
    const k = new Kit(), lit = new Kit(), wild = new Kit(), bankK = new Kit(), pools = [], out = {}, lamp = (x, z, h, y) => { lantern(k, lit, P, x, z, h, y); pools.push([x + 0.3, z, 2.9]); };
    // Palisades: south (with a gap for the ship), west, short stubs beside the gate
    const wall = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.4); for (let i = 0; i <= n; i++) { const t = i / n; logUp(k, P, lerp(x0, x1, t) + (rnd() - 0.5) * 0.05, lerp(z0, z1, t) + (rnd() - 0.5) * 0.06, 1.0 + rnd() * 0.3, 0.2 + rnd() * 0.025, -0.05, rnd() * 0.5); } };
    wall(-6.75, 8.72, -11.15, 8.72); wall(-6.62, 9.05, -6.62, 10.7); wall(-13.85, 8.72, -17.4, 8.72); wall(-17.55, 8.4, -17.55, -8.1); wall(-7.05, 8.4, -7.05, 7.85); wall(-7.05, -7.7, -7.05, -8.1);
    // Fence posts, nets, bulbs
    const F = FJ.CFG.fenceZ, post = (x, h) => { k.add(cyl(0.075, 0.095, h, 8), P.wood, { p: [x, h / 2, F], ao: 0.25 }); k.add(dome(0.11, 8, 4), P.snow, { p: [x, h - 0.02, F], ao: 0 }); };
    const net = new Kit(), net2 = new Kit(), bulbs = [P.main, P.yellow, P.second, P.cream];
    const span = (kit, rope, x0, x1) => { const n = max(1, Math.round((x1 - x0) / 2)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w, g = new THREE.PlaneGeometry(1, 1, 6, 2), A = g.attributes.position; for (let j = 0; j < A.count; j++) { const u = A.getX(j) + 0.5, v = A.getY(j) + 0.5; A.setXYZ(j, a + u * w, 0.12 + v * (0.98 - 0.16 * 4 * u * (1 - u)), F + 0.08 * sin(u * PI) * (1 - v)); } g.computeVertexNormals(); kit.add(g, 0xffffff, { ao: 0, uv: (u, v) => [(a + u * w) * 1.75, v * 1.75] });
      const top = u => [a + u * w, 1.1 - 0.16 * 4 * u * (1 - u), F]; rope.add(tube([top(0), top(0.25), top(0.5), top(0.75), top(1)], 0.035, 8, 5), P.cream, { ao: 0 }); rope.add(tube([[a, 0.12, F], [a + w / 2, 0.1, F + 0.07], [b, 0.12, F]], 0.03, 5, 5), P.woodPale, { ao: 0 }); for (let q = 0; q < 3; q++) { const t = (q + 0.7) / 3.4, o = top(t); (P.night ? lit : rope).add(ball(0.085, 7, 6), bulbs[(i * 3 + q) & 3], { p: [o[0], o[1] - 0.02, F], ao: 0 }); } } };
    span(net, k, -0.45, 7.05); span(net, k, -9.95, -4.55); span(net, k, -17.4, -14.05);
    for (const x of [1.4, 3.3, 5.2, 7.05, -7.05, -8.1, -9.05, -15.7, -17.4]) post(x, 1.2);
    for (const x of [-0.45, -4.55, -9.95, -14.05]) post(x, 2.0);
    lamp(-0.45, F, 2.1); lamp(-4.55, F, 2.1); lamp(5.2, F, 2.0); lamp(-9.95, F, 2.1); lamp(-14.05, F, 2.1);
    const rope2 = new Kit(); span(net2, rope2, -14.05, -9.95); rope2.add(cyl(0.075, 0.09, 1.2, 8), P.wood, { p: [-12, 0.6, F] }); out.net2 = net2.mesh(M.net, { uv: true, cast: false }); out.rope2 = rope2.mesh(M.matte); out.net2.renderOrder = 3;
    out.net = net.mesh(M.net, { uv: true, cast: false }); out.net.renderOrder = 3;
    // Shore: planks, mooring posts, crates, lamps
    for (let i = 0; i < 25; i++) k.add(rbox(1.75 + rnd() * 0.22, 0.09, 0.4, 0.03), i % 3 === 0 ? P.woodPale : i % 3 === 1 ? P.wood : mix(P.wood, P.woodPale, 0.5), { p: [6.62 + (rnd() - 0.5) * 0.08, -0.005 + rnd() * 0.012, -3.75 + i * 0.44], r: [0, (rnd() - 0.5) * 0.02, 0], ao: 0.1 });
    for (const z of [-3.95, 7.1]) { k.add(cyl(0.13, 0.16, 1.1, 9), P.woodDark, { p: [7.45, 0.3, z] }); k.add(dome(0.16, 9, 4), P.snow, { p: [7.45, 0.83, z], ao: 0 }); k.add(ring(0.16, 0.04, 5, 12), P.cream, { p: [7.45, 0.55, z], r: [PI / 2, 0, 0.1], ao: 0 }); }
    barrel(k, P, 6.35, -7.6, 1); barrel(k, P, 5.6, -7.75, 0.92, P.second); crate(k, P, 4.5, -7.72, 0.95, 0.12); crate(k, P, 4.52, -7.74, 0.66, 0.5, 0.52); lamp(6.95, -6.9, 2.0); lamp(7.35, 8.15, 2.0);
    crate(bankK, P, -5.6, 8.12, 0.8, 0.1); barrel(bankK, P, -4.8, 8.15, 0.85); crate(bankK, P, 0.9, 8.16, 0.7, -0.1); lamp(-6.62, 10.85, 2.2); lamp(-11.0, 8.45, 2.2); lamp(-16.2, 8.35, 2.0);
    crate(bankK, P, 3.4, 8.22, 0.74, 0.2); barrel(bankK, P, 6.2, 8.2, 0.85, P.second); for (let i = 0; i < 3; i++) bankK.add(ring(0.24 - i * 0.02, 0.055, 6, 16), P.cream, { p: [-3.5, 0.07 + i * 0.09, 8.18], r: [PI / 2, 0, 0] });
    // Gangway to the ship's berth
    for (let i = 0; i < 10; i++) k.add(rbox(1.9, 0.1, 0.4, 0.035), i & 1 ? P.wood : P.woodPale, { p: [-12.5, 0.02, 8.5 + i * 0.42], r: [0, (rnd() - 0.5) * 0.03, 0], ao: 0 }); for (let i = 0; i < 17; i++) k.add(rbox(0.4, 0.1, 1.05, 0.035), i & 1 ? P.woodPale : P.wood, { p: [-11.75 - i * 0.42, 0.03, 12.75], r: [0, (rnd() - 0.5) * 0.03, 0], ao: 0 }); for (const x of [-11.6, -14.2, -16.4, -18.5]) k.add(cyl(0.11, 0.13, 1.5, 8), P.woodDark, { p: [x, 0.1, 13.3] });
    // Snow banks, rocks, pines
    for (const [x, z, r, h] of [[-8.4, 9.7, 1.0, 0.5], [-15.9, 10.1, 1.6, 0.8], [-6.2, 18.6, 1.5, 0.6], [0.6, 19.2, 1.7, 0.65], [6.6, 18.7, 1.4, 0.55], [-19.4, 5.5, 1.9, 1.0], [-19.5, 0.5, 2.1, 1.1], [-19.3, -4.6, 1.8, 0.9], [-19.6, 9.4, 1.9, 0.9], [8.1, -10.6, 1.3, 0.55]]) mound(k, P, x, z, r, h, 0, 0.8);
    rock(k, P, 7.9, 9.75, 0.5, 1, -0.25); rock(k, P, 8.5, -8.3, 0.55, 3, -0.2); rock(k, P, -3.6, 16.6, 0.42, 5); rock(k, P, 4.6, 16.4, 0.5, 7); rock(k, P, 8.6, 17.4, 0.62, 9, -0.1); rock(k, P, 9.4, -13.2, 0.8, 8, -0.1); rock(k, P, 1.2, 16.3, 0.3, 4);
    for (const [x, z, s] of [[-7.7, 18.2, 0.85], [-4.4, 19.5, 0.95], [-1.4, 18.6, 0.72], [2.6, 19.6, 0.95], [4.9, 18.4, 0.7], [7.9, 19.3, 0.9], [-17.2, 10.9, 0.95], [-19.9, 7.6, 1.15], [-20.2, 2.9, 1.25], [-19.8, -2.2, 1.05], [-20.6, -7.4, 1.3]]) pine(k, P, x, z, s, 0, x);
    const groves = [new Kit(), new Kit(), new Kit()], spots = []; for (let t = 0; t < 900 && spots.length < 52; t++) { const x = lerp(-40, 13, rnd()), z = lerp(-38, 14, rnd()); if (z > -17.6 && x > -20.8 || seaD(x, z) > -1.6 || spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.1)) continue; spots.push([x, z]); pine(groves[x < -20 ? 0 : x < -4 ? 1 : 2], P, x, z, 0.95 + rnd() * 0.75, landY(x, z), x * 7); }
    // Driftwood and igloos
    k.add(tube([[5.4, 0.0, 17.2], [6.1, 0.12, 17.5], [6.9, 0.02, 17.3]], 0.13, 8, 7), mix(P.wood, 0xffffff, 0.35), { ao: 0.1 }); k.add(tube([[6.1, 0.12, 17.45], [6.3, 0.42, 17.2]], 0.06, 4, 6), mix(P.wood, 0xffffff, 0.35), { ao: 0 });
    for (const [x, z, s, t] of [[-5.6, -19.2, 1.45, 0.25], [-14.8, -18.6, 1.25, 0.5], [3.6, -19.6, 1.2, -0.3]]) k.at([x, landY(x, z) - 0.05, z], [0, t, 0], s, () => {
      const a = col(P.snow), b = col(mix(P.snow, P.ice, 0.75)); k.add(dome(1.3, 20, 10), (c, px, py, pz) => { const row = Math.floor(py / 0.29); c.copy((Math.floor((Math.atan2(pz, px) + PI + row * 0.16) / TAU * 10) + row) & 1 ? a : b); }, { ao: 0.12 });
      k.add(cyl(0.62, 0.62, 0.8, 14), P.snow, { p: [0, 0.12, 1.25], r: [PI / 2, 0, 0], ao: 0.1 }); k.add(cyl(0.44, 0.44, 0.05, 14), P.navy, { p: [0, 0.12, 1.65], r: [PI / 2, 0, 0], ao: 0 }); if (P.night) lit.add(cyl(0.38, 0.38, 0.05, 14), P.glow, { p: [0, 0.1, 1.66], r: [PI / 2, 0, 0], ao: 0 }); k.add(ring(0.55, 0.12, 6, 14, PI), b.getHex(), { p: [0, 0.12, 1.62], ao: 0 });
    });
    flags(k, P, [-0.45, 2.0, F], [-4.55, 2.0, F], 9, 0.12); flags(k, P, [-9.95, 2.0, F], [-14.05, 2.0, F], 9, 0.12);
    // Icebergs
    const berg = (x, z, s, seed) => { const g = new THREE.IcosahedronGeometry(1, 1), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const X = A.getX(i), Y = A.getY(i), Z = A.getZ(i), q = 1 + 0.2 * sin(X * 4 + seed) + 0.16 * sin(Z * 5 + seed * 3); A.setXYZ(i, X * q, max(-0.3, Y * (1.2 + 0.45 * sin(X * 2 + seed))), Z * q); } g.computeVertexNormals(); const a = col(P.ice), b = col(P.snow); k.add(g, (c, X, Y, Z, nx, ny) => c.copy(a).lerp(b, ss(-0.1, 0.55, ny)), { p: [x, SEA_Y + s * 0.12, z], s: [s, s, s], r: [0, seed, 0], ao: 0.2 }); k.add(cyl(s * 1.32, s * 1.32, 0.02, 18), P.foam, { p: [x, SEA_Y + 0.012, z], ao: 0 }); };
    berg(17.5, -13, 1.9, 1); berg(23, -5, 2.5, 4); berg(19.5, 11.5, 1.7, 7); berg(14.5, -21, 1.6, 2); berg(27, -19, 2.8, 5); berg(15.5, 19.5, 1.7, 3); berg(-5, 27.5, 2.2, 9); berg(6, 25.5, 1.5, 12); berg(-25, 20.5, 1.7, 6);
    // Ice floes and the rowing boat drift together
    const fl = new Kit(), floe = (x, z, r, seed) => { const n = 11, prof = [[0.88, -0.2], [1, -0.02], [0.98, 0.1], [0.86, 0.16], [0, 0.17]], g = lathe(prof, n), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const a = Math.atan2(A.getX(i), A.getZ(i)), q = 1 + 0.13 * sin(a * 2 + seed) + 0.08 * sin(a * 3 + seed * 2); A.setX(i, A.getX(i) * q); A.setZ(i, A.getZ(i) * q); } g.computeVertexNormals(); const a = col(P.ice), b = col(P.snow); fl.add(g, (c, X, Y) => c.copy(a).lerp(b, ss(0.02, 0.12, Y)), { p: [x, SEA_Y + 0.02, z], s: [r, 1.15, r * 0.85], r: [0, seed, 0], ao: 0 }); fl.add(cyl(r * 1.24, r * 1.24, 0.014, 18), P.foam, { p: [x, SEA_Y + 0.018, z], s: [1, 1, 0.87], r: [0, seed, 0], ao: 0 }); };
    for (const [x, z, r, s] of [[10.6, -9.4, 0.8, 1], [13.2, -7.6, 1.25, 2], [16.4, -3.2, 0.85, 3], [18.6, 3.4, 1.3, 4], [15.6, 8.6, 0.95, 5], [16.6, 13.6, 1.15, 6], [1.8, 22.7, 1.0, 7], [-3.6, 23.4, 1.2, 8], [8.6, 22.6, 0.8, 9], [-11.6, 20.4, 1.1, 10], [20.6, -9.4, 1.0, 11], [12.8, -16.6, 1.0, 12]]) floe(x, z, r, s);
    out.floes = fl.mesh(M.matte, { cast: true });
    const bt = new Kit(); { const a = col(P.main), b = col(P.cream), h = hullPlate(3.0, 1.35, 0.55); bt.add(h, (c, x, y) => c.copy(y > 0.44 ? b : a), { ao: 0.15 }); bt.add(lathe([[0, 0], [1, 0], [1, 0.05], [0, 0.05]], 16), P.woodPale, { p: [0, 0.2, 0], s: [1.15, 1, 0.5], ao: 0 }); for (const s of [-1, 1]) { const r = []; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1, w = Math.pow(max(0, 1 - Math.pow(abs(u) * 0.985, 2.6)), 0.62); r.push([u * 1.5, 0.56 + 0.12 * u * u, s * 0.67 * w]); } bt.add(tube(r, 0.05, 18, 5), P.woodPale, { ao: 0 }); bt.add(tube([[-0.2, 0.62, s * 0.5], [0.4, 0.66, s * 1.0], [0.8, 0.45, s * 1.45]], 0.035, 5, 5), P.wood, { ao: 0 }); bt.add(rbox(0.36, 0.05, 0.18, 0.02), P.wood, { p: [0.9, 0.42, s * 1.55], r: [0, -s * 0.9, 0], ao: 0 }); } for (const x of [-0.5, 0.45]) bt.add(rbox(0.24, 0.07, 1.16, 0.025), P.wood, { p: [x, 0.44, 0], ao: 0 }); bt.add(cyl(1, 1, 0.012, 20), P.foam, { p: [0, 0.1, 0], s: [1.62, 1, 0.8], ao: 0 }); }
    out.boat = bt.mesh(M.gloss); out.boat.position.set(9.75, SEA_Y - 0.1, -6.4); out.boat.rotation.y = 1.25;
    k.add(tube([[7.45, 0.55, -3.95], [8.1, 0.12, -4.4], [9.25, 0.28, -5.0]], 0.028, 10, 5), P.cream, { ao: 0 });
    out.groves = groves.map(g => g.mesh(M.matte)); // apart from the rest so that they drop out when off screen
    glacierMouth(k, lit, P);
    // Snow and clutter on the river bank until the river opens
    for (const [x, z, r, h] of [[5.0, 9.6, 1.1, 0.5], [2.2, 9.55, 1.15, 0.42], [-0.9, 9.6, 1.25, 0.55], [-3.6, 9.65, 1.0, 0.4], [-5.6, 9.5, 0.95, 0.5]]) mound(bankK, P, x, z, r, h, 0, 0.72); for (const [x, z, s] of [[3.7, 9.7, 0.6], [-2.2, 9.8, 0.66], [6.3, 9.3, 0.5]]) pine(bankK, P, x, z, s, 0, x); out.bank = bankK.mesh(M.matte);
    // The west yard before it is cleared: deep snow
    for (let i = 0; i < 17; i++) mound(wild, P, lerp(-16.4, -8.4, rnd()), lerp(-6.4, 7.2, rnd()), 1.2 + rnd() * 1.1, 0.35 + rnd() * 0.5, 0, 0.8); for (const [x, z, s] of [[-9.3, -4.6, 0.8], [-13.6, -3.0, 1.0], [-10.4, 0.4, 0.95], [-15.2, 2.6, 1.05], [-9.4, 4.6, 0.75], [-13.0, 6.2, 0.9], [-15.6, -6.0, 0.8]]) pine(wild, P, x, z, s, 0, x * 3); rock(wild, P, -11.6, 3.2, 0.7, 3); rock(wild, P, -8.6, 1.9, 0.45, 6);
    out.wild = wild.mesh(M.matte);
    // Gate logs, one instance each so they can sink in turn
    const gl = new Kit(); logUp(gl, P, 0, 0, 1.18, 0.215); const gg = gl.geometry(), row = n => { const g = new THREE.InstancedMesh(gg, M.matte, n); g.castShadow = g.receiveShadow = true; g.frustumCulled = false; return g; }; out.gate = row(39); out.south = row(34);
    out.stat = k.mesh(M.matte); out.stat.frustumCulled = false; out.lit = lit; out.pools = pools; return out;
  };

  /* ---------- The live world ---------- */
  FJ.createWorld = (canvas, sim) => {
    THREE.ColorManagement.legacyMode = false; // colours in code are sRGB, light is added up in linear
    const C = FJ.CFG, S = sim.state, YAW = C.camYaw, RX = cos(YAW), RZ = -sin(YAW), UX = -sin(YAW), UZ = -cos(YAW), PITCH = 50 * PI / 180, FOV = 30;
    const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 5, 200), rnd = seeded(20);
    scene.background = new THREE.Color(); scene.fog = new THREE.Fog(0xffffff, 10, 100);
    const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1), sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012; scene.add(hemi, sun, sun.target);
    let P = THEMES[0], time = 0; const shadeC = new THREE.Color();

    /* Materials */
    const U = { time: { value: 0 }, noise: { value: noiseTex() }, rim: { value: new THREE.Color() }, west: { value: 0 }, bank: { value: 0 }, aur: { value: 0 } };
    const cu = () => ({ value: new THREE.Color() }), G = { snow: cu(), snow2: cu(), floor: cu(), floor2: cu(), ice: cu(), shallow: cu(), deep: cu(), foam: cu(), glint: cu(), glintK: { value: 0 }, lane2: { value: 0 } };
    const rimU = { uRim: U.rim }, rimP = 'uniform vec3 uRim;', glossP = 'uniform vec3 uRim; uniform float uGloss;';
    const matte = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'matte', { uni: rimU, fPars: rimP, fOut: RIM });
    const glossy = (o, k, key = 'gloss') => patch(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x3a3a3a, shininess: 46, ...o }), key, { uni: { uRim: U.rim, uGloss: { value: k } }, fPars: glossP, fOut: RIM + GLOSS });
    const gloss = glossy({}, 0.22), glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    const flesh = fleshTex(); const netM = patch(new THREE.MeshLambertMaterial({ map: netTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide }), 'net', { uni: rimU, fPars: rimP });
    const M = { matte, gloss, net: netM };

    /* Ground: one mesh, the paint is worked out per pixel so the trodden floor keeps a clean soft edge */
    const lines = (a, b, step, lo, hi) => { const r = []; for (let v = a; v < b; v += step) r.push(v); r.push(b); for (let v = a, d = step; v > lo;) { d *= 1.35; v -= d; r.unshift(max(v, lo)); } for (let v = b, d = step; v < hi;) { d *= 1.35; v += d; r.push(min(v, hi)); } return r; };
    const gridGeo = (xs, zs, y) => { const pos = [], idx = [], w = xs.length; for (const z of zs) for (const x of xs) pos.push(x, y(x, z), z); for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + w; idx.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const wpos = { vPars: 'varying vec3 vW;', vMain: 'vW = (modelMatrix * vec4(transformed, 1.)).xyz;' };
    const ground = new THREE.Mesh(gridGeo(lines(-20, 13, 0.55, -95, 13.2), lines(-13, 21.5, 0.55, -95, 34), landY), patch(new THREE.MeshLambertMaterial(), 'ground', {
      ...wpos, uni: { uNoise: U.noise, uT: U.time, uRim: U.rim, uWest: U.west, uBank: U.bank, uAur: U.aur, uLane2: G.lane2, uSnow: G.snow, uSnow2: G.snow2, uFloor: G.floor, uFloor2: G.floor2, uIce: G.ice },
      fPars: `varying vec3 vW; uniform sampler2D uNoise; uniform float uT, uWest, uBank, uAur, uLane2; uniform vec3 uSnow, uSnow2, uFloor, uFloor2, uIce, uRim; ${SEA_GLSL}
        float rbx(vec2 p, vec2 c, vec2 h, float r){ vec2 q = abs(p-c)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; } vec2 gBump;`,
      fColor: `vec2 gp = vW.xz; vec3 na = texture2D(uNoise, gp*.043).rgb, nb = texture2D(uNoise, gp*.19).rgb; vec3 nc = texture2D(uNoise, gp*.19+vec2(.013,.0)).rgb; gBump = vec2(nb.r-nc.r, nb.g-nc.g);
        float gd = seaD(gp), wob = (nb.r-.5)*.8+(na.g-.5)*.7;
        vec3 gc = mix(uSnow2, uSnow, smoothstep(.34,.62,na.r));
        // Where the penguins stand and queue the snow is packed.
        float pk = rbx(gp, vec2(-5.8,-12.4), vec2(13.,3.4), 2.4)+wob*1.4; gc = mix(gc, mix(uSnow2,uFloor,.3), (1.-smoothstep(-.7,.7,pk))*.7);
        float ln = rbx(gp, vec2(-2.5,-11.6), vec2(1.9,3.6), 1.5); ln = min(ln, rbx(gp, vec2(-12.,-11.6), vec2(1.9,3.6), 1.5)+(1.-uLane2)*9.); gc = mix(gc, mix(uFloor,uSnow,.25), (1.-smoothstep(-.25,.35,ln+wob*.6))*.9);
        // Yard floor: warm, pressed a little into the snow.
        float wx = mix(-6., -17.05, uWest), fl = rbx(gp, vec2(.1,.35), vec2(7.15,7.95), 1.3); fl = min(fl, rbx(gp, vec2((wx-5.)*.5,.35), vec2((-5.-wx)*.5,7.95), 1.3)); fl = min(fl, rbx(gp, vec2(.2,7.5+1.05*uBank), vec2(6.4,.2+1.05*uBank), .1+uBank)); fl += wob*.45;
        gc = mix(gc, mix(uSnow2,uFloor,.4), (1.-smoothstep(-.5,.5,rbx(gp, vec2(.2,9.2), vec2(6.7,1.5), .8)+wob))*.8*uBank);
        vec3 fc = mix(uFloor, uFloor2, smoothstep(.42,.72,nb.g)*.42);
        float wear = exp(-dot(gp-vec2(2.2,2.2),gp-vec2(2.2,2.2))*.08)*.5+exp(-dot(gp-vec2(-4.6,-2.2),gp-vec2(-4.6,-2.2))*.07)*.42+exp(-dot(gp-vec2(-1.,-5.2),gp-vec2(-1.,-5.2))*.12)*.4; fc = mix(fc, uFloor2, wear*(.45+.7*smoothstep(.35,.65,na.g)));
        fc *= mix(.80, 1., smoothstep(.02,-.34,fl)); gc = mix(gc, fc, 1.-smoothstep(-.03,.07,fl)); gc = mix(gc, uSnow, (smoothstep(.02,.1,fl)-smoothstep(.1,.5,fl))*.8);
        gc = mix(gc, uIce, smoothstep(-.85,-.25,gd)*.85); diffuseColor.rgb = gc;`,
      fNormal: 'normal = normalize(normal + (viewMatrix * vec4(gBump.x, 0., gBump.y, 0.)).xyz * 1.1);',
      fOut: `{ float s = dot(vW.xz, vec2(.17,.11)) + texture2D(uNoise, vW.xz*.02+uT*.004).r*3.2; float a1 = pow(.5+.5*sin(s*1.7+uT*.16), 4.), a2 = pow(.5+.5*sin(s*1.7+2.2+uT*.13), 5.); outgoingLight += uAur*(vec3(.04,.42,.25)*a1 + vec3(.38,.06,.36)*a2)*.62; }`
    }));
    ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground);

    const sea = new THREE.Mesh(gridGeo(lines(-30, 30, 6, -120, 130), lines(-30, 24, 6, -120, 60), () => SEA_Y), patch(new THREE.MeshLambertMaterial(), 'sea', {
      ...wpos, uni: { uNoise: U.noise, uT: U.time, uAur: U.aur, uShallow: G.shallow, uDeep: G.deep, uFoam: G.foam, uGlint: G.glint, uGK: G.glintK },
      fPars: `varying vec3 vW; uniform sampler2D uNoise; uniform float uT, uAur, uGK; uniform vec3 uShallow, uDeep, uFoam, uGlint; ${SEA_GLSL}`,
      fColor: `vec2 p = vW.xz; float d = seaD(p)+.12; vec3 a = texture2D(uNoise, p*.052+vec2(uT*.011,uT*.007)).rgb, b = texture2D(uNoise, p*.071+vec2(-uT*.009,uT*.012)).rgb;
        vec3 c = mix(uShallow, uDeep, smoothstep(.2, 8.5, d+(a.r-.5)*3.4));
        float web = 1.-smoothstep(.0,.05,abs(a.r-b.r)); float web2 = 1.-smoothstep(.0,.035,abs(a.g-b.g)); c = mix(c, uGlint, (web*.55+web2*.3)*uGK*smoothstep(.36,.62,b.g)); c = mix(c, uDeep*.86, smoothstep(.56,.72,a.g)*.35);
        // The river: paler, with streaks that run east and open out into the bay.
        float rv = (1.-smoothstep(1.9,3.1,abs(p.y-13.05+sin(p.x*.4)*.15)))*smoothstep(-10.5,-8.,p.x)*(1.-smoothstep(8.,14.,p.x));
        vec2 rp = vec2(p.x*.055-uT*.05, p.y*.42+sin(p.x*.5)*.05); float s1 = texture2D(uNoise, rp).g, s2 = texture2D(uNoise, rp*vec2(1.7,1.9)+vec2(-uT*.035,.4)).g;
        c = mix(c, mix(uShallow, uDeep, .22+.45*smoothstep(.4,2.4,d)), rv*.8); c = mix(c, uDeep, rv*smoothstep(.55,.68,s2)*.35); c = mix(c, uFoam, rv*(smoothstep(.60,.645,s1)*.55 + smoothstep(.625,.655,s2)*.3));
        float w = d+(b.g-.5)*.55+sin(uT*.8+p.y*.35-p.x*.3)*.09, edge = 1.-smoothstep(.30,.36,w);
        float t = fract(uT*.085+(a.g)*.5), wv = 1.7-t*1.35, line = (1.-smoothstep(.05,.10,abs(w-wv)))*smoothstep(.0,.25,t)*smoothstep(.40,.52,a.g+b.r*.12);
        c = mix(c, uFoam, max(edge, line*.75)); c = mix(c, mix(uShallow,uFoam,.45), (smoothstep(1.15,.36,w))*(1.-edge)*.55); diffuseColor.rgb = c;`,
      fOut: `{ float s = dot(vW.xz, vec2(.10,.16)) + texture2D(uNoise, vW.xz*.03+uT*.01).r*3.; outgoingLight += uAur*(vec3(.05,.5,.32)*pow(.5+.5*sin(s*1.5+uT*.2),5.) + vec3(.42,.08,.4)*pow(.5+.5*sin(s*1.5+2.4+uT*.17),6.))*.6; }`
    }));
    sea.receiveShadow = true; sea.frustumCulled = false; scene.add(sea);

    /* Pools: slabs, cash, bits of matter, billboards. Counts are rebuilt every frame without making objects. */
    const putM = (a, i, x, y, z, yaw, tilt, sx, sy, sz) => { const ca = cos(yaw), sa = sin(yaw), cb = cos(tilt), sb = sin(tilt); i *= 16; a[i] = ca * cb * sx; a[i + 1] = sb * sx; a[i + 2] = -sa * cb * sx; a[i + 3] = 0; a[i + 4] = -ca * sb * sy; a[i + 5] = cb * sy; a[i + 6] = sa * sb * sy; a[i + 7] = 0; a[i + 8] = sa * sz; a[i + 9] = 0; a[i + 10] = ca * sz; a[i + 11] = 0; a[i + 12] = x; a[i + 13] = y; a[i + 14] = z; a[i + 15] = 1; };
    const inst = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = cast; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
    const iattr = (geo, name, n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };

    const SLABS = 260, sGeo = slabGeo(), sKind = iattr(sGeo, 'aKind', SLABS, 1);
    sGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(sGeo.attributes.position.count * 3).fill(1), 3));
    const slabMat = patch(new THREE.MeshPhongMaterial({ vertexColors: true, map: flesh, specular: 0x4a4a4a, shininess: 60 }), 'slab', { uni: { uRim: U.rim, uGloss: { value: 0.16 } }, vPars: 'attribute float aKind;', vMain: 'vUv.x += aKind * .25;', fPars: glossP, fOut: RIM + GLOSS });
    const faceMat = glossy({ map: flesh }, 0.12, 'gloss'), slabs = inst(sGeo, slabMat, SLABS, true); let nSlab = 0;
    const slab = (x, y, z, yaw, tilt, s, kind) => { if (nSlab >= SLABS) return; putM(slabs.instanceMatrix.array, nSlab, x, y, z, yaw, tilt, s, s, s); sKind.array[nSlab++] = max(0, KINDS.indexOf(kind)); };

    const NOTES = 170, cash = inst(cashGeo(), patch(new THREE.MeshLambertMaterial({ vertexColors: true, map: cashTex() }), 'matte', { uni: rimU, fPars: rimP, fOut: RIM }), NOTES, true); let nCash = 0;
    const note = (x, y, z, yaw, tilt, s, thick) => { if (nCash < NOTES) putM(cash.instanceMatrix.array, nCash++, x, y, z, yaw, tilt, s, s * thick, s); };

    const BITS = 260, bits = inst(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial(), BITS, false), bitC = new THREE.InstancedBufferAttribute(new Float32Array(BITS * 3).fill(1), 3); bits.instanceColor = bitC;
    const B = { x: new Float32Array(BITS), y: new Float32Array(BITS), z: new Float32Array(BITS), vx: new Float32Array(BITS), vy: new Float32Array(BITS), vz: new Float32Array(BITS), t: new Float32Array(BITS), life: new Float32Array(BITS), size: new Float32Array(BITS), g: new Float32Array(BITS), flat: new Uint8Array(BITS), r: new Float32Array(BITS * 3), n: 0 }, tc = new THREE.Color(), colours = {};
    const lin = h => colours[h] || (colours[h] = new THREE.Color(h));
    const bit = (x, y, z, vx, vy, vz, life, size, color, g = 9, flat = 0) => { const i = B.n = (B.n + 1) % BITS; B.x[i] = x; B.y[i] = y; B.z[i] = z; B.vx[i] = vx; B.vy[i] = vy; B.vz[i] = vz; B.t[i] = 0; B.life[i] = life; B.size[i] = size; B.g[i] = g; B.flat[i] = flat; const c = lin(color); B.r[i * 3] = c.r; B.r[i * 3 + 1] = c.g; B.r[i * 3 + 2] = c.b; };

    const FX = 420, fxG = new THREE.InstancedBufferGeometry(); fxG.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); fxG.setIndex([0, 1, 2, 0, 2, 3]); fxG.instanceCount = 0;
    const fxP = iattr(fxG, 'iPos', FX, 4), fxA = iattr(fxG, 'iFx', FX, 4), fxC = iattr(fxG, 'iCol', FX, 4), boardC = canvasOf(512, 512); boardArt(boardC); const boardT = texOf(boardC);
    const fxM = new THREE.Mesh(fxG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: boardT } },
      vertexShader: `attribute vec4 iPos, iFx, iCol; varying vec2 vU; varying vec4 vC; void main(){ float c = iFx.x; vU = (vec2(mod(c,4.), 3.-floor(c/4.)) + position.xy + .5)*.25; vC = iCol; float s = sin(iFx.y), k = cos(iFx.y); vec2 q = position.xy*vec2(abs(iFx.z),1.); q = vec2(q.x*k-q.y*s, q.x*s+q.y*k)*iPos.w; vec4 mv; if (iFx.z < 0.) mv = viewMatrix*vec4(iPos.x+q.x, iPos.y, iPos.z+q.y, 1.); else { mv = viewMatrix*vec4(iPos.xyz,1.); mv.xy += q; } mv.z += iFx.w; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: 'uniform sampler2D map; varying vec2 vU; varying vec4 vC; void main(){ gl_FragColor = texture2D(map, vU)*vC; if (gl_FragColor.a < .01) discard;\n#include <encodings_fragment>\n}' }));
    fxM.frustumCulled = false; fxM.renderOrder = 8; scene.add(fxM); let nFx = 0;
    const board = (cell, x, y, z, size, turn, wide, lift, r, g, b, a) => { if (nFx >= FX) return; const i = nFx++ * 4, p = fxP.array, f = fxA.array, c = fxC.array; p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = size; f[i] = cell; f[i + 1] = turn; f[i + 2] = wide; f[i + 3] = lift; c[i] = r; c[i + 1] = g; c[i + 2] = b; c[i + 3] = a; };
    // A negative `wide` lays the picture flat on the ground or the water, turned by `turn`.
    const PUFFS = 90, Q = { cell: new Uint8Array(PUFFS), x: new Float32Array(PUFFS), y: new Float32Array(PUFFS), z: new Float32Array(PUFFS), vx: new Float32Array(PUFFS), vy: new Float32Array(PUFFS), vz: new Float32Array(PUFFS), t: new Float32Array(PUFFS), life: new Float32Array(PUFFS), s0: new Float32Array(PUFFS), s1: new Float32Array(PUFFS), a: new Float32Array(PUFFS), col: new Array(PUFFS).fill(null), n: 0 };
    const puff = (cell, x, y, z, vx, vy, vz, life, s0, s1, color = 0xffffff, a = 1) => { const i = Q.n = (Q.n + 1) % PUFFS; Q.cell[i] = cell; Q.x[i] = x; Q.y[i] = y; Q.z[i] = z; Q.vx[i] = vx; Q.vy[i] = vy; Q.vz[i] = vz; Q.t[i] = 0; Q.life[i] = life; Q.s0[i] = s0; Q.s1[i] = s1; Q.a[i] = a; Q.col[i] = lin(color); };
    const rr1 = () => Math.random() * 2 - 1;
    const snowBurst = (x, z, n, power, y = 0.1) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (0.4 + Math.random() * 0.8); bit(x + cos(a) * 0.4, y, z + sin(a) * 0.4, cos(a) * v, 1.5 + Math.random() * power, sin(a) * v, 0.5 + Math.random() * 0.4, 0.05 + Math.random() * 0.07, P.snow, 10); } for (let i = 0; i < n / 3; i++) { const a = Math.random() * TAU, v = power * 0.5; puff(8, x + cos(a) * 0.5, y + 0.2, z + sin(a) * 0.5, cos(a) * v, 0.5, sin(a) * v, 0.55, 0.5, 1.5, P.snow, 0.75); } };
    const confetti = (x, y, z, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * 3; bit(x, y, z, cos(a) * v, 4 + Math.random() * 4.5, sin(a) * v, 1.2 + Math.random() * 0.7, 0.085, P.scarves[i % 5], 8, 1); } };

    /* Things flying from one place to another. to: 0 tray, 1 / 2 counters, 3 player, 4 a fixed point, 5 cash pad */
    const flyers = Array.from({ length: 70 }, () => ({ on: false, slab: true, t: 0, dur: 1, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, to: 4, arc: 1, kind: 'salmon', spin: 0, yaw: 0, s: 1 })), inAir = [0, 0, 0, 0, 0, 0];
    const fly = (slabby, kind, x, y, z, to, tx, ty, tz, dur, arc, s = 1) => { for (let i = 0; i < flyers.length; i++) { const f = flyers[i]; if (f.on) continue; f.on = true; f.slab = slabby; f.kind = kind; f.x = x; f.y = y; f.z = z; f.to = to; f.tx = tx; f.ty = ty; f.tz = tz; f.t = 0; f.dur = dur; f.arc = arc; f.s = s; f.spin = rr1() * 5; f.yaw = Math.random() * TAU; if (slabby) inAir[to]++; return; } };

    /* Where the nth slab rests */
    const spot = { x: 0, y: 0, z: 0, yaw: 0 };
    const traySlot = i => { const c = i % 6, l = Math.floor(i / 6); spot.x = C.tray.x - 0.42 + (c % 2) * 0.84 + ((l * 7 + c) % 3 - 1) * 0.015; spot.z = C.tray.z - 0.57 + Math.floor(c / 2) * 0.57 + ((l * 5 + c) % 3 - 1) * 0.012; spot.y = 0.18 + l * SLAB.h * 0.97; spot.yaw = ((l * 3 + c * 5) % 5 - 2) * 0.025; };
    const shelfSlot = (n, i) => { const c = i % 6, l = Math.floor(i / 6), q = C.counters[n]; spot.x = q.x - 1.3 + c * 0.52; spot.z = q.z; spot.y = 0.98 + l * SLAB.h * 0.97; spot.yaw = PI / 2 + ((l * 3 + c * 5) % 5 - 2) * 0.03; };
    const PILE = 48, pileSlot = (n, i) => { const c = i % 12, l = Math.floor(i / 12), q = C.cash[n]; spot.x = q.x - 0.62 + (c % 3) * 0.62 + ((l + c) % 3 - 1) * 0.012; spot.z = q.z - 0.52 + Math.floor(c / 3) * 0.345; spot.y = 0.03 + l * NOTE.h * 1.02; spot.yaw = ((l * 5 + c * 3) % 5 - 2) * 0.03; };
    const pileCount = v => v < 0.5 ? 0 : min(PILE, Math.ceil(1.15 * Math.pow(v / Math.pow(FJ.PRICE_PER_HARBOR, min(S.harbor, 12)), 0.45)));

    /* Fish: a small stock of meshes per kind, each with its own bend and cut */
    const fishG = {}, fishT = {}, faceG = {}; KINDS.forEach((k, i) => { fishG[k] = fishGeo(k); fishT[k] = skinTex(k); faceG[k] = faceGeo(i); });
    const fishV = 'uniform float uBend, uLift, uLen; varying float vZ;', fishM = 'vZ = transformed.z; { float q = transformed.z/uLen; transformed.x += uBend*uLen*q*q*(q < 0. ? 1. : .55); transformed.y += uLift*uLen*q*q; }', cutF = 'uniform float uCut; varying float vZ;', cutM = 'if (vZ > uCut) discard;';
    const uTrue = { value: 0.8 }, views = [], makeView = kind => {
      const u = { uBend: { value: 0 }, uLift: { value: 0 }, uLen: { value: FJ.FISH[kind].len }, uCut: { value: 99 }, uRim: U.rim, uGloss: { value: 0.3 }, uT: U.time, uTrue, uShine: { value: kind === 'gold' ? 1 : kind === 'glacier' ? 0.45 : 0 } };
      const mat = patch(new THREE.MeshPhongMaterial({ vertexColors: true, map: fishT[kind], specular: 0x555555, shininess: 55 }), 'fish', { uni: u, vPars: fishV, vMain: fishM, fPars: glossP + cutF + 'uniform float uT, uShine, uTrue;', fCut: cutM, fOut: 'vec3 lm = vec3(.3,.59,.11); float lu = dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse, lm)/max(dot(diffuseColor.rgb, lm), .03); outgoingLight += (diffuseColor.rgb*lu*1.12 - reflectedLight.directDiffuse - reflectedLight.indirectDiffuse)*uTrue;' + RIM + GLOSS + 'outgoingLight += uShine*diffuseColor.rgb*smoothstep(.86,1.,sin(vZ*2.1-uT*2.4))*.5;' });
      const dep = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'fishd', { uni: u, vPars: fishV, vMain: fishM, fPars: cutF, fCut: cutM });
      const mesh = new THREE.Mesh(fishG[kind], mat); mesh.customDepthMaterial = dep; mesh.castShadow = mesh.receiveShadow = true; mesh.rotation.order = 'YXZ'; mesh.frustumCulled = false; scene.add(mesh);
      const v = { id: 0, kind, mesh, u, state: '', seen: false, sq: 0, sqv: 0, flop: 0, px: 0, py: 0, pz: 0, pitch: 0, roll: 0, move: 0, y: 0, turn: 0, seed: Math.random() * 10 }; views.push(v); return v;
    };
    const face = new THREE.Mesh(faceG.salmon, faceMat); face.receiveShadow = true; face.visible = false; scene.add(face);
    const viewOf = f => { let free = null; for (let i = 0; i < views.length; i++) { const v = views[i]; if (v.id === f.id) return v; if (!v.id && v.kind === f.kind) free = v; } const v = free || makeView(f.kind); v.id = f.id; v.state = ''; v.sq = v.sqv = v.flop = v.pitch = v.roll = v.move = 0; v.y = f.y; v.px = f.x; v.py = f.y; v.pz = f.z; v.u.uCut.value = 99; v.u.uBend.value = v.u.uLift.value = 0; v.mesh.visible = true; return v; };
    const sec = { w: 0, h: 0, y: 0 };

    /* Ropes and sleds for the two haulers */
    const ropeM = matte, makeRope = () => { const n = 11, m = 6, g = new THREE.BufferGeometry(), idx = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, a + m, b, b, a + m, b + m); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); const c = new Float32Array(n * m * 3); tc.set(0xf3d9a8); for (let i = 0; i < n * m; i++) { const k = i % 2 ? 1 : 0.8; c[i * 3] = tc.r * k; c[i * 3 + 1] = tc.g * k; c[i * 3 + 2] = tc.b * k; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(idx); const r = new THREE.Mesh(g, ropeM); r.castShadow = true; r.frustumCulled = false; r.visible = false; scene.add(r); return r; };
    const setRope = (r, ax, ay, az, bx, by, bz, sag) => { // tube with a level cross-section; good enough for a rope that never hangs straight down
      const A = r.geometry.attributes.position.array, N = r.geometry.attributes.normal.array, dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      for (let i = 0; i < 11; i++) { const t = i / 10, x = ax + dx * t, y = max(0.07, ay + (by - ay) * t - sag * 4 * t * (1 - t)), z = az + dz * t; for (let j = 0; j < 6; j++) { const a = j / 6 * TAU, c = cos(a), s = sin(a), o = (i * 6 + j) * 3; N[o] = nx * c; N[o + 1] = s; N[o + 2] = nz * c; A[o] = x + nx * c * 0.042; A[o + 1] = y + s * 0.042; A[o + 2] = z + nz * c * 0.042; } }
      r.geometry.attributes.position.needsUpdate = r.geometry.attributes.normal.needsUpdate = true; r.visible = true;
    };
    const ropes = [makeRope(), makeRope()];
    const sledK = new Kit(); for (const s of [-1, 1]) { sledK.add(tube([[s * 0.52, 0.06, -1.35], [s * 0.52, 0.06, 0.9], [s * 0.52, 0.12, 1.3], [s * 0.52, 0.42, 1.58]], 0.065, 14, 7), 0xe2453f, { ao: 0 }); for (const z of [-0.95, 0, 0.9]) sledK.add(rbox(0.09, 0.18, 0.12, 0.03), 0x93583d, { p: [s * 0.52, 0.15, z], ao: 0 }); } for (let i = 0; i < 7; i++) sledK.add(rbox(1.3, 0.07, 0.28, 0.03), i % 2 ? 0xd99a60 : 0xeabd86, { p: [0, 0.25, -1.1 + i * 0.36], ao: 0 }); sledK.add(caps(0.055, 1.0, 2, 6), 0xe2453f, { p: [0, 0.43, 1.56], r: [0, 0, PI / 2], ao: 0 });
    const sledG = sledK.geometry(), sleds = [0, 1].map(() => { const m = new THREE.Mesh(sledG, matte); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); return m; });

    /* Penguins: crowd first, then the customers, all in one draw call */
    const CROWD = 232, GUESTS = 34, pGeo = penguinGeo(), look = (g, n) => [iattr(g, 'iA', n, 4), iattr(g, 'iB', n, 4)], gGeo = pGeo.clone(), [pA, pB] = look(pGeo, CROWD), [gA, gB] = look(gGeo, GUESTS);
    const pengV = 'attribute float aPart; attribute vec4 iA, iB; varying vec3 vO; varying float vP;', pengM = `vO = position; vP = aPart;
      if (aPart > 9.5 && aPart < 19.) { if (abs(aPart - 10. - iA.w) > .5) transformed = vec3(0., .8, 0.); } if (aPart > 19. && iA.w > .5) transformed = vec3(0., .8, 0.);
      if (aPart > 3.5 && aPart < 5.5) { float s = aPart < 4.5 ? -1. : 1., c = cos(iB.w), q = sin(iB.w)*s; vec2 o = vec2(s*.29, .66), d = transformed.xy-o; transformed.xy = o+vec2(d.x*c-d.y*q, d.x*q+d.y*c); }`;
    const pengMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'peng', { uni: rimU, vPars: pengV, vMain: pengM + ' if (aPart > .5 && aPart < 1.5) vColor *= iA.rgb; if (aPart > 9.5 && aPart < 19.) vColor *= iB.rgb;', fPars: rimP + 'varying vec3 vO; varying float vP;', fOut: RIM,
      fColor: `if (vP < .5 && vO.z > 0.) { float e = fwidth(vO.y)*.8+.004; vec2 q = vec2(abs(vO.x), vO.y);
        float w = 1.-smoothstep(1.-e*3., 1.+e*3., length((q-vec2(0.,.37))/vec2(.265,.335))); w = max(w, 1.-smoothstep(.135-e,.135+e, length((q-vec2(.105,.93))*vec2(1.,.92)))); w = max(w, 1.-smoothstep(.1-e,.1+e, length(q-vec2(.05,.86))));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.975,.94), w); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.55,.45), (1.-smoothstep(.02,.055,length((q-vec2(.18,.87))*vec2(1.,1.3))))*.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.012,.03), 1.-smoothstep(.041-e,.041+e, length((q-vec2(.112,.955))*vec2(1.1,.85)))); }` });
    const folk = inst(pGeo, pengMat, CROWD, false), guests = inst(gGeo, pengMat, GUESTS, true); folk.receiveShadow = true; guests.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'pengd', { vPars: pengV, vMain: pengM });
    const W = { n: 0, sp: 0, a: new Float32Array(CROWD * 4), b: new Float32Array(CROWD * 4), x: new Float32Array(CROWD), z: new Float32Array(CROWD), h: new Float32Array(CROWD), s: new Float32Array(CROWD), ph: new Float32Array(CROWD), hop: new Float32Array(CROWD), y: new Float32Array(CROWD) };
    const dress = (A, D, i, a, b, hat) => { const o = i * 4, c = lin(P.scarves[a % 6]), d = lin(P.scarves[b % 6]); A[o] = c.r; A[o + 1] = c.g; A[o + 2] = c.b; A[o + 3] = hat; D[o] = d.r; D[o + 1] = d.g; D[o + 2] = d.b; D[o + 3] = 0; };
    const gather = () => { // place the crowd: dense rows at the net, thinning toward the back and the ends, lanes kept clear
      const r = seeded(99 + S.harbor), want = 142 + min(S.harbor, 2) * 20; let n = 0;
      for (let row = 0; row < 15 && n < want; row++) for (let i = 0; i < 31 && n < want; i++) {
        const x = C.crowd.x0 + 0.7 + (i + (row & 1) * 0.5) * 0.88 + (r() - 0.5) * 0.26, z = C.crowd.z1 + 0.15 - row * 0.84 + (r() - 0.5) * 0.24; let ok = x < min(C.crowd.x1 - 0.2, coast(z) - 1.3) && x > C.crowd.x0;
        for (let c = 0; c < (S.built.counter2 ? 2 : 1); c++) if (abs(x - C.counters[c].x) < lerp(1.95, 2.95, clamp((-9.4 - z) / 4.4, 0, 1)) && z > -15.5) ok = false;
        if (!ok || row > 4 && r() < 0.16 * (row - 4) || r() < 0.04) continue;
        const cx = S.built.counter2 && x < -7.2 ? C.counters[1].x : C.counters[0].x;
        W.x[n] = x; W.z[n] = z; W.h[n] = clamp(Math.atan2(cx - x, C.counters[0].z - z) * 0.6, -0.9, 0.9) + (r() - 0.5) * 0.5; W.s[n] = 0.86 + r() * 0.3; W.ph[n] = r() * TAU; W.hop[n] = W.y[n] = 0; dress(W.a, W.b, n, Math.floor(r() * 6), Math.floor(r() * 5), r() < 0.36 ? 0 : r() < 0.42 ? 1 : 5); n++;
      }
      W.sp = n; // from here on: the ones who watch the ice from the far bank
      for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++) { if (r() < 0.12) continue; const x = -6.4 + i * 1.04 + (row & 1) * 0.5 + (r() - 0.5) * 0.35, z = 16.75 + row * 0.8 + (r() - 0.5) * 0.25; if (Math.hypot(x + 3.6, z - 16.6) < 0.6 || Math.hypot(x - 4.6, z - 16.4) < 0.7 || abs(x - 6.1) < 0.9 && row < 2 || Math.hypot(x + 1.4, z - 18.6) < 0.8 || Math.hypot(x - 4.9, z - 18.4) < 0.8) continue; W.x[n] = x; W.z[n] = z; W.h[n] = PI + (r() - 0.5) * (r() < 0.42 ? 4.6 : 1.3); W.s[n] = 0.84 + r() * 0.28; W.ph[n] = r() * TAU; W.hop[n] = W.y[n] = 0; dress(W.a, W.b, n, Math.floor(r() * 6), Math.floor(r() * 5), r() < 0.4 ? 0 : r() < 0.45 ? 1 : 5); n++; }
      W.n = n;
    };

    /* Characters */
    const me = otter(matte); me.root.scale.setScalar(1.08); scene.add(me.root);
    const packK = new Kit(); packK.add(rbox(0.52, 0.62, 0.07, 0.03), 0xc9875a, { p: [0, 0.28, 0.24], ao: 0 }); packK.add(rbox(0.9, 0.07, 0.56, 0.03), 0xeabd86, { p: [0, 0, 0], ao: 0 }); for (const s of [-1, 1]) packK.add(rbox(0.07, 0.12, 0.56, 0.03), 0x93583d, { p: [s * 0.44, 0.04, 0], ao: 0 });
    const pack = packK.mesh(matte); pack.position.set(0, 0.68, -0.62); me.spine.add(pack);
    const crew = {}, figOf = role => { if (!crew[role]) { crew[role] = role === 'porter' ? puffin(matte) : role === 'breaker' ? armed(bear(matte)) : walrus(matte); crew[role].root.scale.setScalar(role === 'porter' ? 1.14 : role === 'breaker' ? 1.2 : 1.12); if (role === 'breaker') crew[role].hand.position.set(0, 0.98, 0.06); scene.add(crew[role].root); crew[role].walk = crew[role].amp = 0; } return crew[role]; }; me.walk = me.amp = 0;
    const pickG = pickGeo(), armed = f => { // one pick in the hands, one slung on the back
      f.hand = new THREE.Mesh(pickG, matte); f.slung = new THREE.Mesh(pickG, matte); f.hand.castShadow = f.slung.castShadow = true; f.hand.visible = f.slung.visible = false; f.spine.add(f.hand, f.slung); f.sw = 0; return f; };
    armed(me); me.hand.position.set(0, 0.98, 0.04); let clerk = null;

    /* Ice blocks: back walls, then the frozen fish, then the clear front walls with frost, snow and cracks */
    const BLOCKS = 10, iceE = { value: 0 }, iceU = { uNoise: U.noise, uCrack: { value: crackTex() }, uRim: U.rim, uGloss: { value: 0.55 }, uIceA: cu(), uIceB: cu(), uSnowC: G.snow, uGlow: iceE };
    const shellG = rbox(2, 2, 2, 0.3, 2); { const A = shellG.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i); A.setXYZ(i, x * (1 - 0.05 * y) + 0.06 * sin(z * 1.9 + 1), y + 0.05 * sin(x * 1.7 + z), z * (1 - 0.04 * y) + 0.06 * sin(x * 2.1)); } }
    const iIce = iattr(shellG, 'iIce', BLOCKS, 4), iceV = 'attribute vec4 iIce; varying vec3 vO, vN; varying vec4 vI;', iceVM = 'vO = position; vN = normal; vI = iIce;', iceP = 'varying vec3 vO, vN; varying vec4 vI; uniform vec3 uIceA, uIceB, uSnowC; uniform float uGlow;';
    const iceBack = inst(shellG, patch(new THREE.MeshLambertMaterial({ side: THREE.BackSide }), 'iceb', { uni: iceU, vPars: iceV, vMain: iceVM, fPars: iceP, fColor: 'diffuseColor.rgb = mix(uIceA*.62, uIceA, smoothstep(-.6,1.,vO.y));', fOut: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .55 + uGlow*.3);' }), BLOCKS, true);
    const iceFront = inst(shellG, patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false }), 'icef', { uni: iceU, vPars: iceV, vMain: iceVM, fPars: iceP + glossP + 'uniform sampler2D uNoise, uCrack;',
      fColor: `vec3 q3 = abs(vO); float mx = max(q3.x,max(q3.y,q3.z)), mn = min(q3.x,min(q3.y,q3.z)), md = q3.x+q3.y+q3.z-mx-mn; vec3 an = abs(vN);
        vec2 fu = an.y > max(an.x,an.z) ? vO.xz : an.x > an.z ? vO.zy : vO.xy; float ns = texture2D(uNoise, fu*.21+vI.z).r, nf = texture2D(uNoise, fu*.55+vI.z*1.7).g;
