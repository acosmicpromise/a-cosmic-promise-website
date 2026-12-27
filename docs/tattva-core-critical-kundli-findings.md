# Tattva Astro Core — Critical Kundli Findings

Date: 27 December 2026
Status: one earlier D9 concern withdrawn after algebraic verification; Ascendant branch proposal remains unverified. The connected GitHub integration does not have permission to create a branch or modify Tattva Astro Core, so its `main` branch has not been changed.

## Finding 1 — D9 Navamsa sign mapping (withdrawn)

The earlier claim that the core's global 3°20′ segment index modulo 12 was incorrect for fixed and dual signs was wrong.

The global formula

```ts
Math.floor(normalizedSiderealLongitude / (30 / 9)) % 12
```

is algebraically equivalent to the Parashari sign-start rule. Every 30° Rashi contains nine equal Navamsas; the global sequence therefore starts movable signs from themselves, fixed signs from the ninth sign, and dual signs from the fifth sign. No D9 sign-mapping defect is established by this formula.

The website branch keeps an explicit modality-based implementation in `tools/parashari-navamsa-validation.cjs` because it makes the rule transparent and testable. Its tests cover all 108 segments, exact boundaries, epsilon stability and zodiac wrap. The private Kundli runner independently recomputes D9 signs from each engine longitude and checks grahas and Lagna.

**Release interpretation:** these checks validate the mapping invariant only. They do not independently certify planetary longitudes, ayanamsa, the upstream D9 longitude reconstruction, or a complete customer chart. Independent convention-matched reference fixtures remain required.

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

These findings are from direct inspection of the public `main` source files `src/kundli/planets.ts` and `src/kundli/astronomy.ts`, not from a production customer chart. The website validation branch contains independent mathematical tests for the Parashari mapping and Ascendant geometry, but those tests do not change the installed core package. The D9 mapping concern described in earlier versions of this document is withdrawn; high-latitude Ascendant branch behavior remains a review item pending a full convention and independent-reference review.

The attempted isolated branch creation in the core repository was denied by GitHub permissions (HTTP 403). No write was made to that repository.
