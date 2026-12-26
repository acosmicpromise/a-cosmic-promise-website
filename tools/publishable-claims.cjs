/**
 * Customer-facing report claim filter.
 * Claims remain held until an explicit contradiction review passes.
 */
function selectPublishableClaims({claims,chapterId,contradictionReview}){
 if(!Array.isArray(claims)) throw new TypeError('Claims array is required');
 const contradictionPass=!!contradictionReview&&contradictionReview.status==='PASS'&&typeof contradictionReview.evidenceRef==='string'&&contradictionReview.evidenceRef.trim().length>0;
 const eligible=[],held=[];
 for(const claim of claims){
  const inChapter=!chapterId||claim.chapterId===chapterId;
  if(!inChapter) continue;
  const approved=claim.status==='APPROVED'&&claim.reviewStatus==='APPROVED'&&Array.isArray(claim.evidenceRefs)&&claim.evidenceRefs.length;
  if(approved&&contradictionPass) eligible.push(claim);
  else held.push({id:claim.id||null,status:claim.status||'INVALID',reason:!approved?'Claim is not approved with traceable evidence.':'Contradiction review is missing, unresolved, or lacks an evidence reference.'});
 }
 return {eligible,held,releaseStatus:held.length?'REVIEW':'PASS',limitations:['A passing contradiction review must cover the same claim set supplied here','This filter does not verify the accuracy of an approval','No claim is created or rewritten here']};
}
module.exports={selectPublishableClaims};
