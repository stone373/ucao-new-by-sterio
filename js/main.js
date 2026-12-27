
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.textContent = open ? '×' : '☰';
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.textContent = '☰';
    }));
  }

  // Reveal on scroll, with a restrained alternating direction.
  const revealItems = [...document.querySelectorAll('.reveal')];
  revealItems.forEach((item, index) => {
    if (!item.dataset.reveal) item.dataset.reveal = index % 3 === 0 ? 'left' : index % 3 === 1 ? 'right' : 'scale';
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  // Reading progress and compact header state.
  const progress = document.querySelector('.reading-progress span');
  const header = document.querySelector('.site-header');
  let ticking = false;
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateScrollUI); ticking = true; }
  }, { passive: true });
  updateScrollUI();

  // Very subtle hero depth on desktop only; never intercepts clicks or touch.
  const hero = document.querySelector('.hero');
  const heroImage = document.querySelector('.hero-image');
  if (hero && heroImage && finePointer && !reduceMotion) {
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      heroImage.style.transform = `scale(1.06) translate3d(${x * -9}px, ${y * -7}px, 0)`;
    });
    hero.addEventListener('pointerleave', () => { heroImage.style.transform = ''; });
  }

  // Small page fade that does not delay navigation.
  if (!reduceMotion) {
    document.body.classList.add('page-ready');
    document.querySelectorAll('a[href]').forEach(link => {
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && url.pathname.endsWith('.html') && url.pathname !== location.pathname) {
        link.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          document.body.classList.add('page-leaving');
          window.setTimeout(() => { location.href = link.href; }, 150);
        });
      }
    });
  }

  const launcher = document.querySelector('.assistant-launch');
  const panel = document.querySelector('.assistant-panel');
  const closer = document.querySelector('.assistant-close');
  function toggleAssistant(open) {
    if (!panel) return;
    panel.classList.toggle('open', open);
    panel.setAttribute('aria-hidden', String(!open));
    if (launcher) launcher.setAttribute('aria-expanded', String(open));
  }
  if (launcher) {
    launcher.setAttribute('aria-expanded', 'false');
    launcher.addEventListener('click', () => toggleAssistant(!panel.classList.contains('open')));
  }
  if (closer) closer.addEventListener('click', () => toggleAssistant(false));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') toggleAssistant(false); });
})();
