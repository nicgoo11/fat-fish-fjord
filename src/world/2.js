      g.lineWidth = 6; for (let i = 0; i < 3; i++) { const a = i / 3 * PI + PI / 6, c = cos(a), s = sin(a); g.beginPath(); g.moveTo(50 - c * 25, 26 - s * 25); g.lineTo(50 + c * 25, 26 + s * 25); for (const q of [-1, 1]) for (const e of [-0.55, 0.55]) { g.moveTo(50 + q * c * 14, 26 + q * s * 14); g.lineTo(50 + q * (c * 14 + cos(a + e) * 9), 26 + q * (s * 14 + sin(a + e) * 9)); } g.stroke(); }
      for (const [x, y] of [[30, 56], [10, 70], [51, 70], [0, 84], [35, 84], [70, 84]]) { rr(g, x + 1, y, 33, 12, 5); g.fill(); } g.strokeStyle = INK; g.lineWidth = 3; for (const [x, y] of [[30, 56], [10, 70], [51, 70], [0, 84], [35, 84], [70, 84]]) for (const q of [11, 21]) { g.beginPath(); g.moveTo(x + q, y + 1); g.lineTo(x + q + 4, y + 11); g.stroke(); } },
    lights(g) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - PI / 2, q = i % 2 ? 14 : 32; g.lineTo(50 + cos(a) * q, 35 + sin(a) * q); } g.closePath(); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(2, 66); g.quadraticCurveTo(50, 92, 98, 66); g.stroke(); for (const [x, y, t] of [[14, 73, 0.3], [38, 81, 0.1], [62, 81, -0.1], [86, 73, -0.3]]) { g.save(); g.translate(x, y); g.rotate(t); g.beginPath(); g.ellipse(0, 9, 7.5, 11, 0, 0, TAU); g.fill(); g.restore(); } },
    boom(g) { // a chain of logs on the water, ice held back behind it
      g.save(); g.globalAlpha = 0.75; poly(g, 33, 36, 40, 10, 66, 6, 74, 34); g.fill(); g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(52, 9); g.lineTo(47, 21); g.lineTo(56, 32); g.stroke(); g.restore();
      for (const [x, y, t] of [[19, 47, 0.24], [81, 47, -0.24], [50, 54, 0]]) { g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = '#fff'; rr(g, -19, -11, 38, 22, 10); g.fill(); g.fillStyle = INK; g.fillRect(-11, -11, 4.5, 22); g.fillRect(7, -11, 4.5, 22); g.restore(); }
      g.fillStyle = '#fff'; g.lineWidth = 7; for (const y of [74, 90]) { g.beginPath(); g.moveTo(6, y); for (let i = 0; i < 4; i++) g.quadraticCurveTo(17 + i * 22, y + (i & 1 ? 9 : -9), 28 + i * 22, y); g.stroke(); } },
    breaker2(g) { // two crossed picks under a helmet
      for (const s of [-1, 1]) { g.save(); g.translate(50, 60); g.scale(s, 1); g.lineWidth = 9; g.beginPath(); g.moveTo(-30, 36); g.lineTo(25, -14); g.stroke(); g.lineWidth = 11; g.beginPath(); g.moveTo(2, -28); g.quadraticCurveTo(28, -26, 42, 14); g.stroke(); g.restore(); }
      g.fillStyle = INK; g.beginPath(); g.moveTo(18, 40); g.quadraticCurveTo(50, 32, 82, 40); g.quadraticCurveTo(82, -2, 50, -2); g.quadraticCurveTo(18, -2, 18, 40); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(26, 28); g.quadraticCurveTo(26, 2, 50, 2); g.quadraticCurveTo(74, 2, 74, 28); g.closePath(); g.fill(); rr(g, 17, 26, 66, 10, 5); g.fill(); g.fillStyle = INK; g.fillRect(46, 2, 8, 20); },
    trawl(g) { // a net bag between two poles, full of fish
      g.lineWidth = 9; for (const x of [11, 89]) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, 46); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(11, 16); g.quadraticCurveTo(50, 32, 89, 16); g.stroke(); for (const [x, y] of [[30, 22], [50, 25], [70, 22]]) disc(g, x, y, 6);
      g.globalAlpha = 0.34; g.beginPath(); g.moveTo(11, 34); g.quadraticCurveTo(10, 96, 50, 96); g.quadraticCurveTo(90, 96, 89, 34); g.quadraticCurveTo(50, 48, 11, 34); g.fill(); g.globalAlpha = 1; g.beginPath(); g.moveTo(11, 34); g.quadraticCurveTo(10, 96, 50, 96); g.quadraticCurveTo(90, 96, 89, 34); g.stroke();
      fishIcon(g, 37, 51, 14); g.save(); g.translate(60, 67); g.scale(-1, 1); fishIcon(g, 0, 0, 14); g.restore(); fishIcon(g, 42, 82, 12); },
    hollow(g) { // a big mushroom and a small one
      g.beginPath(); g.moveTo(4, 52); g.quadraticCurveTo(4, 6, 44, 6); g.quadraticCurveTo(84, 6, 84, 52); g.quadraticCurveTo(44, 64, 4, 52); g.fill(); g.beginPath(); g.moveTo(31, 56); g.quadraticCurveTo(35, 78, 25, 95); g.lineTo(63, 95); g.quadraticCurveTo(53, 78, 57, 56); g.fill(); g.fillStyle = INK; disc(g, 30, 25, 8, 7); disc(g, 56, 21, 6.5, 5.5); disc(g, 66, 41, 8, 6.5); disc(g, 42, 43, 6, 5); disc(g, 17, 44, 5.5, 4.5);
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(66, 78); g.quadraticCurveTo(66, 60, 83, 60); g.quadraticCurveTo(100, 60, 100, 78); g.quadraticCurveTo(83, 84, 66, 78); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(68, 77); g.quadraticCurveTo(68, 62, 83, 62); g.quadraticCurveTo(98, 62, 98, 77); g.quadraticCurveTo(83, 82, 68, 77); g.fill(); rr(g, 77, 79, 12, 16, 4); g.fill(); },
    forager(g) { // a basket with a mushroom in it
      g.lineWidth = 7; g.beginPath(); g.moveTo(14, 58); g.bezierCurveTo(14, -10, 86, -10, 86, 58); g.stroke(); rr(g, 42, 40, 16, 22, 5); g.fill(); g.beginPath(); g.moveTo(24, 42); g.quadraticCurveTo(24, 16, 50, 16); g.quadraticCurveTo(76, 16, 76, 42); g.quadraticCurveTo(50, 49, 24, 42); g.fill(); g.fillStyle = INK; disc(g, 41, 28, 4.5); disc(g, 58, 26, 4); disc(g, 62, 37, 4.5); disc(g, 47, 38, 3.5); g.fillStyle = '#fff';
      rr(g, 5, 54, 90, 13, 6); g.fill(); g.beginPath(); g.moveTo(11, 70); g.lineTo(89, 70); g.lineTo(79, 97); g.lineTo(21, 97); g.closePath(); g.fill(); g.fillStyle = INK; for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { rr(g, 19 + i * 13 + (j ? 5 : 0) - (j && i > 3 ? 50 : 0), 74 + j * 11, 8, 6, 2); g.fill(); } },
    gondola(g) { // a mug on a cable
      g.lineWidth = 6; g.beginPath(); g.moveTo(2, 24); g.lineTo(98, 4); g.stroke(); disc(g, 40, 16, 7); disc(g, 60, 12, 7); g.lineWidth = 7; g.beginPath(); g.moveTo(50, 14); g.lineTo(50, 27); g.moveTo(22, 52); g.quadraticCurveTo(22, 27, 50, 27); g.quadraticCurveTo(78, 27, 78, 52); g.stroke();
      g.beginPath(); g.moveTo(16, 50); g.lineTo(84, 50); g.lineTo(79, 90); g.quadraticCurveTo(78, 98, 70, 98); g.lineTo(30, 98); g.quadraticCurveTo(22, 98, 21, 90); g.closePath(); g.fill(); g.lineWidth = 8; g.beginPath(); g.arc(85, 71, 11, -1.5, 1.5); g.stroke();
      g.fillStyle = INK; g.fillRect(18, 58, 64, 5); g.beginPath(); g.moveTo(34, 88); g.lineTo(46, 71); g.lineTo(52, 79); g.lineTo(57, 73); g.lineTo(67, 88); g.closePath(); g.fill(); },
    hose(g) { // a coil with its nozzle, three drops
      g.lineWidth = 11; g.beginPath(); g.arc(40, 60, 31, -0.9, TAU - 1.35); g.stroke(); g.beginPath(); g.arc(40, 60, 13, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(59, 36); g.quadraticCurveTo(66, 45, 70, 34); g.stroke(); g.save(); g.translate(75, 24); g.rotate(0.62); rr(g, -12, 0, 24, 12, 4); g.fill(); poly(g, -9, -2, 9, -2, 6, -20, -6, -20); g.fill(); g.restore();
      g.fillStyle = INK; for (let i = 0; i < 9; i++) { const a = -0.55 + i * 0.6; g.save(); g.translate(40 + cos(a) * 31, 60 + sin(a) * 31); g.rotate(a); g.fillRect(-6, -1.6, 12, 3.2); g.restore(); } g.fillStyle = '#fff'; for (const [x, y, q] of [[88, 44, 5], [80, 58, 6], [93, 62, 4.5]]) { g.beginPath(); g.moveTo(x, y - q * 2); g.quadraticCurveTo(x + q * 1.5, y, x, y + q); g.quadraticCurveTo(x - q * 1.5, y, x, y - q * 2); g.fill(); } },
    barista(g) { // a hare and a steaming cup
      for (const [x, t] of [[24, -0.14], [48, 0.16]]) { g.save(); g.translate(x, 32); g.rotate(t); g.beginPath(); g.ellipse(0, -8, 9.5, 27, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(0, -5, 3.6, 17, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.restore(); } disc(g, 36, 65, 30, 27); g.fillStyle = INK; disc(g, 26, 60, 4.4); disc(g, 47, 60, 4.4); poly(g, 32, 70, 41, 70, 36.5, 76); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(36.5, 76); g.quadraticCurveTo(33, 83, 28, 80); g.moveTo(36.5, 76); g.quadraticCurveTo(40, 83, 45, 80); g.stroke();
      const cup = () => { g.beginPath(); g.moveTo(58, 66); g.lineTo(90, 66); g.lineTo(87, 92); g.quadraticCurveTo(86, 97, 81, 97); g.lineTo(67, 97); g.quadraticCurveTo(62, 97, 61, 92); g.closePath(); }; g.lineWidth = 9; g.lineJoin = 'round'; cup(); g.stroke(); g.fillStyle = '#fff'; cup(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(91, 79, 7, -1.5, 1.6); g.stroke(); g.lineWidth = 5; for (const x of [68, 81]) { g.beginPath(); g.moveTo(x, 57); g.bezierCurveTo(x - 9, 49, x + 9, 42, x, 33); g.stroke(); } },
    quarry(g) { // a crystal between round stones
      poly(g, 50, 2, 71, 20, 66, 60, 34, 60, 29, 20); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(29, 21); g.lineTo(44, 27); g.lineTo(56, 27); g.lineTo(71, 21); g.moveTo(44, 27); g.lineTo(42, 60); g.moveTo(56, 27); g.lineTo(58, 60); g.moveTo(44, 27); g.lineTo(50, 4); g.lineTo(56, 27); g.stroke();
      for (const [x, y, a, b] of [[24, 73, 23, 21], [77, 72, 22, 21], [50, 82, 24, 16]]) { g.fillStyle = INK; disc(g, x, y, a + 3.5, b + 3.5); g.fillStyle = '#fff'; disc(g, x, y, a, b); } g.lineWidth = 3.6; g.beginPath(); g.moveTo(16, 62); g.lineTo(23, 71); g.lineTo(18, 80); g.moveTo(82, 60); g.lineTo(77, 70); g.lineTo(85, 78); g.moveTo(47, 72); g.lineTo(53, 81); g.stroke(); },
    plumber(g) { // a badger in a cap, wrench beside it
      disc(g, 17, 44, 10); disc(g, 67, 44, 10); disc(g, 42, 60, 31, 33); g.fillStyle = INK; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(42 + q * 5, 34); g.quadraticCurveTo(42 + q * 24, 36, 42 + q * 21, 62); g.quadraticCurveTo(42 + q * 15, 78, 42 + q * 7, 82); g.quadraticCurveTo(42 + q * 10, 58, 42 + q * 5, 34); g.fill(); } disc(g, 42, 86, 8, 6); g.fillStyle = '#fff'; disc(g, 28, 58, 4); disc(g, 56, 58, 4);
      g.fillStyle = INK; g.beginPath(); g.moveTo(4, 40); g.quadraticCurveTo(42, 24, 80, 40); g.quadraticCurveTo(80, 2, 42, 2); g.quadraticCurveTo(4, 2, 4, 40); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(12, 32); g.quadraticCurveTo(42, 20, 72, 32); g.quadraticCurveTo(70, 7, 42, 7); g.quadraticCurveTo(14, 7, 12, 32); g.fill(); rr(g, 26, 25, 62, 8, 4); g.fill();
      g.save(); g.translate(87, 70); g.rotate(0.12); rr(g, -5, -10, 10, 40, 5); g.fill(); g.lineWidth = 8; g.beginPath(); g.arc(0, -17, 9, -0.75, PI + 0.75); g.stroke(); g.restore(); },
    miner(g) { // a cart full of crystals and a pick
      for (const [x, y, t, q] of [[32, 34, -0.35, 1], [52, 27, 0.05, 1.25], [71, 36, 0.4, 0.95]]) { g.save(); g.translate(x, y); g.rotate(t); g.scale(q, q); poly(g, 0, -19, 10, -8, 8, 20, -8, 20, -10, -8); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -8); g.lineTo(0, -3); g.lineTo(10, -8); g.moveTo(0, -3); g.lineTo(0, 20); g.stroke(); g.restore(); }
      g.fillStyle = INK; g.fillRect(8, 46, 86, 5); g.fillStyle = '#fff'; rr(g, 8, 50, 84, 9, 4); g.fill(); poly(g, 13, 61, 87, 61, 76, 84, 24, 84); g.fill(); for (const x of [32, 68]) { g.fillStyle = INK; disc(g, x, 87, 13); g.fillStyle = '#fff'; disc(g, x, 87, 9); g.fillStyle = INK; disc(g, x, 87, 3.4); } g.fillStyle = INK; for (const x of [34, 50, 66]) g.fillRect(x - 1.7, 64, 3.4, 9); },
    ship(g) { poly(g, 47, 6, 47, 64, 10, 64); g.fill(); poly(g, 55, 16, 88, 64, 55, 64); g.fill(); g.beginPath(); g.moveTo(4, 70); g.lineTo(96, 70); g.quadraticCurveTo(88, 95, 72, 95); g.lineTo(26, 95); g.quadraticCurveTo(10, 95, 4, 70); g.fill(); }
  };
  const PAD_W = 256, PAD_H = 272;
  const drawPad = (g, icon, rem, k, rich) => {
    g.clearRect(0, 0, PAD_W, PAD_H); rr(g, 16, 16, 224, 240, 34); g.fillStyle = 'rgba(28,48,78,.80)'; g.fill();
    g.save(); g.clip(); if (k > 0) { const y = 256 - 240 * k, gr = g.createLinearGradient(0, 256, 0, 16); gr.addColorStop(0, '#1fa87f'); gr.addColorStop(1, '#4fe0ae'); g.fillStyle = gr; g.fillRect(16, y, 224, 240 * k); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(16, y - 3, 224, 6); } g.restore();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; rr(g, 24, 24, 208, 224, 28); g.stroke();
    // Corner brackets
    g.strokeStyle = rich ? '#ffd84a' : '#ffffff'; g.lineWidth = 12; g.lineCap = g.lineJoin = 'round';
    for (const [x, y, sx, sy] of [[8, 8, 1, 1], [248, 8, -1, 1], [8, 264, 1, -1], [248, 264, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * 52); g.lineTo(x, y + sy * 26); g.quadraticCurveTo(x, y, x + sx * 26, y); g.lineTo(x + sx * 52, y); g.stroke(); }
    g.save(); g.translate(64, 36); g.scale(1.28, 1.28); g.fillStyle = g.strokeStyle = '#ffffff'; g.lineCap = g.lineJoin = 'round'; ICONS[icon](g); g.restore();
    // Price
    const txt = FJ.fmt(rem); g.font = '900 58px ' + FONT; const w = g.measureText(txt).width, x = 128 - (w + 62) / 2;
    drawNote(g, x, 189, 54, 34, false); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineWidth = 9; g.strokeStyle = 'rgba(18,34,60,.85)'; g.strokeText(txt, x + 62, 227); g.fillStyle = '#fff'; g.fillText(txt, x + 62, 227);
  };
  // What months of work leave on the yard floor: a painted haul lane, drag grooves, footprints, ice puddles. Covers x -7..7, z -7.6..8.4.
  const YARD = [{ x: -7, z: -7.6, w: 14, d: 16 }, { x: -17, z: -7.6, w: 10, d: 16 }, { x: -6.5, z: 8.35, w: 13.4, d: 2.1 }]; // main yard, west yard, river bank
  const yardTex = (west, night) => {
    const bank = west === 2, Y = YARD[west], K = west ? 56 : 72, c = canvasOf(Y.w * K, Y.d * K), g = c.getContext('2d'), rnd = seeded(12); g.lineCap = g.lineJoin = 'round'; g.scale(K, K); g.translate(-Y.x, -Y.z);
    const brown = night ? '110,70,130' : '168,108,72', path = p => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); };
    // Worn paths, built up from soft wide strokes
    for (const p of bank ? [[-4.6, 8.3, -4.2, 9.2, -3.8, 10.4], [0.4, 8.3, 0, 9.2, 0.6, 10.4], [4.4, 8.3, 4.6, 9.2, 4.2, 10.4]] : west ? [[-7.95, 0.8, -9.8, 0.0, -11.4, -5.6], [-12, -5.6, -10, -4.8, -8.9, -6], [-7.95, 3.8, -10, 5.2, -12.5, 7.4], [-12.2, 4.6, -13, 5.6, -12.5, 8.3]] : [[5.2, -1.6, 2.6, -1.0, 0.9, 1.1], [5.4, 1.9, 3, 1.7, 0.9, 1.2], [5.2, 5.4, 2.6, 4.8, 0.9, 1.4], [-4.7, 2.6, -5.5, -1.6, -3.0, -5.7], [-2.6, -5.8, 0, -5.0, 2.2, -5.8], [2.4, -5, 3.6, -3, 4.8, -1.6], [0.4, 8.4, 0.2, 5.0, 0.9, 1.6]]) for (let w = 0; w < 6; w++) { g.strokeStyle = 'rgba(' + brown + ',.045)'; g.lineWidth = 1.7 - w * 0.24; path(p); g.stroke(); }
    if (!west) { // drag grooves
    for (const z of [-1.6, 1.9, 5.4]) for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.34)' : 'rgba(' + brown + ',.26)'; g.lineWidth = 0.055; const o = (i - 2) * 0.17; path([5.0, z + o, 3.0, lerp(z, 1.3, 0.35) + o, 0.95, 1.2 + o * 0.7]); g.setLineDash([0.9 + rnd(), 0.25 + rnd() * 0.4]); g.stroke(); } g.setLineDash([]);
    // Painted lane: two dashed edges and chevrons that point at the saw
    g.strokeStyle = 'rgba(255,252,244,.82)'; g.lineWidth = 0.11; g.setLineDash([0.55, 0.36]); path([5.5, -2.75, 2.6, -1.4, 0.75, 0.1]); g.stroke(); path([5.5, 6.7, 2.4, 5.4, 0.75, 2.35]); g.stroke(); g.setLineDash([]);
    g.strokeStyle = night ? 'rgba(255,140,200,.85)' : 'rgba(242,103,78,.72)'; g.lineWidth = 0.17; for (let i = 0; i < 4; i++) { const x = 4.55 - i * 0.95; g.globalAlpha = 0.55 + i * 0.14; g.beginPath(); g.moveTo(x + 0.26, 1.5 - 0.36); g.lineTo(x - 0.12, 1.5); g.lineTo(x + 0.26, 1.5 + 0.36); g.stroke(); } g.globalAlpha = 1;
    }
    // Footprints: boots of the otter, three-toed penguin and puffin feet
    const boot = (x, z, a, s) => { g.save(); g.translate(x, z); g.rotate(a); g.fillStyle = 'rgba(' + brown + ',.38)'; g.beginPath(); g.ellipse(0, -0.05 * s, 0.075, 0.12, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 0.13, 0.06, 0.055, 0, 0, TAU); g.fill(); g.restore(); };
    const toes = (x, z, a) => { g.save(); g.translate(x, z); g.rotate(a); g.strokeStyle = 'rgba(' + brown + ',.36)'; g.lineWidth = 0.045; for (const t of [-0.55, 0, 0.55]) { g.beginPath(); g.moveTo(0, 0.07); g.lineTo(sin(t) * 0.17, 0.07 - cos(t) * 0.17); g.stroke(); } g.restore(); };
    const walk = (x0, z0, x1, z1, bend, fn) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 0.36), nx = -(z1 - z0) / L, nz = (x1 - x0) / L; for (let i = 0; i < n; i++) { const t = i / n, b = sin(t * PI) * bend, q = (i & 1 ? 1 : -1) * 0.13 + b, a = Math.atan2(x1 - x0, -(z1 - z0)) + cos(t * PI) * bend * 0.35; fn(x0 + (x1 - x0) * t + nx * q, z0 + (z1 - z0) * t + nz * q, a, 1); } };
    if (bank) { for (const x of [-5.4, -3.2, -1.5, 0.9, 2.6, 5.2]) walk(x, 8.45, x + 0.5 * sin(x * 3), 10.3, 0.12, x * 2 % 3 < 1 ? boot : toes); for (const x of [-2.4, 1.6, 3.6]) for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(' + brown + ',.26)'; g.lineWidth = 0.055; path([x + i * 0.17, 10.3, x + 0.3 + i * 0.17, 9.4, x - 0.2 + i * 0.17, 8.4]); g.stroke(); } }
    else if (west) { walk(-7.2, 4.4, -12.2, 7.4, 0.7, boot); walk(-7.4, 0.4, -10.6, -5.0, -0.7, boot); walk(-8.4, -4.8, -7.2, -0.6, 0.4, toes); walk(-13.6, -5.4, -15.6, 1.2, -0.7, toes); walk(-15.4, 3.4, -13.2, 7.4, -0.5, boot); walk(-10.2, 1.2, -9.2, 6.6, 0.5, toes); }
    else { walk(-4.6, 3.2, -4.4, 7.4, 0.5, boot); walk(1.6, 3.0, 4.6, 6.6, -0.6, boot); walk(-1.2, -2.0, 1.6, -5.0, 0.5, boot); walk(4.6, -4.6, 5.8, -2.6, 0.2, boot); walk(-5.4, -0.4, -3.4, -5.4, -0.6, toes); walk(-0.6, -5.2, -5.9, -1.6, 0.7, toes); walk(-1.6, 4.0, -5.4, 7.2, 0.6, toes); walk(4.9, -5.9, 1.2, -3.4, 0.4, toes); walk(-1.0, 7.2, 3.6, 7.5, 0.25, boot); }
    // Frozen puddles near the edges
    for (const [x, z, r, s] of bank ? [] : west ? [[-15.7, -6.2, 0.62, 2], [-15.8, 6.8, 0.7, 1], [-8.6, 7.2, 0.45, 5], [-9.4, 2.9, 0.38, 3]] : [[-5.6, 7.0, 0.72, 1], [5.6, -4.3, 0.55, 2], [-6.1, 2.9, 0.42, 3], [0.6, -7.0, 0.5, 4], [4.4, 7.4, 0.45, 5], [-1.6, 5.7, 0.36, 6]]) { const blob = q => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, w = r * q * (1 + 0.16 * sin(a * 2 + s) + 0.1 * sin(a * 3 + s * 2)); g.lineTo(x + cos(a) * w * 1.35, z + sin(a) * w * 0.85); } g.closePath(); }; g.fillStyle = 'rgba(' + brown + ',.25)'; blob(1.14); g.fill(); g.fillStyle = night ? 'rgba(130,190,240,.9)' : 'rgba(176,226,236,.92)'; blob(1); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.05; g.beginPath(); g.ellipse(x - r * 0.3, z - r * 0.12, r * 0.62, r * 0.3, 0, PI * 1.05, PI * 1.6); g.stroke(); g.lineWidth = 0.035; g.beginPath(); g.moveTo(x + r * 0.2, z + r * 0.3); g.lineTo(x + r * 0.6, z); g.stroke(); }
    if (west !== 1) { g.globalCompositeOperation = 'destination-out'; for (const [a, b] of bank ? [[Y.z, Y.z + 0.5], [Y.z + Y.d, Y.z + Y.d - 0.5]] : [[Y.z + Y.d, Y.z + Y.d - 0.5]]) { const q = g.createLinearGradient(0, a, 0, b); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(Y.x, min(a, b), Y.w, 0.5); } }
    return texOf(c);
  };
  const cashPadTex = () => {
    const c = canvasOf(256, 256), g = c.getContext('2d'); rr(g, 14, 14, 228, 228, 30); g.fillStyle = 'rgba(38,166,128,.62)'; g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 11; g.setLineDash([34, 20]); g.lineCap = 'round'; rr(g, 14, 14, 228, 228, 30); g.stroke(); g.setLineDash([]); g.globalAlpha = 0.9; drawNote(g, 62, 95, 132, 66, false); return texOf(c);
  };

  /* ---------- Shader patching ---------- */
  // Adds uniforms and small code pieces to a stock material. `key` must be unique per distinct code.
  const patch = (mat, key, o) => {
    const rep = (s, at, add, before) => add ? s.replace(at, before ? add + '\n' + at : at + '\n' + add) : s;
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, o.uni);
      sh.vertexShader = rep(rep(sh.vertexShader, '#include <common>', o.vPars), '#include <begin_vertex>', o.vMain);
      let f = rep(sh.fragmentShader, '#include <common>', o.fPars);
      f = rep(f, '#include <map_fragment>', o.fCut, true); f = rep(f, '#include <color_fragment>', o.fColor); f = rep(f, '#include <normal_fragment_maps>', o.fNormal);
      sh.fragmentShader = rep(f, '#include <output_fragment>', o.fOut, true);
    };
    mat.customProgramCacheKey = () => key; return mat;
  };
  const RIM = 'float rimF = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.); outgoingLight += uRim * rimF * (.35 + .65 * diffuseColor.rgb); outgoingLight = mix(outgoingLight, .86+.14*(1.-exp(-(outgoingLight-.86)/.14)), step(.86, outgoingLight));';
  // A soft studio window mirrored in glossy things, up and to the left of the view.
  const GLOSS = 'vec3 mir = reflect(-normalize(vViewPosition), normal); outgoingLight += uRim * smoothstep(.80, .92, dot(mir, normalize(vec3(-.42,.74,.52)))) * uGloss;';

  // Off the grill: golden brown with dark bars. `u` runs across the bars.
  const BROWN = 'varying float vBr; varying vec3 vLp; vec3 browned(vec3 o, float u, float on){ float l = dot(o, vec3(.3,.59,.11)); vec3 b = mix(o*vec3(.95,.50,.17), vec3(.86,.36,.07)*(.45+l*.85), .72); return mix(b, vec3(.16,.045,.015), smoothstep(.45,.80,sin(u))*.82*on); }';

  /* ---------- Small shared models ---------- */
  const snowTop = (base, snow, from = 0.35) => (c, x, y, z, nx, ny) => { c.copy(ny > from ? snow : base); };
  const col = n => new THREE.Color(n);
  const mix = (a, b, k) => col(a).lerp(col(b), k).getHex();

  const pine = (k, P, x, z, s, y = 0, turn = 0) => k.at([x, y - 0.05, z], [0, turn, 0], s, () => {
    k.add(cyl(0.13, 0.19, 0.6, 7), P.woodDark, { p: [0, 0.3, 0] });
    for (const [h, r, t] of [[0.42, 0.95, 0.95], [1.08, 0.74, 0.86], [1.68, 0.5, 0.84]]) {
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
     parts: 0 body, 1 scarf (tint A), 4 / 5 flippers, 10 bobble hat, 11 ear muffs (tint B), 12 the pointed hat of the market's customers, 20 hat bits that stay white;
     for the peak ('cold'): 13 a striped blanket and a cap with ear flaps (tint B), 23 the wool on it that stays white */
  const penguinGeo = pointed => {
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
    if (pointed !== 'cold') k.at([0, 1.07, -0.075], [-0.38, 0, 0], 1, () => { // hat sits back so the eyes stay clear
      k.add(dome(0.262, 9, 3), 0xffffff, { s: [1, 1.05, 1], part: 10, ao: 0.1 }); k.add(ring(0.25, 0.05, 3, 10), 0xffffff, { p: [0, 0.01, 0], r: [PI / 2, 0, 0], part: 20, ao: 0.1 }); k.add(ball(0.095, 6, 4), 0xffffff, { p: [0, 0.32, 0], part: 20, ao: 0.1 });
    });
    k.add(ring(0.31, 0.03, 3, 8, PI), 0xffffff, { p: [0, 0.93, 0], part: 11, ao: 0 });
    if (pointed === 'cold') { // wrapped up to the beak
      const a = col(0xffffff), b = col(0xb8b0c4), wrapG = new THREE.LatheGeometry([[0.47, 0.13], [0.455, 0.3], [0.43, 0.48], [0.375, 0.66], [0.31, 0.8]].map(p => new THREE.Vector2(p[0], p[1])), 11, 0.5, TAU - 1.0);
      k.add(wrapG, (c, x, y) => c.copy(y > 0.2 && y < 0.4 || y > 0.6 ? b : a), { part: 13, ao: 0.1 }); k.add(ring(0.31, 0.085, 3, 9), 0xffffff, { p: [0, 0.76, 0], r: [PI / 2, 0, 0], part: 13, ao: 0.1 }); k.add(ring(0.465, 0.03, 2, 9, TAU - 1.0), 0xffffff, { p: [0, 0.14, 0], r: [PI / 2, 0, PI / 2 + 0.5], part: 23, ao: 0 });
      k.at([0, 1.06, -0.05], [-0.26, 0, 0], 1, () => { k.add(dome(0.275, 10, 3), 0xffffff, { s: [1.02, 0.95, 1.02], part: 13, ao: 0.1 }); k.add(ring(0.272, 0.07, 4, 10), 0xffffff, { p: [0, 0.02, 0], r: [PI / 2, 0, 0], part: 23, ao: 0.1 }); for (const s of [-1, 1]) k.add(ball(0.12, 6, 4), 0xffffff, { p: [s * 0.29, -0.14, 0.02], s: [0.5, 1.35, 0.85], part: 23, ao: 0.1 }); });
    } else if (pointed) k.at([0, 1.06, -0.075], [-0.34, 0, 0], 1, () => {
      const g = lathe([[0.265, 0], [0.25, 0.13], [0.21, 0.13], [0.21, 0.13], [0.2, 0.26], [0.16, 0.26], [0.15, 0.39], [0.11, 0.39], [0.1, 0.5], [0.035, 0.62]].filter((p, i) => i !== 3), 10), A = g.attributes.position, red = col(0xe23b3f), wh = col(0xffffff), bend = y => 0.5 * y * y; g.computeVertexNormals();
      for (let i = 0; i < A.count; i++) A.setX(i, A.getX(i) + bend(A.getY(i)));
      k.add(g, (c, x, y) => c.copy(y > 0.2 && y < 0.34 || y > 0.45 ? wh : red), { part: 12, ao: 0.05 }); k.add(ring(0.255, 0.06, 4, 10), 0xffffff, { p: [0, 0.01, 0], r: [PI / 2, 0, 0], part: 12, ao: 0.1 }); k.add(ball(0.095, 7, 5), 0xffffff, { p: [bend(0.66) + 0.01, 0.66, 0], part: 12, ao: 0.1 });
    });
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
