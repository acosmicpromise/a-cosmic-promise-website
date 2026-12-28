# A Cosmic Promise

Premium Vedic astrology and numerology consultation platform.

**Brand direction:** midnight blue · cosmic purple · antique gold  
**Founder & Vedic Astrologer:** T R BALAJI  
**Development branch:** `astro-engine-validation-fix`

## Product vision

A multilingual experience for India and international clients, combining traditional Vedic astrology with clear, carefully qualified explanations and a premium consultation journey.

Planned customer experiences:
- Vedic astrology, KP, Jaimini, Prashna and Muhurta consultations.
- Numerology as a permanent content and consultation pillar.
- Birth-chart experience with South Indian D1 and validated divisional charts.
- Detailed personalised Jyotisha reports, with methodology and limitations disclosed.
- Daily Panchang and educational Rashis/Nakshatras knowledge centre.
- Phone, video and chat consultation requests.
- Secure booking, payment and customer account workflows.

## Current repository

- `index.html`: main responsive website experience and content.
- `prototypes/`: product explorations for Kundli, 3D planetarium, report, Panchang, matching and admin/client dashboards.
- `tools/`: calculation evidence, validation, report assembly and regression tests.
- `docs/`: calculation audits, product specifications, evidence contracts and release gates.
- `assets/`: brand assets.

## Local development

The current public website is a static HTML/CSS/JavaScript experience. Open `index.html` in a browser or serve the repository with any static HTTP server.

Run the repository's Node.js regression suite:

```sh
node --test
```

Some workflows also validate the separately checked-out Tattva Astro Core engine, build it, run its tests and render a sample PDF.

## Important implementation status

The website and prototypes are not the same as a connected production service. Booking submission, payment, secure customer accounts, live chart generation and report delivery must be connected and tested before accepting customers.

Astrology calculation validation remains an explicit release gate. Internal tests do not establish astronomical accuracy or complete classical-rule coverage. Independent, convention-matched reference data and qualified astrologer review are required. Unverified chart values must not be presented as certified calculations.

## Privacy and release

- Never commit customer birth details, private chart outputs, credentials or personal reports.
- Use only synthetic or public, non-identifying fixtures in repository tests.
- Do not treat prototype forms as live booking or data collection.
- Keep development changes on the development branch until reviewed.
- Production merge, deployment, paid services and external API commitments require explicit owner approval.

## Brand statement

*Where the Stars Meet Your Destiny.*
