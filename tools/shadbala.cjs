/**
 * Shadbala evidence assembler.
 * It does NOT calculate the six Bala components. It accepts only component
 * results produced by separately validated, cited calculation modules.
 * Missing or unverified values remain NOT_ASSESSED; no synthetic estimate.
 */
const COMPONENTS=['Sthana Bala','Dig Bala','Kala Bala','Cheshta Bala','Naisargika Bala','Drik Bala'];
function assembleShadbala({planet,components,profile}){
 if(typeof planet!=='string'||!planet.trim()) throw new TypeError('Planet name is required');
 if(!profile||typeof profile.id!=='string'||!profile.unit) throw new TypeError('A named Shadbala method profile and unit are required');
 if(!components||typeof components!=='object') throw new TypeError('Component evidence object is required');
 const rows=COMPONENTS.map(name=>{
  const item=components[name];
  if(!item) return {name,status:'NOT_ASSESSED',value:null,reason:'No validated calculation supplied.'};
  if(item.status!=='PASS'||!Number.isFinite(item.value)||typeof item.source!=='string'||!item.source.trim()||typeof item.method!=='string'||!item.method.trim()||(item.unit!==undefined&&item.unit!==profile.unit)){
   return {name,status:'REVIEW',value:null,reason:'Value must include PASS status, finite numeric result, source and method.'};
  }
  return {name,status:'PASS',value:item.value,unit:item.unit??profile.unit,source:item.source,method:item.method,evidenceId:item.evidenceId??null};
 });
 const complete=rows.every(x=>x.status==='PASS');
 const total=complete?rows.reduce((s,x)=>s+x.value,0):null;
 return {planet,methodProfile:profile.id,unit:profile.unit,components:rows,total,status:complete?'PASS':'REVIEW',limitations:['Total is shown only when all six components have validated evidence','This assembler does not calculate Bala components','Method-specific thresholds and interpretation require separate source documentation','Do not translate total into predictions without a separately approved interpretation profile']};
}
module.exports={COMPONENTS,assembleShadbala};
