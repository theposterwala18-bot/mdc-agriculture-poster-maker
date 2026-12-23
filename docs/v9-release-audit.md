# The Poster Wala V9 — pre-release audit, 23 December 2026 IST

## Backup / rollback
- Baseline: `25fec8ba6d51c43d9fb8a60e0b409d2b5159909f` (GitHub main before redesign).
- Ten live routes/assets were byte-identical to baseline at initial audit. A full 58 MiB archive was exported, SHA-256 and unzip integrity checked, then stored privately in Library. Existing main and five key live routes were rechecked unchanged after work.
- No production database, payment, or customer records changed.

## Implemented in isolated source
- Poster-first responsive home, bilingual category chips/search, Featured / Latest / All Designs, 18 homepage curated cards, fixed owner-controlled category covers, and existing portfolio/quote page unchanged. Old additional poster modules remain accessible from More Poster Categories; Photo / PDF / Print / Support links grouped separately.
- 302 gallery entries: 139 Wedding, 21 Birthday, 20 Bhog, 10 Path, 18 Sale, 28 Agri, 6 Notice and 60 Wedding Video. All 302 resolve to an existing native template/style ID. This includes 27 original new template variants (16 Birthday, 3 Notice, 6 Sale, 2 Agri), not 302 newly created designs. Native sale/Agri layout variants use the full existing form rather than the simplified dummy form.
- Valid numeric deep links use the existing native module URL and existing exporter. New birthday and public notice templates use the established universal editor and template-specific editable fields. Wedding Video gallery motion reuses original renderer, with silent mouse/tap preview and stop.
- Separate gallery metadata service implemented; the owner manager can only open when the existing secure owner session is confirmed and the new service is ready. The independent service verifies Firebase JWT signature, issuer, audience, Google provider, verified email and exact owner UID, then validates stable template IDs, cover membership, 1–20 featured entries and revision. Read-back verification is required before reporting save.

## Tests
- 68 automated tests passed: existing regression/security/payment-flow tests plus catalogue, metadata, and exact native IDs. Updated only expected intentional navigation anchor / editor asset-version assertions.
- Vite local build passed; git diff whitespace check passed.
- Chromium local fixture: 320, 360, 390, 768, 1440 widths without horizontal page overflow. Compact phone layout checked using mocked account and welcome UI, not actual mobile Safari.
- Actual native route smoke passed for Wedding Sikh, Hindu, Muslim, Christian, Birthday, Bhog, Path, Sale, Agri, Public Notice; all native template/style IDs verified statically. Birthday actual local title edit and photo upload changed preview. Native generated art checks: 19 unique renders, text edits and 16 birthday photo edits, and 8 actual native sale/Agri variants rendered and inspected. Visual checks identified and corrected layout/font issues.
- Chromium: 60 Wedding Video designs visible; actual animation engine changed frames and stopped. Local mock owner UI: selected cover, SAVE, GET readback, customer sees new cover, customer cannot access owner controls. Independent SQLite/mock D1 API tests: unauthorized, forged/expired/other-user token denied; valid synthetic owner token verified; cross-category/invalid IDs rejected; conflict on stale revision.
- Original auth.js, poster-export.js, subscription-plans.js, welcome-offer.js, wedding-video.js, wedding-customer-live.js, payment-api.worker.js, custom-service.html remain byte-identical to baseline.

## Release gate (NOT LIVE)
- Cloudflare connector reauthentication required. Owner global gallery metadata is not yet deployed. Endpoint is deliberately empty and fails closed; no local-only fake owner saves. Reconnect, verify access, create a separate free gallery database/service **only**, deploy/verify its access policies and read-back; never alter the payment worker/database.
- Re-run QA after connecting verified service endpoint and Cloudflare owner save. Physical iPhone/Android customer login and actual Razorpay paid download not performed in fixtures. A real payment must not be initiated without explicit user authorization.
- Publish only after the release gate, authenticated owner save/anonymous read-back and production deployment workflow verification. Recheck live file hashes and customer routes after rollout. If anything fails, keep/restore the verified baseline; do not announce a successful live release based on local QA.
