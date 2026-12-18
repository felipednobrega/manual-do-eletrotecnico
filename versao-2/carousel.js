(() => {
  const viewport = document.querySelector('.manual-carousel');
  if (!viewport) return;
  const track = viewport.querySelector('.manual-track');
  const originals = [...track.children];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let cycle = 0, visible = false, hovered = false, focused = false;
  let position = 0;
  let resumeAt = 0, previous = 0, frame;
  function measure() {
    const duplicate = track.querySelector('[data-copy]');
    cycle = duplicate ? duplicate.offsetLeft - originals[0].offsetLeft : 0;
  }
  function configure() {
    track.querySelectorAll('[data-copy]').forEach(node => node.remove());
    viewport.dataset.motion = reduced.matches ? 'reduced' : 'auto';
    viewport.scrollLeft = 0;
    position = 0;
    if (!reduced.matches) {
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
  }
  viewport.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hovered = true; });
  viewport.addEventListener('pointerleave', () => { hovered = false; });
  viewport.addEventListener('focusin', () => { focused = true; });
  viewport.addEventListener('focusout', event => { focused = viewport.contains(event.relatedTarget); });
  ['pointerdown', 'touchstart', 'wheel'].forEach(type => {
    viewport.addEventListener(type, () => { resumeAt = performance.now() + 10000; }, { passive: true });
  });
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: 0.05 }).observe(viewport);
  new ResizeObserver(measure).observe(viewport);
  reduced.addEventListener('change', configure);
  function animate(now) {
    const elapsed = Math.min(now - previous, 50);
    previous = now;
    if (cycle && visible && !document.hidden && !reduced.matches && !hovered && !focused && now > resumeAt) {
      const speed = viewport.clientWidth < 600 ? 26 : 42;
      position += speed * elapsed / 1000;
      if (position >= cycle) position -= cycle;
      viewport.scrollLeft = position;
    } else {
      position = viewport.scrollLeft;
    }
    frame = requestAnimationFrame(animate);
  }
  configure();
  frame = requestAnimationFrame(animate);
  window.addEventListener('pagehide', () => cancelAnimationFrame(frame));
  window.addEventListener('pageshow', event => { if (event.persisted) { previous = performance.now(); frame = requestAnimationFrame(animate); } });
})();
