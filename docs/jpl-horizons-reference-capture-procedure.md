# JPL Horizons reference capture procedure

## Purpose and status

This procedure describes how to acquire public, non-identifying ephemeris reference records for independent validation. It is an acquisition specification, not a claim that any reference observations have already been captured. No measured fixture values are supplied by this document.

Primary source: [JPL Horizons API documentation](https://ssd-api.jpl.nasa.gov/doc/horizons.html). The API documentation identifies version 1.3 (2025 June) and documents the GET endpoint, vector ephemeris parameters, reference plane, time type, centre and vector correction modes.

## Provisional request template — not yet approved for numerical comparison

**Do not use this request as a certified comparison recipe yet.** The separate `jpl-public-reference-acquisition-contract.md` records unresolved frame/time compatibility questions. In particular, the core's non-Moon planetary path uses light-time correction without stellar aberration, but its final ECT coordinates and time handling must be matched exactly. A Horizons request that returns a plausible-looking ecliptic longitude is not sufficient evidence.

The settings below are candidate capture parameters only. They support preserving reproducible raw source material; they do not authorize a numerical PASS or FAIL until the convention gate is closed.

For each target and epoch, explicitly set every relevant parameter rather than relying on server defaults:

- `format=json`
- `COMMAND`: exact target centre identifier, not an assumed barycentre
- `OBJ_DATA=YES`
- `MAKE_EPHEM=YES`
- `EPHEM_TYPE=VECTORS`
- `CENTER=500@399` (geocentric Earth centre)
- `START_TIME` and `STOP_TIME`: identical requested epoch where supported, or a narrow interval containing the epoch
- `STEP_SIZE`: explicit and recorded
- `TIME_TYPE=TDB` (candidate only; the exact mapping to the pinned engine's UTC/UT/TT model must be independently documented before comparison)
- `REF_SYSTEM=ICRF`
- `REF_PLANE=ECLIPTIC`
- `VEC_TABLE=2` (position and velocity)
- `VEC_CORR=LT` (candidate light-time-only mode; confirm exact Horizons semantics and compatibility with the pinned engine before comparison)
- `OUT_UNITS=AU-D`
- `CSV_FORMAT=YES` only if the selected API version and response parser are tested for it; otherwise retain the native JSON/text response.

The JPL API documents `REF_PLANE=ECLIPTIC` as a selectable vector reference plane and `VEC_CORR` values `NONE`, `LT`, and `LT+S`. Do not relabel a returned vector as true-ecliptic-of-date merely because the request used `REF_PLANE=ECLIPTIC`. The returned coordinate frame and equinox must be interpreted from the actual response header and the JPL manual. The conversion into the engine's comparison frame must be a separately implemented, reviewed transformation with its exact algorithm and constants recorded.

## Example request template

This is a template, not a captured response. Replace the target and epoch only after confirming the target identity and valid time span in Horizons.

```text
https://ssd.jpl.nasa.gov/api/horizons.api?format=json
&COMMAND='499'
&OBJ_DATA='YES'
&MAKE_EPHEM='YES'
&EPHEM_TYPE='VECTORS'
&CENTER='500@399'
&START_TIME='2026-01-01'
&STOP_TIME='2026-01-02'
&STEP_SIZE='1%20d'
&TIME_TYPE='TDB'
&REF_SYSTEM='ICRF'
&REF_PLANE='ECLIPTIC'
&VEC_TABLE='2'
&VEC_CORR='LT'
&OUT_UNITS='AU-D'
```

The exact request URL, exact raw response bytes, retrieval timestamp, HTTP/API version and any response error fields must be retained. Hash the raw bytes before parsing or formatting them. **Capturing bytes does not make the resulting fixture comparison-ready.**

## Target and model handling

The current core audit explicitly leaves the Horizons-to-Astronomy-Engine frame/time transformation unresolved. Keep captured data in a quarantine/review state; do not populate a fixture pack with transformed longitude/latitude or claim convention equivalence until the independent transformation is implemented and reviewed.

- Verify target identity for every body. A planet centre and its system barycentre are not interchangeable.
- Sun and Moon require separately reviewed adapters; do not assume the same target mapping or vector semantics as the planets.
- Document the planetary ephemeris solution/model returned by Horizons, including the actual response metadata. Do not assume a version from a template.
- A geocentric comparison must use the same Earth-centre convention in both systems.
- Record whether the comparison is geometric or light-time corrected. The core's planetary routines must be compared using the same physical convention or a reviewed transformation to it.
- Do not infer retrograde station accuracy from positions alone. Retain velocity components and independently validate their frame, units and time scale before deriving longitudinal rates.

## Time and frame conversion

Horizons vector tables support TDB and UT time types. Record the exact returned epoch and time scale; do not silently treat UTC calendar labels as TDB instants. Any UTC-to-TDB conversion must record the conversion method and constants/software version.

The core audit has identified a potential frame consistency question between apparent sidereal time and fixed obliquity. Do not certify Ascendant values from a planetary vector fixture. Sidereal time, obliquity, equinox/ecliptic frame, longitude, latitude and ayanamsa require their own coherent reference evidence.

A raw Horizons vector request does not by itself supply the final Vedic sidereal longitude. Preserve separate stages:
1. Raw Cartesian state vector and source response.
2. Interpreted source frame and time scale.
3. Reviewed transformation to the selected ecliptic-of-date frame.
4. Geocentric ecliptic longitude/latitude.
5. Separately specified ayanamsa and sidereal longitude.

## Retention and validation

For each public fixture:
1. Save the exact unmodified raw response bytes in a reviewed, access-controlled location.
2. Calculate SHA-256 over those exact bytes.
3. Parse the response with a versioned parser and preserve the parser version.
4. Independently review target, epoch, units, correction mode, reference frame and transformation.
5. Populate the strict fixture schema only with permitted non-identifying data.
6. Run both validators:

```sh
node --test tools/public-reference-fixture-pack.test.cjs
node --test tools/verify-public-reference-fixture-hashes.test.cjs
```

7. Keep private birth inputs and derived chart reports outside Git, CI logs and public artifacts.

A matching digest establishes byte-for-byte agreement with the supplied raw response. It does not authenticate the source provider, prove that the target/epoch was requested correctly, validate the parser or coordinate transformation, or establish astronomical accuracy. Every fixture remains REVIEW until those questions have been independently resolved. This includes fixtures whose structural schema and raw-byte digest both pass.

## Release gate

Do not mark planetary longitude, sidereal time, ayanamsa, Ascendant, nodes, stations or report calculations customer-ready merely because this capture procedure or its tests pass. Release requires real reference records, independently reviewed conventions and transformations, qualified astrologer review of the complete report, and separate owner authorization.
