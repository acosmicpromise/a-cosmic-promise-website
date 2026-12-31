# Horizons VEC_TABLE=2 single-epoch CSV row parser

JPL documents `VEC_TABLE=2` as the Cartesian state vector `x,y,z,Vx,Vy,Vz`. With CSV output enabled, the row includes Julian date and calendar date before those six values. For the existing `OUT_UNITS=AU-D` candidate request, positions are AU and velocities AU/day. See the official [Horizons API documentation](https://ssd-api.jpl.nasa.gov/doc/horizons.html) and [Horizons manual](https://ssd.jpl.nasa.gov/horizons/manual.html).

`tools/parse-horizons-vector-csv.cjs` deliberately handles only a single-epoch capture:
- requires explicit expected target and centre IDs;
- extracts numeric target and centre IDs from the report header and compares them;
- requires exactly one data row;
- accepts the eight documented fields and an optional trailing empty CSV field;
- requires a finite Julian date and six finite vector components;
- optionally checks the returned Julian date against a caller-supplied expected Julian date within 1e-8 day;
- returns position and velocity with units made explicit.

## Important restrictions

This is not yet connected to the comparison runner. It does not transform the JPL coordinates into the engine's true ecliptic-of-date frame or establish whether the chosen light-time convention is scientifically equivalent. Do not feed parsed values into a planetary accuracy comparison until those independent transformations and capture-record bindings have been reviewed.

All tests are synthetic parser tests, not real astronomical observations. A passing parser result is not an accuracy certification.
