/**
 * Customer-facing report claim filter.
 * Only APPROVED claims are eligible for insertion into a report draft.
 */
function selectPublishableClaims({claims,chapterId}){
 if(!Array.isArray(claims)) throw new TypeError('Claims array is required');
 const eligible=[],held=[];
 for(const claim of claims){
  const inChapter=!chapterId||claim.chapterId===chapterId;
  if(!inChapter) continue;
  if(claim.status==='APPROVED'&&claim.reviewStatus==='APPROVED'&&Array.isArray(claim.evidenceRefs)&&claim.evidenceRefs.length) eligible.push(claim);
  else held.push({id:claim.id||null,status:claim.status||'INVALID',reason:'Claim is not approved with traceable evidence.'});
 }
 return {eligible,held,releaseStatus:held.length?'REVIEW':'PASS',limitations:['This filter does not verify the accuracy of an approval','Approved claims must still be checked for context and contradictions','No claim is created or rewritten here']};
}
module.exports={selectPublishableClaims};
