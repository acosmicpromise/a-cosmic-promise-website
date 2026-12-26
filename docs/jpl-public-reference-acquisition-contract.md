# JPL public reference acquisition contract

## Purpose

Define a reproducible, non-personal reference-data request before capturing any JPL Horizons values. This is a specification, not a claim that the current core and Horizons outputs are already convention-equivalent.

## Candidate Horizons vector request

For geocentric planetary state vectors, the candidate API request should explicitly set:

- `format=json`
- `COMMAND` to the Horizons target identifier
- `MAKE_EPHEM=YES`
- `EPHEM_TYPE=VECTORS`
- `CENTER=500@399` (Earth geocenter)
- `REF_PLANE=ECLIPTIC`
- `REF_SYSTEM=ICRF`
- `VEC_CORR=NONE` (geometric, no light-time/stellar-aberration correction)
- `VEC_TABLE=2` (position and velocity)
- `OUT_UNITS=AU-D`
- `TLIST` with explicit epochs and `TLIST_TYPE=JD` where the epoch scale is declared
- Explicit time-scale selection and retained full request/response

Horizons supports vector tables, explicit reference planes, coordinate centres, and correction modes. These options must not be left to defaults. See the official API and manual: https://ssd-api.jpl.nasa.gov/doc/horizons.html and https://ssd.jpl.nasa.gov/horizons/manual.html.

## Compatibility is not yet established

The current core wrapper documents:
- Sun: apparent geocentric ecliptic longitude only (`sunTropicalElongation`).
- Moon: geocentric ecliptic longitude/latitude (`moonTropicalEcliptic`).
- Other planets: geocentric ecliptic longitude/latitude from `GeoVector(body,date,false)` followed by `Ecliptic`.
- Dates are passed as JavaScript `Date` values.

Those API descriptions alone do not establish that the core uses the same reference epoch, ecliptic plane, time argument, or correction convention as the proposed Horizons vector request. In particular, apparent Sun longitude is not automatically comparable to a geometric vector result. Do not populate a fixture pack or run an accuracy verdict until the astronomy-engine coordinate transformations and time argument have been independently confirmed.

The Sun wrapper does not return ecliptic latitude. The sample generator therefore emits `null` for Sun latitude rather than inventing zero. The current two-coordinate comparison bridge will withhold a full Sun comparison. This is intentional.

## Required evidence before comparison

1. Freeze the exact core package version and dependency lock.
2. Confirm from the astronomy-engine documentation/source the epoch/frame and time-scale semantics of each core output.
3. Select Horizons settings that exactly match those semantics, or implement and independently test an explicit frame/time conversion.
4. Capture the full Horizons request, raw response, retrieval timestamp and SHA-256 digest of the raw bytes.
5. Record target IDs, centre, plane, frame, time scale, correction mode, units and parser version.
6. Parse a small public-only epoch set, validate the schema, and run one-to-one sample comparison.
7. Keep Sun longitude-only validation separate unless a like-for-like reference quantity is available.

## Acceptance

- Unknown or mismatched conventions: REVIEW, no numerical verdict.
- Missing output dimension: REVIEW, no fabricated value.
- Numerical difference beyond the configured tolerance: FAIL.
- A successful synthetic test validates code paths only; it is not an accuracy certification.

No customer names, birth dates, times, coordinates, chart data or report contents belong in this dataset.
