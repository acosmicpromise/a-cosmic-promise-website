# A Cosmic Promise — launch readiness checklist

Last reviewed: 31 December 2026

This checklist separates the current public-facing design preview from capabilities that must be implemented and verified before accepting real client data or payments.

## 1. Mobile experience

- [ ] Test the header, language selector and menu at 320, 360, 390, 430 and 768 CSS-pixel widths.
- [ ] Confirm the mobile menu opens, closes, updates `aria-expanded`, and closes after a navigation link is selected.
- [ ] Check that the cosmic dashboard tabs wrap without clipping and remain keyboard-operable.
- [ ] Check yoga catalogue filters, search, expanded descriptions and scrolling on touch devices.
- [ ] Confirm no horizontal page overflow, clipped buttons, overlapping text or obscured content.
- [ ] Test portrait and landscape orientation, browser zoom and iOS Safari safe-area behaviour.
- [ ] Check focus visibility, contrast and reduced-motion behaviour.

## 2. Current preview limitations

- The chart wheel and planetary positions are illustrative UI, not a calculated birth chart.
- Yoga entries are an educational starter catalogue; automated yoga detection is not connected.
- The Kundli form currently displays a local demo response. It does not calculate, transmit or save a chart.
- Panchang and muhurta values are placeholders and must not be used for religious or scheduling decisions.
- The consultation form is a design preview and does not submit or save enquiries.
- Language choices are preview labels; translations are not connected.

## 3. Calculation engine release gates

- [ ] Freeze and document the selected sidereal framework, ayanamsha definition and ephemeris version.
- [ ] Build an independent reference set for planetary longitudes, ascendant, sidereal time, divisional charts and dasha boundaries.
- [ ] Validate timezone, daylight-saving, historical time-zone and birthplace-coordinate handling.
- [ ] Test sign, house, nakshatra, pada and divisional-chart boundaries with exact-boundary and epsilon cases.
- [ ] Resolve and document the consistent mean/apparent sidereal-time and obliquity frame.
- [ ] Complete regression tests and retain reproducible test evidence.
- [ ] Obtain qualified astrologer review of the rules and sample reports before customer release.

## 4. Privacy, booking and payments

- [ ] Publish reviewed privacy, terms, cancellation/refund and consultation policies.
- [ ] Add explicit consent and data-minimisation for birth details and consultation notes.
- [ ] Enforce server-side validation, access control, rate limiting and secure secret handling.
- [ ] Connect booking submission and reliable notification delivery; test failure and duplicate-submit paths.
- [ ] Integrate a payment provider only after fees, currency, tax treatment and refund handling are defined.
- [ ] Verify payment webhooks server-side; never trust a browser success redirect as proof of payment.
- [ ] Add customer authentication and report access only after authorization and recovery flows are tested.
- [ ] Keep sample birth details and private customer data out of source control, logs and test artifacts.

## 5. Release decision

Do not describe the service as accepting live bookings, producing verified Kundlis, or collecting payments until the corresponding end-to-end tests pass. Keep the public preview clearly labelled while these gates remain open.
