/**
 * Ashtakavarga evidence assembler.
 * It validates supplied Bhinnashtakavarga bindu rows and computes Sarvashtakavarga
 * totals. It does NOT generate classical contribution tables (BAV rules); those
 * must come from a separately validated, source-cited calculator.
 */
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const BAV_BODIES=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
function assembleAshtakavarga({bhinnashtakavarga,profile}){
 if(!profile||typeof profile.id!=='string'||!profile.source) throw new TypeError('A named, sourced Ashtakavarga rule profile is required');
 if(!bhinnashtakavarga||typeof bhinnashtakavarga!=='object') throw new TypeError('BAV rows are required');
 const rows=[],issues=[];
 for(const body of BAV_BODIES){
  const values=bhinnashtakavarga[body];
  if(!Array.isArray(values)||values.length!==12){issues.push(body+' must have exactly 12 sign values.');continue;}
  if(values.some(v=>!Number.isInteger(v)||v<0||v>8)){issues.push(body+' contains invalid bindu values.');continue;}
  rows.push({body,values:values.slice(),total:values.reduce((a,b)=>a+b,0)});
 }
 if(rows.length!==BAV_BODIES.length) return {status:'REVIEW',ruleProfile:profile.id,issues,rows,sarvashtakavarga:null};
 const sarva=SIGNS.map((sign,i)=>({sign,signIndex:i,bindus:rows.reduce((sum,r)=>sum+r.values[i],0)}));
 const expected=rows.reduce((sum,r)=>sum+r.total,0);
 const sarvaTotal=sarva.reduce((sum,x)=>sum+x.bindus,0);
 if(expected!==sarvaTotal) issues.push('Sarvashtakavarga total does not equal the sum of all BAV totals.');
 return {status:issues.length?'REVIEW':'PASS',ruleProfile:profile.id,source:profile.source,bhinnashtakavarga:rows,sarvashtakavarga:sarva,totalBindus:sarvaTotal,issues,limitations:['This assembler does not calculate BAV contribution rules','Prastara tables and reductions are not calculated here','Interpretive thresholds require a separate named source profile','No prediction is generated from bindu totals alone']};
}
module.exports={SIGNS,BAV_BODIES,assembleAshtakavarga};
