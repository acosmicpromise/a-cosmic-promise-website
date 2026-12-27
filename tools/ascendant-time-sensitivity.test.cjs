const test = require('node:test');
const assert = require('node:assert/strict');
const { correctedAnalyticAscendant, angularDifference } = require('./ascendant-geometry-evidence.cjs');

const latitude = 12.9716; // Bengaluru
const obliquity = 23.4393;
const siderealRateDegPerSecond = 360 / 86164.0905;

function ascendantAfterSeconds(lstDeg, seconds) {
  const result = correctedAnalyticAscendant(lstDeg + siderealRateDegPerSecond * seconds, latitude, obliquity);
  assert.equal(result.status, 'CALCULATED');
  return result.longitude;
}

test('Ascendant calculation responds continuously to a one-second birth-time shift', () => {
  for (let lst = 0; lst < 360; lst += 5) {
    const base = correctedAnalyticAscendant(lst, latitude, obliquity);
    const shifted = correctedAnalyticAscendant(lst + siderealRateDegPerSecond, latitude, obliquity);
    if (base.status !== 'CALCULATED' || shifted.status !== 'CALCULATED') continue;
    const delta = angularDifference(base.longitude, shifted.longitude);
    assert.ok(Number.isFinite(delta) && delta > 0, 'A one-second shift should produce a finite, non-zero Ascendant change.');
    assert.ok(delta < 0.25, 'A one-second shift should not cause a discontinuous branch jump.');
  }
});

test('one-minute Ascendant sensitivity remains finite and branch-stable across Bengaluru sidereal angles', () => {
  for (let lst = 0; lst < 360; lst += 2) {
    const base = correctedAnalyticAscendant(lst, latitude, obliquity);
    const shifted = correctedAnalyticAscendant(lst + siderealRateDegPerSecond * 60, latitude, obliquity);
    if (base.status !== 'CALCULATED' || shifted.status !== 'CALCULATED') continue;
    const delta = angularDifference(base.longitude, shifted.longitude);
    assert.ok(Number.isFinite(delta) && delta < 5, 'One minute should produce a finite, bounded shift away from documented singular configurations.');
  }
});

test('Ascendant sensitivity is explicitly tied to sidereal-time rate, not civil-clock seconds alone', () => {
  assert.ok(siderealRateDegPerSecond > 0.0041 && siderealRateDegPerSecond < 0.0042);
  assert.ok(Number.isFinite(ascendantAfterSeconds(75, 1)));
});
