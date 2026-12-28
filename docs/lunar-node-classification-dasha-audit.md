# Lunar-node, classification and Vimshottari implementation audit

Repository inspected: `Tattvasphere/tattva-astro-core`, branch `main`. This is a source audit, not a certification.

## Observed implementation

### Rahu and Ketu
- `src/kundli/nodes.ts` calculates the ascending node with a polynomial mean-node longitude referenced to Julian centuries from J2000.
- Ketu is set exactly 180° opposite Rahu.
- This is a mean-node model. It is not interchangeable with a true/osculating lunar node. Product settings and report language must explicitly name the selected node model.
- `julianDate` includes UTC year, month, day, hour, minute and whole seconds, but does not include milliseconds. Sub-second input precision is therefore discarded in this node calculation.

### Sign, nakshatra, pada and Navamsa
- `src/kundli/planets.ts` uses equal divisions of 360°: 12 signs, 27 nakshatras, four padas per nakshatra, and 108 Navamsa segments.
- All classifications use floor-based half-open intervals. An exact boundary belongs to the interval beginning at that boundary.
- The mathematical partition is internally clear, but the source audit does not prove that the sidereal longitude entering it is accurate or that the chosen ayanamsa matches a customer's requested convention.

### Vimshottari Dasha
- `src/kundli/dasha.ts` selects the starting lord from the Moon's nakshatra, computes the remaining birth Mahadasha from the Moon's fraction through that nakshatra, and subdivides periods proportionally using the 120-year Vimshottari cycle.
- Durations are converted using a fixed 365.25-day year.
- The implementation returns a nine-Mahadasha timeline and derives Antardasha and active Pratyantardasha from the same proportional model.
- This is a specific computational convention. It should be disclosed and compared with a separately specified calendar-year convention/reference before claiming agreement with other astrology software.

## Validation work added in the website repository

- `tools/lunar-classification-evidence.cjs` recomputes sign, nakshatra, pada and Navamsa from a supplied independently sourced sidereal Moon longitude, and checks the engine's reported classification.
- Tests cover zodiac wrapping, 27 equal nakshatras, four padas, 3° Navamsa segments, boundary crossings, self-consistency and missing evidence.
- This validates the discrete classification logic against supplied longitudes. It does not validate the ephemeris, ayanamsa or Dasha dates.

## Open evidence requirements

1. Capture independently sourced lunar longitudes at every nakshatra, pada, sign and Navamsa boundary, just to either side of each boundary, under a fixed named ayanamsa.
2. Decide and document whether Rahu/Ketu uses mean or true node for each product/report profile.
3. Add reference-node fixtures and quantify the selected node model's error over historical and modern epochs.
4. Define the Dasha year convention, timezone/date presentation, and boundary inclusion rule; compare start/end dates against a trusted independent calculation with full provenance.
5. Do not infer that a mathematically correct equal-division classifier establishes correct customer charts.

## Current conclusion

The discrete equal-division classifier is suitable for deterministic regression tests. Mean-node choice, millisecond handling, upstream lunar longitude, ayanamsa, and the Dasha year convention remain separate accuracy or product-method decisions. No core source was modified by this audit.

## Dasha reference comparison gate

The website branch now includes `tools/dasha-reference-evidence.cjs` and regression tests. It compares Mahadasha, Antardasha and supplied Pratyantardasha lord sequences and start/end instants. It requires a named reference/version, explicit matching ayanamsa model, the 365.25-day year convention, timezone convention and a non-reversible birth-input fingerprint.

No raw birth data should be stored in the fixture. A different year convention is REVIEW until the product explicitly supports and aligns that convention. Boundary or lord mismatches beyond tolerance fail. Missing reference data remains REVIEW.

This is a comparison harness only. No independent Dasha reference timeline has been captured or certified.
