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

    const fresh = () => ({
      time: 0,
      cash: 0,               // in the player's pocket
      earned: 0,             // lifetime
      harbor: 0,             // 0,1,2,3… theme = harbor % 3
      built: {},             // id -> true
      paid: {},              // id -> cash poured in so far
      skills: { boots: 0, arms: 0, pick: 0, pack: 0, haggle: 0 },
      cashPile: [0, 0],      // cash lying on each cash pad
      player: { x: 1.2, z: 2.6, heading: 0, speed: 0, moving: false, towing: 0, straining: false, carry: [],
                wading: false, swing: 0, target: 0 }, // swing: 0 = pick at rest, else 0..1 through one blow at block `target` (it lands at 0.5)
      helpers: [],           // {id, role:'porter'|'hauler'|'breaker', x, z, heading, moving, towing, carry:[], swing, target}
      fish: [],              // {id, kind, state:'leap'|'beached'|'towed'|'queued'|'cutting', x, y, z, heading, t, left, by}
      ice: [],               // blocks: {id, size:'small'|'big', x, z, r, hp, max, fish:[kinds], loot, turn, hurt} hurt: seconds since the last blow
      tray: [],              // kinds, bottom to top
      stock: [[], []],       // kinds lying on each counter
      lines: [[], []],       // customers: {id, want, got, state:'come'|'wait'|'leave', x, z, look, mood, wait}
      rush: 0,               // seconds left of a hungry rush
      nextRush: 60,
      offline: 0,            // cash earned while away, shown once
      stats: { fish: 0, slabs: 0, served: 0, gold: 0, ice: 0 }
    });

    const s = fresh();
    let leapT = 1.2, sawT = 0, pickT = 0, dropT = 0, serveT = [0, 0], cashierT = 0, payTick = 0, fullT = 0, hookT = 0, paying = false, goal = '', richT = 0, iceT = 0, bankT = 0;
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
    const R = C.river;
    const minX = () => s.built.yard ? C.westX0 : C.yard.x0;

    // Solid boxes: [cx, cz, half width, half depth, slip]. With slip, walking straight into one slides the player round it.
    const solids = () => {
      const a = [
        [C.saw.x, C.saw.z, C.saw.w / 2, C.saw.d / 2, 1],
        [C.counters[0].x, C.counters[0].z, C.counters[0].w / 2, 0.45]
      ];
      if (s.built.counter2) a.push([C.counters[1].x, C.counters[1].z, C.counters[1].w / 2, 0.45]);
      if (s.built.smoke) a.push([-12.5, 2.4, 1.7, 1.4, 1]);
      return a;
    };
    const collide = (o, r, go) => { // go: this step's walk {x, z}, for the player only
      for (const [cx, cz, hw, hd, slip] of solids()) {
        const dx = o.x - cx, dz = o.z - cz, px = hw + r - Math.abs(dx), pz = hd + r - Math.abs(dz);
        if (px > 0 && pz > 0) {
          if (px < pz) { o.x += Math.sign(dx || 1) * px; if (slip && go && Math.abs(go.z) < Math.abs(go.x) * 0.4) o.z += Math.sign(dz || 1) * Math.abs(go.x) * 0.7; }
          else { o.z += Math.sign(dz || 1) * pz; if (slip && go && Math.abs(go.x) < Math.abs(go.z) * 0.4) o.x += Math.sign(dx || 1) * Math.abs(go.z) * 0.7; }
        }
      }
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
          if (s.tray.length < C.tray.cap) sawT += dt;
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
      const fish = size === 'small' ? [T === 0 ? (any() < 0.45 ? 'tuna' : 'salmon') : T === 1 ? 'tuna' : any() < 0.5 ? 'glacier' : 'tuna']
        : [T === 2 ? 'glacier' : 'tuna', T === 0 ? 'salmon' : T === 1 ? (any() < 0.4 ? 'glacier' : 'tuna') : 'glacier'];
      if (any() < 0.1) fish[0] = 'gold';
      const k = R[size];
      s.ice.push({ id: nextId++, size, x, z: R.z0 + 1.5 + any() * (R.z1 - R.z0 - 2.9), r: k.r, hp: k.hp, max: k.hp, fish, loot: any() < (size === 'big' ? 0.65 : 0.12), turn: any() * 6.28, hurt: 9 });
    };
    const bankFish = () => s.fish.reduce((n, f) => n + (f.from && (f.state === 'leap' || f.state === 'beached') ? 1 : 0), 0);
    const strike = (b, power, helper) => {
      b.hp -= power; b.hurt = 0;
      if (b.hp > 0.001) return emit('chip', { x: b.x, z: b.z, id: b.id, size: b.size, k: b.hp / b.max, helper });
      s.ice.splice(s.ice.indexOf(b), 1); s.stats.ice++;
      emit('shatter', { x: b.x, z: b.z, id: b.id, size: b.size, fish: b.fish, helper });
      b.fish.forEach((kind, i) => {
        const taken = l => s.fish.some(f => f.slot === l && (f.state === 'leap' || f.state === 'beached'));
        const open = R.bank.filter(l => !taken(l)).sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0];
        const slot = open || { x: clamp(b.x + (Math.random() - 0.5) * 3, R.x0 + 2, 4.5), z: 9.3 };
        if (kind === 'gold') emit('gold', { x: b.x, z: b.z });
        s.stats.fish++;
        s.fish.push({ id: nextId++, kind, state: 'leap', x: b.x, y: 0, z: b.z, heading: -Math.PI / 2, t: -i * 0.12, left: FISH[kind].slabs, by: 0, slot, from: { x: b.x, z: b.z } });
      });
      if (b.loot) {
        const amount = Math.round(18 * priceOf(['salmon', 'tuna', 'glacier'][tier()]));
        s.cash += amount; s.earned += amount; emit('treasure', { x: b.x, z: b.z, amount });
      }
    };
    // One swing of a pick at the nearest block in reach, for the player and the ice breaker alike.
    const swingAt = (who, reach, power, dt, helper) => {
      const b = s.ice.filter(b => dist(b, who) - b.r < reach).sort((a, c) => dist(a, who) - a.r - dist(c, who) + c.r)[0];
      if (!b) { who.swing = 0; who.target = 0; return null; }
      const was = who.swing; who.target = b.id; who.swing = was + dt / R.swing;
      if (!who.moving) who.heading = turn(who.heading, Math.atan2(b.x - who.x, b.z - who.z), Math.min(1, dt * 12));
      if (was < 0.5 && who.swing >= 0.5) strike(b, power, helper);
      if (who.swing >= 1) who.swing = 0.001;
      return b;
    };
    const stepIce = dt => {
      const p = s.player;
      p.wading = s.built.ice && p.z > R.z0;
      if (!s.built.ice) { p.swing = 0; return; }
      if (iceT === 0 && !s.ice.length) { addBlock(-3.4, 'small'); addBlock(0.4, 'big'); addBlock(4.4, 'small'); } // the river opens with something to smash
      iceT += dt;
      if (iceT > R.every && s.ice.length < R.max) { iceT = 0.001; addBlock(R.x0 - 2.2); }
      for (const b of s.ice) { b.x += R.flow * dt * (b.size === 'big' ? 0.8 : 1); b.hurt += dt; b.turn += dt * 0.12; }
      for (let i = 0; i < s.ice.length; i++) for (let j = i + 1; j < s.ice.length; j++) {
        const a = s.ice[i], b = s.ice[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, gap = a.r + b.r + 0.1 - d;
        if (gap > 0) { const m = gap / d * Math.min(0.5, dt * 5); a.x -= dx * m; a.z -= dz * m; b.x += dx * m; b.z += dz * m; }
      }
      for (const b of s.ice) { // blocks are solid but give way a little when leaned on
        const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 1, gap = b.r + C.player.r - d;
        if (gap > 0) { p.x += dx / d * gap * 0.8; p.z += dz / d * gap * 0.8; b.x -= dx / d * gap * 0.2; b.z -= dz / d * gap * 0.2; collide(p, C.player.r); }
        b.z = clamp(b.z, R.z0 + b.r * 0.8, R.z1 - b.r * 0.5);
      }
      s.ice = s.ice.filter(b => b.x < C.yard.x1 + 5);

      bankT -= dt;
      const room = bankFish() < 6;
      if (p.towing || !room) {
        p.swing = 0; p.target = 0;
        if (!room && !p.towing && bankT <= 0 && s.ice.some(b => dist(b, p) - b.r < 1)) { bankT = 3; emit('bank-full', { x: p.x, z: p.z }); }
      } else swingAt(p, 0.95, pickPower(), dt, false);
    };

    // Which counter should a carrier serve? The one with the least stock; on a tie, not the one served last.
    const openCounters = () => s.built.counter2 ? [0, 1] : [0];
    const neediest = last => openCounters().sort((a, b) => s.stock[a].length - s.stock[b].length || (a === last) - (b === last))[0];

    const stepPlayer = (dt, input) => {
      const p = s.player, mag = Math.min(1, Math.hypot(input.x, input.z));
      const f = s.fish.find(f => f.state === 'towed' && f.by === 'player');
      const share = (f ? towShare(FISH[f.kind].weight) : 1) * (p.wading ? R.wade : 1);
      const v = mag > 0.08 ? walkSpeed() * share * Math.min(1, mag * 1.15) : 0;
      p.speed += (v - p.speed) * Math.min(1, dt * 14);
      p.moving = mag > 0.08;
      p.straining = !!f && p.moving && share < 0.55;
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
        hookT = near && toward && !paying ? hookT + dt : 0;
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
      const pad = pads().find(b => Math.hypot(p.x - b.x, p.z - b.z) < 1.15);
      s.onPad = pad ? pad.id : '';
      paying = !!pad && s.cash >= 1 && !(p.moving && p.speed > walkSpeed() * share * 0.6);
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

    const hire = role => {
      const at = { porter: { x: -5.6, z: -2.4 }, hauler: { x: 1.5, z: 6.4 }, breaker: { x: -4.4, z: 9.4 } }[role];
      s.helpers.push({ id: nextId++, role, ...at, heading: 0, moving: false, towing: 0, carry: [], wait: 0, swing: 0, target: 0 });
    };

    const finish = b => {
      if (b.id === 'ship') return sail();
      s.built[b.id] = true; delete s.paid[b.id];
      if (b.id === 'porter' || b.id === 'hauler' || b.id === 'breaker') hire(b.id);
      emit('build', { id: b.id, name: b.name, x: b.x, z: b.z });
      collide(s.player, C.player.r);
    };

    const sail = () => {
      const keep = { cash: s.cash, earned: s.earned, harbor: s.harbor + 1, skills: s.skills, stats: s.stats };
      Object.assign(s, fresh(), keep); leapT = 1.2; sawT = 0; serveT = [0, 0]; iceT = 0;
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
        } else if (h.role === 'breaker') {
          // Works the middle of the river, and rests while the bank is crowded.
          const b = bankFish() < 4 && s.ice.filter(b => b.x > R.x0 + 0.6 && b.x < C.yard.x1 - 1).sort((a, c) => dist(a, h) - dist(c, h))[0];
          if (!b) { h.swing = 0; walkTo(h, -4.4, 9.6, C.porter.speed * 0.7, dt, 0.3); }
          else if (dist(b, h) - b.r > 0.75) { h.swing = 0; walkTo(h, b.x, b.z - b.r - 0.5, C.porter.speed * 0.7, dt, 0.1); }
          else { h.moving = false; swingAt(h, 0.9, 1 + s.harbor * 0.5, dt * 0.7, true); }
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
            const kind = s.stock[i].pop(), amount = priceOf(kind);
            c.got++; serveT[i] = C.serveTime / (s.built.counter2 ? 1.25 : 1); s.cashPile[i] += amount; s.earned += amount; soldWindow += amount;
            emit('sale', { x: c.x, z: c.z, amount, kind, counter: i, rush: s.rush > 0 });
            if (c.got >= c.want) { c.state = 'leave'; c.mood = 1; s.stats.served++; emit('happy', { x: c.x, z: c.z }); }
          }
        }
      }
      if (s.built.cashier) { cashierT -= dt; if (cashierT <= 0) { cashierT = 1.2; [0, 1].forEach(i => s.cashPile[i] > 0 && takeCash(i, s.cashPile[i], true)); } }
    };

    const step = (dt, input = { x: 0, z: 0 }) => {
      dt = Math.min(dt, 0.1); s.time += dt;
      stepPlayer(dt, input); stepIce(dt); stepFish(dt); stepHelpers(dt); stepCustomers(dt);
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
    const nextJob = () => {
      const p = s.player, open = pads();
      if (s.built.ice && !s.stats.ice && !p.towing && !p.carry.length && s.ice.length) { // the first block, whenever the river opens
        const b = s.ice.slice().sort((a, c) => Math.abs(a.x) - Math.abs(c.x))[0];
        return { key: 'ice', x: b.x, z: b.z, text: 'Wade in and smash the ice' };
      }
      if (s.harbor > 0 || s.built.porter) { // later on only a nudge: something has been affordable for a while and may be off screen
        const c = richT > 8 && !p.towing && open.filter(b => s.cash >= b.cost - b.paid).sort((a, b) => a.cost - b.cost)[0];
        return c ? { key: 'build', x: c.x, z: c.z, text: 'You can buy: ' + c.name } : null;
      }
      const b = open[0];
      const n = p.carry.length, tray = s.tray.length, cutting = s.fish.some(f => f.state === 'cutting'), full = n >= Math.min(6, capacity());
      const sell = { key: 'sell', x: C.counters[0].x, z: C.counters[0].z + 1, text: 'Take the slabs to the counter' };
      const cash = { key: 'cash', x: C.cash[0].x, z: C.cash[0].z, text: 'Grab your cash' };
      const pick = { key: 'pick', x: C.tray.x, z: C.tray.z, text: tray && dist(p, C.tray) > C.tray.r + 0.35 ? 'Pick up the slabs' : 'Wait here for the slabs' };
      if (p.towing && tray < C.tray.cap) return { key: 'saw', x: C.saw.x + 1.9, z: C.saw.z, text: 'Drag it to the saw' };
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

    const save = () => ({
      v: 1, at: Date.now(), cash: s.cash + s.cashPile[0] + s.cashPile[1], earned: s.earned, harbor: s.harbor, built: { ...s.built }, paid: { ...s.paid },
      skills: { ...s.skills }, stats: { ...s.stats }, rate,
      goods: { tray: [...s.tray], carry: [...s.player.carry], stock: s.stock.map(k => [...k]) }
    });
    const num = (v, d = 0) => Number.isFinite(v) && v >= 0 ? Math.min(v, 1e60) : d;
    if (saved && saved.v === 1) {
      s.cash = num(saved.cash); s.earned = num(saved.earned); s.harbor = Math.min(99, Math.floor(num(saved.harbor))); rate = num(saved.rate);
      FJ.BUILDS.forEach(b => { if (saved.built?.[b.id] && b.id !== 'ship') s.built[b.id] = true; else if (saved.paid?.[b.id]) s.paid[b.id] = Math.min(cost(b), num(saved.paid[b.id])); });
      FJ.SKILLS.forEach(k => { s.skills[k.id] = clamp(Math.floor(num(saved.skills?.[k.id])), 0, k.max); });
      Object.keys(s.stats).forEach(k => { s.stats[k] = num(saved.stats?.[k]); });
      const kinds = (list, max) => Array.isArray(list) ? list.filter(k => typeof k === 'string' && Object.hasOwn(FISH, k)).slice(0, max) : [];
      s.tray = kinds(saved.goods?.tray, C.tray.cap); s.player.carry = kinds(saved.goods?.carry, capacity());
      s.stock = C.counters.map((c, i) => kinds(saved.goods?.stock?.[i], c.cap));
      if (s.built.porter) hire('porter');
      if (s.built.hauler) hire('hauler');
      if (s.built.breaker) hire('breaker');
      const away = (now - num(saved.at, now)) / 1000;
      // Only a yard that runs itself earns while you are gone: half speed, two hours at most.
      if (away > 90 && s.built.porter && s.built.hauler) { s.offline = Math.floor(rate * 0.5 * Math.min(away, 7200)); s.cash += s.offline; s.earned += s.offline; }
    }

    return {
      state: s, step, hint, pads, cost, skillCost, buySkill, save, capacity, walkSpeed, priceOf, cutTime, pickPower,
      earnRate: () => rate, reset: () => { Object.assign(s, fresh()); leapT = 1.2; sawT = 0; rate = 0; iceT = 0; emit('harbor', { harbor: 0, name: FJ.HARBORS[0].name, reset: true }); }
    };
  };
}
