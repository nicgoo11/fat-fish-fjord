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
  const bear = (mat, two) => { // two: the second one, in a teal vest and a red hard hat with goggles
    const F = 0xf6f7ff, F2 = 0xe3e6f7, V = two ? 0x17a99b : 0xff7f27, V2 = two ? 0xfff1c9 : 0xffe14d, body = new Kit(), head = new Kit(), arm = new Kit(), leg = new Kit();
    body.add(lathe([[0, 0], [0.36, 0.02], [0.47, 0.22], [0.46, 0.46], [0.36, 0.76], [0, 0.86]], 18), F, { ao: 0.15 });
    body.add(lathe([[0.475, 0.2], [0.492, 0.24], [0.485, 0.46], [0.395, 0.74], [0.3, 0.8]], 18), V, { ao: 0.12 }); body.add(ring(0.492, 0.035, 5, 20), V2, { p: [0, 0.36, 0], r: [PI / 2, 0, 0], ao: 0 });
    for (const s of [-1, 1]) body.add(tube([[s * 0.2, 0.36, 0.45], [s * 0.2, 0.6, 0.41], [s * 0.2, 0.8, 0.2], [s * 0.2, 0.74, -0.3], [s * 0.2, 0.36, -0.46]], 0.04, 10, 5), V2, { ao: 0 }); body.add(ball(0.09, 8, 6), F, { p: [0, 0.2, -0.46], ao: 0 });
    head.add(ball(0.35, 16, 12), F, { p: [0, 0.24, 0], s: [1.08, 0.95, 0.98], ao: 0.06 }); head.add(ball(0.18, 12, 9), F2, { p: [0, 0.15, 0.3], s: [1.15, 0.85, 0.95], ao: 0 }); head.add(ball(0.075, 9, 7), 0x2b2438, { p: [0, 0.225, 0.46], s: [1.3, 0.85, 0.8], ao: 0 }); eyes(head, 0.175, 0.32, 0.29, 0.062);
    for (const s of [-1, 1]) { head.add(ball(0.105, 9, 7), F, { p: [s * 0.36, 0.42, -0.06], s: [1, 1, 0.6], ao: 0 }); head.add(ball(0.05, 6, 5), 0xf5b0b0, { p: [s * 0.24, 0.17, 0.27], s: [1, 0.7, 0.5], ao: 0 }); }
    if (two) head.at([0, 0.42, -0.07], [-0.34, 0, 0], 1, () => { head.add(dome(0.32, 18, 6), 0xe8413c, { s: [1.02, 0.98, 1.02], ao: 0.08 }); head.add(cyl(0.44, 0.45, 0.045, 20), 0xe8413c, { p: [0, 0.01, 0.03], ao: 0 }); for (const s of [-1, 0, 1]) head.add(rbox(0.055, 0.045, 0.56, 0.018), 0xfff3e2, { p: [s * 0.12, 0.31 - abs(s) * 0.03, 0], r: [0, 0, -s * 0.35], ao: 0 });
      head.add(ring(0.325, 0.034, 5, 20), 0x2b3b60, { p: [0, 0.1, 0], r: [PI / 2, 0, 0], ao: 0 }); for (const s of [-1, 1]) { head.add(cyl(0.1, 0.11, 0.09, 12), 0x2b3b60, { p: [s * 0.115, 0.14, 0.29], r: [PI / 2 - 0.2, 0, 0], ao: 0 }); head.add(ball(0.078, 9, 6), 0x9ff0ff, { p: [s * 0.115, 0.155, 0.335], s: [1, 1, 0.4], ao: 0 }); } });
    else head.at([0, 0.42, -0.07], [-0.34, 0, 0], 1, () => { head.add(dome(0.325, 18, 6), 0xffc42e, { s: [1.02, 0.9, 1.02], ao: 0.08 }); head.add(ring(0.325, 0.04, 5, 20), 0xe39a12, { p: [0, 0.01, 0], r: [PI / 2, 0, 0], ao: 0 }); head.add(rbox(0.09, 0.05, 0.6, 0.02), 0xe39a12, { p: [0, 0.285, 0], ao: 0 }); head.add(cyl(0.1, 0.12, 0.12, 12), 0x44506e, { p: [0, 0.13, 0.33], r: [PI / 2 - 0.1, 0, 0], ao: 0 }); head.add(ball(0.085, 9, 6), 0xfffbd8, { p: [0, 0.14, 0.38], s: [1, 1, 0.5], ao: 0 }); });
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
