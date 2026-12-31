# JPL public reference acquisition contract

## Purpose

Define a reproducible, non-personal reference-data request before capturing any JPL Horizons values. This is a specification, not a claim that the current core and Horizons outputs are already convention-equivalent.

## Candidate Horizons vector request

For geocentric planetary state vectors, the candidate API request should explicitly set:

- `format=json`
- `COMMAND` to the Horizons target identifier
- `MAKE_EPHEM=YES`
- `EPHEM_TYPE=VECTORS`
- `CENTER=500@399` (Earth geocenter)
- `REF_PLANE=ECLIPTIC`
- `REF_SYSTEM=ICRF`
- `VEC_CORR=NONE` (geometric, no light-time/stellar-aberration correction)
- `VEC_TABLE=2` (position and velocity)
- `OUT_UNITS=AU-D`
- `TLIST` with explicit epochs and `TLIST_TYPE=JD` where the epoch scale is declared
- Explicit time-scale selection and retained full request/response

Horizons supports vector tables, explicit reference planes, coordinate centres, and correction modes. These options must not be left to defaults. See the official API and manual: https://ssd-api.jpl.nasa.gov/doc/horizons.html and https://ssd.jpl.nasa.gov/horizons/manual.html.

## Compatibility is not yet established

The current core wrapper documents:
- Sun: apparent geocentric ecliptic longitude only (`sunTropicalElongation`).
- Moon: geocentric ecliptic longitude/latitude (`moonTropicalEcliptic`).
- Other planets: geocentric ecliptic longitude/latitude from `GeoVector(body,date,false)` followed by `Ecliptic`.
- Dates are passed as JavaScript `Date` values.

Those API descriptions alone do not establish that the core uses the same reference epoch, ecliptic plane, time argument, or correction convention as the proposed Horizons vector request. In particular, apparent Sun longitude is not automatically comparable to a geometric vector result. Do not populate a fixture pack or run an accuracy verdict until the astronomy-engine coordinate transformations and time argument have been independently confirmed.

The Sun wrapper does not return ecliptic latitude. The sample generator therefore emits `null` for Sun latitude rather than inventing zero. The current two-coordinate comparison bridge will withhold a full Sun comparison. This is intentional.

## Required evidence before comparison

1. Freeze the exact core package version and dependency lock.
2. Confirm from the astronomy-engine documentation/source the epoch/frame and time-scale semantics of each core output.
3. Select Horizons settings that exactly match those semantics, or implement and independently test an explicit frame/time conversion.
4. Capture the full Horizons request, raw response, retrieval timestamp and SHA-256 digest of the raw bytes.
5. Record target IDs, centre, plane, frame, time scale, correction mode, units and parser version.
6. Parse a small public-only epoch set, validate the schema, and run one-to-one sample comparison.
7. Keep Sun longitude-only validation separate unless a like-for-like reference quantity is available.

## Acceptance

- Unknown or mismatched conventions: REVIEW, no numerical verdict.
- Missing output dimension: REVIEW, no fabricated value.
- Numerical difference beyond the configured tolerance: FAIL.
- A successful synthetic test validates code paths only; it is not an accuracy certification.

No customer names, birth dates, times, coordinates, chart data or report contents belong in this dataset.


## Pinned Astronomy Engine 2.1.19 semantics audit

The core repository lockfile pins `astronomy-engine` to **2.1.19** (the package manifest permits a compatible semver range, so the lockfile is the effective version record).

The public JavaScript reference for Astronomy Engine documents these relevant semantics:

- A JavaScript `Date` is interpreted as a UTC instant. Its `AstroTime` model approximates UT1 and UTC as equal.
- The library derives TT from UT using the Espenak–Meeus piecewise polynomial Delta-T model.
- `Ecliptic(vector)` converts a J2000 mean-equator (EQJ) vector to true ecliptic-of-date (ECT) coordinates.
- `SunPosition(date)` returns apparent geocentric true-ecliptic-of-date coordinates.
- `GeoVector` is documented as a geocentric vector; the core calls it with the third argument `false`. The exact meaning and consequences of that boolean must be confirmed against the 2.1.19 source, not inferred from a newer README.
- The Moon wrapper calls `GeoMoon` then `Ecliptic`, while other planets call `GeoVector(..., false)` then `Ecliptic`.

Sources: Astronomy Engine JavaScript API reference (time model, frames, coordinate transforms and SunPosition): https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md. Package version: https://github.com/cosinekitty/astronomy/blob/master/source/csharp/astronomy.csproj.

### Consequence for Horizons requests

The proposed Horizons vector setup (`REF_SYSTEM=ICRF`, `REF_PLANE=ECLIPTIC`, `VEC_CORR=NONE`) is not established as equivalent to Astronomy Engine's ECT output. ECT is date-dependent and true-of-date; the Horizons request's ICRF/ecliptic configuration may represent a different plane/equinox convention. A geometric vector is also not automatically the same observable as the apparent Sun position.

Do not mark any planetary fixture as convention-compatible merely because both outputs are called geocentric ecliptic longitude/latitude. A conversion must be derived from the exact 2.1.19 source, documented, independently tested, and represented in fixture metadata. Until then, all external numerical comparisons remain REVIEW.

### Open source-level checks

