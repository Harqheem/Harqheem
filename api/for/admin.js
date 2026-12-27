// The private viewing page's API. Every call needs the admin key.
// POST { key, action: 'list' }                      → every film with its link and plays
// POST { key, action: 'create', name, url? }        → new film; with url the video is copied from it,
//                                                      otherwise the answer has an upload link
// POST { key, action: 'upload', id }                → a fresh upload link for that film's video
// POST { key, action: 'delete', id }                → removes the film, its video and its plays
import { body, json, isAdmin, makeToken, makeCode, validId, readPitch, savePitch, uploadLink, listAll, removePitch, parseEvent } from '../_for.js';
import { put } from '@vercel/blob';

const SITE = 'https://www.harqheem.com';
const link = (p) => `${SITE}/for/${p.id}/?code=${p.code}`;

export async function POST(request) {
  const b = await body(request);
  if (!isAdmin(b.key)) return json({ error: 'wrong key' }, 401);

  if (b.action === 'list') {
    const pitches = await listAll('pitches/');
    const events = (await listAll('plays/')).map((x) => parseEvent(x.pathname)).filter(Boolean);
    const films = (await listAll('films/')).reduce((m, x) => (m[x.pathname] = x.size, m), {});
    const items = await Promise.all(pitches.map(async (x) => {
      const p = await readPitch(x.pathname.slice(8, 14), true);
      if (!p) return null;
      const ev = events.filter((e) => e.id === p.id).sort((a, c) => a.at.localeCompare(c.at));
      return { ...p, link: link(p), hasFilm: Boolean(films[p.film]), filmBytes: films[p.film] || 0, events: ev };
    }));
    return json({ items: items.filter(Boolean).sort((a, c) => c.created.localeCompare(a.created)) });
  }

  if (b.action === 'create') {
    const name = String(b.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!name) return json({ error: 'name needed' }, 400);
    let id;
    for (let i = 0; i < 5 && !id; i++) { const t = makeToken(6); if (!(await readPitch(t, true))) id = t; }
    const p = { id, name, code: makeCode(), film: `films/${id}/${makeToken(10)}.mp4`, created: new Date().toISOString() };
    if (b.url) {
      let src;
      try { src = new URL(b.url, SITE); } catch { return json({ error: 'bad link' }, 400); }
      if (src.protocol !== 'https:') return json({ error: 'https links only' }, 400);
      const r = await fetch(src);
      if (!r.ok || !r.body) return json({ error: `could not fetch the film (${r.status})` }, 400);
      await put(p.film, r.body, { access: 'private', contentType: 'video/mp4', addRandomSuffix: false, allowOverwrite: true });
    }
    await savePitch(p);
    return json({ item: { ...p, link: link(p) }, upload: b.url ? null : await uploadLink(p.film) });
  }

  if (b.action === 'upload') {
    const p = await readPitch(b.id, true);
    if (!p) return json({ error: 'not found' }, 404);
    return json({ upload: await uploadLink(p.film) });
  }

  if (b.action === 'delete') {
    if (!validId(b.id)) return json({ error: 'bad id' }, 400);
    return json({ removed: await removePitch(b.id) });
  }

  return json({ error: 'unknown action' }, 400);
}
