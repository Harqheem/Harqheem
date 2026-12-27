// POST { id, code } → records that the film was played (only after the code checks out).
import { body, json, unlock, logEvent, validId } from '../_for.js';

export async function POST(request) {
  const { id, code } = await body(request);
  if (!validId(id) || !code) return json({ error: 'bad request' }, 400);
  const p = await unlock(id, code);
  if (!p) return json({ error: 'wrong code' }, 401);
  await logEvent(id, 'play', request);
  return json({ ok: true });
}
