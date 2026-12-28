# Production Horoscope Report Quality Gate

Status: implementation contract; not a claim that production automation is complete.

## Objective
A customer horoscope must be calculated, checked, interpreted, and rendered by the website. The founder must not be required to manually inspect every chart. A report bearing the founder's signature is released only when mandatory automated checks pass.

## Pipeline
1. Validate input: ISO birth date, local wall-clock time, IANA timezone, geocoded coordinates, timezone database version, selected ayanamsa, node convention, house system, and calculation engine version.
2. Calculate: D1, planetary sidereal longitudes and signed speeds, Ascendant, houses, Nakshatra/Pada, divisional charts, aspects, dignity, combustion, Vimshottari periods, and requested strength metrics.
3. Normalize: derive Ketu as exactly opposite the selected Rahu node and preserve the node's signed longitudinal speed. Never independently label Ketu direct merely because its longitude was derived by adding 180 degrees.
4. Verify astronomy: compare Sun, Moon, planets, nodes, Ascendant and timestamps against an independently licensed/reference calculation source under identical settings. Record source, version, ayanamsa, node type, coordinates and tolerances.
5. Verify chart logic: house/sign mapping, D9 divisions, nakshatra/pada boundaries, retrograde flags, combustion thresholds, aspect targets, Dasha start/end continuity, and no impossible or missing values.
6. Interpret: attach each statement to explicit rule identifiers, tradition profile and chart factors. Distinguish classical rule, school-specific interpretation, and editorial explanation. Do not assert a yoga/dosha without all required formation and cancellation conditions.
7. Render: create customer PDF from validated structured data only. No independent calculations or hard-coded planetary labels in the PDF template.
8. Release gate: PASS releases automatically; REVIEW holds for a defined conflict or missing evidence; FAIL blocks for invalid data or violated invariants. The PDF must include calculation profile and report ID/version.

## Mandatory automated checks
- All required bodies exist exactly once; no duplicate grahas.
- Longitude is finite and normalized to [0, 360).
- Signed speed is finite when the engine provides it; retrograde status is derived from signed speed, not hand-authored labels.
- For an exactly opposite node pair, angular separation is 180 degrees within numerical tolerance and their longitudinal speeds have the same sign. If the selected true-node method computes a non-exact Ketu independently, validate against that method's documented rule instead.
- Sign, degree, nakshatra and pada agree with the normalized longitude and configured boundary convention.
- Ascendant and house mapping agree with the selected house system.
- D9 sign agrees with the documented Navamsa division.
- Aspect targets agree with the selected aspect profile; Rahu/Ketu aspects remain off unless explicitly selected.
- Dasha periods are ordered, contiguous within tolerance, and their balance at birth is non-negative and bounded by the Mahadasha length.
- Independent source comparison is within per-body and Ascendant tolerances; any mismatch is held, never silently rounded into a pass.
- The PDF data snapshot hash matches the validated calculation payload.

## Release statuses
- PASS: all mandatory checks pass and independent comparison is within configured tolerances.
- REVIEW: incomplete source, birth-time uncertainty, tradition-dependent rule, or non-critical discrepancy requiring an explicit resolution.
- FAIL: invalid input, impossible values, broken invariants, or material calculation disagreement.

## Report content contract
Every planet section explains: natural significations; functional lordship for the Ascendant; sign and house placement; dignity; motion; combustion; Nakshatra/Pada; aspects cast and received; conjunctions; relevant divisional-chart context; strengths; challenges; and Dasha activation. Unsupported fields are labelled unavailable, not guessed.

Every house section explains: house topics; sign; lord and lord placement; occupants; aspects received; relevant yogas; constructive indications; challenges; and timing triggers.

## Operational safety
- Keep birth data private; do not commit customer birth details, chart outputs, API keys, or signatures to the repository.
- Keep the validation branch isolated from production. Do not deploy or merge without explicit approval and successful end-to-end checks.
- Do not attach the founder's signature to a report with REVIEW or FAIL status.
- A polished PDF is not evidence of calculation correctness.
