# JPL Horizons ↔ Astronomy Engine frame and time compatibility gate

## Current decision: REVIEW — no numerical comparison is authorized

The public-reference pipeline must not describe a Horizons vector request using `REF_PLANE=ECLIPTIC` as proven to be in the engine's true ecliptic-of-date frame.

The official Horizons manual distinguishes these frames:
- ICRF;
- Earth true-of-date (IAU 1976/1980);
- Earth ecliptic of-date (IAU 1976/1980);
- Earth ecliptic at J2000 (IAU 1976/1980).

It explains that an ecliptic may be fixed at a standard epoch such as J2000.0 or defined at the time of interest ("of-date"). The manual also describes the fixed J2000 obliquity and a time-varying model for of-date ecliptic coordinates.

Official references:
- https://ssd.jpl.nasa.gov/horizons/manual.html#ref_frames
- https://ssd-api.jpl.nasa.gov/doc/horizons.html

## What is currently known about the engine path

The existing public sample generator calls:
- `sunTropicalElongation(date)` for Sun longitude only;
- `moonTropicalEcliptic(date)` for Moon longitude and latitude;
- `planetTropicalEcliptic(body, date)` for other planets.

Prior source audit of the Astronomy Engine 2.1.19 wrapper identified:
- Sun output from `SunPosition`, described as apparent geocentric true-ecliptic-of-date longitude;
- Moon output from `GeoMoon` followed by `Ecliptic`;
- other planets from `GeoVector(body, date, false)` followed by `Ecliptic`; the false flag disables stellar aberration while the library's vector path still applies light-time correction.

These statements describe the current implementation path, not a claim that JPL output is already in the same frame or has identical physical conventions. The relevant exact source and dependency version must be re-opened and pinned in the validation handoff before this audit is considered complete.

## Why the current request settings are insufficient

`REF_PLANE=ECLIPTIC` selects an ecliptic reference plane, but the request URL alone does not establish whether the returned coordinates are in the fixed J2000 ecliptic or the Earth ecliptic-of-date frame for the selected request context. The exact report header and Horizons' documented frame semantics must be examined for each request configuration.

Likewise:
- `REF_SYSTEM=ICRF` names the underlying reference system; it does not by itself prove the final ecliptic frame.
- `VEC_CORR=LT` requests light-time correction, but that alone does not prove equivalence to the engine's internal retarded-time calculation.
- `TIME_TYPE=TDB` or `UT` is not a complete mapping from the fixture's UTC instant to the engine's time argument.
- A non-empty `timeConversionMethod` label is not evidence that the conversion was correctly calculated.

## Required gates before a numerical comparison

1. **Pin source code.** Record the exact Astronomy Engine package version, source commit, and wrapper functions used for Sun, Moon, and each planet.
2. **Choose a reference frame explicitly.** Obtain a Horizons configuration whose returned frame can be proven to match the engine's true ecliptic-of-date output, or implement a reviewed transformation from the returned frame.
3. **Use a matching equinox and obliquity model.** Document precession, nutation, true versus mean obliquity, and the reference epoch. Do not mix fixed J2000 ecliptic coordinates with true ecliptic-of-date coordinates.
4. **Match time scales.** Define the exact UTC → UT1/TT/TDB mapping used by both systems, including the epoch represented by the returned vector row. Record a reproducible conversion implementation and version, not just a free-text method label.
5. **Match physical correction conventions.** Verify light-time evaluation epoch and aberration handling separately for Sun, Moon, and other planets.
6. **Parse and inspect real report headers.** Preserve raw bytes, verify SHA-256, inspect returned target, centre, epoch, units, frame and correction information. Unknown or ambiguous fields remain REVIEW.
7. **Only then compare.** Run a small independently reviewed set of epochs and bodies, retain all raw captures, and obtain an astronomy-domain review of tolerances and discrepancies.

## Body-specific caution

The Sun, Moon, and other planets do not share an identical implementation path in the current wrapper. The Sun path exposes longitude only; do not invent a solar latitude comparison. The Moon path has its own geocentric calculation. Planetary `GeoVector` handling must be reviewed separately. One global Horizons configuration must not be assumed correct for every body without evidence.

## Current pipeline disposition

- Raw response digest verification: implemented.
- Request-to-fixture provenance binding: implemented as a syntactic check.
- JSON response signature and text-section parser: implemented.
- Single-row CSV state-vector parser: implemented as parser scaffolding.
- Request/report frame equivalence: **not proven**.
- UTC/time-scale conversion equivalence: **not proven**.
- Physical correction equivalence: **not proven**.
- Real JPL capture dataset: **not yet collected**.
- Astronomy accuracy certification: **not performed**.

Until the remaining gates are satisfied, public-reference comparison must remain REVIEW and must not be used to claim that planetary positions, kundli charts, dashas, or astrological reports are accurate.
