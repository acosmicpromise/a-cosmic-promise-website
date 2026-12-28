const test = require('node:test');
const assert = require('node:assert/strict');
const f = require('./functional-nature.cjs');

test('derives whole-sign house ownership for Libra ascendant', () => {
  const x = f.deriveHouseOwnership(6);
  assert.deepEqual(x.Venus, [1, 8]);
  assert.deepEqual(x.Mars, [2, 7]);
  assert.deepEqual(x.Saturn, [4, 5]);
  assert.deepEqual(x.Mercury, [9, 12]);
  assert.deepEqual(x.Jupiter, [3, 6]);
  assert.deepEqual(x.Moon, [10]);
  assert.deepEqual(x.Sun, [11]);
});

test('missing profile is explicitly not assessed rather than guessed', () => {
  const x = f.assessFunctionalNature({ planet: 'Venus', ascendantSignIndex: 6 });
  assert.equal(x.status, 'NOT_ASSESSED');
  assert.deepEqual(x.ownedHouses, [1, 8]);
});

test('reviewed ascendant-specific profile result is traceable', () => {
  const profile = {
    id: 'fixture-libra-functional-nature-v1',
    source: 'Fictional test convention; not for chart interpretation',
    classify: ({ ownedHouses }) => ({
      classification: ownedHouses.includes(1) ? 'MIXED' : 'NEUTRAL',
      rationale: 'Fixture rationale for testing only.'
    })
  };
  const x = f.assessFunctionalNature({ planet: 'Venus', ascendantSignIndex: 6, profile });
  assert.equal(x.status, 'ASSESSED');
  assert.equal(x.classification, 'MIXED');
  assert.equal(x.ruleProfile, profile.id);
  assert.deepEqual(x.ownedHouses, [1, 8]);
});

test('invalid profile decisions are rejected', () => {
  const profile = { id: 'bad', source: 'fixture', classify: () => ({ classification: 'GOOD' }) };
  assert.throws(() => f.assessFunctionalNature({ planet: 'Sun', ascendantSignIndex: 6, profile }), TypeError);
});

test('unsupported nodes remain not assessed and invalid ascendants are rejected', () => {
  assert.equal(f.assessFunctionalNature({ planet: 'Rahu', ascendantSignIndex: 6 }).status, 'NOT_ASSESSED');
  assert.throws(() => f.deriveHouseOwnership(12), RangeError);
});
