# Maison Minaé — performance report

Engineering pass of 8 December 2026, branch `fix/engineering-hardening`.

## Method

- **Tool:** Lighthouse 12 (`npx lighthouse@12`, not installed in the project) driven by `scripts/lighthouse.mjs`, against a headless Microsoft Edge on this Windows 11 machine.
- **Profiles:** Lighthouse defaults — *mobile* = emulated mid-range phone, simulated Slow 4G (150 ms RTT, ~1.6 Mbit/s) and 4× CPU slowdown; *desktop* = `--preset=desktop`. Throttling is **simulated** (Lantern), so these are lab estimates, not field data.
- **Server:** the project's local server (`serve.mjs`) on `127.0.0.1`, which applies the deployment headers from `dist/_headers` (CSP included). From the final run on, it also compresses text like the static hosts do (NEW-19); earlier runs were uncompressed.
- **Build:** private configuration A (no `SITE_URL`, `noindex`). The SEO score of 63–66 in every run is **expected**: the only failing audit is `is-crawlable`, because indexing is deliberately disabled until the owner authorises it. The production-equivalent build is checked separately (below).
- **One run per page and profile.** Mobile performance varied by up to ±5 points between identical runs on this machine; trends below are larger than that noise.
- **Targets of the brief:** performance ≥ 95, LCP ≤ 2.5 s, CLS ≤ 0.1.

Reproduce: `npm run lighthouse` (all key pages) or `node scripts/lighthouse.mjs / /reservation/` (chosen pages). Reports are written to `lighthouse/` (ignored by Git), with a `summary.json`.

## Baseline (before any change)

Measured at 02:23, before the first edit of this pass (commit `15c7d74`, unchanged working tree).

| Page | Profile | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Weight |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | 77 | 100 | 100 | 66 | 2.7 s | 0 | 820 ms | 505 KB |
| `/` | desktop | 99 | 100 | 100 | 66 | 0.7 s | 0 | 70 ms | 714 KB |
| `/galerie/` | mobile | 87 | 100 | 100 | 66 | 2.6 s | 0 | 410 ms | 819 KB |
| `/galerie/` | desktop | 99 | 100 | 100 | 66 | 0.8 s | 0 | 80 ms | 604 KB |
| `/reservation/` | mobile | 83 | **96** | 100 | 63 | 2.3 s | 0 | 580 ms | 208 KB |
| `/reservation/` | desktop | 99 | **96** | 100 | 63 | 0.6 s | 0 | 70 ms | 274 KB |

Main problems: **Total Blocking Time** on mobile (every page ran a long task at start-up) and the booking page's colour contrast (accessibility 96, NEW-05).

## Causes found and fixes

| # | Cause (how it was found) | Fix | Effect measured |
| --- | --- | --- | --- |
| 1 | Reveal "safety net": after load, `main.js` read `getBoundingClientRect()` of every `[data-reveal]` element to reveal those already on screen, forcing a full layout — a ~700 ms task on the throttled CPU (Lighthouse `long-tasks`, attributed to `main.js`). | Removed: `IntersectionObserver` already reports every observed element once at start, so visible elements reveal without reading layout. | Home mobile TBT 820 → 375 ms (perf 77 → 87) |
| 2 | Start-up `scrollY` read for the mobile booking bar, before the first paint, forcing a layout (~200 ms throttled; DevTools trace). | First check deferred to the next animation frame; scroll updates batched once per frame. | Home mobile TBT 375 → 156 ms (perf 87 → 94); same on every page |
| 3 | Mega-menu photographs (5 images) downloaded on every page although the menu is closed. | Loaded when the menu opens (`data-lazy-img` placeholders with reserved size). | Fewer requests on every page; checked by e2e "Menu images load only when the menu opens" |
| 4 | Booking page: the first `Intl.DateTimeFormat` with a time zone was created during load to set the date bounds of step 3, which the visitor cannot see yet. CPU profile: 494 ms self time in `zonedNow` on a 4× throttled CPU; Lighthouse: a 744 ms `main.js` long task, TBT 762 ms. Each refresh also created a new formatter. (NEW-18) | One cached formatter per zone; the bounds are computed when step 3 is shown (as before) and warmed up in idle time on the first interaction with the form, not during load. | `main.js` evaluation on load 320 → 71 ms (throttled trace); Lighthouse below |
| 5 | Local server did not compress, unlike every target host (NEW-19). | Brotli/gzip negotiation in `serve.mjs`. | Transfer of HTML/CSS/JS divided by ~4–6 (e.g. `main.css` 60.3 KB → 9.0 KB Brotli) |

Intermediate measurement after fixes 1–3 (uncompressed):

| Page | Mobile perf | Mobile LCP | Mobile TBT | Desktop perf |
| --- | --- | --- | --- | --- |
| `/` | 94 | 2.7 s | 156 ms | 100 |
| `/prestations/` | 94 | 2.7 s | 160 ms | 100 |
| `/galerie/` | 95 | 2.6 s | 136 ms | 100 |
| `/reservation/` | 77 | 2.8 s | 762 ms | 100 |
| `/en/` | 93 | 2.7 s | 174 ms | 100 |

