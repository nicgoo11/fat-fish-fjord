/* Fat Fish Fjord: starts everything, runs the loop, keeps the save. */
{
  const FJ = window.FJ, KEY = 'fat-fish-fjord-v1';
  const boot = document.getElementById('boot'), msg = document.getElementById('bootmsg');
  const fail = text => { msg.textContent = text; };

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const store = data => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode: play on without a save */ } };

  // Which of two saves is further along: a later start-over wins, then more earned in all, then the newer one. api/save.js has the same rule.
  const ahead = (a, b) => !!a && a.v === 1 && (!b || ((a.epoch || 0) - (b.epoch || 0) || a.earned - b.earned || a.at - b.at) > 0);
  const wait = ms => new Promise(done => setTimeout(done, ms));

  // A save as text, for carrying progress to another device where no save server is there to do it.
  const pack = save => { const { goods, ...rest } = save; return 'FFF1.' + btoa(JSON.stringify(rest)); };
  const unpack = text => { try { const s = JSON.parse(atob(text.slice(5))); return s.v === 1 && s.earned >= 0 ? s : null; } catch { return null; } };

  let started = false;
  const start = async hot => {
    if (started) return; started = true;
    if (!window.THREE) return fail('The 3D engine did not load. Check your connection and reload.');
    let kept = load(); if (ahead(hot, kept)) kept = hot;
    const cloud = FJ.cloud, first = cloud?.pull(); // only the hosted version has a save server
    let late = false;
    if (cloud) {
      if (!kept) msg.textContent = 'Looking for your saved game…';
      const save = await Promise.race([first, wait(kept ? 2500 : 7000).then(() => { late = true; })]);
      if (!late && ahead(save, kept)) { kept = save; store(save); }
    }
    let epoch = kept?.epoch || 0, leaving = false;  // epoch counts start-overs; leaving: another save takes over and the page reloads
    const sim = FJ.createSim(kept), canvas = document.getElementById('view');
    let world;
    try { world = FJ.createWorld(canvas, sim); }
    catch (e) { console.error(e); return fail('This browser cannot show 3D graphics, which the game needs.'); }
    const ui = FJ.createUI(document.getElementById('ui'), sim, world);
    const game = FJ.game = { sim, world, ui, paused: false, manual: false, timeScale: 1 };

    const cos = Math.cos(FJ.CFG.camYaw), sin = Math.sin(FJ.CFG.camYaw);
    const input = { x: 0, z: 0 };
    // One frame. Tests set game.manual = true and call game.tick themselves.
    game.tick = dt => {
      const i = ui.input;                       // screen direction, y down, length 0..1
      input.x = cos * i.x + sin * i.y; input.z = -sin * i.x + cos * i.y;
      const events = game.paused ? [] : sim.step(dt * game.timeScale, input);
      world.render(dt, events); ui.update(dt, events);
    };

    // Sharpness steps down on its own when a phone cannot keep up.
    let sharp = 2, slow = 0, seen = 0;
    const fit = () => world.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, sharp));
    const watchSpeed = ms => {
      if (ms > 200) return;                     // a pause, not a slow frame
      slow += ms; seen++;
      if (seen < 90) return;
      if (slow / seen > 25 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; fit(); }
      slow = seen = 0;
    };
    addEventListener('resize', fit); fit();

    // Each save is stamped later than the one it grew from, even when another device's clock runs ahead of this one.
    let stamp = kept?.at || 0;
    const snap = () => ({ ...sim.save(), epoch, at: stamp = Math.max(Date.now(), stamp + 1) });
    const save = game.save = () => { if (!leaving) store(snap()); };
    // Take over a save from somewhere else: write it, then reload into it.
    const adopt = other => { leaving = true; store(other); if (load()?.at === other.at) location.reload(); else leaving = false; };
    const sync = async (now, away) => { if (leaving || !cloud) return; const other = await cloud.push(snap(), now, away); if (other && !document.hidden && ahead(other, snap())) adopt(other); };
    const check = async () => { const other = await cloud.pull(); if (!leaving && ahead(other, snap())) adopt(other); };
    if (late) first.then(other => { if (ahead(other, kept)) adopt(other); });
    game.wipe = () => { sim.reset(); epoch++; save(); sync(true); };

    // Only the page in view saves. One left open in the background would otherwise keep writing old progress over newer.
    setInterval(() => { if (!document.hidden) save(); }, 4000);
    if (cloud) setInterval(() => { if (!document.hidden) cloud.store ? sync() : check(); }, 30000);
    const bye = () => { save(); sync(false, true); };
    addEventListener('pagehide', bye);
    document.addEventListener('visibilitychange', () => { if (document.hidden) bye(); else if (cloud) check(); });
    window.claude?.hot?.snapshot?.(snap);

    // For the settings panel: where progress is kept, the code that carries it, and using such a code.
    game.where = () => cloud?.store === 'online' ? 'Progress is saved online and in this browser.' : 'Progress is saved in this browser.';
    game.code = () => { sync(true); return cloud?.code || pack(snap()); }; // the other device should find the latest
    game.useCode = async text => {
      text = text.trim();
      const carried = text.startsWith('FFF1.') && unpack(text);
      if (carried) { const next = { ...carried, epoch: Math.max(epoch, carried.epoch || 0) + 1, at: Date.now() }; await cloud?.push(next, true); adopt(next); return ''; }
      if (cloud?.store !== 'online' || !/^[2-9A-Z]{4}(-[2-9A-Z]{4}){3}$/i.test(text)) return 'That is not a progress code.';
      if (text.toUpperCase() === cloud.code) return 'This device already uses that code.';
      try { const other = await cloud.open(text.toUpperCase()); if (!other) return 'No progress found for that code.'; adopt(other); return ''; } catch { return 'The save server is not answering. Try again.'; }
    };
    if (cloud) wait(8000).then(() => sync()); // a new player gets a code soon after starting

    let last = performance.now();
    const loop = now => {
      requestAnimationFrame(loop);
      const gap = now - last, dt = Math.min(0.05, gap / 1000); last = now;
      if (!game.manual && !document.hidden) watchSpeed(gap);
      if (!game.manual && !document.hidden && dt > 0) game.tick(dt);
    };
    game.tick(0.016);
    requestAnimationFrame(loop);
    setTimeout(() => boot.classList.add('gone'), 250);
  };

  const h = window.claude?.hot;
  if (h?.ready) { h.ready(start); setTimeout(() => start(null), 1500); } else start(h?.data ?? null);
}
