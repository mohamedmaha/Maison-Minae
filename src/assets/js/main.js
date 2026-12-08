// Maison Minaé — progressive enhancements. Every page reads and navigates without this file
// (the footer lists every page); it adds the mobile drawer, dropdowns, scroll reveals, gallery
// filters and lightbox, the price filter and the step-by-step appointment request.
(() => {
  const body = document.body;
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Off-canvas drawer ----------
  const drawer = document.getElementById('drawer');
  const overlay = document.querySelector('.drawer-overlay');
  const openers = document.querySelectorAll('[data-drawer-open]');
  // Everything behind the drawer becomes inert while it is open (no focus, no screen-reader access).
  const background = () => [...document.querySelectorAll('.chrome, main, .footer, .booking-sticky, .skip-link')];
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
    background().forEach((el) => (el.inert = true));
    drawer.querySelector('.drawer__close')?.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawer || !body.classList.contains('drawer-open')) return;
    background().forEach((el) => (el.inert = false));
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

  // ---------- Images that load only when needed (menu imagery) ----------
  function loadLazyImages(scope) {
    scope.querySelectorAll('[data-lazy-img]').forEach((ph) => {
      const img = new Image();
      img.alt = ph.dataset.alt || '';
      img.width = Number(ph.dataset.width) || 0;
      img.height = Number(ph.dataset.height) || 0;
      img.decoding = 'async';
      if (ph.dataset.sizes) img.sizes = ph.dataset.sizes;
      if (ph.dataset.srcset) img.srcset = ph.dataset.srcset;
      img.src = ph.dataset.src;
      ph.replaceWith(img);
    });
  }

  // ---------- Dropdowns (services menu, language) ----------
  const dropdowns = [...document.querySelectorAll('[data-dropdown]')];
  const setOpen = (dd, open) => {
    if (open) loadLazyImages(dd);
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

  // ---------- Mobile booking bar: only after the first screen (one update per frame) ----------
  let stickyQueued = false;
  const updateSticky = () => {
    stickyQueued = false;
    root.classList.toggle('show-sticky', scrollY > innerHeight * 0.6);
  };
  addEventListener(
    'scroll',
    () => {
      if (!stickyQueued) {
        stickyQueued = true;
        requestAnimationFrame(updateSticky);
      }
    },
    { passive: true }
  );
  // First check on the next frame: reading scrollY now would force a full layout before the
  // first paint (measured: ~200 ms on a throttled phone, delaying the hero image).
  requestAnimationFrame(updateSticky);

  // ---------- Scroll reveals ----------
  const revealables = document.querySelectorAll('[data-reveal]');
  const reveal = (el) => el.classList.add('is-revealed');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach(reveal);
  } else {
    // The observer reports every element once on start (visible ones reveal immediately),
    // so no layout-forcing "safety net" is needed.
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
    addEventListener('beforeprint', () => revealables.forEach(reveal));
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
    let shown = 0;
    gallery.querySelectorAll('[data-tag]').forEach((item) => {
      item.hidden = tag !== 'all' && item.dataset.tag !== tag;
      if (!item.hidden) {
        shown++;
        item.style.animation = 'none';
        void item.offsetWidth;
        item.style.animation = '';
      }
    });
    const empty = document.querySelector('[data-gallery-empty]');
    if (empty) empty.hidden = shown > 0;
  });

  setupFilters(document.querySelector('[data-price-filters]'), (id) => {
    document.querySelectorAll('[data-price-group]').forEach((g) => (g.hidden = id !== 'all' && g.dataset.priceGroup !== id));
  });

  // ---------- Lightbox ----------
  const lightbox = document.querySelector('[data-lightbox]');
  if (lightbox && gallery && typeof lightbox.showModal === 'function') {
    const imgEl = lightbox.querySelector('.lightbox__img');
    const errorEl = lightbox.querySelector('[data-lightbox-error]');
    const tagEl = lightbox.querySelector('[data-lightbox-tag]');
    const counterEl = lightbox.querySelector('[data-lightbox-counter]');
    let items = [];
    let index = 0;
    let opener = null;

    imgEl.addEventListener('error', () => {
      imgEl.hidden = true;
      errorEl.hidden = false;
    });
    imgEl.addEventListener('load', () => {
      imgEl.hidden = false;
      errorEl.hidden = true;
    });

    const visibleButtons = () => [...gallery.querySelectorAll('[data-tag]:not([hidden]) [data-lightbox-index]')];
    const show = (i) => {
      if (!items.length) return;
      index = (i + items.length) % items.length;
      const btn = items[index];
      errorEl.hidden = true;
      imgEl.hidden = false;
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
    let startX = null;
    lightbox.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (startX == null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  // ---------- Appointment request (never a confirmed appointment) ----------
  const form = document.querySelector('[data-booking]');
  if (form) {
    if (window.MinaeBooking && document.getElementById('booking-data')) setupBooking(form, window.MinaeBooking);
    else {
      // The rules script did not load: hide the form and show the phone alternative.
      form.hidden = true;
      document.querySelector('[data-booking-fallback]')?.removeAttribute('hidden');
    }
  }

  function setupBooking(form, B) {
    const data = JSON.parse(document.getElementById('booking-data').textContent);
    const { config, messages, labels, endpoint } = data;
    const dateLocale = data.locale === 'en' ? 'en-GB' : 'fr-FR';
    const steps = [...form.querySelectorAll('[data-step]')];
    const last = steps.length;
    const progress = [...form.querySelectorAll('[data-progress]')];
    const info = form.querySelector('[data-step-info]');
    const nav = form.querySelector('[data-nav]');
    const next = form.querySelector('[data-next]');
    const back = form.querySelector('[data-back]');
    const status = form.querySelector('[data-status]');
    const messageEl = form.querySelector('[data-message]');
    const summary = form.querySelector('[data-summary]');
    const dateInput = form.querySelector('#bk-date');
    const timeSelect = form.querySelector('#bk-time');
    const sendBtn = form.querySelector('[data-send-endpoint]');
    const copyBtn = form.querySelector('[data-copy]');
    const igLink = form.querySelector('[data-open-instagram]');
    const again = form.querySelector('[data-again]');
    const TIMEOUT_MS = 15000;

    let current = 1;
    // Request lifecycle for the optional endpoint: idle → submitting → success | failure.
    let requestState = 'idle';
    let requestId = null;
    let preparedText = '';

    const now = () => B.zonedNow(config.timeZone, new Date());
    const value = (name) => (form.elements[name]?.value || '').trim();
    const checked = (name) => form.querySelector(`input[name="${name}"]:checked`);

    function setStatus(text, state = '') {
      status.textContent = text;
      status.dataset.state = state;
    }

    function setError(name, code) {
      const el = form.querySelector(`[data-error-for="${name}"]`);
      if (el) el.textContent = code ? messages[code] || code : '';
      const field = form.elements[name];
      if (field && !(field instanceof RadioNodeList)) field.setAttribute('aria-invalid', code ? 'true' : 'false');
      return !code;
    }

    // Keep the date bounds and the selectable times in step with the real clock in Rabat.
    function refreshDateBounds() {
      const n = now();
      dateInput.min = n.date;
      dateInput.max = B.maxDate(config, n);
      return n;
    }

    function refreshTimes({ announce = false } = {}) {
      const n = refreshDateBounds();
      const date = dateInput.value;
      const available = new Set(date ? B.availableSlots(config, date, n) : B.slotsFor(config));
      let cleared = false;
      [...timeSelect.options].forEach((opt) => {
        if (!opt.value) return;
        opt.disabled = !available.has(opt.value);
        if (opt.disabled && opt.selected) {
          timeSelect.value = '';
          cleared = true;
        }
      });
      if (cleared && announce) setError('time', 'time-elapsed');
      const dateProblem = date ? B.checkDate(config, date, n) : null;
      if (date && dateProblem && announce) setError('date', dateProblem);
      return cleared;
    }

    function filterServices() {
      const cat = checked('category')?.value;
      form.querySelectorAll('[data-step="2"] .choice').forEach((label) => {
        const match = label.dataset.category === '*' || label.dataset.category === cat;
        label.hidden = !match;
        if (!match) label.querySelector('input').checked = false;
      });
    }

    function focusInvalid(step) {
      const scope = steps[step - 1];
      const target = scope.querySelector('[aria-invalid="true"]') || scope.querySelector('input:not([type="radio"]), select, textarea') || scope.querySelector('.choice:not([hidden]) input');
      target?.focus();
    }

    function validateStep(step, { focus = true } = {}) {
      let ok = true;
      if (step === 1) ok = setError('category', checked('category') ? null : 'category-required');
      if (step === 2) {
        const svc = checked('service');
        ok = setError('service', svc && !svc.closest('.choice').hidden ? null : 'service-required');
      }
      if (step === 3) {
        // Check first, then refresh: refreshing clears a time that has just elapsed, and the
        // visitor should be told why ("time-elapsed") rather than only "choose a time".
        const problem = B.checkDateTime(config, value('date'), value('time'), now());
        refreshTimes();
        const onDate = problem && problem.startsWith('date-');
        setError('date', onDate ? problem : null);
        setError('time', problem && !onDate ? problem : null);
        ok = !problem;
      }
      if (step === 4) {
        const nameOk = setError('name', value('name').length >= 2 ? null : 'name-required');
        const phone = B.checkPhone(value('phone'));
        const phoneOk = setError('phone', phone.ok ? null : phone.code);
        ok = nameOk && phoneOk;
      }
      if (!ok && focus) focusInvalid(step);
      return ok;
    }

    /** Re-check every step (e.g. the chosen time may have passed while the page stayed open). */
    function validateAll() {
      for (let s = 1; s < last; s++) {
        if (!validateStep(s, { focus: false })) {
          go(s);
          focusInvalid(s);
          setStatus(messages['review-changed'], 'error');
          return false;
        }
      }
      return true;
    }

    function formatWhen() {
      const date = new Date(value('date') + 'T12:00:00Z');
      const day = new Intl.DateTimeFormat(dateLocale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
      const time = timeSelect.selectedOptions[0]?.textContent || value('time');
      return data.locale === 'en' ? `${day}, around ${time}` : `${day}, vers ${time}`;
    }

    function buildSummary() {
      const cat = checked('category');
      const svc = checked('service');
      const rows = [
        [labels.category, cat?.closest('.choice').querySelector('.choice__name').textContent],
        [labels.service, svc?.dataset.label],
        [labels.when, formatWhen()],
        [labels.name, value('name')],
        [labels.phone, value('phone')]
      ];
      if (value('note')) rows.push([labels.note, value('note')]);
      summary.replaceChildren(
        ...rows.flatMap(([k, v]) => {
          const dt = document.createElement('dt');
          dt.textContent = k;
          const dd = document.createElement('dd');
          dd.textContent = v;
          return [dt, dd];
        })
      );
      const text = [labels.intro, '', ...rows.map(([k, v]) => `${k} : ${v}`)].join('\n');
      if (text !== preparedText) {
        preparedText = text;
        requestId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
        if (requestState === 'failure') requestState = 'idle';
      }
      messageEl.value = text;
    }

    function go(step, { focus = true } = {}) {
      current = step;
      steps.forEach((s) => (s.hidden = Number(s.dataset.step) !== step));
      progress.forEach((p) => {
        const n = Number(p.dataset.progress);
        p.classList.toggle('is-current', n === step);
        p.classList.toggle('is-done', n < step);
      });
      info.textContent = labels.stepOf.replace('{i}', step).replace('{n}', last);
      back.hidden = step === 1 || requestState === 'success';
      next.hidden = step === last;
      next.querySelector('span').textContent = step === last - 1 ? labels.review : labels.next;
      if (requestState !== 'success') setStatus('');
      if (step === 2) filterServices();
      if (step === 3) refreshTimes();
      if (step === last) buildSummary();
      if (focus) {
        const target = steps[step - 1].querySelector('legend, h3') || steps[step - 1];
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }

    function advance() {
      if (current < last && validateStep(current)) go(current + 1);
    }

    next.addEventListener('click', advance);
    back.addEventListener('click', () => go(current - 1));
    // Enter inside a field = "Continue" on steps 1–4; nothing is sent implicitly on the review.
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (current < last) advance();
    });
    // Browsers do not submit forms from radio buttons, so Enter on a choice continues explicitly.
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('input[type="radio"]') && current < last) {
        e.preventDefault();
        advance();
      }
    });
    form.addEventListener('change', (e) => {
      if (e.target.name) setError(e.target.name, null);
      if (e.target.name === 'category') filterServices();
      if (e.target === dateInput) refreshTimes({ announce: true });
    });
    dateInput.addEventListener('input', () => refreshTimes());
    timeSelect.addEventListener('focus', () => refreshTimes({ announce: true }));
    // Pages left open: refresh against the clock when the visitor comes back, and every minute.
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && refreshTimes({ announce: current === 3 }));
    setInterval(() => document.visibilityState === 'visible' && current === 3 && refreshTimes({ announce: true }), 60000);

    // ----- Copy the prepared request (separate from opening Instagram) -----
    async function copyRequest() {
      if (!validateAll()) return false;
      buildSummary();
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(messageEl.value);
        setStatus(messages.copied, 'copied');
        return true;
      } catch {
        // Fallback: select the text and try the legacy copy command; if that fails too,
        // leave the text selected so the visitor can copy it by hand.
        messageEl.focus();
        messageEl.select();
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        }
        setStatus(ok ? messages.copied : messages['copy-failed'], ok ? 'copied' : 'copy-failed');
        return ok;
      }
    }
    copyBtn?.addEventListener('click', copyRequest);
    // Opening Instagram is a plain link; only block it if the request became invalid.
    igLink?.addEventListener('click', (e) => {
      if (!validateAll()) e.preventDefault();
    });

    // ----- Optional endpoint (BOOKING_ENDPOINT): one request at a time, no resubmission -----
    async function send() {
      if (!sendBtn || requestState === 'submitting' || requestState === 'success') return;
      if (!validateAll()) return;
      buildSummary();
      requestState = 'submitting';
      sendBtn.disabled = true;
      sendBtn.setAttribute('aria-busy', 'true');
      setStatus(messages.sending, 'sending');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'Idempotency-Key': requestId },
          body: JSON.stringify({
            requestId,
            kind: 'appointment-request', // a request to be confirmed by the Maison, not a booking
            locale: data.locale,
            category: checked('category')?.value,
            service: checked('service')?.value,
            date: value('date'),
            time: value('time'),
            timeZone: config.timeZone,
            name: value('name'),
            phone: value('phone'),
            phoneE164: B.checkPhone(value('phone')).normalized,
            note: value('note'),
            message: messageEl.value
          }),
          signal: controller.signal
        });
        if (!res.ok) throw new Error('http');
        requestState = 'success';
        setStatus(messages.sent, 'sent');
        back.hidden = true;
        again.hidden = false;
      } catch (err) {
        requestState = 'failure';
        sendBtn.disabled = false;
        setStatus(err.name === 'AbortError' ? messages['send-timeout'] : messages['send-error'], 'send-error');
      } finally {
        clearTimeout(timer);
        sendBtn.removeAttribute('aria-busy');
      }
    }
    sendBtn?.addEventListener('click', send);

    // Starting over is always explicit after a successful send.
    form.querySelector('[data-new-request]')?.addEventListener('click', () => {
      form.reset();
      form.querySelectorAll('[data-error-for]').forEach((el) => (el.textContent = ''));
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      requestState = 'idle';
      preparedText = '';
      requestId = null;
      if (sendBtn) sendBtn.disabled = false;
      again.hidden = true;
      setStatus('');
      go(1);
    });

    // Deep link from a service row: /reservation/?service=<id>. Unknown ids are ignored.
    const preset = new URLSearchParams(location.search).get('service');
    const presetInput = preset && [...form.querySelectorAll('input[name="service"]')].find((i) => i.value === preset);
    const presetCategory = presetInput?.closest('.choice').dataset.category;
    const catInput = presetCategory && [...form.querySelectorAll('input[name="category"]')].find((i) => i.value === presetCategory);
    if (presetInput && catInput) {
      catInput.checked = true;
      filterServices();
      presetInput.checked = true;
      go(3, { focus: false });
    } else {
      go(1, { focus: false });
    }
    // The date bounds need the Rabat clock, whose first use loads Intl time-zone data (~120 ms
    // on a throttled phone CPU). Step 3 sets them whenever it is shown, so page load skips
    // this; it is warmed up in idle time once the visitor starts using the form.
    const warmClock = () => {
      form.removeEventListener('pointerdown', warmClock);
      form.removeEventListener('focusin', warmClock);
      (window.requestIdleCallback || setTimeout)(() => refreshDateBounds());
    };
    form.addEventListener('pointerdown', warmClock, { passive: true });
    form.addEventListener('focusin', warmClock);
    if (nav) nav.hidden = false;
  }
})();
