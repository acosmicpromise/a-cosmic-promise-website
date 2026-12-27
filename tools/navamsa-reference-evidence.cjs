const wrap=x=>((x%360)+360)%360;
function parashariNavamsaSignIndex(siderealLongitude){
 if(!Number.isFinite(siderealLongitude))throw new TypeError('Sidereal longitude must be finite.');
 const lon=wrap(siderealLongitude),signIndex=Math.floor(lon/30),withinSign=lon-signIndex*30;
 const withinSignSegment=Math.min(8,Math.floor(withinSign*9/30+1e-12));
 const startOffset=[0,8,4][signIndex%3];
 return (signIndex+startOffset+withinSignSegment)%12;
}
function navamsaLongitude(siderealLongitude){
 const lon=wrap(siderealLongitude),signIndex=Math.floor(lon/30),withinSign=lon-signIndex*30;
 const segmentSize=30/9,segment=Math.min(8,Math.floor(withinSign*9/30+1e-12));
 const withinSegment=withinSign-segment*segmentSize;
 return wrap(parashariNavamsaSignIndex(lon)*30+withinSegment*9);
}
function validateNavamsaEvidence({fixtures,metadata}={}){
 const issues=[];
 if(!Array.isArray(fixtures)||!fixtures.length)return {status:'REVIEW',fixtureCount:0,rows:[],issues:['No independent Navamsa fixtures supplied.'],limitations:['No divisional chart comparison performed.']};
 if(metadata?.scheme!=='Parashari'||!metadata?.source||!metadata?.version||!metadata?.ayanamsa||!metadata?.ayanamsaModel)issues.push('Named Parashari scheme, independent source/version and ayanamsa model are required.');
 const rows=[],seen=new Set();
 for(let i=0;i<fixtures.length;i++){
  const f=fixtures[i],id=f?.id??String(i),row={id};
  if(seen.has(id)){row.status='INVALID';issues.push('Duplicate fixture ID '+id+'.');rows.push(row);continue;}seen.add(id);
  if(!f||!Number.isFinite(f.siderealLongitude)||f.siderealLongitude<0||f.siderealLongitude>=360||!Number.isInteger(f.referenceD9SignIndex)||f.referenceD9SignIndex<0||f.referenceD9SignIndex>11||!Number.isInteger(f.engineD9SignIndex)||f.engineD9SignIndex<0||f.engineD9SignIndex>11||!f.sourceRecord||!f.calculationId){row.status='INVALID';issues.push('Fixture '+id+' is incomplete or invalid.');rows.push(row);continue;}
  row.expectedD9SignIndex=parashariNavamsaSignIndex(f.siderealLongitude);
  row.engineSelfConsistent=f.engineD9SignIndex===row.expectedD9SignIndex;row.referenceAgreement=f.referenceD9SignIndex===row.expectedD9SignIndex;
  row.status=!row.engineSelfConsistent?'FAIL':row.referenceAgreement?'PASS':'MISMATCH';
  if(!row.engineSelfConsistent)issues.push('Engine D9 sign differs from the implemented Parashari mapping for '+id+'.');
  else if(!row.referenceAgreement)issues.push('Independent reference D9 sign mismatch for '+id+'.');
  rows.push(row);
 }
 const failed=rows.some(r=>['INVALID','FAIL','MISMATCH'].includes(r.status)),review=issues.length>0||rows.some(r=>r.status==='REVIEW');
 return {status:failed?'FAIL':review?'REVIEW':'PASS',fixtureCount:rows.length,metadata:metadata??null,rows,issues,limitations:['This checks D9 sign mapping only, not full D9 chart interpretation or the accuracy of the input sidereal longitude.','Ayanamsa and divisional-chart tradition must match the independent reference exactly.','No external reference fixtures are included by default.']};
}
module.exports={parashariNavamsaSignIndex,navamsaLongitude,validateNavamsaEvidence};
