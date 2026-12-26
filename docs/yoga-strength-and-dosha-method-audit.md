# Additional Kundli interpretation-module audit

Repository inspected: `Tattvasphere/tattva-astro-core`, branch `main`. This is a source-level method audit, not a claim that the algorithms are correct against every classical source.

## Yogas

The current `src/kundli/yogas.ts` implements five narrow pattern checks:
- Gajakesari: Moon and Jupiter in mutual kendras.
- Raja Yoga: a kendra lord and trikona lord occupy the same sign.
- Dhana Yoga: second- and eleventh-house lords occupy the same sign or exchange signs.
- Budhaditya: Sun and Mercury share a sign.
- Chandra-Mangala: Moon and Mars share a sign.

These are operational definitions, not complete classical yoga adjudication. They do not fully account for dignity, combustion, planetary strength, aspects, conjunction or separation thresholds, cancellation, dispositor context, or differing textual traditions. In particular, a sign-level conjunction test must not be described as a complete classical yoga analysis.

## Shadbala

The core explicitly implements simplified proxies:
- Sthana Bala uses sign-level dignity buckets rather than all positional subcomponents.
- Dig Bala uses a house-distance interpolation.
- Kala Bala uses UTC hour as a day/night proxy rather than local sunrise/sunset.
- Chesta Bala uses a binary retrograde/exaltation proxy, not actual motional strength.
- Naisargika Bala uses fixed scores.
- Drik Bala uses whole-sign aspect rules and a simplified dignity contribution.

Therefore, these outputs must be labelled **simplified strength indicators**, not full classical Shadbala or virupa calculations. Existing source comments themselves identify these simplifications.

## Sade Sati and Manglik

- Sade Sati is a three-sign test: Saturn in the 12th, 1st or 2nd sign from natal Moon. It uses sign-level transitions, not exact ingress/egress instants or a complete interpretive rule set.
- Manglik checks Mars in houses 1, 2, 4, 7, 8 or 12 from Lagna or Moon. The code comments explicitly state that benefic aspect mitigation is not applied.

## Product/report safeguards

1. Show the exact rule profile used for each yoga/dosha.
2. Distinguish "rule matched" from "classically confirmed" and avoid absolute claims.
3. For Shadbala, use the label "simplified strength indicator" unless full component calculations and reference evidence are supplied.
4. Keep missing/unsupported factors visible as NOT_ASSESSED; do not silently convert them to absent.
5. Do not publish deterministic predictions based on these narrow checks without astrologer review and source-specific approval.

## Priority for future work

A complete classical implementation needs a selected, versioned textual rule corpus and independently reviewed examples for each rule, including exceptions and cancellation. Adding more yoga names without that source basis would increase apparent coverage without improving trustworthiness.
