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
    const k = new Kit(), lit = new Kit(), wild = new Kit(), bankK = new Kit(), wildW = new Kit(), pools = [], out = {}, lamp = (x, z, h, y) => { lantern(k, lit, P, x, z, h, y); pools.push([x + 0.3, z, 2.9]); };
    // Palisades: south (with a gap for the ship), west, short stubs beside the gate
    const wall = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.4); for (let i = 0; i <= n; i++) { const t = i / n; logUp(k, P, lerp(x0, x1, t) + (rnd() - 0.5) * 0.05, lerp(z0, z1, t) + (rnd() - 0.5) * 0.06, 1.0 + rnd() * 0.3, 0.2 + rnd() * 0.025, -0.05, rnd() * 0.5); } };
    wall(-6.75, 8.72, -11.15, 8.72); wall(-6.62, 9.05, -6.62, 10.7); wall(-13.85, 8.72, -17.4, 8.72); wall(-7.05, 8.4, -7.05, 7.85); wall(-7.05, -7.7, -7.05, -8.1);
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
    for (const [x, z, r, h] of [[-8.4, 9.7, 1.0, 0.5], [-15.9, 10.1, 1.6, 0.8], [-6.2, 18.6, 1.5, 0.6], [0.6, 19.2, 1.7, 0.65], [6.6, 18.7, 1.4, 0.55], [8.1, -10.6, 1.3, 0.55]]) mound(k, P, x, z, r, h, 0, 0.8);
    rock(k, P, 7.9, 9.75, 0.5, 1, -0.25); rock(k, P, 8.5, -8.3, 0.55, 3, -0.2); rock(k, P, -3.6, 16.6, 0.42, 5); rock(k, P, 4.6, 16.4, 0.5, 7); rock(k, P, 7.2, 16.7, 0.5, 9, -0.05); rock(k, P, 9.4, -13.2, 0.8, 8, -0.1); rock(k, P, 1.2, 16.3, 0.3, 4);
    for (const [x, z, s] of [[-7.7, 18.2, 0.85], [-4.4, 19.5, 0.95], [-1.4, 18.6, 0.72], [2.6, 19.6, 0.95], [4.9, 18.4, 0.7], [6.3, 20.0, 0.85], [-17.2, 10.7, 0.8]]) pine(k, P, x, z, s, 0, x);
    const groves = [new Kit(), new Kit(), new Kit()], spots = []; for (let t = 0; t < 900 && spots.length < 52; t++) { const x = lerp(-40, 13, rnd()), z = lerp(-38, 14, rnd()); if (z > -17.6 && x > -20.8 || seaD(x, z) - (x < -19 ? 7 * (1 - ss(-30, -19, x)) : 0) > -1.6 || spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.1)) continue; spots.push([x, z]); const s = 0.95 + rnd() * 0.75; if (x > -46 && z > -25 && x < -15.5) { if (lagE(x, z) > 1.3 && seaD(x, z) < -1.4) pine(wildW, P, x, z, s, landY(x, z), x * 7); } else if (seaD(x, z) < -1.4) pine(groves[x < -20 ? 0 : x < -4 ? 1 : 2], P, x, z, s, landY(x, z), x * 7); }
    // Driftwood and igloos
    k.add(tube([[5.4, 0.0, 17.2], [6.1, 0.12, 17.5], [6.9, 0.02, 17.3]], 0.13, 8, 7), mix(P.wood, 0xffffff, 0.35), { ao: 0.1 }); k.add(tube([[6.1, 0.12, 17.45], [6.3, 0.42, 17.2]], 0.06, 4, 6), mix(P.wood, 0xffffff, 0.35), { ao: 0 });
    for (const [x, z, s, t] of [[-5.6, -19.2, 1.45, 0.25], [-14.8, -18.6, 1.25, 0.5], [3.6, -19.6, 1.2, -0.3]]) k.at([x, landY(x, z) - 0.05, z], [0, t, 0], s, () => {
      const a = col(P.snow), b = col(mix(P.snow, P.ice, 0.75)); k.add(dome(1.3, 20, 10), (c, px, py, pz) => { const row = Math.floor(py / 0.29); c.copy((Math.floor((Math.atan2(pz, px) + PI + row * 0.16) / TAU * 10) + row) & 1 ? a : b); }, { ao: 0.12 });
      k.add(cyl(0.62, 0.62, 0.8, 14), P.snow, { p: [0, 0.12, 1.25], r: [PI / 2, 0, 0], ao: 0.1 }); k.add(cyl(0.44, 0.44, 0.05, 14), P.navy, { p: [0, 0.12, 1.65], r: [PI / 2, 0, 0], ao: 0 }); if (P.night) lit.add(cyl(0.38, 0.38, 0.05, 14), P.glow, { p: [0, 0.1, 1.66], r: [PI / 2, 0, 0], ao: 0 }); k.add(ring(0.55, 0.12, 6, 14, PI), b.getHex(), { p: [0, 0.12, 1.62], ao: 0 });
    });
    flags(k, P, [-0.45, 2.0, F], [-4.55, 2.0, F], 9, 0.12); flags(k, P, [-9.95, 2.0, F], [-14.05, 2.0, F], 9, 0.12);
    // Icebergs
    const berg = (x, z, s, seed) => { const g = new THREE.IcosahedronGeometry(1, 1), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const X = A.getX(i), Y = A.getY(i), Z = A.getZ(i), q = 1 + 0.2 * sin(X * 4 + seed) + 0.16 * sin(Z * 5 + seed * 3); A.setXYZ(i, X * q, max(-0.3, Y * (1.2 + 0.45 * sin(X * 2 + seed))), Z * q); } g.computeVertexNormals(); const a = col(P.ice), b = col(P.snow); k.add(g, (c, X, Y, Z, nx, ny) => c.copy(a).lerp(b, ss(-0.1, 0.55, ny)), { p: [x, SEA_Y + s * 0.12, z], s: [s, s, s], r: [0, seed, 0], ao: 0.2 }); k.add(cyl(s * 1.32, s * 1.32, 0.02, 18), P.foam, { p: [x, SEA_Y + 0.012, z], ao: 0 }); };
    berg(17.5, -13, 1.9, 1); berg(23, -5, 2.5, 4); berg(22.5, 10.6, 1.7, 7); berg(14.5, -21, 1.6, 2); berg(27, -19, 2.8, 5); berg(21.5, 20.5, 1.7, 3); berg(-5, 27.5, 2.2, 9); berg(6, 25.5, 1.5, 12); berg(-25, 20.5, 1.7, 6);
    // Ice floes and the rowing boat drift together
    const fl = new Kit(), floe = (x, z, r, seed) => { const n = 11, prof = [[0.88, -0.2], [1, -0.02], [0.98, 0.1], [0.86, 0.16], [0, 0.17]], g = lathe(prof, n), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const a = Math.atan2(A.getX(i), A.getZ(i)), q = 1 + 0.13 * sin(a * 2 + seed) + 0.08 * sin(a * 3 + seed * 2); A.setX(i, A.getX(i) * q); A.setZ(i, A.getZ(i) * q); } g.computeVertexNormals(); const a = col(P.ice), b = col(P.snow); fl.add(g, (c, X, Y) => c.copy(a).lerp(b, ss(0.02, 0.12, Y)), { p: [x, SEA_Y + 0.02, z], s: [r, 1.15, r * 0.85], r: [0, seed, 0], ao: 0 }); fl.add(cyl(r * 1.24, r * 1.24, 0.014, 18), P.foam, { p: [x, SEA_Y + 0.018, z], s: [1, 1, 0.87], r: [0, seed, 0], ao: 0 }); };
    for (const [x, z, r, s] of [[10.6, -9.4, 0.8, 1], [13.2, -7.6, 1.25, 2], [16.4, -3.2, 0.85, 3], [18.6, 3.4, 1.3, 4], [17.4, 7.4, 0.95, 5], [21.6, 15.4, 1.15, 6], [1.8, 22.7, 1.0, 7], [-3.6, 23.4, 1.2, 8], [8.6, 22.6, 0.8, 9], [-11.6, 20.4, 1.1, 10], [20.6, -9.4, 1.0, 11], [12.8, -16.6, 1.0, 12]]) floe(x, z, r, s);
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
    // What lies west of the wall until the winter market opens: hills of snow and plain trees, and a lid of snow over the lagoon
    { const r = seeded(77); for (const [x, z, q, h] of [[-19.4, 5.5, 1.9, 1.0], [-19.5, 0.5, 2.1, 1.1], [-19.3, -4.6, 1.8, 0.9], [-19.6, 9.4, 1.9, 0.9]]) mound(wildW, P, x, z, q, h, 0, 0.8); for (const [x, z, s] of [[-19.9, 7.6, 1.15], [-20.2, 2.9, 1.25], [-19.8, -2.2, 1.05], [-20.6, -7.4, 1.3], [-23.4, -4.6, 1.3], [-23.0, 0.6, 1.1], [-24.2, 6.4, 1.35], [-26.6, -1.8, 1.25], [-28.4, 3.6, 1.4], [-30.6, -2.6, 1.3], [-31.6, 6.4, 1.2], [-27.4, 8.4, 1.1]]) pine(wildW, P, x, z, s, 0, x * 3);
      for (let i = 0; i < 16; i++) mound(wildW, P, lerp(-33, -21.5, r()), lerp(-7, 9, r()), 1.5 + r() * 1.3, 0.5 + r() * 0.7, 0, 0.8); wildW.add(new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), P.snow, { p: [LAG.x, 0.03, LAG.z], s: [LAG.rx * 1.3, 1, LAG.rz * 1.3], ao: 0 }); } out.wildW = wildW.mesh(M.matte);
    // Gate logs, one instance each so they can sink in turn
    const gl = new Kit(); logUp(gl, P, 0, 0, 1.18, 0.215); const gg = gl.geometry(), row = n => { const g = new THREE.InstancedMesh(gg, M.matte, n); g.castShadow = g.receiveShadow = true; g.frustumCulled = false; return g; }; out.gate = row(39); out.south = row(34); out.west = row(42);
    out.stat = k.strips(M.matte, [-9.5, 0]); out.stat.children.concat(out.groves).forEach(m => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; m.userData.span = [b.min.x, b.max.x]; }); out.lit = lit; out.pools = pools; return out;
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
    const U = { time: { value: 0 }, noise: { value: noiseTex() }, rim: { value: new THREE.Color() }, west: { value: 0 }, bank: { value: 0 }, aur: { value: 0 }, grove: { value: 0 } };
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
    const ground = new THREE.Mesh(gridGeo(lines(-34, 13, 0.55, -95, 13.2), lines(-13, 21.5, 0.55, -95, 34), landY), patch(new THREE.MeshLambertMaterial(), 'ground', {
      ...wpos, uni: { uNoise: U.noise, uT: U.time, uRim: U.rim, uWest: U.west, uBank: U.bank, uAur: U.aur, uGrove: U.grove, uShallow: G.shallow, uDeep: G.deep, uLane2: G.lane2, uSnow: G.snow, uSnow2: G.snow2, uFloor: G.floor, uFloor2: G.floor2, uIce: G.ice },
      fPars: `varying vec3 vW; uniform sampler2D uNoise; uniform float uT, uWest, uBank, uAur, uLane2, uGrove; uniform vec3 uSnow, uSnow2, uFloor, uFloor2, uIce, uRim, uShallow, uDeep; ${SEA_GLSL} ${LAG_GLSL}
        float sg(vec2 p, vec2 a, vec2 b){ vec2 d = b-a, q = p-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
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
        if (gp.x < -15.5 && uGrove > .001) { // the winter market: packed snow, a trodden path, the bowl of the lagoon
          float gr = rbx(gp, vec2(-25.2,.1), vec2(8.2,8.3), 2.4)+wob; gc = mix(gc, mix(uSnow2,uFloor,.42), (1.-smoothstep(-.7,.5,gr))*.8*uGrove); gc = mix(gc, mix(uFloor,uSnow,.25), (1.-smoothstep(-.3,.4,rbx(gp, vec2(-20.6,-11.6), vec2(1.9,3.8), 1.5)+wob*.6))*.85*uGrove);
          float pa = min(min(sg(gp, vec2(-16.4,-1.2), vec2(-18.1,.2)), sg(gp, vec2(-18.1,.2), vec2(-23.9,1.3))), min(sg(gp, vec2(-17.9,-.4), vec2(-18.3,-4.4)), sg(gp, vec2(-18.3,-4.4), vec2(-20.6,-5.6))));
          pa = min(pa, min(sg(gp, vec2(-20.6,-5.6), vec2(-24.2,-5.6)), min(sg(gp, vec2(-23.0,-5.4), vec2(-23.0,-1.4)), sg(gp, vec2(-23.0,-1.4), vec2(-24.0,1.3)))));
          pa += wob*.75-.98-.25*(1.-smoothstep(-19.,-16.,gp.x))*0.; vec3 pc = mix(uFloor, uFloor2, smoothstep(.40,.72,nb.g)*.5+.12*smoothstep(-.3,-.9,pa)); pc *= mix(.80, 1., smoothstep(.02,-.34,pa));
          float le = lagE(gp); gc = mix(gc, pc, (1.-smoothstep(-.03,.07,pa))*uGrove*smoothstep(1.05,1.2,le+wob*.1)); gc = mix(gc, uSnow, (smoothstep(.02,.1,pa)-smoothstep(.1,.5,pa))*.7*uGrove);
          if (le < 1.35) { gc = mix(gc, mix(uSnow,uIce,.35), (1.-smoothstep(1.03,1.14,le+wob*.05))*uGrove); vec3 wa = texture2D(uNoise, gp*.15+vec2(uT*.018,uT*.011)).rgb, wb = texture2D(uNoise, gp*.18+vec2(-uT*.016,uT*.020)).rgb, tq = mix(vec3(.030,.50,.56), uDeep*.8, uAur*.45), dp = mix(vec3(.004,.20,.40), uDeep*.55, uAur*.5);
            vec3 bt = mix(mix(uShallow, vec3(.80,1.,.90), .45), mix(uShallow, vec3(.05,.72,.70), .6), smoothstep(.98,.84,le)); bt = mix(bt, tq, smoothstep(.90,.55,le)); bt = mix(bt, dp, smoothstep(.72,.05,le)*.78);
            bt += vec3(.30,.85,.80)*((1.-smoothstep(0.,.010,abs(wa.r-wb.r)))*.30+(1.-smoothstep(0.,.012,abs(wa.g-wb.g)))*.13)*smoothstep(1.,.86,le); gc = mix(gc, bt, (1.-smoothstep(.985,1.005,le))*uGrove); }
        }
        gc = mix(gc, uIce, smoothstep(-.85,-.25,gd)*.85); diffuseColor.rgb = gc;`,
      fNormal: 'normal = normalize(normal + (viewMatrix * vec4(gBump.x, 0., gBump.y, 0.)).xyz * 1.1);',
      fOut: `{ float s = dot(vW.xz, vec2(.17,.11)) + texture2D(uNoise, vW.xz*.02+uT*.004).r*3.2; float a1 = pow(.5+.5*sin(s*1.7+uT*.16), 4.), a2 = pow(.5+.5*sin(s*1.7+2.2+uT*.13), 5.); outgoingLight += uAur*(vec3(.04,.42,.25)*a1 + vec3(.38,.06,.36)*a2)*.62; }`
    }));
    ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground);
    const bowl = new THREE.Mesh((() => { // the lagoon's bed, same paint, finer mesh
      const N = 52, M1 = 18, pos = [], idx = []; for (let i = 0; i <= M1; i++) for (let j = 0; j <= N; j++) { const e = i / M1 * 1.4, t = j / N * TAU, r = e / lagW(t); pos.push(LAG.x + cos(t) * r * LAG.rx, lagY(e), LAG.z + sin(t) * r * LAG.rz); }
      for (let i = 0; i < M1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })(), ground.material); bowl.receiveShadow = true; bowl.visible = false; scene.add(bowl);

    const seaG = gridGeo(lines(-42, 30, 3, -120, 130), lines(-30, 24, 3, -120, 60), () => SEA_Y); { // no sea under dry land: the lagoon's bed lies lower than the sea
      const I = seaG.index.array, A = seaG.attributes.position, keep = []; for (let i = 0; i < I.length; i += 6) { const x0 = A.getX(I[i]), z0 = A.getZ(I[i]), x1 = A.getX(I[i + 5]), z1 = A.getZ(I[i + 5]); let wet = false; for (let a = 0; a < 5 && !wet; a++) for (let b = 0; b < 5; b++) if (seaD(lerp(x0, x1, a / 4), lerp(z0, z1, b / 4)) > -0.9) { wet = true; break; } if (x0 > 5.9 && x1 < 18.1 && z0 > 8.9 && z1 < 21.1) wet = false; if (wet) for (let j = 0; j < 6; j++) keep.push(I[i + j]); }
      // The square round the waterfall: a ring from its sides to the edge of the basin.
      const pos = Array.from(A.array), nor = Array.from(seaG.attributes.normal.array), as = [], X0 = 5.97, X1 = 18.03, Z0 = 8.97, Z1 = 21.03; for (let i = 0; i < 96; i++) as.push(i / 96 * TAU); for (const x of [X0, X1]) for (const z of [Z0, Z1]) as.push((Math.atan2(z - POOL.z, x - POOL.x) + TAU) % TAU); as.sort((a, b) => a - b);
      const b0 = pos.length / 3; for (const a of as) { const c = cos(a), s = sin(a), q = min(c > 0 ? (X1 - POOL.x) / c : c < 0 ? (X0 - POOL.x) / c : 1e9, s > 0 ? (Z1 - POOL.z) / s : s < 0 ? (Z0 - POOL.z) / s : 1e9), h = 1.012 / Math.hypot(c / POOL.rx, s / POOL.rz); pos.push(POOL.x + c * q, SEA_Y, POOL.z + s * q, POOL.x + c * h, SEA_Y, POOL.z + s * h); nor.push(0, 1, 0, 0, 1, 0); }
      for (let i = 0; i < as.length; i++) { const a = b0 + i * 2, b = b0 + (i + 1) % as.length * 2; keep.push(a, a + 1, b, a + 1, b + 1, b); }
      seaG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); seaG.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); seaG.setIndex(keep); }
    const sea = new THREE.Mesh(seaG, patch(new THREE.MeshLambertMaterial(), 'sea', {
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
