/**
 * Shadbala evidence assembler only; does not calculate the six components.
 * Inputs must come from separately validated calculation modules.
 */
const COMPONENTS=['Sthana Bala','Dig Bala','Kala Bala','Cheshta Bala','Naisargika Bala','Drik Bala'];
function assembleShadbala({planet,components,profile}){
 if(typeof planet!=='string'||!planet.trim()) throw new TypeError('Planet name is required');
 if(!profile||typeof profile.id!=='string'||!profile.id.trim()||!profile.unit||profile.status!=='APPROVED'||typeof profile.source!=='string'||!profile.source.trim()||typeof profile.version!=='string'||!profile.version.trim()) throw new TypeError('An approved, versioned and sourced Shadbala method profile is required');
 if(!components||typeof components!=='object'||Array.isArray(components)) throw new TypeError('Component evidence object is required');
 const rows=COMPONENTS.map(name=>{
  const item=components[name];
  if(!item) return {name,status:'NOT_ASSESSED',value:null,reason:'No validated calculation supplied.'};
  const valid=item.status==='PASS'&&Number.isFinite(item.value)&&typeof item.source==='string'&&item.source.trim()&&typeof item.method==='string'&&item.method.trim()&&item.methodProfile===profile.id&&item.methodVersion===profile.version&&item.unit===profile.unit&&typeof item.evidenceId==='string'&&item.evidenceId.trim();
  if(!valid) return {name,status:'REVIEW',value:null,reason:'Component must match the approved method profile/version/unit and include source, method and evidence ID.'};
  return {name,status:'PASS',value:item.value,unit:item.unit,source:item.source,method:item.method,evidenceId:item.evidenceId};
 });
 const complete=rows.every(x=>x.status==='PASS');
 return {planet,methodProfile:profile.id,methodVersion:profile.version,unit:profile.unit,components:rows,total:complete?rows.reduce((s,x)=>s+x.value,0):null,status:complete?'PASS':'REVIEW',calculation:'ASSEMBLED_FROM_VALIDATED_COMPONENTS',limitations:['This module does not calculate Bala components','Total is withheld unless all six components share the approved profile, version and unit','Interpretation thresholds require separately approved source documentation','No prediction is generated from the total']};
}
module.exports={COMPONENTS,assembleShadbala};
