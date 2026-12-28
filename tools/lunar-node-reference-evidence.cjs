const wrap=x=>((x%360)+360)%360;
const angularDifference=(a,b)=>Math.abs(((a-b+540)%360)-180);
function validateLunarNodeEvidence({fixtures,metadata,maximumLongitudeDifferenceArcsec=5}={}){
 const issues=[];
 if(!Array.isArray(fixtures)||!fixtures.length)return {status:'REVIEW',fixtureCount:0,rows:[],issues:['No independent node fixtures supplied.'],limitations:['No node model comparison performed.']};
 if(!['MEAN','OSCULATING_TRUE'].includes(metadata?.nodeModel)||!metadata?.provider||!metadata?.version||!metadata?.frame||!metadata?.timeScale)issues.push('Explicit MEAN or OSCULATING_TRUE model, provider/version, frame and time scale are required.');
 const rows=[],seen=new Set();
 for(let i=0;i<fixtures.length;i++){
  const f=fixtures[i],id=f?.id??String(i),row={id};
  if(seen.has(id)){row.status='INVALID';issues.push('Duplicate fixture '+id+'.');rows.push(row);continue;}seen.add(id);
  if(!f||!f.utc||!Number.isFinite(f.referenceRahuLongitude)||!Number.isFinite(f.engineRahuLongitude)||!Number.isFinite(f.referenceKetuLongitude)||!Number.isFinite(f.engineKetuLongitude)||![f.referenceRahuLongitude,f.engineRahuLongitude,f.referenceKetuLongitude,f.engineKetuLongitude].every(x=>x>=0&&x<360)||!f.sourceRecord||!f.calculationId){row.status='INVALID';issues.push('Fixture '+id+' is invalid or incomplete.');rows.push(row);continue;}
  row.rahuDifferenceArcsec=angularDifference(f.referenceRahuLongitude,f.engineRahuLongitude)*3600;
  row.ketuDifferenceArcsec=angularDifference(f.referenceKetuLongitude,f.engineKetuLongitude)*3600;
  row.engineAntipodalErrorArcsec=angularDifference(f.engineKetuLongitude,wrap(f.engineRahuLongitude+180))*3600;
  row.referenceAntipodalErrorArcsec=angularDifference(f.referenceKetuLongitude,wrap(f.referenceRahuLongitude+180))*3600;
  row.status=Math.max(row.rahuDifferenceArcsec,row.ketuDifferenceArcsec)>maximumLongitudeDifferenceArcsec||row.engineAntipodalErrorArcsec>maximumLongitudeDifferenceArcsec?'FAIL':'PASS';
  if(row.status==='FAIL')issues.push('Node longitude or Rahu/Ketu antipodal mismatch for '+id+'.');
  rows.push(row);
 }
 const failed=rows.some(r=>['INVALID','FAIL'].includes(r.status));
 return {status:failed?'FAIL':issues.length?'REVIEW':'PASS',fixtureCount:rows.length,metadata:metadata??null,rows,issues,limitations:['Mean and osculating true nodes are different astronomical quantities and must never be compared as though interchangeable.','A PASS validates only the declared model against supplied fixtures; it does not prove that the selected model is the astrologically preferred convention.','Reference data authenticity and source-record hashes must be independently reviewed.']};
}
module.exports={validateLunarNodeEvidence,angularDifference};
