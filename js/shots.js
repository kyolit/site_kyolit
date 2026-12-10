// Carrousel de captures (pages produit) + agrandissement au clic
(function () {
  const root = document.querySelector('[data-shots]');
  if (!root) return;
  const track = root.querySelector('.shots-track');
  const slides = [...track.querySelectorAll('.shot')];
  const dotsBox = root.querySelector('.shots-dots');
  const prev = root.querySelector('.shots-prev');
  const next = root.querySelector('.shots-next');
  let index = 0;

  slides.forEach((_, i) => {
    const d = document.createElement('span');
    d.className = 'shots-dot';
    d.addEventListener('click', () => go(i));
    dotsBox.appendChild(d);
  });
  dotsBox.removeAttribute('aria-hidden');
  const dots = [...dotsBox.children];
  root.classList.add('js');

  function paint() {
    dots.forEach((d, i) => d.classList.toggle('is-on', i === index));
    if (prev) prev.disabled = slides.length < 2;
    if (next) next.disabled = slides.length < 2;
  }
  function go(i) {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: 'smooth' });
    paint();
  }
  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const w = track.clientWidth || 1;
      index = Math.round(track.scrollLeft / w);
      paint();
      ticking = false;
    });
  });
  prev && prev.addEventListener('click', () => go(index - 1));
  next && next.addEventListener('click', () => go(index + 1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(index - 1);
    if (e.key === 'ArrowRight') go(index + 1);
  });
  paint();

  // Agrandissement
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Capture agrandie');
  box.hidden = true;
  box.innerHTML = '<button type="button" class="lb-close" aria-label="Fermer">×</button><button type="button" class="lb-nav lb-prev" aria-label="Précédente">‹</button><figure><img alt=""/><figcaption></figcaption></figure><button type="button" class="lb-nav lb-next" aria-label="Suivante">›</button>';
  document.body.appendChild(box);
  const lbImg = box.querySelector('img');
  const lbCap = box.querySelector('figcaption');
  let current = 0, lastFocus = null;

  function show(i) {
    current = (i + slides.length) % slides.length;
    const b = slides[current].querySelector('.shot-btn');
    lbImg.src = b.dataset.full;
    lbImg.alt = b.querySelector('img').alt;
    lbCap.textContent = b.dataset.cap + ' (' + (current + 1) + ' / ' + slides.length + ')';
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.body.classList.add('lb-open');
    box.querySelector('.lb-close').focus();
  }
  function close() {
    box.hidden = true;
    document.body.classList.remove('lb-open');
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  slides.forEach((s, i) => s.querySelector('.shot-btn').addEventListener('click', () => open(i)));
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', (e) => { e.stopPropagation(); show(current - 1); });
  box.querySelector('.lb-next').addEventListener('click', (e) => { e.stopPropagation(); show(current + 1); });
  box.addEventListener('click', (e) => { if (e.target === box || e.target.tagName === 'FIGURE') close(); });
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
})();
