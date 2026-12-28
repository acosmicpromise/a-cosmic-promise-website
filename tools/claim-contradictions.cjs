/**
 * Explicit contradiction register for reviewed horoscope claims.
 * It never infers polarity from prose. Claim authors must provide the same
 * conflictKey and opposing positions under a reviewed rule profile.
 */
function evaluateClaimContradictions({claims}){
 if(!Array.isArray(claims)) throw new TypeError('Claims array is required');
 const eligible=claims.filter(c=>c&&c.status==='APPROVED'&&c.reviewStatus==='APPROVED'&&typeof c.conflictKey==='string'&&c.conflictKey.trim()&&['SUPPORTS','CHALLENGES'].includes(c.position)&&typeof c.ruleProfile==='string'&&c.ruleProfile.trim()&&Array.isArray(c.evidenceRefs)&&c.evidenceRefs.length>0);
 const groups=new Map();
 for(const claim of eligible){
  const key=claim.topic+'::'+claim.conflictKey;
  if(!groups.has(key)) groups.set(key,[]);
  groups.get(key).push(claim);
 }
 const contradictions=[];
 for(const [key,items] of groups){
  const supports=items.filter(c=>c.position==='SUPPORTS');
  const challenges=items.filter(c=>c.position==='CHALLENGES');
  if(supports.length&&challenges.length){
   contradictions.push({conflictKey:key,topic:items[0].topic,claimIds:[...supports,...challenges].map(c=>c.id),supportingClaimIds:supports.map(c=>c.id),challengingClaimIds:challenges.map(c=>c.id),evidenceRefs:[...new Set(items.flatMap(c=>c.evidenceRefs.map(e=>e.id)))],status:'UNRESOLVED',resolution:'NOT_PERFORMED'});
  }
 }
 return {module:'claim-contradiction-register',status:contradictions.length?'REVIEW':'PASS',contradictions,eligibleClaimCount:eligible.length,heldClaimCount:claims.length-eligible.length,limitations:['Only explicit conflictKey and position metadata are compared','No natural-language sentiment or polarity inference is performed','Contradictions are surfaced, never automatically resolved','Claim approval and source accuracy remain upstream responsibilities']};
}
module.exports={evaluateClaimContradictions};
