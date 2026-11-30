const section = document.querySelector('.recovery-stories');
if (section) {
  const rail = section.querySelector('.stories-rail');
  const cards = [...rail.querySelectorAll('.story-card')];
  // Matching copies on each side let the rail wrap without travelling backwards.
  const cloneCards = () => cards.map(card => {
    const copy = card.cloneNode(true);
    copy.dataset.loopCopy = 'true';
    copy.setAttribute('aria-hidden', 'true');
    copy.tabIndex = -1;
    return copy;
  });
  rail.prepend(...cloneCards());
  rail.append(...cloneCards());
  const physicalCards = [...rail.querySelectorAll('.story-card')];
  const dialog = section.querySelector('.story-dialog');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0, cycle = 0, popupTimer = 0, scrollTimer = 0;
  let visible = false, paused = false, pointer = null, suppressClick = false, automaticUntil = 0;
  let position = cards.length;
  const cardLeft = card => card.offsetLeft - rail.offsetLeft - parseFloat(getComputedStyle(rail).paddingLeft);
  function settlePosition() {
    if (position >= cards.length && position < cards.length * 2) return;
    position = cards.length + Number(physicalCards[position].dataset.index);
    rail.scrollTo({ left: cardLeft(physicalCards[position]), behavior: 'instant' });
  }
  function stop() { clearTimeout(cycle); }
  function schedule(delay = 2000) {
    stop();
    if (visible && !document.hidden && !dialog.open && !paused && !pointer && !reduced.matches) cycle = setTimeout(() => move(1), delay);
  }
  function paint(index) {
    selected = (index + cards.length) % cards.length;
    physicalCards.forEach(card => {
      const i = Number(card.dataset.index);
      card.dataset.active = String(i === selected);
      card.setAttribute('aria-current', String(i === selected));
      if (i === selected || i === (selected + 1) % cards.length) card.querySelector('img').loading = 'eager';
    });
    section.style.setProperty('--story-background', `url("${cards[selected].querySelector('img').getAttribute('src')}")`);
  }
  function move(direction, manual = false) {
    settlePosition();
    position += direction;
    paint(Number(physicalCards[position].dataset.index));
    automaticUntil = performance.now() + 1000;
    const card = physicalCards[position];
    rail.scrollTo({ left: cardLeft(card), behavior: reduced.matches ? 'instant' : 'smooth' });
    schedule(manual ? 5000 : 2000);
  }
  function closePopup() {
    clearTimeout(popupTimer);
    if (!dialog.open) return;
    dialog.close();
    move(1);
  }
  function openPopup(index) {
    stop();
    paint(index);
    const card = cards[selected];
    const image = dialog.querySelector('.story-dialog-image');
    image.src = card.querySelector('img').src;
    image.alt = card.querySelector('strong').textContent;
    dialog.querySelector('#story-dialog-title').textContent = image.alt;
    dialog.querySelector('#story-dialog-description').textContent = card.dataset.detail;
    dialog.querySelector('.story-dialog-highlights').replaceChildren(card.querySelector('.story-service-highlights').cloneNode(true));
    dialog.showModal();
    popupTimer = setTimeout(closePopup, 5000);
  }
  physicalCards.forEach(card => card.addEventListener('click', () => {
    if (suppressClick) { suppressClick = false; return; }
    openPopup(Number(card.dataset.index));
  }));
  dialog.addEventListener('click', event => { if (!event.target.closest('a')) closePopup(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); closePopup(); });
  rail.addEventListener('pointerdown', event => { stop(); pointer = { id: event.pointerId, x: event.clientX, y: event.clientY }; suppressClick = false; });
  window.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    suppressClick = Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y) > 10;
    pointer = null; schedule(5000);
  }, { passive:true });
  rail.addEventListener('pointercancel', () => { pointer = null; suppressClick = true; schedule(5000); }, { passive:true });
  rail.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      position = physicalCards.reduce((best,card,i) => Math.abs(cardLeft(card)-rail.scrollLeft) < Math.abs(cardLeft(physicalCards[best])-rail.scrollLeft) ? i : best, 0);
      paint(Number(physicalCards[position].dataset.index));
      settlePosition();
      if (performance.now() > automaticUntil) schedule(5000);
    }, 100);
  }, { passive:true });
  section.querySelector('.stories-prev').addEventListener('click', () => move(-1,true));
  section.querySelector('.stories-next').addEventListener('click', () => move(1,true));
  rail.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1,true); }
    if (event.key === ' ' && event.target === rail) { event.preventDefault(); paused = !paused; schedule(); }
  });
  new IntersectionObserver(([entry]) => { section.dataset.dividerVisible = String(entry.isIntersecting); }).observe(section);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, {threshold:.15}).observe(rail);
  document.addEventListener('visibilitychange', () => schedule());
  reduced.addEventListener('change', () => schedule());
  paint(0);
  rail.scrollTo({ left: cardLeft(cards[0]), behavior: 'instant' });
  // Keep the first visible card aligned after responsive card widths change.
  new ResizeObserver(() => {
    position = cards.length + selected;
    rail.scrollTo({ left: cardLeft(physicalCards[position]), behavior: 'instant' });
  }).observe(rail);
}