The booking page was then profiled on its own, which led to fix 4.

## Final measurement (fixes 1–5, compressed server)

**Mobile — median of 3 runs** (`node scripts/lighthouse.mjs --runs=3 --form=mobile …`; the individual performance scores are in brackets):

| Page | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | Weight |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | **94** (97 / 94 / 94) | 100 | 100 | 66 | 2.1 s | 0 | 258 ms | 423 KB |
| `/prestations/` | **97** (97 / 97 / 97) | 100 | 100 | 66 | 2.1 s | 0 | 159 ms | 761 KB |
| `/galerie/` | **97** (97 / 97 / 97) | 100 | 100 | 66 | 2.0 s | 0 | 172 ms | 745 KB |
| `/reservation/` | **91** (96 / 85 / 91) | 100 | 100 | 63 | 1.7 s | 0 | 355 ms | 133 KB |
| `/en/` | **96** (96 / 96)¹ | 100 | 100 | 66 | 2.1 s | 0 | 197 ms | 422 KB |

¹ One of the three runs stopped with a Lighthouse tracing error (`NO_NAVSTART`, "Please run Lighthouse again"); the median is of the two complete runs. In the previous single run, `/reservation/` mobile stopped the same way.

**Desktop — single run:** 100 on all five pages (LCP 0.4–0.7 s, CLS 0, TBT 0–19 ms, accessibility 100, best practices 100).

**Production-equivalent build** (`SITE_URL=https://www.example.com INDEXABLE=true OUT_DIR=.tmp/build-b`, isolated folder, mobile, single run): SEO **100** on `/`, `/reservation/` and `/en/` (performance 92, 96, 95). The SEO score of the private build is therefore limited only by the intended `noindex`.

### Against the targets

| Target | Result |
| --- | --- |
| LCP ≤ 2.5 s | **Met** on every measured page and profile (mobile 1.7–2.1 s median; desktop 0.4–0.7 s) |
| CLS ≤ 0.1 | **Met** — 0 everywhere (every image reserves its space; fonts are preloaded) |
| Performance ≥ 95 | **Met** on desktop (100 everywhere) and on mobile for `/prestations/`, `/galerie/`, `/en/`. **Not met** on mobile for `/` (median 94) and `/reservation/` (median 91, runs from 85 to 96) |
| Accessibility, best practices | 100 on every page and profile |

### Before / after (pages measured in the baseline)

| Page (mobile) | Perf | TBT | LCP | A11y |
| --- | --- | --- | --- | --- |
| `/` | 77 → 94 | 820 → 258 ms | 2.7 → 2.1 s | 100 → 100 |
| `/galerie/` | 87 → 97 | 410 → 172 ms | 2.6 → 2.0 s | 100 → 100 |
| `/reservation/` | 83 → 91 | 580 → 355 ms | 2.3 → 1.7 s | 96 → 100 |

Desktop: 99 → 100 on all three. **Caution on LCP:** most of the LCP gain comes from compression in the local server (fix 5). The static hosts already compress, so the deployed site never had the uncompressed baseline LCP; the improvements that change what visitors experience are the main-thread fixes (TBT) and the deferred menu photos.

### What is left, and why it was not forced

- **Remaining mobile TBT** on `/` and `/reservation/` is mostly the first style and layout pass of the page (Lighthouse "Style & Layout" 700–1,500 ms simulated; 9–55 ms of layout and 26–71 ms of script in the `main.js` start-up task in a 4× throttled trace). The DOM is small (475 elements on the home page) and no CSS feature known to be costly is used broadly; most of the cost is text layout with two web fonts in a fresh browser profile, and it varies a lot between runs on this machine (85–96 on the same build).
- **`content-visibility: auto` was considered and rejected:** it would skip rendering of off-screen sections, but it also applies paint containment, which clips anything overflowing a section (decorative elements, shadows) and would hide horizontal-overflow defects from the responsive tests.
- **Further options for the owner's phase** (not done, they change assets): fewer font weights or tighter subsets; smaller mobile hero once the Maison's own photographs replace the stand-in imagery.
- **Field data:** measure on the deployed host (PageSpeed Insights / Search Console Core Web Vitals) once the site is live; lab numbers on one Windows machine are indicative only.

## Budgets enforced by the tests

`tests/build.test.mjs` "performance budget (smoke)" fails the build tests if:

| Item | Budget | Current (uncompressed / Brotli) |
| --- | --- | --- |
| `assets/css/main.css` | ≤ 90 KB | 60.3 KB / 9.0 KB |
| `assets/js/main.js` | ≤ 40 KB | 25.7 KB / 6.6 KB |
| `assets/js/booking-rules.js` | ≤ 15 KB | 9.3 KB / 2.9 KB |
| Any page's HTML | ≤ 80 KB | home 35.8 KB / 6.0 KB |
| Scripts | 1 deferred script per page; `booking-rules.js` only on the reservation pages | — |
| Images | exactly one `fetchpriority="high"` image on the home page, the rest lazy; every `<img>` has `width` and `height` | — |
