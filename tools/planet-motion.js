/**
 * Node-motion normalization helpers.
 *
 * For the mean-node convention, Ketu is exactly 180 degrees from Rahu.
 * Since Ketu longitude is Rahu longitude + 180 degrees, its signed
 * longitudinal speed has the SAME sign as Rahu's speed. Do not negate it.
 *
 * This helper is not used for independently calculated true nodes unless
 * the chosen ephemeris explicitly defines Ketu as the exact opposite point.
 */
export function normalizeLongitude(degrees) {
  if (!Number.isFinite(degrees)) throw new TypeError("Longitude must be finite");
  return ((degrees % 360) + 360) % 360;
}

export function deriveOppositeNode(rahuLongitude, rahuSpeed) {
  if (!Number.isFinite(rahuSpeed)) {
    throw new TypeError("Rahu signed speed must be finite");
  }
  return {
    longitude: normalizeLongitude(rahuLongitude + 180),
    speed: rahuSpeed,
    motion: rahuSpeed < 0 ? "Retrograde" : rahuSpeed > 0 ? "Direct" : "Stationary"
  };
}

export function motionFromSignedSpeed(speed, stationaryEpsilon = 1e-8) {
  if (!Number.isFinite(speed)) throw new TypeError("Signed speed must be finite");
  if (Math.abs(speed) <= stationaryEpsilon) return "Stationary";
  return speed < 0 ? "Retrograde" : "Direct";
}
