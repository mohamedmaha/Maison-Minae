// Unit tests for the shared appointment-request rules (BUG-001, BUG-003, BUG-006).
// Every test passes an explicit "now": nothing here depends on the machine clock or time zone.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { site, bookingConfig, bookingSlots, hoursText, timeLabel } from '../src/content/site.js';
import '../src/assets/js/booking-rules.js';

const B = globalThis.MinaeBooking;
const config = bookingConfig();
// A Wednesday. Wall-clock "now" in the business time zone.
const at = (date, hhmm) => ({ date, minutes: B.toMinutes(hhmm) });
const TODAY = '2026-06-10';

describe('configuration (single source of truth)', () => {
  test('site configuration is valid', () => {
    assert.deepEqual(B.validateConfig(config), []);
  });

  test('the slot list runs from opening to the latest request time', () => {
    const slots = bookingSlots();
    assert.equal(slots[0], site.hours.opens);
    assert.equal(slots.at(-1), site.bookingRules.lastRequest);
    assert.equal(slots.length, 20); // 09:30 … 19:00 every 30 minutes
    for (let i = 1; i < slots.length; i++) assert.equal(B.toMinutes(slots[i]) - B.toMinutes(slots[i - 1]), site.bookingRules.interval);
  });

  test('displayed opening hours are generated from the same values', () => {
    assert.match(hoursText('fr'), new RegExp(timeLabel(site.hours.opens, 'fr')));
    assert.match(hoursText('fr'), new RegExp(timeLabel(site.hours.closes, 'fr')));
    assert.match(hoursText('en'), new RegExp(timeLabel(site.hours.opens, 'en')));
    assert.match(hoursText('en'), new RegExp(timeLabel(site.hours.closes, 'en')));
  });

  test('invalid configurations are reported', () => {
    const bad = (patch) => B.validateConfig({ ...config, ...patch });
    assert.ok(bad({ timeZone: 'Mars/Olympus' }).length);
    assert.ok(bad({ opens: '9:30' }).length);
    assert.ok(bad({ opens: '20:00' }).length, 'opens after closes');
    assert.ok(bad({ lastRequest: '20:00' }).length, 'last request after closing');
    assert.ok(bad({ interval: 0 }).length);
    assert.ok(bad({ interval: 7.5 }).length);
    assert.ok(bad({ days: [] }).length);
    assert.ok(bad({ days: [1, 1] }).length);
    assert.ok(bad({ days: [0] }).length);
    assert.ok(bad({ maxDaysAhead: -1 }).length);
    assert.ok(bad({ leadMinutes: -5 }).length);
  });
});

