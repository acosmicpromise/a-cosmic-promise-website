# Ephemeris comparison convention gate

This module is a fail-closed declaration gate for comparisons against the pinned Astronomy Engine 2.1.19 call paths. It does not perform coordinate transformations or numerical comparisons.

- All bodies require an explicit true ecliptic-of-date (ECT) reference frame, Earth-geocentre origin, and documented UTC-to-engine UT/TT time mapping. The convention record must carry `timeScaleMapping: UTC_TO_ENGINE_UT_TT_MODEL_DOCUMENTED`; a non-empty but ambiguous label is not sufficient.
- Sun: apparent geocentric longitude only; the wrapper has no latitude output and uses its own light-time-corrected SunPosition path.
- Moon: separate GeoMoon path and model declaration; do not label it as the planetary GeoVector light-time path.
- Other planets: geocentric position, light-time correction applied, aberration not applied (the core calls GeoVector with false).

A passing declaration does not prove that a source response or frame transformation is correct. It is not a substitute for independently verifying the Horizons request, raw response, parser, time mapping, and coordinate conversion.
