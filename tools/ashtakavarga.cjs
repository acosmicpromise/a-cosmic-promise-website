/**
 * Ashtakavarga evidence assembler only.
 * BAV contribution rules must be calculated by a separate validated module.
 */
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const BAV_BODIES=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
function assembleAshtakavarga({bhinnashtakavarga,profile}){
 if(!profile||typeof profile.id!=='string'||!profile.id.trim()||profile.status!=='APPROVED'||typeof profile.source!=='string'||!profile.source.trim()||typeof profile.version!=='string'||!profile.version.trim()) throw new TypeError('An approved, versioned and sourced Ashtakavarga rule profile is required');
 if(!bhinnashtakavarga||typeof bhinnashtakavarga!=='object'||Array.isArray(bhinnashtakavarga)) throw new TypeError('BAV rows are required');
 const rows=[],issues=[];
 for(const body of BAV_BODIES){
  const entry=bhinnashtakavarga[body];
  if(!entry||!Array.isArray(entry.values)||entry.values.length!==12){issues.push(body+' must have exactly 12 sign values.');continue;}
  if(entry.values.some(v=>!Number.isInteger(v)||v<0||v>8)){issues.push(body+' contains invalid bindu values.');continue;}
  if(entry.ruleProfile!==profile.id||entry.ruleVersion!==profile.version||typeof entry.evidenceId!=='string'||!entry.evidenceId.trim()||typeof entry.calculationSource!=='string'||!entry.calculationSource.trim()){issues.push(body+' lacks matching rule profile/version or calculation provenance.');continue;}
  rows.push({body,values:entry.values.slice(),total:entry.values.reduce((a,b)=>a+b,0),evidenceId:entry.evidenceId,calculationSource:entry.calculationSource});
 }
 if(rows.length!==BAV_BODIES.length) return {status:'REVIEW',ruleProfile:profile.id,ruleVersion:profile.version,issues,rows,sarvashtakavarga:null,totalBindus:null,calculation:'BAV_INPUTS_INCOMPLETE_OR_UNVERIFIED'};
 const sarva=SIGNS.map((sign,i)=>({sign,signIndex:i,bindus:rows.reduce((sum,r)=>sum+r.values[i],0)}));
 const totalBindus=sarva.reduce((sum,x)=>sum+x.bindus,0);
 return {status:'PASS',ruleProfile:profile.id,ruleVersion:profile.version,source:profile.source,bhinnashtakavarga:rows,sarvashtakavarga:sarva,totalBindus,issues,calculation:'ASSEMBLED_FROM_VALIDATED_BAV_ROWS',limitations:['This module does not calculate BAV contribution rules','Prastara tables and reductions are not calculated here','Interpretive thresholds require a separate approved source profile','Bindu totals alone do not generate predictions']};
}
module.exports={SIGNS,BAV_BODIES,assembleAshtakavarga};
