# Strict JPL Horizons JSON response parsing

The Horizons JSON API wraps its textual report in a JSON object. The documented response contains a `signature` object (including `source` and `version`) and a textual `result`; API documentation instructs clients to check the signature version before processing the result.

## Parser contract

`tools/parse-horizons-vector-response.cjs`:

- accepts only exact raw `Buffer` or `Uint8Array` response bytes;
- computes SHA-256 before decoding or parsing;
- rejects malformed JSON, a missing or mismatched signature, a mismatched pinned API version, and a Horizons `error` field;
- retains the complete `result` string, header text, ephemeris text, and trailing text without rewriting them;
- requires exactly one `$$SOE` and one `$$EOE` marker before extracting the ephemeris section;
- extracts only a small allow-list of literal header labels; missing labels are returned as `null`, never replaced by assumptions.

The parser currently pins API version `1.3`. If JPL changes the documented version, update the pin only after reviewing the current official API documentation and adding corresponding tests.

## Run tests

```sh
node --test tools/parse-horizons-vector-response.test.cjs
```

## Important limits

This is a response-envelope and text-section parser, not a scientific vector parser. It does not infer the reference frame, time scale, aberration mode, target identity, or centre from request settings. A label absent from the returned report remains unknown. The parser does not prove that Horizons honored the request, validate a UTC-to-TDB conversion, transform coordinates into the engine's true ecliptic-of-date frame, or certify planetary accuracy.

All tests use synthetic response text. They are parser tests only, not captured astronomical observations. Retain the original response bytes and their digest alongside each capture record.
