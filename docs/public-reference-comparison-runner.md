# Public reference comparison runner

This runner connects the public fixture schema, the public-epoch Tattva Astro Core sample generator and the planetary-position evidence validator in one deterministic pipeline.

## Programmatic use

`runPublicReferenceComparison({ pack, core })` validates the pack first, generates one core sample per public fixture, then compares the exact body/time pairs. Numerical comparison is withheld when pack validation fails or engine samples are not a one-to-one match.

## File-based use

`runPublicReferenceComparisonFiles({ inputPath, corePath, outputPath })` reads a public fixture JSON file and a built core module path. Output is optional and is written with restrictive file mode. Supply only public non-identifying fixture packs. Never pass private birth inputs, client charts or report data.

## Scope and caveat

The runner does not retrieve JPL data or prove convention equivalence. It compares only after the pack's declared frame, equinox, time scale, center and correction mode have been structurally validated; the caller must still confirm these conventions genuinely match the core output. Synthetic tests prove pipeline wiring only, not astronomical accuracy. No real reference values are included.
