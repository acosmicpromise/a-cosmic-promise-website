/**
 * Integrated horoscope evidence graph.
 * Links validated evidence modules into one auditable structure. It does not
 * resolve conflicting traditions, generate prose or make predictions.
 */
const MODULES=['birth-data-and-method','functionalNature','life-area-synthesis','claim-contradictions','cross-chart-consistency','d1','d9','planetaryProfiles','planetaryConditions','aspects','yogas','doshas','dasha','shadbala','ashtakavarga','avasthas'];
function buildIntegratedEvidence({modules,profile}){
 if(!modules||typeof modules!=='object'||Array.isArray(modules)) throw new TypeError('Evidence modules object is required');
 if(!profile||typeof profile.id!=='string'||!profile.source) throw new TypeError('A named, source-backed synthesis profile is required');
 const entries=MODULES.map(name=>{
  const value=modules[name];
  if(!value) return {module:name,status:'MISSING',evidenceRefs:[]};
  const refs=Array.isArray(value.evidenceRefs)?value.evidenceRefs.filter(x=>typeof x==='string'&&x.trim()):[];
  const status=['PASS','REVIEW','FAIL','NOT_ASSESSED'].includes(value.status)?value.status:'INVALID';
  return {module:name,status,evidenceRefs:refs,methodProfile:value.methodProfile||null,limitations:Array.isArray(value.limitations)?value.limitations:[]};
 });
 const problems=entries.filter(x=>x.status!=='PASS'||!x.evidenceRefs.length);
 const failed=entries.some(x=>x.status==='FAIL');
 return {status:failed?'FAIL':problems.length?'REVIEW':'PASS',synthesisProfile:profile.id,modules:entries,missingModules:entries.filter(x=>x.status==='MISSING').map(x=>x.module),reviewModules:problems.map(x=>x.module),crossChartSynthesis:'NOT_CONFIGURED',contradictionAnalysis:'EVIDENCE_MODULE_REQUIRED',narrativeGeneration:'NOT_PERFORMED',eventPrediction:'NOT_GENERATED',limitations:['Module PASS states are inherited, not independently revalidated here','D1 and D9 must retain their own calculation and interpretation conventions','Conflicting traditions must be surfaced, not silently merged','No narrative or event prediction is produced']};
}
module.exports={MODULES,buildIntegratedEvidence};
