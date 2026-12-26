/* Fat Fish Fjord: every sound in the game, made on the spot with WebAudio. No files.
   FJ.audio = { unlock(), play(name, opts), set({sound, music}), get() }
   One-shots:  step tow strain leap land queued slab saw-done pickup drop full collect sale pay build skill
               rush-start rush-end gold happy harbor ui open close nope chip shatter wade treasure
   Held state: play('saw', {vol: 0..1})             the blade, 0 = quiet
               play('mood', {harbor, rush: bool})   what the music plays
   Common options: vol 0..1 (how near the sound is), far: true (a helper's; never crowds out the player's own). */
{
  const FJ = window.FJ = window.FJ || {}, KEY = 'fat-fish-fjord-audio';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const PENTA = [0, 2, 4, 7, 9];
  const penta = n => PENTA[n % 5] + 12 * Math.floor(n / 5);         // n-th step of a major pentatonic, in semitones
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);

  // Shortest pause between two of the same sound. Anything sooner is dropped.
  const GAP = {
    step: .13, strain: .34, tow: .25, leap: .18, land: .18, queued: .2, slab: .065, 'saw-done': .3, pickup: .045, drop: .05, full: .8,
    collect: .055, sale: .11, pay: .06, build: .4, skill: .12, 'rush-start': 2, 'rush-end': 2, gold: .6, happy: .7, harbor: 2,
    chip: .1, shatter: .12, wade: .16, treasure: .4,
    ui: .04, open: .08, close: .08, nope: .15
  };
  const BIG = { build: 1, skill: 1, 'rush-start': 1, gold: 1, harbor: 1, shatter: 1, treasure: 1, ui: 1, open: 1, close: 1, nope: 1 }; // never dropped for being one too many

  // Music: roots, chords and scale for the three harbor themes. Numbers are semitones above the root.
  const MAJOR = { scale: [0, 2, 4, 7, 9], I: [0, 4, 7], ii: [2, 5, 9], IV: [5, 9, 12], V: [7, 11, 14], vi: [9, 12, 16] };
  const MINOR = { scale: [0, 3, 5, 7, 10], I: [0, 3, 7], ii: [3, 7, 10], IV: [5, 9, 12], V: [10, 14, 17], vi: [3, 7, 10] };
  const KEYS = [{ root: 53, set: MAJOR }, { root: 55, set: MAJOR }, { root: 50, set: MINOR }];
  const ROADS = [
    ['I', 'I', 'IV', 'V', 'vi', 'IV', 'V', 'I'],
    ['I', 'vi', 'IV', 'V', 'I', 'IV', 'V', 'I'],
    ['IV', 'I', 'V', 'vi', 'IV', 'I', 'ii', 'V'],
    ['I', 'IV', 'I', 'V', 'I', 'IV', 'V', 'I']
  ];
  const LILTS = ['x.xx.x', 'x.xx..', 'xxxx..', 'x..x.x', 'x.xxxx', 'x..xx.'];  // six eighths to the bar
  const ACCENT = [1, .5, .68, .9, .5, .74];

  /* The whole sound engine for one audio context. Every sound takes a start time, so the same code can be rendered offline in tests. */
  const makeEngine = (ctx, rnd = Math.random) => {
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };

    // sounds + music -> compressor -> soft ceiling at 0.9 -> out
    const ceiling = ctx.createWaveShaper(), curve = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < .7 ? a : .7 + .24 * Math.tanh((a - .7) / .24)); }
    ceiling.curve = curve; ceiling.connect(ctx.destination);
    const after = gain(.74, ceiling);           // takes back the make-up gain browsers add inside the compressor
    const press = ctx.createDynamicsCompressor();
    press.threshold.value = -15; press.knee.value = 9; press.ratio.value = 10; press.attack.value = .003; press.release.value = .16;
    press.connect(after);
    const sfx = gain(1, press), musicOut = gain(1, press), duck = gain(1, musicOut), music = gain(.23, duck);

    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;

    // Attack-decay envelope on a gain that disappears with its source.
    const shape = (g, t, a, v, d) => {
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); g.gain.linearRampToValueAtTime(0, t + a + d + .01);
    };
    const run = (src, g, t, len) => { src.start(t, src.buffer ? rnd() * .6 : undefined); src.stop(t + len); src.onended = () => g.disconnect(); };
    const tone = (t, f, { to = sfx, f2 = 0, type = 'sine', a = .003, d = .14, v = .2, bend = 0, cut = 0, detune = 0 } = {}) => {
      const o = ctx.createOscillator(), g = gain(0, to); o.type = type; o.detune.value = detune;
      o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + (bend || a + d));
      if (cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); l.connect(g); } else o.connect(g);
      shape(g, t, a, v, d); run(o, g, t, a + d + .03);
    };
    const hiss = (t, f, { to = sfx, f2 = 0, type = 'bandpass', q = .8, a = .002, d = .1, v = .2 } = {}) => {
      const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = gain(0, to); s.buffer = noise; s.loop = true;
      l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + a + d);
      s.connect(l); l.connect(g); shape(g, t, a, v, d); run(s, g, t, a + d + .03);
    };
    const wood = (t, f, v, to = sfx) => { tone(t, f, { v, d: .3, to }); tone(t, f * 3.93, { v: v * .28, d: .07, to }); hiss(t, 2600, { v: v * .16, d: .015, to }); }; // marimba bar
    const tine = (t, f, v, to = sfx) => { tone(t, f, { v, d: .55, to }); tone(t, f * 2.01, { v: v * .16, d: .28, to }); tone(t, f * 5.4, { v: v * .1, d: .05, to }); }; // kalimba
    const bell = (t, f, v, d = .5) => { tone(t, f, { v, d }); tone(t, f * 2.76, { v: v * .4, d: d * .5 }); tone(t, f * 5.4, { v: v * .18, d: d * .25 }); };
    const horn = (t, f, len, v, to = sfx) => {   // ship's horn: two slightly sour saws behind a soft filter
      const l = ctx.createBiquadFilter(), g = gain(0, to); l.type = 'lowpass'; l.Q.value = 1.2; l.connect(g);
      l.frequency.setValueAtTime(f * 1.5, t); l.frequency.linearRampToValueAtTime(f * 5.5, t + .08); l.frequency.linearRampToValueAtTime(f * 3, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .04); g.gain.setValueAtTime(v, t + len - .08); g.gain.linearRampToValueAtTime(0, t + len + .06);
      for (const c of [-7, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = c; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .06); o.connect(l); o.start(t); o.stop(t + len + .08); if (c > 0) o.onended = () => g.disconnect(); }
    };
    const hush = (t, len, k = .35) => { duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(k, t, .05); duck.gain.setTargetAtTime(1, t + len, .4); };

    // The blade: motor hum and a ringing hiss with a flutter, always running, faded by play('saw').
    const blade = gain(0, sfx);
    {
      const hum = ctx.createOscillator(), low = ctx.createBiquadFilter(), hg = gain(.16, blade); hum.type = 'sawtooth'; hum.frequency.value = 104; low.type = 'lowpass'; low.frequency.value = 620; hum.connect(low); low.connect(hg); hum.start();
      const air = ctx.createBufferSource(), band = ctx.createBiquadFilter(), ag = gain(.17, blade); air.buffer = noise; air.loop = true; band.type = 'bandpass'; band.frequency.value = 2900; band.Q.value = 2.2; air.connect(band); band.connect(ag); air.start();
      const lfo = ctx.createOscillator(), dep = gain(.07, ag.gain); lfo.type = 'triangle'; lfo.frequency.value = 17; lfo.connect(dep); lfo.start();
    }

    // Rising runs: each quick repeat climbs a step, a pause starts again from the bottom.
    const runs = {};
    const climb = (name, t, top, rest) => { const r = runs[name] || (runs[name] = { n: 0, t: -9 }); r.n = t - r.t > rest ? 0 : Math.min(top, r.n + 1); r.t = t; return r.n; };
    let foot = 0, lastChing = -9;

    const FX = {
      step: (t, v) => { foot ^= 1; hiss(t, foot ? 820 : 960, { v: .17 * v, d: .055, q: .9 }); hiss(t + .032, foot ? 2500 : 2900, { v: .075 * v, d: .035, q: .7 }); },
      tow: (t, v) => { hiss(t, 2400, { f2: 500, v: .16 * v, d: .13 }); tone(t + .05, 190, { f2: 96, type: 'triangle', v: .3 * v, d: .14 }); tone(t + .06, 1320, { v: .06 * v, d: .08 }); tone(t + .06, 1985, { v: .035 * v, d: .05 }); },
      strain: (t, v) => { // rope and boot leather under load: a slow buzz through two hollow filters
        const f = 58 + rnd() * 26, up = 1.15 + rnd() * .4;
        for (const c of [640, 1180]) {
          const o = ctx.createOscillator(), l = ctx.createBiquadFilter(), g = gain(0, sfx); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * up, t + .2); l.type = 'bandpass'; l.Q.value = 9; l.frequency.setValueAtTime(c, t); l.frequency.linearRampToValueAtTime(c * 1.2, t + .2);
          o.connect(l); l.connect(g); shape(g, t, .05, .36 * v, .17); run(o, g, t, .26);
        }
      },
      leap: (t, v) => { hiss(t, 3600, { type: 'lowpass', f2: 420, v: .24 * v, a: .02, d: .42 }); hiss(t, 5200, { type: 'highpass', v: .06 * v, a: .03, d: .24 }); tone(t + .07, 260, { f2: 720, v: .08 * v, d: .1 }); tone(t + .19, 340, { f2: 900, v: .06 * v, d: .08 }); },
      land: (t, v) => {
        tone(t, 128, { f2: 44, v: .62 * v, d: .26 }); hiss(t, 1000, { type: 'lowpass', f2: 160, v: .34 * v, d: .17 }); hiss(t, 1700, { v: .2 * v, d: .045 });
        tone(t + .2, 120, { f2: 58, v: .24 * v, d: .12 }); hiss(t + .2, 1500, { v: .11 * v, d: .04 }); tone(t + .33, 116, { f2: 62, v: .12 * v, d: .08 });
      },
      queued: (t, v) => { tone(t, 150, { f2: 80, v: .3 * v, d: .12 }); hiss(t, 700, { v: .12 * v, d: .06 }); },
      slab: (t, v) => { const w = 1 + rnd() * .14; hiss(t, 6200 * w, { f2: 1300, v: .3 * v, a: .012, d: .12, q: 1.1 }); hiss(t + .03, 3000 * w, { type: 'highpass', v: .07 * v, d: .06 }); tone(t + .1, 175 * w, { f2: 74, v: .36 * v, d: .11 }); hiss(t + .1, 520, { v: .16 * v, d: .05 }); },
      'saw-done': (t, v) => { bell(t, 1174, .06 * v, .4); bell(t + .09, 1568, .06 * v, .5); },
      pickup: (t, v) => { const f = hz(64 + penta(climb('pickup', t, 14, .7))); tone(t, f * .62, { f2: f, bend: .035, v: .24 * v, a: .002, d: .085 }); tone(t + .01, f * 2, { v: .05 * v, d: .04 }); },
      drop: (t, v) => { const f = 176 - climb('drop', t, 8, .5) * 5; tone(t, f, { f2: f * .52, v: .34 * v, d: .1 }); hiss(t, 900, { type: 'lowpass', v: .16 * v, d: .045 }); },
      full: (t, v) => { tone(t, 247, { type: 'triangle', v: .2 * v, d: .1, cut: 1400 }); tone(t + .12, 185, { type: 'triangle', v: .24 * v, d: .16, cut: 1200 }); },
      collect: (t, v) => { const f = hz(76 + penta(climb('collect', t, 13, .45))); tone(t, f, { type: 'triangle', v: .13 * v, d: .07 }); tone(t, f * 2.7, { v: .022 * v, d: .03 }); hiss(t, 5200, { type: 'highpass', v: .045 * v, d: .025 }); },
      sale: (t, v) => {
        if (t - lastChing > .95) { lastChing = t; hiss(t, 1900, { v: .13 * v, d: .03 }); tone(t, 210, { f2: 120, v: .16 * v, d: .05 }); bell(t + .06, 2093, .085 * v, .42); bell(t + .065, 2637, .06 * v, .36); }
        else { tone(t, 1568 * (1 + rnd() * .03), { type: 'triangle', v: .05 * v, d: .05 }); hiss(t, 4200, { v: .03 * v, d: .02 }); }
      },
      pay: (t, v, o) => { const f = 294 * Math.pow(2, clamp(o.k || 0, 0, 1) * 1.6); tone(t, f, { type: 'triangle', v: .17 * v, d: .07 }); tone(t, f * 2, { v: .05 * v, d: .04 }); hiss(t, 4600, { type: 'highpass', v: .04 * v, d: .025 }); },
      build: (t, v) => { // two hammer blows, then up the stairs
        hush(t, 1.3); [0, .13].forEach(d => { tone(t + d, 240, { f2: 105, v: .4 * v, d: .08 }); hiss(t + d, 2300, { v: .18 * v, d: .03 }); });
        [[0, 65], [.11, 69], [.22, 72], [.38, 77]].forEach(([d, n], i) => { wood(t + .28 + d, hz(n), .24 * v); tone(t + .28 + d, hz(n), { type: 'sawtooth', cut: 1500, a: .015, d: i === 3 ? .5 : .13, v: .1 * v }); });
        tone(t + .66, hz(69), { type: 'sawtooth', cut: 1300, a: .02, d: .5, v: .07 * v }); tone(t + .66, hz(53), { f2: hz(53), v: .2 * v, d: .4 }); bell(t + .68, hz(89), .05 * v, .6);
      },
      skill: (t, v) => { hush(t, .6, .6); [72, 76, 79, 84].forEach((n, i) => tine(t + i * .055, hz(n), (.13 + i * .02) * v)); hiss(t, 1200, { f2: 5000, v: .06 * v, a: .08, d: .16 }); bell(t + .24, hz(96), .04 * v, .5); },
      'rush-start': (t, v) => { hush(t, 1.5, .25); horn(t, 147, .26, .34 * v); horn(t, 220, .26, .24 * v); horn(t + .36, 147, .72, .36 * v); horn(t + .36, 220, .72, .26 * v); horn(t + .36, 294, .72, .12 * v); for (let i = 0; i < 6; i++) wood(t + .5 + i * .1, hz(65 + penta(i)), .1 * v); },
      'rush-end': (t, v) => { [72, 69, 65].forEach((n, i) => wood(t + i * .13, hz(n), .17 * v)); },
      gold: (t, v) => { hush(t, 1, .5); for (let i = 0; i < 9; i++) { const f = hz(84 + penta(i % 5 + (i > 4 ? 3 : 0))); tone(t + i * .065, f, { v: .06 * v, d: .5 }); tone(t + i * .065 + .02, f * 2.005, { v: .02 * v, d: .35 }); } hiss(t, 7000, { type: 'highpass', v: .025 * v, a: .3, d: .5 }); },
      happy: (t, v) => { const f = 620 + rnd() * 160; tone(t, f, { f2: f * 1.5, type: 'triangle', v: .06 * v, a: .01, d: .07 }); tone(t + .1, f * 1.2, { f2: f * 1.75, type: 'triangle', v: .055 * v, a: .01, d: .08 }); },
      harbor: (t, v) => {
        hush(t, 3.2, .15); horn(t, 110, .55, .28 * v); horn(t, 165, .55, .2 * v);
        [[.65, 65, .16], [.82, 65, .1], [.93, 69, .16], [1.1, 72, .22], [1.4, 77, .16], [1.57, 76, .1], [1.68, 77, .9]].forEach(([d, n, l]) => { wood(t + d, hz(n), .24 * v); horn(t + d, hz(n - 12), l, .13 * v); });
        [65, 69, 72, 77].forEach((n, i) => tone(t + 1.7 + i * .02, hz(n), { type: 'triangle', v: .09 * v, a: .02, d: 1.1 })); tone(t + 1.68, hz(41), { v: .32 * v, d: .9 });
        for (let i = 0; i < 8; i++) bell(t + 1.75 + i * .08, hz(84 + penta(i)), .028 * v, .5);
      },
      // Ice: uneven overtones make it glassy. The weaker the block (k), the higher it rings.
      chip: (t, v, o) => {
        v *= .8; const f = 1650 * (1 + (1 - clamp(o.k ?? 1, 0, 1)) * .42) * (.94 + rnd() * .12);
        tone(t, f, { v: .13 * v, d: .13 }); tone(t, f * 1.73, { v: .075 * v, d: .09 }); tone(t, f * 2.61, { v: .045 * v, d: .05 }); hiss(t, 5600, { type: 'highpass', v: .11 * v, d: .03 }); tone(t, 430, { f2: 190, v: .22 * v, d: .05 });
        tone(t + .05 + rnd() * .03, f * 2.2, { v: .03 * v, d: .06 });
      },
      shatter: (t, v, o) => {
        const big = !!o.big, n = big ? 13 : 7, len = big ? .5 : .28;
        hiss(t, big ? 2600 : 3800, { type: 'highpass', v: .26 * v, a: .003, d: big ? .22 : .13 }); hiss(t + .02, 7000, { f2: 2400, v: .16 * v, d: len, q: .7 }); tone(t, big ? 150 : 230, { f2: big ? 42 : 90, v: (big ? .55 : .32) * v, d: big ? .32 : .13 });
        for (let i = 0; i < n; i++) { const w = i / n, f = 1500 + rnd() * 2600; tone(t + .015 + w * w * len + rnd() * .02, f, { f2: f * .97, v: (.085 - .045 * w) * v, d: .07 + rnd() * .12 }); }
        hiss(t + (big ? .16 : .1), 2600, { type: 'lowpass', f2: 380, v: (big ? .2 : .1) * v, a: .03, d: big ? .4 : .2 }); if (big) { tone(t + .3, 300, { f2: 720, v: .07 * v, d: .1 }); tone(t + .42, 360, { f2: 840, v: .05 * v, d: .08 }); }
      },
      wade: (t, v) => { foot ^= 1; const w = foot ? 1 : 1.18; hiss(t, 420 * w, { f2: 1500 * w, v: .15 * v, a: .035, d: .12, q: 1.1 }); hiss(t + .07, 3200, { v: .035 * v, a: .02, d: .09 }); const f = (300 + rnd() * 130) * w; tone(t + .06, f, { f2: f * 1.9, v: .05 * v, d: .055 }); },
      treasure: (t, v) => {
        hush(t, 1, .45); [77, 81, 84, 89, 93].forEach((n, i) => { bell(t + i * .07, hz(n), (.075 + i * .006) * v, i === 4 ? .8 : .3); tine(t + i * .07, hz(n - 12), .09 * v); });
        for (let i = 0; i < 7; i++) { const f = 2600 + rnd() * 1700; tone(t + .3 + i * .05 + rnd() * .02, f, { type: 'triangle', v: .035 * v, d: .05 }); }
      },
      ui: (t, v) => { tone(t, 700, { f2: 520, v: .16 * v, d: .05 }); hiss(t, 2400, { v: .06 * v, d: .015 }); },
      open: (t, v) => { tone(t, 430, { f2: 560, v: .15 * v, d: .06 }); tone(t + .06, 640, { f2: 760, v: .13 * v, d: .07 }); },
      close: (t, v) => { tone(t, 640, { f2: 560, v: .13 * v, d: .06 }); tone(t + .06, 430, { f2: 370, v: .14 * v, d: .07 }); },
      nope: (t, v) => { tone(t, 196, { type: 'triangle', v: .2 * v, d: .07, cut: 1200 }); tone(t + .09, 165, { type: 'triangle', v: .22 * v, d: .1, cut: 1100 }); }
    };

    // ---- music -------------------------------------------------------------------------------------------
    const mood = { harbor: 0, rush: false };
    let playing = false, nextBar = 0, bar = 0, road = ROADS[0], lilt = [], turn = [], at = 5, restful = false;
    const pick = a => a[Math.floor(rnd() * a.length)];
    const newTune = () => { road = pick(ROADS); const a = pick(LILTS), b = pick(LILTS); lilt = [a, b, a, 'x..x..', a, b, pick(LILTS), 'x.....']; turn = Array.from({ length: 6 }, () => pick([-2, -1, -1, 1, 1, 2, 0])); };
    const playBar = t => {
      const n = bar % 8, key = KEYS[mood.harbor % 3], set = key.set, eighth = 60 / (mood.rush ? 112 : 92) / 3;
      if (n === 0) { if (bar % 16 === 0) newTune(); restful = !mood.rush && bar % 32 === 24; at = 3 + Math.floor(rnd() * 3); }
      const chord = set[road[n]], beat = i => t + i * eighth + (rnd() - .5) * .007;
      const root = key.root + chord[0] - (chord[0] > 5 ? 24 : 12);
      // bass on the two strong beats, soft plucks between them
      const bass = (i, m, v) => { tone(beat(i), hz(m), { to: music, type: 'triangle', cut: 500, v, a: .008, d: eighth * 2.4 }); tone(beat(i), hz(m), { to: music, v: v * .6, a: .005, d: eighth * 2 }); };
      bass(0, root, .3); bass(3, root + (n % 2 ? 7 : 0), .2); if (mood.rush) bass(5, root + 7, .16);
      for (const i of mood.rush ? [1, 2, 4, 5] : [2, 5]) chord.forEach((c, j) => { if (j || i % 3 === 2) tine(beat(i) + j * .008, hz(key.root + (c > 11 ? c - 12 : c)), .042 * (i % 3 === 2 ? 1 : .6), music); });
      // melody: walks a five-note scale and lands on a chord note on strong beats
      if (!restful) {
        const line = lilt[n]; let k = 0;
        for (let i = 0; i < 6; i++) if (line[i] === 'x') {
          at = clamp(at + turn[(k++ + (bar % 16 > 7 ? n : 0)) % 6], 1, 9);
          let m = set.scale[at % 5] + 12 * Math.floor(at / 5);
          if (i % 3 === 0) { let best = 99, goal = m; for (const c of chord) for (const o of [-12, 0, 12, 24]) { const d = Math.abs(c + o - m); if (d < best) { best = d; goal = c + o; } } m = goal; }
          if (n === 7 && i === 0) m = 12;
          wood(beat(i), hz(key.root + 12 + m), .15 * ACCENT[i], music);
          if (mood.rush && i % 3 === 0) wood(beat(i), hz(key.root + 24 + m), .05, music);
        }
      }
      // a brushed shaker; busier in a rush
      for (let i = 0; i < 6; i++) if (mood.rush || i % 3 === 2) hiss(beat(i), 6400, { to: music, type: 'highpass', v: (mood.rush ? .06 : .022) * ACCENT[i], a: .012, d: .035 });
      bar++; nextBar = t + eighth * 6;
    };
    const tick = (now, ahead = .35) => { if (!playing) return; if (nextBar < now) nextBar = now + .05; while (nextBar < now + ahead) playBar(nextBar); };

    // ---- the door ------------------------------------------------------------------------------------------
    const last = {}; let recent = [];
    const play = (name, o = {}, t = ctx.currentTime) => {
      if (name === 'saw') { blade.gain.setTargetAtTime(clamp(o.vol || 0, 0, 1) * .27, t, o.vol ? .06 : .12); return; }
      if (name === 'mood') { mood.harbor = o.harbor || 0; mood.rush = !!o.rush; return; }
      const fx = FX[name], lane = o.far ? name + '~' : name; if (!fx || t - (last[lane] ?? -99) < GAP[name]) return;
      recent = recent.filter(r => t - r < .09);
      if (recent.length >= 6 && !BIG[name]) return;                    // at most six small sounds start together
      last[lane] = t; recent.push(t); fx(t + .004, clamp(o.vol ?? 1, 0, 1), o);
    };
    return {
      play, tick,
      sound: on => sfx.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .02),
      music: (on, t = ctx.currentTime) => { if (on === playing) return; playing = on; musicOut.gain.cancelScheduledValues(t); musicOut.gain.setTargetAtTime(on ? 1 : 0, t, on ? .05 : .08); if (on) { bar = 0; nextBar = t + .15; } }
    };
  };

  // ---- what the game uses ------------------------------------------------------------------------------------
  const prefs = { sound: true, music: true };
  try { const p = JSON.parse(localStorage.getItem(KEY)); if (p) { prefs.sound = p.sound !== false; prefs.music = p.music !== false; } } catch { /* no storage: defaults */ }
  let ctx = null, eng = null, timer = 0, dead = false;
  const held = { saw: null, mood: null };                              // remembered until the first tap

  const wake = () => { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden) ctx.resume().catch(() => {}); };
  const unlock = () => {
    if (dead) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { dead = true; return; }
      try { ctx = new AC({ latencyHint: 'interactive' }); eng = makeEngine(ctx); } catch (e) { dead = true; ctx = eng = null; return; }
      eng.sound(prefs.sound); eng.music(prefs.music);
      if (held.mood) eng.play('mood', held.mood); if (held.saw) eng.play('saw', held.saw);
      timer = setInterval(() => { if (ctx.state === 'running') eng.tick(ctx.currentTime); }, 80);
      document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend().catch(() => {}); else wake(); });
      addEventListener('pagehide', () => { ctx.suspend().catch(() => {}); });
      addEventListener('pageshow', wake);
    }
    wake();
  };
  const play = (name, opts) => {
    if (name in held) held[name] = opts;
    if (!eng || ctx.state !== 'running' || (!prefs.sound && !(name in held))) return;
    try { eng.play(name, opts); } catch (e) { /* a sound is never worth stopping the game for */ }
  };
  const set = more => {
    if (typeof more.sound === 'boolean') prefs.sound = more.sound;
    if (typeof more.music === 'boolean') prefs.music = more.music;
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* not remembered, still applied */ }
    if (eng) { eng.sound(prefs.sound); eng.music(prefs.music); }
  };
  FJ.audio = { unlock, play, set, get: () => ({ ...prefs }), makeEngine };
}
