const mobileMenu = document.querySelector('.mobile-menu');
mobileMenu?.addEventListener('click', event => {
  if (event.target.closest('a')) mobileMenu.open = false;
});
mobileMenu?.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !mobileMenu.open) return;
  mobileMenu.open = false;
  mobileMenu.querySelector('summary').focus();
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
if (hero && !reducedMotion.matches) {
  const motion = document.createElement('button');
  motion.type = 'button';
  motion.className = 'motion-control';
  motion.textContent = 'Pause animation';
  motion.addEventListener('click', () => {
    const paused = hero.classList.toggle('motion-paused');
    motion.textContent = paused ? 'Play animation' : 'Pause animation';
  });
  hero.append(motion);
}
const compactLayout = matchMedia('(max-width: 850px)');
const showcase = document.querySelector('.recovery-showcase');
const tape = document.querySelector('.service-tape');
const recoveryContact = document.querySelector('.recovery-contact');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.dataset.inView = String(entry.isIntersecting);
  });
  if (tape) observer.observe(tape);
  if (recoveryContact) observer.observe(recoveryContact);
  if (showcase) {
    observer.observe(showcase);
    showcase.querySelectorAll('.showcase-card').forEach(card => observer.observe(card));
  }
}

const deferredSections = new Map([
  ['.recovery-stories', document.querySelector('meta[name="stories-motion"]')?.content],
  ['.recovery-hero', document.querySelector('meta[name="hero-motion"]')?.content],
  ['.recovery-kinetic', document.querySelector('meta[name="kinetic-motion"]')?.content],
  ['#customer-feedback', document.querySelector('meta[name="feedback-motion"]')?.content],
].filter(([, source]) => source));
if (deferredSections.size) {
  const targets = new Map();
  for (const [selector, source] of deferredSections) {
    const section = document.querySelector(selector);
    if (section) targets.set(section, source);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const load = () => import(targets.get(entry.target)).catch(() => {
          // Static sections and native controls remain available.
        });
        if (entry.target.matches('.recovery-hero')) {
          // Let the static hero paint before building the canvas and SVG motion.
          requestAnimationFrame(() => requestAnimationFrame(load));
        } else load();
      }
    }, { rootMargin: compactLayout.matches ? '240px 0px' : '480px 0px' });
    for (const section of targets.keys()) observer.observe(section);
  }
}
const form = document.querySelector('#booking');
if (form) {
  const service = new URLSearchParams(location.search).get('service');
  const serviceField = form.elements.namedItem('service');
  const timing = form.elements.namedItem('timing');
  const date = form.elements.namedItem('datetime');
  timing.addEventListener('change', () => {
    const scheduled = timing.value === 'Scheduled pickup';
    document.querySelector('#scheduled').hidden = !scheduled;
    date.required = scheduled;
  });
  if ([...serviceField.options].some(option => option.value === service)) serviceField.value = service;
  const sendStatus = form.querySelector('#pickup-send-status');
  const preparedMessage = form.querySelector('#pickup-message');
  form.addEventListener('invalid', event => {
    const extra = event.target.closest('details');
    if (extra) extra.open = true;
  }, true);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = [
      'Vehicle recovery enquiry',
      'Name: ' + data.get('name').trim(),
      'Phone: ' + data.get('phone').trim(),
      'Service: ' + serviceField.selectedOptions[0].textContent,
    ];
    const pickupLocation = data.get('pickup').trim();
    if (pickupLocation) message.push('Pickup: ' + pickupLocation);
    for (const [field, label] of [['vehicle', 'Vehicle'], ['destination', 'Drop-off'], ['timing', 'Timing'], ['datetime', 'Preferred time']]) {
      const value = data.get(field).trim();
      if (value && (field !== 'datetime' || date.required)) message.push(label + ': ' + value);
    }
    if (data.get('details').trim()) message.push('Details: ' + data.get('details').trim());
    const text = message.join('\n');
    if (form.dataset.whatsapp) {
      location.assign('https://wa.me/' + form.dataset.whatsapp + '?text=' + encodeURIComponent(text));
      return;
    }
    preparedMessage.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
      sendStatus.textContent = 'Enquiry copied.';
    } catch {
      preparedMessage.value = text;
      preparedMessage.hidden = false;
      preparedMessage.select();
      sendStatus.textContent = 'Your enquiry is ready. Select and copy the text below.';
    }
  });
  form.querySelector('.pickup-submit').disabled = false;
}


