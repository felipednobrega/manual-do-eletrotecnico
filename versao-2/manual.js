(() => {
  const dialog = document.querySelector('.image-dialog');
  const image = dialog.querySelector('img');
  const scrollArea = dialog.querySelector('.image-scroll');
  const zoomButton = dialog.querySelector('.image-zoom');
  const imageStatus = dialog.querySelector('.image-status');
  let previousFocus;

  function resetZoom() {
    scrollArea.classList.remove('is-zoomed');
    zoomButton.setAttribute('aria-pressed', 'false');
    zoomButton.textContent = 'Ampliar detalhes';
    scrollArea.scrollTo(0, 0);
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-image]');
    if (!trigger) return;
    previousFocus = trigger;
    const thumbnail = trigger.querySelector('img');
    imageStatus.hidden = false;
    imageStatus.textContent = 'Carregando imagem…';
    image.src = trigger.dataset.image;
    image.alt = thumbnail.alt || trigger.dataset.title;
    dialog.querySelector('#image-title').textContent = trigger.dataset.title;
    resetZoom();
    dialog.showModal();
  });

  image.addEventListener('load', () => { imageStatus.hidden = true; });
  image.addEventListener('error', () => {
    imageStatus.textContent = 'A imagem não carregou. Feche e abra novamente para tentar outra vez.';
  });

  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    resetZoom();
    previousFocus?.focus({preventScroll:true});
  });
  zoomButton.addEventListener('click', () => {
    const zoomed = scrollArea.classList.toggle('is-zoomed');
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    zoomButton.textContent = zoomed ? 'Ver imagem completa' : 'Ampliar detalhes';
  });

  const carousel = document.querySelector('.manual-carousel');
  carousel.addEventListener('keydown', event => {
    if (event.target !== carousel) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    carousel.scrollBy({left:direction * carousel.clientWidth * 0.8, behavior:'smooth'});
  });
})();
