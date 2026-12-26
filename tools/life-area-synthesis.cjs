/**
 * Evidence-gated life-area synthesis assembler.
 * Groups only explicitly approved interpretive claims; it never invents
 * narrative, fills missing evidence or predicts events.
 */
const AREAS=[
 {id:'career',requiredModules:['d1','d9','dasha']},
 {id:'wealth',requiredModules:['d1','d9','dasha','ashtakavarga']},
 {id:'relationships',requiredModules:['d1','d9','dasha']},
 {id:'health',requiredModules:['d1','d9','dasha']},
 {id:'education',requiredModules:['d1','d9','dasha']},
 {id:'home',requiredModules:['d1','d9','dasha']}
];
function buildLifeAreaSynthesis({claims=[]}){
 if(!Array.isArray(claims)) throw new TypeError('Interpretive claim array is required');
 const issues=[];
 const areas=AREAS.map(area=>{
  const candidates=claims.filter(c=>c&&c.topic===area.id);
  const approved=candidates.filter(c=>c.status==='APPROVED'&&c.reviewStatus==='APPROVED'&&typeof c.ruleProfile==='string'&&c.ruleProfile.trim()&&typeof c.source==='string'&&c.source.trim()&&Array.isArray(c.evidenceRefs)&&c.evidenceRefs.length);
  const refs=[...new Set(approved.flatMap(c=>c.evidenceRefs.filter(e=>e&&typeof e.module==='string'&&typeof e.id==='string').map(e=>e.module)))];
  const missing=area.requiredModules.filter(m=>!refs.includes(m));
  if(!approved.length) issues.push(area.id+': no approved, source-backed interpretive claims.');
  if(missing.length) issues.push(area.id+': missing evidence modules '+missing.join(', ')+'.');
  return {id:area.id,status:approved.length&&missing.length===0?'ASSESSED':'NOT_ASSESSED',requiredModules:area.requiredModules,coveredModules:refs,missingModules:missing,claims:approved.map(c=>({id:c.id,text:c.text,ruleId:c.ruleId,ruleProfile:c.ruleProfile,source:c.source,evidenceRefs:c.evidenceRefs}))};
 });
 const status=areas.every(a=>a.status==='ASSESSED')?'PASS':'REVIEW';
 return {
  module:'life-area-synthesis',status,
  evidenceRefs:status==='PASS'?areas.flatMap(a=>a.claims.flatMap(c=>c.evidenceRefs.map(e=>e.id))):[],
  methodProfile:'approved-life-area-claim-assembly-v1',
  areas,issues,
  narrativeGeneration:'NOT_PERFORMED',
  eventPrediction:'NOT_GENERATED',
  limitations:['Only approved claims with a source-backed rule profile are included','Every area must cover its declared evidence modules before synthesis is marked assessed','This module assembles claim records and does not generate or guarantee outcomes','Health-related content must remain non-diagnostic and reflective']
 };
}
module.exports={AREAS,buildLifeAreaSynthesis};
