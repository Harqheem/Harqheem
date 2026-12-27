// Shared code for the private film pages at /for/<id>/.
// Everything about a film (startup name, code, video, plays) lives in a PRIVATE Vercel Blob
// store connected to this project. Nothing of it is ever committed: this repository is public.
//
// Store layout:
//   pitches/<id>.json            { id, name, code, film, created }
//   films/<id>/<random>.mp4      the video (private; served only through a signed link)
//   plays/<id>/<time>_<kind>_<country>.json   one empty record per open or play
import { get, put, list, del, issueSignedToken, presignUrl } from '@vercel/blob';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';

// The private viewing page (/for/admin/) unlocks with a key whose SHA-256 is below.
// To change the key: hash a new one and replace this value.
const ADMIN_HASH = 'af99d88a46f75bd7440e7ba4c9b30a4a8d71d56b5475b57bc1266dd360989d0f';

const ABC = 'abcdefghjkmnpqrstuvwxyz23456789'; // no 0/o, 1/l/i
export const makeToken = (n) => Array.from({ length: n }, () => ABC[randomInt(ABC.length)]).join('');
// Founder codes are six digits (the user's choice, 27 Dec).
export const makeCode = () => String(randomInt(1000000)).padStart(6, '0');
export const validId = (s) => typeof s === 'string' && /^[a-z0-9]{6}$/.test(s);
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 32);

const same = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
export const isAdmin = (key) => same(createHash('sha256').update(String(key ?? '')).digest('hex'), ADMIN_HASH);

export const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
});
export const body = async (request) => { try { return await request.json(); } catch { return {}; } };

export async function readPitch(id, fresh = false) {
  if (!validId(id)) return null;
  try {
    const r = await get(`pitches/${id}.json`, { access: 'private', useCache: !fresh });
    if (!r || r.statusCode !== 200) return null;
    return JSON.parse(await new Response(r.stream).text());
  } catch { return null; }
}
export const savePitch = (p) => put(`pitches/${p.id}.json`, JSON.stringify(p), {
  access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true,
});

// Checks a founder's code against the stored one. Returns the pitch, or null.
export async function unlock(id, code) {
  const p = await readPitch(id);
  if (!p) return null;
  return same(norm(code), norm(p.code)) ? p : null;
}

export async function filmLink(p, minutes = 120) {
  const validUntil = Date.now() + minutes * 60 * 1000;
  const token = await issueSignedToken({ pathname: p.film, operations: ['get'], validUntil });
  const { presignedUrl } = await presignUrl(token, { operation: 'get', pathname: p.film, access: 'private', validUntil });
  return presignedUrl;
}

export async function uploadLink(pathname) {
  const validUntil = Date.now() + 30 * 60 * 1000;
  const token = await issueSignedToken({
    pathname, operations: ['put'], validUntil,
    allowedContentTypes: ['video/mp4'], maximumSizeInBytes: 300 * 1024 * 1024,
  });
  const { presignedUrl } = await presignUrl(token, {
    operation: 'put', pathname, access: 'private', validUntil,
    allowedContentTypes: ['video/mp4'], maximumSizeInBytes: 300 * 1024 * 1024,
    addRandomSuffix: false, allowOverwrite: true,
  });
  return presignedUrl;
}

// One small record per event; the details are in the file name, so listing is enough to read them.
export async function logEvent(id, kind, request) {
  const country = (request.headers.get('x-vercel-ip-country') || 'xx').toLowerCase().replace(/[^a-z]/g, '').slice(0, 2) || 'xx';
  const at = new Date().toISOString().replace(/[:.]/g, '-');
  try {
    await put(`plays/${id}/${at}_${kind}_${country}_${makeToken(4)}.json`, '{}', {
      access: 'private', contentType: 'application/json', addRandomSuffix: false,
    });
  } catch { /* counting must never break the page */ }
}

export async function listAll(prefix) {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

export async function removePitch(id) {
  const blobs = [...await listAll(`plays/${id}/`), ...await listAll(`films/${id}/`), ...await listAll(`pitches/${id}.json`)];
  if (blobs.length) await del(blobs.map((b) => b.url));
  return blobs.length;
}

export const parseEvent = (pathname) => {
  const m = pathname.match(/^plays\/([a-z0-9]{6})\/(\d{4}-\d\d-\d\dT\d\d)-(\d\d)-(\d\d)-(\d{3})Z_(open|play)_([a-z]{2})_/);
  if (!m) return null;
  return { id: m[1], at: `${m[2]}:${m[3]}:${m[4]}.${m[5]}Z`, kind: m[6], country: m[7] };
};
