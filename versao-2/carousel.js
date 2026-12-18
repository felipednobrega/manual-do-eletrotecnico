(() => {
  const viewport = document.querySelector('.manual-carousel');
  if (!viewport) return;
  const track = viewport.querySelector('.manual-track');
  const originals = [...track.children];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, hovered = false, focused = false;
  let frame = 0, timer = 0, resumeAt = 0, previous = 0, position = 0, cycle = 0;

  function measure() {
    const duplicate = track.querySelector('[data-copy]');
    cycle = duplicate ? duplicate.offsetLeft - originals[0].offsetLeft : 0;
  }
  function configure() {
    track.querySelectorAll('[data-copy]').forEach(node => node.remove());
    viewport.dataset.motion = reduced.matches ? 'reduced' : 'auto';
    if (visible && !reduced.matches) {
      originals.forEach(original => {
        const copy = original.cloneNode(true);
        copy.dataset.copy = 'true';
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('a, button').forEach(link => link.tabIndex = -1);
        copy.querySelectorAll('img').forEach(img => img.alt = '');
        track.appendChild(copy);
      });
    }
    measure();
    schedule();
  }
  function animate(now) {
    const elapsed = Math.min(now - previous, 50);
    previous = now;
    position += (viewport.clientWidth < 600 ? 26 : 42) * elapsed / 1000;
    if (position >= cycle) position -= cycle;
    viewport.scrollLeft = position;
    frame = requestAnimationFrame(animate);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = 0;
    if (!visible || document.hidden || reduced.matches || hovered || focused || !cycle) return;
    const remaining = resumeAt - performance.now();
    if (remaining > 0) {
      timer = setTimeout(schedule, remaining);
      return;
    }
    position = viewport.scrollLeft;
    previous = performance.now();
    frame = requestAnimationFrame(animate);
  }
  viewport.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; schedule(); }
  });
  viewport.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  viewport.addEventListener('focusin', () => { focused = true; schedule(); });
  viewport.addEventListener('focusout', event => {
    focused = viewport.contains(event.relatedTarget);
    schedule();
  });
  ['pointerdown', 'touchstart', 'wheel'].forEach(type => {
    viewport.addEventListener(type, () => {
      resumeAt = performance.now() + 10000;
      schedule();
    }, {passive:true});
  });
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible && !reduced.matches && !track.querySelector('[data-copy]')) configure();
    else schedule();
  }).observe(viewport);
  new ResizeObserver(measure).observe(viewport);
  reduced.addEventListener('change', configure);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); clearTimeout(timer); });
  window.addEventListener('pageshow', schedule);
  configure();
})();
