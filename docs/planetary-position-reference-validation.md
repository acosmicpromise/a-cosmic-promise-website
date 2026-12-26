# Independent planetary-position reference validation plan

## Scope

The core wraps Astronomy Engine 2.1.19 for Sun, Moon and planet positions. Its current adapters return:
- Sun apparent geocentric ecliptic longitude from `SunPosition(date).elon`.
- Moon geocentric ecliptic longitude/latitude from `Ecliptic(GeoMoon(date))`.
- Other planets' geocentric ecliptic longitude/latitude from `Ecliptic(GeoVector(body, date, false))`.

This is an adapter-level description, not proof that the returned coordinates share the exact frame, epoch, light-time, aberration and nutation conventions used by a chosen external reference.

## Reference source and comparison discipline

JPL Horizons is the preferred independent reference source for fixture capture. It supports geocentric and topocentric output, multiple coordinate systems and time scales; its manual explicitly warns users to verify time scale, coordinate system and output quantities before interpreting results. Preserve the complete request parameters and response with each fixture.

Astronomy Engine's upstream project states a design accuracy target of ±1 arcminute and describes validation against NOVAS C 3.1, JPL Horizons and other sources. Treat that as an upstream project statement, not as a result independently reproduced by this website's test suite.

## Required fixture metadata

Each fixture must preserve:
- Stable fixture ID and UTC instant.
- Target body and observer centre (geocentre for this comparison).
- Horizons API request URL or exact request parameters, retrieval timestamp and unmodified response.
- Output quantity and coordinate frame, including equinox/epoch.
- Time scale and any UTC/UT1/TT/TDB conversion assumptions.
- Apparent, astrometric or geometric mode; light-time and aberration settings.
- Reference longitude/latitude and the engine longitude/latitude.
- Library version and adapter function used.

Do not compare a geocentric geometric engine vector with an apparent observer-table angle and call the difference an engine error. Normalize only after the underlying physical and coordinate conventions are demonstrably aligned.

## Sampling matrix

Capture all supported bodies (Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune and Pluto) at:
- 1800, 1900, 1950, 2000, 2026 and 2050.
- January 1 and July 1, at 00:00 and 12:00 UTC.
- Additional targeted samples around retrograde stations, sign boundaries and lunar-node crossings.

Use a documented subset if service limits prevent full coverage; never silently drop bodies or epochs. Record missing reference availability as NOT_ASSESSED.

## Evaluation

- Compare wrap-safe longitude differences and latitude differences separately.
- Report per-body maximum, median and percentile errors; do not hide outliers in a global average.
- Evaluate sign-boundary and nakshatra/pada boundary cases separately because small angular errors can change discrete classifications.
- Use tolerances approved for the intended product. Do not assume the upstream ±1 arcminute design target is automatically an acceptable astrology product threshold.
- A fixture suite can pass only when every required fixture has authenticated provenance and compatible conventions.

## Current status

No authenticated JPL Horizons fixture values are committed in this directory yet. The correct status is REVIEW / NOT VALIDATED. No planetary-position accuracy claim is authorized by the current structural tests.

## Official references

- JPL Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- JPL Horizons API documentation: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- Astronomy Engine project documentation: https://github.com/cosinekitty/astronomy

## Automated evidence gate

The website branch now includes `tools/planetary-position-reference-evidence.cjs` and its regression tests. The validator requires each fixture to identify the body, UTC instant, reference and engine longitude/latitude, and matching coordinate frame, equinox, time scale, centre and correction mode. It also requires a source URL, retrieval timestamp and SHA-256 digest of the preserved raw response.

- Empty fixtures and incomplete provenance remain REVIEW.
- Incompatible coordinate/time conventions remain REVIEW.
- Invalid fixture records and angular tolerance breaches produce FAIL.
- PASS means only that supplied, traceable records meet the configured angular tolerances; it does not certify downstream astrology calculations.

The fixture suite's metadata and each row's convention fields must agree exactly. The raw response itself must be preserved alongside the fixture by the maintainer; the validator does not fetch or authenticate the URL.
