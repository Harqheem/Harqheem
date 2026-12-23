// Film cards on the Motion pages: silent preview on hover (nothing downloads before),
// play with sound on the button, one film with sound at a time.
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = [...document.querySelectorAll('.film')];
  const stopOthers = (keep) => all.forEach((f) => { const v = f.querySelector('video'); if (v !== keep && !v.paused) { v.pause(); } });
  all.forEach((f) => {
    const v = f.querySelector('video'), go = f.querySelector('.go'), scr = f.querySelector('.scr');
    let watching = false;
    // Preview: silent, only on a real hover, nothing is downloaded until then.
    if (fine) {
      scr.addEventListener('pointerenter', () => { if (watching) return; v.muted = true; v.loop = true; v.play().catch(() => {}); });
      scr.addEventListener('pointerleave', () => { if (watching) return; v.pause(); v.currentTime = 0; });
    }
    go.addEventListener('click', () => {
      stopOthers(v); watching = true;
      v.loop = false; v.muted = false; v.controls = true; v.currentTime = 0;
      f.classList.add('on'); v.play().catch(() => {}); v.focus();
    });
    v.addEventListener('ended', () => { if (watching) { watching = false; f.classList.remove('on'); v.controls = false; v.muted = true; go.focus(); } });
  });
