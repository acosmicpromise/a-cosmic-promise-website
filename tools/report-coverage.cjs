/**
 * Customer report coverage gate.
 * Checks that requested report sections exist, have evidence references and
 * explicit assessment states. It does not generate or validate astrology.
 */
const REQUIRED_SECTIONS=['birth-data-and-method','rasi-d1','navamsa-d9','planetary-profiles','planetary-conditions','functional-nature','house-and-lord-analysis','aspects','yogas','doshas','vimshottari-dasha','shadbala','ashtakavarga','life-area-synthesis','limitations-and-methodology'];
function assessReportCoverage({sections,requiredSections=REQUIRED_SECTIONS}){
 if(!Array.isArray(sections)||!Array.isArray(requiredSections)||requiredSections.length===0) throw new TypeError('Sections and a non-empty required section list are required');
 const byId=new Map();
 const issues=[];
 for(const section of sections){
  if(!section||typeof section.id!=='string'||byId.has(section.id)){issues.push('Section entries must have unique string ids.');continue;}
  byId.set(section.id,section);
 }
 const results=requiredSections.map(id=>{
  const s=byId.get(id);
  if(!s) return {id,status:'MISSING',evidenceRefs:[]};
  const refs=Array.isArray(s.evidenceRefs)?s.evidenceRefs.filter(x=>typeof x==='string'&&x.trim()):[];
  const state=['ASSESSED','NOT_ASSESSED','NOT_APPLICABLE'].includes(s.assessmentStatus)?s.assessmentStatus:'INVALID';
  if(!refs.length) issues.push(id+' has no evidence references.');
  if(state==='INVALID') issues.push(id+' has no valid assessment status.');
  return {id,status:state,evidenceRefs:refs};
 });
 const missing=results.filter(x=>x.status==='MISSING').map(x=>x.id);
 const review=results.filter(x=>x.status!=='ASSESSED').map(x=>x.id);
 return {status:issues.length||missing.length||review.length?'REVIEW':'PASS',requiredCount:requiredSections.length,assessedCount:results.filter(x=>x.status==='ASSESSED').length,missingSections:missing,reviewSections:review,sections:results,issues,limitations:['Coverage is not proof of calculation correctness','Evidence references must be resolved and independently reviewed','NOT_ASSESSED and NOT_APPLICABLE sections must be transparently disclosed']};
}
module.exports={REQUIRED_SECTIONS,assessReportCoverage};
