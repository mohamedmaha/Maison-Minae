# Maison Minaé — production readiness

Assessment of 8 December 2026, branch `fix/engineering-hardening` (uncommitted at the time of writing).

## Verdict

**TECHNICALLY READY FOR STAGING.**

The code, the tests and the deployment configuration are in a state that can be deployed to a private staging host (noindex) for the owner's review. It is **not** ready for public production because of items that only the owner can supply or approve (below), not because of known code defects: every automated check passes and no reported or discovered bug is open.

## What is verified

| Area | Evidence |
| --- | --- |
| Reported bugs BUG-001 … BUG-008 | Fixed, each with regression tests ([BUG_REPORT.md](BUG_REPORT.md)) |
| 19 further findings (NEW-01 … NEW-19) | Fixed, with tests |
| Unit / integration | `npm test` — see [TEST_RESULTS.md](TEST_RESULTS.md) |
| Browser end-to-end | `node scripts/e2e.mjs` — responsive (27 viewports), axe WCAG 2.2 AA (0 violations), keyboard, booking with fake clocks, clipboard, mocked endpoint, no-JS, HTTP |
| Security | Hash-based CSP without `unsafe-inline`, security headers for Netlify / Cloudflare Pages / Vercel, no third-party requests, no secrets, validated environment |
| SEO | Private by default (noindex + robots + header); production-equivalent build verified in isolation (canonical, hreflang, sitemap, JSON-LD) |
| Performance | Desktop 100 on every measured page; mobile medians 91–97 (target 95 missed on `/` at 94 and `/reservation/` at 91); LCP ≤ 2.1 s and CLS 0 everywhere — [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) |

## Blocking for public production (owner)

1. **Authorisation to publish and to index** (`INDEXABLE=true`) and the final domain (`SITE_URL`).
2. **Own photography and logo** — the site uses licensed stand-in imagery and a typeset wordmark ([ASSET_INVENTORY.md](ASSET_INVENTORY.md)).
3. **Legal information** — publisher details and a privacy policy reviewed for Moroccan law (Loi 09-08 / CNDP), especially if an endpoint collects requests.
4. **Booking rules** — confirm the 30-minute interval, the last request time (19:00) and the 90-day window, or give the values to use.
5. **Prices and durations**, WhatsApp number if any ([MISSING_BUSINESS_INFORMATION.md](MISSING_BUSINESS_INFORMATION.md)).

## Requires manual verification before release

- [ ] Copy and "Open Instagram" on a real iPhone (Safari) and Android phone (Chrome).
- [ ] Screen reader pass: NVDA + Firefox/Chrome on Windows, VoiceOver on iOS (booking journey, menus, lightbox).
- [ ] Deployed headers on the chosen host (`curl -I https://…`): CSP present, no console CSP error, fonts `font/woff2`.
- [ ] Old addresses redirect with 301 on the chosen host.
- [ ] If the host is Vercel: the repository's Vercel project currently expects an output folder named `public` and its preview builds fail. Either deploy `dist/` itself (its `vercel.json` then applies), or set the Output Directory to `dist` and add the headers and redirects as a `vercel.json` at the repository root. Keep previews protected until the owner approves publication.
- [ ] If `BOOKING_ENDPOINT` is used: provider accepts JSON, answers CORS with `Idempotency-Key` allowed, de-duplicates, stores data according to the privacy policy; one real end-to-end request sent by the owner (tests never contact it).
- [ ] Lighthouse on the deployed URL (field conditions differ from the lab).

## Release checklist

1. `npm ci` then `npm run qa` — all green.
2. Build with the production variables in a clean shell; check `dist/robots.txt` and one page's `<head>`.
3. Deploy `dist/` to **staging** first; run the manual checks above.
4. Owner approval in writing, then switch `INDEXABLE=true` for the production build only.
5. After release: submit the sitemap in Search Console; monitor 404s for old addresses.

## Rollback

The site is static: redeploy the previous `dist/` (or the previous commit's build). No database or migration is involved. If an endpoint misbehaves, rebuild without `BOOKING_ENDPOINT` — the form falls back to copy / Instagram / phone.
