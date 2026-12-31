/* Fat Fish Fjord: the game itself. No drawing, no DOM: other scripts read sim.state and the events that step() returns. */
{
  const FJ = window.FJ, C = FJ.CFG, FISH = FJ.FISH;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const turn = (from, to, k) => {
    let d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    return from + d * k;
  };

  FJ.createSim = (saved, now = Date.now()) => {
    let nextId = 1, ev = []; // ev collects events until the next step() hands them over
    const emit = (type, more) => ev.push({ type, ...more });

    const R0 = C.river.trawl, P = C.peak, Q = P.quarry, V = C.cove;
    const rockField = () => {
      const a = [];
      for (let i = 0; i < Q.cols; i++) for (let j = 0; j < Q.rows; j++) a.push({ id: 9000 + i * 10 + j, x: Q.x + i * Q.gap, z: Q.z + j * Q.gap + (i % 2 ? 0.35 : -0.1), r: Q.r, col: i, rich: (i * 7 + j * 3) % 5 === 0, hp: 1, max: 0, gone: 0, hurt: 9 }); // max 0: hp is set when the harbor is known
      return a;
    };
    const zone = o => o.x > 100 ? 2 : o.x > 50 ? 1 : 0; // 0 harbor, 1 Cocoa Peak, 2 Giant Cove
    const atPeak = o => zone(o) === 1, atCove = o => zone(o) === 2;
    const fresh = () => ({
      time: 0,
      cash: 0,               // in the player's pocket
      earned: 0,             // lifetime
      harbor: 0,             // 0,1,2,3… theme = harbor % 3
      built: {},             // id -> true
      paid: {},              // id -> cash poured in so far
      skills: { boots: 0, arms: 0, pick: 0, net: 0, pack: 0, haggle: 0 },
      cashPile: C.cash.map(() => 0), // cash lying on each cash pad
      player: { x: 1.2, z: 2.6, heading: 0, speed: 0, moving: false, towing: 0, straining: false, carry: [],
                wading: false, swing: 0, target: 0, toss: 0, // toss: 1..0 while flying out of the hollow, butted by the moose
                push: false, // push: leaning on a giant that slides along the logs
                scoop: 0 }, // scoop: 0 = net at rest, else 0..1 through one dip in the lagoon (fish come up at 0.5)
      // swing: 0 = pick at rest, else 0..1 through one blow at block `target` (it lands at 0.5)
      helpers: [],           // {id, role:'porter'|'hauler'|'breaker'|'netter'|'cook'|'breaker2'|'forager'|'barista'|'plumber'|'miner'|'ox', x, z, heading, moving, towing, carry:[], swing, target, scoop}
      fish: [],              // {id, kind, state:'leap'|'beached'|'towed'|'queued'|'cutting', x, y, z, heading, t, left, by}
      ice: [],               // blocks: {id, size:'small'|'big'|'giant', x, z, r, hp, max, fish:[kinds], loot, turn, hurt} hurt: seconds since the last blow
      tray: [],              // kinds, bottom to top
      school: 40,            // small fish in the lagoon right now, up to CFG.grove.lagoon.max
      trawl: { on: false, x: R0.rack.x, z: R0.rack.z + 0.4, heading: 0, load: 0 }, // the drag net; load = fish in it, on = the otter pulls it
      swarm: 60,             // fish in the river for the drag net, up to CFG.river.trawl.swarm
      bales: [],             // kinds lying in the crate on the river bank
      patches: C.hollow.patches.map(p => ({ x: p.x, z: p.z, n: C.hollow.perPatch, t: 0 })), // mushrooms standing in each patch
      moose: null,           // {x, z, heading, moving, state:'walk'|'look'|'chase'|'smug'|'back', t, see: 0..1 how sure it is of having seen the otter}
      grill: { raw: [], done: [], t: 0 }, // kinds waiting on the grill, kinds ready on the board, 0..1 through the one being cooked
      gifts: [],             // presents to pick up: {id, x, z, big, look, age}
      bear: null,            // {x, z, heading, moving, state:'come'|'wait'|'happy'|'raid'|'leave', want, got, t}
      ride: null,            // {line:'gondola'|'balloon', to:'top'|'cove'|'home', t: 0..1} while the otter travels; it changes place at 0.5
      board: 0, boardLine: '', // 0..1 while it stands on a platform and is about to leave, and with which line
      giant: null,           // {id, kind, state:'come'|'wait'|'hauled'|'track'|'head', x, z0 its north end, len, r, cut metres gone, t seconds in this state, by:'player'|'winch',
                             //  mood:'calm'|'warn'|'fight', moodT, tension 0..1, rope metres, value: what all of it will bring at normal heat, paid, slices left, n total}
      nextGiant: 1.5,        // seconds until one comes
      heat: 0,               // 0..1 how hot the ring runs: rises while a giant is pushed without a pause
      slices: [],            // in the air: {id, x0, z0, tx, tz, t 0..1, amount, kind}
      dam: P.ports.map((p, i) => ({ x: p.x, z: p.z, pressure: 0.9 - i * 0.25, full: 0, leak: 0 })), // full: seconds at full pressure; leak: seconds the puddle stays
      hose: { x: P.hose.x, z: P.hose.z, heading: -1.2, held: false, plug: -1, flow: 0 }, // the loose end; plug = port it sits in
      kettle: 0,             // cocoa in the pump, up to CFG.peak.pump.cap
      brew: 0,               // 0..1 through the jug being filled
      jugs: [],              // kinds standing on the mat beside the pump
      rocks: rockField(),    // {id, x, z, r, col, rich, hp, max, gone: seconds until it is back, hurt}
      gems: [],              // amber lying about: {id, x, z, age}
      stock: [[], [], [], [], []], // kinds lying on each counter
      lines: [[], [], [], [], []], // customers: {id, want, got, state:'come'|'wait'|'leave', x, z, look, mood, wait}
      rush: 0,               // seconds left of a hungry rush
      nextRush: 60,
      offline: 0,            // cash earned while away, shown once
      stats: { fish: 0, slabs: 0, served: 0, gold: 0, ice: 0, scooped: 0, gifts: 0, bears: 0, grilled: 0, giants: 0, bales: 0, shrooms: 0, caught: 0, rides: 0, cocoa: 0, rocks: 0, amber: 0, landed: 0, slices: 0 }
    });

    const s = fresh();
    let leapT = 1.2, sawT = 0, pickT = 0, dropT = 0, serveT = [0, 0, 0, 0, 0], cashierT = 0, payTick = 0, fullT = 0, hookT = 0, paying = false, goal = '', rawT = 0, richT = 0, iceT = 0, bankT = 0, giantT = 0, giftT = 0, bearT = 0, netAcc = 0, rackT = 0, shroomT = 0, tossFrom = null, boardFree = true, hoseFree = true, hoseT = 0;
    let rate = 0, soldWindow = 0, windowT = 0; // cash per second, for earnings while away

    const cost = b => Math.round(b.cost * Math.pow(FJ.COST_PER_HARBOR, s.harbor));
    const visible = b => !s.built[b.id] && b.after.every(id => s.built[id]);
    const pads = () => FJ.BUILDS.filter(visible).map(b => ({ ...b, cost: cost(b), paid: s.paid[b.id] || 0 }));
    const skillCost = id => { const k = FJ.SKILLS.find(k => k.id === id); return Math.round(k.base * Math.pow(k.grow, s.skills[id])); };
    const capacity = () => C.player.cap + s.skills.pack * 3;
    const walkSpeed = () => C.player.speed * (1 + s.skills.boots * 0.08);
    const towShare = w => clamp(C.player.tow * (s.built.sled ? 1.65 : 1) * (1 + s.skills.arms * 0.13) / Math.pow(w, 0.8), 0.16, 0.95);
    const priceOf = kind => FISH[kind].price * (s.built.smoke ? 2 : 1) * (1 + s.skills.haggle * 0.15) * Math.pow(FJ.PRICE_PER_HARBOR, s.harbor) * (s.rush > 0 ? C.rushMult : 1);
    const cutTime = () => C.cutTime / (s.built.saw2 ? 2 : 1) / (s.built.glacier ? 1.4 : 1);
    const pickPower = () => 1 + s.skills.pick * 0.35; // damage per blow
    const netPower = () => 1 + s.skills.net * 0.4;   // fish per dip
    const R = C.river, G = C.grove, L = G.lagoon;
    const H = C.hollow, M = H.moose, T0 = R.trawl;
    const minX = () => s.built.hollow ? H.x0 : s.built.grove ? G.x0 : s.built.yard ? C.westX0 : C.yard.x0;

    // Solid boxes: [cx, cz, half width, half depth, slip]. With slip, walking straight into one slides the player round it.
    const solids = () => {
      const a = [
        [C.saw.x, C.saw.z, C.saw.w / 2, C.saw.d / 2, 1],
        [C.counters[0].x, C.counters[0].z, C.counters[0].w / 2, 0.45]
      ];
      if (s.built.counter2) a.push([C.counters[1].x, C.counters[1].z, C.counters[1].w / 2, 0.45]);
      if (s.built.smoke) a.push([-12.5, 2.4, 1.7, 1.4, 1]);
      if (s.built.grove) a.push([C.counters[2].x, C.counters[2].z, C.counters[2].w / 2, 0.45]);
      if (s.built.hollow) a.push([H.x1, (H.gateZ + C.yard.z1) / 2, 0.5, (C.yard.z1 - H.gateZ) / 2, 1]); // the rocks beside the gate
      if (s.built.grill) a.push([G.grill.x, G.grill.z, G.grill.w / 2, G.grill.d / 2, 1]);
      return a;
    };
    // Which way round: the way one leans, or the nearer end when walking straight at it. Once chosen it holds until one steers clearly the other way.
    let slipSide = 0, slipAt = -1;
    const side = (across, along, off) => {
      const k = Math.abs(across) / (Math.abs(along) || 1e-9);
      if (s.time - slipAt > 0.4) slipSide = Math.sign(k > 0.15 ? across : off || 1); else if (k > 0.4) slipSide = Math.sign(across);
      slipAt = s.time; return k < 0.4 ? slipSide : 0;
    };
    // The peak has walls of its own: the dam, the fences, two tills, the pump, and in the quarry every rock that still stands.
    const collidePeak = (o, r, go) => {
      const boxes = [[C.counters[3].x, C.counters[3].z, C.counters[3].w / 2, 0.45], [P.pump.x, P.pump.z, P.pump.w / 2, P.pump.d / 2, 1]];
      if (s.built.till2) boxes.push([C.counters[4].x, C.counters[4].z, C.counters[4].w / 2, 0.45]);
      boxes.forEach(b => pushOut(o, r, go, b));
      if (s.built.quarry && (o === s.player || o.role === 'miner') && o.x > P.x1) for (const k of s.rocks) if (!k.gone) {
        const dx = o.x - k.x, dz = o.z - k.z, d = Math.hypot(dx, dz) || 1, gap = k.r + r - d; if (gap > 0) { o.x += dx / d * gap; o.z += dz / d * gap; }
      }
      o.x = clamp(o.x, P.x0 + 0.35 + r, (s.built.quarry ? Q.x1 : P.x1) - r); o.z = clamp(o.z, P.z0 + r, P.z1 - r);
    };
    const collideCove = (o, r, go) => {
      const T = V.track, g = s.giant;
      if (o.role !== 'ox') {
        pushOut(o, r, go, [T.x, T.ring, V.ringHalf, 0.45, 1]);
        if (s.built.winch) pushOut(o, r, go, [V.winch.x, V.winch.z, 0.75, 0.75, 1]);
        if (g && g.state !== 'head' && g.x < V.shore + 1.5) {
          const a = Math.max(g.z0 + g.cut, T.ring), b = g.z0 + g.len; // no slipping round it from behind: that is where one pushes
          pushOut(o, r, go, [g.x, (a + b) / 2, g.r, (b - a) / 2, o.z < b]);
        }
      }
      o.x = clamp(o.x, V.x0 + r, V.x1 - r); o.z = clamp(o.z, V.z0 + r, V.z1 - r);
    };
    const pushOut = (o, r, go, [cx, cz, hw, hd, slip]) => {
      const dx = o.x - cx, dz = o.z - cz, px = hw + r - Math.abs(dx), pz = hd + r - Math.abs(dz);
      if (px <= 0 || pz <= 0) return;
      if (px < pz) { o.x += Math.sign(dx || 1) * px; if (slip && go && (go.x || go.z)) o.z += side(go.z, go.x, dz) * Math.abs(go.x) * 0.7; }
      else { o.z += Math.sign(dz || 1) * pz; if (slip && go && (go.x || go.z)) o.x += side(go.x, go.z, dx) * Math.abs(go.z) * 0.7; }
    };
    const collide = (o, r, go) => { // go: this step's walk {x, z}, for the player only
      if (atPeak(o)) return collidePeak(o, r, go);
      if (atCove(o)) return collideCove(o, r, go);
      for (const b of solids()) pushOut(o, r, go, b);
      if (s.built.grove) { const dx = o.x - G.tree.x, dz = o.z - G.tree.z, d = Math.hypot(dx, dz) || 1, gap = G.tree.r + r - d; if (gap > 0) { o.x += dx / d * gap; o.z += dz / d * gap; } }
      o.x = clamp(o.x, minX() + r, C.yard.x1 - r);
      o.z = clamp(o.z, C.yard.z0 + r, southEdge(o, r));
    };
    // How far south one may go. With the river open, the part between the glacier mouth and the sea reaches into the water.
    const southEdge = (o, r) => {
      const wall = C.yard.z1 - r;
      if (!s.built.ice) return wall;
      if (o.z > wall && o.x < R.x0 + r) { if (o.z - wall < R.x0 + r - o.x) return wall; o.x = R.x0 + r; }
      return R.z1 - r;
    };

    const spawnFish = slot => {
      let kind = 'salmon';
      const r = Math.random();
      if (s.built.glacier && r < 0.5) kind = 'glacier'; else if (s.built.tuna && r < 0.75) kind = 'tuna';
      if (s.stats.fish > 2 && Math.random() < C.goldChance) { kind = 'gold'; emit('gold', { x: slot.x, z: slot.z }); }
      const f = { id: nextId++, kind, state: 'leap', x: C.shoreX + 5, y: -1, z: slot.z, heading: -Math.PI / 2, t: 0, left: FISH[kind].slabs, by: 0, slot };
      s.fish.push(f); emit('leap', { x: f.x, z: f.z, kind });
    };

    const towStep = (who, f, hold) => {
      const L = FISH[f.kind].len / 2 + 0.9;
      let dx = f.x - who.x, dz = f.z - who.z, d = Math.hypot(dx, dz) || 1;
      if (d > L) { f.x = who.x + dx / d * L; f.z = who.z + dz / d * L; }
      f.x = clamp(f.x, minX() + 0.6, C.yard.x1 + 0.6); f.z = clamp(f.z, C.yard.z0 + 0.8, southEdge(f, 0.2));
      f.heading = turn(f.heading, Math.atan2(who.x - f.x, who.z - f.z), hold);
      f.y = 0;
    };

    // Give a hauled fish to the saw. True when the saw or its queue took it.
    const noseGap = f => { const L = FISH[f.kind].len / 2; return Math.hypot(f.x + Math.sin(f.heading) * L - C.saw.x, f.z + Math.cos(f.heading) * L - C.saw.z); };
    const offerToSaw = f => {
      if (Math.min(noseGap(f), dist(f, C.saw)) > C.saw.r) return false;
      if (!s.fish.some(o => o.state === 'cutting')) { f.state = 'cutting'; f.t = 0; f.by = 0; sawT = -0.35; emit('saw-start', { x: C.saw.x, z: C.saw.z, kind: f.kind }); return true; }
      const used = s.fish.filter(o => o.state === 'queued').map(o => o.q);
      const q = [0, 1].find(i => !used.includes(i));
      if (q === undefined) return false;
      f.state = 'queued'; f.q = q; f.by = 0; emit('queued', { x: f.x, z: f.z }); return true;
    };

    const trayCap = () => s.built.store ? C.store.cap : C.tray.cap;
    const stepFish = dt => {
      // A landing is taken while a fish is flying to it or lying on it.
      const free = C.landings.filter(l => !s.fish.some(f => f.slot === l && (f.state === 'leap' || f.state === 'beached')));
      leapT -= dt * (s.built.tuna ? 1.35 : 1) * (s.built.glacier ? 1.25 : 1);
      if (leapT <= 0 && free.length) { spawnFish(s.stats.fish ? free[Math.floor(Math.random() * free.length)] : C.landings[1]); s.stats.fish++; leapT = C.leapEvery; }

      for (const f of s.fish) {
        if (f.state === 'leap') {
          f.t = Math.min(1, f.t + dt / 1.15);
          const from = f.from || { x: C.shoreX + 5, z: f.slot.z }; // from the sea, or out of a broken ice block
          f.x = from.x + (f.slot.x - from.x) * f.t; f.z = from.z + (f.slot.z - from.z) * f.t; f.y = Math.sin(Math.PI * Math.min(1, f.t * 1.02)) * 3.4 - (1 - f.t);
          if (f.t >= 1) { f.state = 'beached'; f.y = 0; f.t = 0; emit('land', { x: f.x, z: f.z, kind: f.kind }); }
        } else if (f.state === 'queued') {
          const q = C.sawQueue[f.q], k = Math.min(1, dt * 6);
          f.x += (q.x - f.x) * k; f.z += (q.z - f.z) * k; f.heading = turn(f.heading, -Math.PI / 2, k);
        } else if (f.state === 'cutting') {
          // The fish slides west into the blade as slabs come off its nose.
          const total = FISH[f.kind].slabs, len = FISH[f.kind].len, k = Math.min(1, dt * 8);
          const goalX = C.saw.x + 0.35 + len * (f.left / total) - len / 2;
          f.x += (goalX - f.x) * k; f.z += (C.saw.z - f.z) * k; f.heading = turn(f.heading, -Math.PI / 2, k); f.y += (0.75 - f.y) * k;
          if (s.tray.length < trayCap()) sawT += dt;
          while (sawT >= cutTime() && f.left > 0) {
            sawT -= cutTime(); f.left--; s.tray.push(f.kind); s.stats.slabs++; emit('slab', { x: C.tray.x, z: C.tray.z, kind: f.kind });
          }
          f.t = 1 - f.left / total;
        }
      }
      const done = s.fish.find(f => f.state === 'cutting' && f.left <= 0);
      if (done) {
        if (done.kind === 'gold') s.stats.gold++;
        s.fish.splice(s.fish.indexOf(done), 1); emit('saw-done', { x: C.saw.x, z: C.saw.z, kind: done.kind });
        const q = s.fish.filter(f => f.state === 'queued').sort((a, b) => a.q - b.q);
        if (q[0]) { q[0].state = 'cutting'; q[0].t = 0; sawT = -0.35; emit('saw-start', { x: C.saw.x, z: C.saw.z, kind: q[0].kind }); if (q[1]) q[1].q = 0; }
      }
    };

    // ---- Ice river ----
    const tier = () => s.built.glacier ? 2 : s.built.tuna ? 1 : 0;
    const addBlock = (x, size) => {
      const T = tier(), any = Math.random;
      size = size || (any() < 0.38 ? 'big' : 'small');
      // Ice holds better fish than the shore does at the same stage.
      const fish = size === 'giant' ? [T === 2 ? 'glacier' : 'tuna', T ? 'glacier' : 'tuna', any() < 0.35 ? 'gold' : T === 2 ? 'glacier' : 'tuna'] : size === 'small' ? [T === 0 ? (any() < 0.45 ? 'tuna' : 'salmon') : T === 1 ? 'tuna' : any() < 0.5 ? 'glacier' : 'tuna']
        : [T === 2 ? 'glacier' : 'tuna', T === 0 ? 'salmon' : T === 1 ? (any() < 0.4 ? 'glacier' : 'tuna') : 'glacier'];
      if (any() < 0.1) fish[0] = 'gold';
      const k = R[size], hp = size === 'giant' ? k.hp * (1 + 0.35 * s.harbor) : k.hp;
      s.ice.push({ id: nextId++, size, x, z: R.z0 + 1.5 + any() * (R.z1 - R.z0 - 2.9), r: k.r, hp, max: hp, fish, loot: any() < (size === 'giant' ? 1 : size === 'big' ? 0.65 : 0.12), turn: any() * 6.28, hurt: 9 });
    };
    const bankFish = () => s.fish.reduce((n, f) => n + (f.from && (f.state === 'leap' || f.state === 'beached') ? 1 : 0), 0);
    const strike = (b, power, helper) => {
      b.hp -= power; b.hurt = 0;
      if (b.hp > 0.001) return emit('chip', { x: b.x, z: b.z, id: b.id, size: b.size, k: b.hp / b.max, helper });
      s.ice.splice(s.ice.indexOf(b), 1); s.stats.ice++; if (b.size === 'giant') s.stats.giants++;
      emit('shatter', { x: b.x, z: b.z, id: b.id, size: b.size, fish: b.fish, helper });
      b.fish.forEach((kind, i) => {
        const taken = l => s.fish.some(f => f.slot === l && (f.state === 'leap' || f.state === 'beached'));
        const open = R.bank.filter(l => !taken(l)).sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0];
        const slot = open || { x: clamp(b.x + (Math.random() - 0.5) * 3, -1.6, 3.6), z: 9.3 };
        if (kind === 'gold') emit('gold', { x: b.x, z: b.z });
        s.stats.fish++;
        s.fish.push({ id: nextId++, kind, state: 'leap', x: b.x, y: 0, z: b.z, heading: -Math.PI / 2, t: -i * 0.12, left: FISH[kind].slabs, by: 0, slot, from: { x: b.x, z: b.z } });
      });
      if (b.loot) {
        const amount = Math.round((b.size === 'giant' ? 60 : 18) * priceOf(['salmon', 'tuna', 'glacier'][tier()]));
        s.cash += amount; s.earned += amount; emit('treasure', { x: b.x, z: b.z, amount });
      }
    };
    // One swing of a pick at the nearest block in reach, for the player and the ice breaker alike.
    const swingAt = (who, reach, power, dt, helper, list = s.ice, hit = strike) => {
      const b = list.filter(b => dist(b, who) - b.r < reach).sort((a, c) => dist(a, who) - a.r - dist(c, who) + c.r)[0];
      if (!b) { who.swing = 0; who.target = 0; return null; }
      const was = who.swing; who.target = b.id; who.swing = was + dt / R.swing;
      if (!who.moving) who.heading = turn(who.heading, Math.atan2(b.x - who.x, b.z - who.z), Math.min(1, dt * 12));
      if (was < 0.5 && who.swing >= 0.5) hit(b, power, helper);
      if (who.swing >= 1) who.swing = 0.001;
      return b;
    };
    const stepIce = dt => {
      const p = s.player;
      p.wading = s.built.ice && p.z > R.z0;
      const away = atPeak(p); // up there the pick is for rocks, see stepPeak
      if (!s.built.ice) { if (!away) p.swing = 0; return; }
      if (iceT === 0 && !s.ice.length) { addBlock(-3.4, 'small'); addBlock(0.4, 'big'); addBlock(4.4, 'small'); } // the river opens with something to smash
      iceT += dt;
      if (iceT > R.every && s.ice.filter(b => b.size !== 'giant').length < R.max) { iceT = 0.001; addBlock(R.x0 - 2.2); }
      // Now and then a giant one, while the otter is not away at the market.
      if ((s.built.porter || s.harbor) && p.x > C.westX0 && !away && !s.ice.some(b => b.size === 'giant')) giantT += dt;
      if (giantT > (s.stats.giants ? R.giant.every : R.giant.first)) { giantT = 0; addBlock(R.x0 - 2.6, 'giant'); const b = s.ice[s.ice.length - 1]; emit('giant', { x: b.x, z: b.z, id: b.id }); }
      for (const b of s.ice) { b.x += R.flow * dt * (b.size === 'giant' ? 0.6 : b.size === 'big' ? 0.8 : 1); b.hurt += dt; b.turn += dt * 0.12; }
      for (let i = 0; i < s.ice.length; i++) for (let j = i + 1; j < s.ice.length; j++) {
        const a = s.ice[i], b = s.ice[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, gap = a.r + b.r + 0.1 - d;
        if (gap > 0) { const m = gap / d * Math.min(0.5, dt * 5); a.x -= dx * m; a.z -= dz * m; b.x += dx * m; b.z += dz * m; }
      }
      for (const b of s.ice) { // blocks are solid but give way a little when leaned on
        const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 1, gap = b.r + C.player.r - d;
        if (gap > 0) { p.x += dx / d * gap * 0.8; p.z += dz / d * gap * 0.8; b.x -= dx / d * gap * 0.2; b.z -= dz / d * gap * 0.2; collide(p, C.player.r); }
        b.z = clamp(b.z, R.z0 + b.r * 0.8, R.z1 - b.r * 0.5);
        if (s.built.boom) b.x = Math.min(b.x, R.boom - b.r);
      }
      s.ice = s.ice.filter(b => { // over the edge
        if (b.x < R.falls) return true;
        emit('ice-fall', { x: b.x, z: b.z, id: b.id, size: b.size }); return false;
      });

      bankT -= dt;
      const room = bankFish() < 6;
      if (away) return;
      if (p.towing || s.trawl.on || !room) {
        p.swing = 0; p.target = 0;
        if (!room && !p.towing && !s.trawl.on && bankT <= 0 && s.ice.some(b => dist(b, p) - b.r < 1)) { bankT = 3; emit('bank-full', { x: p.x, z: p.z }); }
      } else swingAt(p, 0.95, pickPower(), dt, false);
    };

    // ---- Winter market ----
    const inLagoon = (o, more = 0) => { const dx = (o.x - L.x) / (L.rx + more), dz = (o.z - L.z) / (L.rz + more); return dx * dx + dz * dz < 1; };
    const marketPrice = () => s.built.grove ? G.price * (s.built.lights ? G.lights : 1) : 1;
    const dropGift = (at, big) => { const g = { id: nextId++, x: at.x, z: at.z, big: !!big, look: Math.floor(Math.random() * 1000), age: 0 }; s.gifts.push(g); emit('gift-drop', { x: g.x, z: g.z, big: g.big, id: g.id }); };
    // One dip of a net. Answers how many fish came up in this step.
    const dip = (who, power, room, dt) => {
      const was = who.scoop; who.scoop = was + dt / L.scoop;
      let n = 0;
      if (was < 0.5 && who.scoop >= 0.5) { netAcc += power; n = Math.min(Math.floor(netAcc), room, Math.floor(s.school)); netAcc = Math.min(1, netAcc - Math.floor(netAcc)); s.school -= n; }
      if (who.scoop >= 1) who.scoop = 0.001;
      return n;
    };
    const stepMarket = dt => {
      const p = s.player;
      if (!s.built.grove) return;
      s.school = Math.min(L.max, s.school + L.regrow * dt);
      const wet = inLagoon(p); if (wet) p.wading = true;

      // Scooping, for the player: by itself in or right beside the lagoon, while there is room on the back.
      if (inLagoon(p, 0.7) && !p.towing && !p.toss && p.carry.length < capacity() && s.school >= 1) {
        const n = dip(p, netPower(), capacity() - p.carry.length, dt);
        if (n) { for (let i = 0; i < n; i++) p.carry.push('herring'); s.stats.scooped += n; emit('scoop', { x: p.x, z: p.z, n, total: p.carry.length }); }
      } else {
        p.scoop = 0;
        if (wet && !p.towing && p.carry.length >= capacity() && fullT <= 0) { fullT = 4; emit('full', { x: p.x, z: p.z }); }
      }

      // The grill: raw fish off the back on one side, hot ones on to it on the other. It cooks one after the other.
      if (s.built.grill) {
        const g = s.grill, Q = G.grill; rawT -= dt;
        if (rawT <= 0 && dist(p, Q.in) < Q.in.r + 0.3 && g.raw.length < Q.cap) {
          const i = p.carry.findLastIndex(isRaw);
          if (i >= 0) { const kind = p.carry.splice(i, 1)[0]; g.raw.push(kind); rawT = 0.06; emit('grill-in', { x: Q.in.x, z: Q.in.z, kind }); }
        }
        if (rawT <= 0 && dist(p, Q.out) < Q.out.r + 0.3 && g.done.length) {
          if (p.carry.length < capacity()) { p.carry.push(g.done.pop()); rawT = 0.06; emit('pickup', { x: p.x, z: p.z, n: p.carry.length }); }
          else if (fullT <= 0) { fullT = 2.5; emit('full', { x: p.x, z: p.z }); }
        }
        if (g.raw.length && g.done.length < Q.cap) {
          g.t += dt / Q.time;
          if (g.t >= 1) { g.t = 0; const kind = 'g-' + g.raw.shift(); g.done.push(kind); s.stats.grilled++; emit('grilled', { x: Q.out.x, z: Q.out.z, kind }); }
        }
      }

      // Presents.
      if (giftT === 0 && !s.gifts.length) { dropGift(G.gifts[0]); dropGift(G.gifts[2]); }
      giftT += dt;
      if (giftT > G.giftEvery) {
        giftT = 0.001;
        const free = G.gifts.filter(l => !s.gifts.some(g => g.x === l.x && g.z === l.z) && dist(l, p) > 2.5);
        if (free.length && s.gifts.filter(g => !g.big).length < G.giftMax) dropGift(free[Math.floor(Math.random() * free.length)]);
      }
      for (const g of s.gifts) g.age += dt;
      const g = s.gifts.find(g => g.age > (g.big ? 1.8 : 0.6) && dist(g, p) < (g.big ? 1.3 : 0.95));
      if (g) {
        const amount = Math.round((g.big ? 40 : 8) * priceOf('herring'));
        s.gifts.splice(s.gifts.indexOf(g), 1); s.stats.gifts++; s.cash += amount; s.earned += amount;
        emit('gift', { x: g.x, z: g.z, big: g.big, amount, id: g.id });
      }

      // The hungry bear comes only while someone is around to feed it.
      const b = s.bear, B = G.bear;
      if (!b) {
        if (p.x < C.westX0 + 1) bearT += dt;
        if (bearT > (s.stats.bears ? B.every : B.every * 0.4)) { bearT = 0; s.bear = { x: B.from.x, z: B.from.z, heading: 0, moving: true, state: 'come', want: 3 + Math.floor(Math.random() * 4), got: 0, t: 0, give: 0 }; emit('bear', { x: B.from.x, z: B.from.z }); }
        return;
      }
      b.t += dt; b.give -= dt;
      const go = (x, z, speed, stop = 0.15) => {
        const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d <= stop) { b.moving = false; return true; }
        b.moving = true; b.heading = turn(b.heading, Math.atan2(dx, dz), Math.min(1, dt * 5)); const m = Math.min(d, speed * dt); b.x += dx / d * m; b.z += dz / d * m; return false;
      };
      const next = state => { b.state = state; b.t = 0; };
      if (b.state === 'come') { if (go(B.wait.x, B.wait.z, B.speed)) next('wait'); }
      else if (b.state === 'wait') {
        b.moving = false; b.heading = turn(b.heading, Math.atan2(p.x - b.x, p.z - b.z), Math.min(1, dt * 4));
        if (dist(p, b) < B.reach && p.carry.length && b.give <= 0) { b.give = 0.16; b.got++; emit('bear-eat', { x: b.x, z: b.z, kind: p.carry.pop(), left: b.want - b.got }); }
        if (b.got >= b.want) { next('happy'); s.stats.bears++; emit('bear-happy', { x: b.x, z: b.z }); dropGift({ x: b.x + 1.9, z: b.z + 1.1 }, true); }
        else if (b.t > B.patience) next(s.stock[2].length ? 'raid' : 'leave');
      } else if (b.state === 'happy') { b.moving = false; if (b.t > 2.4) next('leave'); }
      else if (b.state === 'raid') { // it helps itself at the stall, a few fish at most, then trots off
        if (go(C.counters[2].x - 1.2, C.counters[2].z + 1.5, B.speed * 1.3, 0.3)) { const n = Math.min(5, s.stock[2].length); s.stock[2].splice(-n, n); emit('bear-raid', { x: b.x, z: b.z, n }); next('leave'); }
      } else if (go(B.from.x, B.from.z, B.speed * 1.2, 0.3)) s.bear = null;
      // It is big and stands its ground.
      if (s.bear) { const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 1, gap = 1.15 - d; if (gap > 0) { p.x += dx / d * gap; p.z += dz / d * gap; collide(p, C.player.r); } }
    };

    // ---- Drag net ----
    const stepTrawl = dt => {
      const p = s.player, n = s.trawl;
      if (!s.built.trawl) return;
      s.swarm = Math.min(T0.swarm, s.swarm + T0.regrow * dt);
      if (!n.on) {
        rackT = !p.towing && !p.toss && dist(p, T0.rack) < T0.rack.r ? rackT + dt : 0;
        if (rackT > 0.3 && n.free !== false) { rackT = 0; n.on = true; n.x = p.x + 0.6; n.z = p.z + 0.5; emit('trawl-take', { x: p.x, z: p.z }); }
        if (dist(p, T0.rack) > T0.rack.r + 0.8) n.free = true;
        if (s.bales.length && dist(p, T0.crate) < T0.crate.r + 0.35 && pickT <= 0) {
          if (p.carry.length < capacity()) { p.carry.push(s.bales.pop()); pickT = 0.11; emit('pickup', { x: p.x, z: p.z, n: p.carry.length }); }
          else if (fullT <= 0) { fullT = 2.5; emit('full', { x: p.x, z: p.z }); }
        }
        return;
      }
      const back = () => { n.on = false; n.free = false; n.x = T0.rack.x; n.z = T0.rack.z + 0.4; n.heading = 0; };
      if (p.z < C.yard.z1 + 0.15) { back(); return emit('trawl-drop', { x: p.x, z: p.z }); } // it stays at the river, with what is in it
      const L1 = 1.9, dx = n.x - p.x, dz = n.z - p.z, d = Math.hypot(dx, dz) || 1, ox = n.x, oz = n.z;
      if (d > L1) { n.x = p.x + dx / d * L1; n.z = p.z + dz / d * L1; }
      n.heading = turn(n.heading, Math.atan2(p.x - n.x, p.z - n.z), Math.min(1, dt * 8));
      const max = trawlMax(), way = Math.hypot(n.x - ox, n.z - oz);
      if (n.z > R.z0 + 0.2 && n.load < max) { const got = Math.min(way * (3.1 + s.skills.net * 0.35), max - n.load, s.swarm); n.load += got; s.swarm -= got; if (n.load >= max) emit('trawl-full', { x: n.x, z: n.z }); }
      if (dist(p, T0.crate) < T0.crate.r + 0.2 && n.load >= 4) {
        const bales = Math.max(1, Math.round(n.load / T0.perBale)), fit = Math.min(bales, T0.cap - s.bales.length);
        if (fit <= 0) { if (fullT <= 0) { fullT = 3; emit('crate-full', { x: T0.crate.x, z: T0.crate.z }); } back(); return; } // take some bales out first; the net keeps its fish
        for (let i = 0; i < fit; i++) s.bales.push('bale');
        s.stats.bales += fit; n.load = fit < bales ? n.load - fit * T0.perBale : 0; back(); // what does not fit stays in the net
         emit('trawl-in', { x: T0.crate.x, z: T0.crate.z, n: fit });
      }
    };
    const trawlMax = () => 44 + s.skills.net * 6;

    // ---- Mushroom hollow ----
    const inHollow = o => s.built.hollow && o.x < H.x1 - 0.4;
    const stepHollow = dt => {
      const p = s.player;
      if (p.toss) { // flying back to the gate in a high arc
        p.toss = Math.max(0, p.toss - dt / 0.75); const k = 1 - p.toss;
        p.x = tossFrom.x + (H.gate.x + 1.7 - tossFrom.x) * k; p.z = tossFrom.z + (H.gate.z - tossFrom.z) * k; p.moving = false; p.speed = 0;
        if (!p.toss) emit('tossed', { x: p.x, z: p.z });
      }
      if (!s.built.hollow) return;
      for (const q of s.patches) if (q.n < H.perPatch) { q.t += dt; if (q.t > H.grow) { q.t = 0; q.n++; } }
      shroomT -= dt;
      const here = inHollow(p) && !p.toss;
      if (here && !p.towing && shroomT <= 0) {
        const q = s.patches.find(q => q.n && dist(q, p) < 1.7);
        if (q && p.carry.length < capacity()) { q.n--; q.t = 0; shroomT = 0.17; p.carry.push('shroom'); s.stats.shrooms++; emit('shroom', { x: q.x, z: q.z, patch: s.patches.indexOf(q), n: p.carry.length }); }
        else if (q && fullT <= 0) { fullT = 3; emit('full', { x: p.x, z: p.z }); }
      }

      const m = s.moose || (s.moose = { x: M.round[0].x, z: M.round[0].z, heading: -1, moving: false, state: 'walk', t: 0, see: 0, to: 1 });
      m.t += dt;
      const go = (x, z, speed, stop = 0.15) => {
        const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz); if (d <= stop) { m.moving = false; return true; }
        m.moving = true; m.heading = turn(m.heading, Math.atan2(dx, dz), Math.min(1, dt * (m.state === 'chase' ? 7 : 2.6))); const k = Math.min(d, speed * dt); m.x += dx / d * k; m.z += dz / d * k; return false;
      };
      const next = state => { m.state = state; m.t = 0; };
      const d = dist(p, m); let off = Math.atan2(p.x - m.x, p.z - m.z) - m.heading; off = Math.atan2(Math.sin(off), Math.cos(off));
      if (m.state === 'walk' || m.state === 'look') {
        const lit = here && (d < M.sight && Math.abs(off) < M.half || d < 1.25);
        const was = m.see; m.see = clamp(m.see + (lit ? dt / M.notice : -dt * 0.9), 0, 1);
        if (lit && !was) emit('moose-huh', { x: m.x, z: m.z });
        if (m.see >= 1) { next('chase'); emit('moose-chase', { x: m.x, z: m.z }); }
        else if (m.see > 0.05) m.moving = false; // it stops and stares
        else if (m.state === 'look') { m.moving = false; m.heading += Math.sin(m.t * 2.4) * dt * 0.9; if (m.t > M.rest) { m.to = (m.to + 1) % M.round.length; next('walk'); } }
        else if (go(M.round[m.to].x, M.round[m.to].z, M.speed)) next('look');
      } else if (m.state === 'chase') {
        // A shade slower than the otter: run for the gate and it gives up.
        if (!here || m.t > M.chase) { m.see = 0; next('back'); emit('moose-lost', { x: m.x, z: m.z }); }
        else if (go(p.x, p.z, walkSpeed() * 0.92, 0) || d < 1.25) {
          const n = Math.ceil(p.carry.filter(k => k === 'shroom').length / 2);
          for (let i = 0; i < n; i++) p.carry.splice(p.carry.lastIndexOf('shroom'), 1);
          tossFrom = { x: p.x, z: p.z }; p.toss = 1; s.stats.caught++; m.see = 0; next('smug'); emit('moose-butt', { x: p.x, z: p.z, n });
        }
      } else if (m.state === 'smug') { m.moving = false; if (m.t > 1.8) next('back'); }
      else if (go(M.round[m.to].x, M.round[m.to].z, M.speed * 1.2)) next('look');
    };

    // ---- Gondola ----
    const stepGondola = dt => {
      const p = s.player, R = s.ride;
      if (R) {
        const K = LINES[R.line], was = R.t; R.t += dt / K.ride; p.moving = false; p.speed = 0;
        if (was < 0.5 && R.t >= 0.5) { const to = K[R.to]; p.x = to.x; p.z = to.z; p.heading = R.to === 'home' ? 0 : R.to === 'top' ? -2.2 : 2.2; emit('ride-mid', { to: R.to, line: R.line }); }
        if (R.t >= 1) { emit('ride-end', { to: R.to, line: R.line }); s.ride = null; boardFree = false; }
        return;
      }
      let line = '', to = '', gap = 9;
      for (const id in LINES) if (s.built[id]) for (const end in LINES[id].ends) {
        const d = dist(p, LINES[id][end]); gap = Math.min(gap, d - LINES[id].r);
        if (d < LINES[id].r) { line = id; to = LINES[id].ends[end]; }
      }
      if (!line) { s.board = 0; if (gap > 0.5) boardFree = true; return; }
      if (!boardFree || p.towing || s.trawl.on || p.toss || hauling()) { s.board = 0; return; }
      if (s.hose.held) dropHose();
      s.boardLine = line; s.board = clamp(s.board + dt / LINES[line].wait * (p.moving ? 0.6 : 1), 0, 1);
      if (s.board >= 1) { s.board = 0; s.ride = { line, to, t: 0 }; s.stats.rides++; emit('ride-start', { to, line, x: p.x, z: p.z }); }
    };
    const LINES = { gondola: { ...P.gondola, ends: { home: 'top', top: 'home' } }, balloon: { ...V.balloon, ends: { home: 'cove', cove: 'home' } } }; // ends: from where to where
    const hauling = () => !!s.giant && s.giant.state === 'hauled' && s.giant.by === 'player';

    // ---- Giant Cove ----
    const giantState = (g, state) => { g.state = state; g.t = 0; };
    const calm = g => { g.mood = 'calm'; g.moodT = V.calm[0] + Math.random() * (V.calm[1] - V.calm[0]); };
    const giantWorth = kind => V.kinds[kind].value * priceOf('salmon') / FISH.salmon.price * (s.built.blades ? 1.5 : 1) * (s.built.stands ? 1.4 : 1);
    const newGiant = () => {
      let r = Math.random(), kind = 'eel';
      if (s.stats.landed) for (const k in V.kinds) { kind = k; r -= V.kinds[k].share; if (r < 0) break; }
      const K = V.kinds[kind];
      s.giant = { id: nextId++, kind, state: 'come', x: V.swim.from, z0: V.track.nose, len: K.len, r: K.r, cut: 0, t: 0, by: '', mood: 'calm', moodT: 2, tension: 0, value: giantWorth(kind), paid: 0, left: 0, n: 0 };
      emit('giant-come', { kind, x: V.swim.x, z: V.track.nose + K.len / 2 });
    };
    let hookWait = 0;
    const stepCove = (dt, input) => {
      const p = s.player, g = s.giant, T = V.track, here = atCove(p) && !s.ride, ox = s.helpers.find(h => h.role === 'ox');
      p.push = false;
      if (!s.built.balloon) return;
      for (const q of s.slices) {
        q.t += dt / 0.95;
        if (q.t >= 1) { s.cashPile[5] += q.amount; s.earned += q.amount; soldWindow += q.amount; emit('slice-catch', { x: q.tx, z: q.tz, amount: q.amount, kind: q.kind }); }
      }
      if (s.slices.some(q => q.t >= 1)) s.slices = s.slices.filter(q => q.t < 1);
      let pushed = false;
      if (!g) { s.nextGiant -= dt; if (s.nextGiant <= 0 && (here || s.built.ox)) newGiant(); }
      else {
        g.t += dt;
        const mid = g.z0 + g.len / 2;
        if (g.state === 'come') {
          g.value = giantWorth(g.kind); g.x += (V.swim.x - g.x) * Math.min(1, dt * 1.6);
          if (Math.abs(g.x - V.swim.x) < 0.25) giantState(g, 'wait');
        } else if (g.state === 'wait') {
          g.value = giantWorth(g.kind); g.x += (V.swim.x - g.x) * Math.min(1, dt * 2);
          hookWait = here && !s.built.winch && dist(p, V.hook) < V.hook.r ? hookWait + dt : 0;
          if (hookWait > 0.35 || s.built.winch && g.t > 2) { hookWait = 0; g.by = s.built.winch ? 'winch' : 'player'; g.tension = 0; g.rope = Math.hypot(g.x - p.x, mid - p.z); calm(g); g.moodT = 0.9 + Math.random() * 0.5; giantState(g, 'hauled'); // the first fight comes soon, before strong arms have it ashore
          emit('hook', { x: V.hook.x, z: V.hook.z, gx: g.x, gz: mid, by: g.by }); }
        } else if (g.state === 'hauled') {
          if (g.by === 'winch') g.x -= 1.7 * dt * Math.min(1, g.t);
          else if (!here) { giantState(g, 'wait'); emit('hook-lost', { x: g.x, z: mid }); }
          else if (g.t > 0.5) { // the hook needs that long to fly there
            // It fights now and then. Pulling against it strains the rope, letting go costs a little way.
            g.moodT -= dt;
            if (g.moodT <= 0) {
              if (g.mood === 'calm') { g.mood = 'warn'; g.moodT = V.warn; emit('giant-warn', { x: g.x, z: mid }); }
              else if (g.mood === 'warn') { g.mood = 'fight'; g.moodT = V.fight; emit('giant-fight', { x: g.x, z: mid }); }
              else calm(g);
            }
            const pull = p.moving && input.x < 0.1, fight = g.mood === 'fight';
            g.tension = clamp(g.tension + dt * (fight && pull ? 1 / V.snap / (1 + s.skills.arms * 0.08) : fight ? -0.8 : -0.5), 0, s.stats.landed ? 1 : 0.9);
            if (fight && !pull) { p.x = Math.min(p.x + 1.3 * dt, V.hook.x); g.x += 1.3 * dt; }
            if (!fight) g.rope = Math.max(V.rope, g.rope - 1.2 * dt);
            const dz = mid - p.z, reach = Math.sqrt(Math.max(1, g.rope * g.rope - dz * dz)); // the giant only moves along x
            if (!fight) g.x = Math.min(g.x, p.x + reach); else if (g.x > p.x + reach) p.x = g.x - reach;
            if (g.tension >= 1) { giantState(g, 'wait'); emit('rope-snap', { x: p.x, z: p.z }); }
          }
          if (g.state === 'hauled' && g.x <= T.x) {
            g.x = T.x; g.tension = 0; g.n = g.left = Math.round((g.len - V.head) / V.slice) * (s.built.blades ? 2 : 1); g.value = giantWorth(g.kind); giantState(g, 'track');
            emit('giant-land', { x: g.x, z: mid, kind: g.kind });
          }
        } else if (g.state === 'track') {
          const end = g.z0 + g.len, a = Math.max(Math.abs(input.x), 0.0001), hand = here && p.moving && input.z < -0.2 && -input.z > a * 0.6 && Math.abs(p.x - g.x) < g.r + 0.2 && p.z >= end && p.z - end < C.player.r + 0.14;
          const team = ox && ox.goal === 'push', base = V.push * (s.built.rollers ? 1.65 : 1);
          const v = (hand ? base * (1 + s.skills.arms * 0.07) : 0) + (team ? base * 0.75 : 0);
          if (v) {
            g.z0 -= v * dt; pushed = hand;
            if (hand) { p.push = true; p.z = g.z0 + g.len + C.player.r; p.speed = Math.min(p.speed, v); p.x += (g.x + (team ? 0.62 : 0) - p.x) * Math.min(1, dt * 5); p.heading = turn(p.heading, Math.PI, Math.min(1, dt * 12)); }
          }
          // What has passed the ring comes off in slices.
          const per = (g.len - V.head) / g.n;
          while (g.left > 0 && T.ring - g.z0 >= per * (g.n - g.left + 1)) {
            g.left--; g.cut = per * (g.n - g.left); s.stats.slices++;
            const amount = g.value / g.n * (1 + s.heat * V.frenzy), W = V.crowd; g.paid += amount;
            const q = { id: nextId++, x0: T.x, z0: T.ring, tx: clamp(T.x + (Math.random() - 0.62) * 15, W.x0, W.x1), tz: W.z1 - 0.6 - Math.pow(Math.random(), 1.4) * 9, t: 0, amount, kind: g.kind };
            s.slices.push(q); emit('slice', { x: q.x0, z: q.z0, tx: q.tx, tz: q.tz, id: q.id, amount, kind: g.kind, left: g.left, heat: s.heat, helper: !hand });
          }
          if (!g.left) { s.stats.landed++; giantState(g, 'head'); emit('giant-done', { x: T.x, z: T.ring, kind: g.kind, amount: g.paid }); }
        } else if (g.t > 2.4) { s.giant = null; s.nextGiant = V.next; }
      }
      s.heat = clamp(s.heat + (pushed ? dt / V.heat : -dt * 0.35), 0, 1);
    };

    // ---- Cocoa Peak ----
    const dropHose = () => { s.hose.held = false; hoseFree = false; emit('hose-drop', { x: s.hose.x, z: s.hose.z }); };
    const plugHose = (i, helper) => { const h = s.hose, q = P.ports[i]; h.held = false; h.plug = i; h.x = q.x + 0.5; h.z = q.z; h.heading = -Math.PI / 2; hoseFree = false; emit('hose-plug', { x: h.x, z: h.z, port: i, pressure: s.dam[i].pressure, helper }); };
    const rockHp = k => (Q.hp + Q.more * k.col) * (1 + 0.35 * s.harbor);
    const crackRock = (k, power, helper) => {
      k.hp -= power; k.hurt = 0;
      if (k.hp > 0.001) return emit('rock-hit', { x: k.x, z: k.z, id: k.id, k: k.hp / k.max, helper });
      k.gone = Q.regrow; s.stats.rocks++;
      const n = 1 + (k.col >= 2) + (k.col >= 4 ? 2 : 0) + (k.rich ? 1 : 0);
      emit('rock-break', { x: k.x, z: k.z, id: k.id, col: k.col, n, helper });
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; s.gems.push({ id: nextId++, x: k.x + Math.sin(a) * 0.55, z: k.z + Math.cos(a) * 0.55, age: 0 }); }
      if (s.gems.length > Q.gems) s.gems.splice(0, s.gems.length - Q.gems);
    };
    const stepPeak = dt => {
      const p = s.player, h = s.hose;
      if (!s.built.gondola) return;
      const here = atPeak(p) && !s.ride;

      // Pressure builds behind every port, and runs off through the hose where it is plugged in.
      s.dam.forEach((q, i) => {
        q.pressure = clamp(q.pressure + (P.rise[i] - (h.plug === i ? P.drain * (s.built.hose2 ? 1.5 : 1) : 0)) * dt, 0, 1);
        q.full = q.pressure >= 1 && here ? q.full + dt : 0; q.leak = Math.max(0, q.leak - dt);
        if (q.full > P.burst) { q.full = 0; q.pressure = 0.4; q.leak = 9; emit('dam-leak', { x: q.x, z: q.z, port: i }); }
      });
      h.flow = h.plug >= 0 && s.kettle < P.pump.cap ? (P.flow + P.gush * s.dam[h.plug].pressure) * (s.built.hose2 ? 2 : 1) : 0;
      s.kettle = Math.min(P.pump.cap, s.kettle + h.flow * dt);
      if (s.brew > 0 || s.kettle >= P.pump.perJug && s.jugs.length < P.jugs.cap) {
        if (!s.brew) s.kettle -= P.pump.perJug;
        s.brew += dt / (P.pump.brew / (s.built.hose2 ? 2 : 1));
        if (s.brew >= 1) { s.brew = 0; s.jugs.push('cocoa'); s.stats.cocoa++; emit('jug', { x: P.jugs.x, z: P.jugs.z }); }
      }

      // The hose: walk to its end to take it, walk to a port to plug it in.
      if (h.held) {
        const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz) || 1, L1 = 0.75;
        if (d > L1) { h.x = p.x + dx / d * L1; h.z = p.z + dz / d * L1; }
        h.heading = p.heading;
        if (!here || dist(h, P.pump) > P.hose.length) dropHose();
        else { const i = P.ports.findIndex(q => dist(q, p) < 1.35); if (i >= 0) plugHose(i); }
      } else {
        const d = dist(p, h); if (d > 1.5) hoseFree = true;
        hoseT = here && hoseFree && d < 1.05 ? hoseT + dt : 0;
        if (hoseT > 0.3) { hoseT = 0; h.held = true; h.plug = -1; emit('hose-take', { x: h.x, z: h.z }); }
      }

      if (here && s.jugs.length && dist(p, P.jugs) < P.jugs.r + 0.35) {
        if (p.carry.length < capacity()) { if (pickT <= 0) { p.carry.push(s.jugs.pop()); pickT = 0.07; emit('pickup', { x: p.x, z: p.z, n: p.carry.length }); } }
        else if (fullT <= 0) { fullT = 2.5; emit('full', { x: p.x, z: p.z }); }
      }

      // Quarry.
      if (!s.built.quarry) { if (atPeak(p)) p.swing = 0; return; }
      for (const k of s.rocks) {
        if (!k.max) k.hp = k.max = rockHp(k);
        k.hurt += dt;
        if (k.gone) { k.gone = Math.max(k.gone - dt, 0.01); if (k.gone <= 0.01 && dist(k, p) > 2.6 && !s.helpers.some(o => o.role === 'miner' && dist(o, k) < 1.6)) { k.gone = 0; k.hp = k.max; k.hurt = 9; emit('rock-back', { x: k.x, z: k.z, id: k.id }); } }
      }
      for (const g of s.gems) g.age += dt;
      if (atPeak(p)) {
        if (here && !h.held) swingAt(p, 0.85, pickPower(), dt, false, s.rocks.filter(k => !k.gone), crackRock); else p.swing = 0;
        const g = here && p.carry.length < capacity() && pickT <= 0 && s.gems.find(g => g.age > 0.45 && dist(g, p) < 1.5);
        if (g) { s.gems.splice(s.gems.indexOf(g), 1); p.carry.push('amber'); pickT = 0.07; s.stats.amber++; emit('gem', { x: g.x, z: g.z, id: g.id, n: p.carry.length }); }
        else if (here && fullT <= 0 && p.carry.length >= capacity() && s.gems.some(g => dist(g, p) < 1.2)) { fullT = 3; emit('full', { x: p.x, z: p.z }); }
      }
    };

    // Which counter should a carrier serve? The one with the least stock; on a tie, not the one served last.
    // The market stall is not on the porter's round.
    const yardCounters = () => s.built.counter2 ? [0, 1] : [0];
    const isRaw = k => !FISH[k].grilled && !FISH[k].noGrill;
    const peakCounters = () => s.built.gondola ? s.built.till2 ? [3, 4] : [3] : [];
    const openCounters = () => s.built.grove ? [...yardCounters(), 2, ...peakCounters()] : yardCounters();
    const neediest = last => yardCounters().sort((a, b) => s.stock[a].length - s.stock[b].length || (a === last) - (b === last))[0];

    const stepPlayer = (dt, input) => {
      const p = s.player, mag = p.toss || s.ride ? 0 : Math.min(1, Math.hypot(input.x, input.z));
      const f = s.fish.find(f => f.state === 'towed' && f.by === 'player');
      const share = (f ? towShare(FISH[f.kind].weight) : s.trawl.on ? towShare(0.7 + s.trawl.load / 22) : 1) * (p.wading ? s.built.grove && p.x < C.westX0 ? L.wade : R.wade : 1) * (s.hose.held ? 0.88 : 1) * (atPeak(p) && s.dam.some(q => q.leak && dist({ x: q.x + 1.9, z: q.z }, p) < 2.1) ? 0.5 : 1) // spilled cocoa is sticky
        * (hauling() && s.giant.t > 0.5 && input.x < 0 ? s.giant.mood === 'fight' ? 0.12 : towShare(V.kinds[s.giant.kind].weight) : 1);
      const v = mag > 0.08 ? walkSpeed() * share * Math.min(1, mag * 1.15) : 0;
      p.speed += (v - p.speed) * Math.min(1, dt * 14);
      p.moving = mag > 0.08;
      p.straining = (!!f || s.trawl.on) && p.moving && share < 0.55;
      p.towing = f ? f.id : 0;
      if (p.moving) {
        const n = Math.hypot(input.x, input.z);
        p.heading = turn(p.heading, Math.atan2(input.x, input.z), Math.min(1, dt * 14));
        const go = { x: input.x / n * p.speed * dt, z: input.z / n * p.speed * dt };
        p.x += go.x; p.z += go.z; collide(p, C.player.r, go);
      } else collide(p, C.player.r);

      if (f) { towStep(p, f, Math.min(1, dt * 10)); if (offerToSaw(f)) p.towing = 0; }
      else {
        let toward = true;
        const near = s.fish.filter(f => f.state === 'beached').find(f => {
          // distance to the fish's body, which lies along its heading
          const L = FISH[f.kind].len / 2, ax = Math.sin(f.heading), az = Math.cos(f.heading);
          const u = clamp((p.x - f.x) * ax + (p.z - f.z) * az, -L, L);
          const dx = f.x + ax * u - p.x, dz = f.z + az * u - p.z, d = Math.hypot(dx, dz);
          toward = !p.moving || d < 0.5 || (dx * input.x + dz * input.z) / (d * mag) > 0.35;
          return d < FISH[f.kind].girth + 0.75;
        });
        // Walking past does not hook it, only going to it or waiting by it. Nor does standing on a pad that is being paid for.
        hookT = near && toward && !paying && !s.trawl.on && !p.toss ? hookT + dt : 0;
        if (hookT > 0.25) { hookT = 0; near.state = 'towed'; near.by = 'player'; p.towing = near.id; emit('tow', { x: near.x, z: near.z, kind: near.kind }); }
      }

      // Pick slabs up from the tray, put them down on a counter.
      pickT -= dt; dropT -= dt; fullT -= dt;
      if (dist(p, C.tray) < C.tray.r + 0.35 && s.tray.length) {
        if (p.carry.length < capacity()) { if (pickT <= 0) { p.carry.push(s.tray.pop()); pickT = 0.07; emit('pickup', { x: p.x, z: p.z, n: p.carry.length }); } }
        else if (fullT <= 0) { fullT = 2.5; emit('full', { x: p.x, z: p.z }); }
      }
      for (const i of openCounters()) {
        const c = C.counters[i];
        if (p.carry.length && dropT <= 0 && Math.abs(p.x - c.x) < c.w / 2 + 0.8 && Math.abs(p.z - c.z) < 1.7 && s.stock[i].length < c.cap) {
          s.stock[i].push(p.carry.pop()); dropT = 0.07; emit('drop', { x: c.x, z: c.z, counter: i });
        }
      }

      // Cash pads.
      C.cash.forEach((c, i) => {
        if (s.cashPile[i] > 0 && dist(p, c) < c.r + 0.3) takeCash(i, Math.max(s.cashPile[i] * dt * 7, 40 * dt), false);
      });

      // Build pads: stand still-ish on one and the cash pours in.
      payTick -= dt;
      const pad = !p.toss && !s.trawl.on && !s.ride && !hauling() && pads().find(b => Math.hypot(p.x - b.x, p.z - b.z) < 1.15);
      s.onPad = pad ? pad.id : '';
      paying = !!pad && (s.cash >= 1 || s.cash >= pad.cost - pad.paid - 0.01) && !(p.moving && p.speed > walkSpeed() * share * 0.6);
      if (paying) {
        const pay = Math.min(s.cash, pad.cost - pad.paid, Math.max(pad.cost * dt / 1.3, 12 * dt));
        s.cash -= pay; s.paid[pad.id] = pad.paid + pay;
        if (payTick <= 0) { payTick = 0.08; emit('pay', { id: pad.id, x: pad.x, z: pad.z, k: s.paid[pad.id] / pad.cost }); }
        if (s.paid[pad.id] >= pad.cost - 0.01) finish(pad);
      }
    };

    const takeCash = (i, amount, auto) => {
      amount = Math.min(s.cashPile[i], amount); s.cashPile[i] -= amount; if (s.cashPile[i] < 0.01) s.cashPile[i] = 0;
      s.cash += amount; emit('collect', { x: C.cash[i].x, z: C.cash[i].z, amount, auto, pile: i });
    };

    const ROLES = ['porter', 'hauler', 'breaker', 'netter', 'cook', 'breaker2', 'forager', 'barista', 'plumber', 'miner', 'ox'];
    const hire = role => {
      const at = { ox: { x: 116.4, z: 9.8 }, barista: { x: 71.4, z: 0.6 }, plumber: { x: 63.6, z: 5.4 }, miner: { x: 77.2, z: 5.2 }, porter: { x: -5.6, z: -2.4 }, hauler: { x: 1.5, z: 6.4 }, forager: { x: -34.8, z: -4.9 }, breaker: { x: -2.2, z: 9.6 }, breaker2: { x: 2.6, z: 9.6 }, netter: { x: -22.6, z: 0.6 }, cook: { x: -18.3, z: -3.2 } }[role];
      s.helpers.push({ id: nextId++, role, ...at, heading: 0, moving: false, towing: 0, carry: [], wait: 0, swing: 0, target: 0, scoop: 0 });
    };

    const finish = b => {
      if (b.id === 'ship') return sail();
      s.built[b.id] = true; delete s.paid[b.id];
      if (ROLES.includes(b.id)) hire(b.id);
      emit('build', { id: b.id, name: b.name, x: b.x, z: b.z });
      collide(s.player, C.player.r);
    };

    const restart = () => { leapT = 1.2; sawT = 0; serveT = [0, 0, 0, 0, 0]; iceT = giantT = giftT = bearT = netAcc = rackT = shroomT = hoseT = 0; tossFrom = null; hookWait = 0; boardFree = hoseFree = true; };
    const sail = () => {
      const keep = { cash: s.cash, earned: s.earned, harbor: s.harbor + 1, skills: s.skills, stats: s.stats };
      Object.assign(s, fresh(), keep); restart();
      emit('harbor', { harbor: s.harbor, name: FJ.HARBORS[s.harbor % 3].name });
    };

    const walkTo = (h, x, z, speed, dt, stop = 0.15) => {
      const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz);
      if (d <= stop) { h.moving = false; return true; }
      h.moving = true; h.heading = turn(h.heading, Math.atan2(dx, dz), Math.min(1, dt * 10));
      const m = Math.min(d, speed * dt); h.x += dx / d * m; h.z += dz / d * m; collide(h, 0.35); return false;
    };

    const stepHelpers = dt => {
      for (const h of s.helpers) {
        h.wait -= dt;
        if (h.role === 'porter') {
          if (h.goal === 'sell') {
            const c = C.counters[h.counter];
            if (walkTo(h, c.x + 1, c.z + 1.15, C.porter.speed, dt, 0.5) && h.wait <= 0) {
              if (h.carry.length && s.stock[h.counter].length < c.cap) { s.stock[h.counter].push(h.carry.pop()); h.wait = 0.1; emit('drop', { x: c.x, z: c.z, counter: h.counter, helper: true }); }
              else if (!h.carry.length) h.goal = '';
            }
          } else if (walkTo(h, C.tray.x - 0.2, C.tray.z - 1.3, C.porter.speed, dt, 0.4) && h.wait <= 0) {
            if (s.tray.length && h.carry.length < C.porter.cap) { h.carry.push(s.tray.pop()); h.wait = 0.12; h.idle = 0; }
            else { h.idle = (h.idle || 0) + dt; if (h.carry.length && (h.carry.length >= C.porter.cap || h.idle > 0.8)) { h.goal = 'sell'; h.counter = neediest(h.counter); h.idle = 0; } }
          }
        } else if (h.role === 'breaker' || h.role === 'breaker2') {
          // Works the middle of the river, and rests while the bank is crowded. Two of them share out the blocks. A giant one is the otter's
          // to smash; they only lend a hand when it nears the waterfall.
          const other = s.helpers.find(o => o !== h && o.role.startsWith('breaker') && o.target);
          const b = bankFish() < 4 && s.ice.filter(b => b.x > R.x0 + 0.6 && b.x < C.yard.x1 - 0.6 && (b.size === 'giant' ? b.x > 2.5 : !other || other.target !== b.id)).sort((a, c) => dist(a, h) - dist(c, h))[0];
          if (!b) { h.swing = 0; h.target = 0; walkTo(h, h.role === 'breaker' ? -2.2 : 2.6, 9.6, C.porter.speed * 0.7, dt, 0.3); }
          else if (dist(b, h) - b.r > 0.75) { h.swing = 0; h.target = b.id; walkTo(h, b.x, b.z - b.r - 0.5, C.porter.speed * 0.7, dt, 0.1); }
          else { h.moving = false; swingAt(h, 0.9, 1 + s.harbor * 0.5, dt * 0.7, true); }
        } else if (h.role === 'netter') {
          // Fills a small stack at the near shore of the lagoon, then takes it to the grill, or to the stall while there is none.
          if (h.goal === 'grill') {
            if (walkTo(h, G.grill.in.x - 0.3, G.grill.in.z, C.porter.speed * 0.8, dt, 0.4) && h.wait <= 0) {
              if (h.carry.length && s.grill.raw.length < G.grill.cap) { const kind = h.carry.pop(); s.grill.raw.push(kind); h.wait = 0.12; emit('grill-in', { x: G.grill.in.x, z: G.grill.in.z, kind, helper: true }); }
              else if (!h.carry.length) h.goal = '';
            }
          } else if (h.goal === 'sell') {
            const c = C.counters[2];
            if (walkTo(h, c.x + 0.9, c.z + 1.15, C.porter.speed * 0.8, dt, 0.4) && h.wait <= 0) {
              if (h.carry.length && s.stock[2].length < c.cap) { s.stock[2].push(h.carry.pop()); h.wait = 0.12; emit('drop', { x: c.x, z: c.z, counter: 2, helper: true }); }
              else if (!h.carry.length) h.goal = '';
            }
          } else if (walkTo(h, L.x + L.rx - 0.2, L.z - 0.9, C.porter.speed * 0.8, dt, 0.2)) {
            h.heading = turn(h.heading, -Math.PI / 2, Math.min(1, dt * 8));
            const n = (s.built.grill ? s.grill.raw : s.stock[2]).length > 24 ? 0 : dip(h, 1, C.porter.cap - h.carry.length, dt * 0.6);
            for (let i = 0; i < n; i++) h.carry.push('herring');
            if (n) emit('scoop', { x: h.x, z: h.z, n, total: h.carry.length, helper: true });
            if (h.carry.length >= C.porter.cap) { h.goal = s.built.grill ? 'grill' : 'sell'; h.scoop = 0; }
          }
        } else if (h.role === 'forager') {
          // Goes round the patches, then to the grill or the stall; always through the gate in the rocks.
          const to = (x, z, stop) => {
            const west = h.x < H.x1, goalWest = x < H.x1;
            if (west !== goalWest) { const gx = H.x1 + (west ? 1.2 : -1.2); if (Math.abs(h.z - H.gate.z) > 0.8 && Math.abs(h.x - H.x1) > 0.7) { walkTo(h, H.x1 + (west ? -1.2 : 1.2), H.gate.z, C.porter.speed * 0.85, dt, 0.3); return false; } walkTo(h, gx, H.gate.z, C.porter.speed * 0.85, dt, 0.1); return false; }
            return walkTo(h, x, z, C.porter.speed * 0.85, dt, stop);
          };
          if (h.goal === 'sell') {
            const grill = s.built.grill && s.grill.raw.length < G.grill.cap - 8, c = grill ? { x: G.grill.in.x - 0.4, z: G.grill.in.z - 0.5 } : { x: C.counters[2].x - 0.9, z: C.counters[2].z + 1.15 };
            if (to(c.x, c.z, 0.4) && h.wait <= 0) {
              const box = grill ? s.grill.raw : s.stock[2], cap = grill ? G.grill.cap : C.counters[2].cap;
              if (h.carry.length && box.length < cap) { box.push(h.carry.pop()); h.wait = 0.12; emit(grill ? 'grill-in' : 'drop', { x: c.x, z: c.z, kind: 'shroom', counter: 2, helper: true }); }
              else if (!h.carry.length) h.goal = '';
            }
          } else {
            const q = s.patches[h.patch || 0];
            if (!q.n || h.carry.length >= C.porter.cap) { if (h.carry.length >= C.porter.cap) h.goal = 'sell'; else { const best = s.patches.reduce((a, b, i) => b.n > s.patches[a].n ? i : a, 0); h.patch = best; if (!s.patches[best].n) h.moving = false; } }
            else if (to(q.x + 1.1, q.z - Math.sign(q.z) * 0.7, 0.3) && h.wait <= 0) { q.n--; q.t = 0; h.carry.push('shroom'); h.wait = 0.55; emit('shroom', { x: q.x, z: q.z, patch: h.patch || 0, n: h.carry.length, helper: true }); }
          }
        } else if (h.role === 'barista' || h.role === 'miner') {
          // Jugs from the mat, or amber out of the first rows of rocks, to whichever till has less on it.
          if (h.goal === 'sell') {
            const c = C.counters[h.counter];
            if (walkTo(h, c.x + (h.role === 'miner' ? 1.2 : -0.8), c.z + 1.15, C.porter.speed * 1.05, dt, 0.4) && h.wait <= 0) {
              if (h.carry.length && s.stock[h.counter].length < c.cap) { s.stock[h.counter].push(h.carry.pop()); h.wait = 0.1; emit('drop', { x: c.x, z: c.z, counter: h.counter, helper: true }); }
              else if (!h.carry.length) h.goal = '';
            }
          } else {
            const sell = () => { h.goal = 'sell'; h.idle = 0; h.counter = peakCounters().sort((a, b) => s.stock[a].length - s.stock[b].length)[0]; h.swing = 0; };
            if (h.role === 'barista') {
              if (walkTo(h, P.jugs.x + 0.3, P.jugs.z - 1.4, C.porter.speed * 1.05, dt, 0.4) && h.wait <= 0) {
                if (s.jugs.length && h.carry.length < C.porter.cap + 2) { h.carry.push(s.jugs.pop()); h.wait = 0.1; h.idle = 0; }
                else { h.idle = (h.idle || 0) + dt; if (h.carry.length && (h.carry.length >= C.porter.cap + 2 || h.idle > 1)) sell(); }
              }
            } else {
              const g = h.carry.length < C.porter.cap && s.gems.filter(g => g.age > 0.5 && dist(g, h) < 2.6)[0];
              const k = !g && s.rocks.filter(k => !k.gone && k.col < 2).sort((a, b) => a.col - b.col || dist(a, h) - dist(b, h))[0];
              if (h.carry.length >= C.porter.cap) sell();
              else if (g) { h.swing = 0; h.target = 0; if (walkTo(h, g.x, g.z, C.porter.speed * 0.9, dt, 0.9)) { s.gems.splice(s.gems.indexOf(g), 1); h.carry.push('amber'); emit('gem', { x: g.x, z: g.z, id: g.id, n: h.carry.length, helper: true }); } }
              else if (!k) { h.moving = false; h.swing = 0; if (h.carry.length) sell(); }
              else if (dist(k, h) - k.r > 0.8) { h.swing = 0; walkTo(h, k.x - 1.5, k.z, C.porter.speed * 0.9, dt, 0.1); if (dist(h, { x: k.x - 1.5, z: k.z }) < 0.2) h.x += 0.02; }
              else { h.moving = false; swingAt(h, 0.95, 1 + s.harbor * 0.5, dt * 0.7, true, [k], crackRock); }
            }
          }
        } else if (h.role === 'plumber') {
          // Moves the hose to the port under most pressure once the one it sits in has run dry. Hands off while the otter has it.
          const o = s.hose, best = s.dam.reduce((a, q, i) => q.pressure > s.dam[a].pressure ? i : a, 0);
          if (h.goal === 'carry') {
            if (o.held) h.goal = '';
            else { const q = P.ports[h.port]; o.x = h.x - 0.4; o.z = h.z; o.heading = h.heading; if (walkTo(h, q.x + 1.1, q.z, C.porter.speed * 0.85, dt, 0.2)) { plugHose(h.port, true); h.goal = ''; } }
          } else if (o.held) walkTo(h, 63.6, 5.4, C.porter.speed * 0.7, dt, 0.3);
          else if (o.plug < 0 || s.dam[o.plug].pressure < 0.1 && s.dam[best].pressure > 0.35) {
            if (walkTo(h, o.x + 0.7, o.z, C.porter.speed * 0.85, dt, 0.3)) { h.goal = 'carry'; h.port = best; o.plug = -1; emit('hose-take', { x: o.x, z: o.z, helper: true }); }
          } else walkTo(h, 63.0, clamp(o.z + 1.4, -6, 6.6), C.porter.speed * 0.7, dt, 0.3);
        } else if (h.role === 'ox') {
          // Waits south of the logs, trots behind a giant as soon as it lies there, and leans on it until it is through.
          const g = s.giant, on = g && g.state === 'track', end = on ? g.z0 + g.len : 0, x = V.track.x - 0.5;
          if (!on) { h.goal = ''; walkTo(h, 117.0, 10.6, 2.6, dt, 0.3); }
          else if (h.goal === 'push') { h.x = x; h.z = end + 0.95; h.heading = turn(h.heading, Math.PI, Math.min(1, dt * 8)); h.moving = true; }
          else if (h.z < end + 0.8 && h.x > V.track.x - g.r - 1) walkTo(h, V.track.x - g.r - 1.4, end + 1.6, 3.2, dt, 0.2);
          else if (walkTo(h, x, end + 1.0, 3.2, dt, 0.2)) h.goal = 'push';
        } else if (h.role === 'cook') {
          if (h.goal === 'sell') {
            const c = C.counters[2];
            if (walkTo(h, c.x + 1.3, c.z + 1.15, C.porter.speed, dt, 0.4) && h.wait <= 0) {
              if (h.carry.length && s.stock[2].length < c.cap) { s.stock[2].push(h.carry.pop()); h.wait = 0.1; emit('drop', { x: c.x, z: c.z, counter: 2, helper: true }); }
              else if (!h.carry.length) h.goal = '';
            }
          } else if (walkTo(h, G.grill.out.x + 0.4, G.grill.out.z - 1.1, C.porter.speed, dt, 0.3) && h.wait <= 0) {
            if (s.grill.done.length && h.carry.length < C.porter.cap) { h.carry.push(s.grill.done.pop()); h.wait = 0.12; h.idle = 0; }
            else { h.idle = (h.idle || 0) + dt; if (h.carry.length && (h.carry.length >= C.porter.cap || h.idle > 1)) { h.goal = 'sell'; h.idle = 0; } }
          }
        } else {
          const f = s.fish.find(f => f.by === h.id && f.state === 'towed');
          h.towing = f ? f.id : 0;
          if (f) {
            const full = s.fish.filter(o => o.state === 'queued').length >= 2;
            const speed = C.hauler.speed * 0.62 / Math.pow(FISH[f.kind].weight, 0.5);
            // Come round the queue side so the fish trails in from the east.
            if (full && noseGap(f) < C.saw.r + 1.2) h.moving = false; else walkTo(h, C.saw.x + 1.9, C.saw.z + 1.6, speed, dt, 0.1);
            towStep(h, f, Math.min(1, dt * 8)); if (offerToSaw(f)) h.towing = 0;
          } else {
            const t = s.fish.filter(f => f.state === 'beached').sort((a, b) => dist(a, h) - dist(b, h))[0];
            if (!t) walkTo(h, 2.6, 3.6, C.hauler.speed, dt, 0.3);
            else if (walkTo(h, Math.max(R.x0 + 0.6, t.x - FISH[t.kind].len / 2 - 0.5), t.z, C.hauler.speed, dt, 0.35)) { t.state = 'towed'; t.by = h.id; }
          }
        }
      }
    };

    // Customers. Three or so stand at each counter; the wider crowd behind the net is only drawn.
    const spotFor = (i, n) => ({ x: C.counters[i].x - 1.1 + n * 1.1, z: C.fenceZ - 0.75 });
    const addCustomer = (i, n) => {
      const at = spotFor(i, n), big = s.built.tuna ? 2 : 1;
      s.lines[i].push({ id: nextId++, n, want: 1 + Math.floor(Math.random() * (2 + big)), got: 0, state: 'come', x: at.x + (Math.random() - 0.5) * 3, z: at.z - 4.5, look: Math.floor(Math.random() * 1000), mood: 0, wait: 0 });
    };
    const stepCustomers = dt => {
      for (const i of openCounters()) {
        const line = s.lines[i];
        for (let n = 0; n < 3; n++) if (!line.some(c => c.n === n && c.state !== 'leave')) addCustomer(i, n);
        for (const c of line) {
          const at = spotFor(i, c.n);
          if (c.state === 'come') {
            const dx = at.x - c.x, dz = at.z - c.z, d = Math.hypot(dx, dz), m = Math.min(d, 4.2 * dt);
            if (d < 0.06) { c.state = 'wait'; c.x = at.x; c.z = at.z; } else { c.x += dx / d * m; c.z += dz / d * m; }
          } else if (c.state === 'wait') { c.wait += dt; c.mood = c.wait > 12 ? -1 : 0; }
          else { c.z -= 3.6 * dt; c.x += (c.n - 1) * 0.9 * dt; }
        }
        s.lines[i] = line.filter(c => c.state !== 'leave' || c.z > C.fenceZ - 7);
        serveT[i] -= dt;
        if (serveT[i] <= 0 && s.stock[i].length) {
          const c = s.lines[i].filter(c => c.state === 'wait').sort((a, b) => b.wait - a.wait)[0];
          if (c) {
            const kind = s.stock[i].pop(), amount = priceOf(kind) * (i === 2 ? marketPrice() : 1);
            c.got++; serveT[i] = C.serveTime / (s.built.counter2 ? 1.25 : 1); s.cashPile[i] += amount; s.earned += amount; soldWindow += amount;
            emit('sale', { x: c.x, z: c.z, amount, kind, counter: i, rush: s.rush > 0 });
            if (c.got >= c.want) { c.state = 'leave'; c.mood = 1; s.stats.served++; emit('happy', { x: c.x, z: c.z }); }
          }
        }
      }
      if (s.built.cashier) { cashierT -= dt; if (cashierT <= 0) { cashierT = 1.2; s.cashPile.forEach((n, i) => n > 0 && takeCash(i, s.cashPile[i], true)); } }
    };

    const step = (dt, input = { x: 0, z: 0 }) => {
      dt = Math.min(dt, 0.1); s.time += dt;
      stepPlayer(dt, input); stepIce(dt); stepTrawl(dt); stepMarket(dt); stepHollow(dt); stepGondola(dt); stepPeak(dt); stepCove(dt, input); stepFish(dt); stepHelpers(dt); stepCustomers(dt);
      if (s.rush > 0) { s.rush -= dt; if (s.rush <= 0) { s.rush = 0; s.nextRush = C.rushEvery; emit('rush-end'); } }
      else if (s.built.saw2) { s.nextRush -= dt; if (s.nextRush <= 0) { s.rush = C.rushLen; emit('rush-start'); } }
      richT = pads().some(b => s.cash >= b.cost - b.paid) ? richT + dt : 0;
      windowT += dt; if (windowT > 30) { rate = rate ? rate * 0.6 + soldWindow / windowT * 0.4 : soldWindow / windowT; windowT = 0; soldWindow = 0; }
      const out = ev; ev = []; return out;
    };

    // What a new player should do next, or null once they know the ropes. A job once begun stays the hint until it is done.
    const hint = () => {
      const h = nextJob(); goal = h ? h.key : ''; return h;
    };
    const affordable = at => richT > 8 && pads().filter(b => zone(b) === at && s.cash >= b.cost - b.paid).sort((a, b) => a.cost - b.cost)[0];
    const peakJob = () => {
      const p = s.player, h = s.hose, best = s.dam.reduce((a, q, i) => q.pressure > s.dam[a].pressure ? i : a, 0), K = P.gondola;
      if (h.held) return { key: 'hose', x: P.ports[best].x + 0.6, z: P.ports[best].z, text: 'Plug it in where the wall glows' };
      if (h.plug < 0 && !s.built.plumber) return { key: 'hose', x: h.x, z: h.z, text: 'Take the hose' };
      if (s.stats.cocoa < 60) {
        if (goal === 'market' && p.carry.length) return { key: 'market', x: C.counters[3].x, z: C.counters[3].z + 1, text: p.carry.includes('cocoa') ? 'Sell the hot cocoa' : 'Sell the amber' };
        if (goal === 'pick' && s.jugs.length && p.carry.length < Math.min(8, capacity())) return { key: 'pick', x: P.jugs.x, z: P.jugs.z, text: 'Pick up the cocoa' };
        if (p.carry.length >= Math.min(8, capacity()) || p.carry.length && !s.jugs.length) return { key: 'market', x: C.counters[3].x, z: C.counters[3].z + 1, text: p.carry.includes('cocoa') ? 'Sell the hot cocoa' : 'Sell the amber' };
        if (s.jugs.length > 3) return { key: 'pick', x: P.jugs.x, z: P.jugs.z, text: 'Pick up the cocoa' };
      }
      if (!s.built.plumber && h.plug >= 0 && s.dam[h.plug].pressure < 0.1 && s.dam[best].pressure > (goal === 'hose' ? 0.5 : 0.7) && s.stats.cocoa < 200) return { key: 'hose', x: h.x, z: h.z, text: 'Move the hose to a red spot' };
      if (s.built.quarry && !s.stats.rocks) { const k = s.rocks.filter(k => !k.gone).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (k) return { key: 'rock', x: k.x, z: k.z, text: 'Smash the rocks' }; }
      const b = affordable(1); if (b) return { key: 'build', x: b.x, z: b.z, text: 'You can buy: ' + b.name };
      const d = affordable(0); return d && s.stats.cocoa > 60 ? { key: 'gondola', x: K.top.x, z: K.top.z, text: 'Down in the harbor: ' + d.name } : null;
    };
    const coveJob = () => {
      const p = s.player, g = s.giant, fresh = s.stats.landed < 3, b = affordable(2);
      if (hauling()) return g.mood === 'calm' ? { key: 'haul', x: V.x0 + 1.2, z: V.winch.z, text: 'Pull it ashore' } : { key: 'slack', x: p.x, z: p.z, text: 'It fights: let go!' };
      if (g && g.state === 'track' && (fresh || !s.built.ox)) return p.push && s.stats.landed ? null : { key: 'push', x: g.x, z: g.z0 + g.len + 0.7, text: 'Push it through the ring' };
      if (b) return { key: 'build', x: b.x, z: b.z, text: 'You can buy: ' + b.name };
      if (g && g.state === 'wait' && !s.built.winch) return { key: 'hook', x: V.hook.x, z: V.hook.z, text: 'Throw the hook' };
      const d = affordable(0); return d && !fresh ? { key: 'balloon', x: V.balloon.cove.x, z: V.balloon.cove.z, text: 'Back in the harbor: ' + d.name } : null;
    };
    const nextJob = () => {
      const p = s.player, open = pads().filter(b => !zone(b));
      if (s.ride) return null;
      if (atPeak(p)) return peakJob();
      if (atCove(p)) return coveJob();
      if (s.built.gondola && !s.stats.cocoa && !p.towing && !s.trawl.on) return { key: 'gondola', x: P.gondola.home.x, z: P.gondola.home.z, text: 'Ride the gondola' };
      if (s.built.balloon && !s.stats.landed && !p.towing && !s.trawl.on) return { key: 'balloon', x: V.balloon.home.x, z: V.balloon.home.z, text: 'Fly with the pufferfish' };
      if (s.moose && s.moose.state === 'chase' && inHollow(p)) return { key: 'run', x: H.gate.x + 1.2, z: H.gate.z, text: 'Run for the gate!' };
      if (s.built.ice && !s.stats.ice && !p.towing && !p.carry.length && s.ice.length) { // the first block, whenever the river opens
        const b = s.ice.slice().sort((a, c) => Math.abs(a.x) - Math.abs(c.x))[0];
        return { key: 'ice', x: b.x, z: b.z, text: 'Wade in and smash the ice' };
      }
      const giant = s.stats.giants < 2 && !p.towing && p.x > C.westX0 && s.ice.find(b => b.size === 'giant' && b.x > R.x0);
      if (giant) return { key: 'giant', x: giant.x, z: giant.z, text: s.built.boom ? 'Smash the giant ice block' : 'Smash it before the waterfall' };
      if (s.trawl.on) return s.trawl.load >= trawlMax() * 0.6 || s.trawl.load > 8 && p.x < -1 ? { key: 'trawl', x: T0.crate.x, z: T0.crate.z, text: 'Pull the net to the crate' } : { key: 'trawl', x: -1, z: 12.6, text: 'Pull the net upstream' };
      if (s.built.trawl && !s.stats.bales && !p.towing && !p.carry.length) return { key: 'trawl', x: T0.rack.x, z: T0.rack.z, text: 'Take the drag net' };
      if (s.built.hollow && !s.stats.shrooms && !p.towing && p.carry.length < capacity()) return { key: 'shroom', x: s.patches[4].x, z: s.patches[4].z + 1, text: 'Pick mushrooms, stay out of the light' };
      if (s.bear && s.bear.state === 'wait' && p.x < C.westX0 && !inHollow(p)) return { key: 'bear', x: s.bear.x, z: s.bear.z, text: p.carry.length ? 'Feed the hungry bear' : 'The bear is hungry: fetch it some fish' };
      if (s.built.grove && !s.stats.scooped && !p.towing && p.carry.length < capacity()) return { key: 'lagoon', x: L.x + L.rx - 0.6, z: L.z - 0.5, text: 'Wade in and scoop up fish' };
      if (s.built.grill && s.stats.grilled < 12 && !p.towing) {
        if (p.carry.some(k => FISH[k].grilled)) return { key: 'market', x: C.counters[2].x, z: C.counters[2].z + 1, text: 'Sell the hot fish at the stall' };
        if (p.carry.length && p.x < C.westX0) return { key: 'grill', x: G.grill.in.x, z: G.grill.in.z, text: 'Put your fish on the grill' };
        if (s.grill.done.length > 4 || s.grill.done.length && !s.grill.raw.length) return { key: 'pick', x: G.grill.out.x, z: G.grill.out.z, text: 'Take the hot fish' };
      }
      if (s.built.grove && !s.built.grill && s.stats.scooped < 40 && p.carry.includes('herring') && (p.carry.length >= capacity() || !inLagoon(p, 0.7))) return { key: 'market', x: C.counters[2].x, z: C.counters[2].z + 1, text: 'Sell them at the market stall' };
      if (s.harbor > 0 || s.built.porter) { // later on only a nudge: something has been affordable for a while and may be off screen
        const c = !p.towing && affordable(0), u = !c && !p.towing && affordable(1), w = !c && !u && !p.towing && affordable(2);
        return c ? { key: 'build', x: c.x, z: c.z, text: 'You can buy: ' + c.name } : u ? { key: 'gondola', x: P.gondola.home.x, z: P.gondola.home.z, text: 'Up on the peak: ' + u.name } : w ? { key: 'balloon', x: V.balloon.home.x, z: V.balloon.home.z, text: 'At Giant Cove: ' + w.name } : null;
      }
      const b = open[0];
      const n = p.carry.length, tray = s.tray.length, cutting = s.fish.some(f => f.state === 'cutting'), full = n >= Math.min(6, capacity());
      const sell = { key: 'sell', x: C.counters[0].x, z: C.counters[0].z + 1, text: 'Take the slabs to the counter' };
      const cash = { key: 'cash', x: C.cash[0].x, z: C.cash[0].z, text: 'Grab your cash' };
      const pick = { key: 'pick', x: C.tray.x, z: C.tray.z, text: tray && dist(p, C.tray) > C.tray.r + 0.35 ? 'Pick up the slabs' : 'Wait here for the slabs' };
      if (p.towing && tray < trayCap()) return { key: 'saw', x: C.saw.x + 1.9, z: C.saw.z, text: 'Drag it to the saw' };
      if (goal === 'sell' && n) return sell;
      if ((goal === 'cash' || goal === 'sell') && (s.cashPile[0] >= 1 || s.stock[0].length)) return cash; // the last slabs are still being sold
      if (b && s.cash >= b.cost - b.paid) return { key: 'build', x: b.x, z: b.z, text: 'Stand here to buy: ' + b.name };
      if (goal === 'pick' && !full && (tray || cutting)) return pick;
      if (full || n && !tray && !cutting) return sell;
      if (s.cashPile[0] >= 1 && !s.stock[0].length || s.cashPile[0] > 30) return cash;
      if (tray >= 3 || tray && !cutting || cutting && s.stats.slabs < 6) return pick;
      const f = s.fish.filter(f => f.state === 'beached').sort((a, b) => dist(a, p) - dist(b, p))[0];
      return f ? { key: 'fish', x: f.x, z: f.z, text: 'Walk to the fish' } : cutting || n ? pick : null;
    };

    const buySkill = id => {
      const k = FJ.SKILLS.find(k => k.id === id), c = skillCost(id);
      if (!k || s.skills[id] >= k.max || s.cash < c) return false;
      s.cash -= c; s.skills[id]++; ev.push({ type: 'skill', id, level: s.skills[id] }); return true;
    };

    // Slabs in a save: one letter each, a capital when grilled. Older saves hold lists of names instead.
    const LETTER = { salmon: 's', tuna: 't', glacier: 'c', gold: 'g', herring: 'h', shroom: 'm', bale: 'b', cocoa: 'k', amber: 'a' }, KIND = {};
    Object.keys(LETTER).forEach(k => { KIND[LETTER[k]] = k; if (FISH['g-' + k]) KIND[LETTER[k].toUpperCase()] = 'g-' + k; });
    const short = list => list.map(k => FISH[k].grilled ? LETTER[FISH[k].raw].toUpperCase() : LETTER[k]).join('');
    const save = () => ({
      v: 1, at: Date.now(), cash: s.cash + s.cashPile.reduce((a, b) => a + b, 0), earned: s.earned, harbor: s.harbor, built: { ...s.built }, paid: { ...s.paid },
      skills: { ...s.skills }, stats: { ...s.stats }, rate,
      goods: { tray: short(s.tray), carry: short(s.player.carry), stock: s.stock.map(short), raw: short(s.grill.raw), done: short(s.grill.done), bales: s.bales.length, jugs: s.jugs.length }
    });
    const num = (v, d = 0) => Number.isFinite(v) && v >= 0 ? Math.min(v, 1e60) : d;
    if (saved && saved.v === 1) {
      s.cash = num(saved.cash); s.earned = num(saved.earned); s.harbor = Math.min(99, Math.floor(num(saved.harbor))); rate = num(saved.rate);
      FJ.BUILDS.forEach(b => { if (saved.built?.[b.id] && b.id !== 'ship') s.built[b.id] = true; else if (saved.paid?.[b.id]) s.paid[b.id] = Math.min(cost(b), num(saved.paid[b.id])); });
      FJ.SKILLS.forEach(k => { s.skills[k.id] = clamp(Math.floor(num(saved.skills?.[k.id])), 0, k.max); });
      Object.keys(s.stats).forEach(k => { s.stats[k] = num(saved.stats?.[k]); });
      const kinds = (list, max) => typeof list === 'string' ? [...list].map(l => KIND[l]).filter(Boolean).slice(0, max) : Array.isArray(list) ? list.filter(k => typeof k === 'string' && Object.hasOwn(FISH, k)).slice(0, max) : [];
      s.tray = kinds(saved.goods?.tray, trayCap()); s.player.carry = kinds(saved.goods?.carry, capacity());
      s.grill.raw = kinds(saved.goods?.raw, G.grill.cap).filter(isRaw); s.grill.done = kinds(saved.goods?.done, G.grill.cap);
      s.bales = Array(Math.min(T0.cap, Math.floor(num(saved.goods?.bales)))).fill('bale');
      s.jugs = Array(Math.min(P.jugs.cap, Math.floor(num(saved.goods?.jugs)))).fill('cocoa');
      s.stock = C.counters.map((c, i) => kinds(saved.goods?.stock?.[i], c.cap));
      ROLES.forEach(r => { if (s.built[r]) hire(r); });
      const away = (now - num(saved.at, now)) / 1000;
      // Only a yard that runs itself earns while you are gone: half speed, two hours at most.
      if (away > 90 && s.built.porter && s.built.hauler) { s.offline = Math.floor(rate * 0.5 * Math.min(away, 7200)); s.cash += s.offline; s.earned += s.offline; }
    }

    return {
      state: s, step, hint, pads, cost, skillCost, buySkill, save, capacity, walkSpeed, priceOf, cutTime, pickPower, netPower, marketPrice, inLagoon, trayCap, trawlMax, atPeak, atCove, zone, giantWorth,
      earnRate: () => rate, reset: () => { Object.assign(s, fresh()); restart(); rate = 0; emit('harbor', { harbor: 0, name: FJ.HARBORS[0].name, reset: true }); }
    };
  };
}
