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
node --test tools/public-reference-fixture-pack.test.cjs
```

The validator rejects unknown fields rather than attempting to guess whether a field is personal. It checks neutral IDs, allowed bodies, UTC timestamp syntax, numeric ranges, HTTPS source URLs, convention consistency and SHA-256 format.

This is not a complete privacy scanner or source-authentication system. It cannot detect personal information embedded in source files, commit history, URL query strings, external attachments or other repository files. It does not verify that a digest matches a source response or that the reported ephemeris values are accurate. Review the entire fixture and licensing before committing it.

Private customer/birth-chart inputs and derived reports are outside this schema and must remain outside the repository. This validator is not connected to the customer report or release workflow and does not make reports release-eligible.
