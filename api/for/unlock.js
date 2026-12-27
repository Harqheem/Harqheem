// POST { id, code } → { name, film } when the code is right. The film link expires after two hours.
import { body, json, unlock, filmLink, logEvent, validId } from '../_for.js';

// Wrong tries are limited per visitor and per film, and each wrong try is slowed down.
// A six-digit code has a million possibilities, so guessing at this rate would take years.
const tries = new Map();
const PER_VISITOR = 8, PER_FILM = 30, WINDOW = 15 * 60 * 1000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const recent = (k, now) => (tries.get(k) || []).filter((t) => now - t < WINDOW);

export async function POST(request) {
  const { id, code } = await body(request);
  if (!validId(id) || !code) return json({ error: 'bad request' }, 400);

  const who = `${(request.headers.get('x-forwarded-for') || '').split(',')[0].trim()}|${id}`, film = `film|${id}`;
  const now = Date.now();
  const mine = recent(who, now), all = recent(film, now);
  if (mine.length >= PER_VISITOR || all.length >= PER_FILM) return json({ error: 'too many tries' }, 429);

  const p = await unlock(id, code);
  if (!p) {
    tries.set(who, [...mine, now]);
    tries.set(film, [...all, now]);
    if (tries.size > 5000) tries.clear();
    await wait(600);
    return json({ error: 'wrong code' }, 401);
  }
  await logEvent(id, 'open', request);
  return json({ name: p.name, film: await filmLink(p) });
}
