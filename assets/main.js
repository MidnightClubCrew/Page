/* MidnightClub — main.js */

// ========== BOOT LOADER ==========
(function () {
  const loader = document.getElementById('boot-loader');
  if (!loader) return;

  const hide = () => {
    loader.classList.add('hidden');
    setTimeout(() => {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
    }, 900);
  };

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    setTimeout(hide, 250);
  };

  if (document.readyState === 'complete') finish();
  else {
    window.addEventListener('load', finish, { once: true });
    setTimeout(finish, 2200);
  }
})();

// ========== MOBILE NAVIGATION ==========
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (menuToggle && nav) {
  if (!nav.id) nav.id = 'site-nav';
  nav.querySelectorAll('a').forEach(link => {
    if (link.classList.contains('active')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  menuToggle.setAttribute('aria-controls', nav.id);
  menuToggle.setAttribute('aria-expanded', 'false');

  const closeMenu = () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    menuToggle.textContent = '☰';
  };
  const openMenu = () => {
    nav.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation menu');
    menuToggle.textContent = '✕';
  };

  menuToggle.addEventListener('click', () => {
    menuToggle.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (menuToggle.getAttribute('aria-expanded') === 'true' && !nav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  });
}

// Dynamic year
 document.querySelectorAll('[data-year]').forEach(el => {
  el.textContent = new Date().getFullYear();
});

// ========== NAVIGATION ==========
// Internal page links carry target="_blank" in the HTML, so every section opens in a new
// browser tab and the home page (with the Midnight Radio player) stays open and playing.
// This guard covers any internal link added later without the attribute.
document.querySelectorAll('a[href]').forEach(link => {
  if (link.target || link.hasAttribute('download')) return;
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) return;
  link.target = '_blank';
  link.rel = 'noopener';
});


// ========== GALLERY TABS ==========
document.querySelectorAll('.gallery-tab').forEach(tab => {
  tab.addEventListener('keydown', event => {
    const tabs = Array.from(document.querySelectorAll('.gallery-tab'));
    const current = tabs.indexOf(tab);
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  });
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    document.querySelectorAll('.gallery-tab').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    document.querySelectorAll('.gallery-section').forEach(section => section.classList.remove('active'));
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    const section = document.getElementById('gallery-' + target);
    if (section) section.classList.add('active');
  });
});

/* ========== CINEMATIC REVEALS ========== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll('.section-head, .card, .panel, .feature-band, .gallery-item, .event-empty, .highlight-item');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  targets.forEach((el, index) => {
    el.classList.add('js-reveal');
    el.style.transitionDelay = Math.min(index % 5, 4) * 65 + 'ms';
    observer.observe(el);
  });
})();

/* ========== GALLERY LIGHTBOX ========== */
(() => {
  const dialog = document.getElementById('gallery-lightbox');
  if (!dialog) return;
  const triggers = Array.from(document.querySelectorAll('[data-lightbox]'));
  if (!triggers.length) return;
  const image = dialog.querySelector('.lightbox-image');
  const caption = dialog.querySelector('.lightbox-caption');
  const counter = dialog.querySelector('.lightbox-counter');
  const closeBtn = dialog.querySelector('.lightbox-close');
  const prevBtn = dialog.querySelector('.lightbox-prev');
  const nextBtn = dialog.querySelector('.lightbox-next');
  let activeIndex = 0;
  let previousFocus = null;
  const visibleTriggers = () => triggers.filter(item => item.getClientRects().length && item.closest('.gallery-section.active'));
  const list = () => visibleTriggers();
  function show(index) {
    const items = list();
    if (!items.length) return;
    activeIndex = (index + items.length) % items.length;
    const item = items[activeIndex];
    const thumb = item.querySelector('img');
    image.src = item.dataset.full || item.href;
    image.alt = thumb?.alt || 'MidnightClub gallery photo';
    caption.textContent = thumb?.alt || '';
    counter.textContent = (activeIndex + 1) + ' / ' + items.length;
  }
  function open(index) {
    previousFocus = document.activeElement;
    show(index);
    dialog.classList.add('is-open');
    dialog.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    closeBtn.focus();
  }
  function close() {
    dialog.classList.remove('is-open');
    dialog.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    image.removeAttribute('src');
    if (previousFocus && previousFocus.focus) previousFocus.focus();
  }
  triggers.forEach(trigger => trigger.addEventListener('click', event => {
    event.preventDefault();
    open(list().indexOf(trigger));
  }));
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => show(activeIndex - 1));
  nextBtn.addEventListener('click', () => show(activeIndex + 1));
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  document.addEventListener('keydown', event => {
    if (!dialog.classList.contains('is-open')) return;
    if (event.key === 'Escape') close();
    else if (event.key === 'ArrowLeft') show(activeIndex - 1);
    else if (event.key === 'ArrowRight') show(activeIndex + 1);
    else if (event.key === 'Tab') {
      const controls = [closeBtn, prevBtn, nextBtn];
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
})();

/* ========== EVENT BOARD FILTERS ========== */
document.querySelectorAll('[data-event-filter]').forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.eventFilter;
    const board = button.closest('.event-board');
    if (!board) return;
    board.querySelectorAll('[data-event-filter]').forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    board.querySelectorAll('[data-event-state]').forEach(card => {
      const states = (card.dataset.eventState || '').split(/\s+/);
      card.hidden = filter !== 'all' && !states.includes(filter);
    });
  });
});

/* ========== SHARE PAGE ========== */
document.querySelectorAll('[data-share-page]').forEach(button => {
  button.addEventListener('click', async () => {
    const shareData = { title: document.title, text: document.querySelector('meta[name="description"]')?.content || 'MidnightClub', url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        const original = button.textContent;
        button.textContent = 'Link copied ✓';
        setTimeout(() => { button.textContent = original; }, 1800);
      } else {
        window.prompt('Copy this page link:', shareData.url);
      }
    } catch (error) {
      if (error.name !== 'AbortError') console.warn('Share unavailable:', error);
    }
  });
});
