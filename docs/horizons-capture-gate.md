# Horizons capture gate — resolved request-mode discrepancy

Updated: 31 December 2026

## Why this gate exists

Two existing acquisition documents contain different candidate correction modes:

- `docs/jpl-horizons-reference-capture-procedure.md` gives `VEC_CORR=LT` as a provisional candidate.
- `docs/jpl-public-reference-acquisition-contract.md` describes `VEC_CORR=NONE` as a candidate geometric request, then later explicitly states that NONE is incompatible with the pinned Astronomy Engine 2.1.19 non-Moon planetary path.

The exact 2.1.19 source audit in the acquisition contract resolves the core-side semantics: `GeoVector(body, date, false)` applies light-time correction and disables aberration correction. Therefore a Horizons request using `VEC_CORR=NONE` must not be used for a direct non-Moon planetary comparison.

## Safe disposition

1. Keep `VEC_CORR=NONE` captures, if any, classified as geometric reference material only. Do not compare them directly with the core's non-Moon `GeoVector(..., false)` output.
2. Treat `VEC_CORR=LT` as the closer candidate for non-Moon planets, not as an already certified match.
3. Before numerical comparison, verify the exact Horizons meaning of LT correction and its aberration treatment from the current official manual/API documentation.
4. Independently establish the Horizons-to-Astronomy-Engine true-ecliptic-of-date (ECT) frame transformation, including time-scale mapping and epoch.
5. Keep Sun and Moon under separate reference contracts. The core uses distinct calculation paths; do not apply the non-Moon planetary recipe to them.
6. Record the approved request parameters and reviewed transformation in one versioned convention profile before capturing a comparison fixture.

## Fail-closed rule

Until steps 3–4 are complete, all external numerical comparison results remain **REVIEW**. A structurally valid fixture, a matching SHA-256 digest, or a successful synthetic test does not close this gate.

## Privacy and scope

Use public, non-identifying epochs only. Do not put personal birth details or customer chart outputs in fixture files, Git history, CI logs or pull requests. This document is a decision aid; it does not supply measured ephemeris values or certify calculation accuracy.
