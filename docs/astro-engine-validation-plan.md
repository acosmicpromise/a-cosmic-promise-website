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
