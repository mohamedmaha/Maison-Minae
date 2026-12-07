// MIEL Paris — progressive enhancements. Every page works without this file;
// it adds the off-canvas menu, the language menu and the first-visit welcome dialog.
(() => {
  const body = document.body;

  // ---------- Off-canvas drawer ----------
  const drawer = document.getElementById('drawer');
  const overlay = document.querySelector('.drawer-overlay');
  const openers = document.querySelectorAll('[data-drawer-open]');
  let lastFocus = null;

  function openDrawer() {
    if (!drawer || body.classList.contains('drawer-open')) return;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    drawer.inert = false;
    openers.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    // Commit the closed state first so the fade and slide transitions run.
    void overlay.offsetWidth;
    body.classList.add('drawer-open');
    overlay.classList.add('is-visible');
    // The panel is visibility:hidden while closed, so focus only after opening it.
    drawer.querySelector('.drawer__close')?.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawer || !body.classList.contains('drawer-open')) return;
    body.classList.remove('drawer-open');
    overlay.classList.remove('is-visible');
    drawer.inert = true;
    openers.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    const done = () => {
      if (!body.classList.contains('drawer-open')) overlay.hidden = true;
    };
    overlay.addEventListener('transitionend', done, { once: true });
    setTimeout(done, 400);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  openers.forEach((b) => b.addEventListener('click', openDrawer));
  document.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', closeDrawer));
  // Links inside the drawer that point to an anchor on the current page close it first.
  drawer?.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (a && a.hash && a.pathname === location.pathname) closeDrawer();
  });
  // Keep focus inside the drawer while it is open.
  drawer?.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = [...drawer.querySelectorAll('a[href], button:not([disabled])')];
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  // Close the drawer if the viewport grows past the desktop breakpoint.
  matchMedia('(min-width: 1100px)').addEventListener('change', (e) => e.matches && closeDrawer());

  // ---------- Language menu ----------
  document.querySelectorAll('[data-lang]').forEach((lang) => {
    const toggle = lang.querySelector('.lang__toggle');
    let hoverTimer;
    const set = (open) => {
      lang.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => set(!lang.classList.contains('is-open')));
    if (matchMedia('(hover: hover)').matches) {
      lang.addEventListener('mouseenter', () => {
        clearTimeout(hoverTimer);
        set(true);
      });
      lang.addEventListener('mouseleave', () => {
        hoverTimer = setTimeout(() => set(false), 120);
      });
    }
    lang.addEventListener('focusout', (e) => {
      if (!lang.contains(e.relatedTarget)) set(false);
    });
    document.addEventListener('click', (e) => {
      if (!lang.contains(e.target)) set(false);
    });
    lang.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lang.classList.contains('is-open')) {
        set(false);
        toggle.focus();
      }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && lang.classList.contains('is-open')) {
        e.preventDefault();
        const links = [...lang.querySelectorAll('.lang__menu a')];
        const i = links.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
        links[next].focus();
      }
    });
  });

  // ---------- Global Escape ----------
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  // ---------- Welcome dialog (first visit only) ----------
  const dialog = document.getElementById('welcome');
  const KEY = 'miel:welcome-seen';
  const seen = () => {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch {
      return true; // storage blocked: never nag
    }
  };
  const remember = () => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {}
  };

  if (dialog && typeof dialog.showModal === 'function' && !seen() && !body.classList.contains('page--error')) {
    dialog.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
    setTimeout(() => {
      if (body.classList.contains('drawer-open') || document.querySelector('dialog[open]')) return;
      dialog.showModal();
      remember();
    }, 1200);

    const close = () => dialog.close();
    dialog.querySelector('[data-welcome-close]')?.addEventListener('click', close);
    // Click on the backdrop (outside the dialog box) closes it.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) close();
    });
    dialog.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  }
})();
