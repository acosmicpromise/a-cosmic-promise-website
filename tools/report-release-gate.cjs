/**
 * Customer report release gate. Evaluates evidence supplied by upstream
 * modules; it does not certify astrological truth or replace source validation.
 */
const REQUIRED=['birthInput','calculationProfile','d1','d9','planetaryProfiles','planetaryConditions','dasha','contradictionReview','independentReferenceCheck','pdfRenderReview','astrologerApproval'];
function evaluateReportRelease(evidence){
 if(!evidence||typeof evidence!=='object') throw new TypeError('Release evidence object is required');
 const checks=REQUIRED.map(key=>{
  const item=evidence[key];
  const ok=!!item&&item.status==='PASS'&&typeof item.evidenceRef==='string'&&item.evidenceRef.trim().length>0;
  return {gate:key,status:ok?'PASS':item?.status==='FAIL'?'FAIL':'REVIEW',evidenceRef:item?.evidenceRef??null,reason:ok?null:item?.reason??'Required evidence or approval is missing.'};
 });
 const status=checks.some(x=>x.status==='FAIL')?'FAIL':checks.every(x=>x.status==='PASS')?'PASS':'REVIEW';
 return {
  status,releaseEligible:status==='PASS',
  founderSignatureAllowed:status==='PASS',
  watermarkRequired:true,
  checks,
  blockedReasons:checks.filter(x=>x.status!=='PASS').map(x=>x.gate+': '+x.reason),
  policy:['No customer release on REVIEW or FAIL','Founder signature appears only after every gate passes','Brand watermark is required on every page but is not a certification mark','Never downgrade a failed gate to pass manually without new evidence']
 };
}
module.exports={REQUIRED,evaluateReportRelease};
