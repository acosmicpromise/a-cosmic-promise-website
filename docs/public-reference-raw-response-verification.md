# Public reference fixture raw-response digest verification

The fixture comparison runner now requires exact retained raw response bytes and verifies each fixture's SHA-256 digest before it generates engine samples or performs a numerical comparison. A structurally valid pack with no raw bytes is held at REVIEW; a digest mismatch fails closed.

## In-memory runner usage

```js
const fs = require('node:fs');
const { runPublicReferenceComparison } = require('./public-reference-comparison-runner.cjs');

const pack = JSON.parse(fs.readFileSync('public-fixtures.json', 'utf8'));
const rawResponses = {
  'mars-epoch-2026': fs.readFileSync('/secure/reference-captures/mars-epoch-2026.txt')
};
const result = runPublicReferenceComparison({ pack, core, rawResponses });
if (result.status !== 'PASS') {
  throw new Error(result.issues.join('\\n'));
}
```

The raw response map is keyed by exact fixture ID. Supply the exact unmodified response bytes as a Node Buffer or Uint8Array. Do not parse, reformat, normalize line endings or otherwise alter bytes before verification.

## File runner

The file-based runner accepts the same `rawResponses` map. Capture files should remain in a reviewed secure location and be loaded by the caller; this avoids guessing filenames or silently loading untrusted files.

## Tests

```sh
node --test tools/verify-public-reference-fixture-hashes.test.cjs tools/public-reference-comparison-runner.test.cjs
```

## Limits

A matching digest establishes byte-for-byte agreement between the supplied response and the declared SHA-256. It does not authenticate the URL, prove the provider generated the response, validate parsing or target conventions, or establish astronomical accuracy. The caller remains responsible for verifying that the retained response is actually for the declared target and epoch and that the transformation into the engine comparison frame is independently reviewed. Synthetic test bytes are only pipeline tests, not astronomical observations.


## Request-to-fixture provenance record

The comparison runner also requires one capture record per fixture. Each record binds the exact Horizons request URL's target ID, centre, TLIST token, vector settings and time-type to the fixture's target, centre and UTC instant; it records the API version, retrieval timestamp, time-conversion method and response digest. The exact response bytes must independently match that digest.

Use `tools/verify-public-reference-capture-records.cjs` for this check. The record is evidence about what was requested and which bytes were retained; it is not proof that a time conversion or coordinate transformation is scientifically correct. The response header must still be inspected for the actual ephemeris solution and output conventions. No numerical comparison is allowed when the capture record is missing or inconsistent.
