# Independent sidereal-time fixture capture

This directory is intentionally not populated with invented reference values.

## Required fixture matrix

Capture from the US Naval Observatory Sidereal Time service/API, which provides GMST, GAST, local sidereal time and equation of equinoxes for 1800–2050:

- Epochs: 1800, 1900, 1950, 2000, 2026 and 2050.
- Dates: January 1 and July 1 at 00:00:00 and 12:00:00 UT1.
- Longitudes: 0°, +77.5946° (Bengaluru), −74.0060° and +151.2093°.
- Latitudes are not inputs to sidereal time and must not be used to alter these reference values.
- Record UT1, UTC, TT−UT1 and UT1−UTC for each observation. If EOP data are unavailable for a historical/future epoch, mark the assumption and do not treat the row as high-accuracy independent evidence.

Official service: https://aa.usno.navy.mil/data/siderealtime
API description: https://aa.usno.navy.mil/data/api
The API returns GMST, GAST, LMST, LAST and equation-of-equinoxes values. The validator in `tools/sidereal-time-reference-evidence.cjs` consumes the corresponding normalized fixture records.

## Normalized record shape

```json
{
  "id": "usno-2026-01-01T00-00-00Z-lon-77.5946",
  "utc": "2026-01-01T00:00:00Z",
  "ut1": "2026-01-01T00:00:00Z",
  "ttMinusUt1Seconds": 69.0,
  "ut1MinusUtcSeconds": 0.0,
  "longitudeDeg": 77.5946,
  "referenceGmstHours": 0.0,
  "referenceGastHours": 0.0,\n  "referenceGmstHours": 0.0,
  "referenceEquationOfEquinoxesSeconds": 0.0,
  "engineGmstHours": 0.0,
  "engineGastHours": 0.0,
  "engineLocalGastHours": 0.0,
  "sourceUrl": "https://aa.usno.navy.mil/data/siderealtime",
  "retrievedAt": "YYYY-MM-DDTHH:mm:ssZ"
}
```

The zero values above are schema placeholders only, not astronomical results. Do not use them as fixtures. Extend the validator if a field is needed to validate the time-scale conversion itself. The current validator checks GAST, GAST−GMST versus the equation of equinoxes, and local apparent sidereal time = GAST + east-positive longitude.

## Acceptance

- Preserve the original source response or a stable archived copy with every fixture set.
- Record service model/version and all time-scale assumptions.
- Compare core outputs with wrap-safe angular differences.
- Default tolerance is 0.5 seconds of sidereal time until an explicitly approved product accuracy target is set.
- Missing source values, missing time-scale metadata or empty fixtures must remain REVIEW, never PASS.
- Do not label the Ascendant or the whole astrology engine certified from this test alone.
