/**
 * Dasha timeline integrity validator.
 * Validates chronology and containment of supplied periods; it does not
 * calculate Vimshottari dates or judge interpretive significance.
 */
function time(value,label){
 const n=new Date(value).getTime();
 if(!Number.isFinite(n)) throw new TypeError(label+' must be a valid date');
 return n;
}
function validateSequence(entries,{maxGapMs=0}={}){
 if(!Array.isArray(entries)||!entries.length) return {status:'REVIEW',issues:['Dasha sequence is missing or empty.'],count:0};
 if(!Number.isFinite(maxGapMs)||maxGapMs<0) throw new RangeError('maxGapMs must be non-negative');
 const issues=[],normalized=entries.map((e,i)=>{
  if(!e||typeof e.period!=='string'||!e.period.trim()) throw new TypeError('Each Dasha entry requires a period label');
  const start=time(e.startDate,'startDate'),end=time(e.endDate,'endDate');
  if(end<=start) issues.push('Period '+i+' has an end date that is not after its start date.');
  return {...e,_start:start,_end:end,_index:i};
 });
 for(let i=1;i<normalized.length;i++){
  const prev=normalized[i-1],cur=normalized[i];
  if(cur._start<prev._start) issues.push('Period '+i+' is out of chronological order.');
  const gap=cur._start-prev._end;
  if(Math.abs(gap)>maxGapMs) issues.push('Gap/overlap before period '+i+' exceeds the configured tolerance.');
 }
 const clean=normalized.map(({_start,_end,_index,...e})=>e);
 return {status:issues.length?'REVIEW':'PASS',issues,count:clean.length,entries:clean,ruleProfile:'dasha-sequence-integrity-v1'};
}
function validateAntardashas(parent,children,{maxBoundaryDifferenceMs=86400000}={}){
 const ps=time(parent.startDate,'parent.startDate'),pe=time(parent.endDate,'parent.endDate');
 if(pe<=ps) throw new RangeError('Parent Dasha interval is invalid');
 const result=validateSequence(children,{maxGapMs:maxBoundaryDifferenceMs});
 const issues=[...result.issues];
 for(const child of children??[]){
  const cs=time(child.startDate,'child.startDate'),ce=time(child.endDate,'child.endDate');
  if(cs<ps-maxBoundaryDifferenceMs||ce>pe+maxBoundaryDifferenceMs) issues.push('Antardasha '+child.period+' falls outside its parent Mahadasha.');
 }
 return {...result,status:issues.length?'REVIEW':'PASS',issues,parent:parent.period,ruleProfile:'dasha-hierarchy-integrity-v1'};
}
function activePeriod(entries,asOf){
 const at=time(asOf,'asOf');
 const matches=(entries??[]).filter(e=>time(e.startDate,'startDate')<=at&&at<time(e.endDate,'endDate'));
 return matches.length===1?{status:'PASS',period:matches[0]}:{status:'REVIEW',period:null,reason:matches.length?'Multiple overlapping periods contain the as-of date.':'No period contains the as-of date.'};
}
module.exports={validateSequence,validateAntardashas,activePeriod};
