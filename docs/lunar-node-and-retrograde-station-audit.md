# Lunar node model and retrograde station validation

## Lunar node model is a declared convention

The core currently computes a mean lunar node using a polynomial approximation and defines Ketu as Rahu + 180°. That is a distinct model from the osculating (often called "true") node of the instantaneous lunar orbit. Swiss Ephemeris explicitly distinguishes mean and osculating node calculations and explains that the true/osculating node has monthly oscillations; the mean node is a smoothed quantity.

Consequences:
- Do not call the current mean-node output a true node.
- Do not treat a mean-vs-true difference as an engine error.
- Compare a mean-node engine only to an independently generated mean-node reference with matching epoch, frame and time scale.
- Compare an osculating-node engine only to an osculating-node reference with matching ephemeris and flags.
- Ketu = Rahu + 180° is an explicit convention and is validated separately.

Official references:
- https://www.astro.com/swisseph/swisseph3.htm (Appendix H, lunar nodes; mean vs osculating definitions)
- https://www.astro.com/swisseph-download/doc/swisseph.pdf (sections 2.2.1–2.2.2)
- https://www.astro.com/ftp/swisseph/doc/swephprg.2.10.pdf (swe_nod_aps method flags)

The website branch adds `tools/lunar-node-reference-evidence.cjs`. It requires a declared node model, provider/version, frame, time scale and source-backed reference records. It checks wrap-safe Rahu/Ketu longitude differences and antipodal consistency. It intentionally does not decide which node convention astrology should select.

## Retrograde and station validation

A retrograde station is a zero crossing in apparent geocentric longitudinal speed under a declared frame and time scale. A robust validation sample needs observations before, near and after the station. The near-station sample should have a speed close to zero; samples on either side should show a direction reversal.

The website branch adds `tools/retrograde-station-evidence.cjs`. It compares engine speed to reference speed and requires a three-sample station bracket. It records a wrap-safe finite-difference trend as a diagnostic, but does not claim to determine a precision station instant from sparse samples.

Required fixture metadata:
- body and UTC sample instant;
- reference and engine ecliptic longitude speed in degrees/day;
- reference provider/version, frame and time scale;
- source record and calculation ID.

## Current limits

No real independent node or station fixture data is bundled. The validators therefore remain REVIEW until such data are captured. Synthetic tests only verify validator behavior, not astronomy-engine accuracy. A station validation pass at one event does not certify all retrograde periods or the underlying ephemeris.
