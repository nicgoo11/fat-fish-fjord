/* Fat Fish Fjord: the giants of Giant Cove, the ring of blades, slices, hook and rope, fireworks and the musk ox. Drawing only, called by world.js with its own tools (`K`).
   Order of this file: shapes, pictures, the giant (one mesh per kind, face and fins move in its shader), price tag, ring, slices, hook and rope, fireworks, the ox, then the per-frame work.
   A giant's own space: +z is its nose, the origin is the middle of the log-shaped body. The camera stands in the south-west, so its face (south) is seen well and its cut face only on slices and on the head. */
window.FJ = window.FJ || {};
// Fireworks go up on the last and the first day of the year. Returns the year being welcomed, or 0.
FJ.newYear = (date = new Date()) => { const m = date.getMonth(), d = date.getDate(); return m === 11 && d === 31 ? date.getFullYear() + 1 : m === 0 && d === 1 ? date.getFullYear() : 0; };

FJ.makeGiants = K => {
  const { TAU, clamp, lerp, ss, wrap, seeded, Kit, rbox, ball, dome, caps, cyl, ring, lathe, tube, plate, spline, col, mix, patch, RIM, GLOSS, canvasOf, texOf, rr, poly, disc,
    C, S, U, RX, RZ, UX, UZ, YAW, PITCH, rimP, glossP, board, puff, bit, rr1, snowBurst, onScreen, SEA_Y } = K;
  const { sin, cos, abs, min, max, PI, hypot, atan2, floor, random, pow, sqrt } = Math, V = C.cove, T = V.track, BAY = K.bay, KINDS = ['eel', 'king', 'rainbow'], F32 = Float32Array;
  const LOG = 0.17, RY = 1.75, FONT = '"Lilita One", "Arial Rounded MT Bold", Nunito, "Arial Black", sans-serif'; // LOG: top of the logs; RY: height of the ring's middle
  const O = new THREE.Object3D(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3();
  const uTrue = { value: 0.85 }, uHeat = { value: 0 }, uNight = { value: 0 };

  /* ---------- Shapes of the three kinds ----------
     tail: how the body widens from its thin end; c, pw, capR, capY: the rounded front; eye, er: right eye and its radius; m: mouth height, width, opening, thickness of the lips */
  const SH = {
    eel: { fin: 0.55, c: 0.36, pw: 2.3, capR: 0.62, capY: -0.12, eye: [0.35, 0.72, 3.78], er: 0.4, m: [0.0, 0.42, 0.34, 0.1], tail: [[0, 0.1], [0.1, 0.42], [0.24, 0.84], [0.4, 1], [1, 1]], lid: 0x7a4fd6, brow: 0x4a2a9c, lip: 0xff7fb0, iris: 0x24b8b0,
      front: spline([[0.36, 0.59], [0.62, 0.52], [0.95, 0.6], [1.3, 0.86], [1.75, 1.06], [2.4, 1], [2.9, 1]]) }, // front: share of the radius by metres behind the nose
    king: { fin: 0.95, c: 1.2, pw: 2.5, capR: 1.4, capY: 0, eye: [0.57, 0.88, 4.0], er: 0.46, m: [-0.1, 0.68, 0.44, 0.13], tail: [[0, 0.25], [0.07, 0.31], [0.2, 0.62], [0.36, 0.93], [0.5, 1], [1, 1]], lid: 0xf4603f, brow: 0xb32c43, lip: 0xffa184, iris: 0x2f9fd0 },
    rainbow: { fin: 1.0, c: 1.25, pw: 2.5, capR: 1.45, capY: 0, eye: [0.61, 0.88, 4.0], er: 0.5, m: [-0.12, 0.62, 0.45, 0.14], tail: [[0, 0.22], [0.07, 0.29], [0.2, 0.6], [0.36, 0.92], [0.5, 1], [1, 1]], lid: 0xb48bff, brow: 0xffb81f, lip: 0xff6fae, iris: 0x9b5cff }
  };
  const radius = (kind, z) => { // of the body at local z
    const D = V.kinds[kind], H = SH[kind], L = D.len, d = L / 2 - z; if (d < H.c) return H.capR * pow(max(0, 1 - pow(1 - d / H.c, H.pw)), 1 / H.pw);
    if (H.front && d < 2.9) return D.r * H.front(d); const t = H.tailF || (H.tailF = spline(H.tail)); return D.r * t(clamp((z + L / 2 - H.fin) / (L - H.fin - H.c), 0, 1)); };
  const midY = (kind, z) => SH[kind].capY ? SH[kind].capY * (1 - ss(0.3, 1.9, V.kinds[kind].len / 2 - z)) : 0;
  const capZ = (H, zf, x, y) => zf + H.c * pow(1 - pow(min(0.98, hypot(x, y) / H.capR), H.pw), 1 / H.pw);

  /* ---------- Pictures ---------- */
  const TW = 1024, TH = 512, BACK = 446; // skin: x nose to tail, rows 0..446 back to belly, below that a white strip with fin rays
  const WHITE = [0.6, 0.06], FIN_UV = (u, v) => [0.006 + clamp(u, 0, 1) * 0.235, 0.012 + clamp(v, 0, 1) * 0.09];
  const skinTex = kind => {
    const c = canvasOf(TW, TH), g = c.getContext('2d'), rnd = seeded(kind.length * 17 + 3), gr = g.createLinearGradient(0, 0, 0, BACK), L = V.kinds[kind].len - SH[kind].fin, px = TW / L;
    const stops = { eel: ['#ffb800', '#ffcf1f', '#ffe45c', '#fff3b4', '#fffbe6'], king: ['#f9502f', '#ff7349', '#ff9a78', '#ffcfb8', '#fff6ea'], rainbow: ['#f4ecff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'] }[kind];
    g.fillStyle = '#fff'; g.fillRect(0, 0, TW, TH); [0, 0.26, 0.5, 0.7, 0.88].forEach((s, i) => gr.addColorStop(s, stops[i])); g.fillStyle = gr; g.fillRect(0, 0, TW, BACK); g.lineCap = g.lineJoin = 'round';
    if (kind === 'eel') { // wedges that run down from the back, long and short in turn, dots between them
      for (let i = 0, x = 2.05 * px; x < TW + 20; i++, x += 0.5 * px) { const w = (i & 1 ? 0.1 : 0.17) * px, h = (i & 1 ? 0.42 : 0.74) * BACK; for (const [q, cl] of [[1.35, '#a98bf5'], [1, '#6a3fd0']]) { g.fillStyle = cl; g.beginPath(); g.moveTo(x - w * q, -2); g.bezierCurveTo(x - w * q * 1.1, h * 0.4, x - w * 0.3, h * 0.7, x + 9, h * (q > 1 ? 1.06 : 1)); g.bezierCurveTo(x + w * 0.7, h * 0.7, x + w * q * 0.9, h * 0.4, x + w * q, -2); g.fill(); }
        g.fillStyle = '#ff8a3c'; disc(g, x + 0.25 * px, 0.6 * BACK, 8); g.fillStyle = '#fff'; disc(g, x + 0.25 * px, 0.36 * BACK, 6); }
      const hd = g.createLinearGradient(0, 0, 2.0 * px, 0); hd.addColorStop(0, '#8d66ea'); hd.addColorStop(0.42, '#8d66ea'); hd.addColorStop(0.75, 'rgba(141,102,234,0)'); g.fillStyle = hd; g.fillRect(0, 0, 2 * px, 0.62 * BACK); g.fillStyle = 'rgba(255,120,150,.6)'; disc(g, 1.55 * px, 0.5 * BACK, 34, 40);
    } else {
      const dark = kind === 'king' ? '#7d1d3c' : '#7d5fc4', x0 = 1.95 * px; g.lineWidth = 3.4;
      for (let j = 0; j < 17; j++) for (let i = 0; i < 32; i++) { const x = x0 + 20 + i * 27 + (j % 2) * 13.5, y = 12 + j * 25, fade = 1 - j / 17; g.globalAlpha = (kind === 'king' ? 0.42 : 0.9) * fade + 0.08; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, 14.5, -1.25, 1.25); g.stroke(); g.globalAlpha = (kind === 'king' ? 0.2 : 0.3) * fade + 0.03; g.strokeStyle = dark; g.beginPath(); g.arc(x + 3.6, y, 14.5, -1.15, 1.15); g.stroke(); } g.globalAlpha = 1;
      if (kind === 'king') { g.fillStyle = '#a3213f'; for (let i = 0; i < 46; i++) { g.globalAlpha = 0.62; const q = 5 + rnd() * 8; disc(g, x0 + 14 + rnd() * (TW - x0 - 20), 4 + pow(rnd(), 1.5) * 0.36 * BACK, q * 1.15, q); } g.globalAlpha = 1; for (let i = 0; i < 9; i++) { g.fillStyle = '#c53148'; disc(g, 0.75 * px + rnd() * 1.0 * px, 0.04 * BACK + rnd() * 0.2 * BACK, 4 + rnd() * 5); } }
      // gill cover and a rosy cheek
      g.strokeStyle = kind === 'king' ? '#c22f36' : '#d9b8ff'; g.lineWidth = 13; g.beginPath(); g.moveTo(1.72 * px, 0.2 * BACK); g.quadraticCurveTo(2.1 * px, 0.5 * BACK, 1.66 * px, 0.84 * BACK); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(1.83 * px, 0.2 * BACK); g.quadraticCurveTo(2.21 * px, 0.5 * BACK, 1.77 * px, 0.84 * BACK); g.stroke();
      g.fillStyle = kind === 'king' ? 'rgba(255,70,90,.5)' : 'rgba(255,120,190,.55)'; disc(g, 1.1 * px, 0.5 * BACK, 40, 34);
    }
    g.fillStyle = '#fff'; g.fillRect(0, BACK + 2, TW, TH - BACK); g.strokeStyle = 'rgba(40,20,70,.24)'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(8 + i * 29, BACK + 4); g.lineTo(8 + i * 29, TH); g.stroke(); }
    return texOf(c);
  };

  // Cut faces, one cell of 512 each: eel, king, rainbow; the fourth cell holds the skin round the rim, a band per kind.
  const cutTex = () => {
    const N = 512, c = canvasOf(N * 2, N * 2), g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
    const cell = (i, fn) => { g.save(); g.translate((i & 1) * N, (i >> 1) * N); g.beginPath(); g.rect(0, 0, N, N); g.clip(); g.translate(N / 2, N / 2); fn(); g.restore(); }, circ = (r, f) => { g.fillStyle = f; disc(g, 0, 0, r); };
    cell(0, () => { // a pale fish cake with a violet swirl
      g.fillStyle = '#6a3fd0'; g.fillRect(-256, -256, N, N); circ(246, '#6a3fd0'); g.fillStyle = '#ffc91f'; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 250, i / 14 * TAU, (i + 0.5) / 14 * TAU); g.fill(); }
      circ(221, '#ffffff'); circ(207, '#fff3cf'); g.strokeStyle = '#ffd98a'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 186, 0, TAU); g.stroke();
      const spiral = (w, cl) => { g.strokeStyle = cl; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * TAU * 2.15 - 0.6, r = 10 + t * 142 + 6 * sin(a * 7); g.lineTo(cos(a) * r, sin(a) * r); } g.stroke(); }; spiral(54, '#ffe0ef'); spiral(36, '#a65cf0'); spiral(13, '#d3a4ff');
    });
    cell(1, () => { // salmon: four fields of bowed white lines round the spine
      circ(262, '#e83c3a'); g.fillStyle = '#e83c3a'; g.fillRect(-256, -256, N, N); circ(228, '#ffffff'); circ(214, '#ffd9c4'); g.save(); g.beginPath(); g.arc(0, 0, 208, 0, TAU); g.clip(); const gr = g.createRadialGradient(0, 0, 20, 0, 0, 210); gr.addColorStop(0, '#ff5a24'); gr.addColorStop(0.55, '#ff7a3c'); gr.addColorStop(1, '#ff9a63'); g.fillStyle = gr; g.fillRect(-256, -256, N, N);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let n = 1; n < 5; n++) { g.strokeStyle = '#ffeedd'; g.lineWidth = 17 - n * 1.6; g.beginPath(); g.ellipse(sx * 112, sy * (sy < 0 ? 84 : 98), n * 40, n * 37, 0, sx > 0 ? -PI / 2 : PI / 2, sx > 0 ? PI / 2 : PI * 1.5); g.stroke(); }
      g.strokeStyle = '#ffeedd'; g.lineWidth = 17; g.beginPath(); g.moveTo(0, -210); g.lineTo(0, 210); g.moveTo(-210, 8); g.quadraticCurveTo(0, -24, 210, 8); g.stroke(); g.restore(); circ(58, '#ff5a24'); circ(44, '#fffaf0'); circ(19, '#f0c3a8');
    });
    cell(2, () => { // rings in every colour round a star
      g.fillStyle = '#ffc021'; g.fillRect(-256, -256, N, N); circ(262, '#ffc021'); circ(230, '#ffffff'); const R = ['#ff5a7e', '#ff9a3d', '#ffdf4d', '#4fdc9a', '#43b8ff', '#9a72ff']; R.forEach((q, i) => { circ(216 - i * 25, q); circ(216 - i * 25 - 19, '#ffffff'); }); circ(76, '#fff4d2');
      g.fillStyle = '#ffb81f'; g.strokeStyle = '#ffb81f'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - PI / 2, r = i & 1 ? 25 : 54; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fill(); g.stroke();
    });
    cell(3, () => { g.translate(-N / 2, -N / 2); const H = N / 3; for (let x = 0; x < 14; x++) { g.fillStyle = x & 1 ? '#6a3fd0' : '#ffc91f'; g.fillRect(x * N / 14, 0, N / 14 + 1, H); } let q = g.createLinearGradient(0, 0, N, 0); [[0, '#e83c3a'], [0.3, '#ff7a50'], [0.5, '#fff0df'], [0.7, '#ff7a50'], [1, '#e83c3a']].forEach(s => q.addColorStop(...s)); g.fillStyle = q; g.fillRect(0, H, N, H);
      q = g.createLinearGradient(0, 0, N, 0); ['#ff6f91', '#ffb84d', '#fff06a', '#5fe0a5', '#58c0ff', '#b08cff', '#ff6f91'].forEach((s, i) => q.addColorStop(i / 6, s)); g.fillStyle = q; g.fillRect(0, H * 2, N, H); });
    return texOf(c);
  };

  /* ---------- The giant: one mesh ----------
     aPart: 0 skin and what is fixed to it, 1 eyeball, 2 iris and pupil, 3 spark in the eye, 4 lid, 5 brow, 6 lips, 7 inside of the mouth, 8 teeth, 9 side fins, 10 the belt the hook holds on to.
     aM: what a part turns about; for the mouth its place on the outline. */
  const giantGeo = kind => {
    const D = V.kinds[kind], H = SH[kind], L = D.len, r = D.r, k = new Kit(true), M = [], zt = -L / 2 + H.fin, zf = L / 2 - H.c, side = PI / 2;
    const add = (geo, c, t = {}, part = 0, m = null) => { const n = k.pos.length / 3; k.add(geo, c, { ao: 0, uv: WHITE, ...t, part }); for (let i = n; i < k.pos.length / 3; i++) if (m) M.push(m[0], m[1], m[2]); else M.push(0, 0, 0); };
    { // body
      const zs = [], N = 30, pos = [], uv = [], idx = []; for (let i = 0, n = Math.round((zf - zt) / 0.24); i < n; i++) zs.push(lerp(zt, zf, i / n)); for (let i = 0; i <= 10; i++) { const q = pow(1 - i / 10, 0.9); zs.push(zf + H.c * pow(1 - pow(q, H.pw), 1 / H.pw)); }
      zs.forEach((z, i) => { const R = i === zs.length - 1 ? 0.01 : max(0.02, i < zs.length - 11 ? radius(kind, z) : H.capR * pow(1 - (i - zs.length + 11) / 10, 0.9)), y = midY(kind, z); for (let j = 0; j < N; j++) { const a = j / N * TAU; pos.push(sin(a) * R, y + cos(a) * R, z); uv.push(clamp((L / 2 - z) / (L - H.fin), 0.002, 0.998), 1 - (1 - abs(a - PI) / PI) * (BACK - 3) / TH - 0.003); } });
      for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; idx.push(a, a + N, b, b, a + N, b + N); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); add(g, 0xffffff, { uv: (u, v) => [u, v], ao: 0.12 });
    }
    // Fins: outlines have x = toward the tail, y = up, painted from a to b
    const fin = (draw, t, a, b, thick, part, m, tip = 0.45) => { const e = plate(draw, thick, 0.045, 6); e.computeBoundingBox(); const B = e.boundingBox, w = B.max.x - B.min.x, h = B.max.y - B.min.y, A = col(a), Z = col(b), cy = t.mid || 0; add(e, (c, x, y) => c.copy(A).lerp(Z, ss(tip, 1, t.out ? (x - B.min.x) / w : max(abs(y - cy) / max(B.max.y - cy, cy - B.min.y), (x - B.min.x) / w * 0.8))), { ...t, uv: (u, v, x, y) => t.out ? FIN_UV((y - B.min.y) / h, (x - B.min.x) / w) : FIN_UV((x - B.min.x) / w, (y - B.min.y) / h) }, part, m); };
    const top = z => midY(kind, z) + radius(kind, z), E = H.eye, er = H.er;
    if (kind === 'eel') { // one frilled ribbon along the whole back, round the tail and under it
      const n = 120, pos = [], idx = [], cs = [], a = col(0xff4f9a), b = col(0xffc2dc), A = [], path = []; for (let i = 0; i <= n; i++) { const t = i / n; if (t < 0.72) { const z = lerp(L / 2 - 2.35, zt + 0.05, t / 0.72); path.push([z, midY(kind, z) + radius(kind, z) * 0.94, 0, 1]); } else if (t < 0.8) { const q = (t - 0.72) / 0.08 * PI; path.push([zt + 0.05 - sin(q) * 0.06, cos(q) * 0.1, -sin(q), cos(q)]); } else { const z = lerp(zt + 0.05, zt + 3.2, (t - 0.8) / 0.2); path.push([z, -radius(kind, z) * 0.94, 0, -1]); } }
      path.forEach(([z, y, nz, ny], i) => { const t = i / n, h = 0.56 * ss(0, 0.06, t) * (t > 0.86 ? 1 - ss(0.86, 1, t) : 1) * (0.86 + 0.14 * sin(i * 0.78)), f = sin(i * 0.78 + 1.2) * 0.075 - 0.05; for (let j = 0; j < 3; j++) { const q = j / 2; A.push([f * q * q, y + ny * h * q, z + nz * h * q]); cs.push(q); } });
      for (const s of [0, 1]) { const o = pos.length / 3; A.forEach(p => pos.push(p[0] + (s ? -0.02 : 0.02), p[1], p[2])); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const q = o + i * 3 + j; s ? idx.push(q, q + 3, q + 1, q + 1, q + 3, q + 4) : idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); let v = 0; add(g, c => { c.copy(a).lerp(b, pow(cs[v++ % cs.length], 1.6)); });
      // leaf-shaped nostrils, a goatee of three barbels, two proud teeth
      for (const s of [-1, 1]) { fin(q => { q.moveTo(0, -0.05); q.bezierCurveTo(-0.24, 0.12, -0.2, 0.42, 0.02, 0.56); q.bezierCurveTo(0.2, 0.4, 0.22, 0.12, 0, -0.05); }, { p: [s * 0.24, 0.34, L / 2 - 0.3], r: [0.5, s * 0.5, -s * 0.42] }, 0xff4f9a, 0xffd0e4, 0.05, 0, null, 0.2); add(ball(0.055, 7, 6), 0x43208f, { p: [s * 0.22, 0.33, L / 2 - 0.2], s: [1.2, 0.7, 1] });
        add(rbox(0.2, 0.26, 0.09, 0.04), 0xfffdf2, { p: [s * 0.012, -0.13, 0.07] }, 8, [s * 0.115, 0, 0]); }
      for (const s of [-1, 0, 1]) add(tube([[s * 0.14, -0.6, L / 2 - 0.42], [s * 0.2, -0.84, L / 2 - 0.3], [s * 0.26, -0.98, L / 2 - 0.36 - abs(s) * 0.05]], 0.05, 6, 5), 0xff4f9a);
      for (const s of [-1, 1]) fin(q => { q.moveTo(-0.1, 0.02); q.bezierCurveTo(0.2, -0.3, 0.7, -0.24, 0.86, 0.12); q.bezierCurveTo(0.7, 0.42, 0.3, 0.6, -0.1, 0.46); }, { p: [s * r * 0.9, -0.16, L / 2 - 2.5], r: [-PI / 2, 0, -s * 0.35], o: 'ZXY', s: [s, 1, 1], out: true }, 0xff4f9a, 0xffc2dc, 0.06, 9, [s * r * 0.9, -0.16, L / 2 - 2.5]);
    } else {
      const king = kind === 'king', a = king ? 0xff5d33 : 0xff7ab8, b = king ? 0xffc93a : 0xffd84a, ty = 0;
      fin(s => { const w = H.fin + 0.55, q = king ? 1.12 : 1.22; s.moveTo(-0.25, 0.28); s.bezierCurveTo(w * 0.35, 0.34, w * 0.5, q * 0.86, w * 0.98, q); s.bezierCurveTo(w * 0.9, q * 0.6, w * 0.74, 0.24, w * 0.76, 0); s.bezierCurveTo(w * 0.74, -0.24, w * 0.9, -q * 0.6, w * 0.98, -q); s.bezierCurveTo(w * 0.5, -q * 0.86, w * 0.35, -0.34, -0.25, -0.28); }, { p: [0, ty, zt + 0.55], r: [0, side, 0] }, a, b, 0.14, 0, null, 0.4);
      const zD = 0.2; fin(s => { s.moveTo(-1.0, -0.22); s.bezierCurveTo(-0.9, 0.3, -0.72, 0.62, -0.5, 0.7); for (let i = 0; i < 4; i++) { const x = -0.5 + i * 0.42; s.quadraticCurveTo(x + 0.16, 0.38 - i * 0.05, x + 0.42, 0.62 - i * 0.1); } s.quadraticCurveTo(1.0, 0.02, 1.05, -0.22); }, { p: [0, top(zD) - 0.02, zD], r: [0, side, 0] }, a, b, 0.12, 0, null, 0.35);
      fin(s => { s.moveTo(-0.3, -0.12); s.quadraticCurveTo(0.05, 0.36, 0.5, 0.38); s.quadraticCurveTo(0.34, 0.1, 0.4, -0.12); }, { p: [0, top(-2.2) - 0.03, -2.2], r: [0, side + 0.06, 0.12] }, a, b, 0.1);
      for (const s of [-1, 1]) { const q = [s * r * 0.92, -0.42, L / 2 - 2.35], w = king ? 1 : 1.18; fin(e => { e.moveTo(-0.12, 0); e.bezierCurveTo(0.25, -0.42 * w, 0.95 * w, -0.3, 1.12 * w, 0.2 * w); e.bezierCurveTo(0.9 * w, 0.3, 0.86, 0.5, 0.72, 0.62); e.bezierCurveTo(0.6, 0.55, 0.4, 0.78, -0.12, 0.62); }, { p: q, r: [-PI / 2, 0, -s * 0.5], o: 'ZXY', s: [s, 1, 1], out: true }, a, b, 0.09, 9, q); }
      const ct = L / 2 - 1.22, cy = top(ct); if (king) { // the crown: a ring of fin rays with golden points
        const n = 50, pos = [], idx = [], cs = [], p1 = col(0xff7a2a), p2 = col(0xffcf33), P5 = 5; for (const w of [1, 0.82]) for (let i = 0; i <= n; i++) { const t = i / n * TAU, e = 1 - abs(((i / n * P5) % 1) * 2 - 1), h = 0.2 + 0.4 * pow(e, 1.5); for (let j = 0; j < 3; j++) { const q = j / 2, R = (0.37 + 0.15 * h * q * 1.6) * w; pos.push(sin(t) * R, -0.12 + (h + 0.12) * q, cos(t) * R); cs.push(q * (0.4 + 0.6 * e)); } }
        for (const [o, f] of [[0, 0], [(n + 1) * 3, 1]]) for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const q = o + i * 3 + j; f ? idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3) : idx.push(q, q + 3, q + 1, q + 1, q + 3, q + 4); } for (let i = 0; i < n; i++) { const q = i * 3 + 2, w = q + (n + 1) * 3; idx.push(q, q + 3, w, w, q + 3, w + 3); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); let v = 0; const at = { p: [0, cy, ct], r: [0.12, 0, 0] }; add(g, c => { c.copy(p1).lerp(p2, ss(0.1, 0.6, cs[v++ % cs.length])); }, at);
        for (let i = 0; i < P5; i++) { const t = (i + 0.5) / P5 * TAU, R = 0.51; add(ball(0.075, 8, 6), 0xff3f5e, { p: [sin(t) * R, cy + 0.62 + cos(t) * -0.06, ct + cos(t) * R + 0.07] }); } add(ring(0.38, 0.06, 6, 24), 0xffb81f, { p: [0, cy - 0.02, ct], r: [PI / 2 + 0.12, 0, 0] });
      } else { // a fan of petals, every one in its own colour, and a gold star
        const cs = [0xff5a7e, 0xffa03d, 0xffe04d, 0x4fdc9a, 0x9a72ff]; for (let i = 0; i < 5; i++) { const t = (i - 2) * 0.46; fin(s => { s.moveTo(-0.08, 0); s.bezierCurveTo(-0.34, 0.5, -0.24, 0.98, 0, 1.12); s.bezierCurveTo(0.24, 0.98, 0.34, 0.5, 0.08, 0); }, { p: [sin(t) * 0.1, cy - 0.16, ct - abs(i - 2) * 0.03], r: [-0.12, 0, -t] }, cs[i], 0xffffff, 0.1, 0, null, 0.35); add(ball(0.09, 8, 6), 0xffc62e, { p: [sin(t) * 1.18, cy - 0.16 + cos(t) * 1.14, ct - 0.15] }); }
        add(plate(s => { for (let i = 0; i < 10; i++) { const q = i / 10 * TAU + PI / 2, R = i & 1 ? 0.13 : 0.29; i ? s.lineTo(cos(q) * R, sin(q) * R) : s.moveTo(cos(q) * R, sin(q) * R); } }, 0.08, 0.04, 2), 0xffc21f, { p: [0, 1.24, capZ(H, zf, 0, 1.24) + 0.02], r: [-0.95, 0, 0] });
      }
      for (const s of [-1, 1]) add(ball(0.07, 7, 6), king ? 0x9c2238 : 0x8a5fd0, { p: [s * 0.17, 0.42, capZ(H, zf, 0.17, 0.42) - 0.01], s: [0.9, 0.6, 0.6] });
      if (!king) for (const s of [-1, 1]) add(rbox(0.17, 0.2, 0.09, 0.04), 0xffffff, { p: [0, -0.1, 0.05] }, 8, [s * 0.1, 0, 0]);
    }
    // Eyes. They look along f, a little up.
    for (const s of [-1, 1]) {
      const c = [s * E[0], E[1], E[2]], f = V1.set(s * 0.16, 0.5, 0.85).normalize().clone(), at = q => [c[0] + f.x * er * q, c[1] + f.y * er * q, c[2] + f.z * er * q], turn = [-Math.asin(f.y), atan2(f.x, f.z), 0], pc = at(0.86);
      add(ball(er, 18, 13), 0xffffff, { p: c }, 1, [s, 0, 0]);
      add(ball(er * 0.62, 16, 7), H.iris, { p: at(0.72), r: turn, o: 'YXZ', s: [1, 1, 0.5] }, 2, pc); add(ball(er * 0.44, 14, 7), 0x1b1838, { p: at(0.86), r: turn, o: 'YXZ', s: [1, 1, 0.5] }, 2, pc);
      const h = at(1.05); add(ball(er * 0.17, 8, 6), 0xffffff, { p: [h[0] + er * 0.2, h[1] + er * 0.24, h[2] - er * 0.08] }, 3, pc); add(ball(er * 0.09, 6, 5), 0xffffff, { p: [h[0] - er * 0.2, h[1] - er * 0.16, h[2] + er * 0.04] }, 3, pc);
      add(new THREE.SphereGeometry(er * 1.1, 18, 7, 0, TAU, 0, PI / 2), H.lid, { p: c }, 4, [s, 0, 0]); add(ring(er * 1.09, 0.035, 5, 22), H.brow, { p: c, r: [PI / 2, 0, 0] }, 4, [s, 0, 0]);
      if (kind === 'rainbow') for (let i = 0; i < 4; i++) { const t = 0.35 + i * 0.36, q = s > 0 ? t : PI - t; add(caps(0.03, 0.17, 2, 5), 0x4a2a7c, { p: [c[0] + cos(q) * er * 1.24, c[1], c[2] + sin(q) * er * 1.24], r: [PI / 2 - 0.5, 0, PI / 2 - q], o: 'YXZ' }, 4, [s, 0, 0]); }
      const bc = [c[0] + s * 0.03, c[1] + er * 1.18, c[2] - er * 0.18]; add(caps(kind === 'eel' ? 0.09 : 0.075, er * 0.95, 3, 8), H.brow, { p: bc, r: [0, -s * 0.25, PI / 2] }, 5, bc);
    }
    // Mouth: lips round an outline that the shader shapes, and the dark inside with a tongue
    { const n = 32, m = 8, o = k.pos.length / 3, R = H.m[3], put = (p, q, c, part, a) => { k.pos.push(...p); k.nor.push(...q); k.col.push(c.r, c.g, c.b); k.uv.push(...WHITE); k.part.push(part); M.push(...a); }, lip = col(H.lip), lip2 = col(mix(H.lip, 0xffffff, 0.5)), c = new THREE.Color();
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i / n * TAU, b = j / m * TAU, q = [cos(a) * cos(b), sin(a) * cos(b), sin(b)]; put([q[0] * R, q[1] * R * (sin(a) < 0 ? 1.25 : 1), q[2] * R], q, c.copy(lip).lerp(lip2, max(0, sin(b)) * 0.5), 6, [a, 0, 1]); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * m + j, b = o + i * m + (j + 1) % m, d = o + (i + 1) % n * m + j, e = o + (i + 1) % n * m + (j + 1) % m; k.idx.push(a, d, b, b, d, e); }
      const o2 = k.pos.length / 3, dk = col(0x5b1636), tg = col(0xff6b7f); for (let j = 0; j <= 4; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, q = 1 - j / 4; put([0, 0, 0.035], [0, 0.3, 0.95], c.copy(dk).lerp(tg, ss(0.16, 0.42, -sin(a) * q)), 7, [a, 0, q]); }
      for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const a = o2 + j * n + i, b = o2 + j * n + (i + 1) % n; k.idx.push(a, b, a + n, b, b + n, a + n); } }
    add(ring(r * 1.03, 0.085, 6, 34), 0xf3d9a8, { s: [1, 1, 1.5] }, 10); add(ring(r * 1.03, 0.085, 6, 34), 0xe2b87c, { p: [0, 0, 0.17], s: [1, 1, 1.2] }, 10);
    const g = k.geometry({ uv: true }); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); return g;
  };
  const giantPars = `attribute float aPart; attribute vec3 aM; varying float vZ; varying float vP;
    uniform float uLen, uBend, uWave, uWK, uPh, uHeave, uCut, uFold, uEye, uPup, uLidL, uLidR, uLidT, uBrow, uBrowT, uFlap, uBelt, uWob, uPw; uniform vec2 uLook; uniform vec3 uEyeC, uMo; uniform vec4 uCap; uniform vec2 uCapY;
    float capZ(vec2 p){ return uCap.y + uCap.z*pow(1.-pow(min(.98, length(p)/uCap.x), uPw), 1./uPw); }
    void spin(inout vec2 v, float a){ float c = cos(a), s = sin(a); v = vec2(v.x*c-v.y*s, v.x*s+v.y*c); }`;
  const giantMain = `vec3 nn = normal; vP = aPart; { float sd = aM.x < 0. ? -1. : 1.; vec3 E = vec3(uEyeC.x*sd, uEyeC.yz), d = transformed-E;
    if (aPart > .5 && aPart < 1.5) transformed = E+d*uEye;
    else if (aPart > 1.5 && aPart < 3.5) { float k = aPart < 2.5 ? 1. : .4; if (aPart < 2.5) d = (aM-E)*(1.+.24*(1.-uPup))+(transformed-aM)*uPup; spin(d.yz, -uLook.y*k); spin(d.zx, uLook.x*k); spin(nn.yz, -uLook.y*k); spin(nn.zx, uLook.x*k); transformed = E+d*uEye; }
    else if (aPart > 3.5 && aPart < 4.5) { float a = sd < 0. ? uLidL : uLidR; spin(d.yz, a); spin(nn.yz, a); spin(d.xy, sd*uLidT); spin(nn.xy, sd*uLidT); transformed = E+d*uEye; }
    else if (aPart > 4.5 && aPart < 5.5) { d = transformed-aM; spin(d.xy, sd*uBrowT); spin(nn.xy, sd*uBrowT); transformed = aM+d+vec3(0., uBrow, -uBrow*.3); }
    else if (aPart > 5.5 && aPart < 7.5) { vec2 q = vec2(cos(aM.x), sin(aM.x))*aM.z, m = vec2(q.x*uMo.z, q.y*uMo.x+uMo.y*(q.x*q.x-.4)+uCapY.x); transformed += vec3(m.x, m.y+uCapY.y, capZ(m)); }
    else if (aPart > 7.5 && aPart < 8.5) { float t = aM.x/uMo.z; vec2 m = vec2(aM.x, uMo.x*.8+uMo.y*(t*t-.4)+uCapY.x); transformed += vec3(m.x, m.y+uCapY.y, capZ(m)); }
    else if (aPart > 8.5 && aPart < 9.5) { d = transformed-aM; spin(d.xy, sd*uFlap); spin(nn.xy, sd*uFlap); transformed = aM+d; }
    else if (aPart > 9.5) transformed.xy *= uBelt;
    float z = transformed.z, lim = mix(9., mix(1.5, 4., smoothstep(0., 1.4, z-uCut)), uFold), q = length(transformed.xy); if (q > lim) transformed.xy *= lim/q;
    float s = z/uLen, am = uWave*mix(1., .22, smoothstep(-.5, .45, s)), ph = z*uWK+uPh; vZ = z; transformed.xy *= 1.+uWob*sin(z*2.4-uPh);
    transformed.x += am*sin(ph)+uBend*uLen*(s*s-.04); transformed.y += uHeave*am*sin(ph*.8+1.); nn.z -= nn.x*(am*uWK*cos(ph)+2.*uBend*s); }`;
  const giants = {}, makeGiant = kind => { // everything of one kind; the canvas and the mesh are made once
    const D = V.kinds[kind], H = SH[kind], f = v => ({ value: v }), u = { uLen: f(D.len), uBend: f(0), uWave: f(0), uWK: f(kind === 'eel' ? 1.15 : 0.62), uPh: f(0), uHeave: f(0), uCut: f(-99), uFold: f(0), uEye: f(1), uPup: f(1), uLidL: f(-1.3), uLidR: f(-1.3), uLidT: f(0), uBrow: f(0), uBrowT: f(0), uFlap: f(0), uBelt: f(0), uWob: f(0), uPw: f(H.pw),
      uLook: f(new THREE.Vector2()), uEyeC: f(new THREE.Vector3(...H.eye)), uMo: f(new THREE.Vector3(0.1, 0, 0.5)), uCap: f(new THREE.Vector4(H.capR, D.len / 2 - H.c, H.c, 0)), uCapY: f(new THREE.Vector2(H.m[0], H.capY)), uRim: U.rim, uGloss: f(0.34), uGlow: f(0), uRb: f(kind === 'rainbow' ? 1 : 0), uT: U.time, uTrue, uNight };
    const mat = patch(new THREE.MeshPhongMaterial({ vertexColors: true, map: skinTex(kind), specular: 0x555555, shininess: 55 }), 'g-giant', { uni: u, vPars: giantPars, vMain: giantMain + ' vNormal = normalize(normalMatrix*nn);', fPars: glossP + 'varying float vZ; varying float vP; uniform float uCut, uGlow, uRb, uT, uTrue, uNight;', fCut: 'if (vZ < uCut) discard;',
      fColor: 'if (uRb > .5 && vP < .5 && vUv.y > .14) { float h = vZ*.17-uT*.13+vUv.y*.9; vec3 rb = pow(.62+.38*cos(6.2832*(h+vec3(0.,.33,.67))), vec3(1.5)); diffuseColor.rgb *= mix(rb, vec3(1.), .55*smoothstep(.45,.16,vUv.y)); }',
      fOut: 'vec3 lm = vec3(.3,.59,.11); float lu = dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse, lm)/max(dot(diffuseColor.rgb, lm), .03); outgoingLight += (diffuseColor.rgb*lu*1.12-reflectedLight.directDiffuse-reflectedLight.indirectDiffuse)*uTrue+diffuseColor.rgb*uNight*.16;' + RIM + GLOSS + ' if (uRb > .5) outgoingLight += diffuseColor.rgb*smoothstep(.86,1.,sin(vZ*1.7+vUv.y*5.-uT*3.1))*.4; outgoingLight = mix(outgoingLight, vec3(1.,.13,.08), uGlow*(.34+.6*pow(1.-saturate(dot(normalize(vViewPosition), normal)),1.6)));' });
    const m = new THREE.Mesh(giantGeo(kind), mat); m.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'g-giantd', { uni: u, vPars: giantPars, vMain: giantMain, fPars: 'varying float vZ; uniform float uCut;', fCut: 'if (vZ < uCut) discard;' });
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; m.rotation.order = 'YXZ'; BAY.add(m); return giants[kind] = { m, u, H, D };
  };

  /* ---------- Faces: eye, pupil, lids left and right, tilt of the lids, brows up, brows tilted (worried above 0, cross below), mouth open, smile, wide ---------- */
  const FACE = {
    happy: [1, 1, -1.25, -1.25, 0, 0, 0.1, 0.42, 0.5, 1], calm: [1, 1, -1.12, -1.12, 0, 0, 0.05, 0.16, 0.42, 0.9], surprised: [1.16, 0.62, -1.7, -1.7, 0, 0.24, 0.15, 1.05, 0, 0.62], alarm: [1.3, 0.42, -1.8, -1.8, 0, 0.3, 0.5, 0.75, -0.5, 0.9],
    worried: [1.08, 0.72, -1.35, -1.35, 0, 0.16, 0.62, 0.3, -0.8, 0.72], resigned: [0.97, 0.95, -0.42, -0.42, -0.08, -0.05, 0.3, 0.16, -0.32, 0.7], wink: [1.02, 1, -1.25, 0.75, 0, 0.1, 0.05, 0.5, 0.85, 1.05],
    fight: [1.14, 0.62, -0.75, -0.75, 0.42, -0.06, -0.55, 1.15, -0.35, 1.12], grumpy: [1, 0.85, -0.52, -0.52, 0.36, -0.1, -0.5, 0.16, -0.95, 0.76], smug: [1, 1, -0.55, -0.55, 0, 0.1, -0.12, 0.3, 0.95, 1.1], dizzy: [1.1, 0.55, -1.5, -0.7, 0, 0.12, 0.4, 0.65, -0.2, 0.8] };
  const now = new F32(10), look = { x: 0, y: 0 }; let blink = 2;

  /* ---------- Price tag: a board on a pole with a suction cup. Upper half of its picture: the price. Lower half: the warning. ---------- */
  const tagC = canvasOf(512, 512), tagT = texOf(tagC); let tagText = '', tag = null;
  const paintTag = (text, gold) => {
    if (tagText === text + gold) return; tagText = text + gold; const g = tagC.getContext('2d'); g.clearRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const fit = (t, x, y, w, h, fill, line, lw) => { let s = h; do { g.font = '400 ' + s + 'px ' + FONT; s -= 6; } while (g.measureText(t).width > w && s > 30); if (lw) { g.strokeStyle = line; g.lineWidth = lw; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y); };
    const back = (y, a, b, line) => { g.fillStyle = line; g.fillRect(0, y, 512, 256); const q = g.createLinearGradient(0, y, 0, y + 256); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; rr(g, 15, y + 15, 482, 226, 30); g.fill(); };
    if (gold) { back(0, '#fff2a8', '#ffb21f', '#e0453f'); g.fillStyle = '#e0453f'; rr(g, 96, 15, 320, 62, 20); g.fill(); fit('JACKPOT', 256, 49, 300, 56, '#fff', '', 0); fit(text, 256, 158, 440, 156, '#7a2a1a', '#fffbe0', 20); for (const x of [54, 458]) { g.fillStyle = '#e0453f'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - PI / 2, r = i & 1 ? 12 : 28; g.lineTo(x + cos(a) * r, 54 + sin(a) * r); } g.fill(); } }
    else { back(0, '#ffffff', '#ffeccb', '#24405f'); g.save(); g.translate(92, 128); g.rotate(-0.08); g.fillStyle = '#14765f'; rr(g, -58, -40, 116, 80, 14); g.fill(); g.fillStyle = '#58d3a5'; rr(g, -50, -32, 100, 64, 10); g.fill(); g.fillStyle = '#d5fbe8'; disc(g, 0, 0, 25); g.fillStyle = '#14765f'; disc(g, -3, 0, 14, 9); poly(g, 8, 0, 21, -9, 18, 0, 21, 9); g.fill(); g.restore(); fit(text, 322, 134, 326, 176, '#1d3a5c', '', 0); }
    back(256, '#ff5a45', '#d81f3a', '#ffffff'); fit('LET GO!', 256, 390, 440, 170, '#fff', '#8c1028', 18); tagT.needsUpdate = true;
  };
  const makeTag = () => {
    const k = new Kit(), W = 2.75, Hh = 1.36, edge = [0.006, 0.75], w = plate(s => { const x = W / 2, y = Hh / 2, r = 0.26; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); }, 0.07, 0.035, 5);
    k.at([0, 1.92, 0], [-0.52, 0, 0], 1, () => k.add(w, 0xffffff, { ao: 0, uv: (u, v, x, y, z, nx, ny, nz) => nz > 0.5 ? [0.5 + x / (W + 0.07), 0.75 + y / (Hh + 0.07) * 0.5] : edge }));
    const wood = [0.5, 0.94], q = (geo, c, t) => k.add(geo, c, { ao: 0.1, uv: wood, ...t }); q(cyl(0.065, 0.075, 1.6, 8), 0xb8794d, { p: [0, 0.86, -0.1] }); q(lathe([[0.4, 0], [0.4, 0.05], [0.24, 0.13], [0.14, 0.26], [0.11, 0.34], [0, 0.34]], 16), 0xe2453f, { p: [0, -0.02, -0.1] }); q(ball(0.1, 8, 6), 0xffc233, { p: [0, 0.36, -0.1] });
    tag = new THREE.Mesh(k.geometry({ uv: true }), patch(new THREE.MeshLambertMaterial({ vertexColors: true, map: tagT, emissive: 0xffffff, emissiveMap: tagT, emissiveIntensity: 0.14 }), 'g-tag', { uni: { uRim: U.rim }, fPars: rimP, fOut: RIM })); tag.castShadow = true; tag.frustumCulled = false; tag.visible = false; BAY.add(tag);
  };

  /* ---------- The ring: a ship's wheel of whale bone and brass, ice skates for blades, between two ribs ---------- */
  const horn = (pts, r, seg = 26, n = 9) => { // a tube whose thickness follows r(t)
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), fr = cv.computeFrenetFrames(seg, false), pos = [], idx = []; for (let i = 0; i <= seg; i++) { const p = cv.getPointAt(i / seg), R = r(i / seg); for (let j = 0; j < n; j++) { const a = j / n * TAU, c = cos(a) * R, s = sin(a) * R, N = fr.normals[i], B = fr.binormals[i]; pos.push(p.x + N.x * c + B.x * s, p.y + N.y * c + B.y * s, p.z + N.z * c + B.z * s); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const BONE = 0xfff1d8, BONE2 = 0xe9cfa6, BRASS = 0xffc043, BRASS2 = 0xd98f22, STEEL = 0xe6f0fb;
  const wheelGeo = fine => { // part 1 gets hot
    const k = new Kit(true), n = 8, seg = 64, a = col(0xc4663f), b = col(0x8f3f2c), W = 0.4, prof = [[1.66, -W / 2], [1.97, -W / 2], [2.05, -W / 4], [2.05, W / 4], [1.97, W / 2], [1.66, W / 2], [1.66, -W / 2]];
    { const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), seg); k.add(g, (c, x, y, z) => { const t = ((atan2(z, x) / TAU * n + n) % 1), w = 0.5 + 0.5 * sin(t * 40 + sin(t * 9) * 2); c.copy(a).lerp(b, w * 0.55 + (hypot(x, z) < 1.7 ? 0.4 : 0)); }, { r: [PI / 2, 0, 0], ao: 0 }); for (const z of [-1, 1]) { k.add(ring(1.665, 0.05, 6, seg), STEEL, { p: [0, 0, z * W / 2], ao: 0, part: 1 }); k.add(ring(2.0, 0.04, 5, seg), BRASS, { p: [0, 0, z * W / 2], ao: 0 }); } }
    k.add(new THREE.LatheGeometry([[1.645, -0.17], [1.61, -0.1], [1.61, 0.1], [1.645, 0.17]].map(p => new THREE.Vector2(p[0], p[1])), seg), STEEL, { r: [PI / 2, 0, 0], ao: 0, part: 1 }); // the inner band of steel (seen from inside)
    { const g = new THREE.CylinderGeometry(1.63, 1.63, 0.36, seg, 1, true), I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } const N = g.attributes.normal.array; for (let i = 0; i < N.length; i++) N[i] = -N[i]; k.add(g, 0xc3d2e6, { r: [PI / 2, 0, 0], ao: 0, part: 1 }); }
    for (let i = 0; i < n; i++) k.at([0, 0, 0], [0, 0, i / n * TAU], 1, () => { // brass joints and the handles of a ship's wheel
      k.add(rbox(0.5, 0.26, W + 0.1, 0.06), BRASS, { p: [1.86, 0, 0], ao: 0 }); k.add(ball(0.055, 7, 5), BRASS2, { p: [1.86, 0, W / 2 + 0.05], ao: 0 }); k.add(lathe([[0.075, 0], [0.085, 0.04], [0.05, 0.1], [0.095, 0.2], [0.085, 0.3], [0, 0.35]], 9), i & 1 ? BONE : BRASS, { p: [2.08, 0, 0], r: [0, 0, -PI / 2], ao: 0 }); });
    const m = fine ? 14 : 6; for (let i = 0; i < m; i++) k.at([0, 0, 0], [0, 0, (i + 0.35) / m * TAU], 1, () => { // a skate, sharp side to the middle, its curled toe leading
      const l = fine ? 0.62 : 1.05, h = fine ? 0.3 : 0.44, t = fine ? 0.035 : 0.07, z = (i & 1 ? 1 : -1) * (fine ? 0.045 : 0.03);
      k.at([1.63, 0, z], [0, 0, fine ? 0.5 : 0.36], 1, () => { k.add(plate(s => { s.moveTo(-h, -l * 0.5); s.quadraticCurveTo(-h * 1.12, 0, -h, l * 0.46); s.bezierCurveTo(-h, l * 0.72, -h * 0.5, l * 0.8, -h * 0.34, l * 0.6); s.bezierCurveTo(-h * 0.5, l * 0.62, -h * 0.68, l * 0.6, -h * 0.68, l * 0.4); s.lineTo(-h * 0.68, -l * 0.42); s.quadraticCurveTo(-h * 0.8, -l * 0.52, -h, -l * 0.5); }, t, 0.014, 6), STEEL, { ao: 0, part: 1 });
        for (const y of [-0.24, 0.24]) k.add(rbox(h * 0.8, l * 0.13, t * 1.5, 0.02), fine ? BRASS : 0xe8503f, { p: [-h * 0.34, y * l, 0], ao: 0 }); }); });
    return k.geometry();
  };
  const frameKit = P => { const k = new Kit(), a = col(BONE), b = col(BONE2), sn = col(P.snow);
    for (const front of [0, 1]) for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 8; i++) { const t = front ? lerp(-0.62, 0.42, i / 8) : lerp(-0.62, 1.68, i / 8), q = front ? 2.42 + 0.3 * pow(i / 8, 2) : 2.5; pts.push([s * cos(t) * q, RY + sin(t) * (q + 0.04) + (!front && i === 8 ? 0.3 : 0), front ? 0.42 : -0.46]); } k.add(horn(pts, front ? t => lerp(0.24, 0.05, pow(t, 1.5)) : t => lerp(0.32, 0.1, pow(t, 1.3)), front ? 14 : 28, 10), (c, x, y) => c.copy(b).lerp(a, ss(0.2, 1.6, y) * (0.82 + 0.18 * sin(y * 13 + x * 3))), { ao: 0.1 }); }
    for (const s of [-1, 1]) { k.at([s * 2.28, 0, 0], [0, 0, 0], 1, () => { k.add(rbox(0.86, 0.62, 1.5, 0.1), P.wood, { p: [0, 0.24, 0], ao: 0.3 }); for (const z of [-0.5, 0.5]) k.add(rbox(0.92, 0.68, 0.16, 0.05), BRASS, { p: [0, 0.24, z], ao: 0.1 }); k.add(rbox(0.8, 0.15, 1.42, 0.07), sn.getHex(), { p: [0.01, 0.6, 0], ao: 0 }); });
      k.add(cyl(0.2, 0.2, 0.5, 14), BRASS2, { p: [s * cos(0.62) * 2.27, RY + sin(0.62) * 2.27, 0], r: [PI / 2, 0, 0], ao: 0 }); k.add(rbox(0.14, 0.14, 0.86, 0.04), BRASS, { p: [s * cos(0.62) * 2.36, RY + sin(0.62) * 2.36, 0], ao: 0 }); } // rollers that hold the wheel
    k.add(rbox(0.46, 0.4, 0.62, 0.1), BRASS, { p: [0, RY + 2.56, -0.46], ao: 0.1 }); // on top a little brass fish that shows the wind
    k.at([0, RY + 3.14, -0.46], [0, -0.35, 0], 1, () => { k.add(cyl(0.04, 0.05, 0.42, 6), BRASS2, { p: [0, -0.24, 0], ao: 0 }); k.add(ball(0.24, 12, 8), BRASS, { p: [-0.06, 0.06, 0], s: [1.45, 0.85, 0.5], ao: 0.1 }); k.add(plate(s => { s.moveTo(0, 0); s.lineTo(0.36, 0.25); s.quadraticCurveTo(0.24, 0, 0.36, -0.25); }, 0.07, 0.03, 3), BRASS, { p: [0.18, 0.06, 0], ao: 0 }); k.add(ball(0.04, 6, 5), 0x3a2430, { p: [-0.26, 0.1, 0.1], ao: 0 }); });
    return k; };
  let wheel = null, frameM = null, wheelN = -1, wheelW = 1.2, wheelM = null, wheelG = [];
  const setWheel = () => { if (!wheel) return; const n = S.built.blades ? 1 : 0; if (n === wheelN) return; wheelN = n; wheel.geometry = wheelG[n] || (wheelG[n] = wheelGeo(!!n)); };
  const makeRing = () => {
    wheelM = patch(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x666666, shininess: 60 }), 'g-ring', { uni: { uRim: U.rim, uGloss: { value: 0.4 }, uHeat }, vPars: 'attribute float aPart; varying float vP; varying vec3 vO;', vMain: 'vP = aPart; vO = position;', fPars: glossP + 'uniform float uHeat; varying float vP; varying vec3 vO;', fOut: RIM + GLOSS + ' if (vP > .5) { float h = uHeat*mix(1.15, .7, smoothstep(1.2, 1.64, length(vO.xy))); outgoingLight = mix(outgoingLight, mix(vec3(1.,.16,.02), vec3(1.,.72,.22), smoothstep(.55,1.1,h))*(1.+.25*h), smoothstep(.08,.75,h)); }' });
    wheel = new THREE.Mesh(new THREE.BufferGeometry(), wheelM); wheel.position.set(T.x, RY, T.ring); wheel.castShadow = wheel.receiveShadow = true; wheel.frustumCulled = false; BAY.add(wheel); wheelN = -1; setWheel();
  };

  /* ---------- Slices: thick round discs, all kinds in one draw call ---------- */
  const CAP = 80; let slices = null, sliceA = null, nSlice = 0; const cutR = new F32(128).fill(1), landed = Array.from({ length: 20 }, () => ({ t: 9, x: 0, y: 1.45, z: 0, k: 0, id: 0 })); let nextLand = 0;
  const sliceGeo = () => { // radius 1, height 1, y = 0 is its middle. uv: faces 0..1, rim x round, y above 2
    const n = 30, pos = [], nor = [], uv = [], idx = [], put = (r, y, a, nr, ny, u, v) => { pos.push(cos(a) * r, y, sin(a) * r); nor.push(cos(a) * nr, ny, sin(a) * nr); uv.push(u, v); return pos.length / 3 - 1; };
    for (const s of [1, -1]) { const m = put(0, 0.5 * s, 0, 0, s, 0.5, 0.5); for (let j = 0; j <= n; j++) { const a = j / n * TAU; put(0.94, 0.5 * s, a, 0.2, 0.98 * s, 0.5 + cos(a) * 0.466, 0.5 + sin(a) * 0.466 * s); } for (let j = 0; j < n; j++) s > 0 ? idx.push(m, m + j + 2, m + j + 1) : idx.push(m, m + j + 1, m + j + 2); }
    const o = pos.length / 3, prof = [[0.94, 0.5, 0.5, 0.86, 0], [1, 0.36, 0.95, 0.3, 0.2], [1, -0.36, 0.95, -0.3, 0.8], [0.94, -0.5, 0.5, -0.86, 1]]; prof.forEach(q => { for (let j = 0; j <= n; j++) put(q[0], q[1], j / n * TAU, q[2], q[3], j / n, 2 + q[4]); });
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { const a = o + i * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
  const cutPars = 'attribute vec2 aK; varying float vHot;', cutMain = 'vHot = aK.y; if (uv.y > 1.5) vUv = vec2(.5+uv.x*.5, .5-(aK.x+.15+(uv.y-2.)*.7)/6.); else vUv = vec2(mod(aK.x, 2.)*.5, aK.x > 1.5 ? 0. : .5)+uv*.5;';
  let faceM = null, faceA = null; const makeSlices = () => {
    const tex = cutTex(), mat = patch(new THREE.MeshPhongMaterial({ map: tex, specular: 0x444444, shininess: 60 }), 'g-cut', { uni: { uRim: U.rim, uGloss: { value: 0.22 }, uTrue, uNight }, vPars: cutPars, vMain: cutMain, fPars: glossP + 'uniform float uTrue, uNight; varying float vHot;', fOut: 'vec3 lm = vec3(.3,.59,.11); float lu = dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse, lm)/max(dot(diffuseColor.rgb, lm), .03); outgoingLight += (diffuseColor.rgb*lu*1.12-reflectedLight.directDiffuse-reflectedLight.indirectDiffuse)*uTrue+diffuseColor.rgb*(uNight*.2+vHot*.3);' + RIM + GLOSS });
    const g = sliceGeo(); sliceA = K.iattr(g, 'aK', CAP, 2); slices = K.bayInst(g, mat, CAP, true);
    faceM = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 34).rotateY(PI), mat, 1); faceA = K.iattr(faceM.geometry, 'aK', 1, 2); faceM.receiveShadow = true; faceM.frustumCulled = false; faceM.visible = false; BAY.add(faceM); { const q = faceM.geometry.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, 0.5 + (q.getX(i) - 0.5) * 0.965, 0.5 + (q.getY(i) - 0.5) * 0.965); }
    faceM.setMatrixAt(0, new THREE.Matrix4());
  };
  const putSlice = (x, y, z, tilt, spin, lean, r, h, kind, hot) => { if (nSlice >= CAP) return; O.position.set(x, y, z); O.rotation.set(tilt, spin, 0); O.rotation.order = 'XYZ'; if (lean) { O.rotation.set(tilt, 0, lean); O.rotation.order = 'ZXY'; O.rotateY(spin); } O.scale.set(r, h, r); O.updateMatrix(); O.matrix.toArray(slices.instanceMatrix.array, nSlice * 16); sliceA.array[nSlice * 2] = kind; sliceA.array[nSlice++ * 2 + 1] = hot; };
  K.fanSlice = (x, y, z, yaw, tilt, s, kind) => { if (slices) putSlice(x, y, z, tilt, yaw, 0, 0.5 * s, 0.17 * s, KINDS.indexOf(kind), 0); }; // a slice in a fan's paws, for cove.js; call it before giants.frame
  const topAt = (x, z) => K.coveTop ? K.coveTop(x, z) : 1.45; // where a fan holds up its paws
  const fly = dt => {
    const thick = (S.built.blades ? 0.5 : 1) * V.slice * 0.9;
    for (let i = 0; i < S.slices.length; i++) { const q = S.slices[i], t = q.t, k = KINDS.indexOf(q.kind), r0 = V.kinds[q.kind].r * cutR[q.id & 127], r = lerp(r0, min(r0, 0.92), ss(0.1, 0.75, t)), sg = q.id & 1 ? 1 : -1, y0 = LOG + V.kinds[q.kind].r, y1 = topAt(q.tx, q.tz);
      const x = lerp(q.x0, q.tx, t), z = lerp(q.z0 - 0.25, q.tz, t), y = lerp(y0, y1, t) + 4.3 * 4 * t * (1 - t) * (0.86 + (q.id % 5) * 0.07), hot = S.heat; putSlice(x, y, z, lerp(PI / 2, 0.42 + 0.12 * sin(t * 9 + q.id), ss(0, 0.3, t)), sg * t * 15 + q.id, clamp((q.tx - q.x0) * -0.035, -0.3, 0.3) * ss(0.1, 0.4, t), r, max(thick * lerp(1, 1.15, t), 0.17), k, hot * (1 - t * 0.5));
      if (hot > 0.35 && t < 0.92) for (let j = 1; j < 5; j++) { const e = t - j * 0.035; if (e < 0) break; const w = (hot - 0.25) * (1 - j / 5.5), yy = lerp(y0, y1, e) + 4.3 * 4 * e * (1 - e) * (0.86 + (q.id % 5) * 0.07); board(j & 1 ? 8 : 28, lerp(q.x0, q.tx, e), yy, lerp(q.z0 - 0.25, q.tz, e), r * (j & 1 ? 2.3 : 1.35) * (1 - j * 0.13), (q.id + j) * 1.3, 1, -0.4, 1, j & 1 ? 0.55 : 0.85, j & 1 ? 0.16 : 0.6, w * (j & 1 ? 0.6 : 0.85)); } }
    for (const q of landed) { if (q.t > 0.2) continue; q.t += dt; const e = min(1, q.t / 0.2); putSlice(q.x, q.y + 0.25 * sin(e * PI), q.z, 0.42 * (1 - e), q.id + e * 2, 0, lerp(0.92, 0.5, e), max(thick, 0.17), q.k, 0); } // handed over to a fan, see K.fanSlice
    slices.count = nSlice; slices.visible = nSlice > 0; if (nSlice) slices.instanceMatrix.needsUpdate = sliceA.needsUpdate = true; nSlice = 0;
  };
  const CRUMB = [[0xffffff, 0xa65cf0, 0xffc91f], [0xff7a3c, 0xffeedd, 0xff5a24], [0xff5a7e, 0x43b8ff, 0xffdf4d]];

  /* ---------- Rope and hook. The rope is shaped in its shader between two ends; it can part in the middle and whip back. ---------- */
  let rope = null, hook = null; const rU = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uSag: { value: 0 }, uR: { value: 0.075 }, uHot: { value: 0 }, uShk: { value: 0 }, uGap: { value: 0 }, uCurl: { value: 0 }, uPhR: { value: 0 }, uLenR: { value: 1 } };
  const ropePars = `uniform vec3 uA, uB; uniform float uSag, uR, uShk, uGap, uCurl, uPhR, uLenR; varying vec2 vRp;
    vec3 ropeAt(float t, float s){ vec3 d = normalize(vec3(uA.z-uB.z, .001, uB.x-uA.x)); vec3 p = mix(uA, uB, t); float w = s < .5 ? t : 1.-t; p.y -= uSag*4.*t*(1.-t)*(1.-uGap);
      p += d*(uShk*sin(t*3.1416)*sin(t*31.+uPhR)); p.y += uShk*.6*sin(t*3.1416)*sin(t*23.+uPhR*1.3); p += (d*sin(w*17.-uPhR*.35)+vec3(0.,cos(w*13.-uPhR*.3),0.))*uCurl*w; p.y = max(p.y, p.x < 123.4 ? .1 : -.2); return p; }`;
  const ropeMain = 'float rs = position.z, rt = rs < .5 ? position.x*(1.-uGap) : 1.-(1.-position.x)*(1.-uGap); vec3 p0 = ropeAt(rt, rs), tg = normalize(ropeAt(rt+.012, rs)-ropeAt(rt-.012, rs)), sv = normalize(cross(tg, vec3(0.,1.,.02))), uv2 = cross(sv, tg), nr = sv*cos(position.y)+uv2*sin(position.y); transformed = p0+nr*uR; vRp = vec2(position.x*uLenR, position.y);';
  const makeRope = () => {
    const pos = [], idx = [], n = 20, m = 8; for (const s of [0, 1]) { const o = pos.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) pos.push(s * 0.5 + i / n * 0.5, j / m * TAU, s); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * m + j, b = o + i * m + (j + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new F32(pos.length).fill(0.577), 3)); g.setIndex(idx);
    rope = new THREE.Mesh(g, patch(new THREE.MeshLambertMaterial(), 'g-rope', { uni: { uRim: U.rim, ...rU }, vPars: ropePars, vMain: ropeMain + ' vNormal = normalize(normalMatrix*nr);', fPars: rimP + 'uniform float uHot; varying vec2 vRp;', fColor: 'float tw = smoothstep(-.35,.35,sin(vRp.x*15.+vRp.y)); vec3 cool = mix(vec3(.55,.27,.09), vec3(.96,.70,.36), tw), hot = mix(vec3(.62,.02,.02), vec3(1.,.17,.05), tw); diffuseColor.rgb = mix(cool, hot, smoothstep(.0,.5,uHot));', fOut: 'vec3 lm = vec3(.3,.59,.11); outgoingLight = mix(outgoingLight, diffuseColor.rgb*dot(outgoingLight, lm)/max(dot(diffuseColor.rgb, lm), .03), .85)+diffuseColor.rgb*.2+vec3(1.,.20,.04)*uHot*uHot*.75;' }));
    rope.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'g-roped', { uni: rU, vPars: ropePars, vMain: ropeMain }); rope.castShadow = true; rope.frustumCulled = false; rope.visible = false; BAY.add(rope);
    const k = new Kit(), S1 = 0xc9d6ea, S2 = 0x8fa2c2; // hook: +x is where it bites, the eye of the shank lies at -x
    k.add(horn([[-0.62, 0, 0], [-0.1, 0, 0], [0.42, -0.02, 0], [0.8, -0.2, 0], [0.84, -0.6, 0], [0.5, -0.8, 0], [0.18, -0.62, 0], [0.12, -0.34, 0]], t => lerp(0.095, 0.075, t), 26, 9), (c, x) => c.set(S1), { ao: 0.15 }); k.add(ball(0.15, 10, 8), BRASS, { p: [0.12, -0.3, 0], ao: 0 }); k.add(ring(0.15, 0.055, 7, 14), S2, { p: [-0.76, 0, 0], ao: 0 });
    for (let i = 0; i < 4; i++) k.add(cyl(0.2, 0.2, 0.13, 12), i & 1 ? 0xffffff : 0xe8443f, { p: [-0.42 + i * 0.13, 0, 0], r: [0, 0, PI / 2], ao: 0 }); hook = new THREE.Mesh(k.geometry(), K.gloss); hook.castShadow = true; hook.frustumCulled = false; hook.visible = false; hook.rotation.order = 'YZX'; BAY.add(hook);
  };
  const R0 = { mode: '', t: 0, sag: 0.4, ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0, fromX: 0, fromY: 0, fromZ: 0, winch: false, hot: 0, shk: 0 }, hand = { x: V.hook.x, y: 1, z: V.hook.z, ok: 0 };
  const ropeStep = (g, dt) => {
    const q = R0, on = g && g.state === 'hauled'; q.t += dt;
    if (on) { q.winch = g.by === 'winch'; if (g.t < 0.5) { if (q.mode !== 'fly') { q.mode = 'fly'; q.t = 0; } } else if (q.mode !== 'on') { q.mode = 'on'; if (g.t < 0.8) { q.sag = 1.6; bite(); } } }
    else if (q.mode === 'on' || q.mode === 'fly') { q.mode = 'back'; q.t = 0; q.fromX = q.bx; q.fromY = q.by; q.fromZ = q.bz; }
    if (!q.mode) { rope.visible = hook.visible = false; return; }
    if (q.winch) { q.ax = V.winch.x + 0.3; q.ay = 1.1; q.az = V.winch.z; } else if (q.mode !== 'snap' || q.t < 0.2) { q.ax = hand.x; q.ay = hand.y; q.az = hand.z; } else { const k = min(1, dt * 14); q.ax += (hand.x - q.ax) * k; q.ay += (hand.y - q.ay) * k; q.az += (hand.z - q.az) * k; }
    let gap = 0, curl = 0, rad = 0.078, yaw, pitch = 0; const d0 = hypot(at.hx - q.ax, at.hz - q.az);
    if (q.mode === 'fly') { const t = clamp(g.t / 0.5, 0, 1), e = t * (1.35 - 0.35 * t); q.bx = lerp(q.ax, at.hx, e); q.bz = lerp(q.az, at.hz, e); q.by = lerp(q.ay + 0.4, at.hy, e) + 3.6 * 4 * e * (1 - e); q.sag = 0.5 + 0.6 * sin(t * PI); q.hot = 0; curl = 0.16 * (1 - t); pitch = lerp(1.0, -0.9, t); }
    else if (q.mode === 'on') { q.bx = at.hx; q.by = at.hy; q.bz = at.hz; const pull = S.player.moving && g.mood !== 'fight', L = max(d0, q.winch ? d0 * 1.006 : g.rope - 0.5), slack = q.winch ? 0.22 : pull && L - d0 < 0.7 ? 0.05 : clamp(sqrt(max(0, 0.375 * d0 * (L - d0))), 0.32, 2.4), tense = max(g.tension, g.mood === 'fight' && S.player.moving && !q.winch ? 0.3 : 0); q.sag += ((tense > 0.05 ? 0.02 : slack) - q.sag) * min(1, dt * 7); q.hot += (g.tension - q.hot) * min(1, dt * 14); q.shk += ((g.mood === 'fight' ? 0.05 + 0.1 * g.tension : 0) - q.shk) * min(1, dt * 12); rad = lerp(0.082, 0.066, q.hot); }
    else if (q.mode === 'back') { const t = q.t / 0.45, e = t * t * (3 - 2 * t); if (t >= 1) { q.mode = ''; rope.visible = hook.visible = false; return; } q.bx = lerp(q.fromX, q.ax, e); q.bz = lerp(q.fromZ, q.az, e); q.by = lerp(q.fromY, q.ay, e) + 1.6 * sin(t * PI); curl = 0.3 * sin(t * PI); q.sag = 0.3; q.hot = q.shk = 0; }
    else { const t = q.t / 0.75; if (t >= 1) { q.mode = ''; rope.visible = hook.visible = false; return; } gap = 1 - pow(1 - t, 2.4) * 0.98; curl = 0.95 * sin(min(1, t * 1.3) * PI * 0.9) + 0.1; q.sag = 0.1; q.hot = 1 - t; q.shk = 0; q.bx = at.hx; q.by = at.hy; q.bz = at.hz; rad = 0.078 * (1 - ss(0.75, 1, t)); }
    rU.uA.value.set(q.ax, q.ay, q.az); rU.uB.value.set(q.bx, q.by, q.bz); rU.uSag.value = q.sag; rU.uHot.value = q.hot; rU.uShk.value = q.shk; rU.uGap.value = gap; rU.uCurl.value = curl; rU.uR.value = rad; rU.uPhR.value = K.time * 46; rU.uLenR.value = hypot(q.bx - q.ax, q.by - q.ay, q.bz - q.az); rope.visible = true;
    hook.visible = true; yaw = atan2(-(q.bz - q.az), q.bx - q.ax); hook.position.set(q.bx - cos(yaw) * 0.1, q.by + 0.2, q.bz + sin(yaw) * 0.1); hook.rotation.set(0, yaw, pitch); hook.scale.setScalar(1.08); if (q.mode === 'on' && q.hot > 0.3 && random() < dt * 20) puff(8, lerp(q.ax, q.bx, 0.2 + random() * 0.6), lerp(q.ay, q.by, 0.5) + 0.1, lerp(q.az, q.bz, 0.5), 0, 0.9, 0, 0.5, 0.2, 0.7, 0xffb090, 0.7);
  };
  const bite = () => { puff(7, at.hx, at.hy, at.hz, 0, 0, 0, 0.25, 0.6, 2.0, 0xfff3c8); for (let i = 0; i < 8; i++) bit(at.hx, at.hy, at.hz, rr1() * 2.4 - 1, 2 + random() * 2, rr1() * 2.4, 0.5, 0.06, i & 1 ? K.P.foam : BRASS, 10); view.bump = 1; };

  /* ---------- Fireworks and marks: every spark is worked out in the shader from where and when it starts, so a rocket costs one upload ---------- */
  const NF = 1500, fxG = new THREE.InstancedBufferGeometry(); fxG.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); fxG.setIndex([0, 1, 2, 0, 2, 3]); fxG.instanceCount = NF;
  const fA = K.iattr(fxG, 'iA', NF, 4), fB = K.iattr(fxG, 'iB', NF, 4), fC = K.iattr(fxG, 'iC', NF, 4), fD = K.iattr(fxG, 'iD', NF, 4), uAdd = { value: 0 }; fA.array.fill(-99);
  const fxM = new THREE.Mesh(fxG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: U.time, uAdd },
    vertexShader: `attribute vec4 iA, iB, iC, iD; uniform float uT; varying vec2 vU; varying vec4 vC; varying float vK;
      void main(){ float a = uT-iA.w, L = iB.w; vU = position.xy*2.; vK = iD.x; vC = vec4(iC.rgb, 0.); if (a < 0. || a > L) { gl_Position = vec4(2.,2.,2.,1.); return; }
        float k = a/L; vec3 p = iA.xyz+iB.xyz*(1.-exp(-iD.z*a))/iD.z; p.y -= iD.y*a*a*.5; float s = iC.w*smoothstep(0.,.05,a), t = 0.;
        if (vK > 2.5 && vK < 3.5) s = iC.w*(1.+.5*exp(-a*9.)*cos(a*28.)); else if (vK < 3.5) { s *= 1.-.55*k*k; if (vK > .5 && vK < 1.5) t = a*2.5+iA.x*9.; if (vK < 1.5) s *= .85+.3*sin(a*23.+iB.x*40.); }
        vC.a = vK > 2.5 && vK < 3.5 ? 1.-smoothstep(.85,1.,k) : 1.-smoothstep(.5,1.,k); vec4 mv = viewMatrix*vec4(p,1.); float c = cos(t), n = sin(t); mv.xy += vec2(position.x*c-position.y*n, position.x*n+position.y*c)*s; mv.z += iD.w; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uAdd; varying vec2 vU; varying vec4 vC; varying float vK;
      void main(){ float r = length(vU), a = 0., ad = uAdd; vec3 c = vC.rgb;
        if (vK < .5) { a = max(smoothstep(.56,.40,r), pow(max(0.,1.-r),2.)*.75); c = mix(c, vec3(1.), smoothstep(.34,.06,r)*(.85-uAdd*.5)); }
        else if (vK < 1.5) { float t = mod(atan(vU.x,vU.y)+.6283, 1.2566)-.6283, R = mix(.96,.36,abs(t)/.6283); a = smoothstep(0.,.10,R-r); c = mix(c, vec3(1.), smoothstep(.25,.5,R-r)*(.8-uAdd*.5)); }
        else if (vK < 2.5) { float e = length((vU+vec2(.2,0.))/vec2(.66,.40)), q = min(vU.x-.30, .95-vU.x); q = min(q, (vU.x-.22)*.85-abs(vU.y)); a = max(smoothstep(1.,.86,e), smoothstep(0.,.06,q)); c = mix(c, vec3(1.), smoothstep(.55,.2,e)*.55); if (length(vU-vec2(-.55,.08)) < .08) c = vec3(.1,.1,.25); }
        else if (vK < 3.5) { vec2 q = vU; float w = mix(.13,.27,smoothstep(-.25,.8,q.y)), b = max(abs(q.x)-w, max(q.y-.86, -.16-q.y)), d = length(q-vec2(0.,-.58))-.21, m = min(b,d); a = smoothstep(.13,.08,m); c = mix(vec3(1.), c, smoothstep(.03,-.02,m)); ad = 0.; }
        else { a = pow(max(0.,1.-r),1.7)*.8; }
        a *= vC.a; if (a < .01) discard; gl_FragColor = vec4(c*a, a*(1.-ad)); }` }));
  fxM.frustumCulled = false; fxM.renderOrder = 9; fxM.visible = false; K.scene.add(fxM); let fN = 0, fEnd = 0, fDirty = false; const rgb = {}, raw = h => rgb[h] || (rgb[h] = [(h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]);
  const spark = (x, y, z, t0, vx, vy, vz, life, hex, size, kind = 0, grav = 0.5, drag = 2.4, lift = 0) => { const i = (fN = (fN + 1) % NF) * 4, c = raw(hex), a = fA.array, b = fB.array, q = fC.array, d = fD.array; a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = t0; b[i] = vx; b[i + 1] = vy; b[i + 2] = vz; b[i + 3] = life; q[i] = c[0]; q[i + 1] = c[1]; q[i + 2] = c[2]; q[i + 3] = size; d[i] = kind; d[i + 1] = grav; d[i + 2] = drag; d[i + 3] = lift; fDirty = true; fEnd = max(fEnd, t0 + life); };
  const DAY = [[0xff2f55, 0xffb000], [0x7a3cff, 0xff5fb0], [0x0f9fe8, 0xff7a1f], [0xff6a00, 0x14b88a], [0x12b07c, 0xffc400], [0xe8279a, 0x2f8cff]], NIGHT = [[0xff5a7e, 0xffd45a], [0xa27bff, 0xff8ad0], [0x4fc8ff, 0xffa24d], [0xffa43c, 0x5affc0], [0x4dffb0, 0xfff07a], [0xff6fd0, 0x7fd0ff]];
  const SPY = sin(PITCH), CPY = cos(PITCH), glows = Array.from({ length: 8 }, () => ({ t: -9, x: 0, z: 0, s: 1, c: 0 })); let nextGlow = 0;
  const shapes = { // outlines on the picture plane, a list of [right, up, second colour?, sprite]
    fish: (() => { const p = []; for (let i = 0; i < 26; i++) { const t = (i + 0.5) / 26 * TAU; if (cos(t) > 0.93) continue; p.push([-0.3 + cos(t) * 0.78, sin(t) * 0.52, 0, 0]); } for (const s of [-1, 1]) for (let i = 1; i <= 5; i++) { p.push([lerp(0.46, 1.12, i / 5), s * lerp(0.05, 0.56, i / 5), 1, 0]); if (i < 5) p.push([lerp(1.12, 0.92, i / 5), s * lerp(0.56, 0.0, i / 5), 1, 0]); } p.push([-0.68, 0.14, 1, 1.6]); for (let i = 0; i < 4; i++) p.push([-0.06 + 0.05 * i * i * 0.4, 0.24 - i * 0.16, 1, 0]); return p; })(),
    star: (() => { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + PI / 2, b = (i + 1) / 10 * TAU + PI / 2, r = i & 1 ? 0.45 : 1.08, q = i & 1 ? 1.08 : 0.45; for (let j = 0; j < 4; j++) p.push([lerp(cos(a) * r, cos(b) * q, j / 4), lerp(sin(a) * r, sin(b) * q, j / 4), 0, 1]); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + PI / 2; p.push([cos(a) * 0.3, sin(a) * 0.3, 1, 0]); } return p; })(),
    ring: (() => { const p = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; p.push([cos(a) * 1.12, sin(a) * 0.42 + cos(a) * 0.26, 1, 0]); } for (let i = 0; i < 22; i++) { const a = i * 2.4, r = sqrt((i + 0.5) / 22) * 0.56; p.push([cos(a) * r, sin(a) * r, 0, i % 3 ? 0 : 1]); } return p; })()
  }, SHAPE = ['fish', 'star', 'ring', 'ball'];
  const rocket = (x, y, z, shape, size, delay = 0, pick = floor(random() * 6)) => {
    const t0 = K.time + delay, rise = 0.8, tb = t0 + rise, [c1, c2] = (uNight.value ? NIGHT : DAY)[pick], big = (uNight.value ? 0.26 : 0.4) + size * 0.06, sway = rr1() * 0.6;
    for (let i = 0; i < 15; i++) { const q = i / 14, e = 1 - (1 - q) * (1 - q); spark(x + sway * (1 - e), lerp(0.3, y, e), z, t0 + q * rise * 0.96, rr1() * 0.4, -0.7, rr1() * 0.4, 0.45, i % 3 ? 0xffc64a : 0xffffff, i === 14 ? 0.1 : 0.2 + (i & 1) * 0.08, i & 1 ? 0 : 1, 1.2); }
    spark(x, y, z, tb, 0, 0, 0, 0.22, 0xffffff, size * 1.5, 4); spark(x, y, z, tb, 0, 0, 0, 1.0, c1, size * 2.7, 4);
    const D = 2.6, go = (r, u, f, t, life, c, s, k, g = 0.5) => { const w = size * D; spark(x, y, z, t, (RX * r + UX * SPY * u - UX * CPY * f) * w, (CPY * u + SPY * f) * w, (RZ * r + UZ * SPY * u - UZ * CPY * f) * w, life, c, s, k, g, D); };
    if (shape === 'ball') for (let i = 0; i < 34; i++) { const u = 1 - (i + 0.5) / 17, a = i * 2.39996, r = sqrt(max(0, 1 - u * u)); for (let j = 0; j < 3; j++) go(cos(a) * r * (1 - j * 0.13), u * (1 - j * 0.13), sin(a) * r * 0.6, tb + j * 0.045, 1.35 - j * 0.12, j ? c1 : i & 1 ? c1 : c2, big * (1 - j * 0.24), 0, 0.9); }
    else { const flip = random() < 0.5 ? -1 : 1, p = shapes[shape]; for (let i = 0; i < p.length; i++) { const q = p[i]; go(q[0] * flip, q[1], 0, tb, 1.55 + random() * 0.35, q[2] ? c2 : c1, big * (q[3] > 1 ? 1.7 : q[3] ? 1.35 : 1.05), q[3] ? 1 : 0, 0.42); if (shape !== 'ring' && !(i & 1)) go(q[0] * flip * 0.9, q[1] * 0.9, 0, tb + 0.05, 0.75, q[2] ? c2 : c1, big * 0.6, 0, 0.42); } }
    for (let i = 0; i < 9; i++) go(rr1() * 0.9, rr1() * 0.8, rr1() * 0.3, tb + 0.75 + random() * 0.6, 0.35, i % 3 ? 0xffffff : c2, big * 0.8, i & 1, 0.2);
    const q = glows[nextGlow = (nextGlow + 1) % glows.length]; q.t = tb; q.x = x + UX * y * 0.2; q.z = z + UZ * y * 0.2; q.s = size; q.c = c1;
  };
  const show = (big, kind) => { // over the bay, where the player can see it
    const p = S.player, n = big ? 9 : 4; for (let i = 0; i < n; i++) { const a = ((i * 0.618 + 0.2) % 1) * 2 - 1, up = lerp(2.2, 7.2, (i * 0.382 + 0.4) % 1), r = a * 3.6 + 3.2; rocket(p.x + RX * r + UX * up, 4.2 + random() * 1.6, p.z + RZ * r + UZ * up, big ? ['fish', 'star', 'fish', 'ring', 'ball'][i % 5] : SHAPE[(i + kind) % 4], (big ? 1.75 : 1.35) + random() * 0.35, 0.25 + i * (big ? 0.34 : 0.42), (i * 5 + kind) % 6); } };
  let nyT = 3; const newYear = dt => { // one rocket every 6 to 10 seconds, over the crowd
    if (K.zone === 1 || S.ride) return; nyT -= dt; if (nyT > 0) return; nyT = 6 + random() * 4; if (!FJ.newYear()) { nyT = 60; return; }
    const p = S.player, W = K.zone ? V.crowd : C.crowd, y = 4 + random() * 1.2; let x = 0, z = 0, ok = false; for (let i = 0; i < 9 && !ok; i++) { x = clamp(p.x + UX * 7 + rr1() * 5.5, W.x0 + 1, W.x1 - 1); z = lerp(W.z1 - 0.5, W.z0 + 6, random() * random()); ok = onScreen(x + UX * y * 0.84, z + UZ * y * 0.84, -1.6); }
    if (!ok) { const r = rr1() * 3.4, u = 5.5 + random() * 3; x = p.x + RX * r + UX * u; z = p.z + RZ * r + UZ * u; } rocket(x, y, z, SHAPE[floor(random() * 4)], 1.25 + random() * 0.45); if (!FJ.game?.paused) FJ.audio?.play('rocket', { vol: 0.22, fly: 0.8 }); };
  const fxStep = () => { const t = K.time; fxM.visible = t < fEnd; if (fDirty) { fDirty = false; fA.needsUpdate = fB.needsUpdate = fC.needsUpdate = fD.needsUpdate = true; }
    for (const q of glows) { const a = t - q.t; if (a < 0 || a > 1.3) continue; const c = raw(q.c), k = (1 - a / 1.3) * (uNight.value ? 0.5 : 0.24); board(8, q.x, 0.07, q.z, q.s * 5.4, 0, -1, 0.05, c[0], c[1], c[2], k); } };

  /* ---------- The musk ox: one skinned mesh, front legs are the arms of the shared walk ---------- */
  const J = ['root', 'spine', 'head', 'armL', 'armR', 'legL', 'legR', 'jaw', 'tail'], JI = {}; J.forEach((n, i) => { JI[n] = i; });
  const oxGeo = () => {
    const COAT = 0x6b4032, COAT2 = 0x8f5a42, DARK = 0x4a2b28, PALE = 0xe9c9a0, HORN = 0xfff0d2, TIP = 0x5a3a34, TEAL = 0x2b9c98, RED = 0xe8443f, CREAM = 0xfff1da, k = new Kit(true), on = (b, g, c, t = {}) => k.add(g, c, { ao: 0, ...t, part: JI[b] });
    // Coat: three skirts of locks one above the other, each with a ragged hem, then the hump and a pale saddle
    const locks = (y0, y1, a, b, n, seed) => { const g = new THREE.CylinderGeometry(1, 1, 1, n * 4, 3, true), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), v = 0.5 - P.getY(i), t = atan2(z, x), w = abs(((t / TAU * n + seed + 9) % 1) * 2 - 1), q = lerp(a, b, sin(min(1, v * 1.15) * PI / 2)), d = 1 - 0.09 * v * (1 - w); P.setXYZ(i, x * q * d, lerp(y1, y0 + 0.17 * pow(1 - w, 1.3), v), z * q * d * 1.52); } g.computeVertexNormals(); return g; };
    const shade = (a, b) => { const A = col(a), B = col(b); return (c, x, y, z) => c.copy(A).lerp(B, 0.5 + 0.5 * sin(atan2(z, x) * 26 + y * 5)); };
    on('spine', locks(0.1, 0.62, 0.4, 0.5, 15, 0), shade(DARK, COAT)); on('spine', locks(0.34, 0.92, 0.4, 0.525, 14, 0.4), shade(COAT, COAT2)); on('spine', ball(0.52, 20, 14), COAT, { p: [0, 0.82, 0], s: [0.96, 0.82, 1.46], ao: 0.1 }); on('spine', ball(0.4, 16, 11), COAT2, { p: [0, 1.06, 0.3], s: [1, 0.72, 1] });
    on('spine', locks(0.66, 1.16, 0.26, 0.49, 12, 0.7), shade(COAT2, COAT), { s: [1, 1, 0.98] });
    { const g = new THREE.SphereGeometry(0.54, 20, 7, 0, TAU, 0, 0.95), a = col(TEAL), b = col(CREAM), r = col(RED); on('spine', g, (c, x, y, z) => { const q = abs(z) / 0.42, e = abs(x) / 0.42; c.copy(max(q, e) > 0.86 ? b : abs(((x * 9 + 20) % 2) - 1) + abs(((z * 9 + 20) % 2) - 1) < 0.72 ? r : a); }, { p: [0, 0.86, -0.18], s: [0.98, 0.84, 1.02] }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) on('spine', caps(0.022, 0.07, 1, 5), CREAM, { p: [s * 0.44, 1.02, -0.48 + i * 0.12], r: [0, 0, s * 0.5] }); } // a woven blanket with a fringe
    on('tail', ball(0.12, 8, 6), DARK, { p: [0, -0.08, -0.05], s: [0.8, 1.4, 0.7] });
    // Head: a long face under a parting of horn, sleepy eyes, wide pale muzzle
    on('head', ball(0.31, 16, 12), COAT, { p: [0, 0.02, 0.12], s: [0.95, 1.05, 1] }); on('head', ball(0.24, 14, 10), DARK, { p: [0, -0.12, 0.28], s: [0.92, 1.05, 0.9] }); on('head', ball(0.2, 14, 10), PALE, { p: [0, -0.27, 0.36], s: [1.12, 0.78, 0.86] }); for (const s of [-1, 1]) on('head', ball(0.036, 6, 5), DARK, { p: [s * 0.09, -0.22, 0.53], s: [1, 0.75, 0.5] });
    on('jaw', ball(0.165, 12, 8), PALE, { p: [0, 0, 0], s: [1.1, 0.55, 0.95] }); on('jaw', tube([[0.08, 0.05, 0.12], [0.22, 0.03, 0.22], [0.34, 0.08, 0.26]], 0.017, 6, 5), 0x7fb24a); on('jaw', ball(0.045, 6, 5), 0xffd23c, { p: [0.35, 0.09, 0.265] }); for (let i = 0; i < 3; i++) on('jaw', new THREE.ConeGeometry(0.06, 0.24, 6), DARK, { p: [(i - 1) * 0.08, -0.14, -0.02 + abs(i - 1) * -0.03], r: [PI - 0.1, 0, (i - 1) * -0.2] });
    for (const s of [-1, 1]) { on('head', ball(0.075, 11, 9), 0xffffff, { p: [s * 0.175, 0.0, 0.375], s: [1, 1, 0.6], r: [0, s * 0.4, 0] }); on('head', ball(0.045, 8, 7), 0x1f1626, { p: [s * 0.178, -0.008, 0.412], s: [1, 1.05, 0.6], r: [0, s * 0.4, 0] }); on('head', ball(0.015, 5, 4), 0xffffff, { p: [s * 0.178 + 0.018, 0.012, 0.438] }); on('head', new THREE.SphereGeometry(0.083, 11, 5, 0, TAU, 0, 1.25), COAT2, { p: [s * 0.175, 0.006, 0.375], s: [1, 1, 0.7], r: [0.3, s * 0.4, 0] });
      on('head', horn([[s * 0.02, 0.27, 0.27], [s * 0.2, 0.29, 0.22], [s * 0.42, 0.14, 0.18], [s * 0.52, -0.1, 0.24], [s * 0.6, -0.12, 0.4], [s * 0.66, 0.05, 0.5]], t => lerp(0.13, 0.025, pow(t, 1.1)), 18, 9), (c, x) => c.copy(col(HORN)).lerp(col(TIP), ss(0.5, 0.68, abs(x)))); on('head', ball(0.1, 8, 6), COAT2, { p: [s * 0.35, -0.02, 0.06], s: [1.4, 0.6, 0.5], r: [0, 0, -s * 0.5] }); }
    for (let i = 0; i < 5; i++) on('head', new THREE.ConeGeometry(0.075, 0.24, 6), i & 1 ? COAT2 : COAT, { p: [(i - 2) * 0.075, 0.16 - abs(i - 2) * 0.01, 0.4 - abs(i - 2) * 0.02], r: [PI + 0.3, 0, (i - 2) * -0.16] }); // fringe
    on('head', ring(0.3, 0.055, 6, 18), RED, { p: [0, -0.16, -0.02], r: [0.95, 0, 0], s: [1.05, 1.15, 1] }); on('head', lathe([[0.03, 0.15], [0.07, 0.13], [0.09, 0.03], [0.12, 0], [0, 0]], 12), BRASS, { p: [0, -0.56, 0.2] });
    for (const a of ['armL', 'armR', 'legL', 'legR']) { on(a, cyl(0.12, 0.1, 0.3, 9), DARK, { p: [0, -0.12, 0] }); on(a, cyl(0.12, 0.135, 0.11, 10), CREAM, { p: [0, -0.275, 0.01] }); }
    const g = k.geometry(), p = g.attributes.aPart, n = p.count, si = new Uint16Array(n * 4), sw = new F32(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = p.getX(i); sw[i * 4] = 1; } g.deleteAttribute('aPart'); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
  };
  const helper = () => {
    const f = { k: 0, t: 0 }, P = { root: null, spine: [0, 0, 0], head: [0, 0.86, 0.72], armL: [-0.24, 0.33, 0.42], armR: [0.24, 0.33, 0.42], legL: [-0.24, 0.33, -0.44], legR: [0.24, 0.33, -0.44], jaw: [0, -0.4, 0.36], tail: [0, 0.8, -0.78] }, list = J.map(n => { const b = new THREE.Bone(); f[n] = b; if (P[n]) { b.position.set(...P[n]); (n === 'jaw' ? f.head : n === 'spine' || n[3] === 'L' || n[3] === 'R' ? f.root : f.spine).add(b); } return b; });
    const m = new THREE.SkinnedMesh(oxGeo(), patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'g-ox', { uni: { uRim: U.rim }, fPars: rimP, fOut: RIM })); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; f.root.add(m); f.root.updateMatrixWorld(true); m.bind(new THREE.Skeleton(list, list.map(() => new THREE.Matrix4())), new THREE.Matrix4()); return f;
  };
  const crew = (h, f, dt) => {
    const push = h.goal === 'push', t = K.time, s = sin(f.walk), c = cos(f.walk), a = f.amp; f.k += ((push ? 1 : 0) - f.k) * min(1, dt * 7); const k = f.k, he = sin(t * 5.2); f.spine.rotation.y = s * 0.04 * a; f.spine.rotation.z = s * 0.04 * a;
    if (k > 0.03) { const w = t * 11; f.legL.rotation.x = 0.45 * k + sin(w) * 0.5; f.legR.rotation.x = 0.45 * k - sin(w) * 0.5; f.armL.rotation.x = 0.3 * k + sin(w + 2) * 0.45; f.armR.rotation.x = 0.3 * k - sin(w + 2) * 0.45; f.spine.position.y = -0.05 * k + 0.02 * abs(he); f.spine.position.z = 0.03 * he * k; }
    else { f.armL.rotation.x = -s * 0.75 * a; f.armR.rotation.x = s * 0.75 * a; f.armL.position.y = f.ly + max(0, -c) * 0.07 * a; f.armR.position.y = f.ly + max(0, c) * 0.07 * a; f.spine.position.z = 0; }
    f.spine.rotation.x = 0.1 * k; const nod = (1 - k) * (1 - a), slow = sin(t * 0.7); f.head.rotation.set(0.5 * k + 0.05 * he * k + nod * (0.1 + 0.05 * sin(t * 1.3)) + 0.06 * s * a, nod * ss(0.2, 0.9, slow) * 0.55 - nod * ss(0.2, 0.9, -slow) * 0.4, f.head.rotation.z + nod * sin(t * 6.4) * 0.02); f.head.position.set(0, 0.86 - 0.12 * k + 0.02 * c * a, 0.72 - 0.06 * k);
    f.jaw.position.set(nod * cos(t * 6.4) * 0.04, -0.4 - (0.5 + 0.5 * sin(t * 6.4)) * 0.035 * (nod + 0.2), 0.36); f.jaw.rotation.z = nod * cos(t * 6.4) * 0.12; f.tail.rotation.x = -0.2 + 0.1 * sin(t * 2.2); f.tail.rotation.z = sin(t * 3.1) * 0.35;
    f.t -= dt; if (push && f.t <= 0) { f.t = 0.17; const P = K.P; for (const q of [-1, 1]) { bit(h.x + q * 0.27, 0.06, h.z + 0.55, rr1() * 0.9, 1.4 + random(), 1.2 + random(), 0.4, 0.06, P.snow, 9); } puff(8, h.x + rr1() * 0.3, 0.15, h.z + 0.6, rr1() * 0.3, 0.3, 0.8, 0.45, 0.25, 0.8, P.snow, 0.6); if (random() < 0.3) for (const q of [-1, 1]) puff(8, h.x + q * 0.12, 0.55, h.z - 0.95, q * 0.8, 0.3, 0.2, 0.5, 0.12, 0.6, 0xffffff, 0.7); }
  };

  /* ---------- Where the giant is and how it feels ---------- */
  const at = { on: false, kind: '', id: 0, x: 0, y: 0, z: 0, yaw: 0, roll: 0, pitch: 0, wave: 0, ph: 0, sq: 0, sqv: 0, glow: 0, belt: 0, flap: 0, smug: 9, land: 9, warn: 0, tag: 0, tagV: 0, splash: 0, foam: 0, hx: 0, hy: 0, hz: 0, up: 0, mood: '', look: 0, cutT: 9, wob: 0 };
  const head = { on: false, t: 0, kind: '', x: 0, z: 0, y: 0, s: 0 };
  let foam = null; const foU = { uNoise: U.noise, uT: U.time, uHalf: { value: new THREE.Vector2(1, 4) }, uA: { value: 0 }, uChurn: { value: 0 }, uC: { value: new THREE.Color() } };
  const makeFoam = () => { foam = new THREE.Mesh(new THREE.PlaneGeometry(8, 17).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: foU, vertexShader: 'varying vec2 vL; varying vec2 vW; void main(){ vL = position.xz; vec4 w = modelMatrix*vec4(position,1.); vW = w.xz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform sampler2D uNoise; uniform float uT, uA, uChurn; uniform vec2 uHalf; uniform vec3 uC; varying vec2 vL, vW; void main(){ vec2 q = vec2(vL.x, max(abs(vL.y)-uHalf.y+uHalf.x, 0.)); float d = length(q)-uHalf.x; vec3 n = texture2D(uNoise, vW*.13+vec2(uT*.02,-uT*.03)).rgb, m = texture2D(uNoise, vW*.31-vec2(uT*.05,uT*.02)).rgb; d += (n.g-.5)*(.7+uChurn*1.6)+(m.r-.5)*.4;
      float t = fract(uT*(.32+uChurn*.6)), a = 1.-smoothstep(.10,.22,d); a = max(a, (1.-smoothstep(.05,.11,abs(d-.2-t*1.7)))*(1.-t)*.8); float t2 = fract(t+.5); a = max(a, (1.-smoothstep(.05,.11,abs(d-.2-t2*1.7)))*(1.-t2)*.8); a = max(a, uChurn*smoothstep(1.5,.1,d)*smoothstep(.42,.6,m.g)*.9); a *= uA; if (a < .02) discard; gl_FragColor = vec4(uC, a);\n#include <encodings_fragment>\n}` })); foam.frustumCulled = false; foam.renderOrder = 2; foam.visible = false; BAY.add(foam); };
  const drop = (x, z, n, power) => { const P = K.P; for (let i = 0; i < n; i++) bit(x + rr1() * 0.7, SEA_Y, z + rr1() * 0.7, rr1() * power, power * (0.9 + random() * 1.1), rr1() * power, 0.9, 0.07 + random() * 0.1, i % 3 ? P.foam : P.shallow, 11); puff(8, x, 0.1, z, 0, 1, 0, 0.5, 0.8, 2.2, 0xffffff, 0.7); puff(9, x, SEA_Y + 0.07, z, 0, 0, 0, 0.8, 0.8, 4.2, 0xffffff, 0.8); };
  const setFace = (u, H, name, dt, rate = 12, shake = 0) => {
    const F = FACE[name], k = rate > 90 ? 1 : 1 - Math.exp(-dt * rate); for (let i = 0; i < 10; i++) now[i] += (F[i] - now[i]) * k; blink -= dt; if (blink < 0) blink = 1.8 + random() * 2.6; const b = blink < 0.13 && name !== 'wink' && name !== 'alarm' ? sin(blink / 0.13 * PI) : 0, m = H.m;
    u.uEye.value = now[0] + shake * 0.06 * sin(K.time * 60); u.uPup.value = now[1]; u.uLidL.value = lerp(now[2], 0.85, b); u.uLidR.value = lerp(now[3], 0.85, b); u.uLidT.value = now[4]; u.uBrow.value = now[5]; u.uBrowT.value = now[6]; u.uMo.value.set(max(m[3] * 0.75, now[7] * m[2]), now[8] * m[2], now[9] * m[1]); u.uLook.value.set(look.x, look.y); };
  const eyesTo = (x, z, yaw, px, pz, dt, up = 0) => { const a = wrap(atan2(px - x, pz - z) - yaw), k = min(1, dt * 7); look.x += (clamp(a, -0.75, 0.75) - look.x) * k; look.y += (up - look.y) * k; };
  const place = (m, x, y, z, yaw, pitch, roll) => { m.position.set(x, y, z); m.rotation.set(pitch, yaw, roll); m.visible = true; };

  const visX = x => x - 2.3 * ss(123.6, 130.5, x); // out there it is drawn a little nearer to the shore than the simulation has it, so that all of it fits a phone
  const giantStep = (g, dt) => {
    const t = K.time, P = K.P; for (const k in giants) giants[k].m.visible = false; at.on = !!g && g.state !== 'head'; if (!at.on) { at.id = 0; tag.visible = foam.visible = false; return; }
    const G = giants[g.kind], u = G.u, H = G.H, L = g.len, r = g.r, mid = g.z0 + L / 2, fresh = at.id !== g.id, p = S.player; if (fresh) { at.id = g.id; at.kind = g.kind; at.yaw = g.state === 'come' ? -PI / 2 : -0.5; at.roll = at.pitch = at.sq = at.sqv = at.glow = at.belt = at.tag = at.tagV = at.up = 0; at.wave = 0.4; at.smug = at.land = at.cutT = 9; at.mood = ''; at.y = -3; setFace(u, H, 'calm', 1, 99); }
    const gx = visX(g.x), st = g.state, k = dt >= 0.09 || fresh ? 1 : min(1, dt * 6), water = ss(125.6, 122.6, gx), afloat = SEA_Y + r * 0.3, warn = st === 'hauled' && g.mood === 'warn' && g.t > 0.5, fight = st === 'hauled' && g.mood === 'fight' && g.t > 0.5; let y, yaw, pitch = 0, roll = 0, wave = 0.12 * r, face = 'calm', heave = 0, rate = 2.2;
    at.smug += dt; at.land += dt; at.cutT += dt;
    if (st === 'come') { const q = clamp(1 - (g.x - V.swim.x - 0.25) / (V.swim.from - V.swim.x - 0.25), 0, 1); y = lerp(-2.6, afloat, ss(0.35, 0.75, q)); yaw = lerp(-PI / 2, -0.5, ss(0.6, 1, q)); pitch = -0.2 * ss(0.3, 0.6, q) * (1 - ss(0.72, 1, q)); wave = 0.34; rate = 7; face = q > 0.7 ? 'happy' : 'calm'; if (q > 0.52 && !at.up) { at.up = 1; for (let i = 0; i < 3; i++) drop(gx + sin(yaw) * L * (0.4 - i * 0.2), mid + cos(yaw) * L * (0.4 - i * 0.2), 12, 3.4); } }
    else if (st === 'wait') { y = afloat + 0.09 * sin(t * 1.5); yaw = -0.5 + 0.05 * sin(t * 0.7); roll = 0.05 * sin(t * 1.1); face = at.smug < 1.8 ? 'smug' : (t * 0.21 + g.id * 0.3) % 1 < 0.3 ? 'happy' : 'calm'; at.up = 1; }
    else if (st === 'hauled') { yaw = lerp(0, -0.5, ss(121.8, 128.5, g.x)); y = lerp(afloat + 0.06 * sin(t * 2), LOG + r, water) + 0.12 * sin(water * PI); roll = 0.09 * sin(t * 3.1) + 0.12 * sin(water * PI); face = g.t < 0.5 ? 'calm' : g.t < 1.1 ? 'surprised' : 'worried'; wave = g.t < 0.5 ? 0.1 : 0.16;
      if (warn) { face = 'alarm'; roll += 0.05 * sin(t * 52); wave = 0.08; } if (fight) { face = 'fight'; wave = 0.62 * (g.kind === 'eel' ? 1.25 : 1); heave = 0.8; roll = 0.3 * sin(t * 13); pitch = -0.07 + 0.09 * sin(t * 11); y += 0.16 + 0.14 * sin(t * 17); rate = 16; } }
    else { y = LOG + r; yaw = 0; wave = p.push ? 0.02 : 0.03; const q = g.cut / (L - V.head); face = at.land < 0.9 ? 'dizzy' : at.cutT < 0.16 && q < 0.35 ? 'surprised' : q < 0.02 ? (at.land < 3.2 ? 'surprised' : 'worried') : q < 0.4 ? 'worried' : q < 0.72 ? 'resigned' : q < 0.92 ? 'wink' : 'happy'; rate = 5; }
    if (st !== 'track') at.land = 9;
    at.yaw += wrap(yaw - at.yaw) * (st === 'come' ? 1 : k * 0.8); at.y += (y - at.y) * (st === 'come' || st === 'track' ? 1 : min(1, k * 1.6)); at.roll += (roll - at.roll) * min(1, k * 2.4); at.pitch += (pitch - at.pitch) * k; at.wave += (wave - at.wave) * k; at.ph += dt * rate; at.glow += ((warn ? 0.74 + 0.26 * sin(t * 26) : fight ? 0.42 : 0) - at.glow) * min(1, dt * 16);
    const sd = min(dt, 0.03); at.sqv += (-at.sq * 260 - at.sqv * 11) * sd; at.sq = clamp(at.sq + at.sqv * sd, -0.3, 0.3); const jx = warn ? 0.045 * sin(t * 71) : 0, sy = 1 + at.sq; at.x = gx; at.z = mid; place(G.m, gx + jx, at.y - (st === 'track' ? r * (1 - sy) : 0), mid, at.yaw, at.pitch, at.roll); G.m.scale.set(1 - at.sq * 0.5, sy, 1);
    const cut = st === 'track' ? T.ring - mid : -99; u.uCut.value = cut; u.uFold.value += ((st === 'track' ? 1 : 0) - u.uFold.value) * k; u.uWave.value = at.wave; u.uPh.value = at.ph; u.uHeave.value = heave; u.uBend.value = st === 'come' ? 0 : lerp(0.05, 0, water) * (g.kind === 'eel' ? 1.6 : 1); at.wob += ((st === 'track' && (p.push || S.heat > 0) ? 0.014 : 0) - at.wob) * k; u.uWob.value = at.wob;
    at.belt += ((st === 'hauled' && g.t > 0.5 ? 1 : 0) - at.belt) * min(1, dt * 14); u.uBelt.value = at.belt; at.flap += ((fight ? 0.7 * sin(t * 21) : st === 'track' ? -0.25 + 0.1 * sin(t * 9) : 0.18 * sin(t * 2.4)) - at.flap) * min(1, dt * 14); u.uFlap.value = at.flap; u.uGlow.value = at.glow;
    if (st === 'track') eyesTo(gx, g.z0 + L, 0, p.x, p.z, dt, p.push ? -0.25 : 0.05); else if (fight) eyesTo(0, 0, 0, sin(t * 12), 1, dt); else eyesTo(gx + sin(at.yaw) * L / 2, mid + cos(at.yaw) * L / 2, at.yaw, K.zone === 2 ? p.x : 118, p.z, dt, 0.08); setFace(u, H, face, dt, warn ? 26 : 12, warn ? 1 : 0);
    G.m.updateMatrixWorld(); V1.set(-r * 0.99, 0.12, 0.08).applyMatrix4(G.m.matrixWorld); at.hx = V1.x; at.hy = V1.y; at.hz = V1.z;
    // water
    const wet = 1 - ss(125.2, 123.6, gx); at.foam += ((at.up && wet ? wet : 0) - at.foam) * min(1, dt * 5); foam.visible = at.foam > 0.02; if (foam.visible) { foam.position.set(gx, SEA_Y + 0.06, mid); foam.rotation.y = at.yaw; foU.uHalf.value.set(r * 0.98, L / 2 - 0.1); foU.uA.value = at.foam * 0.95; foU.uChurn.value += ((fight ? 1 : st === 'hauled' && p.moving ? 0.4 : 0) - foU.uChurn.value) * min(1, dt * 6); foU.uC.value.set(P.foam); }
    at.splash -= dt; if (at.splash <= 0 && wet > 0.3) { if (fight) { at.splash = 0.07; const e = random() < 0.5 ? -1 : 1, q = e * L * (0.28 + random() * 0.2); drop(gx + sin(at.yaw) * q + rr1(), mid + cos(at.yaw) * q, 5, 4.2); } else if (st === 'hauled' && g.t > 0.5 && p.moving) { at.splash = 0.16; const q = rr1() * L * 0.45; bit(gx + r, SEA_Y, mid + q, 0.6, 1.8, rr1() * 0.5, 0.6, 0.08, P.foam, 9); puff(9, gx + r * 0.7, SEA_Y + 0.07, mid + q, 0.4, 0, 0, 0.9, 0.6, 2.4, 0xffffff, 0.5); } else at.splash = 0.3; }
    if (fight && wet < 0.4 && random() < dt * 24) snowBurst(gx + rr1() * r, mid + rr1() * L * 0.4, 4, 2);
    if (st === 'hauled' && water > 0.1 && g.t > 0.5 && p.moving && random() < dt * 26) { const q = rr1() * L * 0.42; bit(gx + r * 0.9, 0.08, mid + q, 0.8 + random(), 1.2 + random(), rr1(), 0.45, 0.07, P.snow, 9); puff(8, gx + r * 0.8, 0.2, mid + q, 0.6, 0.3, 0, 0.5, 0.4, 1.3, P.snow, 0.5); }
    // warning: red light behind it, red rings, drops of sweat
    if (at.glow > 0.05) { board(8, gx, 0.07, mid + 0.6, r * 9, 0, -1, 0.05, 1, 0.12, 0.08, at.glow * 0.8); const q = (t * 2.2) % 1; board(9, gx, 0.08, mid, r * (2.6 + q * 5), 0, -1, 0.3, 1, 0.14, 0.1, min(1, at.glow * 1.6) * (1 - q * q)); }
    if (face === 'worried' && random() < dt * 3.2) { V1.set(rr1() * 0.8, r * 0.8, L / 2 - 0.9).applyMatrix4(G.m.matrixWorld); bit(V1.x, V1.y + 0.2, V1.z, rr1() * 1.4, 2.6, 0.8, 0.6, 0.075, 0x9fdcff, 8); }
    if (g.kind === 'rainbow') { for (let i = 0; i < 7; i++) { const w = (t * 0.85 + i * 0.37) % 1.3; if (w > 0.62) continue; const n = floor((t * 0.85 + i * 0.37) / 1.3) * 7 + i * 3; V1.set(((n * 0.37) % 1 - 0.5) * 1.7 * r, r * (0.55 + 0.45 * ((n * 0.71) % 1)), (((n * 0.61) % 1) - 0.4) * L * 0.86); if (V1.z < cut) continue; V1.applyMatrix4(G.m.matrixWorld); const e = sin(w / 0.62 * PI); board(i % 3 ? 7 : 10, V1.x, V1.y, V1.z, (i % 3 ? 1.15 : 0.75) * e, w * 3, 1, 1.0, 1, 1, i % 3 ? 0.86 : 1, e); } for (let i = -1; i < 2; i++) board(8, gx + sin(at.yaw) * i * 2.6, 0.07, mid + cos(at.yaw) * i * 2.6, 6.6, 0, -1, 0.05, 1, 0.84, 0.42, uNight.value ? 0.42 : 0.34); }
    // price tag
    const show = (st === 'wait' || st === 'hauled' || st === 'come' && at.up && g.x < V.swim.x + 1.4) ? 1 : 0; at.tagV += ((show - at.tag) * 190 - at.tagV * (show ? 15 : 30)) * sd; at.tag = clamp(at.tag + at.tagV * sd, 0, 1.25); tag.visible = at.tag > 0.03;
    if (tag.visible) { paintTag(FJ.fmt(g.value), g.kind === 'rainbow'); V1.set(0, r * 0.96, g.kind === 'eel' ? 0.6 : 1.5).applyMatrix4(G.m.matrixWorld); tag.position.copy(V1); tag.rotation.set(0, YAW, -at.roll * 0.8 + (warn ? 0.1 * sin(t * 48) : fight ? 0.22 * sin(t * 15) : 0.04 * sin(t * 1.7)), 'YXZ'); const w = at.tag * (g.kind === 'rainbow' ? 1.12 : 1); tag.scale.set(w, at.tag * (2 - at.tag) * (g.kind === 'rainbow' ? 1.12 : 1), w); const red = (warn || fight) && g.by === 'player'; tagT.offset.y = red ? -0.5 : 0; }
  };

  // What is left at the end: it blinks, looks round at the otter, hops over the shore, splashes and swims off in a huff. Runs on its own clock.
  const HOPS = [[0.62, 0.42, 121.2, -2.2, 1.0], [1.08, 0.4, 122.9, -1.6, 0.9], [1.54, 0.62, 127.0, -0.6, 2.0]], hs = { x: 0, z: 0 };
  const headStep = dt => {
    if (!head.on) { faceM.visible = false; return; } const q = head; q.t += dt; const t = q.t, G = giants[q.kind], u = G.u, L = G.D.len, r = G.D.r, zm = L / 2 - V.head * 0.55; if (t > 4.4) { q.on = false; faceM.visible = false; return; } if (at.on && at.kind === q.kind) { q.on = false; return; }
    let x = T.x, z = T.ring + V.head * 0.45, y = LOG, sq = 0, yaw = 0, pitch = 0, face = 'grumpy', roll = 0; if (t < 0.62) { face = t < 0.28 ? 'surprised' : 'grumpy'; sq = 0.16 * sin(t * 24) * Math.exp(-t * 5); yaw = -0.35 * ss(0.22, 0.42, t); }
    let px = x, pz = z; for (const [t0, d, hx, hz, h] of HOPS) { if (t >= t0) { const e = min(1, (t - t0) / d); if (t0 > 1.5) y = lerp(0, SEA_Y - r * 0.75, e) + h * 4 * e * (1 - e); else if (e < 1) y = lerp(px === T.x ? LOG : 0, 0, e) + h * 4 * e * (1 - e); else y = 0; x = lerp(px, hx, e); z = lerp(pz, hz, e); if (e < 1) { sq = 0.15 * sin(e * PI) - 0.06; pitch = lerp(-0.3, 0.32, e); } else if (t0 < 1.5) sq = -0.24 * sin(clamp((t - t0 - d) / 0.06, 0, 1) * PI) * 1; } px = hx; pz = hz; }
    yaw = lerp(yaw, PI / 2 + 0.25, ss(0.58, 0.85, t)); if (t > 2.16) { const e = t - 2.16; x = 127.0 + e * e * 2.6 + e * 1.2; z = -0.6 + 0.35 * sin(e * 5); y = SEA_Y - r * 0.75 + 0.14 * sin(e * 11) - 1.7 * ss(1.35, 2.2, e); yaw = PI / 2 + 0.32 * sin(e * 9); roll = 0.12 * sin(e * 9); if (q.s < 3) { q.s = 3; drop(127, -0.6, 34, 5.6); K.quake(0.35); for (let i = 0; i < 6; i++) puff(8, 127 + rr1(), 0.4, -0.6 + rr1(), rr1() * 1.4, 1.5, rr1() * 1.4, 0.7, 0.9, 2.8, 0xffffff, 0.8); } else if (e < 1.7 && random() < dt * 12) { bit(x - 1.1, SEA_Y, z + rr1() * 0.5, -1.5 - random() * 2, 2 + random() * 2, rr1(), 0.6, 0.09, K.P.foam, 10); if (random() < 0.45) puff(9, x - 0.9, SEA_Y + 0.07, z, 0, 0, 0, 0.9, 0.9, 3.0, 0xffffff, 0.6); } }
    HOPS.forEach((h, i) => { if (i < 2 && q.s <= i && t > h[0] + h[1]) { q.s = i + 1; snowBurst(h[2], h[3], 14, 2.4); puff(9, h[2], 0.08, h[3], 0, 0, 0, 0.45, 1.2, 4, 0xffffff, 0.8); K.quake(0.4); } });
    q.x = x; q.y = y; q.z = z; O.position.set(x, y + r, z); O.rotation.order = 'YXZ'; O.rotation.set(pitch, yaw, roll); O.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.4); O.updateMatrix(); const m = G.m; V1.set(0, 0, -zm).applyMatrix4(O.matrix); m.position.copy(V1); m.rotation.copy(O.rotation); m.scale.copy(O.scale); m.visible = true;
    u.uCut.value = L / 2 - V.head; u.uFold.value += (0 - u.uFold.value) * min(1, dt * 9); u.uWave.value = u.uBend.value = u.uHeave.value = u.uGlow.value = u.uBelt.value = u.uWob.value = 0; if (t > 2.2) u.uWave.value = 0.12; eyesTo(x, z, yaw, S.player.x, S.player.z, dt, 0.1); setFace(u, G.H, face, dt, 16);
    const zc = L / 2 - V.head, rc = radius(q.kind, zc); m.updateMatrixWorld(); V3.set(rc, rc, 1); O.position.set(0, midY(q.kind, zc), zc + 0.012); O.rotation.set(0, 0, 0); O.scale.copy(V3); O.updateMatrix(); O.matrix.premultiply(m.matrixWorld); faceM.setMatrixAt(0, O.matrix); faceM.instanceMatrix.needsUpdate = true; faceA.array[0] = KINDS.indexOf(q.kind); faceA.array[1] = 0; faceA.needsUpdate = true; faceM.visible = true;
    if (t > 0.3 && t < 1.5 && random() < dt * 9) puff(8, x - 0.3 + rr1() * 0.5, y + r * 2.1, z, rr1() * 0.6, 1.2, 0, 0.5, 0.18, 0.7, 0xffffff, 0.8);
  };

  /* ---------- The ring at work ---------- */
  const CS = [0xffd65a, 0xff8a2a, 0xfff3c0]; let sparkT = 0; const ringStep = (g, dt) => {
    const on = g && g.state === 'track' && g.z0 < T.ring + 0.2, h = S.heat, run = on && (S.player.push || S.helpers.some(q => q.goal === 'push')); uHeat.value += (h - uHeat.value) * min(1, dt * 6); wheelW += ((on ? run ? 6 + h * 13 : 3.4 : g && g.state === 'track' ? 3 : 1.1) - wheelW) * min(1, dt * 3); wheel.rotation.z -= wheelW * dt; wheel.position.x = T.x + (run ? 0.012 * sin(K.time * 60) : 0);
    const near = onScreen(T.x, T.ring, 5); wheel.visible = frameM.visible = near; if (!near) return; const P = K.P; if (h > 0.12) { board(8, T.x, RY + 0.2, T.ring + 0.3, 4.6, 0, 1, 0.2, 1, 0.42, 0.1, h * (uNight.value ? 0.6 : 0.4)); board(8, T.x, 0.06, T.ring + 0.4, 7.5, 0, -1, 0.05, 1, 0.5, 0.14, h * (uNight.value ? 0.65 : 0.4)); }
    if (h > 0.45) for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * PI - 0.02, q = (K.time * 1.7 + i * 0.37) % 1; board(28, T.x + cos(a) * 1.98, RY + sin(a) * 1.98 + q * 0.7, T.ring, (0.55 + 0.6 * h) * (1 - q * 0.7), sin(i + K.time * 5) * 0.2, 1, 0.3, 1, 1, 1, (h - 0.35) * 1.5 * (1 - q)); }
    sparkT -= dt; if (run && sparkT <= 0) { sparkT = lerp(0.06, 0.022, h); const a = random() * TAU, r = V.kinds[g.kind].r + 0.12, w = 2.4 + h * 4, x = T.x + cos(a) * r, y = LOG + V.kinds[g.kind].r + sin(a) * r; bit(x, max(0.1, y), T.ring + 0.12, sin(a) * w + rr1(), -cos(a) * w + 1.5, 1.2 + random() * 1.6, 0.35 + h * 0.25, 0.035 + h * 0.03, CS[floor(random() * 3)], 7); if (random() < 0.3) bit(x, max(0.1, y), T.ring, rr1() * 1.6, 2 + random() * 2, rr1() * 2, 0.55, 0.07, CRUMB[KINDS.indexOf(g.kind)][floor(random() * 3)], 9); if (h > 0.5 && random() < 0.25) puff(7, x, y, T.ring + 0.2, 0, 0, 0, 0.16, 0.3, 0.9, 0xffe9a0); }
    else if (!g || g.state !== 'track') { const q = (K.time * 0.6) % 2.2; if (q < 0.45) { const a = 0.7 + floor(K.time * 0.6 / 2.2) * 2.4, e = sin(q / 0.45 * PI); board(7, T.x + cos(a) * 1.4, RY + sin(a) * 1.4, T.ring + 0.2, 0.95 * e, q * 3, 1, 0.5, 1, 1, 1, e); } }
  };

  /* ---------- The otter: throws, hauls, is dragged, pushes ---------- */
  const ot = { k: 0, push: 0, drag: 0, thr: 9, w: 0, tilt: false, sl: 0, dust: 0 };
  const otter = (me, pl, dt, nc) => {
    const g = S.giant, here = K.zone === 2 && !S.ride, mine = here && g && g.state === 'hauled' && g.by === 'player', fight = mine && g.mood === 'fight' && g.t > 0.5, push = here && pl.push, k = min(1, dt * 11), P = K.P;
    ot.thr = mine && g.t < 0.5 ? g.t : 9; ot.k += ((mine && g.t > 0.42 ? 1 : 0) - ot.k) * k; ot.push += ((push ? 1 : 0) - ot.push) * k; ot.drag += ((fight && !pl.moving ? 1 : 0) - ot.drag) * k; if (!here) ot.k = ot.push = ot.drag = 0;
    if (ot.k < 0.01 && ot.push < 0.01 && ot.thr > 1) { if (ot.tilt) { me.root.rotation.x = me.root.rotation.z = 0; me.root.rotation.order = 'XYZ'; ot.tilt = false; } if (here) { hand.x = pl.x + sin(pl.heading) * 0.3; hand.y = 0.8; hand.z = pl.z + cos(pl.heading) * 0.3; } return; }
    ot.tilt = true; me.hand.visible = false; let tilt = 0; const s = sin(me.walk), to = g ? atan2(at.hx - pl.x, at.hz - pl.z) : pl.heading;
    if (ot.thr < 1) { // a big swing over the shoulder
      const t = ot.thr / 0.5, a = t < 0.34 ? lerp(-1.2, -3.5, ss(0, 0.34, t)) : lerp(-3.5, -1.1, ss(0.34, 0.6, t)); me.root.rotation.y = to; me.armR.rotation.set(a, 0, -0.1); me.armL.rotation.set(lerp(-1.3, -0.4, t), 0, -0.35); me.spine.rotation.x = t < 0.34 ? -0.3 * t / 0.34 : lerp(-0.3, 0.42, ss(0.34, 0.6, t)); me.spine.rotation.y = lerp(-0.5, 0.3, ss(0.3, 0.6, t)); me.root.position.y += 0.22 * sin(clamp((t - 0.25) / 0.5, 0, 1) * PI); me.head.rotation.x = -0.25; }
    else if (ot.k > 0.01) { const K1 = ot.k, back = nc > 0, tug = pl.moving ? 0.5 + 0.5 * s : 0.15 + 0.1 * sin(K.time * 2.5), d = ot.drag, ten = g ? g.tension : 0; // hauls backwards, facing the giant, unless a load on its back would stand in the way
      if (back) { me.armL.rotation.set(0.95 * K1, 0, 0.12); me.armR.rotation.set(0.95 * K1, 0, -0.12); tilt = 0.14 * K1; me.spine.rotation.x += 0.22 * K1; }
      else { me.root.rotation.y = pl.heading + wrap(to - pl.heading) * K1; me.armL.rotation.set(lerp(me.armL.rotation.x, -1.42 + tug * 0.3 - d * 0.2, K1), 0, 0.3 * K1); me.armR.rotation.set(lerp(me.armR.rotation.x, -1.3 + tug * 0.3 - d * 0.2, K1), 0, -0.3 * K1); tilt = (-0.17 - (pl.moving ? 0.1 + tug * 0.06 : 0) - d * 0.16 - ten * 0.1) * K1; me.spine.rotation.x = (-0.1 - tug * 0.12 + d * 0.12) * K1; me.head.rotation.x = 0.06 + ten * 0.1; me.head.rotation.z = ten * 0.06 * sin(K.time * 40); me.tail.rotation.x = 0.35 * K1;
        if (d > 0.02) { me.legL.rotation.x = lerp(me.legL.rotation.x, -0.62, d); me.legR.rotation.x = lerp(me.legR.rotation.x, -0.42 + 0.06 * sin(K.time * 30), d); } }
      ot.dust -= dt; if (ot.dust <= 0 && (d > 0.4 || fight || pl.moving && ten + tug > 0.75)) { ot.dust = 0.07; const q = d > 0.4 ? 1 : 0.5, sx = sin(to), cz = cos(to); bit(pl.x + sx * 0.4 + rr1() * 0.2, 0.08, pl.z + cz * 0.4 + rr1() * 0.2, sx * 1.6 * q + rr1() * 0.6, 1.5 * q + random(), cz * 1.6 * q + rr1() * 0.6, 0.4, 0.06, P.snow, 9); puff(8, pl.x + sx * 0.4, 0.12, pl.z + cz * 0.4, sx * 0.6, 0.3, cz * 0.6, 0.45, 0.2, 0.8 * q + 0.2, P.snow, 0.6); if (ten > 0.4) puff(8, pl.x + rr1() * 0.3, 1.9, pl.z, rr1() * 0.6, 0.8, 0, 0.45, 0.1, 0.25, 0x9fdcff, 0.9); } }
    if (ot.push > 0.01) { const q = ot.push; ot.sl += dt * 15; const w = sin(ot.sl), slip = 0.35 + 0.65 * abs(sin(ot.sl * 0.23)); tilt = lerp(tilt, 0.3, q); me.spine.rotation.x = lerp(me.spine.rotation.x, 0.2 + 0.03 * w, q); me.spine.rotation.z = 0.04 * sin(ot.sl * 0.5) * q; me.armL.rotation.set(lerp(me.armL.rotation.x, -1.92, q), 0, lerp(-0.22, 0.14, q)); me.armR.rotation.set(lerp(me.armR.rotation.x, -1.92, q), 0, lerp(0.22, -0.14, q)); me.head.rotation.x = lerp(me.head.rotation.x, -0.34, q); me.legL.rotation.x = lerp(me.legL.rotation.x, 0.3 + w * 0.85 * slip, q); me.legR.rotation.x = lerp(me.legR.rotation.x, 0.3 - w * 0.85 * slip, q); me.root.position.z += 0.1 * q; me.root.position.y += 0.02 * abs(w) * q; me.tail.rotation.x = 0.3 * q;
      ot.dust -= dt; if (ot.dust <= 0) { ot.dust = 0.08; bit(pl.x + rr1() * 0.25, 0.07, pl.z + 0.35, rr1() * 0.8, 1.3 + random(), 1.4 + random() * 1.2, 0.4, 0.055, P.snow, 9); puff(8, pl.x + rr1() * 0.25, 0.12, pl.z + 0.4, rr1() * 0.3, 0.3, 0.9, 0.42, 0.18, 0.75, P.snow, 0.6); if (random() < 0.16) puff(8, pl.x + rr1() * 0.4, 1.8, pl.z, rr1() * 0.7, 0.9, 0.4, 0.45, 0.1, 0.24, 0x9fdcff, 0.9); } }
    me.root.rotation.x = tilt; me.root.rotation.order = 'YXZ'; me.root.updateMatrixWorld(true); V1.set(0, -0.4, 0.02).applyMatrix4(me.armL.matrixWorld); V2.set(0, -0.4, 0.02).applyMatrix4(me.armR.matrixWorld); if (ot.thr < 1) V1.copy(V2); hand.x = (V1.x + V2.x) / 2; hand.y = (V1.y + V2.y) / 2; hand.z = (V1.z + V2.z) / 2;
  };

  /* ---------- Camera: both the otter and what it works on ---------- */
  const view = { x: 0, z: 0, bump: 0 }, viewStep = (g, dt) => {
    if (S.ride) return; const w = K.view, p = S.player; let sa = 0, sb = 0; if (K.zone !== 2) return;
    const bx = clamp(p.x, 110.5, 120) + UX * 1.5, bz = clamp(p.z, -5, 8) + UZ * 1.5, oa = (p.x - bx) * RX + (p.z - bz) * RZ, ob = (p.x - bx) * UX + (p.z - bz) * UZ, half = K.wide ? 11 : 4.1; let tx = 0, tz = 0, q = 0;
    if (!g && head.on && head.t < 3.5) { q = 1; tx = 128.5; tz = head.z; } if (g) { const e = g.z0 + g.len; if (g.state === 'track') { q = ss(5.5, 2.6, hypot(p.x - g.x, max(0, p.z - e, T.ring - p.z))); tx = T.x + 0.6; tz = T.ring; } else if (g.state === 'head') { tx = min(128.5, head.x || T.x); tz = head.z || T.ring; q = 1; } else { const mid = g.z0 + g.len / 2; q = g.state === 'hauled' && g.by === 'player' ? 1 : g.state === 'come' ? ss(116.5, 119, p.x) * ss(136, 132.5, g.x) : ss(116.5, 119, p.x); tx = visX(g.x) + sin(at.yaw) * g.len * 0.27; tz = mid + cos(at.yaw) * g.len * 0.27; } }
    if (q > 0) { const ga = (tx - bx) * RX + (tz - bz) * RZ, gb = (tx - bx) * UX + (tz - bz) * UZ; sa = clamp((oa + ga) / 2, oa - half, oa + half) * q; sb = clamp((ob + gb) / 2, ob - 4.5, ob + 5.5) * q; }
    const k = 1 - Math.exp(-dt * 2.6); w.x += (RX * sa + UX * sb - w.x) * k; w.z += (RZ * sa + UZ * sb - w.z) * k; if (!q && abs(w.x) + abs(w.z) < 0.01) w.x = w.z = 0;
  };

  /* ---------- What the simulation tells ---------- */
  const event = e => {
    if (K.zone !== 2 || !made) return; const P = K.P; switch (e.type) {
      case 'hook': if (e.by === 'player') puff(8, S.player.x, 0.3, S.player.z, 0, 0.4, 0, 0.4, 0.5, 1.4, P.snow, 0.6); break;
      case 'giant-warn': for (const i of [-1, 1]) { const q = V.kinds[at.kind || 'eel'].len * 0.4, w = i < 0 ? -2.3 : 1.55; spark(at.x + sin(at.yaw) * q + w * RX, at.y + 0.9, at.z + cos(at.yaw) * q + w * RZ, K.time + (i > 0 ? 0.06 : 0), 0, 0.4, 0, 0.75, 0xf2203c, 1.9, 3, 0, 1, 2.5); } // on both sides of its head K.quake(0.25); break;
      case 'giant-fight': for (let i = 0; i < 4; i++) drop(e.x + rr1(), e.z + rr1() * 3.6, 10, 4.4); K.quake(0.55); break;
      case 'rope-snap': R0.mode = 'snap'; R0.t = 0; at.smug = 0; { const x = (R0.ax + R0.bx) / 2, y = (R0.ay + R0.by) / 2, z = (R0.az + R0.bz) / 2; puff(7, x, y, z, 0, 0, 0, 0.3, 0.8, 3.2, 0xffd0a0); for (let i = 0; i < 16; i++) bit(x, y, z, rr1() * 4, 1 + random() * 4, rr1() * 4, 0.7, 0.05 + random() * 0.05, i & 1 ? 0xf3d9a8 : 0xff5a3c, 9); } K.quake(0.8); break;
      case 'giant-land': { at.land = 0; at.sqv = -5.2; K.quake(1.05); for (let i = 0; i < 6; i++) { const z = e.z + (i - 2.5) * 1.5; snowBurst(e.x - 1, z, 7, 2.8); snowBurst(e.x + 1, z, 5, 2.4); puff(8, e.x - 1.5, 0.3, z, -1.4, 0.5, 0, 0.6, 0.8, 2.4, P.snow, 0.75); } for (let i = 0; i < 3; i++) puff(9, e.x, 0.09, e.z + (i - 1) * 3, 0, 0, 0, 0.6, 2, 6.5, 0xffffff, 0.7); break; }
      case 'slice': { const D = V.kinds[e.kind], n = Math.round((D.len - V.head) / V.slice) * (S.built.blades ? 2 : 1), z = (n - e.left - 0.5) * (D.len - V.head) / n - D.len / 2; cutR[e.id & 127] = clamp(radius(e.kind, max(z, -D.len / 2 + SH[e.kind].fin)) / D.r, 0.4, 1); at.cutT = 0; if (at.on) at.sqv += e.helper ? 0.4 : 0.8; const k = KINDS.indexOf(e.kind), y = LOG + D.r; puff(7, e.x, y + D.r * 0.9, e.z, 0, 0, 0, 0.22, 0.9, 2.4 + e.heat * 1.4, e.heat > 0.5 ? 0xffd070 : 0xffffff); for (let i = 0; i < 5; i++) { const a = random() * TAU; bit(e.x + cos(a) * D.r * 0.8, y + sin(a) * D.r * 0.8, e.z - 0.1, cos(a) * 2, 2 + random() * 2.4, -1.5 - random() * 2, 0.6, 0.06 + random() * 0.04, CRUMB[k][i % 3], 9); } if (!e.helper) K.quake(0.16 + e.heat * 0.16); break; }
      case 'slice-catch': { const q = landed[nextLand = (nextLand + 1) % landed.length]; q.t = 0; q.x = e.x; q.z = e.z; q.y = topAt(e.x, e.z); q.k = KINDS.indexOf(e.kind); q.id = nextLand * 1.7; if (onScreen(e.x, e.z, 1)) { for (let i = 0; i < 4; i++) bit(e.x + rr1() * 0.4, q.y + 0.1, e.z + rr1() * 0.4, rr1() * 1.8, 1.8 + random() * 1.4, rr1() * 1.8, 0.5, 0.06, CRUMB[q.k][i % 3], 9); puff(9, e.x, q.y, e.z, 0, 0, 0, 0.3, 0.6, 1.9, 0xffffff, 0.7); puff(7, e.x, q.y + 0.3, e.z, 0, 0.4, 0, 0.3, 0.5, 1.4, 0xfff0b0); } break; }
      case 'giant-done': head.on = true; head.t = head.s = 0; head.kind = e.kind; head.x = T.x; head.z = T.ring; show(e.kind === 'rainbow', KINDS.indexOf(e.kind)); K.confetti(e.x, RY + 1, e.z + 0.6, 30); break;
      case 'giant-come': break;
    } };

  /* ---------- Called by world.js ---------- */
  let made = false, stale = true;
  const build = () => { // on the first visit, behind the white wipe of the ride
    if (!made) { for (const k of KINDS) makeGiant(k); makeTag(); makeRing(); makeSlices(); makeRope(); makeFoam(); made = true; }
    stale = false; if (frameM) { BAY.remove(frameM); frameM.geometry.dispose(); } frameM = frameKit(K.P).mesh(K.matte); frameM.position.set(T.x, 0, T.ring); frameM.frustumCulled = false; BAY.add(frameM);
  };
  const theme = () => { stale = true; uNight.value = K.P.night; uTrue.value = K.P.night ? 0.45 : 0.85; uAdd.value = K.P.night ? 0.42 : 0; };
  const layout = () => { setWheel(); };
  const built = id => { if (id === 'blades' && made) { setWheel(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; puff(7, T.x + cos(a) * 1.7, RY + sin(a) * 1.7, T.ring + 0.3, 0, 0.3, 0, 0.6, 0.3, 1.3); } } };
  const reset = () => { R0.mode = ''; head.on = false; at.id = 0; at.on = false; for (const q of landed) q.t = 9; if (made) { rope.visible = hook.visible = tag.visible = foam.visible = faceM.visible = slices.visible = false; for (const k in giants) giants[k].m.visible = false; } K.view.x = K.view.z = 0; };
  const begin = () => { if (K.zone === 2 && (!made || stale)) build(); };
  let last = 0; const frame = dt => {
    newYear(dt); fxStep(); if (K.zone !== 2) { if (last === 2 && made) { R0.mode = ''; head.on = false; if (!S.ride) K.view.x = K.view.z = 0; } last = K.zone; return; } last = 2;
    const g = S.giant; giantStep(g, dt); if (g && g.state === 'head' && !head.on && head.id !== g.id) { head.on = true; head.t = g.t; head.s = 0; head.kind = g.kind; } if (g && g.state === 'head') head.id = g.id; headStep(dt); ropeStep(g, dt); ringStep(g, dt); fly(dt); viewStep(g, dt);
  };
  return { theme, layout, built, event, reset, begin, frame, otter, helper, crew, rocket, show };
};