describe('date and time rules (BUG-001)', () => {
  test('yesterday is refused', () => {
    assert.equal(B.checkDateTime(config, '2026-06-09', '15:00', at(TODAY, '10:00')), 'date-past');
  });

  test('a time already elapsed today is refused (reported case: 10:00 at 18:20)', () => {
    assert.equal(B.checkDateTime(config, TODAY, '10:00', at(TODAY, '18:20')), 'time-elapsed');
  });

  test('the current minute is refused, the next slot is accepted', () => {
    assert.equal(B.checkDateTime(config, TODAY, '18:30', at(TODAY, '18:30')), 'time-elapsed');
    assert.equal(B.checkDateTime(config, TODAY, '18:30', at(TODAY, '18:20')), null);
    assert.equal(B.checkDateTime(config, TODAY, '19:00', at(TODAY, '18:59')), null);
  });

  test('today after the last slot: the date itself is refused', () => {
    assert.equal(B.checkDate(config, TODAY, at(TODAY, '19:00')), 'date-no-slots-today');
    assert.equal(B.checkDate(config, TODAY, at(TODAY, '23:59')), 'date-no-slots-today');
    assert.deepEqual(B.availableSlots(config, TODAY, at(TODAY, '19:00')), []);
  });

  test('today before opening: every slot is available', () => {
    assert.deepEqual(B.availableSlots(config, TODAY, at(TODAY, '07:00')), bookingSlots());
  });

  test('tomorrow: every slot is available, even late in the evening', () => {
    assert.deepEqual(B.availableSlots(config, '2026-06-11', at(TODAY, '23:59')), bookingSlots());
    assert.equal(B.checkDateTime(config, '2026-06-11', '09:30', at(TODAY, '23:59')), null);
  });

  test('available slots shrink as the day goes on (re-evaluation on refresh)', () => {
    const counts = ['09:00', '12:00', '15:10', '18:45'].map((t) => B.availableSlots(config, TODAY, at(TODAY, t)).length);
    assert.deepEqual(counts, [20, 14, 8, 1]);
  });

  test('a time outside the offered list is refused', () => {
    assert.equal(B.checkDateTime(config, '2026-06-11', '09:45', at(TODAY, '10:00')), 'time-invalid');
    assert.equal(B.checkDateTime(config, '2026-06-11', '20:00', at(TODAY, '10:00')), 'time-invalid');
    assert.equal(B.checkDateTime(config, '2026-06-11', '', at(TODAY, '10:00')), 'time-required');
  });

  test('dates beyond the booking window are refused', () => {
    const last = B.addDays(TODAY, config.maxDaysAhead);
    assert.equal(B.checkDate(config, last, at(TODAY, '10:00')), null);
    assert.equal(B.checkDate(config, B.addDays(last, 1), at(TODAY, '10:00')), 'date-too-far');
  });

  test('malformed and impossible dates are refused', () => {
    for (const d of ['2026-02-30', '2026-13-01', '10/06/2026', '2026-6-1', 'demain'])
      assert.equal(B.checkDate(config, d, at(TODAY, '10:00')), 'date-invalid', d);
    assert.equal(B.checkDate(config, '', at(TODAY, '10:00')), 'date-required');
  });

  test('closed weekdays are refused when the configuration has any', () => {
    const noSunday = { ...config, days: [1, 2, 3, 4, 5, 6] };
    assert.equal(B.weekday('2026-06-14'), 7);
    assert.equal(B.checkDate(noSunday, '2026-06-14', at(TODAY, '10:00')), 'date-closed');
    assert.deepEqual(B.availableSlots(noSunday, '2026-06-14', at(TODAY, '10:00')), []);
  });

  test('lead time removes slots too close to now', () => {
    const withLead = { ...config, leadMinutes: 60 };
    assert.equal(B.checkDateTime(withLead, TODAY, '15:00', at(TODAY, '14:10')), 'time-elapsed');
    assert.equal(B.checkDateTime(withLead, TODAY, '15:30', at(TODAY, '14:10')), null);
  });

  test('month and year boundaries', () => {
    assert.equal(B.addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(B.addDays('2028-02-28', 1), '2028-02-29');
    assert.equal(B.checkDate(config, '2026-12-31', at('2027-01-01', '00:00')), 'date-past');
  });
});

describe('business time zone (Africa/Casablanca)', () => {
  const zone = site.hours.timeZone;

  test('the configured zone is Africa/Casablanca', () => {
    assert.equal(zone, 'Africa/Casablanca');
  });

  test('wall-clock conversion follows the tz database offset for the instant', () => {
    // Offsets from the tz database: UTC+1 in winter/summer 2026, UTC+0 during Ramadan 2026.
    assert.deepEqual(B.zonedNow(zone, new Date('2026-02-10T17:20:00Z')), at('2026-02-10', '18:20'));
    assert.deepEqual(B.zonedNow(zone, new Date('2026-03-01T17:20:00Z')), at('2026-03-01', '17:20'));
    assert.deepEqual(B.zonedNow(zone, new Date('2026-06-10T17:20:00Z')), at('2026-06-10', '18:20'));
  });

  test('around the Ramadan offset change the same UTC hour maps to different local hours', () => {
    const before = B.zonedNow(zone, new Date('2026-02-15T01:30:00Z'));
    const after = B.zonedNow(zone, new Date('2026-02-15T02:30:00Z'));
    assert.deepEqual(before, at('2026-02-15', '02:30'));
    assert.deepEqual(after, at('2026-02-15', '02:30')); // clocks went back one hour at 03:00 local
  });

  test('midnight in Casablanca changes the date even when UTC has not', () => {
    // 23:10 UTC on 10 June = 00:10 local on 11 June (UTC+1).
    const now = B.zonedNow(zone, new Date('2026-06-10T23:10:00Z'));
    assert.deepEqual(now, at('2026-06-11', '00:10'));
    assert.equal(B.checkDate(config, '2026-06-10', now), 'date-past');
    assert.deepEqual(B.availableSlots(config, '2026-06-11', now), bookingSlots());
  });

  test('the cached formatter keeps zones apart (one formatter per zone)', () => {
    const instant = new Date('2026-06-10T23:10:00Z');
    assert.deepEqual(B.zonedNow(zone, instant), at('2026-06-11', '00:10'));
    assert.deepEqual(B.zonedNow('UTC', instant), at('2026-06-10', '23:10'));
    assert.deepEqual(B.zonedNow('Pacific/Kiritimati', instant), at('2026-06-11', '13:10'));
    assert.deepEqual(B.zonedNow(zone, instant), at('2026-06-11', '00:10'));
  });

  test('conversion agrees with Intl for many instants (no fixed-offset assumption)', () => {
    const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 37 * 3600e3 + 13 * 60e3) {
      const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
      const expected = at(`${p.year}-${p.month}-${p.day}`, `${String(Number(p.hour) % 24).padStart(2, '0')}:${p.minute}`);
      assert.deepEqual(B.zonedNow(zone, new Date(t)), expected, new Date(t).toISOString());
    }
  });
});

