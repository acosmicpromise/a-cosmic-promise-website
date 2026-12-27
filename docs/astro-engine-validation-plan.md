# Astrology Engine Validation Plan

## Purpose
Validate the Tattva Astro Core calculation output against an independently supplied reference horoscope before any production integration.

## Privacy boundary
- Do not commit real names, dates of birth, birth times, coordinates, addresses, or personal chart output to this repository.
- Do not place personal birth details in workflow inputs, command-line arguments, workflow logs, test artifacts, screenshots, or pull-request descriptions.
- Run personal-chart validation only in a private local environment or another explicitly private execution environment.
- Keep the production website and the main branch unchanged until validation and review are complete.

## Engine configuration to record
- Engine package and exact version
- Ayanamsa (expected reference convention: Chitra Paksha / Lahiri)
- House system (record the engine's actual convention)
- Birth timezone and location precision
- Evaluation timestamp used for time-dependent outputs such as current Dasha and Sade Sati

## Comparison sequence
1. Confirm input interpretation: civil birth date, local wall-clock time, IANA timezone, latitude and longitude.
2. Compare Ascendant sign and longitude.
3. Compare Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu longitudes.
4. Compare sign, Nakshatra and Pada for each applicable point.
5. Compare whole-sign house placements, documenting the house-system convention.
6. Compare Navamsa (D9) placements and Navamsa Ascendant.
7. Compare Vimshottari Dasha at birth and at a fixed, explicitly recorded evaluation date.
8. Review retrograde flags, yogas and doshas individually; do not assume differing traditions are equivalent.
9. Record unsupported points (including Maandi if not provided by the engine) as requiring a separate implementation or independent source.

## Result labels
- PASS: within the agreed tolerance and same stated convention.
- MISMATCH: outside tolerance or inconsistent with the reference.
- NEEDS REVIEW: convention, input precision, timezone, or source definition is unresolved.
- NOT SUPPORTED: engine does not provide the requested calculation.

## Required report fields
For every comparison, record: reference value, engine value, absolute difference, tolerance, convention/source, result label, and notes.

## Release gate
Do not integrate the engine into the production website until:
- Inputs and timezone handling are verified.
- Core planetary longitudes and Ascendant meet agreed tolerances.
- D1/D9 and Dasha comparisons have been reviewed.
- Unsupported calculations are clearly identified.
- Licensing, attribution, dependency security, and calculation limitations have been reviewed.
- A human review approves the validation report.

## Current status
The engine's repository test suites have passed in the isolated CI workflow. This is not proof that an individual user's chart has been validated. Personal-chart execution and comparison remain pending.

## Calculation-method audit — 26 December 2026

The current source inspection identified method-level limitations that must remain visible in the release gate:

- The Kundli engine's Lahiri ayanamsa is currently implemented as a J2000 epoch constant plus a single linear precession rate. This is an approximation, not an implementation of the full Swiss Ephemeris Lahiri sidereal mode.
- The engine's ascendant calculation uses a fixed mean obliquity constant (23.4393°) and a simplified local-sidereal-time conversion. It has not yet been independently certified against a high-precision reference.
- The engine's Shadbala implementation explicitly describes several components as simplified proxies. It must not be described as a complete traditional six-fold Shadbala calculation.
- Planetary D9 subdivisions are arithmetic transformations of sidereal longitudes; their correctness therefore depends on the underlying longitude and ayanamsa accuracy.
- The Swiss Ephemeris documentation explains that ayanamsa definitions depend on their reference epoch and precession model, and warns that a simple linear subtraction can be too simplistic when high accuracy is required. Reference: https://www.astro.com/swisseph/swisseph3.htm?lang=e and https://www.astro.com/swisseph/swephprg3.htm?lang=r&nho2=143

### Required disposition

These findings are **OPEN / NEEDS INDEPENDENT REFERENCE VALIDATION**. Do not silently substitute a different ayanamsa convention or change engine algorithms without a documented, versioned decision. Add dated reference fixtures for multiple epochs and geographic locations, then compare the current implementation against a pinned Swiss Ephemeris release configured for the same Lahiri definition, tropical coordinate flags, node convention, and time scale. A comparison is meaningful only when those settings match.

The engine's internal tests and arithmetic consistency checks cannot establish independent astronomical accuracy. Until the reference comparison and human review are complete, chart generation remains validation-only.


## Local birth-time and daylight-saving validation — 26 December 2026

The private comparison runner now resolves a supplied civil date, wall-clock time and IANA timezone into candidate UTC instants before calling the engine. It accepts the input only when exactly one UTC instant matches the supplied local clock reading.

- Ordinary local times produce one candidate and may proceed.
- Spring-forward gaps produce zero candidates and are rejected as nonexistent.
- Autumn clock rollbacks produce multiple candidates and are rejected as ambiguous until the user supplies an explicit disambiguation policy or a verified UTC instant.
- Invalid civil dates, clock times and timezone identifiers are rejected.

This prevents the runner from silently treating a nonexistent or ambiguous local time as an ordinary birth instant. It does not alter the underlying engine's timezone resolver. Existing fixtures that intentionally model a DST gap remain historical engine fixtures; the private reference-validation runner now applies the stricter gate.

## Ascendant geometry cross-check — 26 December 2026

A separate validation helper now computes the ecliptic/horizon intersection using 3D plane normals, selects the eastern intersection using the local east vector, and compares it with the analytic atan2 form used by the core engine. The two methods agree across ordinary latitudes in the regression suite. The expanded high-latitude grid exposed a 180° branch disagreement at 80° latitude for some local sidereal angles: the existing analytic expression can select the opposite horizon intersection from the independently selected eastern intersection.

This is an independent geometric derivation of the same idealized spherical geometry, not an independent astronomical ephemeris or a certification of the core engine's complete Ascendant output. In particular:

- The core still supplies local sidereal time and uses a fixed obliquity value; this check uses the same stated obliquity input to isolate geometry.
- A singular north/south-horizon configuration is explicitly marked REVIEW because east/west branch selection becomes indeterminate at that instant.
- Geographic poles are marked UNDEFINED because a unique local east direction is not defined there.
- Date-dependent obliquity, apparent versus mean sidereal time, nutation, polar motion, time-scale conversion and external Swiss Ephemeris comparison remain outside this check.

The result supports the analytic expression for the tested ordinary-latitude cases but identifies a high-latitude branch-selection defect that must be resolved in the core engine before treating those cases as reliable. The independent geometric helper is a validation tool, not yet a production replacement. It does not close the independent astronomical validation gate.

### Ascendant branch-selection correction candidate — 26 December 2026

The 180° discrepancy has now been reduced to an explicit branch-selection condition. The current analytic expression returns one of the two antipodal intersections of the ecliptic and the local horizon. Define its eastward projection:

`E = cos(latitude) cos(obliquity) + sin(latitude) sin(obliquity) sin(LST)`

For the convention used by the independent geometric helper:
- If E is positive, retain the analytic longitude.
- If E is negative, add 180° and normalize to [0°, 360°).
- If |E| is within the configured numerical tolerance, return REVIEW rather than arbitrarily choosing a branch.

A branch-corrected analytic validation function has been added to the website validation harness. It is compared against the independent 3D plane-intersection helper across a broad latitude/LST grid, including high latitudes. This is a candidate core correction, not a change to the protected Tattva Astro Core repository. The geometric cross-check and corrected formula share the same idealized spherical geometry and fixed obliquity; their agreement is a mathematical consistency result, not an independent astronomical certification.

Before a core change is accepted, the core maintainers must review the intended Ascendant convention, confirm that the selected intersection matches their definition of the eastern horizon, and add reference fixtures against a pinned independent implementation. The connected GitHub integration previously denied branch creation in the core repository, so no core source has been modified.


## Extended regression coverage — 27 December 2026

A dedicated full-regression workflow now runs every `tools/*.test.cjs` suite on the isolated validation branch. This includes Ascendant geometry, D1/D9, planetary conditions, Dasha hierarchy, interpretive rules, report planning, release gates, HTML/South Indian chart rendering, customer report assembly and PDF preflight/render harness tests. The independent core package build/typecheck and reference certification remain separate gates; passing repository tests alone does not certify astronomical accuracy or a private birth chart.


## Regression corrections under verification — 27 December 2026

The expanded all-tests run exposed edge cases that the targeted 25-test smoke suite did not cover. The validation branch now includes corrections for floating-point Nakshatra/Pada and Navamsa segment boundaries, Parashari fixed/dual sign Navamsa starts, explicit Sun latitude unavailability (rather than treating it as zero), and a retrograde-station test fixture whose reference and engine speeds must agree before station classification. The full workflow also now includes a YAML syntax check, the public Tattva Astro Core typecheck/build/reference/certification/standard/baseline suites, and a branded PDF rendering artifact. These gates are pending CI execution; no production merge or deployment has been made.


## CI validation milestone — 27 December 2026

The expanded GitHub Actions run completed successfully on the isolated validation branch. Results: all 284 repository Node.js regression tests passed; the archived full workflow YAML parsed; the public Tattva Astro Core package installed, type-checked, built, exposed the expected public ephemeris APIs, and passed its reference, certification, standard and golden-baseline test commands. The report renderer also produced a branded, explicitly non-customer sample PDF and first-page preview, and uploaded them as the `a-cosmic-promise-rendering-fixture` workflow artifact.

This closes the current repository/engine build and rendering CI milestone only. It does **not** establish independent astronomical agreement for every planet, Ascendant, ayanamsa, D1/D9 or Dasha, and it does not validate any private birth chart. Those reference-data and human-review gates remain open. No production branch merge or production deployment was performed.


## Independent reference convention audit — 27 December 2026

Before acquiring numerical JPL fixtures, the reference adapter now has a dedicated convention contract. Tattva Astro Core uses separate Sun, Moon and planet paths; the non-Sun planetary GeoVector path is geocentric, light-time corrected, and has stellar aberration disabled, then transformed from J2000 mean equator to true ecliptic of date. JPL Horizons exposes geometric, light-time-only and light-time-plus-stellar-aberration vector modes, plus independent frame and time-scale settings. A direct comparison using synthetic ICRF/J2000/geometric labels would therefore be invalid. The acquisition specification records the required matched correction, frame transformation, epoch/time-scale conversion and target-centre mapping. Real fixture acquisition remains open until those conversions are implemented and independently reviewed.


## Critical kundli source audit — 27 December 2026

Direct inspection of the public Tattva Astro Core source found two items that need core-maintainer remediation before claiming complete Kundli certification: (1) `src/kundli/planets.ts` computes `navamsaIndex` by treating all 108 Navamsa segments as one repeating zodiac sequence, which fails the Parashari fixed-sign ninth-sign and dual-sign fifth-sign starts; (2) `src/kundli/astronomy.ts` uses a bare analytic Ascendant branch that an independent horizon/ecliptic plane-intersection test shows can select the opposite (180-degree) intersection at some high latitudes. Detailed findings, candidate code and required regression coverage are in `docs/tattva-core-critical-kundli-findings.md`.

The GitHub integration was denied permission to create an isolated branch in `Tattvasphere/tattva-astro-core` (HTTP 403). No changes were made to that repository. The website validation branch remains isolated. JPL fixture validation was tightened to require explicit target, frame, time-scale, transformation, correction, source and response-digest metadata; synthetic tests are not real JPL reference results. CI reruns are in progress after the schema change. Until the core changes are applied and verified by its maintainer, D9 Navamsa and high-latitude Ascendant remain release-blocking.
