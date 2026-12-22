// Small, dependency-free motion layer. Everything here is progressive: without JS or with
// reduced motion, the page is complete and static.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reveal: things below the fold drop in, notes write on, pen strokes draw, once each.
// Only elements that start off-screen are hidden, so nothing visible on load flashes or waits.
const scope = [...document.querySelectorAll('main, #contact, .foot')];
const pick = (sel) => scope.flatMap((s) => [...s.querySelectorAll(sel)]);
if (!reduce && 'IntersectionObserver' in window) {
  // Read all positions first, then write classes, so layout is measured once.
  const H = innerHeight * 0.95;
  const below = (els) => els.filter((el) => el.getBoundingClientRect().top > H);
  const drops = below(pick('.print, .paper.card, .sticky, .cut, .pol, .env, .rows li, .spines li, [data-rv]'));
  const notes = below(pick('.kicker, p.hand, .mnote > .hand'));
  const pens = below(pick('svg').filter((el) => el.querySelector('.pen') && !el.closest('.hero')));
  const set = new Set(drops);
  const inside = (el) => { for (let p = el.parentElement; p; p = p.parentElement) if (set.has(p)) return true; return false; };
  const tag = new Map();
  drops.forEach((el) => { if (!inside(el)) tag.set(el, 'rv'); });
  notes.forEach((el) => { if (!inside(el)) tag.set(el, 'rv-w'); });
  pens.forEach((el) => { if (!inside(el)) tag.set(el, 'rv-d'); });
  for (const [el, c] of tag) el.classList.add(c);
  const triggers = pick('.env-wrap');
  const io = new IntersectionObserver((entries) => {
    let k = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.style.setProperty('--d', `${Math.min(k++ * 0.07, 0.5)}s`);
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
  for (const [el] of tag) io.observe(el);
  triggers.forEach((el) => io.observe(el));
}

// Hero collage follows the pointer a little (fine pointers only, only while the hero is on screen).
const hz = document.querySelector('.hz');
if (hz && !reduce && matchMedia('(pointer:fine)').matches) {
  let raf = 0, x = 0, y = 0, on = true;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(hz);
  addEventListener('pointermove', (ev) => {
    if (!on) return;
    x = ev.clientX / innerWidth - 0.5; y = ev.clientY / innerHeight - 0.5;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; hz.style.setProperty('--px', x.toFixed(3)); hz.style.setProperty('--py', y.toFixed(3)); });
  }, { passive: true });
}

// The shelf's handwritten note follows the spine you point at and reads its caption.
const stage = document.querySelector('.stage');
if (stage) {
  const note = stage.querySelector('.start'), arr = stage.querySelector('.a-start');
  const lis = [...stage.querySelectorAll('.spines li')];
  if (note && arr && lis.length) {
    const base = lis[0].offsetLeft;
    const go = (li) => {
      const dx = li.offsetLeft - base + (li.offsetWidth - lis[0].offsetWidth) / 2;
      note.textContent = li.dataset.hand;
      // keep long captions on the stage: shift the note left near the right end, the arrow stays on the spine
      const over = note.offsetLeft + dx + note.offsetWidth - (stage.offsetWidth - 8);
      note.style.translate = `${dx - Math.max(0, over)}px 0`;
      arr.style.translate = `${dx}px 0`;
    };
    lis.forEach((li) => { li.addEventListener('pointerenter', () => go(li)); li.addEventListener('focusin', () => go(li)); });
    const reset = () => { note.style.translate = ''; arr.style.translate = ''; note.textContent = 'start here!'; };
    stage.addEventListener('pointerleave', reset);
    stage.addEventListener('focusout', (e) => { if (!stage.contains(e.relatedTarget)) reset(); });
  }
}