describe('telephone format (BUG-003)', () => {
  const ok = [
    ['0612345678', '+212612345678'],
    ['06 12 34 56 78', '+212612345678'],
    ['06.12.34.56.78', '+212612345678'],
    ['06-12-34-56-78', '+212612345678'],
    ['05 37 56 50 88', '+212537565088'],
    ['07 12 34 56 78', '+212712345678'],
    ['+212 6 12 34 56 78', '+212612345678'],
    ['+212612345678', '+212612345678'],
    ['+212 (0)6 12 34 56 78', '+212612345678'],
    ['+212 06 12 34 56 78', '+212612345678'],
    ['00212 6 12 34 56 78', '+212612345678'],
    ['+33 6 12 34 56 78', '+33612345678'],
    ['+44 20 7946 0958', '+442079460958'],
    ['+1 (555) 123-4567', '+15551234567'],
    ['  06 12 34 56 78  ', '+212612345678']
  ];
  for (const [input, normalized] of ok)
    test(`accepts "${input}"`, () => {
      assert.deepEqual(B.checkPhone(input), { ok: true, normalized });
    });

  const bad = [
    ['', 'phone-required'],
    ['   ', 'phone-required'],
    [null, 'phone-required'],
    ['06 12 34 56 7a', 'phone-characters'],
    ['abcdefghij', 'phone-characters'],
    ['06 12 34 56 78 ext 2', 'phone-characters'],
    ['06/12/34/56/78', 'phone-characters'],
    ['０６１２３４５６７８', 'phone-characters'], // full-width digits
    ['06 12+34 56 78', 'phone-plus'],
    ['++212612345678', 'phone-plus'],
    ['06 12 34 56', 'phone-short'],
    ['06 12 34 56 78 9', 'phone-long'],
    ['01 23 45 67 89', 'phone-format'],
    ['09 12 34 56 78', 'phone-format'],
    ['+212 1 23 45 67 89', 'phone-format'],
    ['+212 6 12 34 56', 'phone-short'],
    ['+212 6 12 34 56 78 9', 'phone-long'],
    ['+0 612345678', 'phone-format'],
    ['+44 1234', 'phone-short'],
    ['+1234567890123456', 'phone-long'],
    ['06--12-34-56-78', 'phone-format'],
    ['06 12 (34 56 78', 'phone-format'],
    ['06 12 () 34 56 78', 'phone-format'],
    ['((06)) 12 34 56 78', 'phone-format']
  ];
  for (const [input, code] of bad)
    test(`refuses ${JSON.stringify(input)} (${code})`, () => {
      assert.deepEqual(B.checkPhone(input), { ok: false, code });
    });
});
