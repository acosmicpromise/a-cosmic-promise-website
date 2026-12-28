/**
 * Birth-data and calculation-method provenance evidence.
 * Confirms the private runner preserved required input and engine metadata;
 * it does not independently verify birth-place geocoding or astronomy.
 */
function buildBirthDataMethodEvidence({birthInput,options={},engine,generatedAt}){
 const issues=[];
 if(!birthInput||typeof birthInput!=='object') issues.push('Birth input record is missing.');
 else {
  if(typeof birthInput.dateOfBirth!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(birthInput.dateOfBirth)) issues.push('Civil birth date is missing or malformed.');
  if(typeof birthInput.timeOfBirth!=='string'||!/^\d{2}:\d{2}(:\d{2})?$/.test(birthInput.timeOfBirth)) issues.push('Local birth time is missing or malformed.');
  if(!Number.isFinite(birthInput.latitude)||birthInput.latitude < -90||birthInput.latitude > 90) issues.push('Latitude is missing or outside valid bounds.');
  if(!Number.isFinite(birthInput.longitude)||birthInput.longitude < -180||birthInput.longitude > 180) issues.push('Longitude is missing or outside valid bounds.');
  if(typeof birthInput.timezone!=='string'||!birthInput.timezone.trim()) issues.push('IANA timezone is missing.');
  else {try{new Intl.DateTimeFormat('en-US',{timeZone:birthInput.timezone}).format(new Date(0));}catch{issues.push('IANA timezone is invalid.');}}
 }
 if(typeof options.ayanamsa!=='string'||!['lahiri','raman','kp'].includes(options.ayanamsa)) issues.push('Ayanamsa selection is missing or unsupported; expected lahiri, raman, or kp.');
 if(typeof options.asOf!=='string'||!Number.isFinite(Date.parse(options.asOf))||!/(?:Z|[+-]\d{2}:\d{2})$/.test(options.asOf)) issues.push('A timezone-aware evaluation timestamp is missing.');
 if(!engine||typeof engine!=='object'||!Object.keys(engine).length) issues.push('Calculation engine metadata is missing.');
 if(typeof generatedAt!=='string'||!Number.isFinite(Date.parse(generatedAt))) issues.push('Report generation timestamp is missing.');
 const status=issues.length?'REVIEW':'PASS';
 return {
  module:'birth-data-and-method',status,
  evidenceRefs:status==='PASS'?['private-input-record','engine-metadata','calculation-configuration']:[],
  methodProfile:'private-kundli-provenance-v1',
  birthInput:birthInput?{dateOfBirth:birthInput.dateOfBirth,timeOfBirth:birthInput.timeOfBirth,latitude:birthInput.latitude,longitude:birthInput.longitude,timezone:birthInput.timezone}:null,
  calculation:{ayanamsa:options.ayanamsa??null,asOf:options.asOf??null,engine:engine??null,generatedAt:generatedAt??null},
  issues,
  limitations:['PASS confirms structural provenance completeness only','Coordinates and timezone are not independently geocoded or source-verified','This module does not certify astronomical accuracy or interpretation']
 };
}
module.exports={buildBirthDataMethodEvidence};
