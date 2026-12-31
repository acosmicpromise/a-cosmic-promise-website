# Core adapter inspection — correction scope and next code changes

Updated: 31 December 2026
Branch inspected: `astro-engine-validation-fix`

## Inspection result

The website repository does not contain the Tattva Astro Core implementation. The private runner imports the package through:

```js
import { generateKundli } from '@tattvasphere/tattva-astro-core';
```

The critical findings document identifies the upstream source locations as `src/kundli/planets.ts` and `src/kundli/astronomy.ts`, but the connected repository permission did not allow modifying the upstream core. Therefore this inspection can identify integration risks and test requirements, but cannot safely patch the core package itself.

## Verified repository-side findings

### 1. The public sample generator compares tropical outputs

`tools/public-engine-sample-generator.cjs` calls:
- `sunTropicalElongation(date)`
- `moonTropicalEcliptic(date)`
- `planetTropicalEcliptic(body, date)`

These are named tropical outputs. The planetary evidence validator separately requires reference coordinates normalized to true ecliptic of date and applies a sidereal-oriented fixture profile only after a documented transformation. Do not subtract a fixed ayanamsha or relabel the sample output as sidereal without a versioned, independently reviewed transformation.

### 2. The validator's tolerance defaults are provisional

`tools/planetary-position-reference-evidence.cjs` currently defaults to 60 arcseconds for both longitude and latitude. This is a software default, not an approved product accuracy standard. It must be justified per body, epoch, reference model and output quantity before a PASS can support customer-facing precision claims.

### 3. Sun comparison is intentionally incomplete

The sample generator emits `null` for Sun latitude because the core wrapper exposes longitude only. The evidence validator preserves that missing dimension rather than fabricating a value. Keep Sun validation longitude-only until a like-for-like independent quantity is available.

### 4. Personal chart runner is a private comparison tool

`tools/private-kundli-check.mjs` imports the package and compares an engine chart with caller-supplied reference values. It enforces a private path outside the Git repository, validates local wall time, and checks D9 arithmetic. It does not acquire independent reference data and cannot certify a chart when reference fields are absent.

### 5. Validator contract has a timestamp strictness gap

The sample generator accepts only UTC timestamps ending in `Z` and checks the full timestamp shape. The evidence validator currently checks `Date.parse(f.utc)` instead. That accepts some timestamp forms with explicit offsets, so the evidence validator's accepted time representation is broader than the generator's. Before fixtures are admitted to a certified comparison set, both sides should use one explicit timestamp contract and normalize to the same UTC instant.

### 6. A source digest is recorded, not authenticated

The evidence validator checks that a raw-response SHA-256 field is present. It does not retrieve the source response, recompute the digest, or authenticate that the supplied digest belongs to the claimed response. The digest is useful provenance metadata, but presence alone is not source verification.

### 7. PASS is conditional on supplied inputs

The validator can return PASS for a complete, convention-labelled fixture set and matching engine values. Its own limitations correctly state that it does not retrieve or authenticate JPL responses and does not validate ayanamsha, Ascendant, divisional charts, houses, nakshatra boundaries or interpretation. Synthetic test fixtures therefore demonstrate validator behaviour only; they do not establish astronomical accuracy.

## Recommended upstream changes — not applied

1. In the Tattva Astro Core repository, expose a typed calculation profile and provenance object that identifies package version, time model, frame, correction convention, ayanamsha model and node convention.
2. Make the Ascendant result capable of representing singular/undefined cases rather than always returning a bare number. Review the proposed high-latitude branch correction against a trusted independent source before changing the formula.
3. Replace the fixed/linear ayanamsha approximation only through a versioned, reviewed implementation decision backed by multi-epoch reference fixtures.
4. Expose longitudinal velocity with explicit units, frame and time basis before enabling retrograde-station validation.
5. Preserve separate Sun, Moon and other-planet adapters because their calculation paths differ.
6. Keep the report engine unable to label any chart as reference-verified unless its fixture and convention gates actually passed.

## Next repository-side work

- Add tests that reject attempts to label tropical sample values as sidereal without an explicit transform/profile.
- Require a documented tolerance profile rather than treating the validator's 60-arcsecond defaults as release policy.
- Align timestamp validation across the sample generator and evidence validator.
- Distinguish digest presence from independently verified source-response integrity.
- Keep Sun latitude explicitly unavailable.
- Ensure missing external fixtures remain REVIEW.
- Keep the public website preview separate from the calculation package until upstream changes and independent reference comparisons are complete.

## Release status

**No upstream core source was changed by this inspection. No independent Horizons reference values were captured. No numerical accuracy claim is established.** The appropriate status remains validation-only.
