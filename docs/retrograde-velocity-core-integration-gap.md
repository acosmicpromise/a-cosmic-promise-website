# Retrograde velocity integration gap

Source audit of `Tattvasphere/tattva-astro-core` main confirms that `src/ephemeris/engine.ts` exposes tropical ecliptic longitude and latitude for planets but no longitudinal speed. `src/kundli/planets.ts` consumes sidereal longitude only; no retrograde flag or station instant is calculated there.

The website validation branch now has a station evidence validator, but it cannot be connected to real core outputs without an explicit velocity source. Options for the protected core owner to review:
1. expose the ephemeris library's native velocity with its exact frame, correction and time-scale semantics; or
2. add a documented finite-difference derivative with controlled step sizes and wrap-safe longitude differences, validated against independent speed records.

Do not infer a planet's retrograde status from a single daily longitude difference near a station. Do not mix apparent and geometric positions, different coordinate frames, or time scales.

No changes have been made to the protected core repository. This integration item remains OPEN pending maintainer access and independent reference fixtures.
