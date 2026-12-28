/**
 * Functional planetary nature evaluator.
 *
 * House ownership is derived from the configured whole-sign D1 sign-lord table.
 * Functional benefic/malefic judgment is intentionally delegated to an explicit,
 * source-backed ascendant-specific profile: schools differ on kendradhipati,
 * maraka, mixed lordships, nodes and other exceptions. Missing profiles remain
 * NOT_ASSESSED; this module never guesses a classification.
 */
const { SIGN_LORDS, signForHouse } = require('./interpretation-rules.cjs');

const CLASSICAL_GRAHAS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
const ALLOWED_CLASSIFICATIONS = new Set([
  'FUNCTIONAL_BENEFIC',
  'FUNCTIONAL_MALEFIC',
  'MIXED',
  'YOGAKARAKA',
  'NEUTRAL',
  'NOT_ASSESSED'
]);

function deriveHouseOwnership(ascendantSignIndex) {
  if (!Number.isInteger(ascendantSignIndex) || ascendantSignIndex < 0 || ascendantSignIndex > 11) {
    throw new RangeError('Ascendant sign index must be an integer from 0 to 11');
  }
  const ownership = Object.fromEntries(CLASSICAL_GRAHAS.map(name => [name, []]));
  for (let house = 1; house <= 12; house++) {
    const lord = SIGN_LORDS[signForHouse(house, ascendantSignIndex)];
    ownership[lord].push(house);
  }
  return ownership;
}

function assessFunctionalNature({ planet, ascendantSignIndex, profile }) {
  if (!CLASSICAL_GRAHAS.includes(planet)) {
    return {
      planet,
      status: 'NOT_ASSESSED',
      classification: 'NOT_ASSESSED',
      reason: 'Functional classification is limited to the seven classical grahas in this module.',
      ruleProfile: profile?.id || null
    };
  }
  const ownership = deriveHouseOwnership(ascendantSignIndex);
  const ownedHouses = ownership[planet];
  if (!profile || typeof profile.id !== 'string' || !profile.id.trim() ||
      typeof profile.source !== 'string' || !profile.source.trim() ||
      typeof profile.classify !== 'function') {
    return {
      planet,
      ascendantSignIndex,
      ownedHouses,
      status: 'NOT_ASSESSED',
      classification: 'NOT_ASSESSED',
      reason: 'A reviewed, source-backed ascendant-specific functional-nature profile is not configured.',
      ruleProfile: null
    };
  }
  const decision = profile.classify({ planet, ascendantSignIndex, ownedHouses: [...ownedHouses] });
  if (!decision || !ALLOWED_CLASSIFICATIONS.has(decision.classification) ||
      typeof decision.rationale !== 'string' || !decision.rationale.trim()) {
    throw new TypeError('Profile must return an allowed classification and a non-empty rationale');
  }
  if (decision.classification === 'NOT_ASSESSED') {
    return {
      planet, ascendantSignIndex, ownedHouses, status: 'NOT_ASSESSED',
      classification: 'NOT_ASSESSED', rationale: decision.rationale,
      ruleProfile: profile.id, source: profile.source
    };
  }
  return {
    planet, ascendantSignIndex, ownedHouses, status: 'ASSESSED',
    classification: decision.classification,
    rationale: decision.rationale,
    ruleProfile: profile.id,
    source: profile.source,
    limitations: [
      'Classification follows only the supplied ascendant-specific convention.',
      'This is not a strength score and does not independently establish results or predictions.',
      'Placement, dignity, aspects, avasthas, Shadbala and Dasha context require separate evidence.'
    ]
  };
}

function assessFunctionalNatureForChart({ ascendantSignIndex, profile }) {
  return CLASSICAL_GRAHAS.map(planet => assessFunctionalNature({ planet, ascendantSignIndex, profile }));
}

module.exports = {
  CLASSICAL_GRAHAS,
  ALLOWED_CLASSIFICATIONS,
  deriveHouseOwnership,
  assessFunctionalNature,
  assessFunctionalNatureForChart
};
