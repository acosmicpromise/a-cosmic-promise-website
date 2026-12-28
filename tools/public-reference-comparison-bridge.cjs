const {validatePublicReferenceFixturePack}=require('./public-reference-fixture-pack.cjs');
const {validatePlanetaryPositionEvidence}=require('./planetary-position-reference-evidence.cjs');
const ENGINE_KEYS=new Set(['id','body','utc','engineLongitudeDeg','engineLatitudeDeg']);
function comparePublicReferencePack({pack,engineSamples,maximumLongitudeDifferenceArcsec=60,maximumLatitudeDifferenceArcsec=60}={}){
 const packCheck=validatePublicReferenceFixturePack(pack);
 if(packCheck.status!=='PASS')return {status:'FAIL',fixtureCount:packCheck.fixtureCount,issues:['Public reference fixture pack failed structural validation.',...packCheck.issues],packStatus:packCheck.status,comparisonPerformed:false,limitations:['No engine comparison was performed because the reference pack did not pass structural validation.']};
 if(!Array.isArray(engineSamples))return {status:'REVIEW',fixtureCount:pack.fixtures.length,issues:['Engine samples must be supplied as an array.'],comparisonPerformed:false,limitations:['No numerical comparison was performed.']};
 const issues=[],byId=new Map();
 if(engineSamples.length!==pack.fixtures.length)issues.push('Engine sample count must exactly equal the public fixture count.');
 for(let i=0;i<engineSamples.length;i++){
  const s=engineSamples[i];
  if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).some(k=>!ENGINE_KEYS.has(k))){issues.push('Engine sample '+i+' has an invalid shape or unexpected field.');continue;}
  if(typeof s.id!=='string'||byId.has(s.id)){issues.push('Engine sample '+i+' has a missing or duplicate ID.');continue;}
  if(typeof s.body!=='string'||typeof s.utc!=='string'||!Number.isFinite(s.engineLongitudeDeg)||(s.body==='Sun'?s.engineLatitudeDeg!==null:!Number.isFinite(s.engineLatitudeDeg))){issues.push('Engine sample '+s.id+' is incomplete.');continue;}
  byId.set(s.id,s);
 }
 const matched=[];
 for(const f of pack.fixtures){
  const s=byId.get(f.id);
  if(!s){issues.push('Missing engine sample for fixture '+f.id+'.');continue;}
  if(s.body!==f.body||s.utc!==f.utc){issues.push('Engine sample '+f.id+' does not exactly match the reference body and UTC timestamp.');continue;}
  matched.push({...f,engineLongitudeDeg:s.engineLongitudeDeg,engineLatitudeDeg:s.engineLatitudeDeg});
 }
 if(issues.length)return {status:'REVIEW',fixtureCount:pack.fixtures.length,matchedCount:matched.length,issues,comparisonPerformed:false,limitations:['Comparison is withheld when engine samples are missing, duplicated, malformed or not an exact body/time match.']};
 const metadata={...pack.metadata};
 const comparison=validatePlanetaryPositionEvidence({fixtures:matched,metadata,maximumLongitudeDifferenceArcsec,maximumLatitudeDifferenceArcsec});
 return {...comparison,datasetId:pack.datasetId,packStatus:packCheck.status,comparisonPerformed:true,limitations:[...comparison.limitations,'This bridge compares only supplied public fixtures with caller-supplied engine samples; it does not generate samples, fetch JPL data or validate a private birth chart.']};
}
module.exports={comparePublicReferencePack};
