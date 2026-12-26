# Vimshottari Dasha Experience — Product & Calculation Specification

## Goal
Build a transparent Vimshottari timeline for A Cosmic Promise. The interface must display calculated periods from the validated astrology engine, not hand-authored or estimated dates.

## Required engine data
For every period, require:
- planet/lord
- level: Mahadasha, Antardasha, or Pratyantardasha
- start timestamp/date
- end timestamp/date
- source timezone and date-format convention
- calculation engine/version and ayanamsa
- parent-period identifier for nested periods

If any required date or parent relationship is absent, show “Not available” and do not derive a date by guesswork.

## Calculation and validation
1. Confirm the engine's Vimshottari balance-at-birth algorithm and Moon nakshatra/pada handling.
2. Confirm year-length convention (e.g. savana/solar or the package's explicit convention); document it.
3. Validate Mahadasha order and nominal durations against the selected reference convention.
4. Validate antardasha and pratyantardasha nesting, boundary inclusivity, rounding, and timezone display.
5. Compare at least three independently prepared reference charts, including a birth near a nakshatra boundary and a period boundary.
6. Freeze deterministic golden cases before release.

## Interface
- Scrollable Mahadasha timeline.
- Expand a Mahadasha to reveal Antardasha; expand again for Pratyantardasha.
- Current period highlighted only when the as-of timestamp falls inside verified start/end boundaries.
- Previous, current, and upcoming periods distinguished by text and icon, not colour alone.
- Show start/end dates, remaining duration, lord, and nested hierarchy.
- Beginner interpretation separated from technical calculation details.
- Date display in the birth location's timezone; allow a clear display-timezone switch.
- Accessible table/list fallback and mobile-first controls.

## Interpretation safeguards
- Period meanings are contextual, not deterministic predictions.
- Do not promise marriage, wealth, health outcomes, or exact events from a Dasha label.
- Show the selected interpretive tradition and allow practitioners to inspect the raw period sequence.
- Do not use the user's previously discussed period as a hard-coded engine test result.

## Release gate
No production activation until the engine output is validated for boundary handling, year convention, timezone, nesting, and at least three independent reference charts.
