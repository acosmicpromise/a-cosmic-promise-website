const test = require("node:test");
const assert = require("node:assert/strict");
const { deriveOppositeNode, motionFromSignedSpeed } = require("./planet-motion.cjs");

test("mean Ketu is opposite Rahu and inherits the same signed speed", () => {
  const ketu = deriveOppositeNode(131.522, -0.052);
  assert.ok(Math.abs(ketu.longitude - 311.522) < 1e-9);
  assert.equal(ketu.speed, -0.052);
  assert.equal(ketu.motion, "Retrograde");
});
test("opposite-node longitude wraps across 360 degrees", () => {
  const ketu = deriveOppositeNode(250, -0.04);
  assert.equal(ketu.longitude, 70);
  assert.equal(ketu.motion, "Retrograde");
});
test("motion labels follow signed speed", () => {
  assert.equal(motionFromSignedSpeed(-0.01), "Retrograde");
  assert.equal(motionFromSignedSpeed(0.01), "Direct");
  assert.equal(motionFromSignedSpeed(0), "Stationary");
});
test("invalid speeds are rejected, not defaulted", () => {
  assert.throws(() => deriveOppositeNode(10, undefined), /finite/);
  assert.throws(() => motionFromSignedSpeed(Number.NaN), /finite/);
});
