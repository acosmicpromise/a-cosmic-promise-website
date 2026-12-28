/**
 * Validate the nested Mahadasha → Antardasha → Pratyantardasha structure
 * returned by the astrology engine. This checks chronology and containment;
 * it does not calculate Vimshottari periods or infer their meanings.
 */
function timestamp(value,label){
 const n=new Date(value).getTime();
 if(!Number.isFinite(n)) throw new TypeError(label+' must be a valid date');
 return n;
}
function validateLevel(entries,{label,parentStart,parentEnd,maxBoundaryDifferenceMs=1000,requireNine=true}={}){
 const issues=[];
 if(!Array.isArray(entries)||!entries.length){
  return {status:'REVIEW',issues:[label+' sequence is missing or empty.'],count:0,currentCount:0,normalized:[]};
 }
 if(requireNine&&entries.length!==9) issues.push(label+' must contain exactly nine periods.');
 let previousEnd=null;
 const normalized=entries.map((entry,index)=>{
  if(!entry||typeof entry.lord!=='string'||!entry.lord.trim()) throw new TypeError(label+' entry '+index+' requires a lord.');
  const start=timestamp(entry.startDate,label+' startDate');
  const end=timestamp(entry.endDate,label+' endDate');
  if(end<=start) issues.push(label+' period '+index+' has an invalid interval.');
  if(parentStart!==undefined&&(start<parentStart-maxBoundaryDifferenceMs||end>parentEnd+maxBoundaryDifferenceMs)){
   issues.push(label+' period '+index+' falls outside its parent.');
  }
  if(index&&Math.abs(start-previousEnd)>maxBoundaryDifferenceMs) issues.push(label+' has a gap or overlap before period '+index+'.');
  previousEnd=end;
  return {entry,start,end};
 });
 if(parentStart!==undefined&&normalized.length){
  if(Math.abs(normalized[0].start-parentStart)>maxBoundaryDifferenceMs) issues.push(label+' does not begin at its parent start.');
  if(Math.abs(normalized[normalized.length-1].end-parentEnd)>maxBoundaryDifferenceMs) issues.push(label+' does not end at its parent end.');
 }
 const current=normalized.filter(x=>x.entry.isCurrent===true);
 if(current.length>1) issues.push(label+' has multiple current periods.');
 return {status:issues.length?'REVIEW':'PASS',issues,count:entries.length,currentCount:current.length,normalized};
}
function validateDashaHierarchy(mahadashas,{maxBoundaryDifferenceMs=1000}={}){
 if(!Number.isFinite(maxBoundaryDifferenceMs)||maxBoundaryDifferenceMs<0) throw new RangeError('maxBoundaryDifferenceMs must be non-negative');
 const md=validateLevel(mahadashas,{label:'Mahadasha',maxBoundaryDifferenceMs});
 const issues=[...md.issues];
 for(let i=0;i<md.normalized.length;i++){
  const {entry,start,end}=md.normalized[i];
  const label='Mahadasha '+entry.lord;
  const ad=validateLevel(entry.antardashas,{label:label+' Antardasha',parentStart:start,parentEnd:end,maxBoundaryDifferenceMs});
  issues.push(...ad.issues);
  if(entry.isCurrent===true&&ad.currentCount!==1) issues.push(label+' must contain exactly one current Antardasha.');
  if(entry.isCurrent!==true&&ad.currentCount!==0) issues.push(label+' has a current Antardasha while its parent is not current.');
  for(let j=0;j<ad.normalized.length;j++){
   const child=ad.normalized[j].entry;
   if(child.pratyantardashas===undefined) continue;
   const p=validateLevel(child.pratyantardashas,{
    label:label+' Antardasha '+child.lord+' Pratyantardasha',
    parentStart:ad.normalized[j].start,
    parentEnd:ad.normalized[j].end,
    maxBoundaryDifferenceMs
   });
   issues.push(...p.issues);
   if(child.isCurrent===true&&p.currentCount!==1) issues.push(label+' Antardasha '+child.lord+' must contain exactly one current Pratyantardasha.');
   if(child.isCurrent!==true&&p.currentCount!==0) issues.push(label+' Antardasha '+child.lord+' has a current Pratyantardasha while its parent is not current.');
  }
 }
 return {status:issues.length?'REVIEW':'PASS',issues,mahadashaCount:mahadashas?.length??0,ruleProfile:'vimshottari-hierarchy-integrity-v1'};
}
module.exports={validateDashaHierarchy};
