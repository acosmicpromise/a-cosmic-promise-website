# Time conversion implementation selection: SOFA / ERFA

## Decision status

The project will not implement a home-grown UTC-to-TDB converter. The preferred standards reference is the IAU Standards of Fundamental Astronomy (SOFA) time-scale toolkit. An implementation choice is still required before runtime integration.

## Authoritative reference

The IAU SOFA service is maintained under the auspices of the International Astronomical Union. Its published collection includes time-scale algorithms, calendar/JD conversions, ecliptic coordinates, Earth rotation and validation programs. The SOFA time-scale cookbook covers TAI, UTC, UT1, TT, TCG, TDB and TCB, and explicitly addresses UTC leap seconds.

Official references:
- https://www.iausofa.org/about-us
- https://www.iausofa.org/cookbooks
- https://www.iausofa.org/current-software
- https://www.iausofa.org/terms-and-conditions

The latest SOFA release identified in the official site at the time of this audit is Issue 2023-10-11 (Release 19). Its release notes identify the leap-second data year as 2023. This must be treated as a versioned data dependency, not as proof that its leap-second table remains current indefinitely.

## Candidate implementation paths

### Option A — ERFA

ERFA is listed by the SOFA site as an external implementation derived from the SOFA ANSI C library. It is relicensed for compatibility with typical free/open-source licenses. The SOFA Board explicitly states that external implementations are not endorsed or validated by SOFA.

Advantages:
- C implementation derived from the established SOFA algorithms.
- Potentially easier integration in server-side/native environments than maintaining a local port of SOFA source.
- Compatible licensing may simplify distribution in an application repository.

Risks:
- Must pin an exact ERFA release/commit and inspect its time-scale routine coverage.
- Must independently validate the selected routines and bundled leap-second data.
- ERFA is not an official SOFA release and must not be described as SOFA-certified or IAU-endorsed.

### Option B — unmodified SOFA C library

Advantages:
- Direct use of the official SOFA collection and its validation programs.

Risks:
- SOFA has specific licence and attribution requirements.
- Derived work must be marked and described as derived; derived routine names must not retain the `iau` or `sofa` prefix.
- The distribution must preserve the licence terms.
- The official release's leap-second data must be maintained or updated through the documented replaceable DAT mechanism.

Do not copy or adapt SOFA routines into the repository until the licence/attribution obligations are explicitly recorded and the exact source release is pinned.

## Required conversion chain

For a supplied UTC civil timestamp:
1. Parse and validate the UTC calendar representation without silently normalizing invalid dates.
2. Convert UTC to TAI using a versioned leap-second table.
3. Convert TAI to TT using the exact 32.184-second definition.
4. Convert TT to TDB using the selected library's documented relativistic routine and required arguments.
5. Produce a two-part Julian Date representation where supported, preserving precision rather than prematurely collapsing to one floating-point number.
6. Serialize the exact Horizons TLIST value using a documented precision/rounding rule and record that exact serialized value in the capture provenance.

UT1 is a separate branch: if an algorithm needs Earth rotation time, obtain DUT1 from a dated IERS Earth-orientation product and record its issue/source. Do not substitute UT1=UTC without labelling it as an approximation.

## Proposed project interface

The runtime adapter should expose a small, library-neutral interface:

- input: strict UTC ISO timestamp with explicit Z suffix;
- output: UTC, TAI, TT and TDB two-part Julian Dates;
- provenance: library name, exact release/commit, leap-second data version, algorithm identifiers and precision policy;
- status: PASS only when the epoch is inside the supported data range; otherwise REVIEW/FAIL with an explicit reason.

No caller should provide a free-text `timeConversionMethod` and have that string treated as proof. The converter itself must create a structured provenance record.

## Validation plan

