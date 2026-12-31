/* Fat Fish Fjord: every sound in the game, made on the spot with WebAudio. No files.
   FJ.audio = { unlock(), play(name, opts), set({sound, music}), get() }
   One-shots:  step tow strain leap land queued slab saw-done pickup drop full collect sale pay build skill
               rush-start rush-end gold happy harbor ui open close nope chip shatter wade treasure
   Market:     dip scoop {n} grill-in grilled gift {big} bear bear-eat bear-happy sneak bear-raid lights
   River:      chip and shatter {giant: true} giant (one sets out) ice-fall {giant} creak {k: load 0..1} trawl-in {n}
   Hollow:     shroom moose-huh moose-chase moose-butt tossed smug moose-lost
   Peak:       station {arrive} clack (wheels over a mast) hose-take hose-drop hose-plug {k: pressure 0..1} jug leak
               rock-hit {k: hp share left} rock-break rock-back gem
   Cove:       puff {k: how full 0..1} liftoff touchdown hook-throw hook-catch warn thrash rope-snap giant-land slice catch boing {big} splash ox
               landed {big} (the fanfare for a giant that is through)   rocket {fly: seconds until it bursts, .8 if left out}
   Held state: play('saw', {vol: 0..1})             the blade, 0 = quiet
               play('sizzle', {vol: 0..1})          the grill, 0 = quiet
               play('mood', {harbor, rush: bool, grove: bool, hollow: bool, peak: bool, cove: bool})   what the music plays; grove = the winter market tune, hollow = tiptoe, peak = a slow waltz, cove = a work song
               play('falls' | 'churn' | 'gallop', {vol: 0..1})   the waterfall, the drag net in the water, the moose at full tilt
               play('cable' | 'gurgle', {vol: 0..1})   the gondola's cable, cocoa running through the hose
               play('wind', {vol})   round the balloon;   play('rope' | 'roll' | 'whirr', {vol, k: 0..1})   the hauling rope (k tension), a giant sliding over the logs (k speed), the ring of blades (k heat)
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
    dip: .3, scoop: .12, 'grill-in': .1, grilled: .3, gift: .15, bear: 1, 'bear-eat': .13, 'bear-happy': 1, sneak: 1, 'bear-raid': .6, lights: 2,
    giant: 3, 'ice-fall': .5, creak: .4, 'trawl-in': 1, shroom: .07, 'moose-huh': 1.2, 'moose-chase': 2, 'moose-butt': 1, tossed: .6, smug: 2, 'moose-lost': 1,
    station: .5, clack: .12, 'hose-take': .3, 'hose-drop': .3, 'hose-plug': .3, jug: .12, leak: 3, 'rock-hit': .1, 'rock-break': .12, 'rock-back': .4, gem: .045,
    puff: .15, liftoff: 1, touchdown: 1, 'hook-throw': .4, 'hook-catch': .4, warn: .5, thrash: .9, 'rope-snap': .8, 'giant-land': .8, slice: .06, catch: .07, boing: .3, splash: .5, landed: 2, rocket: .16, ox: 1.5,
    ui: .04, open: .08, close: .08, nope: .15
  };
  const BIG = { build: 1, skill: 1, 'rush-start': 1, gold: 1, harbor: 1, shatter: 1, treasure: 1, gift: 1, bear: 1, 'bear-happy': 1, 'bear-raid': 1, lights: 1, giant: 1, 'ice-fall': 1, 'trawl-in': 1, 'moose-huh': 1, 'moose-chase': 1, 'moose-butt': 1, tossed: 1, smug: 1, 'moose-lost': 1, station: 1, 'hose-plug': 1, leak: 1, 'rock-break': 1, liftoff: 1, touchdown: 1, 'hook-throw': 1, 'hook-catch': 1, warn: 1, thrash: 1, 'rope-snap': 1, 'giant-land': 1, boing: 1, splash: 1, landed: 1, ui: 1, open: 1, close: 1, nope: 1 }; // never dropped for being one too many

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
  // The winter market's own tune, sixteen bars of 6/8 on bells. Figures are steps of the harbor's five-note scale, dots are rests.
  const MARKET = {
    road: ['I', 'vi', 'IV', 'V', 'I', 'IV', 'V', 'I', 'IV', 'I', 'ii', 'V', 'IV', 'vi', 'V', 'I'],
    tune: ['5.35.7', '6.4...', '4.54.6', '3..1..', '5.35.7', '8.76.4', '6..343', '5.....', '.45.64', '7..53.', '.46.76', '8..6..', '.45.64', '7.54.2', '1.3.46', '5.....']
  };
  // The mushroom hollow: sixteen bars on tiptoe, plucked, in the minor key next door. Semitones above its root, dots are rests; two bass notes to the bar.
  const HOLLOW = {
    bass: ['0 7', '0 6', '0 7', '5 0', '0 7', '7 2', '5 8', '7 -1', '0 3', '8 3', '5 0', '7 2', '0 7', '5 6', '7 -1', '0 0'].map(b => b.split(' ').map(Number)),
    tune: ['0 . . 3 . .', '2 . 3 . . .', '7 . . 6 . .', '5 6 5 3 . .', '0 . . 3 . .', '2 . 3 5 . .', '8 . 7 . 3 .', '2 . . -1 . .', '0 3 7 . . .', '8 . 7 . . 3', '5 8 12 . . .', '11 . 8 . 7 .', '12 . . 7 . .', '6 . 5 . . .', '3 . 2 . -1 .', '0 . . . . 12'].map(b => b.split(' ').map(n => n === '.' ? null : +n))
  };
  // Cocoa Peak: a slow waltz to warm one's paws by, sixteen bars. Chords are a bass note, then three soft ones over it; tune on the six eighths of
  // a 3/4 bar. All in semitones above the peak's root, which is a step round the circle of fifths from the harbor's.
  const COCOA = {
    chord: { I: [0, 4, 7, 11], vi: [-3, 0, 4, 7], ii: [2, 5, 9, 12], V: [-5, 2, 5, 11], iii: [4, 7, 11, 14], IV: [-7, 4, 9, 12], iv: [-7, 5, 8, 12] },
    road: ['I', 'vi', 'ii', 'V', 'I', 'iii', 'IV', 'V', 'IV', 'iv', 'I', 'vi', 'ii', 'V', 'I', 'I'],
    tune: ['4 . . 2 4 .', '7 . . . 0 .', '5 . . 4 2 .', '-1 . 2 . . .', '4 . . 2 4 .', '11 . . . 7 .', '9 . 7 . 5 .', '7 . . . . .', '. . 9 . 12 .', '12 . . 10 8 .', '7 . . . 4 .', '. . 4 7 9 .', '5 . 4 . 5 .', '7 . . 5 2 .', '0 . . . 7 .', '0 . . . . .'].map(b => b.split(' ').map(n => n === '.' ? null : +n))
  };
  // Giant Cove: a work song, the notes long and short like a boat in the swell. One paw squeezes a concertina and calls, the crew hums the answer an
  // octave down, everybody stamps on one and claps on two. Dorian, in semitones above its root, which is a neighbour of the harbor's; dots are rests.
  const SONG = {
    chord: { i: [0, 3, 7], III: [3, 7, 10], IV: [5, 9, 12], v: [-5, 2, 10], VII: [-2, 5, 10] },
    road: ['i', 'VII', 'i', 'v', 'IV', 'i', 'VII', 'i', 'IV', 'III', 'IV', 'VII', 'i', 'III', 'VII', 'i'],
    tune: ['0 . 2 3 . 7', '5 . 3 2 . .', '0 . . -2 . 0', '2 . . . . 7', '9 . 7 10 . 9', '7 . 5 3 . 5', '7 . . 5 . 2', '0 . . . . .',
      '12 . 10 9 . 7', '10 . . 7 . .', '9 . 7 5 . 3', '5 . . . . 2', '3 . 5 7 . 9', '10 . 9 7 . 3', '5 . 3 2 . -2', '0 . . . . .'].map(b => b.split(' ').map(n => n === '.' ? null : +n))
  };
  const STAMPEDE = [0, null, 3, null, 6, 5, 3, null, 0, null, 3, null, 7, 6, 3, -1];   // what the moose hums while it runs: low, quick and silly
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
    const bell = (t, f, v, d = .5, to = sfx) => { tone(t, f, { v, d, to }); tone(t, f * 2.76, { v: v * .4, d: d * .5, to }); tone(t, f * 5.4, { v: v * .18, d: d * .25, to }); };
    const jing = (t, v, to = sfx) => { for (const d of [0, .034]) { hiss(t + d, 7600, { q: 2.6, v: v * (d ? .6 : 1), a: .004, d: .07, to }); tone(t + d, 5150 + rnd() * 500, { v: v * .13, d: .09, to }); } tone(t, 6700 + rnd() * 500, { v: v * .1, d: .11, to }); }; // one shake of a strap of sleigh bells
    const pizz = (t, f, v, to = sfx) => { tone(t, f, { type: 'triangle', v, d: .13, cut: 1700, to }); tone(t, f * 2.01, { v: v * .3, d: .06, to }); hiss(t, 1900, { v: v * .22, d: .012, to }); };
    // A big soft throat: a buzz behind two moving mouth filters. f to f2 is the pitch, m to m2 how far the mouth is open.
    const throat = (t, f, f2, len, v, m, m2) => {
      const o = ctx.createOscillator(), g = gain(0, sfx); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f2, t + len);
      for (const [k, q, part] of [[1, 3.5, 1], [2.4, 6, .5]]) { const l = ctx.createBiquadFilter(), p = gain(part, g); l.type = 'bandpass'; l.Q.value = q; l.frequency.setValueAtTime(m * k, t); l.frequency.linearRampToValueAtTime(m2 * k, t + len); o.connect(l); l.connect(p); }
      shape(g, t, .05, v, len); tone(t, f, { f2, v: v * .22, a: .04, d: len }); run(o, g, t, len + .09);
    };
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

    // The grill: a soft bed of fat hissing with crackles strewn over it. Made when a grill is first heard.
    let fire = null;
    const fry = () => {
      const n = Math.floor(ctx.sampleRate * 2.7), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), l = ctx.createBiquadFilter();
      let pop = 0, fall = 0;
      for (let i = 0; i < n; i++) { if (rnd() < 34 / ctx.sampleRate) { pop = .2 + rnd() * rnd() * .6; fall = Math.exp(-1 / (ctx.sampleRate * (.0008 + rnd() * .003))); } pop *= fall; const w = rnd() * 2 - 1; d[i] = w * (.13 + .035 * Math.sin(i / n * 6.2832 * 5) + pop); }
      s.buffer = b; s.loop = true; h.type = 'highpass'; h.frequency.value = 2300; l.type = 'lowpass'; l.frequency.value = 8200; fire = gain(0, sfx); s.connect(h); h.connect(l); l.connect(fire); s.start();
    };

    // Water that runs for as long as one is near it. Built when first heard and taken down again once out of earshot, so it costs nothing elsewhere.
    let long = null;
    const water = () => { if (!long) { const n = Math.floor(ctx.sampleRate * 3.1), d = (long = ctx.createBuffer(1, n, ctx.sampleRate)).getChannelData(0); for (let i = 0; i < n; i++) d[i] = rnd() * 2 - 1; } return long; };
    const flow = (to, rate, type, f, q, v) => { const n = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = gain(v, to); n.buffer = water(); n.loop = true; n.playbackRate.value = rate; l.type = type; l.frequency.value = f; l.Q.value = q; n.connect(l); l.connect(g); return { n, l, g }; };
    const sway = (rate, depth, param) => { const o = ctx.createOscillator(); o.frequency.value = rate; o.connect(gain(depth, param)); return o; };
    const bed = (top, build, ease = .2) => {                            // build may hang a tune(t, k) on its list: what turns with k while the sound lasts
      let on = null;
      return (t, vol, k = 0) => {
        if (!vol) { if (!on) return; const { g, all } = on; on = null; g.gain.setTargetAtTime(0, t, ease * 1.1); all.forEach(n => n.stop(t + ease * 9)); all[0].onended = () => g.disconnect(); return; }
        if (!on) { const g = gain(0, sfx), all = build(g); all.forEach(n => n.start(t)); on = { g, all }; }
        on.g.gain.setTargetAtTime(clamp(vol, 0, 1) * top, t, ease); if (on.all.tune) on.all.tune(t, clamp(k || 0, 0, 1));
      };
    };
    const glide = (param, v, t, ease = .12) => param.setTargetAtTime(v, t, ease);
    const falls = bed(.38, g => { // a deep rumble that leans back and forth, and spray over it
      const low = flow(g, .5, 'lowpass', 190, .8, .95), mid = flow(g, .83, 'bandpass', 620, .5, .34), top = flow(g, 1, 'bandpass', 3400, .45, .17);
      return [low.n, mid.n, top.n, sway(.31, .22, low.g.gain), sway(.47, .05, top.g.gain), sway(.19, 130, mid.l.frequency)];
    });
    const churn = bed(.42, g => { const a = flow(g, .9, 'bandpass', 430, 1.4, .7), b = flow(g, 1, 'bandpass', 1900, .8, .16); return [a.n, b.n, sway(2.3, .34, a.g.gain), sway(1.7, 170, a.l.frequency), sway(3.7, .09, b.g.gain)]; });

    const drone = (to, type, f, cut, v) => { const o = ctx.createOscillator(), l = ctx.createBiquadFilter(), g = gain(v, to); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); l.connect(g); return { o, l, g }; };
    const cable = bed(.15, g => { // the big wheel in the station turning, felt more than heard, the rope singing over it and wind round the cabin
      const low = drone(g, 'sawtooth', 73, 330, .5), rope = drone(g, 'triangle', 220, 700, .13), air = flow(g, .8, 'bandpass', 640, .7, .42);
      return [low.o, rope.o, air.n, sway(5.2, .11, low.g.gain), sway(.9, 4, rope.o.frequency), sway(.6, .16, air.g.gain), sway(.43, 190, air.l.frequency)];
    });
    const gurgle = bed(.15, g => { // thick and warm: a throaty rush, and two bubbles that wander up and down out of step
      const rush = flow(g, .42, 'bandpass', 330, 1.6, .55), a = drone(g, 'sine', 205, 900, .1), b = drone(g, 'sine', 318, 900, .05);
      return [rush.n, a.o, b.o, sway(3.3, .24, rush.g.gain), sway(2.1, 90, rush.l.frequency), sway(5.7, .1, a.g.gain), sway(3.9, 62, a.o.frequency), sway(7.3, .05, b.g.gain), sway(4.9, 96, b.o.frequency)];
    });

    // Giant Cove
    const wind = bed(.3, g => { const a = flow(g, .7, 'bandpass', 420, .8, .6), b = flow(g, 1, 'bandpass', 1250, 5, .16); return [a.n, b.n, sway(.7, .26, a.g.gain), sway(.45, 170, a.l.frequency), sway(.9, .08, b.g.gain), sway(.6, 330, b.l.frequency)]; });
    const rope = bed(.6, g => { // fibre slipping over fibre: a buzz so slow that one hears the single ticks. It quickens and climbs as the rope tightens, and near the end it starts to sing
      const o = ctx.createOscillator(), all = [o], ways = [[520, 8, .5], [1130, 9, .3]].map(([f, q, v]) => { const l = ctx.createBiquadFilter(), w = gain(v, g); l.type = 'bandpass'; l.Q.value = q; l.frequency.value = f; o.connect(l); l.connect(w); return { l, f, w }; });
      o.type = 'sawtooth'; o.frequency.value = 24; const sing = drone(g, 'triangle', 210, 1400, 0), slip = sway(2.6, 6, o.frequency), quake = sway(9, 0, sing.o.frequency); all.push(sing.o, slip, quake, sway(1.7, .2, ways[0].w.gain), sway(2.9, .12, ways[1].w.gain));
      all.tune = (t, k) => { glide(o.frequency, 22 + 46 * k, t); ways.forEach(w => glide(w.l.frequency, w.f * (1 + .7 * k), t)); glide(sing.o.frequency, 210 + 250 * k, t); glide(sing.g.gain, .16 * k * k, t); glide(slip.frequency, 2.6 + 5 * k, t); };
      return all;
    }, .06);
    let logs = null;
    const roll = bed(.27, g => { // trunk after trunk takes the weight: eight hollow knocks and a grumble below them, played faster the faster it slides
      if (!logs) {
        const R = ctx.sampleRate, n = Math.floor(R * 2.4), d = (logs = ctx.createBuffer(1, n, R)).getChannelData(0); let low = 0;
        for (let i = 0; i < n; i++) { low += ((rnd() * 2 - 1) - low) * .02; d[i] = low * 1.5; }
        [[0, 176, 1], [.31, 205, .7], [.59, 160, .9], [.9, 221, .6], [1.2, 184, 1], [1.49, 150, .75], [1.81, 212, .85], [2.09, 169, .65]].forEach(([at, f, v]) => { const a = Math.floor(at * R); for (let i = 0; i < R * .28; i++) { const t = i / R; d[(a + i) % n] += v * (Math.sin(6.2832 * f * t) * Math.exp(-t * 24) * .55 + Math.sin(6.2832 * f * 2.7 * t) * Math.exp(-t * 60) * .24 + (rnd() * 2 - 1) * Math.exp(-t * 260) * .22) * Math.min(1, i / 40); } });
      }
      const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), all = [s]; s.buffer = logs; s.loop = true; l.type = 'lowpass'; l.frequency.value = 1500; s.connect(l); l.connect(g);
      all.tune = (t, k) => glide(s.playbackRate, .8 + 1 * k, t); return all;
    }, .09);
    const whirr = bed(.15, g => { // the ring of blades: a hum, and air chopped by its teeth; both climb with the heat
      const hum = drone(g, 'sawtooth', 87, 520, .42), two = drone(g, 'triangle', 174, 1600, .16), air = flow(g, 1, 'bandpass', 1500, 1.5, .5), chop = sway(8, .3, air.g.gain), all = [hum.o, two.o, air.n, chop];
      all.tune = (t, k) => { const w = Math.pow(2, k * .95); glide(hum.o.frequency, 87 * w, t); glide(two.o.frequency, 174.7 * w, t); glide(hum.l.frequency, 420 + 800 * k, t); glide(air.l.frequency, 1500 + 2300 * k, t); glide(chop.frequency, 8 + 10 * k, t); };
      return all;
    }, .12);

    // The moose at full tilt: ba-da-DUM, ba-da-DUM, its lantern jingling, and the tune it hums. Laid out ahead in tick() while it lasts.
    const hoof = gain(0, sfx), herd = { on: false, next: 0, n: 0 };
    const gallop = (t, vol) => {
      hoof.gain.setTargetAtTime(clamp(vol, 0, 1), t, vol ? .03 : .06); if (!!vol === herd.on) return;
      herd.on = !!vol; duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(vol ? .3 : 1, t, vol ? .08 : .5); if (vol) { herd.next = t + .06; herd.n = 0; }
    };
    const stride = (t, n) => {
      [[0, 150, .34], [.085, 128, .38], [.18, 104, .62]].forEach(([d, f, v]) => { const w = .95 + rnd() * .1; tone(t + d, f * w, { f2: f * .5, v, d: .085, to: hoof }); hiss(t + d, 720, { type: 'lowpass', f2: 260, v: v * .42, d: .05, to: hoof }); });
      tone(t + .25, 2350 + (n & 1) * 420, { v: .022, d: .1, to: hoof }); hiss(t + .24, 6800, { q: 2.4, v: .02, d: .03, to: hoof });
      for (const i of [0, 1]) { const m = STAMPEDE[(n * 2 + i) % 16]; if (m !== null) { const f = hz(low() + m); pizz(t + i * .19, f, .3, hoof); tone(t + i * .19, f, { type: 'sawtooth', cut: 520, v: .16, a: .012, d: .11, to: hoof }); } }
    };

    // Rising runs: each quick repeat climbs a step, a pause starts again from the bottom.
    const runs = {};
    const climb = (name, t, top, rest) => { const r = runs[name] || (runs[name] = { n: 0, t: -9 }); r.n = t - r.t > rest ? 0 : Math.min(top, r.n + 1); r.t = t; return r.n; };
    let foot = 0, lastChing = -9, lastYay = -9;
    // Rubber on rubber: a thin tone that never quite holds its pitch, squeezed through a small hole.
    const squeak = (t, f, f2, len, v) => {
      const o = ctx.createOscillator(), w = ctx.createOscillator(), dep = gain(f * .05, o.frequency), l = ctx.createBiquadFilter(), g = gain(0, sfx); o.type = 'sawtooth'; w.type = 'triangle'; w.frequency.value = 31; w.connect(dep); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len);
      l.type = 'bandpass'; l.Q.value = 5; l.frequency.setValueAtTime(f * 2, t); l.frequency.exponentialRampToValueAtTime(f2 * 2, t + len); o.connect(l); l.connect(g); shape(g, t, Math.min(.03, len * .3), v, len); run(o, g, t, len + .06); w.start(t); w.stop(t + len + .06);
    };
    // A concertina reed: two that do not quite agree, behind a bellows that takes a moment to fill.
    const squeeze = (t, f, len, v, to) => {
      const l = ctx.createBiquadFilter(), g = gain(0, to); l.type = 'lowpass'; l.Q.value = .9; l.frequency.value = Math.min(3200, f * 4.2); l.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .028); g.gain.linearRampToValueAtTime(v * .72, t + Math.max(.04, len * .8)); g.gain.linearRampToValueAtTime(0, t + Math.max(.06, len) + .05);
      for (const c of [-7, 8]) { const o = ctx.createOscillator(); o.type = c > 0 ? 'sawtooth' : 'square'; o.detune.value = c; o.frequency.value = f; const p = gain(c > 0 ? .7 : .34, l); o.connect(p); o.start(t); o.stop(t + len + .12); if (c > 0) o.onended = () => g.disconnect(); }
    };
    const roarOf = (t, len, v) => { for (const [f, q, part] of [[620, 1.6, 1], [1150, 2, .8], [2300, 1.2, .3]]) hiss(t, f, { f2: f * 1.25, v: v * part, a: len * .25, d: len * .9, q }); for (let i = 0; i < len * 7; i++) { const f = 480 + rnd() * 420, at = t + .05 + rnd() * len * .75; tone(at, f, { f2: f * 1.5, type: 'triangle', cut: 2400, v: v * .13, a: .015, d: .12 }); } };  // many penguins at once
    const rocket = (t, fly, v) => { // up with a thin whistle, a soft bang far off, and what is left crackles down
      tone(t, 760, { f2: 2300, bend: fly, v: .05 * v, a: fly * .7, d: fly * .3 }); tone(t, 768, { f2: 2270, bend: fly, type: 'triangle', v: .02 * v, a: fly * .7, d: fly * .3 }); hiss(t, 1600, { f2: 4200, v: .05 * v, a: fly * .5, d: fly * .5, q: 1.2 });
      const at = t + fly + .04; tone(at, 108, { f2: 38, v: .5 * v, d: .34 }); hiss(at, 1300, { type: 'lowpass', f2: 190, v: .34 * v, a: .004, d: .45 }); hiss(at + .1, 620, { type: 'lowpass', f2: 160, v: .1 * v, a: .1, d: .7 });
      for (let i = 0; i < 15; i++) { const w = i / 15; hiss(at + .13 + Math.pow(w, 1.25) * .95 + rnd() * .04, 3600 + rnd() * 3200, { v: (.13 - .09 * w) * v, d: .012 + rnd() * .016, q: 1.6 }); }
    };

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
        if (o.giant) { // a blow on something the size of a shed: a thud first, the ring far below that of the small ones
          const f = 720 * (1 + (1 - clamp(o.k ?? 1, 0, 1)) * .5) * (.95 + rnd() * .1); v *= .6;
          tone(t, 210, { f2: 62, v: .52 * v, d: .15 }); hiss(t, 2400, { f2: 900, v: .2 * v, d: .07 }); [[1, .13, .3], [1.47, .08, .22], [2.31, .05, .14], [3.9, .03, .07]].forEach(([k, g, d]) => tone(t, f * k, { v: g * v, d }));
          for (let i = 0; i < 3; i++) tone(t + .07 + i * .045 + rnd() * .03, 2100 + rnd() * 1500, { v: .022 * v, d: .05 }); return;
        }
        v *= .8; const f = 1650 * (1 + (1 - clamp(o.k ?? 1, 0, 1)) * .42) * (.94 + rnd() * .12);
        tone(t, f, { v: .13 * v, d: .13 }); tone(t, f * 1.73, { v: .075 * v, d: .09 }); tone(t, f * 2.61, { v: .045 * v, d: .05 }); hiss(t, 5600, { type: 'highpass', v: .11 * v, d: .03 }); tone(t, 430, { f2: 190, v: .22 * v, d: .05 });
        tone(t + .05 + rnd() * .03, f * 2.2, { v: .03 * v, d: .06 });
      },
      shatter: (t, v, o) => {
        const big = !!o.big, n = big ? 13 : 7, len = big ? .5 : .28;
        if (o.giant) { // two deep cracks run through it, then it comes down in one long glittering slide
          hush(t, 1.9, .25); [[0, .5], [.13, .34]].forEach(([d, g]) => { hiss(t + d, 3000, { f2: 700, v: g * .6 * v, d: .1 }); tone(t + d, 260, { f2: 70, v: g * v, d: .16 }); });
          const at = t + .26; tone(at, 118, { f2: 34, v: .66 * v, d: .75 }); hiss(at, 1500, { type: 'lowpass', f2: 180, v: .34 * v, a: .01, d: .8 }); hiss(at, 2400, { type: 'highpass', v: .16 * v, a: .004, d: .34 }); hiss(at + .1, 6800, { f2: 2000, v: .11 * v, d: 1, q: .7 });
          for (let i = 0; i < 24; i++) { const w = i / 24, f = 3700 - w * 2300 + rnd() * 700; tone(at + .02 + Math.pow(w, 1.4) * 1.15 + rnd() * .03, f, { f2: f * .96, v: (.06 - .03 * w) * v, d: .1 + rnd() * .16 }); }
          hiss(at + .5, 2200, { type: 'lowpass', f2: 260, v: .22 * v, a: .08, d: .9 }); [.7, .86, 1.08].forEach((d, i) => tone(at + d, 280 + i * 50, { f2: 700 + i * 90, v: .05 * v, d: .09 })); return;
        }
        hiss(t, big ? 2600 : 3800, { type: 'highpass', v: .26 * v, a: .003, d: big ? .22 : .13 }); hiss(t + .02, 7000, { f2: 2400, v: .16 * v, d: len, q: .7 }); tone(t, big ? 150 : 230, { f2: big ? 42 : 90, v: (big ? .55 : .32) * v, d: big ? .32 : .13 });
        for (let i = 0; i < n; i++) { const w = i / n, f = 1500 + rnd() * 2600; tone(t + .015 + w * w * len + rnd() * .02, f, { f2: f * .97, v: (.085 - .045 * w) * v, d: .07 + rnd() * .12 }); }
        hiss(t + (big ? .16 : .1), 2600, { type: 'lowpass', f2: 380, v: (big ? .2 : .1) * v, a: .03, d: big ? .4 : .2 }); if (big) { tone(t + .3, 300, { f2: 720, v: .07 * v, d: .1 }); tone(t + .42, 360, { f2: 840, v: .05 * v, d: .08 }); }
      },
      giant: (t, v) => { // somewhere up the river a mountain clears its throat
        hush(t, 2.2, .4); const l = ctx.createBiquadFilter(), g = gain(0, sfx); l.type = 'lowpass'; l.Q.value = 2.2; l.connect(g); l.frequency.setValueAtTime(170, t); l.frequency.linearRampToValueAtTime(760, t + .55); l.frequency.linearRampToValueAtTime(210, t + 2);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.36 * v, t + .3); g.gain.setValueAtTime(.36 * v, t + 1.1); g.gain.linearRampToValueAtTime(0, t + 2.05);
        [[82, -8], [82, 7], [123, 3]].forEach(([f, c], i) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = c; o.frequency.setValueAtTime(f * .9, t); o.frequency.linearRampToValueAtTime(f, t + .4); o.frequency.setValueAtTime(f, t + .95); o.frequency.linearRampToValueAtTime(f * .8, t + 2); o.connect(l); o.start(t); o.stop(t + 2.1); if (!i) o.onended = () => g.disconnect(); });
        hiss(t, 260, { type: 'lowpass', v: .3 * v, a: .5, d: 1.5 }); for (let i = 0; i < 5; i++) { const f = 760 + rnd() * 700; tone(t + .35 + i * .24 + rnd() * .1, f, { f2: f * 1.13, v: .035 * v, a: .01, d: .16 }); }
      },
      'ice-fall': (t, v, o) => { // over the edge, a moment of nothing, then the pool below
        if (!o.giant) { tone(t, 620, { f2: 260, v: .05 * v, a: .02, d: .3 }); hiss(t + .34, 2300, { type: 'lowpass', f2: 320, v: .3 * v, a: .015, d: .6 }); tone(t + .34, 170, { f2: 70, v: .22 * v, d: .16 }); hiss(t + .42, 3600, { v: .06 * v, a: .05, d: .5 }); return; }
        hush(t, 2.4, .3); tone(t, 380, { f2: 92, bend: .6, type: 'triangle', cut: 900, v: .2 * v, a: .06, d: .6 }); hiss(t, 500, { f2: 1300, v: .14 * v, a: .4, d: .24 });
        const at = t + .68; tone(at, 104, { f2: 31, v: .7 * v, d: .8 }); hiss(at, 3200, { type: 'lowpass', f2: 230, v: .46 * v, a: .02, d: 1.7 }); hiss(at + .06, 4200, { f2: 1500, v: .14 * v, a: .08, d: 1.3, q: .6 }); hiss(at + .5, 1500, { type: 'lowpass', f2: 200, v: .2 * v, a: .15, d: 1 });
        for (let i = 0; i < 9; i++) { const f = 420 + rnd() * 700; tone(at + .35 + i * .12 + rnd() * .08, f, { f2: f * 1.7, v: .04 * v, d: .05 }); }
        [[.75, 58], [1.12, 57], [1.49, 53]].forEach(([d, n], i) => wood(at + d, hz(n), (.13 + i * .02) * v));   // ah well
      },
      // The drag net
      creak: (t, v, o) => { // a wet rope taking the strain, slower and lower the more is in the net
        const k = clamp(o.k || 0, 0, 1), f = (74 - 28 * k) * (.9 + rnd() * .2), len = .22 + .16 * k, up = rnd() < .6 ? 1.35 : .78;
        for (const c of [430, 960]) { const s = ctx.createOscillator(), l = ctx.createBiquadFilter(), g = gain(0, sfx); s.type = 'sawtooth'; s.frequency.setValueAtTime(f, t); s.frequency.linearRampToValueAtTime(f * up, t + len); l.type = 'bandpass'; l.Q.value = 8; l.frequency.setValueAtTime(c, t); l.frequency.linearRampToValueAtTime(c * (up > 1 ? 1.22 : .84), t + len); s.connect(l); l.connect(g); shape(g, t, .06, .6 * v, len); run(s, g, t, len + .1); }
      },
      'trawl-in': (t, v, o) => { // the whole catch slithers out, flop upon flop, slower towards the end, and a knot is pulled tight
        const n = Math.min(17, 5 + (o.n || 1) * 2), len = .45 + n * .05; hush(t, len + .3, .6); hiss(t, 700, { f2: 1900, v: .2 * v, a: .06, d: len * .8, q: .7 });
        for (let i = 0; i < n; i++) { const w = i / n, at = t + Math.pow(w, 1.25) * len + rnd() * .025, f = 250 + rnd() * 130; tone(at, f, { f2: f * .42, v: (.26 - .1 * w) * v, d: .07 }); hiss(at, 1500 + rnd() * 900, { type: 'lowpass', f2: 380, v: (.24 - .08 * w) * v, d: .06 }); if (i % 3 === 1) hiss(at + .012, 3300, { v: .07 * v, d: .025 }); }
        const at = t + len + .1; hiss(at, 900, { f2: 2600, v: .1 * v, a: .05, d: .04 }); tone(at + .09, 196, { f2: 120, v: .28 * v, d: .08 }); [0, 1, 2].forEach(i => tine(at + .13 + i * .07, hz(72 + [0, 5, 9][i]), .085 * v));
      },
      // The mushroom hollow
      shroom: (t, v, o) => { const f = hz(60 + penta(climb(o.far ? 'shroom~' : 'shroom', t, 13, 1.3))); tone(t, f * .5, { f2: f * 1.04, bend: .05, v: .3 * v, a: .003, d: .075 }); tone(t + .035, f * 2, { v: .055 * v, d: .05 }); hiss(t, 1300, { v: .12 * v, d: .018, q: 1.6 }); },
      'moose-huh': (t, v) => { hiss(t, 700, { f2: 1700, v: .34 * v, a: .02, d: .09, q: 1.5 }); hiss(t + .02, 3200, { v: .07 * v, a: .02, d: .07 }); throat(t + .13, 142, 250, .2, .95 * v, 380, 820); },      // a snort, then "huh?"
      'moose-chase': (t, v) => { throat(t, 150, 236, .17, .85 * v, 500, 880); throat(t + .19, 236, 118, .5, 1 * v, 900, 360); hiss(t + .2, 1200, { f2: 500, v: .13 * v, a: .04, d: .4 }); },                    // "mu-AAAW"
      'moose-butt': (t, v) => { // thump, a spring let go, and a slide whistle for the flight
        tone(t, 190, { f2: 48, v: .6 * v, d: .2 }); hiss(t, 1100, { type: 'lowpass', f2: 240, v: .3 * v, d: .1 });
        const o = ctx.createOscillator(), w = ctx.createOscillator(), dep = ctx.createGain(), l = ctx.createBiquadFilter(), g = gain(0, sfx); o.type = 'triangle'; l.type = 'lowpass'; l.frequency.value = 1900;
        o.frequency.setValueAtTime(128, t); o.frequency.exponentialRampToValueAtTime(330, t + .55); w.frequency.setValueAtTime(27, t); w.frequency.linearRampToValueAtTime(11, t + .6); dep.gain.setValueAtTime(74, t); dep.gain.linearRampToValueAtTime(14, t + .6); w.connect(dep); dep.connect(o.frequency); o.connect(l); l.connect(g);
        shape(g, t + .015, .012, .42 * v, .62); run(o, g, t, .7); w.start(t); w.stop(t + .7);
        tone(t + .08, 520, { f2: 1380, bend: .3, v: .055 * v, a: .05, d: .27 }); tone(t + .4, 1380, { f2: 430, bend: .34, v: .06 * v, a: .02, d: .33 });
      },
      tossed: (t, v) => { tone(t, 120, { f2: 42, v: .6 * v, d: .26 }); hiss(t, 900, { type: 'lowpass', f2: 170, v: .32 * v, d: .16 }); hiss(t + .03, 2100, { v: .1 * v, a: .02, d: .24, q: .5 }); tone(t + .19, 106, { f2: 55, v: .2 * v, d: .1 }); [[.3, 88], [.42, 84], [.54, 89]].forEach(([d, n]) => tone(t + d, hz(n), { f2: hz(n) * 1.03, v: .035 * v, d: .16 })); },
      smug: (t, v) => { throat(t + .3, 104, 98, .2, .75 * v, 290, 250); throat(t + .62, 98, 131, .5, .85 * v, 260, 340); tone(t + .62, 98, { f2: 131, type: 'triangle', cut: 700, v: .12 * v, a: .06, d: .5 }); },     // "mm-hmmm"
      'moose-lost': (t, v) => { hiss(t, 2300, { f2: 640, v: .25 * v, a: .07, d: .5, q: .9 }); tone(t + .02, 560, { f2: 250, v: .1 * v, a: .06, d: .42 }); tine(t + .5, hz(72), .06 * v); tine(t + .6, hz(77), .06 * v); },                  // "phew"
      // Cocoa Peak
      station: (t, v, o) => { // a brass bell on a bracket: twice to leave, once and a deeper one to arrive
        if (!o.arrive) hush(t, 2.3, .3); for (const [d, n, g, l] of o.arrive ? [[0, 86, .1, .7], [.2, 81, .08, .9]] : [[0, 86, .09, .5], [.23, 86, .1, 1]]) { bell(t + d, hz(n), g * v, l); tone(t + d, hz(n) * 1.006, { v: g * .3 * v, d: l * .8 }); hiss(t + d, 5200, { v: .05 * v, d: .012 }); }
      },
      clack: (t, v) => { for (const [d, w] of [[0, 1], [.085, .82]]) { tone(t + d, 205 * w, { f2: 92 * w, v: .3 * v, d: .06 }); tone(t + d, 910 * w, { v: .05 * v, d: .05 }); hiss(t + d, 1500, { v: .15 * v, d: .02, q: 1.2 }); } },
      'hose-take': (t, v) => { tone(t, 290, { f2: 520, type: 'triangle', cut: 1500, v: .15 * v, a: .02, d: .08 }); hiss(t, 820, { f2: 1500, v: .15 * v, a: .015, d: .07, q: 1.3 }); tone(t + .1, 168, { f2: 88, v: .28 * v, d: .09 }); hiss(t + .1, 1900, { v: .06 * v, d: .02 }); },
      'hose-drop': (t, v) => { tone(t, 150, { f2: 66, v: .34 * v, d: .1 }); hiss(t, 620, { type: 'lowpass', v: .2 * v, d: .05 }); tone(t + .13, 134, { f2: 72, v: .15 * v, d: .07 }); hiss(t + .13, 560, { type: 'lowpass', v: .09 * v, d: .04 }); },
      'hose-plug': (t, v, o) => { // the collar goes home, half a turn, and whatever was pushing behind the wall comes through
        const k = clamp(o.k ?? .5, 0, 1); tone(t, 236, { f2: 104, v: .42 * v, d: .1 }); tone(t, 1240, { v: .06 * v, d: .09 }); hiss(t, 2400, { v: .16 * v, d: .025 }); tone(t + .085, 1560, { v: .045 * v, d: .05 }); tone(t + .085, 300, { f2: 210, v: .16 * v, d: .04 });
        hiss(t + .13, 6200, { type: 'highpass', f2: 3000, v: (.08 + .1 * k) * v, a: .015, d: .22 + .4 * k }); hiss(t + .15, 1100, { f2: 360, v: (.12 + .2 * k) * v, a: .05, d: .3 + .35 * k, q: .7 }); tone(t + .2, 130, { f2: 210, v: (.08 + .12 * k) * v, a: .06, d: .3 });
      },
      jug: (t, v) => { const w = .94 + rnd() * .12; tone(t, 230 * w, { f2: 560 * w, bend: .1, v: .16 * v, a: .015, d: .09 }); tone(t + .12, 470 * w, { f2: 1040 * w, bend: .03, v: .22 * v, d: .045 }); hiss(t + .12, 1500, { v: .1 * v, d: .015, q: 1.4 }); },   // glug, and the cork
      leak: (t, v) => {
        hush(t, 1.5, .45); hiss(t, 2600, { f2: 800, v: .26 * v, d: .08 }); tone(t, 226, { f2: 64, v: .5 * v, d: .2 }); hiss(t + .06, 2400, { type: 'lowpass', f2: 300, v: .4 * v, a: .06, d: 1.5 }); hiss(t + .1, 760, { f2: 420, v: .2 * v, a: .12, d: 1.1, q: 1.4 });
        for (let i = 0; i < 9; i++) { const f = 170 + rnd() * 190; tone(t + .24 + i * .13 + rnd() * .06, f, { f2: f * 1.75, bend: .06, v: (.15 - .009 * i) * v, a: .01, d: .07 }); }
      },
      // Rock: heavy and dry where ice is glassy. It rings higher the more cracked it is.
      'rock-hit': (t, v, o) => {
        v *= .72; const f = 272 * (1 + (1 - clamp(o.k ?? 1, 0, 1)) * .75) * (.96 + rnd() * .08);
        tone(t, f, { f2: f * .8, v: .4 * v, d: .055 }); tone(t, f * 2.37, { f2: f * 2.1, v: .17 * v, d: .035 }); tone(t, f * 4.6, { v: .05 * v, d: .018 }); tone(t, 112, { f2: 54, v: .34 * v, d: .1 }); hiss(t, 1700, { v: .3 * v, d: .02, q: 1.1 }); hiss(t + .045, 3000, { v: .035 * v, a: .01, d: .05 });
      },
      'rock-break': (t, v) => { // splits, then the pieces roll off one after the other
        hiss(t, 2200, { f2: 900, v: .34 * v, d: .07 }); tone(t, 168, { f2: 42, v: .58 * v, d: .26 }); tone(t + .012, 420, { f2: 240, v: .24 * v, d: .06 }); hiss(t + .03, 1600, { type: 'lowpass', f2: 220, v: .34 * v, a: .01, d: .38 });
        for (let i = 0; i < 8; i++) { const w = i / 8, f = 250 + rnd() * 260, at = t + .09 + Math.pow(w, 1.3) * .5 + rnd() * .02; tone(at, f, { f2: f * .74, v: (.2 - .14 * w) * v, d: .035 }); hiss(at, 1500 + rnd() * 800, { v: (.1 - .06 * w) * v, d: .014 }); }
      },
      'rock-back': (t, v) => { v *= .5; hiss(t, 170, { type: 'lowpass', f2: 420, v: .3 * v, a: .16, d: .16 }); tone(t, 74, { f2: 128, v: .2 * v, a: .08, d: .16 }); tone(t + .26, 140, { f2: 74, v: .22 * v, d: .07 }); },
      gem: (t, v, o) => { const f = hz(72 + penta(climb(o.far ? 'gem~' : 'gem', t, 12, .9))); tone(t, f, { v: .11 * v, d: .4 }); tone(t, f * 2, { v: .042 * v, d: .24 }); tone(t, f * 3.02, { v: .024 * v, d: .12 }); tone(t + .07, f * 1.5, { v: .034 * v, d: .26 }); hiss(t, 4300, { v: .04 * v, d: .012 }); },
      // Giant Cove
      puff: (t, v, o) => { // one gulp of air, and the skin squeaks a little higher than after the one before
        const k = clamp(o.k || 0, 0, 1), f = 410 * (1 + k * .9); hiss(t, 520, { f2: 1500, v: .2 * v, a: .06, d: .06, q: 1.1 }); squeak(t + .05, f, f * 1.45, .11, .3 * v); tone(t, 105 + 50 * k, { f2: 150 + 80 * k, v: .16 * v, a: .03, d: .09 });
      },
      liftoff: (t, v) => { // up on its toes, one long squeak of a balloon that is far too full, and off with a hop
        hush(t, 3.2, .35); hiss(t, 480, { f2: 1700, v: .24 * v, a: .2, d: .1, q: 1 }); squeak(t + .04, 420, 1080, .34, .34 * v); squeak(t + .4, 900, 1240, .07, .2 * v); tone(t + .46, 92, { f2: 215, v: .5 * v, a: .01, d: .22 }); tone(t + .47, 184, { f2: 430, type: 'triangle', cut: 900, v: .14 * v, d: .2 });
        hiss(t + .46, 420, { f2: 2300, v: .24 * v, a: .18, d: .6, q: .7 }); [0, 1, 2].forEach(i => tine(t + .56 + i * .09, hz(69 + [0, 5, 12][i]), .07 * v));
      },
      touchdown: (t, v) => { // a soft bounce, and then all the air goes where air goes
        hush(t, 1.4, .4); tone(t, 150, { f2: 62, v: .44 * v, d: .16 }); hiss(t, 700, { type: 'lowpass', v: .16 * v, d: .07 });
        const at = t + .16, len = .82, o = ctx.createOscillator(), lips = ctx.createOscillator(), flap = ctx.createGain(), g = gain(0, sfx), l = ctx.createBiquadFilter(), dep = ctx.createGain(); o.type = 'sawtooth'; lips.type = 'square'; l.type = 'lowpass'; l.Q.value = 2.4; l.frequency.setValueAtTime(1500, at); l.frequency.linearRampToValueAtTime(620, at + len);
        [[0, 148], [.12, 122], [.3, 136], [.46, 96], [.62, 108], [.82, 58]].forEach(([d, f], i) => i ? o.frequency.linearRampToValueAtTime(f, at + d) : o.frequency.setValueAtTime(f, at)); lips.frequency.setValueAtTime(34, at); lips.frequency.linearRampToValueAtTime(15, at + len); flap.gain.value = .55; dep.gain.value = .45; lips.connect(dep); dep.connect(flap.gain); o.connect(l); l.connect(flap); flap.connect(g);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.36 * v, at + .03); g.gain.setValueAtTime(.36 * v, at + len * .6); g.gain.linearRampToValueAtTime(0, at + len); run(o, g, at, len + .03); lips.start(at); lips.stop(at + len + .03);
        hiss(at, 2100, { f2: 900, v: .07 * v, a: .02, d: len, q: .6 }); squeak(at + len + .07, 520, 830, .06, .2 * v);
      },
      'hook-throw': (t, v) => { hiss(t, 620, { f2: 2900, v: .5 * v, a: .09, d: .1, q: 1.2 }); hiss(t + .16, 2600, { f2: 900, v: .28 * v, a: .04, d: .26, q: 1 }); for (let i = 0; i < 7; i++) tone(t + .1 + i * .052, 330 - i * 14, { f2: 210, type: 'triangle', v: (.13 - .01 * i) * v, d: .022 }); },
      'hook-catch': (t, v) => { hiss(t, 2600, { type: 'lowpass', f2: 420, v: .3 * v, a: .006, d: .3 }); tone(t, 330, { f2: 150, v: .3 * v, d: .1 }); tone(t + .015, 1420, { v: .06 * v, d: .16 }); tone(t + .015, 2210, { v: .035 * v, d: .1 }); tone(t + .09, 82, { f2: 118, type: 'sawtooth', cut: 700, v: .26 * v, a: .008, d: .24 }); },
      warn: (t, v) => { for (const [d, f] of [[0, 740], [.13, 988]]) { tone(t + d, f, { type: 'square', cut: 2300, v: .18 * v, a: .004, d: .075 }); tone(t + d, f * .5, { type: 'triangle', v: .2 * v, d: .08 }); } hiss(t, 900, { type: 'lowpass', f2: 300, v: .16 * v, a: .1, d: .35 }); },
      thrash: (t, v) => { // the tail comes down seven times, never twice in the same place
        hush(t, 1.1, .5); hiss(t, 900, { type: 'lowpass', f2: 420, v: .3 * v, a: .05, d: 1.05 });
        for (let i = 0; i < 7; i++) { const at = t + i * .155 + rnd() * .04, w = .85 + rnd() * .35, g = .8 + (i & 1) * .3; tone(at, 142 * w, { f2: 58, v: .34 * g * v, d: .1 }); hiss(at, 3300 * w, { type: 'lowpass', f2: 520, v: .3 * g * v, a: .008, d: .15 }); hiss(at + .03, 5200, { type: 'highpass', v: .05 * v, a: .02, d: .12 }); }
      },
      'rope-snap': (t, v) => { // crack, the loose end whips past, a string that lost its note, and a plop far out
        hush(t, 1.3, .3); hiss(t, 3400, { f2: 1200, v: .46 * v, d: .05 }); tone(t, 620, { f2: 120, v: .4 * v, d: .07 }); tone(t + .02, 236, { f2: 64, type: 'sawtooth', cut: 1300, v: .3 * v, a: .004, d: .5 }); hiss(t + .07, 1400, { f2: 5200, v: .2 * v, a: .1, d: .08, q: 1.5 }); hiss(t + .24, 4600, { f2: 1200, v: .1 * v, a: .02, d: .16 });
        [[.5, 67], [.66, 63], [.84, 58]].forEach(([d, n]) => wood(t + d, hz(n), .15 * v)); tone(t + .72, 270, { f2: 620, bend: .06, v: .1 * v, d: .08 });
      },
      'giant-land': (t, v) => { // the shore feels it first; then every log says something about it
        hush(t, 1.3, .3); tone(t, 98, { f2: 27, v: .8 * v, d: .62 }); hiss(t, 900, { type: 'lowpass', f2: 120, v: .46 * v, a: .004, d: .36 }); hiss(t + .01, 1900, { f2: 700, v: .2 * v, d: .1 });
        [[.05, 176, .3], [.12, 148, .24], [.21, 205, .2], [.33, 164, .15], [.47, 190, .1]].forEach(([d, f, g]) => { tone(t + d, f, { f2: f * .8, v: g * v, d: .09 }); tone(t + d, f * 2.7, { v: g * .3 * v, d: .04 }); }); tone(t + .56, 74, { f2: 34, v: .3 * v, d: .2 }); hiss(t + .2, 2600, { type: 'lowpass', f2: 400, v: .15 * v, a: .06, d: .6 });
      },
      slice: (t, v, o) => { // each one a step higher as long as they keep coming
        const n = climb(o.far ? 'slice~' : 'slice', t, 16, .9), w = 1 + n * .045; hiss(t, 2100 * w, { f2: 5400 * w, v: .36 * v, a: .025, d: .07, q: 1.5 }); hiss(t + .05, 900, { v: .08 * v, d: .03 }); tone(t + .02, hz(67 + penta(n)), { v: .1 * v, a: .004, d: .12 }); tone(t + .02, hz(79 + penta(n)), { v: .024 * v, d: .07 });
      },
      catch: (t, v) => { // plop into two flippers; now and then its owner has something to say about it
        const w = .9 + rnd() * .3; tone(t, 210 * w, { f2: 430 * w, bend: .05, v: .22 * v, d: .07 }); hiss(t, 1100, { v: .09 * v, d: .025 }); if (t - lastYay < .22) return; lastYay = t; const f = 560 + rnd() * 260;
        tone(t + .06, f, { f2: f * 1.55, type: 'triangle', cut: 2600, v: .1 * v, a: .012, d: .09 }); tone(t + .065, f * 1.5, { f2: f * 2.2, v: .03 * v, a: .012, d: .07 }); if (rnd() < .5) tone(t + .17, f * 1.3, { f2: f * 1.7, type: 'triangle', cut: 2600, v: .08 * v, a: .01, d: .08 });
      },
      boing: (t, v, o) => { // off it hops, deeply offended: two small ones and a big one, the last with a word about it
        const big = !!o.big, len = big ? .62 : .34, up = big ? 1 : 1.25; tone(t, 180, { f2: 70, v: .3 * v, d: .1 }); const n = ctx.createOscillator(), w = ctx.createOscillator(), dep = ctx.createGain(), g = gain(0, sfx), l = ctx.createBiquadFilter(); n.type = 'triangle'; l.type = 'lowpass'; l.frequency.value = 1500; n.frequency.setValueAtTime(96 * up, t); n.frequency.exponentialRampToValueAtTime((big ? 245 : 190) * up, t + len * .8);
        w.frequency.setValueAtTime(19, t); w.frequency.linearRampToValueAtTime(8, t + len); dep.gain.setValueAtTime(48, t); dep.gain.linearRampToValueAtTime(9, t + len); w.connect(dep); dep.connect(n.frequency); n.connect(l); l.connect(g); shape(g, t, .01, (big ? .4 : .3) * v, len); run(n, g, t, len + .06); w.start(t); w.stop(t + len + .06); if (big) throat(t + .06, 168, 122, .2, .5 * v, 620, 380);
      },
      splash: (t, v) => { tone(t, 120, { f2: 38, v: .56 * v, d: .3 }); hiss(t, 3000, { type: 'lowpass', f2: 260, v: .4 * v, a: .012, d: .85 }); hiss(t + .05, 4300, { f2: 1700, v: .1 * v, a: .07, d: .6, q: .6 }); for (let i = 0; i < 6; i++) { const f = 380 + rnd() * 600; tone(t + .34 + i * .1 + rnd() * .06, f, { f2: f * 1.7, v: .045 * v, d: .05 }); } },
      rocket: (t, v, o) => rocket(t, clamp(o.fly || .8, .2, 3), v),
      landed: (t, v, o) => { // the crowd goes up, the concertina with it, and somebody has kept a few rockets for this
        const big = !!o.big; hush(t, big ? 4 : 2.6, .3); roarOf(t, big ? 2.6 : 1.4, (big ? .34 : .26) * v); const line = big ? [[0, 65, .12], [.14, 69, .12], [.28, 72, .22], [.52, 70, .12], [.66, 72, .12], [.8, 77, .3], [1.12, 81, .8]] : [[0, 65, .11], [.13, 69, .11], [.26, 72, .2], [.48, 77, .5]];
        line.forEach(([d, n, l], i) => { squeeze(t + d, hz(n), l, .17 * v, sfx); wood(t + d, hz(n), .17 * v); if (i === line.length - 1) for (const k of [-5, -9]) squeeze(t + d, hz(n + k), l, .1 * v, sfx); }); tone(t + line[line.length - 1][0], hz(41), { v: .3 * v, d: .5 });
        for (let i = 0; i < (big ? 9 : 4); i++) rocket(t + .25 + i * (big ? .34 : .42), .8, (big ? .62 : .5) * (i % 2 ? .7 : 1) * v);   // the same moments as the ones in giants.js if (big) for (let i = 0; i < 9; i++) bell(t + 1.2 + i * .09, hz(84 + penta(i)), .035 * v, .6);
      },
      ox: (t, v) => { for (const [d, l, g] of [[0, .1, 1], [.19, .17, .8]]) { hiss(t + d, 520, { f2: 1250, v: .5 * g * v, a: .02, d: l, q: 1.4 }); hiss(t + d, 2400, { v: .1 * g * v, a: .02, d: l * .8 }); } throat(t + .42, 84, 70, .32, .8 * v, 300, 230); },
      wade: (t, v) => { foot ^= 1; const w = foot ? 1 : 1.18; hiss(t, 420 * w, { f2: 1500 * w, v: .15 * v, a: .035, d: .12, q: 1.1 }); hiss(t + .07, 3200, { v: .035 * v, a: .02, d: .09 }); const f = (300 + rnd() * 130) * w; tone(t + .06, f, { f2: f * 1.9, v: .05 * v, d: .055 }); },
      treasure: (t, v) => {
        hush(t, 1, .45); [77, 81, 84, 89, 93].forEach((n, i) => { bell(t + i * .07, hz(n), (.075 + i * .006) * v, i === 4 ? .8 : .3); tine(t + i * .07, hz(n - 12), .09 * v); });
        for (let i = 0; i < 7; i++) { const f = 2600 + rnd() * 1700; tone(t + .3 + i * .05 + rnd() * .02, f, { type: 'triangle', v: .035 * v, d: .05 }); }
      },
      // Winter market
      dip: (t, v) => { hiss(t, 1700, { f2: 520, v: .11 * v, a: .02, d: .1 }); tone(t + .05, 430, { f2: 170, v: .13 * v, d: .08 }); },
      scoop: (t, v, o) => { // water runs off the net, then each fish plops on the pile, a step higher than the one before
        hiss(t, 620, { f2: 2300, v: .15 * v, a: .02, d: .14, q: 1 }); hiss(t + .05, 4300, { type: 'highpass', v: .035 * v, a: .02, d: .13 }); tone(t + .16, 780 + rnd() * 200, { f2: 1500, v: .03 * v, d: .05 });
        for (let i = 0; i < Math.min(5, o.n || 1); i++) { const f = hz(65 + penta(climb(o.far ? 'plop~' : 'plop', t, 14, 1.1))), at = t + .09 + i * .068; tone(at, f * .55, { f2: f, bend: .055, v: .25 * v, a: .004, d: .1 }); tone(at + .012, f * 2, { v: .04 * v, d: .045 }); hiss(at, 950, { v: .09 * v, d: .03 }); }
      },
      'grill-in': (t, v) => { const w = .9 + rnd() * .2; hiss(t, 7400 * w, { f2: 3900 * w, v: .2 * v, a: .004, d: .24, q: .6 }); tone(t, 165 * w, { f2: 92, v: .15 * v, d: .05 }); },
      grilled: (t, v) => { const f = hz(88 + pick([0, 3, 5])); tone(t, f, { v: .06 * v, d: .42 }); tone(t, f * 2.76, { v: .018 * v, d: .16 }); tone(t, f * 5.4, { v: .008 * v, d: .05 }); },
      gift: (t, v, o) => {
        const big = !!o.big, tears = big ? 11 : 6, len = big ? .24 : .13;
        for (let i = 0; i < tears; i++) { const w = i / tears; hiss(t + w * len + rnd() * .008, 1900 + w * 3400, { v: (.17 + .09 * w) * v, a: .002, d: .02, q: .8 }); } hiss(t, 2600, { f2: 5200, v: .08 * v, a: len * .6, d: .06 }); tone(t + len, 210, { f2: 110, v: .2 * v, d: .07 });
        const up = big ? [72, 77, 81, 84, 89, 93, 96] : [84, 89, 93]; if (big) { hush(t, 1.2, .4); tone(t + len, 98, { f2: 49, v: .34 * v, d: .3 }); }
        up.forEach((n, i) => { const at = t + len + .02 + i * .06; tine(at, hz(n), (big ? .1 : .085) * v); if (big && i > 2) bell(at, hz(n), .04 * v, .7); });
        for (let i = 0; i < (big ? 12 : 5); i++) tone(t + len + .16 + i * .045 + rnd() * .03, hz(96 + pick(PENTA)), { v: (big ? .028 : .024) * v, d: .16 });
      },
      bear: (t, v) => { throat(t, 112, 92, .24, .8 * v, 400, 300); throat(t + .36, 98, 158, .34, .9 * v, 330, 640); },          // "mrm, mrrh?"
      'bear-eat': (t, v) => { const w = .85 + rnd() * .3; for (const d of [0, .055]) { hiss(t + d, (d ? 1300 : 1900) * w, { v: .62 * v, d: .035, q: 1.3 }); hiss(t + d + .012, 3600 * w, { v: .2 * v, d: .022 }); } tone(t, 330 * w, { f2: 130, v: .24 * v, d: .06 }); },
      'bear-happy': (t, v) => { [[0, 53, .2], [.27, 57, .2], [.54, 60, .24], [.86, 58, .16], [1.08, 60, .5]].forEach(([d, n, l]) => { const f = hz(n); throat(t + d, f * .97, f, l, .3 * v, 330, 390); tone(t + d, f * .97, { f2: f, type: 'triangle', cut: 900, v: .13 * v, a: .05, d: l }); }); },
      sneak: (t, v) => { [[0, 57], [.21, 60], [.42, 58], [.63, 63], [1.05, 62], [1.26, 66]].forEach(([d, n], i) => pizz(t + d, hz(n), (.2 + i * .012) * v)); },   // on tiptoe
      'bear-raid': (t, v) => { pizz(t, hz(69), .24 * v); pizz(t + .1, hz(72), .24 * v); for (const d of [.24, .42, .6]) FX['bear-eat'](t + d, .85 * v); throat(t + .8, 150, 105, .2, .8 * v, 480, 340); },
      lights: (t, v) => { // waits for the hammer blows and the fanfare of 'build', then the whole tree rings
        const at = t + 1.15; hush(at, 1.5, .3);
        [[0, 72], [.1, 79], [.2, 77], [.3, 84], [.4, 81], [.5, 89], [.62, 86], [.74, 93]].forEach(([d, n], i) => { bell(at + d, hz(n), (.055 + i * .004) * v, .7); tine(at + d, hz(n - 12), .05 * v); });
        [77, 84, 89, 93, 96].forEach((n, i) => bell(at + .98 + i * .022, hz(n), .045 * v, 1.5)); for (const d of [0, .3, .62, .98, 1.13, 1.28]) jing(at + d, .1 * v);
      },
      ui: (t, v) => { tone(t, 700, { f2: 520, v: .16 * v, d: .05 }); hiss(t, 2400, { v: .06 * v, d: .015 }); },
      open: (t, v) => { tone(t, 430, { f2: 560, v: .15 * v, d: .06 }); tone(t + .06, 640, { f2: 760, v: .13 * v, d: .07 }); },
      close: (t, v) => { tone(t, 640, { f2: 560, v: .13 * v, d: .06 }); tone(t + .06, 430, { f2: 370, v: .14 * v, d: .07 }); },
      nope: (t, v) => { tone(t, 196, { type: 'triangle', v: .2 * v, d: .07, cut: 1200 }); tone(t + .09, 165, { type: 'triangle', v: .22 * v, d: .1, cut: 1100 }); }
    };

    // ---- music -------------------------------------------------------------------------------------------
    const mood = { harbor: 0, rush: false, grove: false, hollow: false, peak: false, cove: false };
    let playing = false, nextBar = 0, bar = 0, gbar = 0, hbar = 0, pbar = 0, cbar = 0, road = ROADS[0], lilt = [], turn = [], at = 5, restful = false;
    const pick = a => a[Math.floor(rnd() * a.length)];
    const newTune = () => { road = pick(ROADS); const a = pick(LILTS), b = pick(LILTS); lilt = [a, b, a, 'x..x..', a, b, pick(LILTS), 'x.....']; turn = Array.from({ length: 6 }, () => pick([-2, -1, -1, 1, 1, 2, 0])); };
    const low = () => { const key = KEYS[mood.harbor % 3]; return key.root - (key.set === MAJOR ? 3 : 0); };   // root of the minor key that shares the harbor's notes
    // In the hollow: plucked strings on tiptoe. The tune, then eight bars of holding one's breath.
    const tiptoe = t => {
      const g = hbar++ % 24, sung = g < 16, root = low(), eighth = 60 / (mood.rush ? 108 : 88) / 3, beat = i => t + i * eighth + (rnd() - .5) * .008, [a, b] = HOLLOW.bass[g % 16];
      pizz(beat(0), hz(root - 12 + a), .58, music); pizz(beat(0), hz(root + a), .25, music); if (sung || g % 2) { pizz(beat(3), hz(root - 12 + b), .42, music); pizz(beat(3), hz(root + b), .16, music); }
      if (sung) HOLLOW.tune[g].forEach((m, i) => { if (m === null) return; pizz(beat(i), hz(root + 12 + m), .44 * ACCENT[i], music); if (g > 7) tone(beat(i), hz(root + 24 + m), { v: .045 * ACCENT[i], d: .5, to: music }); });
      else if (g % 2) { const m = pick([0, 3, 7, 10]); pizz(beat(1), hz(root + 24 + m), .1, music); pizz(beat(2), hz(root + 24 + m + pick([-1, 2, 3])), .13, music); }
      if (g % 2) tone(beat(5), 1180, { v: .06, d: .03, to: music }); if (g % 4 === 3) tone(beat(4), 940, { v: .05, d: .03, to: music }); if (mood.rush) for (const i of [1, 2, 4, 5]) hiss(beat(i), 6400, { to: music, type: 'highpass', v: .03, a: .01, d: .03 });
      nextBar = t + eighth * 6;
    };
    // On the peak: a warm bass that breathes in, soft chords that hang in the steam, and one small bell for the tune. Then eight bars of just sitting there.
    const waltz = t => {
      const g = pbar++ % 24, sung = g < 16, key = KEYS[mood.harbor % 3], root = key.root + (key.set === MAJOR ? 5 : 3), eighth = 60 / (mood.rush ? 104 : 80) / 2, beat = i => t + i * eighth + (rnd() - .5) * .012, [b, ...chord] = COCOA.chord[COCOA.road[g % 16]];
      const bass = (i, m, v, len) => { tone(beat(i), hz(m), { to: music, type: 'triangle', cut: 420, v, a: .035, d: eighth * len }); tone(beat(i), hz(m), { to: music, v: v * .55, a: .03, d: eighth * len }); tone(beat(i), hz(m + 12), { to: music, v: v * .2, a: .04, d: eighth * len * .7 }); };
      bass(0, root - 12 + b, .2, 5); if (g % 2) bass(4, root - 12 + b + (b < 0 ? 7 : -5), .11, 2.4);
      chord.forEach((c, j) => { tone(beat(0) + .02 + j * .03, hz(root + c), { to: music, type: 'triangle', cut: 1100, v: .036, a: .28, d: eighth * 6.5, detune: j * 4 - 4 }); for (const i of [2, 4]) tine(beat(i) + j * .014, hz(root + c), i === 2 ? .024 : .018, music); });
      const ring = (i, m, v) => { const f = hz(root + 12 + m); tone(beat(i), f, { to: music, v, a: .004, d: 1.5 }); tone(beat(i), f * 2, { to: music, v: v * .24, d: .7 }); tone(beat(i), f * 4.02, { to: music, v: v * .1, d: .16 }); };
      if (sung) COCOA.tune[g].forEach((m, i) => { if (m === null) return; const v = .125 * [1, .7, .82, .7, .86, .7][i]; ring(i, m, v); if (g > 7) chime(beat(i) + .012, hz(root + 24 + m), v * .2); });
      else if (g % 2 === 0) { const a = pick(chord); ring(2, a, .065); if (rnd() < .6) ring(5, pick(chord), .05); }
      if (mood.rush) for (let i = 0; i < 6; i++) hiss(beat(i), 6400, { to: music, type: 'highpass', v: i % 2 ? .02 : .04, a: .012, d: .035 });
      nextBar = t + eighth * 6;
    };
    // In the cove: call and answer twice eight bars, then eight where the crew only stamps and the concertina catches its breath.
    const shanty = t => {
      const g = cbar++ % 24, sung = g < 16, key = KEYS[mood.harbor % 3], root = key.root + (key.set === MAJOR ? 2 : 7), tick = 60 / (mood.rush ? 122 : 98) / 3, beat = i => t + i * tick + (rnd() - .5) * .01, chord = SONG.chord[SONG.road[g % 16]], crew = g % 4 > 1;
      const stamp = (i, v) => { tone(beat(i), 104, { f2: 46, v: .27 * v, d: .13, to: music }); hiss(beat(i), 380, { type: 'lowpass', v: .2 * v, d: .05, to: music }); }, clap = (i, v) => { hiss(beat(i), 1500, { v: .2 * v, d: .045, q: .9, to: music }); hiss(beat(i) + .012, 2300, { v: .11 * v, d: .03, to: music }); };
      const bass = (i, m, v) => { tone(beat(i), hz(m), { to: music, type: 'triangle', cut: 480, v, a: .012, d: tick * 2.5 }); tone(beat(i), hz(m), { to: music, v: v * .5, a: .01, d: tick * 2 }); };
      stamp(0, 1); clap(3, .7); if (g % 4 === 3) stamp(5, .5); if (mood.rush) { clap(2, .3); clap(5, .36); } bass(0, root - 12 + chord[0], .19); bass(3, root - 12 + chord[0] + (chord[0] > 3 ? -5 : 7), .11);
      for (const i of [2, 5]) chord.forEach((c, j) => squeeze(beat(i) + j * .004, hz(root + (c > 9 ? c - 12 : c)), tick * .55, i === 2 ? .024 : .018, music));
      if (sung) SONG.tune[g].forEach((m, i, line) => {
        if (m === null) return; let hold = 1; while (i + hold < 6 && line[i + hold] === null) hold++; const v = [1, .7, .8, .92, .7, .76][i], len = tick * Math.min(hold, 4) * .92;
        if (crew) for (const [f, k] of [[hz(root + m), 1], [hz(root - 12 + m), .8]]) { tone(beat(i), f * .985, { f2: f, bend: .06, type: 'sawtooth', cut: 640, v: .14 * v * k, a: .035, d: len * 1.5, to: music }); tone(beat(i), f, { type: 'triangle', cut: 900, v: .1 * v * k, a: .03, d: len * 1.5, detune: 9, to: music }); }   // "hoo"
        else squeeze(beat(i), hz(root + 12 + m), len, .08 * v, music); if (g > 7) tine(beat(i), hz(root + 24 + m), .03 * v, music);
      });
      else if (g % 2 === 0) { const a = pick(chord), b = pick(chord); squeeze(beat(0), hz(root + 12 + a), tick * 2.6, .038, music); squeeze(beat(3), hz(root + 12 + b), tick * 2.6, .032, music); } else if (rnd() < .5) tine(beat(2), hz(root + 24 + pick(chord)), .05, music);
      nextBar = t + tick * 6;
    };
    const playBar = t => {
      if (mood.cove) return shanty(t);
      if (mood.peak) return waltz(t);
      if (mood.hollow) return tiptoe(t);
      const grove = mood.grove, g = gbar % 24, sung = grove && g < 16;      // at the market: its tune twice through, then eight free bars on the bells
      const n = (grove ? g : bar) % 8, key = KEYS[mood.harbor % 3], set = key.set, eighth = 60 / (mood.rush ? 112 : 92) / 3;
      if (grove) { if (!lilt.length) newTune(); if (g === 0) at = 5; } else if (n === 0 || !lilt.length) { if (bar % 16 === 0 || !lilt.length) newTune(); restful = !mood.rush && bar % 32 === 24; at = 3 + Math.floor(rnd() * 3); }
      const chord = set[grove ? MARKET.road[g % 16] : road[n]], beat = i => t + i * eighth + (rnd() - .5) * .007;
      const root = key.root + chord[0] - (chord[0] > 5 ? 24 : 12);
      // bass on the two strong beats, soft plucks between them
      const bass = (i, m, v) => { tone(beat(i), hz(m), { to: music, type: 'triangle', cut: 500, v, a: .008, d: eighth * 2.4 }); tone(beat(i), hz(m), { to: music, v: v * .6, a: .005, d: eighth * 2 }); };
      bass(0, root, .3); bass(3, root + (n % 2 ? 7 : 0), .2); if (mood.rush) bass(5, root + 7, .16);
      for (const i of mood.rush ? [1, 2, 4, 5] : [2, 5]) chord.forEach((c, j) => { if (j || i % 3 === 2) tine(beat(i) + j * .008, hz(key.root + (c > 11 ? c - 12 : c)), .042 * (i % 3 === 2 ? 1 : .6), music); });
      // melody: walks a five-note scale and lands on a chord note on strong beats
      if (grove || !restful) {
        const line = sung ? MARKET.tune[g] : lilt[n]; let k = 0;
        for (let i = 0; i < 6; i++) if (line[i] !== '.') {
          at = sung ? +line[i] : clamp(at + turn[(k++ + (bar % 16 > 7 ? n : 0)) % 6], 1, 9);
          let m = set.scale[at % 5] + 12 * Math.floor(at / 5);
          if (i % 3 === 0) { let best = 99, goal = m; for (const c of chord) for (const o of [-12, 0, 12, 24]) { const d = Math.abs(c + o - m); if (d < best) { best = d; goal = c + o; } } m = goal; }
          if (n === 7 && i === 0 && !grove) m = 12;
          if (grove) { chime(beat(i), hz(key.root + 24 + m), .1 * ACCENT[i]); if (i === 0) wood(beat(i), hz(key.root + 12 + m), .05, music); continue; }
          wood(beat(i), hz(key.root + 12 + m), .15 * ACCENT[i], music);
          if (mood.rush && i % 3 === 0) wood(beat(i), hz(key.root + 24 + m), .05, music);
        }
      }
      if (grove) { jing(beat(0), .13, music); jing(beat(3), .1, music); for (const i of mood.rush ? [1, 2, 4, 5] : [2, 5]) jing(beat(i), .055, music); gbar++; nextBar = t + eighth * 6; return; }
      // a brushed shaker; busier in a rush
      for (let i = 0; i < 6; i++) if (mood.rush || i % 3 === 2) hiss(beat(i), 6400, { to: music, type: 'highpass', v: (mood.rush ? .06 : .022) * ACCENT[i], a: .012, d: .035 });
      bar++; nextBar = t + eighth * 6;
    };
    const chime = (t, f, v) => { tone(t, f, { v, d: 1.1, to: music }); tone(t, f * 2.76, { v: v * .22, d: .4, to: music }); tone(t, f * 5.4, { v: v * .08, d: .09, to: music }); }; // little brass bell
    const tick = (now, ahead = .35) => {
      if (herd.on) { if (herd.next < now) herd.next = now + .02; while (herd.next < now + ahead) { stride(herd.next, herd.n++); herd.next += .38; } }
      if (!playing) return; if (nextBar < now) nextBar = now + .05; while (nextBar < now + ahead) playBar(nextBar);
    };

    // ---- the door ------------------------------------------------------------------------------------------
    const last = {}; let recent = [];
    const play = (name, o = {}, t = ctx.currentTime) => {
      if (name === 'saw') { blade.gain.setTargetAtTime(clamp(o.vol || 0, 0, 1) * .27, t, o.vol ? .06 : .12); return; }
      if (name === 'sizzle') { if (!fire) { if (!o.vol) return; fry(); } fire.gain.setTargetAtTime(clamp(o.vol || 0, 0, 1) * .21, t, o.vol ? .15 : .25); return; }
      if (name === 'mood') { mood.harbor = o.harbor || 0; mood.rush = !!o.rush; if (o.grove && !mood.grove) gbar = 0; mood.grove = !!o.grove; if (o.hollow && !mood.hollow) hbar = 0; mood.hollow = !!o.hollow; if (o.peak && !mood.peak) pbar = 0; mood.peak = !!o.peak; if (o.cove && !mood.cove) cbar = 0; mood.cove = !!o.cove; return; }
      if (name === 'falls') return falls(t, o.vol);
      if (name === 'churn') return churn(t, o.vol);
      if (name === 'gallop') return gallop(t, o.vol);
      if (name === 'cable') return cable(t, o.vol);
      if (name === 'gurgle') return gurgle(t, o.vol);
      if (name === 'wind') return wind(t, o.vol);
      if (name === 'rope') return rope(t, o.vol, o.k);
      if (name === 'roll') return roll(t, o.vol, o.k);
      if (name === 'whirr') return whirr(t, o.vol, o.k);
      if (o.vol === 0) return;                                         // too far off to hear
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
  const held = { mood: null, saw: null, sizzle: null, falls: null, churn: null, gallop: null, cable: null, gurgle: null, wind: null, rope: null, roll: null, whirr: null };   // remembered until the first tap

  const wake = () => { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden) ctx.resume().catch(() => {}); };
  const unlock = () => {
    if (dead) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { dead = true; return; }
      try { ctx = new AC({ latencyHint: 'interactive' }); eng = makeEngine(ctx); } catch (e) { dead = true; ctx = eng = null; return; }
      eng.sound(prefs.sound); eng.music(prefs.music);
      for (const k in held) if (held[k]) eng.play(k, held[k]);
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
