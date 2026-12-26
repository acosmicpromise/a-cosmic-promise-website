# Navamsa (D9) calculation audit

The current core's `navamsaIndex` maps sidereal longitude into 108 equal 3° segments and returns the segment index modulo 12. The D9 longitude reconstruction preserves the position within each 3° segment and expands it across a 30° sign.

The website validation branch now includes:
- `tools/navamsa-reference-evidence.cjs`
- `tools/navamsa-reference-evidence.test.cjs`

The evidence gate requires an explicitly named Parashari scheme, named ayanamsa/model, independent source/version, source-record reference and calculation ID. It checks the expected D9 sign from the supplied sidereal longitude against both the engine and independent reference.

## Limits

- The test suite proves deterministic mapping behavior, not astronomical input accuracy.
- It does not validate every divisional chart (D2, D3, D4, D7, D10, D12, D16, D20, D24, D27, D30, D40, D45 or D60).
- Alternative varga traditions and odd/even sign rules must not be silently mixed.
- No independent D9 fixture set has yet been captured; missing fixtures remain REVIEW.

## Reference-method warning

Swiss Ephemeris documentation describes multiple ayanamsha definitions and notes that long-period precision depends on how precession and the ecliptic reference plane are treated. Therefore, the reference profile must record the exact sidereal mode and ecliptic/equinox convention, not merely the label "Lahiri".
