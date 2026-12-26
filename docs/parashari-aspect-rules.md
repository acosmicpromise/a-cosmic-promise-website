# A Cosmic Promise — Parashari Aspect Rules (Prototype)

## Scope
This document defines the initial selectable Parashari graha-drishti convention for the reference-chart visualiser. It is a convention profile, not a universal claim across all Jyotisha traditions.

## Rules
- Sun, Moon, Mercury and Venus: 7th aspect.
- Mars: 4th, 7th and 8th aspects.
- Jupiter: 5th, 7th and 9th aspects.
- Saturn: 3rd, 7th and 10th aspects.
- Rahu and Ketu: excluded from the default Parashari aspect overlay. They may be offered later as an explicitly selectable tradition-specific extension.

## Reference chart mapping
Ascendant: Libra.
Whole-sign houses:
1 Libra; 2 Scorpio; 3 Sagittarius; 4 Capricorn; 5 Aquarius; 6 Pisces; 7 Aries; 8 Taurus; 9 Gemini; 10 Cancer; 11 Leo; 12 Virgo.

Reference placements:
- Sun, Mercury: Sagittarius, house 3.
- Moon: Scorpio, house 2.
- Venus, Saturn: Capricorn, house 4.
- Mars: Taurus, house 8.
- Jupiter: Cancer, house 10.
- Rahu: Capricorn, house 4.
- Ketu: Cancer, house 10.

## Derived aspects for the reference chart
- Sun in H3 aspects H9 (Gemini).
- Moon in H2 aspects H8 (Taurus).
- Mercury in H3 aspects H9 (Gemini).
- Venus in H4 aspects H10 (Cancer).
- Mars in H8 aspects H11 (Leo), H2 (Scorpio), H3 (Sagittarius).
- Jupiter in H10 aspects H2 (Scorpio), H4 (Capricorn), H6 (Pisces).
- Saturn in H4 aspects H6 (Pisces), H10 (Cancer), H1 (Libra).

## UI requirements
- Display aspecting planet, aspect number, target house and target sign.
- Distinguish planetary conjunctions from aspects.
- Tapping an aspect line or row opens a plain-language explanation.
- Offer a visible convention label: “Parashari graha drishti · whole-sign houses”.
- Keep Rahu/Ketu aspects off by default.
- Provide a textual aspect table for accessibility; do not rely on colour or spatial lines alone.
- Mark the data as reference-chart derived until engine output has been privately validated.

## Validation gate
Before release, have a qualified Jyotisha reviewer confirm the selected aspect convention and exact drishti counting implementation. Keep other traditions as separate profiles rather than silently mixing rules.
