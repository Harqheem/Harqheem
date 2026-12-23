// Micro interaction sets. Covers preview silently on hover (nothing downloads before),
// "Watch the set" swaps in the combined film with sound and controls,
// clips preview on hover and play with sound on press. One sound at a time.
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const stopAll = (keep) => document.querySelectorAll('.set video').forEach((v) => { if (v !== keep && !v.paused) v.pause(); });
document.querySelectorAll('.set').forEach((s) => {
  const v = s.querySelector('.scr video'), go = s.querySelector('.go'), scr = s.querySelector('.scr');
  let watching = false;
  if (fine) {
    scr.addEventListener('pointerenter', () => { if (watching) return; v.muted = true; v.loop = true; v.play().catch(() => {}); });
    scr.addEventListener('pointerleave', () => { if (watching) return; v.pause(); v.currentTime = 0; });
  }
  go.addEventListener('click', () => {
    stopAll(v); watching = true; s.classList.add('on');
    v.src = s.dataset.combined; v.loop = false; v.muted = false; v.controls = true;
    v.play().catch(() => {}); v.focus();
  });
  v.addEventListener('ended', () => {
    if (!watching) return;
    watching = false; s.classList.remove('on'); v.controls = false; v.muted = true; v.src = s.dataset.cover; go.focus();
  });
  s.querySelectorAll('.clip').forEach((c) => {
    const b = c.querySelector('.cv'), cv = b.querySelector('video');
    let loud = false;
    const play = (withSound) => { stopAll(cv); loud = withSound; cv.muted = !withSound; cv.loop = !withSound; cv.currentTime = 0; c.classList.add('playing'); cv.play().catch(() => {}); };
    const stop = () => { cv.pause(); c.classList.remove('playing'); loud = false; };
    if (fine) {
      b.addEventListener('pointerenter', () => { if (!loud) play(false); });
      b.addEventListener('pointerleave', () => { if (!loud) { stop(); cv.currentTime = 0; } });
    }
    b.addEventListener('click', () => (loud && !cv.paused ? stop() : play(true)));
    cv.addEventListener('ended', stop);
    cv.addEventListener('pause', () => c.classList.remove('playing'));
  });
});
