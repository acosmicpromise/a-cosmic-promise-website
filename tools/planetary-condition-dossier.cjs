/**
 * Unified planetary condition dossier. Combines independently versioned
 * modules but deliberately does not create a synthetic strength score.
 */
const {assessPlanetCondition}=require('./planetary-condition.cjs');
const {assessCombustion}=require('./combustion.cjs');
const {assessMoolatrikona}=require('./moolatrikona.cjs');
const {classifyFriendship}=require('./planetary-friendship.cjs');
function buildPlanetConditionDossier({planet,sunLongitude,ascendantSignIndex,otherPlanets=[],profiles={}}){
 if(!planet||typeof planet.name!=='string'||typeof planet.sign!=='string'||!Number.isFinite(planet.longitude)||!Number.isFinite(planet.degreeInSign)) throw new TypeError('Complete planetary profile is required');
 const dignity=assessPlanetCondition(planet);
 const combustion=assessCombustion({planet:planet.name,longitude:planet.longitude,sunLongitude,retrograde:planet.retrograde,profile:profiles.combustion});
 const moolatrikona=assessMoolatrikona({planet:planet.name,sign:planet.sign,degreeInSign:planet.degreeInSign,profile:profiles.moolatrikona});
 const relationships=otherPlanets.filter(p=>p.name!==planet.name).map(p=>classifyFriendship(planet.name,p.name,planet.signIndex,p.signIndex));
 return {
  planet:planet.name,sign:planet.sign,house:planet.house,longitude:planet.longitude,
  signDignity:dignity.signDignity,
  retrograde:dignity.retrograde,
  combustion,moolatrikona,
  relationships,
  avasthas:{status:'NOT_ASSESSED',reason:'No approved, versioned avastha convention profile is configured.'},
  overallStrength:{status:'NOT_CALCULATED',reason:'No composite score is produced by combining unrelated condition labels.'},
  provenance:{profileIds:[dignity.signDignity.ruleProfile,profiles.combustion?.id,profiles.moolatrikona?.id,'parashari-panchadha-maitri-v1'].filter(Boolean)},
  releaseNote:'Interpret each condition separately. Do not treat this dossier as Shadbala or a prediction.'
 };
}
module.exports={buildPlanetConditionDossier};
