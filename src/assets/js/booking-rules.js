/* Maison Minaé — appointment-request rules, shared by the browser and Node.
 *
 * Loaded in the page as a classic script (defines globalThis.MinaeBooking) and imported by
 * the build and the unit tests. Pure functions, no DOM, no clock of their own: callers pass
 * "now", so every rule can be tested with a fixed time.
 *
 * Times are wall-clock times in the business time zone (Africa/Casablanca). Morocco's UTC
 * offset is not fixed (it has alternated between UTC+1 and UTC+0, e.g. around Ramadan, and
 * the rules have changed over the years), so the zone is resolved through the time-zone
 * database (Intl) for each instant instead of assuming an offset.
 */
(function (root) {
  'use strict';

  const pad = (n) => String(n).padStart(2, '0');
  const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

  /** "HH:MM" → minutes after midnight, or NaN. */
  function toMinutes(hhmm) {
    const m = /^(\d{2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return NaN;
    const h = Number(m[1]);
    const min = Number(m[2]);
    return h < 24 && min < 60 ? h * 60 + min : NaN;
  }

  const fromMinutes = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

  /** True for a real calendar date written YYYY-MM-DD. */
  function isIsoDate(value) {
    const m = ISO_DATE.exec(String(value || ''));
    if (!m) return false;
    const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
  }

  /** Calendar arithmetic on YYYY-MM-DD strings (UTC noon avoids any DST edge). */
  function addDays(iso, days) {
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d, 12));
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }

  /** ISO weekday of a YYYY-MM-DD date: Monday = 1 … Sunday = 7. */
  function weekday(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay() || 7;
  }

  // One formatter per zone. Creating an Intl.DateTimeFormat is the expensive part (the first
  // one loads locale and time-zone data: measured ~120 ms on a 4x-throttled CPU); formatting
  // with it is cheap, and the result still comes from the tz database for each instant.
  const formatters = new Map();
  function zonedFormatter(timeZone) {
    let f = formatters.get(timeZone);
    if (!f) {
      f = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      });
      formatters.set(timeZone, f);
    }
    return f;
  }

  /** Wall-clock date and minutes in `timeZone` at `instant` (default: now). */
  function zonedNow(timeZone, instant) {
    const parts = zonedFormatter(timeZone).formatToParts(instant || new Date());
    const get = (type) => parts.find((p) => p.type === type).value;
    const hour = Number(get('hour')) % 24; // some engines report 24 at midnight
    return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: hour * 60 + Number(get('minute')) };
  }

  /** Configuration problems (empty array = valid). */
  function validateConfig(c) {
    const errors = [];
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: c.timeZone });
    } catch {
      errors.push(`unknown time zone "${c.timeZone}"`);
    }
    const opens = toMinutes(c.opens);
    const closes = toMinutes(c.closes);
    const last = toMinutes(c.lastRequest);
    if (Number.isNaN(opens)) errors.push(`opens "${c.opens}" is not HH:MM`);
    if (Number.isNaN(closes)) errors.push(`closes "${c.closes}" is not HH:MM`);
    if (opens >= closes) errors.push('opens must be before closes');
    if (Number.isNaN(last)) errors.push(`lastRequest "${c.lastRequest}" is not HH:MM`);
    else if (last < opens || last > closes) errors.push('lastRequest must be between opens and closes');
    if (!Number.isInteger(c.interval) || c.interval < 5 || c.interval > 240) errors.push('interval must be a whole number of minutes between 5 and 240');
    if (!Array.isArray(c.days) || !c.days.length || c.days.some((d) => !Number.isInteger(d) || d < 1 || d > 7) || new Set(c.days).size !== c.days.length)
      errors.push('days must list distinct ISO weekdays 1–7');
    if (!Number.isInteger(c.maxDaysAhead) || c.maxDaysAhead < 0 || c.maxDaysAhead > 366) errors.push('maxDaysAhead must be 0–366');
    if (!Number.isInteger(c.leadMinutes || 0) || (c.leadMinutes || 0) < 0) errors.push('leadMinutes must be ≥ 0');
    return errors;
  }

  /** Every selectable preferred time, from opening to the latest request time. */
  function slotsFor(c) {
    const out = [];
    for (let m = toMinutes(c.opens); m <= toMinutes(c.lastRequest); m += c.interval) out.push(fromMinutes(m));
    return out;
  }

  const maxDate = (c, now) => addDays(now.date, c.maxDaysAhead);

  /**
   * Problem with a date, or null.
   * Codes: date-required, date-invalid, date-past, date-too-far, date-closed, date-no-slots-today.
   */
  function checkDate(c, iso, now) {
    if (!iso) return 'date-required';
    if (!isIsoDate(iso)) return 'date-invalid';
    if (iso < now.date) return 'date-past';
    if (iso > maxDate(c, now)) return 'date-too-far';
    if (!c.days.includes(weekday(iso))) return 'date-closed';
    if (iso === now.date && availableSlots(c, iso, now).length === 0) return 'date-no-slots-today';
    return null;
  }

  /** Preferred times still selectable on `iso` (elapsed times removed for today). */
  function availableSlots(c, iso, now) {
    if (!isIsoDate(iso) || iso < now.date || iso > maxDate(c, now) || !c.days.includes(weekday(iso))) return [];
    const slots = slotsFor(c);
    if (iso !== now.date) return slots;
    const earliest = now.minutes + (c.leadMinutes || 0);
    return slots.filter((s) => toMinutes(s) > earliest);
  }

  /**
   * Problem with a date + time pair, or null. Date codes first (see checkDate), then
   * time-required, time-invalid (not an offered time), time-elapsed (already past today).
   */
  function checkDateTime(c, iso, time, now) {
    const dateProblem = checkDate(c, iso, now);
    if (dateProblem) return dateProblem;
    if (!time) return 'time-required';
    if (!slotsFor(c).includes(time)) return 'time-invalid';
    if (!availableSlots(c, iso, now).includes(time)) return 'time-elapsed';
    return null;
  }

  /**
   * Telephone format check (format only: a valid format does not mean the number exists).
   * Accepts Moroccan national numbers (05/06/07/08 + 8 digits), +212 / 00212 numbers, and
   * other international numbers in E.164 length (8–15 digits after the country code prefix).
   * Separators allowed: spaces, dots, hyphens, parentheses; "+" only as the first character.
   * Returns { ok, normalized } or { ok: false, code } with code: phone-required,
   * phone-characters, phone-plus, phone-short, phone-long, phone-format.
   */
  function checkPhone(raw) {
    const value = String(raw == null ? '' : raw).trim();
    if (!value) return { ok: false, code: 'phone-required' };
    if (/[^\d\s().+-]/.test(value)) return { ok: false, code: 'phone-characters' };
    if (value.lastIndexOf('+') > 0) return { ok: false, code: 'phone-plus' };
    // Repeated dots/hyphens ("06--12", "06 . . 12") and empty "()" are typing slips.
    if (/[.-]\s*[.-]|\(\s*\)/.test(value) || !balanced(value)) return { ok: false, code: 'phone-format' };

    let digits = value.replace(/\D/g, '');
    let international = value.startsWith('+');
    if (!international && digits.startsWith('00')) {
      international = true;
      digits = digits.slice(2);
    }

    if (international) {
      if (digits.startsWith('212')) {
        let national = digits.slice(3);
        if (national.startsWith('0')) national = national.slice(1); // common "+212 06…" form
        if (national.length < 9) return { ok: false, code: 'phone-short' };
        if (national.length > 9) return { ok: false, code: 'phone-long' };
        return /^[5-8]\d{8}$/.test(national) ? { ok: true, normalized: `+212${national}` } : { ok: false, code: 'phone-format' };
      }
      if (digits.startsWith('0')) return { ok: false, code: 'phone-format' };
      if (digits.length < 8) return { ok: false, code: 'phone-short' };
      if (digits.length > 15) return { ok: false, code: 'phone-long' };
      return { ok: true, normalized: `+${digits}` };
    }

    if (digits.length < 10) return { ok: false, code: 'phone-short' };
    if (digits.length > 10) return { ok: false, code: 'phone-long' };
    return /^0[5-8]\d{8}$/.test(digits) ? { ok: true, normalized: `+212${digits.slice(1)}` } : { ok: false, code: 'phone-format' };
  }

  function balanced(value) {
    let depth = 0;
    for (const ch of value) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (depth < 0 || depth > 1) return false;
    }
    return depth === 0;
  }

  root.MinaeBooking = Object.freeze({
    toMinutes,
    fromMinutes,
    isIsoDate,
    addDays,
    weekday,
    zonedNow,
    validateConfig,
    slotsFor,
    maxDate,
    checkDate,
    availableSlots,
    checkDateTime,
    checkPhone
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
