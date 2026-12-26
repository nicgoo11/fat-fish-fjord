/* Keeps one player's progress, in two places outside the page:
   - a cookie of this browser, set by the server and renewed for 400 days on every save;
   - the project's private Blob store, under the player's own code, so other devices can open it too.
   The free plan allows 2,000 Blob writes and 10,000 reads a month for the whole account, and blocks every store of the account beyond
   that. So the page asks for an online write only now and then (header x-keep-online), and each server instance stops for the day at the
   numbers below. The cookie then still does its job. On a paid plan, raise them. */
const DAILY = { writes: 60, reads: 300 };
import { get, put } from '@vercel/blob';
import { randomInt } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';

const LETTERS = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
const CODE = /^[2-9A-HJKMNP-TV-Z]{4}(-[2-9A-HJKMNP-TV-Z]{4}){3}$/;
const newCode = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('')).join('-');

const cookies = req => Object.fromEntries((req.headers.get('cookie') || '').split(/;\s*/).map(c => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
const cookie = (name, value) => `${name}=${value}; Path=/api; Max-Age=${400 * 24 * 3600}; HttpOnly; Secure; SameSite=Lax`;
const answer = (body, status = 200, set = []) => {
  const h = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' });
  set.forEach(c => h.append('set-cookie', c));
  return new Response(JSON.stringify(body), { status, headers: h });
};

const valid = s => !!s && typeof s === 'object' && s.v === 1 && ['at', 'cash', 'earned', 'harbor'].every(k => Number.isFinite(s[k]) && s[k] >= 0);
const packed = s => {
  const p = v => deflateRawSync(JSON.stringify(v)).toString('base64url'), t = p(s);
  return t.length < 3800 ? t : p({ ...s, goods: undefined }); // a cookie holds 4 KB: rather lose loose slabs than the save
};
const unpacked = t => { try { const s = JSON.parse(inflateRawSync(Buffer.from(t || '', 'base64url'), { maxOutputLength: 20000 })); return valid(s) ? s : null; } catch { return null; } };
// The same rule as in main.js: a later start-over wins, then more earned in all, then the newer one.
const ahead = (a, b) => !!a && (!b || ((a.epoch || 0) - (b.epoch || 0) || a.earned - b.earned || a.at - b.at) > 0);

let day = '', used = {};
const spend = kind => {
  const now = new Date().toISOString().slice(0, 10); if (now !== day) { day = now; used = { writes: 0, reads: 0 }; }
  if (used[kind] >= DAILY[kind]) throw new Error(`Daily limit of ${DAILY[kind]} Blob ${kind} reached`);
  used[kind]++;
};
const online = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const whose = req => { const h = (req.headers.get('x-save-code') || '').toUpperCase(), c = cookies(req).fff_code || ''; return CODE.test(h) ? h : CODE.test(c) ? c : ''; };
const read = async code => {
  if (!code) return null;
  spend('reads');
  const r = await get(`saves/${code}.json`, { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200) return null;
  try { const s = JSON.parse(await new Response(r.stream).text()); return valid(s) ? s : null; } catch { return null; }
};
const write = async (code, save) => { spend('writes'); return put(`saves/${code}.json`, JSON.stringify(save), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' }); };

export async function GET(req) {
  // Opened as a page, by a stray link or from the history: go to the game. The game itself asks with fetch, which does not ask for HTML.
  if ((req.headers.get('accept') || '').includes('text/html')) return new Response(null, { status: 302, headers: { location: '/', 'cache-control': 'no-store' } });
  const here = unpacked(cookies(req).fff_save), switching = req.headers.get('x-open-code') === '1';
  if (online()) try {
    const code = whose(req), there = await read(code);
    if (switching && !there) return answer({ store: 'online', code: '', save: null });
    const save = switching || ahead(there, here) ? there : here;
    return answer({ store: 'online', code, save }, 200, [...(code ? [cookie('fff_code', code)] : []), ...(save ? [cookie('fff_save', packed(save))] : [])]);
  } catch (e) { console.error('Blob read failed:', e.message); if (switching) return answer({ error: 'The save server is not answering.' }, 503); }
  return answer({ store: 'browser', code: '', save: here }, 200, here ? [cookie('fff_save', packed(here))] : []);
}

export async function POST(req) {
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return answer({ error: 'Not allowed.' }, 403);
  let save; try { const t = await req.text(); if (t.length <= 8000) save = JSON.parse(t); } catch { /* answered below */ }
  if (!valid(save)) return answer({ error: 'Not a save.' }, 400);

  const here = unpacked(cookies(req).fff_save);
  if (ahead(here, save)) return answer({ save: here }, 409);
  const set = [cookie('fff_save', packed(save))];
  if (!online()) return answer({ store: 'browser', code: '' }, 200, set);
  if (req.headers.get('x-keep-online') !== '1') return answer({ store: 'online', code: whose(req) }, 200, set);
  try {
    const code = whose(req) || newCode(), there = await read(code);
    if (ahead(there, save)) return answer({ save: there }, 409, [cookie('fff_code', code), cookie('fff_save', packed(there))]);
    await write(code, save);
    return answer({ store: 'online', code, kept: true }, 200, [cookie('fff_code', code), ...set]);
  } catch (e) { console.error('Blob write failed:', e.message); return answer({ store: 'browser', code: '' }, 200, set); }
}
