/**
 * Convert deterministic D1 evidence into auditable report claim records.
 * This layer intentionally emits chart facts, not predictive interpretation.
 * Narrative templates must be separately approved and versioned.
 */
function buildReportClaims(evidence){
 if(!evidence||evidence.ruleProfile!=='parashari-classical-v1'||!Array.isArray(evidence.houses)||!Array.isArray(evidence.planets)||!Array.isArray(evidence.aspects)) {
  throw new TypeError('A complete D1 evidence object with a known rule profile is required');
 }
 const claims=[];
 const add=(kind,subject,statement,facts,ruleId)=>{
  claims.push({
   id:'d1-'+String(claims.length+1).padStart(4,'0'),
   kind,subject,statement,
   evidence:{ruleProfile:evidence.ruleProfile,ruleId,facts},
   interpretation:{status:'NOT_CONFIGURED',text:null}
  });
 };
 for(const h of evidence.houses){
  add('HOUSE_PROFILE','House '+h.house,
   'House '+h.house+' is '+h.sign+'; its configured sign lord is '+h.lord+'.',
   {house:h.house,sign:h.sign,lord:h.lord},'whole-sign-house-lord-v1');
  if(h.lordPlacement){
   add('HOUSE_LORD_PLACEMENT','House '+h.house,
    h.lord+' (lord of house '+h.house+') is placed in house '+h.lordPlacement.house+' ('+h.lordPlacement.sign+').',
    {house:h.house,lord:h.lord,lordPlacement:h.lordPlacement},'whole-sign-house-lord-placement-v1');
  }
  for(const planet of h.occupants){
   add('HOUSE_OCCUPANT','House '+h.house,
    planet+' occupies house '+h.house+' ('+h.sign+').',
    {house:h.house,sign:h.sign,planet},'whole-sign-planet-occupancy-v1');
  }
  for(const a of h.received){
   add('HOUSE_ASPECT_RECEIVED','House '+h.house,
    h.house+' receives the configured '+a.offset+'th aspect from '+a.planet+' in house '+a.sourceHouse+'.',
    {house:h.house,planet:a.planet,sourceHouse:a.sourceHouse,offset:a.offset,targetSign:a.targetSign},a.ruleProfile);
  }
 }
 return {schemaVersion:'report-claims-v1',ruleProfile:evidence.ruleProfile,claims,
  releaseNote:'These are traceable chart facts only. Interpretive prose remains unavailable until a separately reviewed interpretation rule is configured.'};
}
module.exports={buildReportClaims};
