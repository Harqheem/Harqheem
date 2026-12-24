// Drafts a project enquiry letter from templates, in the browser. Nothing is sent anywhere:
// the visitor edits the letter and sends it from their own email app.
const clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
const lower = (s) => (/^[A-Z](?![A-Z])/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

// One line per service on what the visitor wants help with.
const ASK = {
  'Product design': 'I’m looking for a product designer to help shape our product end to end, from the flows to the final screens.',
  'Web app or dashboard': 'We need a web app (or dashboard) that people can work in every day without getting lost, and I’d like help designing it.',
  'Mobile app': 'We’re planning a mobile app and need someone to design the flows and screens, ready for our developers.',
  'Website or landing page': 'We need a website (or landing page) that explains what we do clearly and gets people to take the next step.',
  'Design system': 'Our screens have grown inconsistent, and we’d like a design system our team can build from.',
  'UX audit': 'We have a product live already and I’d like a fresh pair of eyes on where people get stuck and what to fix first.',
  'Motion design': 'We’d like some motion work, such as a product explainer, a logo animation or micro interactions, to help people understand the product.',
};

export function templateLetter({ service, note, name }) {
  const what = lower(service);
  const ask = ASK[service] || `I’d like to talk about ${/^(a|an|the)\s/i.test(what) ? what : `some ${what} work`}.`;
  const lines = ['Hi Akeem,', '', `I came across your portfolio and liked how you work. ${ask}`];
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
  return templateLetter({ service: clean(input.service, 60), note: clean(input.note, 600), name: clean(input.name, 60) });
}
