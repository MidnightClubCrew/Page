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

/* ========== HERO TITLE: FAULTY NEON ========== */
(() => {
  const title = document.querySelector('.hero-title');
  if (!title) return;
  // The sign is the site's signature effect, so it also runs when the OS asks for reduced motion
  // (very common on Windows) -- but in a calmer form: single letters only, no word blackouts, slower.
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const letters = Array.from(title.querySelectorAll('.letter'));
  const words = [Array.from(title.querySelectorAll('.hero-midnight .letter')), Array.from(title.querySelectorAll('.hero-club .letter'))];
  if (!letters.length) return;
  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const CLASSES = ['nf-a', 'nf-b', 'nf-out'];

  const fire = (el, type, delay) => {
    if (CLASSES.some(c => el.classList.contains(c))) return;
    el.style.setProperty('--d', String(Math.round(delay || 0)));
    el.classList.add(type);
  };
  title.addEventListener('animationend', event => {
    if (!event.animationName.startsWith('neon-')) return;
    event.target.classList.remove(...CLASSES);
  });

  // one "dying tube" that fails far more often than the rest
  const weak = pick(letters);
  (function failingTube() {
    fire(weak, Math.random() < 0.5 ? 'nf-a' : 'nf-b');
    setTimeout(failingTube, calm ? rand(2200, 4500) : rand(900, 2600));
  })();

  // random glitches on the rest of the sign
  (function glitch() {
    if (!document.hidden) {
      const roll = Math.random();
      if (calm || roll < 0.62) {                       // a single letter stutters
        fire(pick(letters), Math.random() < 0.6 ? 'nf-a' : 'nf-b');
      } else if (roll < 0.9) {                 // 2-3 neighbouring letters fail together
        const word = pick(words);
        const start = Math.floor(Math.random() * Math.max(1, word.length - 2));
        word.slice(start, start + (Math.random() < 0.5 ? 2 : 3)).forEach((el, i) => fire(el, 'nf-a', i * 70));
      } else {                                 // power cut: a whole word drops out
        pick(words).forEach((el, i) => fire(el, 'nf-out', i * 45));
      }
    }
    setTimeout(glitch, calm ? rand(1400, 3600) : rand(800, 3000));
  })();

  // make sure the very first flicker is seen right after the page loads
  setTimeout(() => fire(weak, 'nf-b'), 900);
})();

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
// One controller for the whole page. Each album (Legacy, FiveM) hands it its own list of
// photos through window.MCLightbox.open(), so "next/previous" never mixes albums.
(() => {
  const dialog = document.getElementById('gallery-lightbox');
  if (!dialog) return;
  const image = dialog.querySelector('.lightbox-image');
  const caption = dialog.querySelector('.lightbox-caption');
  const counter = dialog.querySelector('.lightbox-counter');
  const closeBtn = dialog.querySelector('.lightbox-close');
  const prevBtn = dialog.querySelector('.lightbox-prev');
  const nextBtn = dialog.querySelector('.lightbox-next');
  const filmstrip = document.getElementById('lightbox-filmstrip');
  const THUMB_TR = '?tr=w-180,h-110,c-at_max,f-auto,q-65';

  let items = [];
  let activeIndex = 0;
  let previousFocus = null;

  function buildFilmstrip() {
    if (!filmstrip) return;
    filmstrip.replaceChildren();
    items.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'filmstrip-thumb';
      button.setAttribute('aria-label', 'Preview photo ' + (index + 1));
      const img = document.createElement('img');
      img.src = item.thumb || (item.full + THUMB_TR);
      img.alt = '';
      img.loading = 'lazy';
      button.appendChild(img);
      button.addEventListener('click', () => show(index));
      filmstrip.appendChild(button);
    });
  }

  function show(index) {
    if (!items.length) return;
    activeIndex = (index + items.length) % items.length;
    const item = items[activeIndex];
    image.src = item.full;
    image.alt = item.alt || 'MidnightClub gallery photo';
    caption.textContent = item.caption || item.alt || '';
    counter.textContent = (activeIndex + 1) + ' / ' + items.length;
    if (filmstrip) filmstrip.querySelectorAll('.filmstrip-thumb').forEach((thumb, i) => {
      thumb.classList.toggle('active', i === activeIndex);
      if (i === activeIndex) thumb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
  }

  function open(list, index, trigger) {
    if (!list || !list.length) return;
    previousFocus = trigger || document.activeElement;
    items = list;
    buildFilmstrip();
    show(index || 0);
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
    items = [];
    if (filmstrip) filmstrip.replaceChildren();
    if (previousFocus && previousFocus.focus) previousFocus.focus();
  }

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
      const first = closeBtn, last = nextBtn;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  window.MCLightbox = { open };

  // Legacy album: photos are plain links marked with data-lightbox
  document.querySelectorAll('[data-lightbox]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      event.preventDefault();
      const section = trigger.closest('.gallery-section') || document;
      const group = Array.from(section.querySelectorAll('[data-lightbox]'));
      const list = group.map((link, i) => {
        const alt = link.querySelector('img')?.alt || 'MidnightClub gallery photo';
        return { full: link.dataset.full || link.href, alt, caption: 'LEGACY MEETS · PHOTO ' + (i + 1) };
      });
      open(list, group.indexOf(trigger), trigger);
    });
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

/* ========== HOST AVATAR FALLBACK ========== */
// Avatars whose ImageKit URL was given without a file extension: try common extensions,
// then fall back to the host's initial so the card never shows a broken image.
document.querySelectorAll('img[data-avatar-base]').forEach(img => {
  const base = img.dataset.avatarBase;
  const exts = ['.png', '.webp', '.jpg', '.jpeg'];
  let i = 0;
  img.addEventListener('error', function onError() {
    if (i < exts.length) { img.src = base + exts[i++]; return; }
    img.removeEventListener('error', onError);
    img.removeAttribute('src');
    img.style.display = 'none';
    const holder = img.parentElement;
    holder.classList.add('host-avatar--initial');
    holder.setAttribute('role', 'img');
    holder.setAttribute('aria-label', img.alt);
    holder.dataset.initial = (img.alt || '?').trim().charAt(0).toUpperCase();
  });
});
