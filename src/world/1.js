/* Fat Fish Fjord: everything you see. Reads sim.state, draws it with Three.js, never writes back.
   Order of this file: palettes, geometry kit, canvas art, materials, models, then createWorld() with the live scene. */
{
  const FJ = window.FJ, TAU = Math.PI * 2, { sin, cos, abs, min, max, PI } = Math;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const wrap = a => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
  const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const SEA_Y = -0.3, KINDS = ['salmon', 'tuna', 'glacier', 'gold'];

  /* ---------- Palettes: harbor % 3 ---------- */
  // `lit` and `shade` are the colours white snow should have in the sun and in shadow; the lights are worked out from them.
  const THEMES = [
    { // Dawn Fjord
      sky: 0xf6cdc0, lit: 0xfff5f3, shade: 0xc0b3dc, bounce: 0xf0c4b8, elev: 0.66, rim: 0xffd9c2, rimK: 0.5,
      snow: 0xfffaf6, snow2: 0xeadff3, floor: 0xf8dfca, floor2: 0xe6bd9c, ice: 0xbfe6ea,
      berg: 0x4cc0e6, berg2: 0xdff8ff, shallow: 0x74dbca, deep: 0x1f929f, foam: 0xffffff, glint: 0xffe6cc, glintK: 0.5,
      wood: 0xc9875a, woodDark: 0x93583d, woodPale: 0xeabd86, pine: 0x3a9682, pine2: 0x2a7469, rock: 0x9c93b8,
      main: 0xf2674e, second: 0x2c9f98, cream: 0xfff1da, metal: 0xc3cfdc, metal2: 0x5d6d8a, machine: 0x2d8d95, yellow: 0xffc233, navy: 0x2b3b60,
      scarves: [0xf2674e, 0xffc233, 0x2c9f98, 0xf48fb1, 0x7a6ff0, 0xffffff], glow: 0xffd98a, night: 0
    },
    { // Noon Floe
      sky: 0xc4e6fb, lit: 0xffffff, shade: 0x9ab8f0, bounce: 0xc4dcf5, elev: 0.86, rim: 0xe2f2ff, rimK: 0.45,
      snow: 0xffffff, snow2: 0xdce9fb, floor: 0xf4e8d4, floor2: 0xdcc8aa, ice: 0xa9e2f7,
      berg: 0x3aa8f2, berg2: 0xe2f6ff, shallow: 0x4fd2f2, deep: 0x1470d6, foam: 0xffffff, glint: 0xffffff, glintK: 0.45,
      wood: 0xd89a60, woodDark: 0x9a6038, woodPale: 0xf3cd90, pine: 0x2f9d6e, pine2: 0x1f7a58, rock: 0x8796b5,
      main: 0xee4b52, second: 0x2a78e4, cream: 0xfffaf0, metal: 0xcfdbe8, metal2: 0x566a92, machine: 0x2a66c8, yellow: 0xffcc2e, navy: 0x20386e,
      scarves: [0xee4b52, 0xffcc2e, 0x2a78e4, 0xff8a3c, 0x23b58a, 0xffffff], glow: 0xfff0b8, night: 0
    },
    { // Aurora Bay
      sky: 0x40408e, lit: 0xd3d6ff, shade: 0x7d7bce, bounce: 0x6a5fb4, elev: 0.78, rim: 0x9fe8ff, rimK: 0.55,
      snow: 0xe6e8ff, snow2: 0xc0c3f2, floor: 0xd2afc6, floor2: 0xae89b4, ice: 0x8fc6ee,
      berg: 0x4fc6ff, berg2: 0xd2f4ff, shallow: 0x3f9ec9, deep: 0x26358c, foam: 0xd6ecff, glint: 0x7dffd0, glintK: 0.5,
      wood: 0xb87a5e, woodDark: 0x7d4c50, woodPale: 0xdeb08a, pine: 0x2f7f86, pine2: 0x255e78, rock: 0x7c78b4,
      main: 0xf0559a, second: 0x2fc4a4, cream: 0xffeeda, metal: 0xc0c8ec, metal2: 0x565aa0, machine: 0x5b4fc4, yellow: 0xffc845, navy: 0x2a2a66,
      scarves: [0xff5f9e, 0xffc845, 0x37e0b4, 0x6fc3ff, 0xff8f5a, 0xffffff], glow: 0xffc266, night: 1
    }
  ];

  /* ---------- Coastline: positive = water. The same function exists in GLSL for the ground and sea shaders. ---------- */
  const coast = z => 7.95 + 0.28 * sin(z * 0.62 + 1) + 0.16 * sin(z * 1.43 + 0.5) + 4.2 * (1 - ss(-21, -10, z));
  const south = x => lerp(11.9 + 0.4 * sin(x * 0.55) + 0.2 * sin(x * 1.21 + 2) + 7 * (1 - ss(-30, -19, x)), 10.45 + 0.12 * sin(x * 1.3) + 0.08 * sin(x * 2.9 + 1), ss(-11, -8.2, x)); // yard side of the river, then the ship's berth
  const ISLE = { x: 0.2, z: 18.4, hx: 9.2, hz: 2.55 }; // far bank of the river
  const isleD = (x, z) => { const a = abs(x - ISLE.x) - ISLE.hx + 2.3, b = abs(z - ISLE.z) - ISLE.hz + 2.3; return Math.hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 2.3 + 0.16 * sin(x * 0.9) + 0.09 * sin(x * 2.3 + 1); };
  const seaD = (x, z) => { const a = x - coast(z), b = z - south(x), h = max(2.6 - abs(a - b), 0) / 2.6; return min(max(a, b) + h * h * 0.65, isleD(x, z)); };
  const SEA_GLSL = `
    float seaD(vec2 p){
      float a = p.x - (7.95 + .28*sin(p.y*.62+1.) + .16*sin(p.y*1.43+.5) + 4.2*(1.-smoothstep(-21.,-10.,p.y)));
      float b = p.y - mix(11.9 + .4*sin(p.x*.55) + .2*sin(p.x*1.21+2.) + 7.*(1.-smoothstep(-30.,-19.,p.x)), 10.45 + .12*sin(p.x*1.3) + .08*sin(p.x*2.9+1.), smoothstep(-11.,-8.2,p.x));
      float h = max(2.6-abs(a-b),0.)/2.6; vec2 q = abs(p-vec2(.2,18.4))-vec2(9.2,2.55)+2.3;
      return min(max(a,b)+h*h*.65, length(max(q,0.))+min(max(q.x,q.y),0.)-2.3 + .16*sin(p.x*.9) + .09*sin(p.x*2.3+1.)); }`;
  const landY = (x, z) => {
    const d = seaD(x, z), up = max(1 - ss(-34, -19.5, z), 1 - ss(-30, -18.6, x));
    return up * (1.7 + 0.9 * sin(x * 0.35 + z * 0.2) + 0.6 * sin(x * 0.2 - z * 0.4)) * ss(1, 6, -d) - 0.95 * ss(-0.6, 0.4, d) - 2 * ss(0.4, 3, d);
  };

  /* ---------- Geometry kit: collects coloured pieces and bakes them into one mesh ---------- */
  class Kit {
    constructor(withPart) { this.pos = []; this.nor = []; this.col = []; this.uv = []; this.part = withPart ? [] : null; this.idx = []; }
    /* color: hex, or fn(c, x, y, z, nx, ny, nz) in the piece's own space.
       t: p place, r turn, o turn order, s size (number or three), ao darkening toward its foot, uv [u, v] or fn(u, v, x, y, z) -> [u, v], part number */
    add(geo, color, t = {}) {
      const P = geo.attributes.position, N = geo.attributes.normal, UV = geo.attributes.uv, base = this.pos.length / 3, n = P.count;
      const s = t.s === undefined ? [1, 1, 1] : t.s.length ? t.s : [t.s, t.s, t.s], p = t.p || [0, 0, 0], r = t.r || [0, 0, 0];
      const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], t.o || 'XYZ')), new THREE.Vector3(...s));
      if (this.base) m.premultiply(this.base);
      const nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3(), w = new THREE.Vector3(), c = new THREE.Color(), fixed = typeof color === 'number' ? new THREE.Color(color) : null;
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m); w.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        this.pos.push(v.x, v.y, v.z); this.nor.push(w.x, w.y, w.z); lo = min(lo, v.y); hi = max(hi, v.y);
        const u = UV ? UV.getX(i) : 0, q = UV ? UV.getY(i) : 0;
        if (typeof t.uv === 'function') this.uv.push(...t.uv(u, q, P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i))); else if (t.uv) this.uv.push(t.uv[0], t.uv[1]); else this.uv.push(u, q);
        if (this.part) this.part.push(t.part || 0);
      }
      const ao = t.ao === undefined ? 0.16 : t.ao;
      for (let i = 0; i < n; i++) {
        if (fixed) c.copy(fixed); else color(c, P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i));
        const k = 1 - ao * Math.pow(1 - (this.pos[(base + i) * 3 + 1] - lo) / (hi - lo || 1), 1.4);
        this.col.push(c.r * k, c.g * k, c.b * k);
      }
      const flip = m.determinant() < 0, I = geo.index, cnt = I ? I.count : n;
      for (let i = 0; i < cnt; i += 3) {
        const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, d = I ? I.getX(i + 2) : i + 2;
        this.idx.push(base + a, base + (flip ? d : b), base + (flip ? b : d));
      }
      return this;
    }
    // Pieces added inside fn are placed relative to p / r / s.
    at(p, r, s, fn) {
      const keep = this.base, q = s === undefined ? 1 : s, m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), new THREE.Vector3(q, q, q));
      this.base = keep ? m.premultiply(keep) : m; fn(this); this.base = keep; return this;
    }
    geometry(o = {}) {
      const g = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k);
      g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nor, 3)); g.setAttribute('color', f(this.col, 3));
      if (o.uv) g.setAttribute('uv', f(this.uv, 2));
      if (this.part) g.setAttribute('aPart', f(this.part, 1));
      g.setIndex(this.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
      return g;
    }
    mesh(mat, o = {}) { const m = new THREE.Mesh(this.geometry(o), mat); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; return m; }
  }

  // Box with rounded edges and smooth normals.
  const rbox = (w, h, d, r = 0.06, n = 1) => {
    const k = n * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, k, k, k), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3();
    r = min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
    const inner = [w / 2 - r, h / 2 - r, d / 2 - r], off = c => { const i = Math.round((c + 0.5) * k); return i <= n ? -Math.tan((n - i) / n * PI / 4) : Math.tan((i - n - 1) / n * PI / 4); };
    for (let i = 0; i < P.count; i++) {
      const c = [P.getX(i), P.getY(i), P.getZ(i)];
      v.set(off(c[0]), off(c[1]), off(c[2])).normalize(); N.setXYZ(i, v.x, v.y, v.z);
      P.setXYZ(i, Math.sign(c[0]) * inner[0] + v.x * r, Math.sign(c[1]) * inner[1] + v.y * r, Math.sign(c[2]) * inner[2] + v.z * r);
    }
    return g;
  };
  const ball = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b);
  const dome = (r, a = 12, b = 5, cut = 0.5) => new THREE.SphereGeometry(r, a, b, 0, TAU, 0, PI * cut);
  const caps = (r, len, a = 3, b = 9) => new THREE.CapsuleGeometry(r, len, a, b);
  const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  const ring = (R, r, a = 6, b = 16, arc = TAU) => new THREE.TorusGeometry(R, r, a, b, arc);
  const lathe = (pts, n = 14) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
  const tube = (pts, r, seg = 12, n = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, n);
  // Flat outline pushed out to a rounded plate, centred on its thickness.
  const plate = (draw, depth, bevel = 0.03, curve = 5) => {
    const sh = new THREE.Shape(); draw(sh);
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: curve, steps: 1 });
    g.translate(0, 0, -depth / 2); return g;
  };
  // Smooth curve through [x, y] knots.
  const spline = pts => x => {
    let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
    const p1 = pts[i], p2 = pts[i + 1], p0 = pts[i - 1] || p1, p3 = pts[i + 2] || p2, h = p2[0] - p1[0], t = clamp((x - p1[0]) / h, 0, 1);
    const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * h, m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[1] + (t3 - t2) * m2;
  };

  /* ---------- Canvas art. Every texture is painted here once. ---------- */
  const FONT = '"Lilita One", "Arial Rounded MT Bold", Nunito, "Arial Black", sans-serif';
  const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const texOf = (c, o = {}) => {
    const t = new THREE.CanvasTexture(c); t.encoding = o.raw ? THREE.LinearEncoding : THREE.sRGBEncoding; t.anisotropy = 4;
    if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
  const disc = (g, x, y, r, r2 = r) => { g.beginPath(); g.ellipse(x, y, r, r2, 0, 0, TAU); g.fill(); };

  // Tiling cloud noise in three channels: broad, medium, fine.
  const noiseTex = () => {
    const S = 256, c = canvasOf(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), rnd = seeded(7);
    const layer = n => { const a = Array.from({ length: n * n }, rnd); return (x, y) => { const fx = x / S * n, fy = y / S * n, ix = Math.floor(fx), iy = Math.floor(fy), u = ss(0, 1, fx - ix), v = ss(0, 1, fy - iy), q = (i, j) => a[(j % n) * n + i % n]; return lerp(lerp(q(ix, iy), q(ix + 1, iy), u), lerp(q(ix, iy + 1), q(ix + 1, iy + 1), u), v); }; };
    const L = [4, 8, 16, 32, 64, 128].map(layer);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4, l = L.map(f => f(x, y));
      im.data[i] = 255 * (l[0] * 0.55 + l[1] * 0.28 + l[2] * 0.17); im.data[i + 1] = 255 * (l[1] * 0.3 + l[2] * 0.4 + l[3] * 0.3); im.data[i + 2] = 255 * (l[4] * 0.5 + l[5] * 0.5); im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return texOf(c, { raw: true, wrap: true });
  };

  // Fish skin: x runs nose to tail, y runs back to belly (both sides mirror it). Below row 256: fin rays and a white patch.
  const SKIN = {
    salmon:  { stops: [[0, '#e2402f'], [0.14, '#ff5f3f'], [0.24, '#ff8a68'], [0.31, '#f6d8cc'], [0.38, '#cfdde6'], [0.62, '#eef5f7'], [1, '#fffaf0']], scale: '#ffffff', spot: '#8f2f3a', fin: 0xff5a3c, fin2: 0xffa27c, gill: '#c8372b', cheek: '#ff9a78' },
    tuna:    { stops: [[0, '#0b2f86'], [0.24, '#1249b4'], [0.44, '#1f6fdc'], [0.54, '#a9cdec'], [0.66, '#e4eff6'], [1, '#ffffff']], scale: '#9fc4ee', spot: '', fin: 0x123f9c, fin2: 0x3b86e6, gill: '#0b2a6b', cheek: '#2f7fe0' },
    glacier: { stops: [[0, '#4fb7c9'], [0.18, '#74cfd8'], [0.38, '#a8e4e6'], [0.56, '#dcf6f4'], [1, '#ffffff']], scale: '#ffffff', spot: '#2f93aa', fin: 0x62c4d2, fin2: 0xe4fbff, gill: '#3a9fb4', cheek: '#9be8ee' },
    gold:    { stops: [[0, '#f59a12'], [0.2, '#ffb81f'], [0.42, '#ffd24d'], [0.62, '#fff0bf'], [1, '#fffaf0']], scale: '#fff3b0', spot: '', fin: 0xffa51c, fin2: 0xffe69a, gill: '#d97a08', cheek: '#ffc94a' }
  };
  const skinTex = kind => {
    const W = 512, H = 256, c = canvasOf(W, 320), g = c.getContext('2d'), K = SKIN[kind], rnd = seeded(kind.length * 31 + 5);
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, 320);
    const gr = g.createLinearGradient(0, 0, 0, H); K.stops.forEach(s => gr.addColorStop(s[0], s[1])); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // Koi and cod carry big soft patches.
    if (kind === 'gold') for (const [x, y, a, b] of [[60, 30, 90, 60], [215, 20, 74, 88], [385, 34, 80, 66], [300, 130, 46, 30], [130, 140, 40, 30]]) { g.fillStyle = '#fff6e2'; g.globalAlpha = 0.95; if (a > 75 || b < 40) { g.fillStyle = '#ff7a12'; } g.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * TAU, r = 1 + 0.16 * sin(t * 3 + x) + 0.1 * sin(t * 5 + y); g.lineTo(x + cos(t) * a * r, y + sin(t) * b * r); } g.fill(); }
    if (kind === 'glacier') for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#ffffff' : '#8fdfe8'; g.globalAlpha = 0.55; disc(g, 120 + rnd() * 390, rnd() * 130, 12 + rnd() * 26, 7 + rnd() * 14); }
    g.globalAlpha = 1;
    // Scales: rows of small arcs, light on top, a touch of shade under each.
    g.lineWidth = 2.6;
    for (let j = 0; j < 13; j++) for (let i = 0; i < 26; i++) {
      const x = 134 + i * 15 + (j % 2) * 7.5, y = 8 + j * 14.5, fade = clamp(1 - j / 13, 0, 1);
      g.globalAlpha = 0.34 * fade + 0.06; g.strokeStyle = K.scale; g.beginPath(); g.arc(x, y, 8.5, -1.25, 1.25); g.stroke();
      g.globalAlpha = 0.13 * fade; g.strokeStyle = '#20304f'; g.beginPath(); g.arc(x + 2.6, y, 8.5, -1.1, 1.1); g.stroke();
    }
    g.globalAlpha = 1;
    if (K.spot) { g.fillStyle = K.spot; for (let i = 0; i < 34; i++) { g.globalAlpha = 0.55; const r = 3 + rnd() * 4.5; disc(g, 128 + rnd() * 360, 4 + Math.pow(rnd(), 1.4) * 66, r * 1.2, r); } g.globalAlpha = 1; }
    if (kind === 'tuna') { g.strokeStyle = '#ffd23a'; g.lineWidth = 7; g.beginPath(); g.moveTo(130, 112); g.bezierCurveTo(240, 96, 380, 122, 512, 112); g.stroke(); g.globalAlpha = 0.35; g.strokeStyle = '#7f9cc4'; g.lineWidth = 5; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(170 + i * 42, 142); g.quadraticCurveTo(182 + i * 42, 176, 168 + i * 42, 214); g.stroke(); } g.globalAlpha = 1; }
    // Head: smooth cheek, gill cover, mouth.
    const hd = g.createLinearGradient(0, 0, 136, 0); hd.addColorStop(0, K.stops[1][1]); hd.addColorStop(1, K.cheek); g.fillStyle = hd; g.globalAlpha = 0.62;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(108, 0); g.quadraticCurveTo(150, 80, 108, 170); g.quadraticCurveTo(60, 196, 0, 168); g.fill(); g.globalAlpha = 1;
    g.lineCap = 'round'; g.strokeStyle = K.gill; g.lineWidth = 9; g.beginPath(); g.moveTo(110, 26); g.quadraticCurveTo(152, 92, 104, 182); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.beginPath(); g.moveTo(121, 30); g.quadraticCurveTo(163, 94, 115, 184); g.stroke();
    g.strokeStyle = '#5a2436'; g.lineWidth = 6; g.beginPath(); g.moveTo(-6, 128); g.quadraticCurveTo(26, 146, 50, 122); g.stroke();
    // Fin rays, grey on white so vertex colours can tint them.
    g.fillStyle = '#fff'; g.fillRect(0, 256, W, 64); g.lineWidth = 5; g.strokeStyle = 'rgba(30,40,80,.26)';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(2 + i * 15, 258); g.lineTo(2 + i * 15, 318); g.stroke(); }
    return texOf(c);
  };
  const FIN_UV = (u, v) => [0.008 + u * 0.24, 0.02 + v * 0.16], WHITE_UV = [0.6, 0.1];

  // Flesh sheet, 4 kinds side by side: slab tops, whole cross-sections, slab sides.
  const FLESH = {
    salmon: { a: '#ff6a3a', b: '#ff8f5c', fat: '#ffe9d3', skin: '#d9574b', skin2: '#f3e4e4', deep: '#ee4e28' },
    tuna: { a: '#c4183b', b: '#e6405c', fat: '#ffb9bd', skin: '#1f5cb8', skin2: '#dfe9f4', deep: '#9c0f30' },
    glacier: { a: '#f6c6c4', b: '#fff0ea', fat: '#ffffff', skin: '#5fc3d0', skin2: '#e6fbfa', deep: '#ee9fa2' },
    gold: { a: '#ffa814', b: '#ffcf4e', fat: '#fff8dc', skin: '#ff8a14', skin2: '#fff0bf', deep: '#f58a00' }
  };
  const fleshTex = () => {
    const c = canvasOf(1024, 640), g = c.getContext('2d'); g.lineCap = 'round';
    KINDS.forEach((k, i) => {
      const F = FLESH[k], x = i * 256;
      // Slab top: coral field with bowed fat lines.
      g.save(); g.beginPath(); g.rect(x, 0, 256, 256); g.clip();
      let gr = g.createLinearGradient(x, 0, x, 256); gr.addColorStop(0, F.b); gr.addColorStop(0.5, F.a); gr.addColorStop(1, F.b); g.fillStyle = gr; g.fillRect(x, 0, 256, 256);
      for (let n = -1; n < 6; n++) {
        const px = x + 6 + n * 50;
        g.strokeStyle = F.deep; g.globalAlpha = 0.35; g.lineWidth = 15; g.beginPath(); g.moveTo(px + 13, -8); g.quadraticCurveTo(px + 83, 128, px + 13, 264); g.stroke();
        g.strokeStyle = F.fat; g.globalAlpha = 0.95; g.lineWidth = 12; g.beginPath(); g.moveTo(px, -8); g.quadraticCurveTo(px + 70, 128, px, 264); g.stroke();
        g.globalAlpha = 0.5; g.lineWidth = 4; g.beginPath(); g.moveTo(px + 26, -8); g.quadraticCurveTo(px + 96, 128, px + 26, 264); g.stroke();
      }
      g.restore(); g.globalAlpha = 1;
      // Cross-section: skin ring, silver lining, two loins and two belly flaps of nested arcs, spine.
      const cx = x + 128, cy = 384; g.fillStyle = F.skin; g.fillRect(x, 256, 256, 256);
      g.save(); g.beginPath(); g.ellipse(cx, cy, 119, 119, 0, 0, TAU); g.fillStyle = F.skin2; g.fill();
      g.beginPath(); g.ellipse(cx, cy, 111, 111, 0, 0, TAU); g.clip();
      gr = g.createRadialGradient(cx, cy, 10, cx, cy, 116); gr.addColorStop(0, F.deep); gr.addColorStop(0.45, F.a); gr.addColorStop(1, F.b); g.fillStyle = gr; g.fillRect(x, 256, 256, 256);
      g.strokeStyle = F.fat;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let n = 1; n < 5; n++) { g.lineWidth = 8.5 - n * 0.7; g.globalAlpha = 0.95; g.beginPath(); g.ellipse(cx + sx * 58, cy + sy * (sy < 0 ? 42 : 52), n * 21, n * 19, 0, sx > 0 ? -PI / 2 : PI / 2, sx > 0 ? PI / 2 : PI * 1.5); g.stroke(); }
      g.globalAlpha = 1; g.lineWidth = 9; g.beginPath(); g.moveTo(cx, cy - 116); g.lineTo(cx, cy + 116); g.stroke(); g.beginPath(); g.moveTo(cx - 116, cy + 4); g.quadraticCurveTo(cx, cy - 12, cx + 116, cy + 4); g.stroke();
      g.fillStyle = F.deep; disc(g, cx, cy, 27); g.fillStyle = '#fff7ea'; disc(g, cx, cy, 20); g.fillStyle = '#e7b9a4'; disc(g, cx, cy, 8);
      g.restore();
      // Slab side: flesh above, a band of skin at the foot.
      gr = g.createLinearGradient(0, 512, 0, 640); gr.addColorStop(0, F.b); gr.addColorStop(0.62, F.a); gr.addColorStop(0.64, F.skin2); gr.addColorStop(0.74, F.skin2); gr.addColorStop(0.76, F.skin); gr.addColorStop(1, F.skin); g.fillStyle = gr; g.fillRect(x, 512, 256, 128);
      g.strokeStyle = F.fat; g.lineWidth = 11; g.globalAlpha = 0.9; for (let n = 0; n < 6; n++) { g.beginPath(); g.moveTo(x + 20 + n * 43, 512); g.lineTo(x + 26 + n * 43, 592); g.stroke(); } g.globalAlpha = 1;
    });
    return texOf(c);
  };

  // Our banknote: teal-green with a little fish. Left 3/4 is the face, right 1/4 the paper edge.
  const noteFish = (g, x, y, s) => { g.beginPath(); g.ellipse(x - s * 0.1, y, s * 0.62, s * 0.38, 0, 0, TAU); g.fill(); poly(g, x + s * 0.35, y, x + s, y - s * 0.42, x + s * 0.82, y, x + s, y + s * 0.42); g.fill(); };
  const drawNote = (g, x, y, w, h, band) => {
    g.fillStyle = '#1f9c7e'; rr(g, x, y, w, h, h * 0.12); g.fill(); g.fillStyle = '#58d3a5'; rr(g, x + w * 0.035, y + h * 0.07, w * 0.93, h * 0.86, h * 0.1); g.fill();
    g.strokeStyle = '#1f9c7e'; g.lineWidth = h * 0.045; rr(g, x + w * 0.09, y + h * 0.17, w * 0.82, h * 0.66, h * 0.1); g.stroke();
    if (band) { g.fillStyle = '#fff3d2'; g.fillRect(x + w * 0.36, y, w * 0.28, h); g.fillStyle = '#f2674e'; g.fillRect(x + w * 0.345, y, w * 0.03, h); g.fillRect(x + w * 0.625, y, w * 0.03, h); } else { g.fillStyle = '#c9f7df'; disc(g, x + w * 0.5, y + h * 0.5, h * 0.3); }
    g.fillStyle = '#14765f'; noteFish(g, x + w * 0.49, y + h * 0.5, h * (band ? 0.26 : 0.24));
  };
  const cashTex = () => {
    const c = canvasOf(512, 128), g = c.getContext('2d'); g.fillStyle = '#1f9c7e'; g.fillRect(0, 0, 512, 128); drawNote(g, 0, 0, 256, 128, true);
    g.fillStyle = '#dff8ea'; g.fillRect(384, 0, 128, 128); g.fillStyle = '#58bd9b'; for (let i = 0; i < 5; i++) g.fillRect(384, 12 + i * 25, 128, 9);
    g.fillStyle = '#fff3d2'; g.fillRect(256, 0, 128, 128); return texOf(c);
  };

  const netTex = () => {
    const c = canvasOf(128, 128), g = c.getContext('2d'); g.lineCap = 'round';
    for (const [col, w, o] of [['#6e4a3a', 11, 1.5], ['#e2b98a', 7, 0]]) { g.strokeStyle = col; g.lineWidth = w; for (const [a, b, x, y] of [[0, 64, 64, 0], [64, 0, 128, 64], [128, 64, 64, 128], [64, 128, 0, 64]]) { g.beginPath(); g.moveTo(a + o, b + o); g.lineTo(x + o, y + o); g.stroke(); } g.fillStyle = col; for (const [x, y] of [[64, 0], [0, 64], [128, 64], [64, 128]]) disc(g, x + o, y + o, w * 0.95); }
    return texOf(c, { wrap: true });
  };
  const glowTex = () => { const c = canvasOf(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return texOf(c); };

  // Slab picture used in bubbles and icons.
  const drawSlab = (g, x, y, w, h, skin = '#d9574b') => {
    g.save(); g.fillStyle = skin; rr(g, x, y + h * 0.26, w, h * 0.74, h * 0.3); g.fill(); g.fillStyle = '#fff'; rr(g, x, y + h * 0.18, w, h * 0.7, h * 0.3); g.fill();
    rr(g, x, y, w, h * 0.76, h * 0.3); g.fillStyle = '#ff7443'; g.fill(); g.clip(); g.strokeStyle = '#ffe9d3'; g.lineWidth = w * 0.075;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + w * (0.02 + i * 0.25), y - 4); g.quadraticCurveTo(x + w * (0.24 + i * 0.25), y + h * 0.38, x + w * (0.02 + i * 0.25), y + h * 0.8); g.stroke(); } g.restore();
  };
  // Billboard sheet, 4 x 4 cells of 128: 0-5 order bubbles, 6 heart, 7 sparkle, 8 puff, 9 ring, 10 star, 11-13 worried bubbles 1-3+, 14 foam ring.
  const boardArt = c => {
    const g = c.getContext('2d'); g.clearRect(0, 0, 512, 512); const cell = (i, fn) => { g.save(); g.translate(i % 4 * 128, Math.floor(i / 4) * 128); fn(); g.restore(); };
    const bubble = (n, bg, line) => () => {
      const body = () => { rr(g, 6, 16, 116, 78, 30); }, tail = () => poly(g, 48, 86, 80, 86, 64, 118);
      g.lineJoin = 'round'; g.strokeStyle = line; g.lineWidth = 9; body(); g.stroke(); tail(); g.stroke(); g.fillStyle = bg; body(); g.fill(); tail(); g.fill();
      drawSlab(g, 17, 34, 48, 44); g.fillStyle = '#22375c'; g.font = '900 62px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(n, 92, 77);
    };
    for (let i = 0; i < 6; i++) cell(i, bubble(i + 1, '#ffffff', '#2b3b60'));
    for (let i = 0; i < 3; i++) cell(11 + i, bubble(i + 1, '#ffe08a', '#b04a36'));
    const heart = () => { g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(4, 66, 14, 18, 42, 18); g.bezierCurveTo(56, 18, 64, 30, 64, 38); g.bezierCurveTo(64, 30, 72, 18, 86, 18); g.bezierCurveTo(114, 18, 124, 66, 64, 108); };
    cell(6, () => { g.lineJoin = 'round'; heart(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.stroke(); g.fillStyle = '#ff4f6d'; g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(40, 42, 9, 13, 0.6, 0, TAU); g.fill(); });
    cell(7, () => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 13 : 58; g.lineTo(64 + cos(a) * r, 64 + sin(a) * r); } g.fill(); disc(g, 64, 64, 17); });
    cell(8, () => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 60); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.55, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    cell(9, () => { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.stroke(); });
    cell(14, () => { for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = 47 + sin(i * 2.7) * 3; g.fillStyle = 'rgba(255,255,255,' + (0.6 + 0.3 * sin(i * 1.9)) + ')'; disc(g, 64 + cos(a) * r, 64 + sin(a) * r, 5.5 + 2 * sin(i * 3.3)); } });
    cell(10, () => { g.fillStyle = '#ffd33d'; g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - PI / 2, r = i % 2 ? 24 : 50; g.lineTo(64 + cos(a) * r, 66 + sin(a) * r); } g.closePath(); g.stroke(); g.fill(); });
  };

  // Cracks for the ice, three layers in three channels: red comes first, then green, then blue.
  const crackTex = () => {
    const S = 256, c = canvasOf(S, S), g = c.getContext('2d'), rnd = seeded(31); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
    const crack = (x, y, a, len, w, col, fork) => { let n = Math.round(len / 13); g.strokeStyle = col; while (n-- > 0) { const b = a + (rnd() - 0.5) * 1.5, X = x + cos(b) * 13, Y = y + sin(b) * 13; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; w = max(2.4, w * 0.94); if (fork && rnd() < 0.34) crack(x, y, a + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.5), len * 0.38, w * 0.8, col, false); } };
    for (let i = 0; i < 4; i++) crack(118, 122, i * 1.65 + 0.5, 74, 9, '#f00', true);
    for (let i = 0; i < 3; i++) crack(118 + cos(i * 2.1) * 40, 122 + sin(i * 2.1) * 40, i * 2.1 + 0.2, 84, 6.5, '#0f0', false);
    for (let i = 0; i < 4; i++) crack(128 + cos(i * 1.57) * 78, 128 + sin(i * 1.57) * 78, i * 1.57 + (i & 1 ? 1.5 : -0.5), 76, 5.5, '#00f', false);
    return texOf(c, { raw: true });
  };

  /* ---------- Pad icons: white on dark, drawn in a 100 x 100 box ---------- */
  const INK = '#24405f';
  const fishIcon = (g, x, y, s) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, s, s * 0.52, 0, 0, TAU); g.fill(); poly(g, x + s * 0.75, y, x + s * 1.55, y - s * 0.55, x + s * 1.35, y, x + s * 1.55, y + s * 0.55); g.fill(); g.fillStyle = INK; disc(g, x - s * 0.5, y - s * 0.1, s * 0.12); };
  const ICONS = {
    sled(g) { fishIcon(g, 42, 28, 25); g.lineWidth = 8; g.beginPath(); g.moveTo(8, 84); g.lineTo(74, 84); g.quadraticCurveTo(95, 84, 93, 60); g.stroke(); g.fillStyle = '#fff'; rr(g, 8, 50, 74, 12, 5); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(24, 60); g.lineTo(24, 82); g.moveTo(62, 60); g.lineTo(62, 82); g.stroke(); },
    saw(g) { g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 34 : 47, b = a + (i % 2 ? 0 : 0.1); g.lineTo(50 + cos(b) * r, 50 + sin(b) * r); } g.closePath(); g.fill(); g.fillStyle = INK; disc(g, 50, 50, 12); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; disc(g, 50 + cos(a) * 23, 50 + sin(a) * 23, 4.5); } g.fillStyle = '#fff'; disc(g, 50, 50, 5); },
    porter(g) { // a puffin with a loaded tray
      g.beginPath(); g.ellipse(34, 62, 22, 32, 0, 0, TAU); g.fill(); disc(g, 34, 26, 18); poly(g, 48, 16, 72, 28, 49, 38); g.fill(); g.fillStyle = INK; disc(g, 37, 23, 3.6); g.beginPath(); g.ellipse(30, 66, 8, 19, 0.15, 0, TAU); g.fill();
      g.fillStyle = '#fff'; rr(g, 48, 74, 50, 8, 4); g.fill(); rr(g, 58, 60, 32, 11, 4); g.fill(); rr(g, 58, 46, 32, 11, 4); g.fill(); rr(g, 14, 90, 17, 7, 3); g.fill(); rr(g, 37, 90, 17, 7, 3); g.fill(); },
    expand(g) { g.lineWidth = 9; g.setLineDash([13, 11]); rr(g, 30, 30, 40, 40, 6); g.stroke(); g.setLineDash([]); for (let i = 0; i < 4; i++) { g.save(); g.translate(50, 50); g.rotate(i * PI / 2 + PI / 4); g.beginPath(); g.moveTo(26, 0); g.lineTo(48, 0); g.stroke(); poly(g, 42, -17, 64, 0, 42, 17); g.fill(); g.restore(); } },
    net(g) { g.lineWidth = 7; g.beginPath(); g.ellipse(40, 28, 32, 12, 0, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(8, 30); g.quadraticCurveTo(12, 82, 40, 90); g.quadraticCurveTo(68, 82, 72, 30); g.stroke(); g.lineWidth = 4; for (const x of [22, 40, 58]) { g.beginPath(); g.moveTo(x, 40); g.quadraticCurveTo(x, 70, 40, 88); g.stroke(); } for (const y of [52, 68]) { g.beginPath(); g.moveTo(y > 60 ? 18 : 11, y); g.quadraticCurveTo(40, y + 9, y > 60 ? 62 : 69, y); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(71, 25); g.lineTo(94, 6); g.stroke(); },
    cashier(g) { rr(g, 8, 58, 84, 32, 7); g.fill(); poly(g, 20, 54, 28, 30, 80, 30, 86, 54); g.fill(); rr(g, 34, 8, 40, 18, 5); g.fill(); g.fillRect(51, 24, 6, 8); g.fillStyle = INK; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) rr(g, 32 + i * 12, 35 + j * 9, 8, 6, 2), g.fill(); rr(g, 40, 69, 20, 8, 4); g.fill(); rr(g, 40, 13, 28, 8, 3); g.fill(); },
    hauler(g) { // walrus face
      disc(g, 50, 42, 37, 35); g.fillStyle = INK; disc(g, 35, 33, 4.6); disc(g, 65, 33, 4.6); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 5; for (const x of [35, 65]) { g.beginPath(); g.ellipse(x, 59, 19, 15, 0, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = INK; disc(g, 50, 47, 9, 6); for (const x of [28, 36, 64, 72]) disc(g, x, 59, 2.3); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50 + s * 8, 73); g.lineTo(50 + s * 22, 73); g.quadraticCurveTo(50 + s * 19, 92, 50 + s * 10, 99); g.closePath(); g.stroke(); g.fill(); } },
    smoke(g) { poly(g, 6, 58, 46, 28, 86, 58, 78, 66, 46, 42, 14, 66); g.fill(); rr(g, 18, 62, 56, 34, 4); g.fill(); g.fillRect(62, 28, 12, 20); g.fillStyle = INK; rr(g, 38, 70, 17, 26, 4); g.fill(); g.fillStyle = '#fff'; disc(g, 70, 18, 8); disc(g, 81, 9, 7); disc(g, 91, 16, 6); disc(g, 60, 9, 5); },
    counter(g) { rr(g, 8, 12, 84, 12, 4); g.fill(); for (let i = 0; i < 6; i++) { g.globalAlpha = i % 2 ? 0.55 : 1; g.beginPath(); g.moveTo(8 + i * 14, 22); g.lineTo(22 + i * 14, 22); g.lineTo(22 + i * 14, 36); g.arc(15 + i * 14, 36, 7, 0, PI); g.closePath(); g.fill(); } g.globalAlpha = 1; g.fillRect(14, 36, 6, 30); g.fillRect(80, 36, 6, 30); rr(g, 8, 64, 84, 11, 4); g.fill(); g.fillRect(16, 74, 68, 20); fishIcon(g, 44, 54, 15); },
    ice(g) { // cracked cube and a pick
      g.fillStyle = '#fff'; poly(g, 36, 34, 66, 46, 36, 60, 6, 46); g.fill(); g.globalAlpha = 0.78; poly(g, 5, 51, 34, 65, 34, 97, 5, 82); g.fill(); g.globalAlpha = 0.6; poly(g, 38, 65, 67, 51, 67, 82, 38, 97); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.moveTo(40, 44); g.lineTo(33, 54); g.lineTo(43, 66); g.lineTo(36, 76); g.lineTo(46, 86); g.moveTo(33, 54); g.lineTo(18, 62); g.lineTo(21, 72); g.moveTo(43, 66); g.lineTo(57, 68); g.stroke();
      g.strokeStyle = INK; g.lineWidth = 15; const pick = () => { g.beginPath(); g.moveTo(92, 60); g.lineTo(62, 18); g.stroke(); }, head = () => { g.beginPath(); g.moveTo(40, 32); g.quadraticCurveTo(54, 6, 88, 6); g.stroke(); }; pick(); g.lineWidth = 19; head(); g.strokeStyle = '#fff'; g.lineWidth = 7.5; pick(); g.lineWidth = 11; head(); },
    breaker(g) { // bear in a headlamp helmet
      disc(g, 24, 38, 11); disc(g, 76, 38, 11); disc(g, 50, 60, 35, 33); g.fillStyle = INK; disc(g, 36, 60, 4.6); disc(g, 64, 60, 4.6); disc(g, 50, 70, 8, 5.5); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(41, 81); g.quadraticCurveTo(46, 86, 50, 80); g.quadraticCurveTo(54, 86, 59, 81); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.moveTo(8, 50); g.quadraticCurveTo(50, 36, 92, 50); g.quadraticCurveTo(92, 2, 50, 2); g.quadraticCurveTo(8, 2, 8, 50); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(14, 43); g.quadraticCurveTo(50, 30, 86, 43); g.quadraticCurveTo(84, 7, 50, 7); g.quadraticCurveTo(16, 7, 14, 43); g.fill(); g.fillStyle = INK; disc(g, 50, 24, 12); g.fillStyle = '#fff'; disc(g, 50, 24, 7); },
    drill(g) { rr(g, 18, 6, 64, 12, 6); g.fill(); rr(g, 38, 16, 24, 18, 5); g.fill(); for (let i = 0; i < 4; i++) { const w = 24 - i * 4.5, y = 38 + i * 12; poly(g, 50 - w, y, 50 + w, y + 5, 50 + w, y + 11, 50 - w, y + 6); g.fill(); } g.fillRect(46, 34, 8, 48); poly(g, 42, 82, 58, 82, 50, 98); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(4, 88); g.lineTo(32, 88); g.moveTo(68, 88); g.lineTo(96, 88); g.stroke(); },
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

  /* ---------- Small shared models ---------- */
  const snowTop = (base, snow, from = 0.35) => (c, x, y, z, nx, ny) => { c.copy(ny > from ? snow : base); };
  const col = n => new THREE.Color(n);
  const mix = (a, b, k) => col(a).lerp(col(b), k).getHex();

  const pine = (k, P, x, z, s, y = 0, turn = 0) => k.at([x, y - 0.05, z], [0, turn, 0], s, () => {
    k.add(cyl(0.13, 0.19, 0.6, 7), P.woodDark, { p: [0, 0.3, 0] });
    for (const [h, r, t] of [[0.42, 0.95, 0.95], [1.08, 0.74, 0.86], [1.68, 0.5, 0.84]]) {
