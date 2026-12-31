# Vedic engine validation — implementation handoff

Updated: 31 December 2026

## Purpose

Connect the public launch-readiness work to the existing isolated engine-validation work without copying, merging or deploying the large validation branch. This document is a navigation and sequencing aid, not a new claim of calculation accuracy.

## Existing validation assets inspected

The `astro-engine-validation-fix` branch already contains a substantial test harness. Key entry points include:

| Area | Existing assets | What they establish |
|---|---|---|
| Overall validation | `docs/astro-engine-validation-plan.md`, `docs/consolidated-calculation-readiness-register.md` | Scope, current blockers and release disposition |
| CI | `.github/workflows/astro-engine-validation.yml` | Runs a defined collection of Node test files on the isolated branch |
| Planetary reference evidence | `tools/planetary-position-reference-evidence.cjs` and test | Validates evidence records; does not supply missing independent reference data |
| Reference fixture pack | `tools/public-reference-fixture-pack.cjs` and test | Checks fixture-pack structure and provenance |
| Reference integrity | `tools/verify-public-reference-fixture-hashes.cjs` and test | Verifies retained raw-response digests |
| Sidereal time | `tools/sidereal-time-reference-evidence.cjs` and test | Validates reference evidence structure |
| Ascendant geometry | `tools/ascendant-geometry-evidence.cjs` and test | Checks geometric consistency; not full astronomical certification |
| Local birth time | `tools/local-wall-time-validation.cjs` and test | Checks invalid, ambiguous and nonexistent wall-time cases |
| D9 | `tools/parashari-navamsa-validation.cjs`, `tools/navamsa-reference-evidence.cjs` and tests | Checks formula arithmetic and evidence structure |
| Dasha | `tools/dasha-integrity.test.cjs`, `tools/dasha-hierarchy-integrity.test.cjs` and related evidence tools | Checks selected structural invariants |
| Yoga | `tools/yoga-rules.cjs` and test | Checks a narrow implemented rule set, not comprehensive classical adjudication |
| Reports | `tools/report-planner.cjs`, `tools/report-html-renderer.cjs`, `tools/render-report-pdf.cjs` and tests | Checks report planning/rendering behaviour, not astrologer approval of report meaning |

The presence of a test or validator must not be represented as proof that an independent reference fixture has been captured or that the corresponding engine output is accurate.

## Current blockers carried forward

1. No complete authenticated, convention-matched reference fixture pack has been captured for planetary positions, sidereal time, D9, Dasha, nodes and stations.
2. The current Lahiri/Chitra Paksha implementation is documented as a linear approximation and needs comparison with a pinned, named reference implementation and exact flags.
3. The inspected ascendant path mixes GAST with a fixed obliquity constant. A coherent mean/apparent frame decision and multi-epoch external comparison remain open.
4. The high-latitude ascendant branch candidate has not been approved and applied to the protected upstream core.
5. A reviewed longitudinal-velocity source is needed to validate retrograde stations end to end.
6. Rule profiles for yogas, doshas, strengths and vargas require source/edition traceability and qualified astrologer approval.
7. Customer-facing report content needs page-by-page human review.

## Recommended next execution sequence

### Gate A — establish reproducible reference records

- Pin the exact external ephemeris release and request flags.
- Define the coordinate frame, origin, time scale, light-time/aberration treatment and node model before requesting data.
- Capture non-personal synthetic/public reference epochs across multiple centuries and a range of latitudes.
- Retain the original response bytes, request URL/parameters, capture timestamp, software/version metadata and SHA-256 digest.
- Verify the retained bytes with the existing hash verifier before parsing or comparison.
- Do not use real customer birth data in Git, CI, public artifacts or pull-request discussions.

### Gate B — run convention-matched comparisons

- Compare raw astronomical quantities first, before deriving signs, nakshatras, padas or vargas.
- Use explicit per-quantity tolerances and units; do not use a single blanket tolerance.
- Label convention mismatch or missing source evidence REVIEW, not PASS.
- Record reference and engine values, signed and absolute difference, tolerance, provenance and result for every fixture.
- Add edge fixtures around sign, nakshatra, pada, retrograde-station and local-time boundaries.

### Gate C — separate astronomy from Jyotisha rules

- Freeze the astronomical output before testing derived classifications.
- Test D1/D9 and other varga transformations independently from ephemeris calculations.
- Version every yoga/dosha/strength rule profile with source and edition.
- Keep interpretation statements traceable to the rule evidence and identify conflicting traditions.
- Require qualified astrologer review before customer release.

### Gate D — controlled integration

- Keep the engine-validation branch isolated until its own checks and human reviews are complete.
- Integrate only a small, reviewed adapter into the product branch after the calculation profile is approved.
- Add server-side validation, privacy controls and access restrictions before accepting personal birth details.
- Do not enable paid report generation or live Kundli claims until the end-to-end release gate passes.

## Status vocabulary

- **Implemented:** code or validator exists.
- **Tested:** an automated test passed for its defined behaviour.
- **Reference-verified:** output was compared with retained, independently sourced data under matching conventions and within declared tolerances.
- **Astrologer-approved:** the relevant Jyotisha rule or interpretation has been reviewed by a qualified human.
- **Customer-release-ready:** all applicable technical, privacy, operational and human gates are satisfied.

These statuses are not interchangeable. In particular, **Tested** does not mean **Reference-verified**.
