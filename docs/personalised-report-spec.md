# Personalised Jyotisha Report — Product Specification

## Report structure
1. Cover: A Cosmic Promise, report title, subject label, generated date, calculation profile.
2. Birth-data summary: civil date, local time, birthplace, coordinates, timezone, time accuracy.
3. Calculation provenance: engine name/version, ayanamsa, zodiac, house system, node convention, generation timestamp.
4. D1 Rashi chart: South Indian fixed-sign grid, readable placement list and house mapping.
5. D9 Navamsa: only when verified engine output is available; otherwise explicitly marked unavailable.
6. Planetary table: sidereal longitude, sign, house, nakshatra, pada, retrograde, dignity and calculation provenance.
7. Graha drishti: selected Parashari aspect convention, source/rule profile, targets and aspected houses.
8. Yogas and doshas: include only engine-detected and rule-reviewed results; show rule and caveats.
9. Vimshottari Dasha: Mahadasha/Antardasha/Pratyantardasha dates only after validated period calculations.
10. Strength: Shadbala components only when available and validated; never fabricate totals.
11. Interpretive chapters: personality themes, education/career, finances, relationships, family, spiritual interests and timing. Label as traditional interpretation, not fact or guarantee.
12. Practical reflection: optional traditional practices/remedies, safety and cost caveats, no coercive sales.
13. Appendix: glossary, methods, assumptions, limitations, sources and version history.

## Data integrity
- Every factual placement/date must trace to a structured calculation result.
- Every interpretive claim must be distinguishable from calculated astronomy.
- Missing/unsupported fields must be omitted or marked “Not calculated”; never fill with generic invented content.
- Keep the exact calculation profile with each report so a report can be reproduced.
- Report date and timezone explicitly.
- Never include another person's birth details unless they are entered with appropriate consent.

## PDF quality
- A4, accessible typography, high-contrast midnight-blue/gold brand system.
- Consistent headers/footers and page numbers.
- Charts must be vector or high-resolution and have a text equivalent.
- Avoid splitting tables and charts awkwardly across pages.
- Provide a concise executive summary and detailed technical appendix.
- Include a disclaimer: astrology is a traditional interpretive framework, not a scientific prediction or substitute for professional advice.

## Validation and release gates
- Golden test for chart placements and house assignments.
- Verify D9, aspects, yogas, doshas, Dasha dates and strength independently.
- Ensure the PDF is generated from a versioned report schema.
- Test mobile download, pagination, Unicode planet glyphs, and privacy.
- No report should be sold or delivered as fully calculated until all displayed sections pass their own validation.
