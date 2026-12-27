# Tattva Astro Core — Critical Kundli Findings

Date: 27 December 2026
Status: confirmed source-level findings; remediation proposal only. The connected GitHub integration does not have permission to create a branch or modify Tattva Astro Core, so its `main` branch has not been changed.

## Finding 1 — D9 Navamsa sign mapping

File: `src/kundli/planets.ts`

Current implementation:

```ts
export function navamsaIndex(siderealLon: number): number {
  return Math.floor((((siderealLon % DEG360) + DEG360) % DEG360) / (RASHI_SPAN / 9)) % 12;
}
```

This treats the entire zodiac as a single repeating 12-segment sequence. It matches the Parashari Navamsa sign sequence only for movable signs. For fixed signs the Navamsa sequence begins from the ninth sign; for dual signs it begins from the fifth sign. The correct per-sign mapping is:

```ts
export function navamsaIndex(siderealLon: number): number {
  const lon = ((siderealLon % DEG360) + DEG360) % DEG360;
  const signIndex = Math.floor(lon / RASHI_SPAN);
  const withinSign = lon - signIndex * RASHI_SPAN;
  const segment = Math.min(8, Math.floor(withinSign / (RASHI_SPAN / 9)));
  const startOffset = [0, 8, 4][signIndex % 3]!;
  return (signIndex + startOffset + segment) % 12;
}
```

Required regression coverage:
- All 12 signs × all 9 Navamsa segments.
- Exact segment boundaries and epsilon values immediately below/above.
- Movable signs start from themselves, fixed signs from the ninth, dual signs from the fifth.
- Compare D9 sign for every graha and the D9 Lagna, not only the helper output.
- Confirm D1 sign and longitude remain unchanged by the D9 correction.

## Finding 2 — Ascendant rising-branch selection

File: `src/kundli/astronomy.ts`

The current analytic formula is:

```ts
const y = Math.cos(lstRad);
const x = -Math.sin(lstRad) * Math.cos(oblRad) - Math.tan(latRad) * Math.sin(oblRad);
const ascRad = Math.atan2(y, x);
```

An independent vector construction intersects the local horizon plane with the ecliptic plane, then selects the eastern intersection by requiring a positive projection onto the local east direction. At high northern latitude (e.g. latitude 80°, LST 210°), the uncorrected analytic branch selects the opposite horizon intersection, differing by 180° from the independently constructed rising point.

Candidate branch selection condition for review:

```ts
const eastProjection =
  Math.cos(latRad) * Math.cos(oblRad)
  + Math.sin(latRad) * Math.sin(oblRad) * Math.sin(lstRad);
if (Math.abs(eastProjection) < 1e-10) {
  // Return an explicit REVIEW/undefined status at the singular horizon case.
}
if (eastProjection < 0) ascDeg = norm360(ascDeg + 180);
```

Do not apply this candidate without a full sign-convention review and comparison against a trusted independent astronomical reference. The source currently returns a bare number, so representing undefined/singular polar cases may require a typed result/API change.

Required regression coverage:
- Compare the analytic result with an independent 3D plane-intersection implementation over a latitude/LST grid.
- Include ordinary latitudes, high northern/southern latitudes and near-polar cases.
- Check the rising-side eastward criterion explicitly.
- Mark singular/tangent cases REVIEW rather than fabricating a unique Ascendant.
- Confirm timezone, longitude sign convention, local sidereal time and ayanamsa are tested separately.

## Scope and release impact

These findings are from direct inspection of the public `main` source files `src/kundli/planets.ts` and `src/kundli/astronomy.ts`, not from a production customer chart. The website validation branch contains independent mathematical tests for the Parashari mapping and Ascendant geometry, but those tests do not change the installed core package. Until the core maintainer applies and validates the source corrections, D9 Navamsa and high-latitude Ascendant accuracy must remain release-blocking review items. Do not claim the core is fully certified.

The attempted isolated branch creation in the core repository was denied by GitHub permissions (HTTP 403). No write was made to that repository.