- Run the selected library's own validation suite.
- Compare representative UTC→TAI→TT results against the official SOFA test vectors.
- Compare TT→TDB against official SOFA test vectors and a second independent implementation.
- Include dates immediately before, during and after historical leap-second boundaries.
- Include dates before the first supported leap-second table entry and after the last entry; reject or REVIEW rather than silently extrapolating.
- Verify two-part JD precision and serialization round trips.
- Bind the exact serialized TDB epoch to the Horizons capture request and raw-response digest.

## Current status

- SOFA as the standards reference: selected.
- ERFA as the likely integration candidate: under evaluation, not yet pinned.
- SOFA licence path: documented; not adopted.
- Runtime converter: not implemented.
- Leap-second data maintenance policy: not implemented.
- Independent reference tests: not implemented.
- Horizons TDB epoch equivalence: not proven.
- Numerical planetary comparison: remains REVIEW.

No real JPL observations or astronomy accuracy certification are claimed.


# Time conversion integration boundary for A Cosmic Promise

## Repository architecture finding

The public website repository's README identifies the public experience as a static HTML/CSS/JavaScript site. It also says some workflows validate a separately checked-out Tattva Astro Core engine. The website repository is therefore not the correct place to add a native C astronomy dependency or a browser-side time conversion implementation.

The time-scale conversion belongs in the calculation service / Tattva Astro Core validation boundary, not in `index.html` and not in client-side browser code. The browser must never be responsible for authoritative birth-time conversion or reference-ephemeris provenance.

## Integration boundary

The future service should expose a versioned, deterministic operation with this conceptual contract:

Input:
- strict UTC ISO timestamp with a literal Z suffix;
- explicit supported date range;
- conversion data policy identifier.

Output:
- original UTC string;
- two-part TAI, TT and TDB Julian Dates;
- optional UT1 two-part Julian Date only when a valid IERS DUT1 record is supplied;
- converter implementation and exact version;
- leap-second data version and effective range;
- IERS product identifier/date when used;
- algorithm identifiers and serialization precision;
- PASS / REVIEW / FAIL plus machine-readable reason codes.

The API should reject timestamps outside the converter's supported leap-second data range unless a separately reviewed extrapolation policy exists. It must not silently use the operating system clock, browser locale, local timezone, or an unversioned system library.

## Why no dependency was added here

- The public site is a static front end; adding a C/ERFA dependency here would not provide a safe authoritative conversion boundary.
- The repository README refers to a separately checked-out Tattva Astro Core engine, but that engine's source checkout and build configuration are not present in this repository snapshot.
- A dependency name alone does not establish that a package is maintained, complete, correctly licensed, or capable of supplying the required leap-second and TT↔TDB routines.
- No source code has been added that pretends a Delta-T approximation is a full UTC→TDB conversion.

## Required next integration work

1. Inspect the exact Tattva Astro Core repository, pinned commit and build system.
2. Confirm whether it already has a SOFA/ERFA dependency or an existing time-scale abstraction.
3. If not, select an exact ERFA release/commit or an official SOFA release after licensing review.
4. Implement the conversion behind the engine's server-side time abstraction.
5. Pin and record leap-second data, and define update/review ownership.
6. Add official test vectors and independent cross-checks.
7. Bind the resulting two-part TDB JD and provenance into the Horizons capture record.
8. Only then enable numerical comparison for matching epochs.

## Release boundary

The public site may continue to be developed independently. Do not expose a chart as an independently validated astronomical result until the core's time, frame, correction and calculation validations have passed. Do not deploy a new calculation service or alter production environment variables without explicit owner approval.

## Status

- Static website integration boundary: identified from repository README.
- Authoritative conversion implementation: not present in this repository.
- Exact Tattva Astro Core source/build checkout: not available in this repository snapshot.
- ERFA/SOFA dependency: not added.
- Runtime converter: not implemented.
- Time-scale reference tests: not implemented.
- Safe next step: inspect and change the exact Tattva Astro Core repository, rather than adding a misleading front-end implementation here.
