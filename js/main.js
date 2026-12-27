
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const megaMenu = document.querySelector('.mega-menu');
  const megaClose = document.querySelector('.mega-menu-close');
  const submenuButtons = [...document.querySelectorAll('[data-submenu-toggle]')];

  function setMegaMenu(open) {
    if (!megaMenu || !menuButton) return;
    megaMenu.classList.toggle('is-open', open);
    megaMenu.setAttribute('aria-hidden', String(!open));
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menuButton.textContent = open ? '×' : '☰';
    document.body.classList.toggle('menu-open', open);
  }
  if (menuButton && megaMenu) menuButton.addEventListener('click', () => setMegaMenu(!megaMenu.classList.contains('is-open')));
  if (megaClose) megaClose.addEventListener('click', () => setMegaMenu(false));
  if (megaMenu) {
    megaMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMegaMenu(false)));
    submenuButtons.forEach(button => button.addEventListener('click', () => {
      const parent = button.closest('.mega-menu-parent');
      const open = !parent.classList.contains('is-expanded');
      document.querySelectorAll('.mega-menu-parent.is-expanded').forEach(item => {
        item.classList.remove('is-expanded');
        item.querySelector('[data-submenu-toggle]')?.setAttribute('aria-expanded', 'false');
      });
      parent.classList.toggle('is-expanded', open);
      button.setAttribute('aria-expanded', String(open));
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
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      toggleAssistant(false);
      if (megaMenu && megaMenu.classList.contains('is-open')) setMegaMenu(false);
      if (nav) nav.classList.remove('open');
    }
  });

  // Parallaxe légère des bannières intérieures, uniquement si l'utilisateur
  // n'a pas demandé une réduction des animations.
  const innerHero = document.querySelector('.inner-hero');
  const innerHeroMedia = document.querySelector('.inner-hero-media');
  if (innerHero && innerHeroMedia && !reduceMotion) {
    let heroFrame = false;
    const moveHero = () => {
      const rect = innerHero.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      innerHeroMedia.style.transform = 'scale(1.08) translate3d(0,' + (progress * 22) + 'px,0)';
      heroFrame = false;
    };
    window.addEventListener('scroll', () => {
      if (!heroFrame) { window.requestAnimationFrame(moveHero); heroFrame = true; }
    }, { passive: true });
    if (finePointer) {
      innerHero.addEventListener('pointermove', event => {
        const rect = innerHero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        innerHeroMedia.style.transform = 'scale(1.08) translate3d(' + (x * -10) + 'px,' + (y * -7) + 'px,0)';
      });
      innerHero.addEventListener('pointerleave', moveHero);
    }
  }

  // Le formulaire prépare un email dans le logiciel de messagerie du visiteur.
  // Aucune donnée n'est prétendument envoyée à un serveur.
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(contactForm);
      const subject = encodeURIComponent('[UCAO NEXT] ' + data.get('subject'));
      const body = encodeURIComponent('Nom : ' + data.get('name') + '\nEmail : ' + data.get('email') + '\n\n' + data.get('message'));
      const status = document.querySelector('#form-status');
      if (status) status.textContent = 'Votre application email va s’ouvrir avec le message préparé.';
      window.location.href = 'mailto:contact@ucaobenin.org?subject=' + subject + '&body=' + body;
    });
  }


  // Catalogue interactif des écoles, facultés et filières.
  const programmeSearch = document.querySelector('#programme-search');
  const programmeCards = [...document.querySelectorAll('[data-program-card]')];
  const schoolFilters = [...document.querySelectorAll('[data-school-filter]')];
  const catalogueEmpty = document.querySelector('#catalog-empty');
  const resetCatalogue = document.querySelector('#reset-catalogue');
  if (programmeCards.length) {
    let activeKind = 'all';
    const normalize = value => (value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const refreshCatalogue = () => {
      const term = normalize(programmeSearch ? programmeSearch.value : '');
      let visibleCount = 0;
      programmeCards.forEach(card => {
        const matchesKind = activeKind === 'all' || card.dataset.kind === activeKind;
        const matchesText = !term || normalize(card.textContent).includes(term);
        card.hidden = !(matchesKind && matchesText);
        if (!card.hidden) visibleCount += 1;
      });
      if (catalogueEmpty) catalogueEmpty.hidden = visibleCount > 0;
    };
    schoolFilters.forEach(button => button.addEventListener('click', () => {
      activeKind = button.dataset.schoolFilter || 'all';
      schoolFilters.forEach(item => {
        const selected = item === button;
        item.classList.toggle('is-active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      refreshCatalogue();
    }));
    if (programmeSearch) programmeSearch.addEventListener('input', refreshCatalogue);
    if (resetCatalogue) resetCatalogue.addEventListener('click', () => {
      if (programmeSearch) programmeSearch.value = '';
      activeKind = 'all';
      schoolFilters.forEach(item => {
        const selected = item.dataset.schoolFilter === 'all';
        item.classList.toggle('is-active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      refreshCatalogue();
    });
  }


  // Motion layer: section transitions, media reveals and restrained card response.
  // It enhances existing .reveal effects without replacing page structure.
  const motionTargets = [...document.querySelectorAll('main section, .content-section, .editorial-section')]
    .filter(el => !el.classList.contains('hero') && !el.classList.contains('inner-hero'));
  const mediaTargets = [...document.querySelectorAll('main img, main video, .inner-hero-media')];
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const motionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        motionObserver.unobserve(entry.target);
      }
    }), {threshold: 0.12, rootMargin: '0px 0px -28px 0px'});
    motionTargets.forEach(el => {
      if (!el.classList.contains('reveal')) el.classList.add('motion-section');
      motionObserver.observe(el);
    });
    mediaTargets.forEach(el => {
      const wrapper = el.matches('.inner-hero-media') ? el : el.closest('figure,.image-wrap,.media-frame,.card-image') || el.parentElement;
      if (wrapper && wrapper !== document.body) {
        wrapper.classList.add('motion-media');
        motionObserver.observe(wrapper);
      }
    });
  } else {
    motionTargets.forEach(el => el.classList.add('is-visible'));
    mediaTargets.forEach(el => (el.closest('figure,.image-wrap,.media-frame,.card-image') || el.parentElement)?.classList.add('is-visible'));
  }

  // Native lazy-loading and async decoding for non-critical photographs.
  document.querySelectorAll('img').forEach(img => {
    const critical = img.closest('.hero,.inner-hero') || img.classList.contains('brand-logo-img');
    if (!critical && !img.hasAttribute('loading')) img.loading = 'lazy';
    if (!img.hasAttribute('decoding')) img.decoding = 'async';
  });

  // Gentle pointer depth on cards; disabled on touch and reduced-motion devices.
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.programme-card,.service-card,.news-card,.faculty-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 1.8) + 'deg) rotateY(' + (x * 1.8) + 'deg) translateY(-3px)';
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

})();