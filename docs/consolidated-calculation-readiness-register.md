# Consolidated calculation-readiness register

Updated: 27 December 2026
Repository: `acosmicpromise/a-cosmic-promise-website`
Branch: `astro-engine-validation-fix`

## Executive disposition

**Overall: VALIDATION ONLY — NOT CUSTOMER RELEASE READY.**

The branch contains structural and provenance validators plus a byte-level SHA-256 verifier for retained raw reference responses. The verifier and its regression tests are in the full repository test suite. A successful synthetic test means a validator behaves as coded; it does not prove the underlying astronomy or astrology calculation is correct. Independent, convention-matched reference fixtures and qualified human review are still missing.

## Workstream register

| Workstream | Current evidence | Disposition |
|---|---|---|
| Birth civil date/time and IANA zone | Private runner rejects invalid, nonexistent and ambiguous local wall times | Structural gate present; independent source verification pending |
| Planetary longitude | JPL Horizons reference validator, strict fixture schema, raw-response SHA-256 verifier and multi-epoch fixture specification | No captured reference fixture set; REVIEW. Byte-level verification is available once exact lawful source bytes are supplied. |
| Sidereal time | USNO/SOFA-style reference validator and fixture matrix | No captured reference fixture set; REVIEW |
| Ayanamsa | Source audit identifies linear approximation in core | OPEN; exact Lahiri definition/model must be agreed and compared |
| Ascendant | Independent plane-intersection and branch-correction tests; source audit finds GAST paired with fixed 23.4393° obliquity | Algebraic geometry checks pass; coherent sidereal-time/obliquity frame choice, high-latitude core review and independent reference comparison OPEN |
| D1/D9 consistency | Cross-chart internal consistency validator | Internal consistency only; not an independent accuracy certificate |
| D3/D7/D9/D10/D12 | Rule-level helpers and tests | Synthetic rule tests passed; independent chart fixtures pending |
| Other vargas | No verified full implementation/fixture set for all divisions | NOT VALIDATED; do not infer support |
| Vimshottari Dasha | Hierarchy and independent timeline evidence validators | Structural tests passed; external reference comparison pending |
| Lunar nodes | Explicit mean-vs-osculating model validator | Synthetic tests passed; model-matched external records pending |
| Retrograde stations | Three-sample station evidence validator | Structural tests present; independent station fixtures and core speed output interface still missing |
| Yogas | Five narrow sign/house pattern checks | Rule-profile review required; not comprehensive classical adjudication |
| Shadbala | Simplified proxies identified in source | Must not be presented as full classical Shadbala |
| Doshas | Sade Sati sign-window and Manglik house rules | Selected conventions only; exception/mitigation profiles incomplete |
| Claim contradictions | Evidence-backed explicit contradiction register | Structural gate present; requires astrologer-reviewed claims |
| PDF/report renderer | Logo and fixture PDF pipeline previously passed | Renderer test pass is not report content approval; fixture PDFs not for customers |

## Critical blockers

1. **No independent reference dataset:** no real, authenticated, convention-matched fixture pack has been captured for planetary positions, sidereal time, D9, Dasha, nodes or stations.
2. **Ayanamsa definition:** the core's current linear approximation must be compared to a pinned, explicitly named Lahiri/Chitra Paksha model before any claim of precision.
3. **Ascendant reference frame:** the inspected core calls Astronomy Engine's GAST while the Ascendant formula uses a fixed 23.4393° obliquity. The mean/apparent equinox and date-dependent obliquity convention must be made coherent and checked against independent multi-epoch fixtures.
4. **Ascendant branch:** the high-latitude branch candidate needs core maintainer review and independent reference comparisons.
5. **Retrograde velocity:** core adapter currently exposes positions, not longitudinal speed. The station validator cannot be fully connected until the core has a reviewed velocity source.
6. **Rule profile:** yoga, dosha, strength and divisional chart conventions need a versioned source/edition and astrologer approval.
7. **Human review:** a qualified astrologer must inspect the actual report, including every page, before release.
8. **Owner release approval:** a separate explicit owner decision is required after all preceding gates pass.

## Safe next-stage sequence

1. Finish and verify all current CI runs; repair failures without broadening scope.
2. Use the strict public fixture schema and byte-level digest verifier to validate each retained source response; keep private birth details out of Git, CI logs and public artifacts.
3. Capture independent records with source URL, software release, flags, frame, time scale, ayanamsa, node convention, timestamp and raw-response hash, then verify the exact retained bytes locally.
4. Run private comparison and export a redacted evidence summary; never commit raw personal data.
5. Obtain astrologer review of source-specific rules and complete PDF page-by-page review.
6. Only then request owner authorization for any production integration.

## Privacy and release rules

- Never commit birth names, dates, local times, coordinates, chart output or personal reports.
- Public CI fixtures must be synthetic or public, non-identifying reference cases.
- Do not publish existing sample PDFs; they remain test fixtures.
- Do not deploy or merge to production as part of this validation work.
- A failed or incomplete evidence gate must remain FAIL or REVIEW; no automatic PASS fallback.

## Interpretation of statuses

- **PASS:** the defined check passed against the exact supplied evidence and stated convention.
- **REVIEW:** evidence, convention, provenance or required input is incomplete.
- **FAIL:** a defined invariant or comparison failed.
- **NOT VALIDATED:** no sufficiently scoped validator/reference evidence exists.

A PASS from an internal consistency test is not equivalent to astronomical accuracy, classical-rule completeness or customer suitability.
