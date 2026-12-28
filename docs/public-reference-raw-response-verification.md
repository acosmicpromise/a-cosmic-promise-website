# Public reference fixture raw-response digest verification

The structural fixture-pack validator checks that a SHA-256 field is syntactically valid. It does not prove that the digest belongs to the source response. This companion helper verifies a declared fixture digest against the exact retained response bytes supplied by the caller.

## Usage

```js
const fs = require('node:fs');
const { verifyPublicReferenceFixtureHashes } = require('./verify-public-reference-fixture-hashes.cjs');

const pack = JSON.parse(fs.readFileSync('public-fixtures.json', 'utf8'));
const rawResponses = {
  'mars-epoch-2026': fs.readFileSync('/secure/reference-captures/mars-epoch-2026.txt')
};
const result = verifyPublicReferenceFixtureHashes(pack, rawResponses);
if (result.status !== 'PASS') {
  throw new Error(result.issues.join('\n'));
}
```

The example capture path is intentionally outside the repository. Do not commit private customer data, credentials, or unreviewed source captures. Public ephemeris captures must be retained with their provenance and licensing notes.

## Tests

```sh
node --test tools/verify-public-reference-fixture-hashes.test.cjs
```

## Limits

A matching digest establishes byte-for-byte agreement between the supplied response and the declared SHA-256. It does not authenticate the URL, prove the provider generated the response, validate parsing or target conventions, or establish astronomical accuracy. The raw response must be retained exactly as received; do not reformat it before hashing.
