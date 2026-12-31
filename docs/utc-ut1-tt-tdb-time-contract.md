# UTC, UT1, TT and TDB conversion contract

## Decision: time-scale equivalence remains REVIEW

A civil birth timestamp supplied as UTC is not automatically a TDB epoch. The comparison pipeline must preserve the instant and explicitly identify the time scale used at every boundary.

## Existing Astronomy Engine behavior

The Astronomy Engine 2.1.19 `AstroTime` documentation describes:
- `ut` as UT1/UTC days since J2000, with UT1 approximated as UTC;
- `tt` as Terrestrial Time days since J2000, derived from UT using the Espenak–Meeus Delta-T model;
- `Date` input as the library's UTC-based time input.

The package documentation and source describe TT and UT as separate fields. This is not a native UTC-to-TDB converter. Do not label the engine's `tt` property as TDB.

References:
- https://github.com/cosinekitty/astronomy/blob/v2.1.19/source/js/astronomy.ts
- https://github.com/cosinekitty/astronomy/blob/v2.1.19/source/js/README.md
- https://ssd-api.jpl.nasa.gov/doc/horizons.html

## Required distinctions

- **UTC**: civil time supplied by the user and represented by an ISO timestamp.
- **UT1**: Earth-rotation time; it differs from UTC by DUT1 and is determined from Earth-orientation observations.
- **TAI**: continuous atomic time related to UTC by the applicable leap-second table.
- **TT**: Terrestrial Time, defined as TAI + 32.184 seconds.
- **TDB**: Barycentric Dynamical Time, which differs from TT by a small periodic relativistic term. It is not obtained by adding Delta-T to UTC.

The following are separate transformations and must not be collapsed into a single free-text label:
1. UTC → UT1 using a dated IERS Earth-orientation value (DUT1), when UT1 is required.
2. UTC → TAI using the applicable UTC/TAI leap-second table.
3. TAI → TT by adding exactly 32.184 seconds.
4. TT → TDB using a documented and version-pinned relativistic time transformation, with its stated assumptions.

## Implication for this repository

The current Astronomy Engine interface accepts a UTC Date and internally derives TT using its own Delta-T model while approximating UT1 as UTC. A Horizons request using `TIME_TYPE=TDB` requires a TDB Julian date for the exact same physical instant. It is incorrect to derive that TDB value by simply applying the engine's Delta-T polynomial.

For an initial reproducible comparison, choose and document one canonical conversion implementation (for example, a pinned ERFA/SOFA-compatible implementation with recorded leap-second and time-scale data). Record:
- original UTC ISO timestamp;
- conversion library and exact version;
- leap-second table version/source;
- IERS DUT1 source and date, if UT1 is needed;
- TT Julian date;
- TDB Julian date;
- algorithm and options for TT↔TDB;
- numeric precision and rounding policy.

The Horizons capture record should eventually bind the exact TLIST value and `TIME_TYPE=TDB` to this conversion output. The current free-text `timeConversionMethod` field is not sufficient evidence and does not verify any of these values.

## Required regression tests

Before using the converter:
- test multiple epochs across the supported historical date range, including dates around leap-second changes;
- compare UTC→TAI→TT values with an independent trusted implementation;
- compare TT→TDB values with an independent trusted implementation;
- verify round trips within a documented tolerance;
- test invalid UTC strings and out-of-range dates;
- retain source/version identifiers and expected reference values for every test.

Do not hardcode a constant TT−UTC offset for all historical dates. Do not silently extrapolate a leap-second or DUT1 table beyond its published range.

## Current status

- Engine UTC Date input behavior: documented by Astronomy Engine.
- Engine UT1 approximation: documented by Astronomy Engine.
- Engine Delta-T-based TT: documented by Astronomy Engine.
- Engine-native TDB conversion: not established.
- Version-pinned UTC→TAI→TT→TDB converter in this project: not implemented.
- IERS DUT1 integration: not implemented.
- JPL TDB epoch equivalence to engine input: not proven.
- Numerical planetary comparison: remains REVIEW.

No real reference capture or astronomy accuracy certification is claimed by this document.
