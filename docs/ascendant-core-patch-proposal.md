# Proposed Tattva Astro Core Ascendant branch correction

Status: proposal only; not applied to the core repository.

## Defect

`src/kundli/astronomy.ts::lagnaLongitude` computes:

```ts
const y = Math.cos(lstRad);
const x = -Math.sin(lstRad) * Math.cos(oblRad) - Math.tan(latRad) * Math.sin(oblRad);
const ascRad = Math.atan2(y, x);
return norm360((ascRad * 180) / Math.PI);
```

The `atan2` result identifies one of two antipodal intersections. The current implementation does not explicitly enforce the eastern-horizon branch. The website validation harness found a 180° discrepancy against an independently constructed ecliptic/horizon plane intersection at latitude 80° and LST 210°.

## Candidate implementation

The eastward projection of the analytic intersection has the sign of:

```ts
const eastProjection =
  Math.cos(latRad) * Math.cos(oblRad) +
  Math.sin(latRad) * Math.sin(oblRad) * Math.sin(lstRad);
```

A candidate branch-aware implementation is:

```ts
export function lagnaLongitude(lstDeg: number, latitude: number): number {
  const obliquity = 23.4393;
  if (!Number.isFinite(lstDeg) || !Number.isFinite(latitude) ||
      latitude <= -90 || latitude >= 90) {
    throw new RangeError('LST and latitude must be finite; latitude must be between -90 and 90 degrees.');
  }

  const latRad = latitude * Math.PI / 180;
  const oblRad = obliquity * Math.PI / 180;
  const lstRad = norm360(lstDeg) * Math.PI / 180;

  const y = Math.cos(lstRad);
  const x = -Math.sin(lstRad) * Math.cos(oblRad) -
    Math.tan(latRad) * Math.sin(oblRad);
  let ascDeg = Math.atan2(y, x) * 180 / Math.PI;

  const eastProjection =
    Math.cos(latRad) * Math.cos(oblRad) +
    Math.sin(latRad) * Math.sin(oblRad) * Math.sin(lstRad);

  if (Math.abs(eastProjection) < 1e-10) {
    throw new RangeError('Ascendant branch is singular at this LST/latitude.');
  }
  if (eastProjection < 0) ascDeg += 180;

  return norm360(ascDeg);
}
```

## Required review before applying

1. Confirm the core's intended convention for the eastern horizon and ensure the sign convention for east-positive longitude and LST is unchanged.
2. Decide how a branch-singular configuration should be represented. Throwing is only a candidate; a typed result may be preferable to avoid breaking callers.
3. Add unit tests for ordinary and extreme latitudes, both hemispheres, normalization, and the singular boundary.
4. Compare against a pinned independent astronomy implementation configured with matching time scale, sidereal-time convention, obliquity/nutation settings and coordinate frame.
5. Review any downstream assumptions in D1/D9, house placement and chart serialization.

## Evidence and limitations

The website validation harness now contains a 3D plane-intersection implementation and a branch-corrected analytic implementation. The corrected form agrees with the geometric helper across the tested latitude/LST grid, including high latitudes. CI runs for the branch-corrected helper and expanded tests passed.

This agreement checks the algebra and branch convention within the same idealized spherical geometry. It does not independently certify the astronomical inputs, the chosen traditional Ascendant convention, or the full core engine. The fixed 23.4393° obliquity, sidereal-time computation, time conversion and ayanamsa remain separate validation concerns.

No source change has been made to `Tattvasphere/tattva-astro-core`. The connected GitHub integration previously returned HTTP 403 when asked to create a branch there. This proposal is staged in the website validation repository for review and transfer by an authorized core maintainer.
