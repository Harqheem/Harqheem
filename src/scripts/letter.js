// Drafts a project enquiry letter. Asks /api/letter (Claude) first and falls back to a
// template written here, so the feature still works when the API is unavailable.
const clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

const lower = (s) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

export function templateLetter({ service, note, name }) {
  const what = lower(service);
  const lines = [
    'Hi Akeem,',
    '',
    `I came across your portfolio and I’d like to talk about ${/^(a|an|the)\s/i.test(what) ? what : `some ${what} work`}.`,
  ];
  if (note) lines.push('', `A bit about the project: ${lower(note).replace(/[.\s]+$/, '')}.`);
  lines.push(
    '',
    'I’d love to hear how you would approach it, what you would need from us to get started, and when you might be free.',
    '',
    'Could we set up a short call this week or next?',
    '',
    'Thanks,',
    name || '[Your name]',
  );
  return { subject: `${service}: project enquiry`, body: lines.join('\n') };
}

export async function draftLetter(input) {
  const data = { service: clean(input.service, 60), note: clean(input.note, 600), name: clean(input.name, 60) };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch('/api/letter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: ctrl.signal,
    });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    if (typeof j.body !== 'string' || j.body.length < 40) throw new Error('empty');
    return { subject: clean(j.subject, 120) || `${data.service}: project enquiry`, body: j.body.slice(0, 1800) };
  } catch {
    return templateLetter(data);
  } finally {
    clearTimeout(timer);
  }
}