// Timed service slider, with pointer and trackpad navigation.
const serviceDeck = document.querySelector('.showcase-grid');
if (serviceDeck) {
  const cards = [...serviceDeck.querySelectorAll('.showcase-card')];
  let current = 0, timer = 0, resumeAt = 0, visible = false, pointer = null, suppressClick = false, paused = false;
  let wheelDistance = 0, wheelTimer = 0;
  const wrap = n => (n + cards.length) % cards.length;
  function closeDetails() {
    cards.forEach(card => { card.removeAttribute('data-expanded'); card.querySelector('.showcase-detail').hidden = true; card.querySelector('button').setAttribute('aria-expanded', 'false'); });
  }
  function paint() {
    cards.forEach((card, index) => {
      let offset = wrap(index - current);
      if (offset > cards.length / 2) offset -= cards.length;
      const depth = Math.abs(offset);
      if (depth <= 1) card.querySelector('.showcase-photo').loading = 'eager';
      card.style.setProperty('--deck-x', `${offset * 180}%`);
      card.style.zIndex = String(5 - depth);
      card.style.opacity = depth <= 1 ? '1' : '0';
      card.style.visibility = depth <= 1 ? 'visible' : 'hidden';
      card.inert = offset !== 0;
      card.dataset.active = String(offset === 0);
    });
    serviceDeck.dataset.current = String(current);
  }
  function schedule(delay = 2500) {
    clearTimeout(timer);
    if (visible && !document.hidden && !reducedMotion.matches && !pointer && !paused) {
      const remaining = Math.max(0, resumeAt - Date.now());
      timer = setTimeout(() => move(1), remaining || delay);
    }
  }
  function pauseAfterInteraction() {
    resumeAt = Date.now() + 5000;
    schedule();
  }
  function resetDrag() {
    pointer = null;
    serviceDeck.removeAttribute('data-dragging');
    serviceDeck.style.setProperty('--drag-x','0px');
  }
  function move(direction, manual = false) {
    if(cards[current].contains(document.activeElement))serviceDeck.focus({preventScroll:true});
    closeDetails(); current = wrap(current + direction); paint();
    if (manual) pauseAfterInteraction(); else schedule();
  }
  serviceDeck.dataset.deck = 'true'; paint();
  document.querySelector('[data-service-prev]').addEventListener('click', () => move(-1, true));
  document.querySelector('[data-service-next]').addEventListener('click', () => move(1, true));
  serviceDeck.addEventListener('click', event => {
    if (suppressClick) { suppressClick = false; event.preventDefault(); return; }
    pauseAfterInteraction();
    if (event.target.closest('.showcase-close')) { closeDetails(); schedule(); return; }
    const button = event.target.closest('.showcase-open');
    if (!button) return;
    const card = button.closest('.showcase-card');
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    clearTimeout(timer); closeDetails();
    if (expanded) {
      card.dataset.expanded = 'true'; button.setAttribute('aria-expanded','true'); card.querySelector('.showcase-detail').hidden = false;
      schedule();
    } else schedule();
  });
  serviceDeck.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1, true); }
    if (event.key === 'Escape') { closeDetails(); pauseAfterInteraction(); }
    if (event.key === ' ' && event.target === serviceDeck) { event.preventDefault(); paused = !paused; schedule(); }
  });
  serviceDeck.addEventListener('dragstart', event => event.preventDefault());
  serviceDeck.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    clearTimeout(timer);
    pointer = {id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,horizontal:false,dragAllowed:!event.target.closest('.showcase-detail')};
    suppressClick = false;
  });
  serviceDeck.addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId || !pointer.dragAllowed) return;
    const dx = event.clientX-pointer.x, dy = event.clientY-pointer.y;
    if (!pointer.horizontal && Math.abs(dx)>8 && Math.abs(dx)>Math.abs(dy)*1.15) {
      pointer.horizontal=true; serviceDeck.setPointerCapture(event.pointerId); serviceDeck.dataset.dragging='true';
    }
    if (pointer.horizontal) {
      pointer.dx=dx;
      serviceDeck.style.setProperty('--drag-x',`${Math.max(-serviceDeck.clientWidth,Math.min(serviceDeck.clientWidth,dx))}px`);
      if (event.cancelable) event.preventDefault();
    }
  });
  window.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx=pointer.dx, horizontal=pointer.horizontal;
    if (serviceDeck.hasPointerCapture(event.pointerId))serviceDeck.releasePointerCapture(event.pointerId);
    resetDrag();
    if (horizontal && Math.abs(dx)>25) { suppressClick=true; setTimeout(()=>{suppressClick=false;},300); move(dx<0?1:-1, true); }
    else pauseAfterInteraction();
  },{passive:true});
  window.addEventListener('pointercancel',()=>{if(!pointer)return;resetDrag();pauseAfterInteraction();},{passive:true});
  serviceDeck.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX)<=Math.abs(event.deltaY) || Math.abs(event.deltaX)<2) return;
    if(event.cancelable)event.preventDefault();
    clearTimeout(timer); clearTimeout(wheelTimer); wheelDistance+=event.deltaX;
    wheelTimer=setTimeout(()=>{const direction=Math.sign(wheelDistance);const distance=Math.abs(wheelDistance);wheelDistance=0;if(distance>25)move(direction, true);else pauseAfterInteraction();},120);
  },{passive:false});
  if ('IntersectionObserver' in window) new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.15}).observe(serviceDeck);
  else {visible=true;schedule();}
  document.addEventListener('visibilitychange',()=>schedule());
  reducedMotion.addEventListener('change',()=>schedule());
}

// Load the detailed wallpaper only as visitors approach a section that uses it.
if (document.body.classList.contains('is-home')) {
  const revealWallpaper = () => document.body.classList.add('wallpaper-ready');
  if ('IntersectionObserver' in window) {
    const wallpaperObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      revealWallpaper(); wallpaperObserver.disconnect();
    }, {rootMargin:'200px'});
    document.querySelectorAll('.recovery-map,.recovery-contact,.recovery-kinetic,.recovery-feedback,.recovery-faq,.closing-recovery,footer').forEach(element => wallpaperObserver.observe(element));
  } else revealWallpaper();
}

// Footer finishes animate only while the footer is visible.
const footerSurface = document.querySelector('footer');
if (footerSurface && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    footerSurface.dataset.footerVisible = String(entry.isIntersecting);
  }).observe(footerSurface);
}
