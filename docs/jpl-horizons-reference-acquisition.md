# Independent JPL Horizons Reference Acquisition Contract

Status: method design only. No JPL numerical fixtures are certified by this document.

## Why the comparison must be convention-matched

The current Tattva Astro Core ephemeris adapter has three distinct output paths:

- Sun: `Astronomy.SunPosition(date).elon`.
- Moon: `Astronomy.Ecliptic(Astronomy.GeoMoon(date))`.
- Other planets: `Astronomy.Ecliptic(Astronomy.GeoVector(body, date, false))`.

The Astronomy Engine documentation states that `GeoVector` returns a geocentric vector in the J2000 mean-equator system, always applies light-time correction, and applies stellar aberration only when the boolean is true. The core passes false. Its `Ecliptic` transform converts the J2000 mean-equator vector into true ecliptic-of-date coordinates, including date-dependent precession/nutation. These semantics must be recorded separately for Sun, Moon and planets.

Sources:
- https://www.npmjs.com/package/astronomy-engine
- https://github.com/cosinekitty/astronomy/blob/master/source/js/astronomy.d.ts

JPL Horizons exposes different vector corrections: `VEC_CORR=NONE` (geometric), `LT` (astrometric light-time corrected), and `LT+S` (adds stellar aberration). It also exposes `REF_PLANE`, `REF_SYSTEM`, and `TIME_TYPE` controls. A JPL vector request with `REF_PLANE=ECLIPTIC` must not automatically be labelled true ecliptic-of-date: the returned plane/equinox must be recorded and a reviewed transformation applied to match Astronomy Engine's true ecliptic-of-date output. Observer-table ecliptic-of-date quantities include light-time, gravitational deflection and stellar aberration. Those observer values must not be compared as though they were identical to the core's no-stellar-aberration GeoVector path.

Source:
- https://ssd-api.jpl.nasa.gov/doc/horizons.html

## Acquisition requirements

1. Use the official JPL Horizons API and retain the exact request URL/parameters, response bytes, retrieval timestamp, API version and SHA-256 digest.
2. Use geocentric centre `500@399` for geocentric planet comparisons.
3. For the non-Sun GeoVector path, select light-time correction without stellar aberration (`VEC_CORR=LT`), not geometric (`NONE`) and not `LT+S`.
4. Preserve the JPL output reference frame and plane exactly. Apply a separately reviewed transformation to the same true ecliptic-of-date frame returned by Astronomy Engine. Do not relabel JPL ICRF/J2000 coordinates as ecliptic-of-date.
5. Align the same physical instant. Record the input/output time scale and the UTC-to-TT/TDB conversion. A UTC calendar string and a TDB vector epoch are not interchangeable labels.
6. Resolve each target identifier to the same physical body centre or barycentre used by the engine. Do not assume a Jupiter-system barycentre is identical to Jupiter's centre.
7. Treat Sun and Moon as separate adapters. Do not infer a Sun latitude or invent one; do not assume the Sun's apparent-position correction semantics equal the planet GeoVector semantics.
8. Include several dates across different epochs and a range of orbital configurations. Include boundary-adjacent times where fast-moving Moon and Nakshatra/Pada transitions make errors visible.
9. Validate the response parser against JPL's error field and API signature. Reject incomplete responses, duplicate epochs, missing data and non-finite values.
10. Keep fixtures public and non-identifying. Never place a person's name, birth details, coordinates, chart or private report in the public test pack.

## Required fixture metadata

Each dataset must identify provider, API version, target identifier, target centre/barycentre, observer centre, reference frame, reference plane, equinox/epoch, correction mode, time scale, exact epoch, units, retrieval time, source URL and raw-response SHA-256. Each normalized fixture must retain enough provenance to reconstruct the source value and the frame/time transformation.

## Comparison and release policy

- A convention mismatch is REVIEW, not PASS.
- A missing source response or digest is REVIEW, not PASS.
- A numerical mismatch beyond a pre-agreed body-specific tolerance is FAIL.
- A successful synthetic fixture test proves only that the comparison software behaves as expected. It is not a JPL comparison.
- Passing the JPL longitude/latitude comparison does not certify Lahiri ayanamsa, Ascendant, houses, divisional charts, Dasha or astrological interpretation.
- No independent-accuracy claim or production release is allowed until the reference transformation, target mapping, epoch/time-scale mapping, and human review are approved.
