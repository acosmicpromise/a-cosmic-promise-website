# Public engine sample generator

`tools/public-engine-sample-generator.cjs` turns public, non-identifying fixture timestamps into samples using the built Tattva Astro Core package. It calls the documented public exports `sunTropicalElongation`, `moonTropicalEcliptic`, `planetTropicalEcliptic` and `Body`. It does not accept birth details or customer data.

## Execution

The validation workflow builds the checked-out core package first, then loads `./astro-core/dist/index.js`, generates samples for the fixture pack and passes them to `comparePublicReferencePack`.

## Convention boundary

Core exports document tropical geocentric ecliptic positions, with the Sun documented as apparent geocentric ecliptic longitude. The adapter does not convert to sidereal coordinates, choose an ayanamsa, or alter reference values. Before numerical comparison, the JPL fixture's frame, equinox, time scale, center and correction mode must match the engine output. The generator itself does not certify those conventions or authenticate the JPL response. It emits the raw core position fields for an explicit, public epoch only.

No real reference dataset is bundled. Synthetic tests validate wiring and input handling, not astronomical accuracy. This remains validation-only and is not a customer-report release gate.
