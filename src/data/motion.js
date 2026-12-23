// Motion work, grouped by kind. Each kind gets its own page under /motion/<slug>/.
// Add a new kind (e.g. product explainers) by adding an entry here and a page for it.
export const logoFilms = [
  { slug: 'haske', name: 'Haske', secs: 6, how: '3D logo animation', hand: 'built and lit in 3D', line: 'The Haske logo animated in 3D, for a solar monitoring app.', work: '/work/haske/' },
  { slug: 'kanti', name: 'Kanti', secs: 7, how: 'Shape morphing', hand: 'clay → pot → basket → drum', line: 'A ball of clay turns into a pot, a basket and a talking drum, then settles into the logo.', work: '/work/kanti/' },
  { slug: 'pitchpulse', name: 'PitchPulse', secs: 8.2, how: '3D animation', hand: 'into the net!', line: 'A football flies in 3D and lands in the net, where the logo waits. Unofficial fan concept.', work: '/work/pitchpulse/' },
  { slug: 'tirela', name: 'Tirela', secs: 8.9, how: 'Kinetic typography', hand: 'lorry sayings, set moving', line: 'Sayings painted on Nigerian lorries move across the frame and spell out the brand.', work: '/work/tirela/' },
  { slug: 'quad', name: 'Quad', secs: 9, how: 'Stroke reveal', hand: 'one line, a whole campus', line: 'One pen line draws a campus, then draws the logo.', work: '/work/quad/' },
  { slug: 'nitpeck', name: 'Nitpeck', secs: 5.4, how: '3D blocks', hand: 'a wall of code, tidied', line: 'A wall of 3D blocks rearranges into the logo of an AI code review tool.' },
  { slug: 'longstem', name: 'Longstem', secs: 6.8, how: 'Woodcut illustration', hand: 'grows, blooms, snip', line: 'A woodcut tulip grows, blooms and is snipped, for a flower delivery service.' },
  { slug: 'kempt', name: 'Kempt', secs: 6.8, how: 'Cloth folding', hand: 'folded like a pocket square', line: 'A cloth folds itself into a pocket square, for a laundry and garment care service.' },
  { slug: 'uncoil', name: 'Uncoil', secs: 8, how: 'Character animation', hand: 'stretch it out', line: 'A striped figure stretches through the letters of the name, for a daily stretching app.' },
  { slug: 'handsel', name: 'Handsel', secs: 8, how: 'Handwriting in ink', hand: 'signed in wet ink', line: 'A pen signs the name in wet ink, for a tool that handles client contracts and deposits.' },
];
export const explainerFilms = [
  { slug: 'kawo', name: 'Kawo', secs: 60, voice: 'Voiceover', hand: 'the barcode becomes the city', line: 'A delivery app. Buyer, rider and seller each ask one question about a parcel, and the barcode on its label becomes the city that answers them.', work: '/work/kawo/' },
  { slug: 'orgi', name: 'Orgi', secs: 64.5, voice: 'Voiceover', hand: 'nine steps, one huge shelf', line: 'Next-day shopping. One huge shelf of small rooms walks through an order in nine steps, from search to opening the box.', work: '/work/orgi/' },
  { slug: 'ledgerly', name: 'Ledgerly', secs: 47.5, voice: 'Voiceover', hand: 'one till roll, start to end', line: 'Expense tracking that works offline. One till roll runs through the whole film, from a paper receipt to the monthly total.', work: '/work/ledgerly/' },
  { slug: 'escrowbridge', name: 'EscrowBridge', secs: 58.5, voice: 'Voiceover', hand: 'held, released or disputed', line: 'Escrow for freelance work. The story happens inside an engraved banknote that is held, released or disputed in milestones.', work: '/work/escrowbridge/' },
  { slug: 'speedy', name: 'Speedy Card Lister AI', secs: 42.5, voice: 'Music, no voiceover', hand: 'up to a hundred cards at once', line: 'Sports cards listed for sale straight from their photos: the AI reads each card, fills in the details and lists it on eBay, Shopify or both. Everything in the film is a card, up to a hundred of them at once.', work: '/work/speedy/' },
  { slug: 'haske', name: 'Haske', secs: 69.9, voice: 'Voiceover', hand: 'hours, not percentages', line: 'Home solar and battery. A battery percentage breaks into hours, so you can see whether the lights will last until sunrise.', work: '/work/haske/' },
];
export const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const sum = (a) => Math.round(a.reduce((s, f) => s + f.secs, 0));
const total = sum(logoFilms);
export const kinds = [
  { slug: 'logo-animations', name: 'Logo animations', dir: 'logo', hand: 'ten logos, five to nine seconds each', picks: ['quad', 'longstem', 'haske'], films: logoFilms, blurb: `Ten short films, ${total} seconds in all: each one starts from what the product does and ends on its logo.` },
  { slug: 'product-explainers', name: 'Product explainers', dir: 'explainers', hand: 'one idea, one film', picks: ['ledgerly', 'kawo', 'speedy'], films: explainerFilms, blurb: `${words[explainerFilms.length]} films, about ${Math.round(sum(explainerFilms) / 60)} minutes in all. Each one takes a single idea from the product and builds the whole film around it.` },
];
export const secs = (s) => `${Number.isInteger(s) ? s : s.toFixed(1)} s`;
