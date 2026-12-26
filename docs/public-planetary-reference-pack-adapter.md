# Public planetary fixture comparison adapter

`tools/public-planetary-reference-pack.cjs` connects the strict public fixture-pack validator to the existing planetary-position evidence validator.

## Data flow

1. Validate the pack with the strict schema allow-list.
2. Supply engine observations separately as an array of `{ id, body, utc, longitudeDeg, latitudeDeg }`.
3. The adapter requires an exact one-to-one ID match and identical body and UTC values.
4. It maps reference and engine coordinates into the existing planetary comparison validator.
5. Structural or join errors return REVIEW; measured angular mismatches return FAIL.

Example call:

```js
const { validatePublicPlanetaryReferencePack } = require('./public-planetary-reference-pack.cjs');
const result = validatePublicPlanetaryReferencePack({
  pack: publicReferencePack,
  engineObservations: [
    { id: 'mars-epoch-2026', body: 'Mars', utc: '2026-01-01T00:00:00Z',
      longitudeDeg: measuredLongitude, latitudeDeg: measuredLatitude }
  ],
  maximumLongitudeDifferenceArcsec: 60,
  maximumLatitudeDifferenceArcsec: 60
});
```

## Important boundary

The adapter does not call the ephemeris engine or retrieve JPL Horizons data. The observations must be produced by a separately controlled harness using exactly matching body, UTC instant, frame, equinox, time scale, centre and correction mode. The current core API returns ecliptic longitude/latitude from its astronomy engine, but its frame/correction semantics must be established before a valid comparison can be claimed.

No real reference observations are bundled. The test fixture uses synthetic values only to test the adapter's wiring and failure modes. This work does not close the independent planetary accuracy gate in the consolidated readiness register.
