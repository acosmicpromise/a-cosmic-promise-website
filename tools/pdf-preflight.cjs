/**
 * PDF page-level preflight manifest validator.
 * This validates renderer-supplied inspection metadata; it does not render,
 * inspect pixels or certify a PDF file by itself.
 */
function validatePdfPreflight({pages,releaseGateStatus,signatureIncluded=false,expectedPageCount}){
 if(!Array.isArray(pages)||pages.length===0) throw new TypeError('Rendered page inspection records are required');
 const issues=[];
 if(expectedPageCount!==undefined&&expectedPageCount!==pages.length) issues.push('Rendered page count does not match expected page count.');
 const pageResults=pages.map((page,index)=>{
  const problems=[];
  if(!page||page.pageNumber!==index+1) problems.push('Page numbering is missing or not sequential.');
  if(page.watermark!=='VISIBLE') problems.push('Required brand watermark is not confirmed visible.');
  if(page.footer!=='VISIBLE') problems.push('Required brand footer is not confirmed visible.');
  if(page.pageNumberVisible!==true) problems.push('Page number is not confirmed visible.');
  if(page.textClipped!==false) problems.push('Text clipping is present or has not been checked.');
  if(page.tableClipped!==false) problems.push('Table clipping is present or has not been checked.');
  if(page.watermarkCollision!==false) problems.push('Watermark collision is present or has not been checked.');
  if(page.fontsEmbedded!==true) problems.push('Font embedding is not confirmed.');
  if(page.visualReview!=='PASS') problems.push('Visual review has not passed.');
  return {pageNumber:index+1,status:problems.length?'REVIEW':'PASS',issues:problems};
 });
 pageResults.forEach(p=>p.issues.forEach(issue=>issues.push('Page '+p.pageNumber+': '+issue)));
 if(signatureIncluded&&releaseGateStatus!=='PASS') issues.push('Founder signature cannot appear before the complete release gate passes.');
 return {status:issues.length?'REVIEW':'PASS',pageCount:pages.length,pages:pageResults,signatureIncluded,signatureAllowed:releaseGateStatus==='PASS',issues,limitations:['Inspection metadata must be produced by a real PDF renderer and visual inspection process','This preflight does not inspect PDF bytes or page images','A PASS here does not replace independent astrology verification or the complete report release gate']};
}
module.exports={validatePdfPreflight};