1. Inspect the exact npm 2.1.19 TypeScript implementation for `GeoVector` and the third boolean argument, including light-time and aberration behaviour.
2. Confirm the exact time argument used internally by each call, including Delta-T handling.
3. Confirm whether `SunPosition` and `Ecliptic(GeoVector(...))` are numerically on the same ECT realization for the pinned release.
4. Define the Horizons output mode and frame to match, or implement a separately validated conversion.
5. Capture the Horizons full request/response and raw-byte digest only after the convention is frozen.

No reference values have been acquired or certified by this audit.


## Exact 2.1.19 source confirmation

The exact tagged TypeScript source was inspected at `cosinekitty/astronomy` tag `v2.1.19` (source commit `f0b9b3730654d66d0292d599f4ea16a1edf0a286`).

This resolves the earlier open question about the third argument to `GeoVector`:

- `GeoVector(body, date, aberration)` **always applies light-travel-time correction** through `BackdatePosition`.
- The boolean controls only whether aberration correction is applied. The core passes `false`, so its other-planet vectors are light-time corrected but have aberration left uncorrected.
- `GeoVector` returns the observation time in the vector's `t` field, even though the body position was evaluated at its light-departure (backdated) time.
- `GeoVector(Body.Moon,...)` is a special case that returns `GeoMoon` directly; it does not use the same `BackdatePosition` path.
- `GeoMoon` computes its lunar position in the mean equinox of date, precesses it back to J2000 EQJ, and the core then calls `Ecliptic` to convert it to ECT.
- `Ecliptic` uses the vector's attached time to apply precession, nutation, and true obliquity before producing ECT coordinates.
- `SunPosition` separately shifts the calculation time by the Sun's light travel time and returns geocentric true-ecliptic-of-date coordinates. The wrapper returns longitude only.

The `AstroTime` constructor treats JavaScript `Date` as UTC, stores UT days from J2000, and calculates TT using the library's Delta-T model. Its documentation describes UT1 and UTC as approximated equal.

### Updated Horizons compatibility rule

For the non-Moon planets, a candidate Horizons comparison must account for:
1. geocentric Earth centre;
2. light-time correction enabled;
3. aberration correction disabled;
4. output coordinates transformed to the same true ecliptic-of-date (ECT) frame and epoch used by Astronomy Engine;
5. compatible time-scale treatment.

A Horizons vector request with `VEC_CORR=NONE` is therefore **not compatible** with the core's non-Moon `GeoVector(..., false)` path. A light-time-only Horizons option may be a closer candidate, but its exact semantics and the ECT transformation must be proven before use.

For the Moon, the source path and model differ and must have a separate reference contract. For the Sun, `SunPosition` is its own apparent/light-time-corrected implementation; do not assume it is interchangeable with the planetary `GeoVector` path.

This is a source-level convention audit only. It does not establish numerical accuracy or supply reference values.


## Official Horizons manual cross-check (2026-12-31)

The official JPL Horizons API page identifies API version 1.3 (2025 June). The official Horizons manual currently identifies system version 4.98e (2026-08-25). The manual confirms:

- `VEC_CORR=LT` means an astrometric light-time-corrected state; `LT+S` additionally applies stellar aberration; `NONE` is geometric. Therefore `LT` is the correct *candidate correction mode* for matching the non-Moon Astronomy Engine 2.1.19 `GeoVector(body,date,false)` path, which applies light-time correction and omits aberration.
- `REF_PLANE=ECLIPTIC` alone does not fully identify whether the ecliptic is fixed at a standard epoch or is of-date. The manual explicitly distinguishes Earth ecliptic of-date from Earth ecliptic at J2000 and explains the difference between inertial and dynamic ecliptic planes.
- Horizons transforms between ICRF and its ecliptic frames using IAU76/80 fixed J2000 obliquity and a time-varying model for of-date ecliptic.
- The manual defines astrometric coordinates as light-time corrected without the full apparent-coordinate effects; apparent coordinates also include effects such as stellar aberration and gravitational light deflection.
- The vector API supports TDB and UT time types. The request must state the exact input epoch scale and retain the returned epoch and header.
- Major-body trajectories are precomputed and interpolated; the target identity must distinguish a planet centre from a system barycentre.

Sources:
- JPL Horizons API 1.3: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- JPL Horizons manual 4.98e: https://ssd.jpl.nasa.gov/horizons/manual.html (Reference Frame, Ecliptic, Geometric Coordinates, Astrometric Coordinates, and Object Selection sections).

### Consequence for the acquisition adapter

For non-Moon planets, keep `VEC_CORR=LT` as the candidate correction. Do not switch back to `NONE`. But do not infer that `REF_PLANE=ECLIPTIC` automatically produces Astronomy Engine ECT. The exact Horizons frame selection and output header must be examined, and any J2000-to-ECT or other required conversion must be explicitly implemented and independently tested.

Use a discrete `TLIST` of exact epochs with an explicitly declared time scale where possible; avoid date-only `START_TIME` / `STOP_TIME` examples for precision fixtures. If TDB is selected, record the TDB Julian date returned by Horizons and the exact UTC instant used to produce the engine sample. Do not label the TDB value as UTC or silently compare unlike time arguments.

This official-manual cross-check narrows the request design but does not close the frame/time conversion gate, does not validate the Moon or Sun path, and does not supply any captured ephemeris values.
