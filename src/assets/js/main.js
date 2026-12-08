// Maison Minaé — progressive enhancements. Every page reads and navigates without this file;
// it adds the mobile drawer, dropdowns, scroll reveals, gallery filters and lightbox,
// the price filter and the step-by-step booking request.
(() => {
  const body = document.body;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    void overlay.offsetWidth; // commit the closed state so the transitions run
    body.classList.add('drawer-open');
    overlay.classList.add('is-visible');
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
    setTimeout(done, 500);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  openers.forEach((b) => b.addEventListener('click', openDrawer));
  document.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', closeDrawer));
  drawer?.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (a && a.hash && a.pathname === location.pathname) closeDrawer();
  });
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
  matchMedia('(min-width: 1180px)').addEventListener('change', (e) => e.matches && closeDrawer());

  // ---------- Dropdowns (services menu, language) ----------
  const dropdowns = [...document.querySelectorAll('[data-dropdown]')];
  const setOpen = (dd, open) => {
    dd.classList.toggle('is-open', open);
    dd.querySelector('[data-dropdown-toggle]')?.setAttribute('aria-expanded', String(open));
  };
  dropdowns.forEach((dd) => {
    const toggle = dd.querySelector('[data-dropdown-toggle]');
    let timer;
    let hoverOpenedAt = 0;
    toggle?.addEventListener('click', () => {
      // A click right after the pointer opened the menu by hover keeps it open
      // instead of toggling it shut under the user's cursor.
      const justHovered = Date.now() - hoverOpenedAt < 600;
      const open = justHovered || !dd.classList.contains('is-open');
      hoverOpenedAt = 0;
      dropdowns.forEach((o) => o !== dd && setOpen(o, false));
      setOpen(dd, open);
    });
    if (matchMedia('(hover: hover)').matches) {
      dd.addEventListener('mouseenter', () => {
        clearTimeout(timer);
        dropdowns.forEach((o) => o !== dd && setOpen(o, false));
        if (!dd.classList.contains('is-open')) hoverOpenedAt = Date.now();
        setOpen(dd, true);
      });
      dd.addEventListener('mouseleave', () => {
        timer = setTimeout(() => setOpen(dd, false), 160);
      });
    }
    dd.addEventListener('focusout', (e) => {
      if (!dd.contains(e.relatedTarget)) setOpen(dd, false);
    });
    dd.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && dd.classList.contains('is-open')) {
        setOpen(dd, false);
        toggle?.focus();
      }
    });
  });
  document.addEventListener('click', (e) => dropdowns.forEach((dd) => !dd.contains(e.target) && setOpen(dd, false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  // ---------- Mobile booking bar: only after the first screen ----------
  const root = document.documentElement;
  const updateSticky = () => root.classList.toggle('show-sticky', scrollY > innerHeight * 0.6);
  addEventListener('scroll', updateSticky, { passive: true });
  updateSticky();

  // ---------- Scroll reveals ----------
  const revealables = document.querySelectorAll('[data-reveal]');
  const reveal = (el) => el.classList.add('is-revealed');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach(reveal);
  } else {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target);
            io.unobserve(entry.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealables.forEach((el) => io.observe(el));
    // Safety net: never leave content hidden (e.g. print, anchors, odd layouts).
    addEventListener('beforeprint', () => revealables.forEach(reveal));
    setTimeout(() => document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => el.getBoundingClientRect().top < innerHeight && reveal(el)), 1200);
  }

  // ---------- Filters (gallery and prices) ----------
  function setupFilters(group, apply) {
    if (!group) return;
    const buttons = [...group.querySelectorAll('[data-filter]')];
    buttons.forEach((btn) =>
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        apply(btn.dataset.filter);
      })
    );
  }

  const gallery = document.querySelector('[data-gallery]');
  setupFilters(document.querySelector('[data-filters]'), (tag) => {
    gallery.querySelectorAll('[data-tag]').forEach((item) => {
      item.hidden = tag !== 'all' && item.dataset.tag !== tag;
      if (!item.hidden) {
        item.style.animation = 'none';
        void item.offsetWidth;
        item.style.animation = '';
      }
    });
  });

  setupFilters(document.querySelector('[data-price-filters]'), (id) => {
    document.querySelectorAll('[data-price-group]').forEach((g) => (g.hidden = id !== 'all' && g.dataset.priceGroup !== id));
  });

  // ---------- Lightbox ----------
  const lightbox = document.querySelector('[data-lightbox]');
  if (lightbox && gallery && typeof lightbox.showModal === 'function') {
    const imgEl = lightbox.querySelector('.lightbox__img');
    const tagEl = lightbox.querySelector('[data-lightbox-tag]');
    const counterEl = lightbox.querySelector('[data-lightbox-counter]');
    let items = [];
    let index = 0;
    let opener = null;

    const visibleButtons = () => [...gallery.querySelectorAll('[data-tag]:not([hidden]) [data-lightbox-index]')];
    const show = (i) => {
      index = (i + items.length) % items.length;
      const btn = items[index];
      imgEl.srcset = btn.dataset.full;
      imgEl.src = btn.dataset.full.split(' ')[0];
      imgEl.alt = btn.dataset.alt;
      imgEl.style.animation = 'none';
      void imgEl.offsetWidth;
      imgEl.style.animation = '';
      tagEl.textContent = btn.dataset.tagLabel;
      counterEl.textContent = counterEl.dataset.template.replace('{i}', index + 1).replace('{n}', items.length);
    };

    gallery.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lightbox-index]');
      if (!btn) return;
      opener = btn;
      items = visibleButtons();
      show(items.indexOf(btn));
      lightbox.showModal();
      lightbox.querySelector('[data-lightbox-close]').focus();
    });
    lightbox.querySelector('[data-lightbox-close]').addEventListener('click', () => lightbox.close());
    lightbox.querySelector('[data-lightbox-prev]').addEventListener('click', () => show(index - 1));
    lightbox.querySelector('[data-lightbox-next]').addEventListener('click', () => show(index + 1));
    lightbox.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'ArrowLeft') show(index - 1);
    });
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('close', () => opener?.focus());
    // Swipe on touch screens.
    let startX = null;
    lightbox.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (startX == null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  // ---------- Booking request (never claims a confirmed appointment) ----------
  const form = document.querySelector('[data-booking]');
  if (form) setupBooking(form);

  function setupBooking(form) {
    const d = form.dataset;
    const locale = d.locale === 'en' ? 'en-GB' : 'fr-FR';
    const steps = [...form.querySelectorAll('[data-step]')];
    const progress = [...form.querySelectorAll('[data-progress]')];
    const info = form.querySelector('[data-step-info]');
    const next = form.querySelector('[data-next]');
    const back = form.querySelector('[data-back]');
    const status = form.querySelector('[data-status]');
    const messageEl = form.querySelector('[data-message]');
    const summary = form.querySelector('[data-summary]');
    const dateInput = form.querySelector('#bk-date');
    let current = 1;

    // Today in Rabat (Africa/Casablanca), as YYYY-MM-DD.
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    dateInput.min = today;
    const max = new Date(today + 'T12:00:00Z');
    max.setUTCDate(max.getUTCDate() + 90);
    dateInput.max = max.toISOString().slice(0, 10);

    const value = (name) => form.elements[name]?.value?.trim() ?? '';
    const checked = (name) => form.querySelector(`input[name="${name}"]:checked`);
    const errorFor = (name) => form.querySelector(`[data-error-for="${name}"]`);
    const setError = (name, msg) => {
      const el = errorFor(name);
      if (el) el.textContent = msg || '';
      const field = form.elements[name];
      if (field && field.setAttribute && !(field instanceof RadioNodeList)) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };

    function filterServices() {
      const cat = checked('category')?.value;
      form.querySelectorAll('[data-step="2"] .choice').forEach((label) => {
        const match = label.dataset.category === '*' || label.dataset.category === cat;
        label.hidden = !match;
        if (!match) label.querySelector('input').checked = false;
      });
    }

    function validate(step) {
      let ok = true;
      const need = (cond, name, msg) => {
        setError(name, cond ? '' : msg);
        if (!cond) ok = false;
      };
      if (step === 1) need(!!checked('category'), 'category', d.errRequired);
      if (step === 2) need(!!checked('service'), 'service', d.errRequired);
      if (step === 3) {
        const date = value('date');
        need(!!date, 'date', d.errRequired);
        if (date) need(date >= today && date <= dateInput.max, 'date', d.errPast);
        need(!!value('time'), 'time', d.errRequired);
      }
      if (step === 4) {
        need(value('name').length >= 2, 'name', d.errRequired);
        const digits = value('phone').replace(/[^\d]/g, '');
        need(digits.length >= 9 && digits.length <= 15, 'phone', d.errPhone);
      }
      if (!ok) form.querySelector('[aria-invalid="true"], [data-step]:not([hidden]) input:not([type="radio"])')?.focus?.();
      return ok;
    }

    function formatWhen() {
      const date = new Date(value('date') + 'T12:00:00Z');
      const day = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
      const time = d.locale === 'en' ? value('time') : value('time').replace(':', 'h');
      return d.locale === 'en' ? `${day}, around ${time}` : `${day}, vers ${time}`;
    }

    function buildSummary() {
      const cat = checked('category');
      const svc = checked('service');
      const rows = [
        [d.labelCategory, cat?.closest('.choice').querySelector('.choice__name').textContent],
        [d.labelService, svc?.dataset.label],
        [d.labelWhen, formatWhen()],
        [d.labelName, value('name')],
        [d.labelPhone, value('phone')]
      ];
      if (value('note')) rows.push([d.labelNote, value('note')]);
      summary.replaceChildren(
        ...rows.flatMap(([k, v]) => {
          const dt = document.createElement('dt');
          dt.textContent = k;
          const dd = document.createElement('dd');
          dd.textContent = v;
          return [dt, dd];
        })
      );
      messageEl.value = [d.msgIntro, '', ...rows.map(([k, v]) => `${k} : ${v}`)].join('\n');
    }

    function go(step, { focus = true } = {}) {
      current = step;
      steps.forEach((s) => (s.hidden = Number(s.dataset.step) !== step));
      progress.forEach((p) => {
        const n = Number(p.dataset.progress);
        p.classList.toggle('is-current', n === step);
        p.classList.toggle('is-done', n < step);
      });
      info.textContent = info.dataset.template.replace('{i}', step).replace('{n}', steps.length);
      back.hidden = step === 1;
      next.hidden = step === steps.length;
      next.querySelector('span').textContent = step === steps.length - 1 ? next.dataset.labelReview : next.dataset.labelNext;
      status.textContent = '';
      if (step === 2) filterServices();
      if (step === steps.length) buildSummary();
      if (focus) {
        const target = steps[step - 1].querySelector('legend, h3') || steps[step - 1];
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }

    next.addEventListener('click', () => validate(current) && go(current + 1));
    back.addEventListener('click', () => go(current - 1));
    form.addEventListener('change', (e) => {
      if (e.target.name) setError(e.target.name, '');
      if (e.target.name === 'category') filterServices();
    });
    form.addEventListener('submit', (e) => e.preventDefault());

    // Send by Instagram: copy the prepared text, then the link opens the private message.
    const ig = form.querySelector('[data-send-instagram]');
    ig?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(messageEl.value);
        status.textContent = d.copied;
      } catch {
        messageEl.focus();
        messageEl.select();
        status.textContent = document.execCommand?.('copy') ? d.copied : d.copyFailed;
      }
    });

    // Optional endpoint configured by the owner (BOOKING_ENDPOINT). Not active by default.
    const endpointBtn = form.querySelector('[data-send-endpoint]');
    endpointBtn?.addEventListener('click', async () => {
      endpointBtn.disabled = true;
      try {
        const res = await fetch(d.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            category: checked('category')?.value,
            service: checked('service')?.value,
            date: value('date'),
            time: value('time'),
            name: value('name'),
            phone: value('phone'),
            note: value('note'),
            message: messageEl.value
          })
        });
        status.textContent = res.ok ? d.sent : d.sendError;
      } catch {
        status.textContent = d.sendError;
      } finally {
        endpointBtn.disabled = false;
      }
    });

    // Deep link from a service row: /reservation/?service=<id>
    const preset = new URLSearchParams(location.search).get('service');
    const presetInput = preset && form.querySelector(`input[name="service"][value="${CSS.escape(preset)}"]`);
    if (presetInput) {
      const cat = presetInput.closest('.choice').dataset.category;
      const catInput = form.querySelector(`input[name="category"][value="${CSS.escape(cat)}"]`);
      if (catInput) catInput.checked = true;
      filterServices();
      presetInput.checked = true;
      go(3, { focus: false });
    } else {
      go(1, { focus: false });
    }
  }
})();
