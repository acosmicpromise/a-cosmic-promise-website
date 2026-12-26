# Kundli Matching & Compatibility — Specification

## Purpose
Build a transparent, tradition-aware compatibility module. The score is one traditional assessment aid, not a verdict on a relationship or marriage.

## Required birth inputs for both people
- Civil date of birth.
- Local birth time and IANA timezone.
- Birthplace coordinates (or a clearly disclosed manual location selection).
- Birth-time confidence/accuracy indicator.
- Selected ayanamsa and matching tradition.

If birth time is unknown or uncertain, explain which outputs may be unreliable. Do not silently assume noon or a default city.

## Ashtakoota (36-point framework)
Present all eight kootas with the selected rule source and maximum points:
- Varna — 1
- Vashya — 2
- Tara/Dina — 3
- Yoni — 4
- Graha Maitri — 5
- Gana — 6
- Bhakoot — 7
- Nadi — 8

Total possible score: 36. Each sub-score must be produced by a documented rule table and independently tested. Do not hand-author a score from a sample chart.

## Additional checks
- Manglik / Kuja Dosha: disclose house-counting convention and cancellation rules; show both charts side by side.
- Nadi and Bhakoot considerations: explain traditional exceptions and rule variants.
- Moon sign and Nakshatra comparison.
- Optional deeper factors only when supported by the selected tradition and verified implementation.

## UX
- Two-person comparison with separate birth details.
- Clear consent/privacy explanation before storing or transmitting birth data.
- Side-by-side charts and comparison summary.
- Eight expandable Koota rows showing score, maximum, rationale and source.
- Overall score shown with context, not as a pass/fail label.
- Distinguish “not calculated” from zero.
- Allow report export only after calculation and data provenance are available.
- Mobile-first layout and accessible table alternative.

## Interpretation safeguards
- No deterministic claims about divorce, death, infertility, illness, or relationship success.
- Do not recommend rejecting a partner solely on a numerical score or dosha label.
- Explain that compatibility, communication, values, consent and shared expectations cannot be reduced to a horoscope score.
- Clearly label tradition-specific interpretations and disagreements.
- Avoid stigmatizing language such as “bad match”; use neutral descriptions and contextual explanations.

## Validation and release gates
- Verify all eight Koota mappings, weights, tie cases and edge cases against a named reference.
- Test both birth charts and unknown-time cases.
- Validate Manglik counting and cancellation rules independently.
- Compare a set of independently calculated reference pairs.
- Do not activate production until score totals, component explanations and provenance are reproducible.
