# Panchang & Daily Muhurta Module — Specification

## Objective
Create a location-aware daily Panchang for A Cosmic Promise. The module must distinguish astronomical/calendar calculations from interpretive guidance and must never present guessed times as calculated results.

## Required inputs
- Calendar date.
- Geographic latitude and longitude.
- IANA timezone.
- Sunrise/sunset calculation convention and elevation/refraction assumptions.
- Ayanamsa and sidereal convention for lunar longitude and Nakshatra.
- Selected Panchang tradition where variants exist.

## Core daily elements
- Vara (weekday).
- Tithi, including paksha and end time.
- Nakshatra and pada, including end time.
- Yoga and end time.
- Karana and end time.
- Sunrise and sunset.
- Moonrise and moonset when supported.

## Muhurta / inauspicious intervals
- Rahu Kalam.
- Yamagandam.
- Gulika Kalam.
- Durmuhurta and Varjyam only when the selected rule set and required source data are implemented and validated.
- Abhijit Muhurta only with documented sunrise/sunset convention and weekday exclusions where applicable.

## Calculation architecture
1. Use a verified ephemeris/astronomy provider or the validated in-house engine for Sun/Moon positions.
2. Derive Tithi from elongation of Moon from Sun, with explicit boundary handling.
3. Derive Nakshatra/Pada from sidereal lunar longitude using the selected ayanamsa.
4. Derive Yoga from the sum of sidereal solar and lunar longitudes, documenting the convention.
5. Derive Karana from half-tithi segments, including fixed karanas at month boundaries.
6. Compute sunrise/sunset for the exact coordinates and date, with explicit timezone conversion.
7. Compute Rahu Kalam/Yamagandam/Gulika from local weekday and sunrise-to-sunset division, documenting the chosen convention.
8. Validate against at least two trusted Panchang references for multiple dates and locations, including a date near a tithi/Nakshatra transition.

## UX
- Date and place selector.
- Today / previous / next day navigation.
- Location permission optional; manual place/coordinates fallback.
- Prominent sunrise/sunset.
- Five-limb Panchang cards: Tithi, Vara, Nakshatra, Yoga, Karana.
- Each time-sensitive limb displays its end time and timezone.
- Expandable Muhurta panel.
- Show source, calculation timestamp, ayanamsa and convention.
- Clear “Not calculated” state until verified output exists.
- Mobile-first, screen-reader-friendly list/table alternative.

## Safety and trust
- Do not label a time as universally auspicious or inauspicious; traditions differ.
- Avoid implying that Panchang determines medical, legal or financial outcomes.
- Do not silently substitute Bengaluru coordinates or any default city for the user's chosen location.
- Do not use fixed daily times; sunrise-based intervals vary by date and place.

## Release gate
No production activation until date/location/timezone handling, transition boundaries, sunrise/sunset and weekday-based interval calculations pass reference comparisons.
