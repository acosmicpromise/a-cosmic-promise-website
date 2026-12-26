# Navamsa (D9) calculation audit

The current core's `navamsaIndex` maps sidereal longitude into 108 equal 3°20′ segments and returns the segment index modulo 12. The D9 longitude reconstruction preserves the position within each 3° segment and expands it across a 30° sign.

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

## Newly identified core mapping defect

A deeper rule-level audit found that the core's current `navamsaIndex` implementation simply takes the global 3° segment index modulo 12. That is not the Parashari sign-start rule for all signs. Under the commonly used Parashari sequence:
- Movable signs begin D9 from the same sign.
- Fixed signs begin D9 from the ninth sign.
- Dual signs begin D9 from the fifth sign.

The website-branch reference helper and tests have been corrected to model these three starting rules independently. This is now an explicit **core defect candidate**, not a closed validation item. The website repository has no permission to modify the separate core repository, so the defect has not been fixed in production calculation code. A protected-core owner must review and implement the correction, then rerun independent fixtures.

The prior simple "every 3° advances by one sign" test was insufficient because it reproduced the same global-index assumption as the core. It has been replaced by tests across movable, fixed and dual signs. Do not treat the earlier D9 PASS as validation of the old core mapping.

## Source basis for the Parashari rule

The rule used by the corrected validation helper is BPHS Chapter 6, verse 12: movable signs count from themselves, fixed signs from the ninth, and dual signs from the fifth. The chapter text and translation are recorded in the independent source references listed below. The core implementation must be reviewed against the chosen edition/translation before any correction is merged.

- https://storage.yandexcloud.net/j108/library/hr6fkynz/Maharishi_Parashara_-_Brihat_Parasara_Hora_Shastra_%28Vol._1%29.pdf#page=71
- https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-6
