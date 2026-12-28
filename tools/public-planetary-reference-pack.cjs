const {validatePublicReferenceFixturePack}=require('./public-reference-fixture-pack.cjs');
const {validatePlanetaryPositionEvidence}=require('./planetary-position-reference-evidence.cjs');
function validatePublicPlanetaryReferencePack({pack,engineObservations,maximumLongitudeDifferenceArcsec=60,maximumLatitudeDifferenceArcsec=60}={}){
 const structure=validatePublicReferenceFixturePack(pack);
 if(structure.status!=='PASS')return {status:'REVIEW',structureStatus:structure.status,fixtureCount:structure.fixtureCount??0,issues:structure.issues??['Fixture pack structure did not pass.'],limitations:['Numerical comparison was not run because the public fixture pack failed structural validation.']};
 if(!Array.isArray(engineObservations))return {status:'REVIEW',structureStatus:'PASS',fixtureCount:pack.fixtures.length,issues:['engineObservations must be an array of independently produced engine results.'],limitations:['No numerical comparison was performed.']};
 const byId=new Map();
 const issues=[];
 for(const observation of engineObservations){
  if(!observation||typeof observation.id!=='string'||byId.has(observation.id)){issues.push('Engine observation has a missing or duplicate fixture id.');continue;}
  byId.set(observation.id,observation);
 }
 const expectedIds=new Set(pack.fixtures.map(f=>f.id));
 for(const id of expectedIds)if(!byId.has(id))issues.push('Missing engine observation for fixture '+id+'.');
 for(const id of byId.keys())if(!expectedIds.has(id))issues.push('Unexpected engine observation id '+id+'.');
 for(const f of pack.fixtures){
  const o=byId.get(f.id);
  if(o&&(o.body!==f.body||o.utc!==f.utc))issues.push('Engine observation body or UTC does not match fixture '+f.id+'.');
 }
 if(issues.length)return {status:'REVIEW',structureStatus:'PASS',fixtureCount:pack.fixtures.length,issues,limitations:['Numerical comparison was not performed because engine observations did not exactly match fixture IDs, bodies and UTC instants.']};
 const fixtures=pack.fixtures.map(f=>{
  const o=byId.get(f.id);
  return {...f,engineLongitudeDeg:o.longitudeDeg,engineLatitudeDeg:o.latitudeDeg};
 });
 const comparisonMetadata={...pack.metadata};
 const comparison=validatePlanetaryPositionEvidence({fixtures,metadata:comparisonMetadata,maximumLongitudeDifferenceArcsec,maximumLatitudeDifferenceArcsec});
 return {status:comparison.status,structureStatus:'PASS',fixtureCount:comparison.fixtureCount,metadata:comparison.metadata,rows:comparison.rows,issues:comparison.issues,maximumLongitudeDifferenceArcsec,maximumLatitudeDifferenceArcsec,limitations:[...comparison.limitations,'The adapter joins engine observations to public fixture IDs and checks body/UTC identity. It does not generate observations, retrieve JPL data, authenticate source responses, or prove engine-model correctness.']};
}
module.exports={validatePublicPlanetaryReferencePack};
