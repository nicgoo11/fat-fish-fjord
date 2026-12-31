/* Fat Fish Fjord: everything drawn over the game: stick, signs, sheets, floating notes. Also decides which sound plays when.
   Reads sim.state, never writes it. Moves things with transform and touches the DOM only when a value changes. */
{
  const FJ = window.FJ, C = FJ.CFG;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const audio = FJ.audio || { unlock() {}, play() {}, set() {}, get: () => ({ sound: true, music: true }) };

  // Write only on change.
  const text = (n, v) => { if (n._t !== v) { n._t = v; n.textContent = v; } };
  const show = (n, on) => { on = !!on; if (n._on !== on) { n._on = on; n.classList.toggle('on', on); } };
  const flag = (n, name, on) => { on = !!on; const k = '_' + name; if (n[k] !== on) { n[k] = on; n.classList.toggle(name, on); } };
  const put = (n, x, y, more = '') => { x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; if (n._x !== x || n._y !== y || n._m !== more) { n._x = x; n._y = y; n._m = more; n.style.transform = `translate3d(${x}px,${y}px,0)${more}`; } };
  const fill = (n, k) => { k = Math.round(clamp(k, 0, 1) * 250) / 250; if (n._k !== k) { n._k = k; n.style.transform = `scaleX(${k})`; } };
  const anim = (n, frames, ms, ease = 'ease-out') => { if (!calm.matches && n.animate) n.animate(frames, { duration: ms, easing: ease }); };
  const bump = (n, k = 1.16, ms = 220) => anim(n, [{ transform: 'scale(1)' }, { transform: `scale(${k})`, offset: .35 }, { transform: 'scale(1)' }], ms);

  // ---- drawings ------------------------------------------------------------------------------------------------
  // One hand: 48 x 48, ink outline 3 thick with round joins, flat fills, one darker shade.
  const INK = '#0d3e50', TEAL = '#1f8a9c', MUST = '#ffc43d', CORAL = '#ff6b57', SNOW = '#fff8f0', MONEY = '#2fa583', MIST = '#bfe3e4', BARK = '#c98650';
  const svg = body => `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const P = (d, f = 'none', more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const O = (x, y, r, f = 'none', more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
  const B = (x, y, w, h, r, f = 'none', more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${more}/>`;
  const flat = 'stroke="none"', thin = 'stroke-width="2.4"', line = c => `stroke="${c}" stroke-width="3"`;
  const fishMark = (x, y, k, f) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-8 0C-5-5.500 2.500-5.500 5-1L9-4.500V4.500L5 1C2.500 5.500-5 5.500-8 0z" fill="${f}" stroke="none"/>`;
  const teeth = (n, r1, r2, lean) => { let d = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, s = 6.2832 / n, q = (r, b) => (24 + Math.cos(b) * r).toFixed(1) + ' ' + (24 + Math.sin(b) * r).toFixed(1); d += (i ? 'L' : 'M') + q(r1, a) + (lean ? 'L' + q(r2, a + s * .72) : 'L' + q(r1, a + s * .28) + 'L' + q(r2, a + s * .4) + 'L' + q(r2, a + s * .82)); } return d + 'z'; };
  const penguin = extra => P('M24 4C13 4 9 14 9 25c0 11 5 19 15 19s15-8 15-19C39 14 35 4 24 4z', INK) + P('M24 14c-4-5-10-2-10 4 0 3 1 4 1 8 0 8 3 14 9 14s9-6 9-14c0-4 1-5 1-8 0-6-6-9-10-4z', SNOW, flat) + O(19, 19, 2.1, INK, flat) + O(29, 19, 2.1, INK, flat) + extra;

  const fishBody = (c, belly) => P('M4 25C9 13 25 11 33 21l10-8c1 6 1 16 0 22l-10-7C25 37 10 36 4 25z', c) + P('M8.500 28.500c7 3.500 16 3.500 23-.5-5 6.500-17 7.500-23 .5z', belly, flat) + O(13, 22, 2.300, INK, flat);
  const HOT = fishBody('#d98a3f', '#f3bd74') + P('M19 17l4 14M26 17l3 12', 'none', 'stroke="#7a4a2c" stroke-width="3"');
  const DIP = P('M15 14L5 42', 'none', 'stroke-width="9.500"') + P('M15 14L5 42', 'none', `stroke="${BARK}" stroke-width="4"`) + P('M15 13c-1 13 5 29 15 31 10-2 15-18 14-31z', MIST) + P('M17 24L31 43M17 13L39 35M28 13L44 27M42 24L27 43M41 13L20 35M29 13L16 24', 'none', 'stroke="#6fa9b0" stroke-width="2"') + fishMark(30.500, 29, 1.200, CORAL) + P('M15 13c-1 13 5 29 15 31 10-2 15-18 14-31') + '<ellipse cx="29.500" cy="12" rx="14.500" ry="6" stroke-width="7.500"/>' + `<ellipse cx="29.500" cy="12" rx="14.500" ry="6" stroke="${MUST}"/>`;
  const pine = c => P('M24 3l9 11h-4l8 10h-5l9 12H7l9-12h-5l8-10h-4z', c);
  const PICKAXE = P('M9 42L31 17', 'none', 'stroke-width="10"') + P('M9 42L31 17', 'none', `stroke="${BARK}" stroke-width="4.400"`) + P('M7 10C19 2 33 3 39 9s8 20 1 32c-1-9-4-15-9-20S18 11 7 10z', MIST) + P('M21 7.500c6 0 10 1 13 4', 'none', line(SNOW));

  // A mushroom with a fat spotted cap; f: colour of the cap.
  const SHROOM = (f = '#ff8a3c') => P('M17 25c1 6-1 10-3 14-2 7 22 7 20 0-2-4-4-8-3-14z', SNOW) + P('M3.500 25C3.500 12 13 4.500 24 4.500S44.500 12 44.500 25c0 5-41 5-41 0z', f) + O(15, 16.500, 3.800, SNOW, flat) + O(27.500, 11.500, 3.200, SNOW, flat) + O(35.500, 20, 3, SNOW, flat) + O(24.500, 22, 2.200, SNOW, flat);
  const BLOCK = P('M3 17L11 6l13-3 13 4 8 12-1 17-8 9H13l-9-8z', '#9adcec') + P('M3 17l10 7 20-1 12-4M13 24l1 20', 'none', thin) + P('M13 11l10-3 9 2', 'none', line(SNOW));
  // Cocoa Peak: a jug of hot cocoa, a lump of amber with a fish caught in it, a boulder.
  const CHOC = '#8a4f2c', STONE = '#a7b4d2', PIPE = '#2a9d85', JUG = P('M37 21c10-1 10 16-2 15', 'none', 'stroke-width="8"') + P('M37 21c10-1 10 16-2 15', 'none', 'stroke="#fff8f0" stroke-width="2.800"') + P('M9 17L4 13l5-1.500h27c1 9 3 17 3 25 0 5-3 8-8 8H15c-5 0-8-3-8-8 0-7 2-13 2-19.500z', SNOW) + P('M9 20.500h28.500l1 11H7.500z', PIPE, flat) + P('M9 17L4 13l5-1.500h27c1 9 3 17 3 25 0 5-3 8-8 8H15c-5 0-8-3-8-8 0-7 2-13 2-19.500z') + `<ellipse cx="22.500" cy="12.500" rx="13" ry="3.600" fill="${CHOC}"/>` + P('M17 10.500l5-1.500 2 3-5 1.500zM26 11l5 .500-1 2.500-5-.5z', SNOW, flat);
  const AMBER = P('M10 13l11-8 14 3 9 12-3 15-12 9-16-2-9-13z', '#ffb429') + P('M4 29l13-4 14 5 10 5-12 9-16-2z', '#e87f1e', flat) + P('M10 13l11-8 14 3-10 7z', '#ffe08a', flat) + fishMark(24, 26, 1.150, '#8a4310') + P('M10 13l11-8 14 3 9 12-3 15-12 9-16-2-9-13z') + P('M13 20l4-4', 'none', line(SNOW));
  const ROCK = P('M4 33C2 20 11 8 24 7c12 0 21 9 21 22 0 11-7 15-21 15S5 42 4 33z', STONE) + P('M7 34c8 6 27 7 37 0-1 7-8 9-20 9S8 41 7 34z', '#7787b3', flat) + P('M9 19c5-9 23-13 31-1-6-3-9 1-13-1s-7 3-10 1-5 2-8 1z', SNOW, flat) + P('M4 33C2 20 11 8 24 7c12 0 21 9 21 22 0 11-7 15-21 15S5 42 4 33z');
  // Giant Cove: a prickly ball with a face, a barrel of a fish in three colours, a rope, an open paw.
  const HEMP = '#f0d49a', burr = (x, y, r1, r2, n, off = 0) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (i / n + off) * 3.1416, r = i % 2 ? r1 : r2; d += (i ? 'L' : 'M') + (x + Math.sin(a) * r).toFixed(1) + ' ' + (y - Math.cos(a) * r).toFixed(1); } return d + 'z'; };
  const cord = (d, w = 5) => P(d, 'none', `stroke-width="${w + 5}"`) + P(d, 'none', `stroke="${HEMP}" stroke-width="${w}"`);
  const PUFFER = P(burr(24, 17, 12.800, 17.200, 13), MUST) + P('M12.500 20c4 3 19 3 23 0-1 6-6 9.500-11.500 9.500S13.500 26 12.500 20z', SNOW, flat) + O(18, 15, 3.400, SNOW, thin) + O(30, 15, 3.400, SNOW, thin) + O(18.600, 15.200, 1.700, INK, flat) + O(29.400, 15.200, 1.700, INK, flat) + '<ellipse cx="24" cy="21" rx="2.800" ry="2.200" fill="#a8392b" stroke-width="2.200"/>';
  const GIANT = { eel: ['#ffd23d', '#fff3c4'], king: [CORAL, '#ffd9c7'], rainbow: ['#ff6b57', '#fff8f0'] };
  const giantFish = kind => fishBody(...GIANT[kind]) + (kind === 'rainbow' ? P('M16 14.200l5-.2c1.500 7 1.500 14 0 20l-5-.5c1.500-6 1.500-13 0-19.300z', '#ffc43d', flat) + P('M21 14l5 1.200c1.500 6 1.500 12 0 17.800l-5 1c1.500-6 1.500-13 0-20z', '#3fb68b', flat) + P('M26 15.200l4.500 3c1.200 4 1.200 8 0 12l-4.500 2.800c1.500-6 1.500-12 0-17.800z', '#4aa3df', flat) + P('M4 25C9 13 25 11 33 21l10-8c1 6 1 16 0 22l-10-7C25 37 10 36 4 25z') : kind === 'eel' ? P('M17.500 15c1.500 6 1.500 13 0 19M22.500 15c1.500 6 1.500 13 0 19M27.500 17c1.200 5 1.200 9 0 14', 'none', 'stroke="#6a4bc4" stroke-width="2.800"') + P('M4 25C9 13 25 11 33 21l10-8c1 6 1 16 0 22l-10-7C25 37 10 36 4 25z') : P('M20 17c2 5 2 9 0 14', 'none', thin));
  const FLAME = P('M25 2c2 10 14 14 14 27a15 15 0 0 1-30 0c0-7 5-10 6-17 4 2 5 5 5 8 4-4 6-10 5-18z', CORAL) + P('M24.500 25c4 4 7 6 7 11a7.500 7 0 0 1-15 0c0-4 5-6 8-11z', MUST, flat);
  // A raised paw, toes spread, in the sleeve of the slicker.
  const TOES = [[8.500, 23, -44], [16.500, 9.500, -15], [28, 7.500, 7], [38.500, 15, 32]], OPEN = B(15.500, 38.500, 17, 8, 2, MUST) + TOES.map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-4.400 14V0a4.400 4.600 0 0 1 8.800 0V14z" fill="${SNOW}"/></g>`).join('') + P('M13 27c1-7 5-10 11-10s11 4 11 11c0 7-3 11-5 11H18c-3-1-6-7-5-12z', SNOW) + `<g fill="${SNOW}" stroke="none"><circle cx="17" cy="23" r="4.500"/><circle cx="24" cy="20.500" r="5"/><circle cx="30.500" cy="23.500" r="4.500"/></g>` +
    '<g fill="#ff9a83" stroke="none"><path d="M24 25c5 0 7 3 6.500 6S27 34.500 24 33.500 18 34 17.500 31 19 25 24 25z"/><circle cx="8.500" cy="22" r="2.200"/><circle cx="16.500" cy="8.800" r="2.300"/><circle cx="28" cy="7" r="2.300"/><circle cx="38.300" cy="14.500" r="2.200"/></g>';
  // The red sign over the otter: let go.
  const LETGO = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke-linejoin="round" stroke-linecap="round" fill="none"><circle cx="50" cy="50" r="47" fill="${INK}"/><circle cx="50" cy="50" r="43.500" fill="${SNOW}"/><circle cx="50" cy="50" r="38.500" fill="#ec3b2a"/><g transform="translate(13 11) scale(1.520)" stroke="${INK}" stroke-width="2.600">${OPEN}</g></g></svg>`;
  const antler = 'M18 17C9 19 3 14 1.500 3.500l5.500 5 .5-7 5.500 6 3-5.500 3 9z';

  const ICON = {
    note: P('M8 38h32', 'none', line('#17705b')) + B(3, 11, 42, 24, 4.500, MONEY) + `<ellipse cx="24" cy="23" rx="11" ry="8" fill="#d9f5e4" stroke="none"/>` + fishMark(23.500, 23, .92, '#17705b') + O(9.500, 17.500, 1.600, '#d9f5e4', flat) + O(38.500, 28.500, 1.600, '#d9f5e4', flat),
    gear: P(teeth(8, 14.500, 20.500), MUST) + O(24, 24, 6, SNOW),
    up: P('M24 4L42 22H33V31L40 43C33 44 28 42 24 38C20 42 15 44 8 43L15 31V22H6z', CORAL) + O(19.500, 17.500, 2.300, INK, flat) + P('M20 28c2.500 2 5.500 2 8 0', 'none', thin),
    x: P('M13 13L35 35M35 13L13 35', 'none', 'stroke-width="7"'),
    boots: P('M13 5h17v18c0 4 3 5 7 6 4 1 7 4 7 9H13z', CORAL) + P('M13 12h17', 'none', thin) + P('M10 38h34v6H10z', '#a8392b'),
    arms: P('M15 20C8 3 40 3 33 20', 'none', 'stroke-width="9"') + P('M15 20C8 3 40 3 33 20', 'none', line(MIST)) + P('M15 18h18c6 4 9 9 9 14 0 4-1 8-3 11H9c-2-3-3-7-3-11 0-5 3-10 9-14z', TEAL) + fishMark(23.500, 31, 1.250, SNOW),
    pack: P('M17 10c0-8 14-8 14 0', 'none') + P('M10 20c0-7 5-11 14-11s14 4 14 11v19c0 3-2 5-5 5H15c-3 0-5-2-5-5z', MUST) + P('M10 21c4 5 24 5 28 0', 'none') + B(16, 29, 16, 10, 3, '#e79a2c') + P('M24 23v5', 'none') + P('M5 26v11M43 26v11', 'none', 'stroke-width="5"'),
    haggle: P('M5 8c0-2 1-3 3-3h15l20 20c1 1 1 3 0 4L29 43c-1 1-3 1-4 0L5 23z', MONEY) + O(14, 14, 3.400, SNOW) + `<g transform="rotate(45 27 27)">${fishMark(26.500, 27, 1.150, SNOW)}</g>`,
    fish: fishBody(CORAL, '#ffd9c7') + P('M20 17c2 5 2 9 0 14', 'none', thin),
    herring: fishBody('#7cc4dc', SNOW) + P('M20 17c2 5 2 9 0 14', 'none', thin),
    hot: `<g transform="translate(0 7)">${HOT}</g>` + P('M15 15c-4-4 3-6 0-11M25 14c-4-4 3-6 0-11', 'none', thin),
    dip: DIP,
    koi: P('M4 25C9 13 25 11 33 21l10-8c1 6 1 16 0 22l-10-7C25 37 10 36 4 25z', MUST) + P('M22 15c3 4 8 5 11 6l-6 5c-4-2-6-6-5-11z', CORAL, flat) + O(13, 22, 2.300, INK, flat) + P('M39 3v7M35.500 6.500h7M7 37v6M4 40h6', 'none', thin),
    slab: P('M5 21c0-8 9-13 20-12s18 7 18 13v8c0 6-8 11-19 11S5 36 5 30z', '#d9503f') + P('M5 21c0-8 9-13 20-12s18 7 18 13-8 10-19 10S5 28 5 21z', '#ff9a83') + P('M13 21c3-4 7-5 11-5M17 26c4-3 9-4 17-3', 'none', line(SNOW)),
    counter: P('M8 26h32v17H8z', BARK) + P('M4 8h40v10c0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0z', SNOW) + P('M12 9.500h8V18c0 4.500-8 4.500-8 0zM28 9.500h8V18c0 4.500-8 4.500-8 0z', CORAL, flat) + P('M4 8h40v10c0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0z') + P('M8 33h32', 'none', thin),
    hammer: P('M21 19l6 4-12 21-7-4z', BARK) + P('M13 9l22 12c3-4 6-5 9-5C40 7 30 2 20 3c-3 0-5 3-7 6z', MIST),
    sled: P('M14 20v14M31 20v14', 'none', 'stroke-width="4"') + P('M5 35h27c7 0 10-4 10-11', 'none', 'stroke-width="10"') + P('M5 35h27c7 0 10-4 10-11', 'none', 'stroke="#ffc43d" stroke-width="4"') + B(4, 10, 34, 11, 4, CORAL) + P('M15.500 10v11M26.500 10v11', 'none', thin),
    saw: P(teeth(10, 15, 21.500, true), MIST) + O(24, 24, 8, CORAL) + O(24, 24, 2.200, INK, flat),
    porter: penguin(P('M20 23h8l-4 6z', MUST, thin)) + B(6, 31, 36, 13, 3, '#ff9a83') + P('M12 37c4-3 8 2 12-1s8 1 12-1', 'none', line(SNOW)),
    expand: P('M24 20v24', 'none', 'stroke-width="7"') + P('M24 21v22', 'none', line(BARK)) + P('M4 13l8-8h28v16H12z', MUST) + P('M15 13h16', 'none') ,
    net: P('M9 6c-6 12 0 34 15 38 15-4 21-26 15-38z', MIST) + P('M8 18l25 22M10 7l31 22M40 18L15 40M38 7L7 29', 'none', thin) + P('M5 6h38', 'none', `stroke-width="8"`) + P('M7 6h34', 'none', line(BARK)),
    cashier: P('M12 19V6h16v13', SNOW) + P('M16 11h8', 'none', thin) + P('M8 19h32l4 14H4z', TEAL) + B(4, 32, 40, 12, 3, MUST) + P('M19 38h10', 'none') + P('M14 25.500h4M22 25.500h4M30 25.500h4', 'none', line(SNOW)),
    hauler: penguin(P('M20 23h8l-4 6z', MUST, thin)) + P('M10 27c8 8 20 8 28 0', 'none', 'stroke-width="8"') + P('M10 27c8 8 20 8 28 0', 'none', line(MUST)),
    smoke: P('M7 22L24 8l17 14v22H7z', BARK) + P('M4 23L24 7l20 16', 'none', 'stroke-width="5"') + P('M18 44V31h12v13z', '#7a4a2c') + P('M33 12V5h6v11', MIST) + P('M24 23v.1', 'none', 'stroke-width="6"'),
    drill: P('M8 5h32v9H8z', CORAL) + P('M20 14h8v7h-8z', MIST) + P('M15 21h18l-4 7H19zM19 28h10l-3 7h-4z', MIST) + P('M22 35h4l-2 9z', SNOW) + P('M4 9.500h4M40 9.500h4', 'none', 'stroke-width="5"'),
    ship: P('M25 6v24', 'none') + P('M22 8v20H6C8 19 13 12 22 8z', SNOW) + P('M28 11c7 4 11 10 12 17H28z', CORAL) + P('M4 32h40c-1 7-5 11-11 11H14C8 43 5 38 4 32z', TEAL),
    drop: P('M24 5c7 10 13 16 13 24a13 13 0 0 1-26 0C11 21 17 15 24 5z', '#5cc3e0') + P('M18 30c0 4 3 6 6 6', 'none', line(SNOW)),
    speaker: P('M5 18h8l12-10v32L13 30H5z', TEAL) + P('M32 17c4 4 4 10 0 14M38 11c7 7 7 19 0 26', 'none', 'stroke-width="4"'),
    tune: P('M17 36V11l22-5v25', 'none', 'stroke-width="4.500"') + P('M17 18l22-5', 'none', 'stroke-width="4.500"') + `<ellipse cx="12" cy="37" rx="6.500" ry="5.500" fill="${CORAL}"/><ellipse cx="34" cy="32" rx="6.500" ry="5.500" fill="${CORAL}"/>`,
    ice: P('M5 16L15 6h20l8 9v20l-9 8H13l-8-9z', '#9adcec') + P('M5 16l9 5h20l9-6M14 21l-1 22', 'none', thin) + P('M18 11h13', 'none', line(SNOW)) + fishMark(24.500, 31.500, 1.200, CORAL),
    pick: PICKAXE,
    breaker: penguin(P('M20 23h8l-4 6z', MUST, thin)) + `<g transform="translate(20 19) scale(.62)">${PICKAXE}</g>`,
    grove: P('M24 1l8 9h-3l8 10H11l8-10h-3z', '#2f9a7d') + P('M24 1l5 5.500c-2 2-3-.5-5 .5s-3 1.500-5-.5z', SNOW, flat) + P('M24 1l8 9h-3l8 10H11l8-10h-3z') + P('M9 28h30v16H9z', BARK) + P('M4 18h40v9c0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0z', SNOW) + P('M12 19.500h8V27c0 4.500-8 4.500-8 0zM28 19.500h8V27c0 4.500-8 4.500-8 0z', TEAL, flat) + P('M4 18h40v9c0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0 0 6-8 6-8 0z') + P('M9 37h30', 'none', thin),
    lights: P('M20 35h8v9h-8z', BARK) + pine('#2f9a7d') + P('M14 23c6 4 14 3 19-1M11 34c9 3 18 3 26 0', 'none', 'stroke="#ffe39a" stroke-width="2"') + O(24, 15, 2.700, CORAL, flat) + O(18, 26, 2.700, MUST, flat) + O(28.500, 26, 2.700, SNOW, flat) + O(15, 33, 2.700, CORAL, flat) + O(24.500, 34, 2.700, MUST, flat) + O(33, 32.500, 2.700, CORAL, flat) + P('M24 .5l2.200 4.600 5 .6-3.700 3.400 1 5-4.500-2.500-4.500 2.500 1-5-3.700-3.400 5-.6z', MUST, 'stroke-width="2.200"'),
    grill: P('M12 27L7 44M36 27l5 17', 'none', 'stroke-width="4"') + P('M24 24c1 5 9 8 9 14a9 7 0 0 1-18 0c0-4 3-5 4-8 2 1 3 2 3 3 2-2 3-5 2-9z', CORAL) + P('M24 34c3 3 4 4 4 6a4 3.500 0 0 1-8 0c0-2 2-3 4-6z', MUST, flat) + P('M5 26h38', 'none', 'stroke-width="7"') + P('M6 26h36', 'none', 'stroke="#8fa9b5" stroke-width="2"') + `<g transform="translate(4 -7) scale(.84)">${HOT}</g>`,
    store: P('M7 20h34v24H7z', TEAL) + P('M3 21L24 5l21 16-3 3H6z', SNOW) + P('M24 24v17M16.600 28.200l14.800 8.600M31.400 28.200l-14.800 8.600M21 25.500l3 2.500 3-2.500M21 39.500l3-2.500 3 2.500', 'none', 'stroke="#fff8f0" stroke-width="2.400"') + P('M10 24v5M38 24v5', 'none', line(SNOW)),
    netter: penguin(P('M20 23h8l-4 6z', MUST, thin)) + `<g transform="translate(17 17) scale(.68)">${DIP}</g>`,
    cook: penguin(P('M20 23h8l-4 6z', MUST, thin)) + P('M14 13V8C7 7 8-1 15 0c3-4 15-4 18 0 7-1 8 7 1 8v5c-6 2-14 2-20 0z', SNOW) + P('M20 5v3.500M28 5v3.500', 'none', thin) + P('M12 35c7 4 17 4 24 0', 'none', 'stroke-width="7"') + P('M12 35c7 4 17 4 24 0', 'none', 'stroke="#ff6b57" stroke-width="2.600"'),
    bear: O(10.500, 12, 6.500, SNOW) + O(37.500, 12, 6.500, SNOW) + O(10.500, 12, 2.400, '#e7b9a6', flat) + O(37.500, 12, 2.400, '#e7b9a6', flat) + P('M24 6c12 0 19 8 19 18 0 11-8 19-19 19S5 35 5 24C5 14 12 6 24 6z', SNOW) + `<ellipse cx="24" cy="31" rx="10" ry="8" fill="#eadccb" stroke="none"/>` + O(15, 21, 2.600, INK, flat) + O(33, 21, 2.600, INK, flat) + P('M20.500 26h7L24 29.500z', INK) + P('M24 30v2.500c-1 3-4 3-5.500 1.500M24 32.500c1 3 4 3 5.500 1.500', 'none', thin),
    gift: P('M24 12C17 0 6 4 11 11c3 3 8 2 13 1zM24 12C31 0 42 4 37 11c-3 3-8 2-13 1z', MUST) + B(7, 20, 34, 24, 2.500, CORAL) + B(3.500, 12, 41, 10, 2.500, CORAL) + P('M20 13.500h8v7h-8zM20 23.500h8v19h-8z', MUST, flat) + P('M20 13v8M28 13v8M20 23v20M28 23v20', 'none', thin),
    hungry: penguin(P('M16 24c5-4 11-4 16 0-1 9-4 12-8 12s-7-3-8-12z', MUST) + P('M20 27c3-1 5-1 8 0-.5 4-2 6-4 6s-3.500-2-4-6z', '#a8392b', flat)),
    boom: P('M12 21V9l6-5h13l6 5v12z', '#9adcec') + P('M18 9.500h11', 'none', line(SNOW)) + B(1.500, 18, 20, 14, 6, BARK) + B(26.500, 18, 20, 14, 6, BARK) + P('M7 22.500v5M12 22.500v5M36.500 22.500v5M41.500 22.500v5', 'none', 'stroke="#8d5630" stroke-width="2.400"') + P('M18 25h12', 'none', 'stroke-width="8"') + P('M18.500 25h11', 'none', line(MUST)) + P('M3 41c4-4.500 7-4.500 10.500 0s7 4.500 10.500 0 7-4.500 10.500 0 7 4.500 10.500 0', 'none', `stroke="${TEAL}" stroke-width="4.500"`),
    breaker2: `<g transform="translate(-6 -2) scale(.8)">${penguin(P('M20 23h8l-4 6z', MUST, thin))}</g><g transform="translate(9 9) scale(.84)">${penguin(P('M20 23h8l-4 6z', MUST, thin))}<g transform="translate(18 17) scale(.68)">${PICKAXE}</g></g>`,
    trawl: P('M34 5C20 7 7 17 3 30c6 8 20 13 31 13z', MIST) + P('M27 7l4 35M18 11l5 31M10 18l4 22M7 23l26-7M4 31l30-5M12 38l22-3', 'none', 'stroke="#6fa9b0" stroke-width="2"') + fishMark(16, 27, 1.050, CORAL) + fishMark(25, 34.500, .92, MUST) + fishMark(26, 18.500, .92, MUST) + P('M34 5C20 7 7 17 3 30c6 8 20 13 31 13') + '<ellipse cx="34.500" cy="24" rx="6.500" ry="19" fill="#5b98a3" stroke-width="7"/>' + `<ellipse cx="34.500" cy="24" rx="6.500" ry="19" stroke="${BARK}" stroke-width="2.600"/>` + O(35, 5.500, 4, CORAL) + O(42, 15, 4, SNOW) + O(43, 28, 4, CORAL) + O(37.500, 41, 4, SNOW),
    bale: P('M3 12c7-6 23-6 30-1l11-5c-1 5-1 7 0 11l-11-4C26 19 10 18 3 12z', '#a9d8e8') + P('M3 24c7-6 23-6 30-1l11-5c-1 5-1 7 0 11l-11-4C26 31 10 30 3 24z', '#7cc4dc') + P('M3 36c7-6 23-6 30-1l11-5c-1 5-1 7 0 11l-11-4C26 43 10 42 3 36z', '#a9d8e8') + O(9, 11.500, 1.700, INK, flat) + O(9, 23.500, 1.700, INK, flat) + O(9, 35.500, 1.700, INK, flat) + P('M21 5v38', 'none', 'stroke-width="8.500"') + P('M21 5v38', 'none', line(CORAL)),
    shroom: SHROOM(),
    hollow: O(24, 22, 20.500, '#ffe39a') + `<g transform="translate(9 3) scale(.8)">${SHROOM()}</g><g transform="translate(0 24) scale(.46)"><g stroke-width="5.500">${SHROOM(MUST)}</g></g>` + P('M4 44h40', 'none', 'stroke-width="5"') + P('M5 44h38', 'none', 'stroke="#fff8f0" stroke-width="1.600"'),
    forager: penguin(P('M20 23h8l-4 6z', MUST, thin)) + `<g transform="translate(4 20) scale(.42)"><g stroke-width="6">${SHROOM()}</g></g><g transform="translate(24 20) scale(.42)"><g stroke-width="6">${SHROOM()}</g></g>` + P('M4 33h40l-4 12H8z', BARK) + P('M6 38.500h36M16 33l1 12M32 33l-1 12', 'none', 'stroke-width="2"'),
    giant: BLOCK + fishMark(15.500, 34, .92, CORAL) + fishMark(33, 30, 1.050, CORAL) + fishMark(30, 39.500, .8, MUST),
    moose: P(antler, '#f0c98e') + `<g transform="translate(48 0) scale(-1 1)">${P(antler, '#f0c98e')}</g>` + P('M14 19l-8 1c1 4 4 6 8 5zM34 19l8 1c-1 4-4 6-8 5z', BARK) + P('M15 17c3-4 15-4 18 0l1 11c4 4 4 9 2 13-3 6-21 6-24 0-2-4-2-9 2-13z', BARK) + '<ellipse cx="24" cy="37" rx="9.500" ry="6.500" fill="#e9bd8d" stroke="none"/>' + O(20.500, 36, 1.800, INK, flat) + O(27.500, 36, 1.800, INK, flat) + O(19, 23.500, 2.300, INK, flat) + O(29, 23.500, 2.300, INK, flat) + P('M15.500 18.500l5 2M32.500 18.500l-5 2', 'none', thin),
    run: `<g transform="translate(12 1) scale(.82)">` + P('M13 5h17v18c0 4 3 5 7 6 4 1 7 4 7 9H13z', MUST) + P('M13 12h17', 'none', thin) + P('M10 38h34v7H10z', SNOW) + '</g>' + P('M4 12h11M1.500 23h12M4 34h9', 'none', 'stroke-width="7"') + P('M4 12h11M1.500 23h12M4 34h9', 'none', 'stroke="#fff8f0" stroke-width="2.600"'),
    falls: P('M2 9h21c13 0 18 7 18 17v15H19V29c0-4-2-6-6-6H2z', '#7cc4dc') + P('M6 15h15c9 0 13 4 13 12v8M27 32v-5c0-3-1-5-4-5.500', 'none', line(SNOW)) + O(16, 41, 5, SNOW) + O(43, 41, 4, SNOW) + O(30, 42.500, 5.500, SNOW) + `<g transform="translate(20 -4) rotate(16) scale(.44)"><g stroke-width="6">${P('M5 16L15 6h20l8 9v20l-9 8H13l-8-9z', '#d8f4fb')}</g></g>`,
    gondola: P('M2 11L46 2', 'none', 'stroke-width="4"') + P('M24 7v7M9 26c0-15 30-15 30 0', 'none', 'stroke-width="4"') + O(17, 8, 3.200, MUST) + O(31, 5.200, 3.200, MUST) + P('M39 28c9-1 8 12-2 11', 'none', 'stroke-width="7.500"') + P('M39 28c9-1 8 12-2 11', 'none', `stroke="${CORAL}" stroke-width="2.400"`) + P('M6 24h36l-3 17c-.6 3-2 5-5 5H14c-3 0-4.400-2-5-5z', CORAL) + P('M12 40l6.500-9 4 5 3-3.500 6 7.500z', SNOW, flat) + P('M7 24.500h34', 'none', 'stroke-width="6"') + P('M8 24.500h32', 'none', 'stroke="#fff8f0" stroke-width="2"'),
    hose: `<g>${O(19, 28, 14, 'none', 'stroke-width="11"')}${O(19, 28, 14, 'none', `stroke="${PIPE}" stroke-width="5"`)}</g>` + P('M19 42c12 0 17-6 17-17v-6', 'none', 'stroke-width="11"') + P('M10 41c14 4 26 0 26-16v-6', 'none', `stroke="${PIPE}" stroke-width="5"`) + P('M4 24l4 1M7 17l3.500 2.500M14 12.500l1.500 3.500M22 12l-.5 4M4.500 32l4-1.500M9 38.500l2.500-3.500M18 42v-4M27 39.500l-2-3.500M33 32.500l-3.500-1.500', 'none', 'stroke-width="2"') + O(19, 28, 5.500, 'none', 'stroke-width="3"') + P('M30.500 20l1.500-12h8l1.500 12z', MUST) + B(29, 17.500, 14, 6, 2, '#e79a2c') + P('M36 1.500v.1M31 2.500v.1M41 2.500v.1', 'none', `stroke="${CHOC}" stroke-width="4.500"`),
    port: P('M3 5h42v38H3z', '#9adcec') + P('M3 17h42M3 31h42M15 5v12M33 5v12M9 31v12M39 31v12', 'none', thin) + O(24, 24, 15, '#ff6b57') + O(24, 24, 9, '#ffc43d', flat) + O(24, 24, 4.500, SNOW, flat) + P('M24 9l-2-6M36 15l5-4M11 34l-5 4M35 35l5 5M12 14L7 9', 'none', thin),
    jug: `<g transform="translate(5 10) scale(.84)">${JUG}</g>` + P('M17 13c-4-4 3-6 0-11M27 13c-4-4 3-6 0-11', 'none', thin),
    amber: AMBER,
    rock: `<g transform="translate(-1 6) scale(.9)">${ROCK}${P('M7 27l9-3 7 6 9-3 11 5M23 30l-3 11', 'none', 'stroke="#ffa51f" stroke-width="5"')}${P('M21 14l-3 9 6 7-3 9', 'none', thin)}</g><g transform="translate(17 -2) scale(.66)">${PICKAXE}</g>`,
    quarry: P('M17 30L13 13 24 1l11 12-4 17z', '#ffb429') + P('M24 1l11 12-4 17h-6l3-17z', '#e87f1e', flat) + P('M13 13l7 2h8l7-2M20 15l1 15M28 15l-1 15M20 15l4-14 4 14', 'none', 'stroke-width="2.200"') + `<g transform="translate(-1.500 21) scale(.54)"><g stroke-width="5.500">${ROCK}</g></g><g transform="translate(23.500 20) scale(.56)"><g stroke-width="5.500">${ROCK}</g></g>`,
    leak: P('M24 2c6 9 10 13 10 19a10 10 0 0 1-20 0c0-6 4-10 10-19z', CHOC) + P('M19 22c0 3 2 5 4.500 5', 'none', line('#d9a06f')) + P('M3 40c0-5 9-5 12-7 2 3 16 3 18 0 3 2 12 2 12 7 0 7-42 7-42 0z', CHOC) + P('M11 39.500h9M28 41h7', 'none', line('#d9a06f')),
    barista: `${[['-8 15 14', 15], ['10 29 14', 29]].map(([turn, x]) => `<g transform="rotate(${turn})"><ellipse cx="${x}" cy="13" rx="5.500" ry="12.500" fill="#fff8f0"/><ellipse cx="${x}" cy="15" rx="2" ry="7.500" fill="#ffa896" stroke="none"/><path d="M${x - 5} 7c1-8 9-8 10 0z" fill="${INK}" stroke="none"/></g>`).join('')}` + O(21, 31, 14, SNOW) + O(15, 28.500, 2.300, INK, flat) + O(27, 28.500, 2.300, INK, flat) + '<ellipse cx="21" cy="33.500" rx="2.800" ry="2" fill="#ff8f86" stroke="none"/>' + P('M21 36c-.5 2.500-3 3-4.500 1.500M21 36c.5 2.500 3 3 4.500 1.500', 'none', 'stroke-width="2"') + `<g transform="translate(25.500 24) scale(.53)"><g stroke-width="5.200">${JUG}</g></g>`,
    plumber: O(9, 22, 5, '#6f7f8f') + O(39, 22, 5, '#6f7f8f') + P('M24 13C12 13 6 21 7 31c1 9 8 14 17 14s16-5 17-14c1-10-5-18-17-18z', SNOW) + P('M18 18c-8 2-10 13-7 18 2 3 6 2 7-2 1-5 1-11 0-16zM30 18c8 2 10 13 7 18-2 3-6 2-7-2-1-5-1-11 0-16z', INK, flat) + O(15.500, 28, 2.300, SNOW, flat) + O(32.500, 28, 2.300, SNOW, flat) + P('M20.500 37h7L24 41z', INK) + P('M8 18C8 6 15 2 24 2s16 4 16 16z', MUST) + P('M24 2.500v12', 'none', thin) + B(6, 14.500, 40, 6.500, 3, '#e79a2c'),
    miner: P('M24 14C12 14 6 22 7 31c1 8 8 13 17 13s16-5 17-13c1-9-5-17-17-17z', '#8b7aa2') + '<ellipse cx="24" cy="36" rx="10" ry="6.500" fill="#b3a5c4" stroke="none"/>' + O(16, 26, 5.500, '#e9fbff') + O(32, 26, 5.500, '#e9fbff') + P('M21.500 26h5', 'none') + O(17, 26.500, 2.200, INK, flat) + O(31, 26.500, 2.200, INK, flat) + '<ellipse cx="24" cy="33.500" rx="5" ry="3.800" fill="#ff9fae"/>' + P('M8 18C8 7 15 3 24 3s16 4 16 15z', SNOW) + P('M9.500 14.500h29', 'none', 'stroke="#ff6b57" stroke-width="3.500"') + P('M8 18C8 7 15 3 24 3s16 4 16 15') + B(4.500, 16.500, 39, 4.500, 2.200, SNOW) + O(24, 10, 5, MUST) + O(24, 10, 2, SNOW, flat),
    balloon: P('M14 26l5 11M34 26l-5 11', 'none', thin) + PUFFER + B(15.500, 35.500, 17, 10, 2.500, BARK) + P('M16 40h16', 'none', thin),
    rollers: `<g transform="translate(3 -6) scale(.88)">${giantFish('king')}</g>` + [8.500, 24, 39.500].map(x => O(x, 37.500, 7.600, BARK) + O(x, 37.500, 3.200, '#f2c999', flat)).join('') + P('M1.500 25h5M41.500 25h5', 'none', thin),
    blades: O(24, 24, 21.500, CORAL) + O(24, 24, 17.500, MIST, thin) + P(teeth(9, 15.500, 9.500, true), INK, thin) + '<ellipse cx="24" cy="24" rx="8" ry="8" fill="#ff9a83" stroke="#fff8f0" stroke-width="2.600"/>' + P('M20.500 25c1-2.500 4-3.500 6.500-2.500', 'none', 'stroke="#fff8f0" stroke-width="2.200"'),
    stands: P('M44.500 20V2L33 5.500l11.500 3.500', CORAL) + P('M2.500 45V35h12V27h12V19h19v26z', BARK) + P('M14.500 35h31M26.500 27h19M14.500 35v10M26.500 27v18', 'none', thin) + [[8.500, 28], [20.500, 20], [35, 12]].map(([x, y]) => P(`M${x - 5.500} ${y + 7}v-6a5.500 6.500 0 0 1 11 0v6z`, INK, 'stroke-width="2"') + P(`M${x - 3.200} ${y + 5.500}v-3.500a3.200 3.400 0 0 1 6.400 0v3.500z`, SNOW, flat) + P(`M${x - 1.500} ${y + 1.800}h3l-1.500 2z`, MUST, flat)).join(''),
    winch: P('M13 26L5 44h38l-8-18', 'none', 'stroke-width="9"') + P('M13 26L5 44h38l-8-18', 'none', `stroke="${BARK}" stroke-width="4"`) + P('M39 19h5V8', 'none', 'stroke-width="4"') + O(44, 6.500, 3.500, CORAL) + B(8, 8, 7, 22, 2.500, MIST) + B(33, 8, 7, 22, 2.500, MIST) + B(15, 10.500, 18, 17, 1, HEMP) + P('M19.500 11v16M24 11v16M28.500 11v16', 'none', thin) + cord('M17 27v9', 2.600),
    ox: P('M10 17C5 30 8 45 24 45s19-15 14-28C34 8 14 8 10 17z', '#5f4231') + P('M13 38c1 3 3 5 5 6M35 38c-1 3-3 5-5 6', 'none', thin) + '<ellipse cx="24" cy="36" rx="8" ry="6.500" fill="#dcc4a8" stroke="none"/>' + O(21, 35, 1.700, INK, flat) + O(27, 35, 1.700, INK, flat) + P('M21.500 39.500c1.500 1 3.500 1 5 0', 'none', thin) + O(18.500, 25.500, 2.400, INK, flat) + O(29.500, 25.500, 2.400, INK, flat) + P('M23.500 8C18 5 11.500 7 9.500 13c-1.500 5 0 10-2.500 14-1.500 2-3.500 2-5.500.5C1 33 6 36.500 10.500 33.500c5-3.500 4-9 4.500-13.500.4-3.500 3.500-5 8.500-5z', HEMP) + `<g transform="translate(48 0) scale(-1 1)">${P('M23.500 8C18 5 11.500 7 9.500 13c-1.500 5 0 10-2.500 14-1.500 2-3.500 2-5.500.5C1 33 6 36.500 10.500 33.500c5-3.500 4-9 4.500-13.500.4-3.500 3.500-5 8.500-5z', HEMP)}</g>` + P('M17 14c1 5 4 6 5 2 1 5 4 5 5 0 .5 4 3 4 4-1C31 4 17 4 17 14z', '#7d5a44', thin),
    hook: cord('M24 2c-4 4 4 7 0 11', 2.800) + O(24, 14, 4.600, MUST) + P('M24 19v13c0 12-17 11-17 0v-3M24 32c0 12 17 11 17 0v-3', 'none', 'stroke-width="9.500"') + P('M24 19v13c0 12-17 11-17 0v-3M24 32c0 12 17 11 17 0v-3', 'none', `stroke="${MIST}" stroke-width="4"`) + P('M7 20l6 9H1zM41 20l6 9H35z', MIST),
    haul: `<g transform="translate(14 -3) scale(.72)">${giantFish('king')}</g>` + cord('M31 7v19', 2.600) + cord('M30 27c-2 5-5 7-9 7.500', 2.600) + P('M1.500 35l13-11v6.500h13v9h-13V46z', CORAL),
    slack: OPEN,
    push: '<ellipse cx="33" cy="24" rx="10" ry="21.500" fill="#ff6b57"/>' + `<ellipse cx="33" cy="24" rx="5" ry="15" fill="${INK}" stroke-width="2"/>` + P('M36 15l-4 2.500 4 3M37 24h-5M36 33l-4-2.500 4-3', 'none', 'stroke="#bfe3e4" stroke-width="2.400"') + P('M2 17.500h14V9l15 15-15 15v-8.500H2z', SNOW),
    snap: cord('M2 34c6 2 11-1 15-6', 5) + cord('M46 14c-6-2-11 1-15 6', 5) + P('M17 28l5-1M17 28l1 5M31 20l-5 1M31 20l-1-5', 'none', 'stroke="#f0d49a" stroke-width="2.600"') + P('M24 5v7M13 9l4 6M36 38l-4-6M24 43v-7', 'none', 'stroke="#ffc43d" stroke-width="4"'),
    eel: giantFish('eel'), king: giantFish('king'), rainbow: giantFish('rainbow'), flame: FLAME,
    year: P('M24 45c1-6 0-11-1-15', 'none', 'stroke="#c98650" stroke-width="3"') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * .7854, c = [CORAL, '#e59a1a', TEAL, '#e59a1a'][i % 4], q = r => (24 + Math.sin(a) * r).toFixed(1) + ' ' + (19 - Math.cos(a) * r).toFixed(1); return P(`M${q(6.500)}L${q(12.500)}`, 'none', `stroke="${c}" stroke-width="4.600"`) + `<circle cx="${q(17).split(' ')[0]}" cy="${q(17).split(' ')[1]}" r="2.300" fill="${c}" stroke="none"/>`; }).join('') + O(24, 19, 3.200, MUST, flat)
  };
  // What is still to be pushed: a long fish seen from the side, its tail to the left because that goes first.
  const LONG = kind => { const [c, belly] = GIANT[kind]; return `<svg viewBox="0 0 150 32" aria-hidden="true" focusable="false"><clipPath id="long-fish"><path d="M4 4l19 8C44 4 88 1 118 4c17 2 27 7 29 13-3 6-12 10-30 11-32 2-74 0-94-7L4 29c4-8 4-17 0-25z"/></clipPath><g stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M4 4l19 8C44 4 88 1 118 4c17 2 27 7 29 13-3 6-12 10-30 11-32 2-74 0-94-7L4 29c4-8 4-17 0-25z" fill="${c}"/><g clip-path="url(#long-fish)">${kind === 'rainbow' ? ['#ff9a3d', '#ffc43d', '#3fb68b', '#4aa3df', '#8f7ae0'].map((k, i) => `<path d="M${30 + i * 16} 0c4 9 4 22 0 31" stroke="${k}" stroke-width="16" stroke-linecap="butt"/>`).join('') : kind === 'eel' ? Array.from({ length: 8 }, (_, i) => `<path d="M${29 + i * 11} 0c4 9 4 22 0 31" stroke="#6a4bc4" stroke-width="5" stroke-linecap="butt"/>`).join('') : ''}</g><path d="M30 22c26 6 64 6.500 88 5 14-1 23-4 28-9-6 2-14 2.500-24 2.500-30 0-62 2-92 1.500z" fill="${belly}"/><path d="M4 4l19 8C44 4 88 1 118 4c17 2 27 7 29 13-3 6-12 10-30 11-32 2-74 0-94-7L4 29c4-8 4-17 0-25z" stroke="${SNOW}" stroke-width="2.500"/><path d="M117 8c-4 5-4 11-1 16M147 17c-4 1.500-8 1.500-12 .5" stroke="${INK}" stroke-width="2.400"/><circle cx="131" cy="11.500" r="3" fill="${INK}"/><circle cx="132" cy="10.500" r="1" fill="${SNOW}"/></g></svg>`; };
  const ic = name => svg(ICON[name] || ICON.hammer);

  // Signal flags. The sheets fly real harbor code: F I S H and F J O R D.
  const FLAG = {
    F: B(0, 0, 20, 20, 0, SNOW, flat) + P('M10 1l9 9-9 9-9-9z', CORAL, flat),
    I: B(0, 0, 20, 20, 0, MUST, flat) + O(10, 10, 5, INK, flat),
    S: B(0, 0, 20, 20, 0, SNOW, flat) + B(5.500, 5.500, 9, 9, 0, TEAL, flat),
    H: B(0, 0, 20, 20, 0, SNOW, flat) + B(10, 0, 10, 20, 0, CORAL, flat),
    J: B(0, 0, 20, 20, 0, TEAL, flat) + B(0, 6.600, 20, 6.800, 0, SNOW, flat),
    O: B(0, 0, 20, 20, 0, MUST, flat) + P('M0 0h20v20z', CORAL, flat),
    R: B(0, 0, 20, 20, 0, CORAL, flat) + P('M7.500 0h5v7.500H20v5h-7.500V20h-5v-7.500H0v-5h7.500z', MUST, flat),
    D: B(0, 0, 20, 20, 0, MUST, flat) + B(0, 5, 20, 10, 0, TEAL, flat)
  };
  const flags = word => {
    const n = word.length, w = n * 26 + 16, sag = x => 4 + 7 * (1 - Math.pow(2 * x / w - 1, 2));
    return `<svg class="flags" viewBox="0 0 ${w} 38" width="${w}" height="38" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round"><path d="M3 4Q${w / 2} 18 ${w - 3} 4" stroke="${SNOW}" stroke-width="6"/><path d="M3 4Q${w / 2} 18 ${w - 3} 4" stroke="${INK}" stroke-width="3"/></g>` +
      [...word].map((c, i) => { const x = 11 + i * 26, m = x + 10, tilt = ((m / w - .5) * -14).toFixed(1); return `<g transform="translate(${x} ${sag(m).toFixed(1)}) rotate(${tilt} 10 0)">${FLAG[c]}<rect width="20" height="20" rx="1.500" fill="none" stroke="${INK}" stroke-width="2.400"/></g>`; }).join('') + '</svg>';
  };

  // The stick is a life ring off the quay wall with a cork float in it.
  const RING = `<svg viewBox="0 0 136 136" aria-hidden="true" focusable="false"><g fill="none"><circle cx="68" cy="68" r="52" stroke="${INK}" stroke-width="27"/><circle cx="68" cy="68" r="52" stroke="${SNOW}" stroke-width="21"/><circle cx="68" cy="68" r="52" stroke="${CORAL}" stroke-width="21" stroke-dasharray="40.840 40.840" stroke-dashoffset="20.420"/><circle cx="68" cy="68" r="59" stroke="${INK}" stroke-opacity=".16" stroke-width="5"/></g></svg>`;
  const KNOB = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="34" r="27" fill="#c98420" stroke="${INK}" stroke-width="4"/><circle cx="32" cy="29" r="27" fill="${MUST}" stroke="${INK}" stroke-width="4"/><ellipse cx="32" cy="35" rx="9" ry="7" fill="${INK}"/><g fill="${INK}"><circle cx="19.500" cy="26.500" r="4"/><circle cx="27.500" cy="19.500" r="4"/><circle cx="36.500" cy="19.500" r="4"/><circle cx="44.500" cy="26.500" r="4"/></g></svg>`;
  const HAND = `<svg viewBox="0 0 64 80" aria-hidden="true" focusable="false"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M22 6c4-3 10 0 10 6v19l17 4c6 2 8 6 7 12l-3 14H22L8 44c-3-4 2-10 7-7l5 4V12c0-3 0-4 2-6z" fill="${SNOW}"/><path d="M41 34v7M49 36v7" fill="none"/><path d="M19 61h37v15H19z" fill="${MUST}"/></g></svg>`;

  // What drifts past the cabin: two clouds, flat white with a cool underside.
  const cloud = (w, h, puffs) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${['#cfe4ee', '#e8f3f8', '#ffffff'].map((c, i) => `<g fill="${c}">${puffs.map(([x, y, r]) => `<circle cx="${x - i * 3}" cy="${y - i * 7}" r="${r - i * 3}"/>`).join('')}</g>`).join('')}</svg>`;
  const CLOUD = [
    cloud(360, 190, [[60, 128, 44], [118, 92, 62], [196, 76, 70], [268, 104, 58], [312, 136, 38], [160, 136, 50], [230, 140, 46]]),
    cloud(300, 170, [[52, 112, 42], [112, 78, 60], [186, 90, 62], [246, 116, 44], [140, 122, 44]])
  ];

  // Over the sea two gulls keep the pufferfish company, and a few of its prickles come loose.
  const GULL = `<svg viewBox="0 0 110 60" aria-hidden="true" focusable="false"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g class="wing"><path d="M50 32C40 10 22 4 4 8c12 5 20 14 26 28z" fill="#c4d6e0"/><path d="M58 32C66 10 84 4 104 6 90 12 82 20 76 36z" fill="${SNOW}"/></g><path d="M24 38c8-10 40-14 56-2 6 1 9 2 12 5-6 1-10 2-14 4-16 9-40 7-54-7z" fill="${SNOW}"/><path d="M92 41l9 2-10 3z" fill="${MUST}"/><circle cx="82" cy="39" r="1.500" fill="${INK}"/></g></svg>`;
  const PRICK = `<svg viewBox="0 0 24 40" aria-hidden="true" focusable="false"><path d="M12 3l8 34H4z" fill="${MUST}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;

  // The moose's attention: an eye that fills from below.
  const LID = 'M5 23C15 6 53 6 63 23 53 40 15 40 5 23z';
  const EYE = `<svg viewBox="0 0 68 46" aria-hidden="true" focusable="false"><defs><clipPath id="lid"><path d="${LID}"/></clipPath></defs><path d="${LID}" fill="${SNOW}" stroke="${SNOW}" stroke-width="10" stroke-linejoin="round"/><g clip-path="url(#lid)"><rect class="tide" y="8" width="68" height="30"/></g><path d="${LID}" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round"/><circle cx="34" cy="23" r="8.500" fill="${INK}"/><circle cx="37.500" cy="19.500" r="2.800" fill="${SNOW}"/></svg>`;

  const harborName = h => FJ.HARBORS[h % 3].name + (h > 2 ? ' ' + (Math.floor(h / 3) + 1) : '');
  const oneDigit = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '');

  FJ.createUI = (root, sim, world) => {
    const s = sim.state, stage = document.getElementById('stage') || document.body;
    const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Lines of the settings panel: label, value, and when to show it at all (always, if not given).
    const market = () => s.built.grove || s.stats.scooped + s.stats.gifts > 0;
    const river = () => s.built.ice || s.stats.giants > 0, dragged = () => s.built.trawl || s.stats.bales > 0, hollow = () => s.built.hollow || s.stats.shrooms + s.stats.caught > 0, peak = () => s.built.gondola || s.stats.cocoa > 0, cove = () => s.built.balloon || s.stats.landed > 0, rides = () => s.built.gondola || s.built.balloon || s.stats.rides > 0;
    const STATS = [
      ['Fish hauled', () => FJ.fmt(Math.max(0, s.stats.fish - s.fish.filter(f => f.state === 'leap' || f.state === 'beached').length))],   // stats.fish counts every fish that leapt
      ['Slabs cut', () => FJ.fmt(s.stats.slabs)], ['Penguins fed', () => FJ.fmt(s.stats.served)], ['Earned in all', () => FJ.fmt(s.earned)],
      ['Ice blocks smashed', () => FJ.fmt(s.stats.ice), river], ['Giant blocks broken', () => FJ.fmt(s.stats.giants), river], ['Fish bales made', () => FJ.fmt(s.stats.bales), dragged],
      ['Fish scooped', () => FJ.fmt(s.stats.scooped), market], ['Presents opened', () => FJ.fmt(s.stats.gifts), market], ['Fish grilled', () => FJ.fmt(s.stats.grilled), market], ['Bears fed', () => FJ.fmt(s.stats.bears), market],
      ['Mushrooms picked', () => FJ.fmt(s.stats.shrooms), hollow], ['Caught by the moose', () => FJ.fmt(s.stats.caught), hollow], ['Cold store', () => `${s.tray.length} of ${sim.trayCap()}`, () => s.built.store],
      ['Rides', () => FJ.fmt(s.stats.rides), rides], ['Cocoa jugs filled', () => FJ.fmt(s.stats.cocoa), peak], ['Rocks smashed', () => FJ.fmt(s.stats.rocks), peak], ['Amber found', () => FJ.fmt(s.stats.amber), peak],
      ['Giants landed', () => FJ.fmt(s.stats.landed), cove], ['Slices thrown', () => FJ.fmt(s.stats.slices), cove]
    ];

    root.innerHTML = `
      <div class="stick" aria-hidden="true"><div class="ring">${RING}</div><div class="knob">${KNOB}</div></div>
      <div class="arrow" aria-hidden="true"><div class="pin"></div><div class="face"></div></div>
      <div class="at oof" aria-hidden="true"><div class="bub"><i>${ic('drop')}</i>Oof!<i>${ic('drop')}</i></div></div>
      <div class="at tug" aria-hidden="true"><div class="sign ink"><i class="pic">${ic('fish')}</i><div class="gauge"><i></i><span></span></div></div></div>
      <div class="at eye" aria-hidden="true"><div>${EYE}</div></div>
      <div class="fray" aria-hidden="true"></div>
      <div class="at hold" aria-hidden="true"><div><div class="paw">${LETGO}</div><div class="taut"><i></i></div></div></div>
      <div class="at heat" aria-hidden="true"><div><i>${ic('flame')}</i><b>x1.0</b></div></div>
      <div class="at pad" aria-hidden="true"><div class="sign snow">
        <i class="pic"></i><div class="words"><b class="name"></b><span class="blurb"></span></div>
        <div class="meter"><i></i><span class="sum"></span></div><div class="short">${ic('note')}<span></span></div><i class="tail"></i>
      </div></div>
      <div class="frosts" aria-hidden="true"></div>
      <div class="floats" aria-hidden="true"></div>
      <div class="teach" aria-hidden="true"><div class="show"><div class="ring">${RING}</div><div class="pull"><div class="knob">${KNOB}</div><div class="hand">${HAND}</div></div></div><div class="sign ink">${mouse ? 'Drag, or use the arrow keys' : 'Drag anywhere to walk'}</div></div>

      <div class="sky" aria-hidden="true"><canvas class="bank" width="128" height="560"></canvas><canvas class="snowfall"></canvas>${[1, 0, 1, 0, 1].map(k => `<div class="puff">${CLOUD[k]}</div>`).join('')}${`<div class="gull">${GULL}</div>`.repeat(2)}${`<div class="prick">${PRICK}</div>`.repeat(4)}</div>
      <div class="hud">
        <div class="sign ink board">
          <div class="cash"><i>${ic('note')}</i><b>0</b></div>
          <div class="place"><span class="name"></span><div class="bar" role="progressbar" aria-label="Builds finished in this harbor" aria-valuemin="0"><i></i></div></div>
        </div>
        <button type="button" class="btn gear" aria-label="Settings">${ic('gear')}</button>
      </div>
      <div class="base">
        <button type="button" class="upgrades" aria-haspopup="dialog"><span class="disc">${ic('up')}</span><span class="label">Upgrades</span><span class="badge" aria-hidden="true"></span></button>
      </div>
      <div class="stack" aria-hidden="true">
        <div class="sign coral rush"><i class="pic">${ic('hungry')}</i><div><b>Hungry rush! Double prices</b><div class="fuse"><i></i></div></div></div>
        <div class="reckon"><div class="sign teal"><i class="pic"></i><div class="words"><span class="blurb"></span><b class="name"></b></div></div></div>
        <div class="sign ink strip"><div class="long"><div class="gone"></div><div class="rest"></div><i class="edge"></i></div><b></b></div>
        <div class="banner"><div class="sign snow"><i class="pic"></i><div class="words"><b class="name"></b><span class="blurb"></span></div></div></div>
        <div class="sign coral shout"><i class="pic">${ic('moose')}</i><b>Run for the gate!</b></div>
        <div class="sign must hint"><i class="pic"></i><span></span></div>
        <div class="sign ink wall">${'<div class="port"><i></i></div>'.repeat(3)}</div>
        <div class="sign ink drift"><div class="track"><i></i><div class="ice">${ic('giant')}</div></div><i class="end">${ic('falls')}</i></div>
      </div>
      <div class="party" aria-hidden="true">${'<i></i>'.repeat(30)}</div>
      <div class="grand" aria-hidden="true">${flags('FJORD')}<div class="sign teal"><span class="small">Welcome to</span><b class="name"></b><span class="blurb">Prices doubled. Your skills came with you.</span></div></div>
      <div class="said" role="status" aria-live="polite"></div>

      <div class="scrim"></div>
      <section class="sheet" role="dialog" aria-modal="true" tabindex="-1" aria-label="Upgrades">
        <header>${flags('FISH')}<h2>Upgrades</h2><button type="button" class="btn close" aria-label="Close upgrades">${ic('x')}</button></header>
        <div class="rows"></div>
      </section>
      <section class="panel settings" role="dialog" aria-modal="true" tabindex="-1" aria-label="Settings">
        <header><h2>Settings</h2><div class="share"></div><button type="button" class="btn close" aria-label="Close settings">${ic('x')}</button></header>
        <div class="inner">
        <button type="button" class="toggle" role="switch" data-key="sound"><i>${ic('speaker')}</i><span>Sound</span><em><i></i></em></button>
        <button type="button" class="toggle" role="switch" data-key="music"><i>${ic('tune')}</i><span>Music</span><em><i></i></em></button>
        <dl>${STATS.map(([name]) => `<div><dd></dd><dt>${name}</dt></div>`).join('')}</dl>
        <div class="move">
          <b>Play on another device</b><p>Copy your code here and load it there.</p>
          <button type="button" class="copy">Copy my code</button>
          <div class="paste"><input id="save-code" type="text" placeholder="Paste a code" aria-label="Progress code from another device" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="use">Load</button></div>
          <p class="note" role="status"></p>
        </div>
        <button type="button" class="wipe">Start over</button>
        <p class="where"></p>
        </div>
      </section>
      <section class="panel welcome" role="dialog" aria-modal="true" tabindex="-1" aria-label="Welcome back">
        ${flags('FISH')}<h2>Your crew kept working</h2><p>While you were away they earned</p>
        <div class="sum">${ic('note')}<b></b></div>
        <button type="button" class="collect">Collect</button>
      </section>`;
    const $ = q => root.querySelector(q);

    let W = innerWidth, H = innerHeight;
    const say = t => { const n = $('.said'); n.textContent = ''; n.textContent = t; };

    // ---- walking ---------------------------------------------------------------------------------------------------
    const input = { x: 0, y: 0 }, R = 48, teach = $('.teach');
    const stick = { node: $('.stick'), ring: $('.stick .ring'), knob: $('.stick .knob'), owner: null, bx: 0, by: 0 };
    const fingers = new Map(), keys = new Set();                      // pointers that went down on the play field; walking keys held
    let blocked = false, walked = false, aboard = false;                 // aboard: in the gondola, nobody walks
    const KEYMAP = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

    const steer = (x, y) => { input.x = x; input.y = y; if (!walked && Math.hypot(x, y) > .15) { walked = true; show(teach, false); } };
    const byKeys = () => { let x = 0, y = 0; if (!aboard) for (const k of keys) { x += KEYMAP[k][0]; y += KEYMAP[k][1]; } const d = Math.hypot(clamp(x, -1, 1), clamp(y, -1, 1)) || 1; steer(clamp(x, -1, 1) / d, clamp(y, -1, 1) / d); };
    const drawStick = (x, y) => { put(stick.ring, stick.bx, stick.by); put(stick.knob, x, y); };
    const take = (id, x, y) => { stick.owner = id; stick.bx = x; stick.by = y; steer(0, 0); drawStick(x, y); show(stick.node, true); };
    const pull = (x, y) => {
      const dx = x - stick.bx, dy = y - stick.by, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, len = d < R * .12 ? 0 : Math.min(1, d / R);
      if (d > R) { stick.bx = x - ux * R; stick.by = y - uy * R; }      // the ring follows the finger
      steer(ux * len, uy * len); drawStick(x, y);
    };
    const letGo = id => {
      if (!fingers.delete(id) || stick.owner !== id) return;
      stick.owner = null; const rest = [...fingers.entries()].pop();
      if (rest && !blocked && !aboard) take(rest[0], rest[1].x, rest[1].y);       // another finger is still down: it takes over from where it is
      else { show(stick.node, false); byKeys(); }
    };
    // The stick lets go when the gondola leaves. A finger still down on arrival gets it back at rest, from where the finger is by then.
    const board = on => {
      aboard = on; if (on) { stick.owner = null; show(stick.node, false); steer(0, 0); return; }
      const f = [...fingers.entries()].pop(); if (f && !blocked) take(f[0], f[1].x, f[1].y); else byKeys();
    };
    const dropAll = () => { fingers.clear(); keys.clear(); stick.owner = null; show(stick.node, false); steer(0, 0); };

    stage.addEventListener('pointerdown', e => {
      if (blocked || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault(); document.activeElement?.blur?.();
      if (e.isPrimary) for (const [id, f] of [...fingers]) if (f.type === e.pointerType) letGo(id);  // a first finger means every older one is gone, even if its "up" got lost
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      try { stage.setPointerCapture(e.pointerId); } catch { /* made-up pointer in a test */ }
      if (stick.owner === null && !aboard) take(e.pointerId, e.clientX, e.clientY);
    });
    addEventListener('pointermove', e => {
      const f = fingers.get(e.pointerId); if (!f) return;
      if (e.pointerType === 'mouse' && !(e.buttons & 1)) return letGo(e.pointerId);
      f.x = e.clientX; f.y = e.clientY; if (stick.owner === e.pointerId) pull(f.x, f.y);
    });
    for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => letGo(e.pointerId));
    stage.addEventListener('lostpointercapture', e => letGo(e.pointerId));
    addEventListener('blur', dropAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) dropAll(); });
    // Old iOS habits: rubber-band scroll, magnifier, pinch, long-press menu, text selection.
    for (const t of ['touchstart', 'touchmove']) stage.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    // Same on the controls, except lists that really scroll: a swipe there would leave a fling behind that swallows the next tap.
    root.addEventListener('touchmove', e => { const list = e.target.closest?.('.rows, .inner, .panel'); if (e.cancelable && !(list && list.scrollHeight > list.clientHeight + 1)) e.preventDefault(); }, { passive: false });
    for (const t of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart', 'dblclick']) { stage.addEventListener(t, e => e.preventDefault()); root.addEventListener(t, e => { if (e.target.id !== 'save-code') e.preventDefault(); }); }

    addEventListener('keydown', e => {
      if (e.key === 'Escape' && open) { e.preventDefault(); return close(); }
      if (!KEYMAP[e.code] || e.ctrlKey || e.metaKey || e.altKey || blocked) return;
      e.preventDefault(); if (e.repeat && keys.has(e.code)) return; keys.add(e.code); if (stick.owner === null) byKeys();
    });
    addEventListener('keyup', e => { if (keys.delete(e.code) && stick.owner === null) byKeys(); });
    addEventListener('resize', () => { W = innerWidth; H = innerHeight; sky.painted = false; dropAll(); });
    for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, audio.unlock, { capture: true, passive: true });

    // ---- panels ------------------------------------------------------------------------------------------------------
    const base = $('.base'), gear = $('.gear'), scrim = $('.scrim'), sheet = $('.sheet'), settings = $('.settings'), welcome = $('.welcome');
    let open = null, back = null, wipeT = 0;
    const openPanel = (p, from, quiet) => {
      if (open) return; open = p; back = from; blocked = true; dropAll();
      show(p, true); show(scrim, true); flag(root, 'covered', true); base.inert = gear.inert = true;
      if (!quiet) audio.play('open');
      p.focus({ preventScroll: true });
      if (p === settings) { FJ.game.paused = true; armWipe(false); drawSettings(); }
      if (p === sheet) drawRows();
    };
    const close = quiet => {
      if (!open) return; const p = open; open = null; blocked = false;
      show(p, false); show(scrim, false); flag(root, 'covered', false); base.inert = gear.inert = false;
      if (p === settings) { FJ.game.paused = false; armWipe(false); }
      if (p === welcome) { shown = Math.max(0, s.cash - s.offline); held = 0; bump($('.board'), 1.06, 300); audio.play('sale'); audio.play('skill'); } else if (quiet !== true) audio.play('close');
      if (back) back.focus({ preventScroll: true }); else document.activeElement?.blur?.();
    };
    // Outside tap: a press that starts and ends on the scrim. Not "click": browsers drop that for a quick tap after a swipe.
    let pressed = null, shutAt = -1e9;
    scrim.addEventListener('pointerdown', e => { pressed = e.pointerId; });
    scrim.addEventListener('pointerup', e => { if (e.pointerId === pressed) { shutAt = performance.now(); close(); } });
    addEventListener('pointerup', () => { pressed = null; });
    const fromButton = (p, b) => { if (performance.now() - shutAt > 300) openPanel(p, b); };   // the leftover click of that same tap must not open something
    root.querySelectorAll('.close').forEach(b => b.addEventListener('click', close));
    $('.collect').addEventListener('click', close);
    gear.addEventListener('click', () => fromButton(settings, gear));
    $('.upgrades').addEventListener('click', () => fromButton(sheet, $('.upgrades')));
    // A second thumb tapping a button while the first one steers: phones send no click for that.
    for (const [b, p] of [[gear, settings], [$('.upgrades'), sheet]]) b.addEventListener('pointerup', e => { if (!e.isPrimary) fromButton(p, b); });

    // ---- skills ------------------------------------------------------------------------------------------------------
    // What a level is worth is asked from a throwaway sim, so the numbers here can never drift from the rules.
    const ask = (id, level) => FJ.createSim({ v: 1, skills: { ...s.skills, [id]: level }, built: s.built, harbor: s.harbor });
    const EFFECT = {
      boots: (l, next) => ['Speed ' + oneDigit(sim.walkSpeed()), next && oneDigit(next.walkSpeed())],
      arms: (l, next) => [`Pull +${l * 13}%`, next && `+${(l + 1) * 13}%`],                          // 0.13 a level, see towShare in sim.js
      pick: (l, next) => [`Hits ${oneDigit(sim.pickPower())}x`, next && oneDigit(next.pickPower()) + 'x'],
      net: (l, next) => [oneDigit(sim.netPower()) + ' fish a scoop', next && oneDigit(next.netPower())],
      pack: (l, next) => ['Carries ' + sim.capacity(), next && String(next.capacity())],
      haggle: (l, next) => { const zero = ask('haggle', 0).priceOf('salmon'), up = x => '+' + Math.round((x.priceOf('salmon') / zero - 1) * 100) + '%'; return ['Prices ' + up(ask('haggle', l)), next && up(next)]; }
    };
    const SKILLPIC = { net: 'dip' };                                     // 'net' is the trawl net of the "Deep nets" build
    const rows = FJ.SKILLS.map(k => {
      const n = el(`<div class="row ${k.id}"><i class="pic">${ic(SKILLPIC[k.id] || k.id)}</i><div class="words"><b class="name">${k.name}</b><span class="blurb">${k.blurb}</span><div class="fx"><span class="now"></span><span class="next"></span></div>
        <div class="pips" aria-hidden="true">${'<i></i>'.repeat(k.max)}</div></div><button type="button" class="buy">${ic('note')}<b></b></button></div>`);
      $('.rows').append(n);
      const r = { k, n, pic: n.querySelector('.pic'), now: n.querySelector('.now'), next: n.querySelector('.next'), pips: [...n.querySelectorAll('.pips i')], buy: n.querySelector('.buy'), price: n.querySelector('.buy b'), cost: 0, level: -1, ok: null };
      r.buy.addEventListener('click', () => buy(r));
      return r;
    });
    const NEEDS = { pick: 'ice', net: 'grove' };                         // on offer only once there is ice to hit, or a lagoon to scoop from
    const onOffer = () => (s.built.ice ? 1 : 0) + (s.built.grove ? 2 : 0);
    let offer = -1;
    const readCosts = () => { offer = onOffer(); for (const r of rows) { const need = NEEDS[r.k.id], locked = !!need && !s.built[need]; flag(r.n, 'locked', locked); r.level = s.skills[r.k.id]; r.cost = locked || r.level >= r.k.max ? Infinity : sim.skillCost(r.k.id); } };
    const drawRows = () => {
      readCosts();
      for (const r of rows) {
        const full = r.level >= r.k.max, [now, next] = EFFECT[r.k.id](r.level, full ? null : ask(r.k.id, r.level + 1));
        text(r.now, now); text(r.next, next ? 'next ' + next : '');
        r.pips.forEach((p, i) => show(p, i < r.level));
        text(r.price, full ? 'Max' : FJ.fmt(r.cost)); flag(r.n, 'full', full); r.ok = null;
      }
      drawAfford();
    };
    const drawAfford = () => {
      for (const r of rows) {
        const ok = s.cash >= r.cost; if (ok === r.ok) continue; r.ok = ok; flag(r.n, 'poor', !ok && r.cost < Infinity);
        r.buy.setAttribute('aria-disabled', String(!ok));
        r.buy.setAttribute('aria-label', r.cost === Infinity ? `${r.k.name} is at its highest level` : `${r.k.name}, level ${r.level + 1}, costs ${FJ.fmt(r.cost)}${ok ? '' : ', not enough cash'}`);
      }
    };
    const sparks = Array.from({ length: 8 }, () => { const n = el('<i class="spark"></i>'); sheet.append(n); return n; });
    const buy = r => {
      if (r.level >= r.k.max || !sim.buySkill(r.k.id)) { audio.play('nope'); anim(r.buy, [0, -5, 5, -3, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), 260); return; }
      FJ.game?.save?.(); audio.play('skill'); drawRows(); say(`${r.k.name} level ${r.level}`);
      bump(r.pic, 1.32, 380); bump(r.buy, 1.1, 200); bump(r.now, 1.12, 320); const p = r.pips[r.level - 1]; if (p) bump(p, 1.9, 420);
      anim(r.n, [{ backgroundColor: '#ffe08a' }, { backgroundColor: 'rgba(255,224,138,0)' }], 600);
      if (!calm.matches) { // splash of confetti from the icon; measured once per tap
        const a = r.pic.getBoundingClientRect(), b = sheet.getBoundingClientRect(), x = a.left - b.left + a.width / 2, y = a.top - b.top + a.height / 2;
        sparks.forEach((n, i) => { const w = i / sparks.length * 6.28 + .3, d = 44 + i % 3 * 12; n.animate?.([{ opacity: 1, transform: `translate(${x}px,${y}px) scale(1)` }, { opacity: 1, offset: .6 }, { opacity: 0, transform: `translate(${x + Math.cos(w) * d}px,${y + Math.sin(w) * d}px) scale(.3)` }], { duration: 480, easing: 'cubic-bezier(.1,.8,.4,1)' }); });
      }
    };

    // ---- settings ------------------------------------------------------------------------------------------------------
    const toggles = [...root.querySelectorAll('.toggle')], wipe = $('.wipe');
    const drawSettings = () => {
      text($('.where'), FJ.game.where()); text($('.note'), ''); const g = audio.get(); toggles.forEach(t => { t.setAttribute('aria-checked', String(!!g[t.dataset.key])); });
      root.querySelectorAll('.settings dl > div').forEach((n, i) => { const [, value, when] = STATS[i], on = !when || when(); flag(n, 'off', !on); if (on) text(n.firstChild, value()); });
    };
    toggles.forEach(t => t.addEventListener('click', () => { const k = t.dataset.key, g = audio.get(); audio.set({ [k]: !g[k] }); mute = !audio.get().sound; drawSettings(); audio.play('ui'); }));
    // Carrying progress to another device
    const codeIn = $('#save-code'), use = $('.use'), note = $('.note'); let useT = 0;
    const armUse = on => { useT = on ? 5 : 0; flag(use, 'armed', on); text(use, on ? 'Sure?' : 'Load'); };
    $('.copy').addEventListener('click', async () => {
      const code = FJ.game.code(); audio.play('ui');
      try { await navigator.clipboard.writeText(code); text(note, code.length < 30 ? 'Copied: ' + code : 'Copied. Paste it on the other device.'); }
      catch { codeIn.value = code; codeIn.focus(); codeIn.select(); text(note, 'Your code is in the box. Copy it from there.'); }
    });
    codeIn.addEventListener('input', () => { armUse(false); text(note, ''); });
    use.addEventListener('click', async () => {
      if (!codeIn.value.trim()) { text(note, 'Paste a code first.'); return codeIn.focus(); }
      if (!useT) { armUse(true); text(note, 'This replaces the progress on this device.'); return audio.play('nope'); }
      armUse(false); text(note, 'Loading…'); text(note, await FJ.game.useCode(codeIn.value) || 'Found it. Restarting…');
    });
    const armWipe = on => { wipeT = on ? 5 : 0; flag(wipe, 'armed', on); text(wipe, on ? 'Tap again to erase everything' : 'Start over'); };
    wipe.addEventListener('click', () => {
      if (!wipeT) { armWipe(true); audio.play('nope'); return; }
      armWipe(false); FJ.game.wipe(); close(true); readCosts(); shown = 0; walked = false; mood(); audio.play('ui'); say('Started over');
    });

    // ---- top board --------------------------------------------------------------------------------------------------------
    const cashN = $('.cash b'), cashI = $('.cash i'), placeN = $('.place .name'), bar = $('.bar'), barI = $('.bar i'), badge = $('.badge'), up = $('.upgrades');
    let shown = s.cash, held = 0, bumpT = 0, wide = 0, able = -1, slow = 0;
    const drawCash = dt => {
      const goal = Math.max(0, s.cash - held); shown += (goal - shown) * Math.min(1, dt * 11); if (Math.abs(goal - shown) < .6) shown = goal;
      const t = FJ.fmt(shown + .001); text(cashN, t);
      if (t.length !== wide) { wide = t.length; cashN.style.minWidth = (.2 + t.replace(/\./g, '').length * .56).toFixed(2) + 'em'; }  // digits differ in width; hold the board still
    };
    const zone = () => sim.zone(s.player);                               // 0 harbor, 1 Cocoa Peak, 2 Giant Cove
    const PLACE = ['', 'Cocoa Peak', 'Giant Cove'];
    const drawPlace = () => {
      let n = 0; for (const id in s.built) if (s.built[id]) n++;
      const all = FJ.BUILDS.length - 1;                                                           // the ship is the way out, not a build that stays
      text(placeN, PLACE[zone()] || harborName(s.harbor)); fill(barI, n / all); if (bar._n !== n) { bar._n = n; bar.setAttribute('aria-valuemax', all); bar.setAttribute('aria-valuenow', n); bar.setAttribute('aria-valuetext', `${n} of ${all}`); }
    };
    const drawBadge = () => {
      if (offer !== onOffer()) { if (open === sheet) drawRows(); else readCosts(); }
      let n = 0; for (const r of rows) { if (r.level !== s.skills[r.k.id]) readCosts(); if (s.cash >= r.cost) n++; }
      if (n === able) return; if (n > able && able >= 0) { bump(badge, 1.5, 320); bump(up.firstChild, 1.08, 320); } able = n;
      show(badge, n); text(badge, String(n || '')); up.setAttribute('aria-label', n ? `Upgrades, ${n} affordable` : 'Upgrades');
    };

    // ---- signs in the world ----------------------------------------------------------------------------------------------------
    const pad = { n: $('.pad'), sign: $('.pad .sign'), pic: $('.pad .pic'), name: $('.pad .name'), blurb: $('.pad .blurb'), bar: $('.pad .meter i'), sum: $('.pad .sum'), short: $('.pad .short'), need: $('.pad .short span'), tail: $('.pad .tail'), id: '', b: null, cost: 0, w: 210, h: 92 };
    const hint = { n: $('.hint'), pic: $('.hint .pic'), text: $('.hint span'), now: null, key: '', t: 0 }, arrow = { n: $('.arrow'), pin: $('.arrow .pin'), face: $('.arrow .face') };
    const HINTPIC = { fish: 'fish', saw: 'saw', pick: 'slab', sell: 'counter', cash: 'note', build: 'hammer', ice: 'pick', lagoon: 'dip', bear: 'bear', market: 'grove', grill: 'grill', giant: 'giant', trawl: 'trawl', shroom: 'shroom', run: 'run', gondola: 'gondola', hose: 'hose', rock: 'rock', balloon: 'balloon', hook: 'hook', haul: 'haul', slack: 'slack', push: 'push' };
    // 'pick' in the west is off the grill, not off the tray; on the peak it is cocoa that is picked up and sold; and a hose in hand wants a port.
    const hintPic = h => h.key === 'pick' && h.x < C.westX0 ? 'hot' : sim.zone(h) === 1 && (h.key === 'pick' || h.key === 'market') ? 'jug' : h.key === 'hose' && s.hose.held ? 'port' : HINTPIC[h.key];
    const oof = $('.oof'), rush = { n: $('.rush'), fuse: $('.fuse i') }, shout = { n: $('.shout'), t: 0 };
    const drift = { n: $('.drift'), bar: $('.track i'), ice: $('.track .ice') }, tug = { n: $('.tug'), bar: $('.gauge i'), sum: $('.gauge span') }, eye = { n: $('.eye'), box: $('.eye > div'), tide: $('.tide') };
    const wall = { n: $('.wall'), ports: [...root.querySelectorAll('.port')].map(n => ({ n, tide: n.firstChild, k: -1 })), top: -1 };
    const hold = { n: $('.hold'), box: $('.hold > div'), paw: $('.paw'), bar: $('.taut i'), fray: $('.fray'), mood: '' }, heat = { n: $('.heat'), box: $('.heat > div'), num: $('.heat b'), k: -1 }, strip = { n: $('.strip'), gone: $('.strip .gone'), rest: $('.strip .rest'), edge: $('.strip .edge'), num: $('.strip b'), kind: '', k: -1 };
    let oofT = 0, arrived = '', seen = {};                               // arrived: where the ride has just gone, until it is said; seen: places greeted since the start
    const drawPad = () => {
      const id = s.onPad && !s.built[s.onPad] ? s.onPad : '';
      if (id !== pad.id) {
        pad.id = id; pad.b = id && FJ.BUILDS.find(b => b.id === id);
        if (pad.b) {
          pad.cost = sim.cost(pad.b); pad.pic.innerHTML = ic(pad.b.icon); text(pad.name, pad.b.name); text(pad.blurb, pad.b.blurb);
          pad.w = pad.sign.offsetWidth; pad.h = pad.sign.offsetHeight; anim(pad.sign, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1.05)', opacity: 1 }, { transform: 'scale(1)' }], 180);
        }
        show(pad.n, id && !open);
      }
      if (!pad.b) return; show(pad.n, !open);
      const paid = Math.min(pad.cost, s.paid[id] || 0), left = Math.ceil(pad.cost - paid - .01), broke = s.cash < 1 && left > 0;
      text(pad.sum, `${FJ.fmt(paid)} / ${FJ.fmt(pad.cost)}`); fill(pad.bar, paid / pad.cost); show(pad.short, broke); if (broke) text(pad.need, `${FJ.fmt(left)} more to go`);
      const at = world.screen(pad.b.x, 0, pad.b.z), x0 = at.x, y0 = at.y, head = world.screen(s.player.x, 2.3, s.player.z);
      const half = pad.w / 2 + 8, x = clamp(x0, half, W - half), foot = broke ? 22 : 10, top = 62 + (hint.n._on ? 46 : 0) + (rush.n._on ? 56 : 0) + (drift.n._on ? 42 : 0) + (strip.n._on ? 50 : 0) + (sum.t > 0 ? 88 : 0);
      let y = Math.min(head.y, y0 - 60) - foot; const below = y - pad.h < top; if (below) y = Math.min(H - 24, y0 + 72 + pad.h);
      flag(pad.sign, 'below', below); put(pad.n, x, y); put(pad.tail, clamp(x0 - x, -half + 34, half - 34), 0, ' rotate(45deg)');
    };
    const drawHint = dt => {
      hint.t -= dt; if (hint.t <= 0) { hint.t = .22; hint.now = sim.hint(); }
      const h = hint.now, on = h && !aboard && !open && !pad.b && !(banner.t > 0) && !(grand.t > 0) && !(sum.t > 0) && !(h.key === 'push' && s.player.push);   // one instruction at a time, and none for what is being done
      show(hint.n, on && !(shout.t > 0)); if (!on) { show(arrow.n, false); return; }
      const urgent = h.key === 'run' || h.key === 'slack'; flag(hint.n, 'run', urgent); flag(arrow.n, 'run', urgent);
      if (hint.text._t !== h.text) { const name = hintPic(h); if (hint.key !== name) { hint.key = name; const p = ic(name); hint.pic.innerHTML = p; arrow.face.innerHTML = p; } text(hint.text, h.text); anim(hint.n, [{ transform: 'translateY(-10px) scale(.94)' }, { transform: 'none' }], 200); }
      const p = world.screen(h.x, .4, h.z), top = (rush.n._on ? 176 : 126) + (drift.n._on ? 38 : 0) + (wall.n._on ? 50 : 0) + (strip.n._on ? 50 : 0), inside = p.on && p.x > 14 && p.x < W - 14 && p.y > top - 40 && p.y < H - 20 && !(p.x > W - 126 && p.y > H - 146);
      show(arrow.n, !inside); if (inside) return;
      const cx = W / 2, cy = H / 2; let dx = p.x - cx, dy = p.y - cy; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const k = Math.min(dx ? (cx - 36) / Math.abs(dx) : 1e9, dy < 0 ? (cy - top) / -dy : dy > 0 ? (cy - 40) / dy : 1e9);
      let x = cx + dx * k, y = cy + dy * k; if (x > W - 142 && y > H - 146) { if (Math.abs(dx) > Math.abs(dy)) y = H - 146; else x = W - 142; }      // keep off the Upgrades button
      put(arrow.n, x, y); put(arrow.pin, 0, 0, ` rotate(${Math.round(Math.atan2(dy, dx) * 180 / Math.PI)}deg)`);
    };
    const drawOof = dt => { oofT = s.player.straining && !s.trawl.on ? .25 : oofT - dt; const on = oofT > 0 && !open && !pad.b; show(oof, on); if (on) { const p = world.screen(s.player.x, 2.05, s.player.z); put(oof, p.x + 40, p.y); } };
    const drawRush = () => { const on = s.rush > 0; if (rush.n._on !== on && on) anim(rush.n, [{ transform: 'translateY(-24px) scale(.8)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], 320); show(rush.n, on); if (on) fill(rush.fuse, s.rush / C.rushLen); };

    // How far the giant block has drifted: a little block on a line that ends at the waterfall. Gone once the log boom holds it back.
    const DRIFT0 = -9, TRACK = 138;
    const giant = () => { for (const b of s.ice) if (b.size === 'giant') return b; return null; };
    const drawDrift = () => {
      const b = s.built.boom ? null : giant(), on = b && !open && s.player.x > C.westX0 && !zone() && !(banner.t > 0) && !(grand.t > 0);
      show(drift.n, on); if (!on) return;
      const k = clamp((b.x - DRIFT0) / (C.river.falls - DRIFT0), 0, 1); flag(drift.n, 'late', k > .6); fill(drift.bar, k); put(drift.ice, k * TRACK, 0);
    };
    // The drag net's filling, over the otter while it pulls.
    const drawTug = () => {
      const on = s.trawl.on && !open; show(tug.n, on); if (!on) return;
      const max = sim.trawlMax(), p = world.screen(s.player.x, 2.5, s.player.z);
      text(tug.sum, `${Math.floor(s.trawl.load + .01)} / ${max}`); fill(tug.bar, s.trawl.load / max); flag(tug.n, 'full', s.trawl.load >= max - .01); put(tug.n, clamp(p.x, 84, W - 84), p.y);
    };
    // The dam at a glance, north port on the left: how full each spot is, the reddest one biggest. Only while the hose is in hand or lying about, and not over a price sign.
    const drawWall = () => {
      const h = s.hose, on = zone() === 1 && !aboard && !open && !(banner.t > 0) && !(grand.t > 0) && !pad.b && (h.held || h.plug < 0 && !s.built.plumber); show(wall.n, on); if (!on) { wall.top = -1; return; }
      let top = wall.top < 0 ? 0 : wall.top; for (let i = 0; i < 3; i++) if (s.dam[i].pressure > s.dam[top].pressure + (wall.top < 0 ? 0 : .02)) top = i;    // a hair's breadth does not make it hop
      for (let i = 0; i < 3; i++) {
        const q = wall.ports[i], k = Math.round(s.dam[i].pressure * 20) / 20; if (q.k !== k) { q.k = k; q.tide.style.transform = `scaleY(${k})`; flag(q.n, 'warm', k >= .4); flag(q.n, 'hot', k >= .7); }
        flag(q.n, 'most', i === top);
      }
      wall.top = top;
    };

    // Hauling a giant: how tight the rope is, over the otter. From the warning until the fight is over a red open paw stands on it: let go. It shakes while one still pulls.
    const hauling = () => { const g = s.giant; return g && g.state === 'hauled' && g.by === 'player' && zone() === 2 && !aboard ? g : null; };
    const drawHold = () => {
      const g = hauling(), on = g && g.t > .45 && !open; show(hold.n, on); if (!on) { if (hold.mood) { hold.mood = ''; show(hold.paw, false); show(hold.fray, false); } return; }
      if (g.mood !== hold.mood) { hold.mood = g.mood; hint.t = 0; const stop = g.mood !== 'calm'; if (stop && !hold.paw._on) anim(hold.paw, [{ transform: 'scale(.2) rotate(-30deg)' }, { transform: 'scale(1.35) rotate(8deg)', offset: .55 }, { transform: 'none' }], 260); show(hold.paw, stop); show(hold.fray, stop); }
      flag(hold.n, 'pulls', g.mood === 'fight' && s.player.moving); flag(hold.fray, 'pulls', g.mood === 'fight' && s.player.moving);
      fill(hold.bar, g.tension); flag(hold.n, 'amber', g.tension > .4); flag(hold.n, 'red', g.tension > .7);
      const p = world.screen(s.player.x, 2.750, s.player.z); put(hold.n, clamp(p.x - 14, 62, W - 62), Math.max(p.y, (hint.n._on ? 236 : 190) + (rush.n._on ? 56 : 0)));
    };
    // How hot the ring runs, on its sea side where nothing flies: grows and glows up to twice the price.
    const drawHeat = () => {
      const g = s.giant, on = zone() === 2 && !aboard && !open && s.heat > .03 && g && g.state === 'track'; if (on !== heat.n._on && on) anim(heat.box, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 200); show(heat.n, on); if (!on) return;
      const k = Math.round(s.heat * 25) / 25, T = C.cove.track; if (k !== heat.k) { heat.k = k; heat.n.style.setProperty('--h', k); flag(heat.n, 'warm', k >= .35); flag(heat.n, 'hot', k >= .7); if (k === 1 && !heat.n._most) bump(heat.box, 1.4, 340); flag(heat.n, 'most', k === 1); }
      text(heat.num, 'x' + (1 + Math.round(s.heat * C.cove.frenzy * 10) / 10).toFixed(1));
      const p = world.screen(T.x + C.cove.ringHalf + .5, 1.2, T.ring); put(heat.n, clamp(p.x + 8, 12, W - 112), clamp(p.y, 236, H - 260));
    };
    // What is left of the giant on the logs. The head never goes through, so its share of the picture stays.
    const drawStrip = () => {
      const g = s.giant, on = zone() === 2 && !aboard && !open && g && g.state === 'track' && (g.left < g.n || s.player.push) && !(sum.t > 0) && !(banner.t > 0) && !(grand.t > 0); show(strip.n, on); if (!on) return;
      if (strip.kind !== g.kind) { strip.kind = g.kind; strip.gone.innerHTML = strip.rest.innerHTML = LONG(g.kind); }
      const k = Math.round((1 - g.left / g.n) * 1000) / 1000; if (k === strip.k) return; if (k > strip.k && strip.k >= 0 && k) bump(strip.num, 1.12, 110); strip.k = k;
      const x = k * (1 - C.cove.head / g.len); strip.rest.style.clipPath = `inset(-3px -3px -3px ${(x * 100).toFixed(1)}%)`; strip.edge.style.transform = `translateX(${(x * 138).toFixed(1)}px)`; show(strip.edge, k > 0); text(strip.num, `${g.left} / ${g.n}`);
    };

    // The gondola ride: a bank of cloud rolls over the picture and off again. Everything follows from ride.t alone, so a long frame or a pause cannot open a gap.
    // Up, the clouds come down past the cabin; on the way home they rise. Heights of the bank in screens: soft edge, solid part, soft edge.
    const EDGE = .42, SOLID = 1.4, BANK = EDGE * 2 + SOLID, SHUT = [.2, .405, .595, .75], sky = { n: $('.sky'), bank: $('.bank'), snow: $('.snowfall'), puffs: [...root.querySelectorAll('.puff')], gulls: [...root.querySelectorAll('.gull')], pricks: [...root.querySelectorAll('.prick')], painted: false, o: 1 };
    const LANE = [-BANK, 1 - EDGE - SOLID, -EDGE, 1], SLOPE = [2.5, 3, 3, 8];    // top of the bank at the four times in SHUT, and how fast it moves there
    const bankAt = t => {
      if (t <= SHUT[0]) return LANE[0]; if (t >= SHUT[3]) return LANE[3]; const i = t < SHUT[1] ? 0 : t < SHUT[2] ? 1 : 2, d = SHUT[i + 1] - SHUT[i], u = (t - SHUT[i]) / d, v = 1 - u;
      return v * v * (1 + 2 * u) * LANE[i] + u * v * v * d * SLOPE[i] + u * u * (3 - 2 * u) * LANE[i + 1] - u * u * v * d * SLOPE[i + 1];
    };
    const PUFFS = [[.13, .5, -.12, 1.05], [.2, .56, .52, .9], [.32, .65, -.2, .95], [.42, .72, .38, 1.1], [.47, .75, -.06, .8]];     // from, until, left edge in screens, size
    const GULLS = [[.2, .68, .34, .85], [.3, .74, .5, .6]]; for (const n of sky.gulls) n.wing = n.querySelector('.wing');     // from, until, height in screens, size
    const paintSky = () => { // once, and small: stretching the bank over the screen is what makes it soft. The snow is five times the same strip, a quarter of the screen high.
      sky.painted = true; { const n = sky.snow, P = Math.ceil(H / 4), g = n.getContext('2d'), many = Math.round(W * P / 5200); n.width = W; n.height = P * 5; g.fillStyle = '#fff'; for (let i = 0; i < many; i++) { const x = (i * .618 % 1) * W, y = (i * .3819 + .13) % 1 * P, r = 1.8 + i * 7 % 5 * .8; for (let k = -1; k < 6; k++) { g.beginPath(); g.arc(x, y + k * P, r, 0, 6.2832); g.fill(); } } } const w = 128, h = 560, g = sky.bank.getContext('2d'), a = h * EDGE / BANK, b = h - a, rnd = n => { const x = Math.sin(n * 127.1 + 9.7) * 43758.5; return x - Math.floor(x); };
      for (const [y0, y1] of [[0, a], [h, b]]) { const m = g.createLinearGradient(0, y0, 0, y1); m.addColorStop(0, 'rgba(244,250,253,0)'); m.addColorStop(.35, 'rgba(244,250,253,.3)'); m.addColorStop(1, 'rgba(244,250,253,.95)'); g.fillStyle = m; g.fillRect(0, Math.min(y0, y1), w, a); }
      g.fillStyle = '#f4fafd'; g.fillRect(0, a - 4, w, b - a + 8);
      const dot = (x, y, r, c) => { g.fillStyle = c; for (const q of [-w, 0, w]) { g.beginPath(); g.arc(x + q, y, r, 0, 6.2832); g.fill(); } };
      for (const [dy, c] of [[5, '#d3e7f0'], [0, '#ffffff']]) for (const [edge, out] of [[a, -1], [b, 1]]) for (let i = 0; i < 20; i++) { const r = 9 + rnd(i + edge) * 13, x = (i + rnd(i * 3 + edge) * .8) * w / 20, y = rnd(i * 7 + edge) * 52 - 12; dot(x, edge + out * y + dy, r, c); if (!dy) for (let k = y - 9; k > -9; k -= 9) dot(x, edge + out * k, r, c); }
      for (let i = 0; i < 13; i++) { const x = rnd(i + 50) * w, y = a + 30 + i / 13 * (b - a - 60); for (let k = 0; k < 4; k++) dot(x + k * 13, y + rnd(i * 5 + k) * 9 + 4, 10 + rnd(i * 9 + k) * 9, 'rgba(218,234,243,.55)'); for (let k = 0; k < 4; k++) dot(x + k * 13, y + rnd(i * 5 + k) * 9, 10 + rnd(i * 9 + k) * 9, '#fcfeff'); }
    };
    const drawRide = () => {
      const r = s.ride; if (!!r !== aboard) board(!!r);
      if (arrived && (!r || r.t > .68)) { // the sign goes up as the clouds part, once for each place, unless one has already worked there
        const [pic, name, words] = arrived === 'top' ? ['gondola', 'Cocoa Peak', 'A whole lake of hot cocoa'] : arrived === 'cove' ? ['balloon', 'Giant Cove', 'Fish as long as a house'] : ['', 'Back in the harbor'];
        if (words && !seen[arrived] && !(arrived === 'top' ? s.stats.cocoa : s.stats.landed)) notice(pic, name, words, 2.8, `${name}. ${words}.`); else say(name);
        seen[arrived] = true; arrived = '';
      }
      const on = !!r && r.t < .75; show(sky.n, on); if (!on) return; if (!sky.painted) paintSky();
      const t = r.t, down = r.to !== 'home', puffer = r.line === 'balloon', still = calm.matches, y = still ? -EDGE : down ? bankAt(t) : 1 - BANK - bankAt(t);
      put(sky.bank, 0, y * H); const o = still ? Math.round(clamp(Math.min((t - .25) / .15, (.75 - t) / .15), 0, 1) * 50) / 50 : 1; if (o !== sky.o) { sky.o = o; sky.bank.style.opacity = o; }
      flag(sky.n, 'still', still); flag(sky.n, 'sea', puffer); if (still) return;
      const wide = clamp(W, 340, 760);
      sky.puffs.forEach((n, i) => { const [a, b, x, k] = PUFFS[i], u = clamp((t - a) / (b - a), 0, 1), tall = wide * k * .56 + 8; put(n, x * W + (u - .5) * 26, down ? -tall + u * (H + tall) : H + 10 - u * (H + tall + 10), ` scale(${(wide * k / 360).toFixed(3)})`); });
      if (puffer) { // the gulls cross in front of the bank, the way the balloon goes
        const way = down ? 1 : -1;
        sky.gulls.forEach((n, i) => { const [a, b, y, k] = GULLS[i], u = clamp((t - a) / (b - a), 0, 1), x = down ? u : 1 - u; put(n, -110 + x * (W + 120), H * (y - .1 * Math.sin(u * 3.140)), ` scale(${k * way},${k})`); const flap = Math.round(Math.cos(t * 62 + i * 2) * 10) / 10; if (n._flap !== flap) { n._flap = flap; n.wing.style.transform = `scaleY(${.35 + .65 * flap})`; } });
        sky.pricks.forEach((n, i) => { const u = clamp((t - .16 - i * .035) / .42, 0, 1); put(n, W * (.34 + i * .11) + Math.sin(i * 2.400) * 90 * u, H * (.4 + .16 * (i % 2)) + (u * u * 1.150 - u * .55) * H, ` rotate(${Math.round(i * 70 + u * 540 * (i % 2 ? 1 : -1))}deg)`); show(n, u > 0 && u < 1); });
      }
      const f = Math.round(clamp(Math.min(t / .14, (.75 - t) / .1), 0, 1) * 20) / 20; if (sky.f !== f) { sky.f = f; sky.snow.style.opacity = f; } const P = Math.ceil(H / 4), fall = t * 2.2 * H % P; put(sky.snow, 0, down ? fall - P : -fall);
    };

    // How sure the moose is of having seen the otter.
    const drawEye = () => {
      const m = s.moose, on = m && m.see > .03 && !s.player.toss && !open; show(eye.n, on); if (!on) return;
      const hot = m.see > .72; if (hot && !eye.n._hot) bump(eye.box, 1.35, 260); flag(eye.n, 'hot', hot);
      const k = Math.round(m.see * 40) / 40; if (eye.tide._k !== k) { eye.tide._k = k; eye.tide.style.transform = `scaleY(${k})`; }
      const p = world.screen(s.player.x, 2.7, s.player.z); put(eye.n, p.x, p.y);
    };

    // ---- floating words ----------------------------------------------------------------------------------------------------------
    const pool = Array.from({ length: 14 }, () => { const n = el(`<div class="at float"><div><i>${ic('note')}</i><b></b></div></div>`); $('.floats').append(n); return { n, in: n.firstChild, i: n.querySelector('i'), b: n.querySelector('b'), kind: '', t: 0, life: 0, x: 0, y: 0, z: 0, side: 0, up: 0, o: 1, mine: false }; });
    const FLOATPIC = { cashup: 'note', treasure: 'note', gold: 'koi', scoop: 'herring', gift: 'gift', 'gift big': 'gift', yum: 'bear', hey: 'bear', bales: 'bale', shroom: 'shroom', butt: 'shroom', lost: 'falls', amber: 'amber', leak: 'leak', snap: 'snap' };
    const WIDE = { gold: 124, treasure: 124, 'gift big': 124, boom: 128, lost: 104, butt: 80, phew: 60, tip: 112, bales: 80, leak: 118, snap: 132 };   // room to the edge of the screen; 76 if not named
    const STAYS = { gold: 1, treasure: 1, 'gift big': 1, boom: 1, lost: 1, butt: 1, leak: 1, snap: 1 };                       // never off the screen
    const float = (kind, words, x, y, z, life = 1, rise = 46, side = 0) => {
      let f = pool[0]; for (const q of pool) { if (!q.life) { f = q; break; } if (q.t / q.life > f.t / f.life) f = q; }
      if (f.kind !== kind) { f.kind = kind; f.in.className = kind; f.in._none = false; if (FLOATPIC[kind]) f.i.innerHTML = ic(FLOATPIC[kind]); }
      text(f.b, words); f.t = 0; f.life = life; f.x = x; f.y = y; f.z = z; f.side = side; f.mine = false; f.up = calm.matches ? 0 : rise; anim(f.in, [{ transform: 'scale(.5)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], 190);
      return f;
    };
    // Fish out of the lagoon, mushrooms, or amber: one note that stays over the otter and counts up while more keep coming, then drifts off.
    let haul = null, hauled = 0;
    const tally = (kind, n) => {
      if (haul && haul.life && haul.kind === kind) { hauled += n; text(haul.b, '+' + hauled); bump(haul.in, 1.2, 170); }
      else { hauled = n; haul = float(kind, '+' + n, s.player.x, 2.2, s.player.z, .8, 40, 54); }
      haul.t = -.62;                                                     // a dip takes half a second: the next one finds the note still there
    };
    const drawFloats = dt => {
      for (const f of pool) {
        if (!f.life) continue; f.t += dt; const k = Math.max(0, f.t / f.life); if (k >= 1) { f.life = 0; show(f.n, false); continue; }
        if (f.mine || f === haul && f.t < 0) { f.x = s.player.x; f.z = s.player.z; }
        const p = world.screen(f.x, f.y, f.z); let x = p.x + f.side, y = p.y - f.up * k * (1.5 - .5 * k);
        const room = WIDE[f.kind] || 76; if (STAYS[f.kind]) { x = clamp(x, room, W - room); y = clamp(y, 170, H - 130); } else if (!p.on) { show(f.n, false); continue; } else if (f.kind !== 'cashup') x = clamp(x, room, W - room);
        show(f.n, true); put(f.n, x, y); const o = k > .7 ? Math.round((1 - k) / .3 * 20) / 20 : 1; if (o !== f.o) { f.o = o; f.n.style.opacity = o; }
      }
    };
    // Health of the ice block or rock under the pick. Three bars, so a block just left keeps its bar while the next one gets its own.
    const frosts = Array.from({ length: 3 }, () => { const n = el('<div class="at frost"><div><i></i><i></i></div></div>'); $('.frosts').append(n); return { n, box: n.firstChild, lag: n.querySelector('i'), bar: n.querySelector('i + i'), b: null, t: 0, slow: 1, top: 0 }; });
    const TOP = { small: 1.8, big: 2.6, giant: 4.3 }, ROCKTOP = 2.3;      // metres up, just over the block
    const chipped = (e, from = s.ice) => {
      let q = frosts.find(q => q.t > 0 && q.b.id === e.id);
      if (!q) { q = frosts.reduce((a, c) => c.t < a.t ? c : a); q.b = from.find(b => b.id === e.id); if (!q.b) { q.t = 0; return; } q.slow = 1; q.top = TOP[q.b.size] || ROCKTOP; flag(q.n, 'stone', !q.b.size); flag(q.n, 'big', q.b.size === 'big'); flag(q.n, 'giant', q.b.size === 'giant'); }
      q.t = 2.2; bump(q.box, 1.14, 150);
    };
    const drawFrosts = dt => {
      for (const q of frosts) {
        if (q.t > 0) q.t -= dt; const on = q.t > 0 && q.b.hp > 0 && !open; if (!on) { show(q.n, false); continue; }
        const huge = q.b.size === 'giant', edge = huge ? 82 : 56, out = huge ? 110 : 50, k = q.b.hp / q.b.max, p = world.screen(q.b.x, q.top, q.b.z); q.slow += (k - q.slow) * Math.min(1, dt * 7);
        const seen = p.x > -out && p.x < W + out && p.y > 60 && p.y < H && !(tug.n._on && Math.abs(clamp(p.x, edge, W - edge) - tug.n._x) < edge + 74 && Math.abs(p.y - tug.n._y) < 40); show(q.n, seen); if (seen) { put(q.n, clamp(p.x, edge, W - edge), p.y); fill(q.bar, k); fill(q.lag, q.slow); }   // a block half off screen keeps its bar in view
      }
    };
    const WORDS = { small: ['Crack!', 'Crunch!'], big: ['Smash!', 'Crash!'] };
    let smashes = 0, word = null, byHelper = false, byGiant = false, brim = null;     // word: what the last broken block shouts, unless it held something better

    const sales = C.counters.map(c => ({ sum: 0, t: 0, x: c.x, z: C.fenceZ - .75 })), thrown = { sum: 0, t: 0, x: C.cash[5].x, z: C.cash[5].z }; sales.push(thrown); let lane = 0;    // thrown: what the crowd at the cove tosses over the net
    const drawSales = dt => { for (const q of sales) if (q.sum && (q.t -= dt) <= 0) { float('cashup', '+' + FJ.fmt(Math.max(1, Math.round(q.sum))), q.x, 1.7, q.z, .95, 62, [0, -62, 62][lane = (lane + 1) % 3]); q.sum = 0; } };

    // ---- big moments -----------------------------------------------------------------------------------------------------------------
    const banner = { n: $('.banner'), sign: $('.banner .sign'), pic: $('.banner .pic'), name: $('.banner .name'), blurb: $('.banner .blurb'), t: 0 }, grand = { n: $('.grand'), name: $('.grand .name'), t: 0 };
    const sum = { n: $('.reckon'), sign: $('.reckon .sign'), pic: $('.reckon .pic'), name: $('.reckon .blurb'), num: $('.reckon .name'), t: 0 }, party = [...root.querySelectorAll('.party i')];
    const popIn = n => anim(n, [{ transform: 'translateY(-18px) scale(.6) rotate(-3deg)', opacity: 0 }, { transform: 'scale(1.08) rotate(1deg)', opacity: 1, offset: .6 }, { transform: 'none' }], 360);
    const notice = (pic, name, blurb, secs, aloud) => { banner.t = secs; banner.pic.innerHTML = ic(pic); text(banner.name, name); text(banner.blurb, blurb); popIn(banner.sign); say(aloud); };
    // A giant is through. For the rainbow one the sign wears its colours and paper rains from the top.
    const total = e => {
      const bow = e.kind === 'rainbow', what = C.cove.kinds[e.kind].name; sum.t = bow ? 4.6 : 2.8; sum.pic.innerHTML = ic(e.kind); text(sum.name, what + (bow ? '!' : '')); text(sum.num, '+' + FJ.fmt(e.amount)); flag(sum.n, 'bow', bow); popIn(sum.sign); say(`${what}: ${FJ.fmt(e.amount)} in all`); bump(cashN, 1.14, 160); bump(cashI, 1.2, 160);
      if (bow && !calm.matches) party.forEach((n, i) => { const x = (i + .5) / party.length * W, to = (i * 37 % 11 - 5) * 9, wait = i * 53 % 17 * 55; n.animate?.([{ opacity: 1, transform: `translate(${x}px,-20px) rotate(0)` }, { opacity: 1, offset: .75 }, { opacity: 0, transform: `translate(${x + to}px,${H * .62}px) rotate(${i % 2 ? 900 : -720}deg)` }], { duration: 1900 + i * 29 % 13 * 90, delay: wait, easing: 'cubic-bezier(.3,.2,.7,.9)' }); });
    };
    // Once per start, when the calendar says so: as soon as nothing else is up.
    let year = -1, since = 0;
    const greet = dt => {
      if (!year || (since += dt) < 1.2 || open || s.ride || banner.t > 0 || grand.t > 0 || sum.t > 0 || shout.t > 0 || pad.b || hauling()) return;
      if (year < 0) { try { year = FJ.newYear?.() || 0; } catch { year = 0; } if (!year) return; }
      notice('year', `Happy New Year ${year}!`, 'From everyone at the fjord', 3.8, `Happy New Year ${year}!`); year = 0;
    };
    let news = 0;                                                        // a giant block still to be announced; waits for the sign that is up now
    const drawBanners = dt => {
      if (shout.t > 0) shout.t -= dt; show(shout.n, shout.t > 0 && !open);
      if (news && !open && !(banner.t > 0) && !(grand.t > 0)) {
        const b = giant(), words = s.built.boom ? 'Smash it for treasure' : 'Smash it before the waterfall';
        if (b && b.id === news && s.player.x > C.westX0 && !zone()) notice('giant', 'Giant ice block!', words, 2.3, 'Giant ice block! ' + words);
        news = 0;
      }
      greet(dt); for (const b of [banner, grand, sum]) { if (b.t > 0) b.t -= dt; show(b.n, b.t > 0 && !open); }
    };

    // ---- sounds -----------------------------------------------------------------------------------------------------------------------------
    let stride = 0, wasSaw = 0, wasFry = 0, wasMood = -1, wasDip = 0, wasBear = '', wasFalls = 0, wasTug = 0, wasRun = 0, wasHum = 0, wasGlug = 0, wasGust = 0, wasRide = 0, glugT = 0, tipT = 0, leakT = 0, west = false, deep = false, here = 0, mute = !audio.get().sound;
    const away = e => Math.hypot(e.x - s.player.x, e.z - s.player.z);
    const other = e => sim.zone(e) !== here;                               // it happened in one of the two places where the otter is not
    const near = e => other(e) ? 0 : clamp(1.2 - away(e) / 15, west ? 0 : .1, 1);       // the yard is always faintly there, but not from as far off as the market
    const beside = e => clamp(1.25 - away(e) / 8, 0, 1);                  // small things of the market, and what helpers do: only within ten metres
    const GRILL = C.grove.grill;
    const mood = () => {
      west = s.built.grove && s.player.x < C.westX0 + (west ? 1.2 : -.3);   // a little slack, so that the tune does not flip back and forth in the gate
      deep = s.built.hollow && s.player.x < C.hollow.x1 - (deep ? -.6 : .4);
      const m = s.harbor * 32 + here * 8 + (s.rush > 0 ? 4 : 0) + (deep ? 2 : 0) + (west ? 1 : 0); if (m !== wasMood) { wasMood = m; audio.play('mood', { harbor: s.harbor, rush: s.rush > 0, grove: west, hollow: deep, peak: here === 1, cove: here === 2 }); }
    };
    // The waterfall swells on the way down the river and is only a murmur from the yard.
    const roar = p => { const k = clamp(1.08 - Math.hypot(p.x - C.river.falls, (p.z - 12.6) * .8) / 10.5, 0, 1); return Math.round(k * k * clamp((p.z - 6.6) / 3, .4, 1) * 20) / 20; };
    const MASTS = [.05, .12, .24, .36, .66, .78, .9], PUMP = C.peak.pump;  // when the cabin's wheels run over a mast
    // The cove. Loops: the rope with its tension, the giant on the logs with its speed, the ring with its heat. What the winch and the ox do alone is only half heard.
    const loop = (name, vol, k = 0) => { vol = Math.round(vol * 10) / 10; k = vol ? Math.round(clamp(k, 0, 1) * 20) / 20 : 0; const w = loops[name]; if (w.vol === vol && w.k === k) return; w.vol = vol; w.k = k; audio.play(name, { vol, k }); };
    const loops = { rope: { vol: 0, k: 0 }, roll: { vol: 0, k: 0 }, whirr: { vol: 0, k: 0 } }, MILL = { x: C.cove.track.x, z: C.cove.track.ring }, HOPS = [.62, 1.08, 1.54], DIVE = 2.14;    // when the head jumps and when it is in the water, seconds after its last slice: see HOPS in giants.js
    let wasZ = -1e9, slide = 0, wasPuff = 0, wasHook = 0, wasHead = 0, oxT = 0, wasOx = '';
    const shoreNoise = (dt, still, paused) => {
      const g = here === 2 && !s.ride ? s.giant : null, p = s.player, track = g && g.state === 'track';
      if (!paused) { const v = track && wasZ > g.z0 && dt > 0 ? (wasZ - g.z0) / dt : 0; slide = Math.max(v, slide - dt * 12); if (!track) slide = 0; wasZ = track ? g.z0 : -1e9; }
      const tight = !still && hauling() && g.t > .5 && (p.moving || g.tension > .04); loop('rope', tight ? .35 + .65 * g.tension : 0, tight ? g.tension : 0);
      const slides = !still && slide > .1, own = p.push ? 1 : .4; loop('roll', slides ? own * .9 : 0, slide / 2.600); loop('whirr', still || !track ? 0 : slides ? clamp(1.300 - away(MILL) / 16, .3, 1) * own * (.55 + .45 * s.heat) : .2 * clamp(1.200 - away(MILL) / 10, 0, 1), s.heat);
      if (paused) return;
      const puff = s.boardLine === 'balloon' ? Math.ceil(s.board * 3) : 0; if (puff > wasPuff && puff < 4) audio.play('puff', { k: (puff - 1) / 2 }); wasPuff = puff;
      const flies = g && g.state === 'hauled' ? g.t : 0; if (flies >= .5 && wasHook < .5 && wasHook > 0) audio.play('hook-catch', { vol: g.by === 'winch' ? .35 : 1 }); wasHook = flies;     // the hook is half a second in the air
      const head = g && g.state === 'head' ? g.t : 0; if (head) HOPS.forEach((h, i) => { if (head >= h && wasHead < h) audio.play('boing', { big: i > 1, vol: near(MILL) }); }); if (head >= DIVE && wasHead < DIVE) audio.play('splash', { vol: near(MILL) }); wasHead = head;
      const ox = here === 2 ? s.helpers.find(h => h.role === 'ox') : null; if (ox) { oxT -= dt; if (ox.goal === 'push' && (wasOx !== 'push' || oxT <= 0)) { oxT = 6 + Math.random() * 5; audio.play('ox', { vol: beside(ox) * .4, far: true }); } wasOx = ox.goal; }
    };
    const drone = dt => {
      const paused = FJ.game?.paused, still = paused || mute, p = s.player;
      let saw = 0; if (!still && s.tray.length < sim.trayCap()) for (const f of s.fish) if (f.state === 'cutting') saw = Math.round(near(C.saw) * 10) / 10;
      if (saw !== wasSaw) { wasSaw = saw; audio.play('saw', { vol: saw }); }
      const fry = still || !s.built.grill || !s.grill.raw.length ? 0 : Math.round(clamp(1.1 - away(GRILL) / 9, 0, 1) * 10) / 10;
      if (fry !== wasFry) { wasFry = fry; audio.play('sizzle', { vol: fry }); }
      const falls = still || !s.built.ice || p.x < -4 ? 0 : roar(p); if (falls !== wasFalls) { wasFalls = falls; audio.play('falls', { vol: falls }); }
      const load = s.trawl.load / sim.trawlMax(), pulls = !still && s.trawl.on && p.moving, churn = pulls ? Math.round((s.trawl.z > C.river.z0 ? .3 + .7 * load : .12) * 10) / 10 : 0; if (churn !== wasTug) { wasTug = churn; audio.play('churn', { vol: churn }); }
      const chase = !still && s.moose && s.moose.state === 'chase' ? Math.round(near(s.moose) * 10) / 10 : 0; if (chase !== wasRun) { wasRun = chase; audio.play('gallop', { vol: chase }); }
      const ride = s.ride, air = ride && ride.line === 'balloon', hum = still || !ride || air ? 0 : Math.round(clamp(Math.min((ride.t + .01) / .07, (1 - ride.t) / .09), 0, 1) * 10) / 10; if (hum !== wasHum) { wasHum = hum; audio.play('cable', { vol: hum }); }
      const gust = still || !air ? 0 : Math.round(clamp(Math.min((ride.t - .08) / .14, (1 - ride.t) / .13), 0, 1) * 10) / 10; if (gust !== wasGust) { wasGust = gust; audio.play('wind', { vol: gust }); }
      shoreNoise(dt, still, paused);
      if (here === 1 && s.hose.flow > 0) glugT = .8; else if (!paused) glugT -= dt;                    // a full pump takes the cocoa in gulps: the sound runs through
      const glug = still || here !== 1 || ride || glugT <= 0 ? 0 : Math.round(clamp(1.15 - Math.min(away(s.hose), away(PUMP)) / 7, 0, 1) * (s.built.hose2 ? 1 : .8) * 10) / 10; if (glug !== wasGlug) { wasGlug = glug; audio.play('gurgle', { vol: glug }); }
      if (paused) return;
      if (ride && !air) { for (const m of MASTS) if (wasRide < m && ride.t >= m) audio.play('clack', { vol: .55 }); wasRide = ride.t; } else wasRide = 0;
      if (tipT > 0) tipT -= dt; if (leakT > 0) leakT -= dt;
      if (p.scoop > 0 && (!wasDip || p.scoop < wasDip)) audio.play('dip'); wasDip = p.scoop;   // the net goes in; what comes up is the 'scoop' event
      const bear = s.bear ? s.bear.state : ''; if (bear !== wasBear) { wasBear = bear; if (bear === 'raid') audio.play('sneak', { vol: near(s.bear) }); }
      if (p.moving) { stride += p.speed * dt; if (stride > 1.15) { stride = 0; audio.play(p.wading ? 'wade' : 'step'); } } else stride = .7;
      if (pulls) audio.play('creak', { vol: .35 + .65 * load, k: load }); else if (p.straining) audio.play('strain'); mood();
    };

    const ON = {
      leap: e => audio.play('leap', { vol: near(e) }), land: e => audio.play('land', { vol: near(e) }), tow: () => audio.play('tow'), queued: e => audio.play('queued', { vol: near(e) }),
      slab: e => audio.play('slab', { vol: near(e) }), 'saw-done': e => audio.play('saw-done', { vol: near(e) }), pickup: e => audio.play('pickup', e), drop: e => audio.play('drop', { vol: e.helper ? beside(e) * .45 : 1, far: e.helper }),
      chip: e => { const huge = e.size === 'giant'; audio.play('chip', { k: e.k, giant: huge, vol: e.helper ? near(e) * .35 : 1, far: e.helper }); if (!e.helper || huge) chipped(e); },
      shatter: e => {
        const huge = e.size === 'giant'; audio.play('shatter', { big: e.size !== 'small', giant: huge, vol: e.helper ? near(e) * (huge ? .7 : .4) : 1, far: e.helper }); byHelper = e.helper; byGiant = huge;
        if (huge) { for (const q of frosts) if (q.b && q.b.id === e.id) q.t = 0; if (s.player.x > C.westX0 && !here) float('boom', 'Kaboom!', e.x, 5.5, e.z, 2, 30); return; }
        if (e.helper) return;
        for (const q of frosts) if (q.b && q.b.id === e.id) q.t = 0;
        if (smashes++ % 3 === 0) { const w = WORDS[e.size]; word = { text: w[smashes % 2 ? 0 : 1], x: e.x, z: e.z }; }
      },
      treasure: e => { // always follows its shatter; the ice breaker's finds stay where they are, the otter's never leave the screen
        word = null; audio.play('treasure', { vol: byHelper ? near(e) * .4 : 1, far: byHelper });
        float(byHelper ? 'cashup' : 'treasure', `+${FJ.fmt(e.amount)}${byHelper ? '' : ' Treasure!'}`, e.x, byGiant ? 3.8 : 3.2, e.z, byHelper ? 1.1 : 2, byHelper ? 50 : 40); bump(cashN, 1.14, 160); bump(cashI, 1.2, 160);
      },
      giant: e => { audio.play('giant', { vol: here ? 0 : Math.max(.4, near(e)) }); news = e.id; },
      'ice-fall': e => {
        const huge = e.size === 'giant'; audio.play('ice-fall', { giant: huge, vol: near(e) * (huge ? 1 : .3), far: !huge }); if (!huge) return;
        for (const q of frosts) if (q.b && q.b.id === e.id) q.t = 0; if (s.player.x > C.westX0 && !here) float('lost', 'Over the falls!', e.x, 1.6, e.z, 2.6, -26);
      },
      'trawl-take': () => audio.play('tow'), 'trawl-drop': e => { audio.play('queued', { vol: .7 }); if (tipT > 0) return; tipT = 60; float('tip', 'The net stays at the river', e.x, 2.7, e.z, 2.4, 12).mine = true; },
      'trawl-full': e => { audio.play('full'); brim = float('full', 'Net is full', s.player.x, 4, s.player.z, 1.5, 18); brim.mine = true; },   // over the meter
      'trawl-in': e => { audio.play('trawl-in', { n: e.n }); if (brim) { brim.t = brim.life; brim = null; } float('bales', `+${e.n} ${e.n === 1 ? 'bale' : 'bales'}`, e.x, 2.4, e.z, 1.7, 46); },
      'crate-full': e => { audio.play('nope', { vol: .45 }); float('full', 'Crate is full', e.x, 2.4, e.z, 1.6, 22); },
      shroom: e => { if (e.helper) return audio.play('shroom', { vol: beside(e) * .35, far: true }); audio.play('shroom'); tally('shroom', 1); },
      'moose-huh': e => audio.play('moose-huh', { vol: near(e) }),
      'moose-chase': e => { audio.play('moose-chase', { vol: near(e) }); shout.t = 1.5; hint.t = 0; popIn(shout.n); say('Run for the gate!'); },
      'moose-butt': e => { audio.play('moose-butt'); shout.t = hint.t = 0; if (haul) haul.t = haul.life; const f = float('butt', e.n ? 'Oof! -' + e.n : 'Oof!', e.x, 2.5, e.z, 1.9, 44); flag(f.in, 'none', !e.n); },
      'moose-lost': e => { audio.play('moose-lost'); shout.t = hint.t = 0; float('phew', 'Phew!', s.player.x, 2.5, s.player.z, 1.6, 26).mine = true; },
      tossed: () => { audio.play('tossed'); audio.play('smug', { vol: .5 }); },
      'bank-full': e => { if (here) return; audio.play('nope', { vol: .45 }); float('full', 'Bank is full', e.x, 2.5, e.z, 1.5, 22); },
      gold: e => { word = null; if (here) return; audio.play('gold'); float('gold', 'Golden koi!', e.x, 2.4, e.z, 2.2, 30); },
      full: e => { audio.play('full'); float('full', 'Full', e.x, 2.4, e.z, 1.1, 26); },
      scoop: e => { if (e.helper) return audio.play('scoop', { n: e.n, vol: beside(e) * .35, far: true }); audio.play('scoop', { n: e.n }); tally('scoop', e.n); },
      // Cocoa Peak
      'ride-start': e => { audio.play(e.line === 'balloon' ? 'liftoff' : 'station'); hint.t = 0; if (haul) haul.t = haul.life; },
      'ride-mid': e => { arrived = e.to; drawPlace(); bump(placeN, 1.12, 500); for (const f of pool) if (f.life) f.t = f.life; for (const q of frosts) q.t = 0; for (const q of sales) q.sum = 0; sum.t = 0; },   // no note from one place floats into the other
      'ride-end': e => audio.play(e.line === 'balloon' ? 'touchdown' : 'station', { arrive: true }),
      'hose-take': e => audio.play('hose-take', { vol: e.helper ? beside(e) * .4 : 1, far: e.helper }), 'hose-plug': e => { hint.t = 0; audio.play('hose-plug', { k: e.pressure, vol: e.helper ? beside(e) * .4 : 1, far: e.helper }); },
      'hose-drop': e => { audio.play('hose-drop'); if (aboard || tipT > 0 || Math.hypot(e.x - PUMP.x, e.z - PUMP.z) < C.peak.hose.length - .5) return; tipT = 60; float('tip', 'The hose reaches no further', e.x, 2.7, e.z, 2.4, 12).mine = true; },
      'dam-leak': e => { if (leakT > 0 || here !== 1) return; leakT = 20; audio.play('leak', { vol: Math.max(.45, near(e)) }); float('leak', 'Cocoa leak!', e.x + 1.9, 2, e.z, 2.6, 16); say('Cocoa leak!'); },
      jug: e => audio.play('jug', { vol: beside(e) * .5, far: true }),
      'rock-hit': e => { audio.play('rock-hit', { k: e.k, vol: e.helper ? beside(e) * .3 : 1, far: e.helper }); if (!e.helper) chipped(e, s.rocks); }, 'rock-break': e => audio.play('rock-break', { vol: e.helper ? beside(e) * .25 : 1, far: e.helper }),
      'rock-back': e => audio.play('rock-back', { vol: beside(e) * .7, far: true }), gem: e => { if (e.helper) return audio.play('gem', { vol: beside(e) * .3, far: true }); audio.play('gem'); tally('amber', 1); },
      // Giant Cove. The winch and the ox go on while the otter is elsewhere: nothing of that is heard or shown.
      'giant-come': e => { if (other(e)) return; hint.t = 0; if (e.kind === 'rainbow' && !(banner.t > 0) && !(sum.t > 0)) notice('rainbow', 'A rainbow giant!', 'Worth a small fortune', 2.2, 'A rainbow giant! Worth a small fortune.'); },
      hook: e => { hint.t = 0; if (!other(e)) audio.play('hook-throw', { vol: e.by === 'winch' ? .35 : 1 }); }, 'hook-lost': () => { hint.t = 0; },
      'giant-warn': e => { hint.t = 0; if (!other(e)) audio.play('warn'); }, 'giant-fight': e => { hint.t = 0; if (!other(e)) audio.play('thrash', { vol: .9 }); },
      'rope-snap': e => { hint.t = 0; if (other(e)) return; audio.play('rope-snap'); float('snap', 'The rope snapped!', e.x, 2.8, e.z, 2.2, 22); say('The rope snapped!'); },
      'giant-land': e => { hint.t = 0; if (!other(e)) audio.play('giant-land', { vol: s.giant && s.giant.by === 'winch' ? .45 : 1 }); },
      slice: e => { if (!other(e)) audio.play('slice', { vol: e.helper ? .3 * near(e) : 1, far: e.helper }); },
      'slice-catch': e => { if (other(e)) return; audio.play('catch', { vol: near(e) * .55, far: true }); if (!thrown.sum) thrown.t = .7; thrown.sum += e.amount; },
      'giant-done': e => { if (other(e)) return; audio.play('landed', { big: e.kind === 'rainbow', vol: s.heat > 0 || s.player.push ? 1 : .5 }); total(e); },
      'grill-in': e => audio.play('grill-in', { vol: e.helper ? beside(e) * .4 : 1, far: e.helper }), grilled: e => audio.play('grilled', { vol: beside(e) }),
      gift: e => {
        audio.play('gift', { big: e.big }); bump(cashN, 1.14, 160); bump(cashI, 1.2, 160);
        const sum = '+' + FJ.fmt(e.amount); if (e.big) float('gift big', sum + '\nBig present!', e.x, 3.5, e.z, 2.2, 34); else float('gift', sum, e.x, 3, e.z, 1.3, 44);
      },
      bear: e => { audio.play('bear', { vol: here ? 0 : Math.max(.6, near(e)) }); if (s.player.x < C.westX0 && !(banner.t > 0)) notice('bear', 'A hungry bear!', 'Got a fish to spare?', 2.2, 'A hungry bear! Got a fish to spare?'); },
      'bear-eat': e => audio.play('bear-eat', { vol: near(e) }),
      'bear-happy': e => { audio.play('bear-happy', { vol: near(e) }); float('yum', 'Yum!', e.x, 3.1, e.z, 1.7, 18); },
      'bear-raid': e => { audio.play('bear-raid', { vol: near(e) }); if (e.n) float('hey', 'Hey!', e.x, 3, e.z, 1.6, 18); },
      sale: e => { audio.play('sale', { vol: near(e) * .9 }); if (other(e)) return; const q = sales[e.counter]; if (!q.sum) q.t = .28; q.sum += e.amount; },
      happy: e => audio.play('happy', { vol: near(e) * .8 }),
      collect: e => { audio.play('collect', { vol: other(e) ? 0 : e.auto ? .35 : 1 }); if (bumpT <= 0) { bumpT = .16; bump(cashN, 1.14, 160); bump(cashI, 1.2, 160); } },
      pay: e => { audio.play('pay', e); if (pad.b) bump(pad.pic, 1.1, 90); },
      build: e => { const b = FJ.BUILDS.find(b => b.id === e.id); audio.play('build'); if (e.id === 'lights') audio.play('lights'); notice(b.icon, e.name, b.blurb, 2.4, `${e.name} is ready. ${b.blurb}.`); drawPlace(); bump(bar, 1.12, 300); },
      'rush-start': () => { audio.play('rush-start'); say('Hungry rush! Double prices'); }, 'rush-end': () => audio.play('rush-end'),
      harbor: e => { readCosts(); drawPlace(); banner.t = shout.t = news = sum.t = 0; haul = null; for (const q of frosts) q.t = 0; if (e.reset) { seen = {}; shown = s.cash; return; } audio.play('harbor'); grand.t = 4.6; const n = harborName(e.harbor); text(grand.name, n); popIn(grand.n); say(`Welcome to ${n}. Prices doubled. Your skills came with you.`); }
    };

    // ---- first look ---------------------------------------------------------------------------------------------------------------------------
    readCosts(); drawPlace(); drawBadge();
    if (s.offline > 0) { held = s.offline; shown = Math.max(0, s.cash - held); text($('.welcome .sum b'), FJ.fmt(s.offline)); openPanel(welcome, null, true); }
    drawCash(0); mood();

    const update = (dt, events) => {
      here = zone();
      for (const e of events) { const f = ON[e.type]; if (f) f(e); }
      if (word) { float('crack', word.text, word.x, 2.6, word.z, .9, 34); word = null; }
      bumpT -= dt; drawCash(dt); drawBadge(); slow -= dt; if (slow <= 0) { slow = .5; drawPlace(); }
      if (open === sheet) drawAfford(); if (wipeT > 0) { wipeT -= dt; if (wipeT <= 0) armWipe(false); } if (useT > 0) { useT -= dt; if (useT <= 0) armUse(false); }
      drawRide(); drawRush(); drawBanners(dt); drawDrift(); drawWall(); drawStrip(); drawPad(); drawHold(); drawHint(dt); drawOof(dt); drawTug(); drawHeat(); drawEye(); drawFrosts(dt); drawSales(dt); drawFloats(dt); drone(dt);
      show(teach, !walked && !open);
    };
    return { update, input };
  };
}
