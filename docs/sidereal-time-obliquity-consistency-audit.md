# Sidereal-time and obliquity consistency audit

Date: 26 December 2026
Status: OPEN — method convention must be made explicit and independently validated.
Scope: source-level audit only; no production calculation changed.

## Findings from the pinned core source

The inspected `Tattvasphere/tattva-astro-core` main branch currently:

1. Calls `Astronomy.SiderealTime(date)` through `src/ephemeris/engine.ts`.
2. Converts the returned Greenwich sidereal hours to degrees and adds east-positive longitude in `src/kundli/astronomy.ts::localSiderealTime`.
3. The installed `astronomy-engine` version is pinned by package-lock to 2.1.19.
4. The upstream Astronomy Engine 2.1.19 source explicitly documents `SiderealTime` as Greenwich Apparent Sidereal Time (GAST). Its implementation computes Earth Rotation Angle, an IAU 2006-style precession polynomial, and the equation of the equinoxes from its date-dependent Earth-tilt/nutation model.
5. The core's `lagnaLongitude` does not use date-dependent obliquity. It hard-codes 23.4393 degrees.

## Why this is a convention-consistency question

Mean and apparent sidereal time are not interchangeable. GMST is measured relative to the mean equinox; GAST is measured relative to the true equinox and includes the equation of the equinoxes. The US Naval Observatory explicitly distinguishes these definitions and notes that high-accuracy apparent sidereal time needs both UT1 and TT inputs.

The Ascendant intersection formula also depends on which equator/equinox and ecliptic plane are being represented. Pairing GAST (true equinox) with a fixed J2000-like mean obliquity is not self-evidently a consistent date-of-observation frame. A rigorous fix must define one frame and use its matching sidereal time, obliquity and ecliptic longitude convention throughout.

Potential coherent paths for review:
- Mean-frame path: GMST + mean obliquity of date, with all related longitudes expressed relative to the mean equinox/ecliptic of date.
- Apparent-frame path: GAST + true obliquity of date, with the ecliptic/equinox convention and nutation treatment consistently matched.

These are not interchangeable drop-in options. The intended Vedic/tropical-to-sidereal chart convention and the chosen ayanamsa model must be explicitly documented before choosing one.

## Time-scale limitation

The USNO states that accurate sidereal-time computation requires UT1 for Earth rotation and TT for precession/nutation terms. The current wrapper accepts a JavaScript Date (UTC instant) and calls Astronomy Engine's internal time model; it does not expose a user-supplied UT1−UTC correction or an external IERS Earth-orientation parameter. This may be acceptable for the product's stated tolerance, but that tolerance must be specified and verified rather than assumed.

## Required validation before core adoption

1. Pin the exact Astronomy Engine source/version used by the build (currently package-lock says 2.1.19).
2. Expose or otherwise obtain the same model's mean obliquity, true obliquity and equation of equinoxes for test instrumentation.
3. Compare GMST/GAST and obliquity against an independent SOFA/ERFA or USNO implementation for a multi-epoch fixture set, explicitly recording UT1−UTC and TT−UTC assumptions.
4. Compare Ascendant outputs in both coherent frames at ordinary and high latitudes; include dates spanning multiple centuries and both hemispheres.
5. Select and document the intended frame with the core maintainers; do not silently switch GAST to GMST or change obliquity.
6. Set a numeric acceptance tolerance and state whether the target is a conventional horoscope calculation or observational/astrometric accuracy.

## References

- US Naval Observatory, “Computing Approximate Sidereal Time”: https://aa.usno.navy.mil/faq/GAST
- US Naval Observatory Sidereal Time service and definitions: https://aa.usno.navy.mil/data/siderealtime
- US Naval Observatory API description: https://aa.usno.navy.mil/data/api
- IAU SOFA documentation on Earth rotation and sidereal time: https://www.erdrotation.de/sofa.pdf
- Astropy sidereal-time model choices: https://docs.astropy.org/en/stable/api/astropy.time.Time.html

## Release disposition

This audit identifies a frame-consistency question, not a proven numeric defect in all charts. The present source uses GAST from Astronomy Engine and a fixed obliquity in the Ascendant formula. Do not claim a corrected or certified Ascendant until the frame choice is reviewed and independent fixtures pass. No core repository source was modified.
