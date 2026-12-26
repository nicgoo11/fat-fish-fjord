/* Fat Fish Fjord: talks to /api/save, which keeps the progress outside this page's own storage. */
{
  const FJ = window.FJ, KEY = 'fat-fish-fjord-code', OFTEN = 10 * 60e3, LEAVING = 90e3; // online writes are limited per month, see api/save.js
  const remember = c => { try { localStorage.setItem(KEY, c); } catch { /* the server's cookie remembers it too */ } };
  let code = ''; try { code = localStorage.getItem(KEY) || ''; } catch { /* no storage */ }
  let store = '', ready = false, missing = false, busy = false, keptAt = 0, pulledAt = 0;

  const call = async (body, headers, leaving, as = code) => {
    if (as) headers['x-save-code'] = as;
    if (body) headers['content-type'] = 'application/json';
    const r = await fetch('/api/save', { method: body ? 'POST' : 'GET', headers, body, cache: 'no-store', keepalive: !!leaving, signal: AbortSignal.timeout(9000) });
    if (!(r.headers.get('content-type') || '').includes('json')) { missing = r.status === 404; throw new Error('No save server here'); }
    const d = await r.json(); if (!r.ok && r.status !== 409) throw new Error(d.error);
    return { ...d, status: r.status };
  };
  // A player's own code, made here so that two saves sent at once share it. Same letters as in api/save.js.
  const LETTERS = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  const newCode = () => { let c = ''; while (c.length < 16) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (c.length < 16 && b < 240) c += LETTERS[b % 30]; return c.match(/.{4}/g).join('-'); };
  const learn = d => { ready = true; if (d.store) store = d.store; if (d.code && d.code !== code) { code = d.code; remember(code); } };

  FJ.cloud = {
    // 'online' (own code, any device), 'browser' (server cookie) or '' (not reached yet)
    get store() { return store; }, get code() { return store === 'online' ? code : ''; },
    // The kept save, null when there is none, undefined when the server cannot be reached.
    async pull() { if (missing || Date.now() - pulledAt < 20e3) return undefined; try { const d = await call(null, {}); learn(d); pulledAt = Date.now(); return d.save || null; } catch { return undefined; } },
    // Sends progress; `now` asks for the online copy at once. Answers the kept save instead when that one is further along.
    // Never sends before a first pull has worked.
    async push(save, now, leaving) {
      if (!ready || missing || busy && !leaving) return null;
      if (store === 'online' && !code) remember(code = newCode());
      const online = now || Date.now() - keptAt > (leaving ? LEAVING : OFTEN), before = keptAt;
      if (online) keptAt = Date.now(); // counted when sent: leaving a page can fire twice
      busy = true;
      try { const d = await call(JSON.stringify(save), online ? { 'x-keep-online': '1' } : {}, leaving); learn(d); if (online && !d.kept) keptAt = before; return d.status === 409 ? d.save : null; }
      catch { if (online) keptAt = before; return null; } finally { busy = false; }
    },
    // Switches this browser to the progress behind another device's code.
    async open(c) { const d = await call(null, { 'x-open-code': '1' }, false, c); if (!d.save) return null; code = c; remember(c); return d.save; }
  };
}
