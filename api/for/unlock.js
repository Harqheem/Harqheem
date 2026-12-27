// POST { id, code } → { name, film } when the code is right. The film link expires after two hours.
import { body, json, unlock, filmLink, logEvent, validId } from '../_for.js';

const tries = new Map(); // best-effort, per instance: slows down guessing
const LIMIT = 12, WINDOW = 15 * 60 * 1000;

export async function POST(request) {
  const { id, code } = await body(request);
  if (!validId(id) || !code) return json({ error: 'bad request' }, 400);

  const who = `${(request.headers.get('x-forwarded-for') || '').split(',')[0].trim()}|${id}`;
  const now = Date.now();
  const recent = (tries.get(who) || []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return json({ error: 'too many tries' }, 429);

  const p = await unlock(id, code);
  if (!p) {
    tries.set(who, [...recent, now]);
    return json({ error: 'wrong code' }, 401);
  }
  await logEvent(id, 'open', request);
  return json({ name: p.name, film: await filmLink(p) });
}
