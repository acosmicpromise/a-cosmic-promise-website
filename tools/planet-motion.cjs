/**
 * Mean-node normalization. Mean Ketu is exactly 180° from Rahu and has the
 * same signed longitudinal speed. Keep this separate from true-node modes.
 */
function normalizeLongitude(degrees) {
  if (!Number.isFinite(degrees)) throw new TypeError("Longitude must be finite");
  return ((degrees % 360) + 360) % 360;
}
function deriveOppositeNode(rahuLongitude, rahuSpeed) {
  if (!Number.isFinite(rahuSpeed)) throw new TypeError("Rahu signed speed must be finite");
  return {
    longitude: normalizeLongitude(rahuLongitude + 180),
    speed: rahuSpeed,
    motion: motionFromSignedSpeed(rahuSpeed)
  };
}
function motionFromSignedSpeed(speed, stationaryEpsilon = 1e-8) {
  if (!Number.isFinite(speed)) throw new TypeError("Signed speed must be finite");
  if (Math.abs(speed) <= stationaryEpsilon) return "Stationary";
  return speed < 0 ? "Retrograde" : "Direct";
}
module.exports = { normalizeLongitude, deriveOppositeNode, motionFromSignedSpeed };
