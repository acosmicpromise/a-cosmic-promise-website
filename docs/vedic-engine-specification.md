# A Cosmic Promise — Vedic calculation engine specification

Status: proposed engineering contract; not an implemented or astrologer-approved calculation standard.

## 1. Product boundary

The engine must be deterministic: the same validated birth input and the same explicitly selected calculation profile must produce the same chart and provenance record. The website must not present illustrative preview positions as a personal chart.

The calculation service returns structured astronomical and astrological data. Interpretation and report writing are separate layers and must never silently alter the calculated values.

## 2. Required input contract

A chart request must contain:

- Local civil birth date and local wall-clock time, including seconds when known.
- IANA timezone identifier, not only a UTC offset.
- Birthplace latitude and longitude in decimal degrees, with a named place for display.
- Input provenance: user-entered, corrected, or sourced; preserve the original input.
- Explicit handling for ambiguous or nonexistent local times. Never silently guess during daylight-saving transitions or historical timezone changes.

Validate calendar date, time, coordinate bounds, timezone validity and required fields before calculation. Return actionable field-level errors. Do not silently round coordinates or time.

## 3. Calculation profile — mandatory explicit configuration

Every result must record:

- Ephemeris provider/library and exact version.
- Geocentric or topocentric basis for each body.
- Tropical or sidereal zodiac and exact ayanamsha model/version.
- Mean or apparent equinox/ecliptic frame and matching obliquity/sidereal-time convention.
- House system and ascendant convention.
- Node choice: mean or true; do not mix without explicit profile.
- Time conversion and timezone database version.
- Calculation timestamp and engine build identifier.

No hidden defaults. A profile change must create a new reproducible result version.

## 4. Calculation pipeline

1. Resolve local civil time to an unambiguous instant using the supplied IANA timezone.
2. Resolve geographic coordinates and validate the observer location.
3. Compute the astronomical state for the configured instant and observer.
4. Transform all bodies into one documented reference frame.
5. Apply the configured ayanamsha consistently to the relevant longitudes.
6. Derive sign, nakshatra, pada, retrograde state and other required astronomical attributes.
7. Derive Lagna and house cusps using the selected, documented convention.
8. Derive divisional charts from validated longitudes using independently tested formulas.
9. Calculate Vimshottari dasha only after nakshatra, pada and balance-at-birth rules are fixed and sourced.
10. Run invariants and serialize the chart with full provenance.

## 5. Canonical output shape

A chart response should include:

- `input`: original and normalized date/time, timezone, coordinates.
- `profile`: all settings listed in section 3.
- `bodies`: longitude, latitude, distance (where available), speed, sign, nakshatra, pada and retrograde flag, with units and coordinate frame.
- `angles`: ascendant and other supported angles with frame and convention.
- `houses`: house boundaries and planet-house assignments, including system name.
- `divisional_charts`: each chart with formula/profile identifier.
- `dashas`: periods, start/end instants, timezone display and calculation rule identifier.
- `warnings`: uncertainty, unsupported dates/locations and any fallback.
- `provenance`: engine build, data versions, profile ID and reproducibility hash.

Do not return a prediction as if it were an astronomical calculation. Keep interpretation in a separate, attributable layer.

## 6. Independent validation matrix

Build a version-controlled reference dataset from authoritative, independently generated calculations. Record the source, settings, date range and precision for every fixture.

Minimum coverage:

- Equinoxes, solstices and dates around ayanamsha/frame-sensitive boundaries.
- Birth times near local midnight, timezone transitions and historical timezone changes.
- Longitudes immediately before, exactly on and immediately after sign, nakshatra, pada and divisional boundaries.
- Latitudes across the supported range, especially high-latitude ascendant and house cases.
- Retrograde stations and near-zero apparent speed.
- Rahu/Ketu consistency under the selected mean/true-node profile.
- D1 and D9 for all 108 navamsa segments, plus independent fixtures for other divisional charts before release.
- Dasha balance at birth and exact period boundaries.

Every fixture must define tolerances by quantity and unit. Do not use one blanket tolerance for angles, time, distance and derived classifications.

## 7. Invariants and failure behaviour

- Longitudes normalize to the documented interval without losing exact-boundary semantics.
- Rahu/Ketu separation is 180 degrees within the chosen node model's numerical tolerance.
- All derived sign/nakshatra/pada values agree with the canonical longitude and documented boundary policy.
- Divisional-chart output agrees with an independent implementation across all tested segments.
- Dasha periods are ordered, contiguous where the chosen system requires it, and use consistent time arithmetic.
- Unsupported or low-confidence inputs produce explicit warnings or a hard failure; never silently fabricate a chart.

## 8. Release gates

Do not enable customer chart generation until:
- Calculation profile is approved and frozen.
- Independent fixtures and tolerances are reviewed.
- Automated regression tests pass in CI.
- High-latitude and timezone edge cases have documented outcomes.
- Qualified astrologer approves the astrological rule layer and sample outputs.
- Privacy and data-retention controls are implemented and tested.

This document is a proposed specification. It is not evidence that the engine currently implements these calculations.
