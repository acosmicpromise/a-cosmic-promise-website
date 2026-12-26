import test from "node:test";
import assert from "node:assert/strict";
import { deriveOppositeNode, motionFromSignedSpeed } from "./planet-motion.js";

test("mean Ketu is opposite Rahu and inherits the same signed speed", () => {
  const rahu = { longitude: 131.522, speed: -0.052 };
  const ketu = deriveOppositeNode(rahu.longitude, rahu.speed);
  assert.equal(ketu.longitude, 311.522);
  assert.equal(ketu.speed, rahu.speed);
  assert.equal(ketu.motion, "Retrograde");
});

test("opposite-node longitude wraps across 360 degrees", () => {
  const ketu = deriveOppositeNode(250, -0.04);
  assert.equal(ketu.longitude, 70);
  assert.equal(ketu.motion, "Retrograde");
});

test("motion labels are derived from signed speed", () => {
  assert.equal(motionFromSignedSpeed(-0.01), "Retrograde");
  assert.equal(motionFromSignedSpeed(0.01), "Direct");
  assert.equal(motionFromSignedSpeed(0), "Stationary");
});

test("invalid speeds are rejected rather than silently defaulted", () => {
  assert.throws(() => deriveOppositeNode(10, undefined), /finite/);
  assert.throws(() => motionFromSignedSpeed(Number.NaN), /finite/);
});
