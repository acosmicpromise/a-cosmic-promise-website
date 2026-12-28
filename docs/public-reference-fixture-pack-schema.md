# Public planetary reference fixture pack schema

The `tools/public-reference-fixture-pack.cjs` validator accepts only schema version 1 and a strict allow-list of fields for non-identifying JPL Horizons planetary-position samples.

## Required structure

```json
{
  "schemaVersion": 1,
  "datasetId": "public-epoch-2026",
  "metadata": {
    "provider": "JPL Horizons",
    "model": "JPL planetary ephemeris",
    "version": "DE441",
    "apiVersion": "1.3",
    "targetId": "499",
    "targetCenter": "Mars centre",
    "referenceFrame": "true-ecliptic-of-date",
    "referencePlane": "ECLIPTIC transformed from J2000",
    "equinox": "date",
    "timeScale": "UTC instant mapped to TDB",
    "center": "500@399",
    "correctionMode": "LT-no-stellar-aberration",
    "frameTransformation": "independently reviewed J2000-to-true-ecliptic-of-date transform",
    "timeConversion": "UTC-to-TDB conversion recorded and verified",
    "retrievedAt": "2026-12-26T00:00:00Z",
    "sourceUrl": "https://ssd.jpl.nasa.gov/api/horizons.api",
    "rawResponseSha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
  },
  "fixtures": [
    {
      "id": "mars-epoch-2026",
      "body": "Mars",
      "utc": "2026-01-01T00:00:00Z",
      "targetId": "499",
      "targetCenter": "Mars centre",
      "referenceLongitudeDeg": 120.1,
      "referenceLatitudeDeg": 1.2,
      "referenceFrame": "true-ecliptic-of-date",
      "referencePlane": "ECLIPTIC transformed from J2000",
      "equinox": "date",
      "timeScale": "UTC instant mapped to TDB",
      "center": "500@399",
      "correctionMode": "LT-no-stellar-aberration",
      "frameTransformation": "independently reviewed J2000-to-true-ecliptic-of-date transform",
      "timeConversion": "UTC-to-TDB conversion recorded and verified",
      "sourceUrl": "https://ssd.jpl.nasa.gov/api/horizons.api",
      "retrievedAt": "2026-12-26T00:00:00Z",
      "rawResponseSha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    }
  ]
}
```

The numerical values and digest above are illustrative placeholders, not measured ephemeris data. Replace them only with values obtained from a lawful, independently captured source response; calculate the digest from the exact retained response bytes.

## Validation

```sh
node --test tools/public-reference-fixture-pack.test.cjs tools/verify-public-reference-fixture-hashes.test.cjs
```

The validator rejects unknown fields rather than attempting to guess whether a field is personal. It checks neutral IDs, allowed bodies, UTC timestamp syntax, numeric ranges, HTTPS source URLs, convention consistency and SHA-256 format.

This is not a complete privacy scanner or source-authentication system. It cannot detect personal information embedded in source files, commit history, URL query strings, external attachments or other repository files. Structural validation does not verify that a digest matches a source response or that the reported ephemeris values are accurate. Review the entire fixture and licensing before committing it.

## Verify retained raw response bytes

Use `tools/verify-public-reference-fixture-hashes.cjs` as a separate byte-level check after structural validation. Supply the exact unmodified response bytes as a `Buffer` or `Uint8Array`, keyed by the matching fixture ID. The verifier fails closed for missing captures, extra IDs, duplicate fixture IDs, malformed digests, non-byte values and mismatches. A matching SHA-256 proves only byte-for-byte agreement with the declared digest; it does not authenticate the provider, establish that the capture belongs to the stated target/epoch, validate parsing or coordinate transformations, or prove astronomical accuracy.

Example:

```js
const fs = require('node:fs');
const { validatePublicReferenceFixturePack } = require('./tools/public-reference-fixture-pack.cjs');
const { verifyPublicReferenceFixtureHashes } = require('./tools/verify-public-reference-fixture-hashes.cjs');

const pack = JSON.parse(fs.readFileSync('public-fixtures.json', 'utf8'));
const structural = validatePublicReferenceFixturePack(pack);
if (structural.status !== 'PASS') throw new Error(structural.issues.join('\\n'));
const digests = verifyPublicReferenceFixtureHashes(pack, {
  'mars-epoch-2026': fs.readFileSync('/secure/reference-captures/mars-epoch-2026.txt')
});
if (digests.status !== 'PASS') throw new Error(digests.issues.join('\\n'));
```

Keep raw captures outside the repository unless their public status, licensing and provenance have been reviewed. Do not place customer birth inputs, chart outputs, credentials or private source captures in GitHub or CI artifacts.

Private customer/birth-chart inputs and derived reports are outside this schema and must remain outside the repository. This validator is not connected to the customer report or release workflow and does not make reports release-eligible.
