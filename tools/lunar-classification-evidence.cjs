const wrap=x=>((x%360)+360)%360;
function classifySiderealLongitude(longitude){
 if(!Number.isFinite(longitude))throw new TypeError('Sidereal longitude must be finite.');
 const lon=wrap(longitude),nakSpan=360/27,padaSpan=nakSpan/4,navSpan=30/9;
 const nakshatraIndex=Math.floor(lon/nakSpan);
 const pada=Math.floor((lon-nakshatraIndex*nakSpan)/padaSpan)+1;
 return {signIndex:Math.floor(lon/30),nakshatraIndex,pada,navamsaSignIndex:Math.floor(lon/navSpan)%12};
}
function validateLunarClassificationEvidence({fixtures,metadata}={}){
 const issues=[];
 if(!Array.isArray(fixtures)||fixtures.length===0)return {status:'REVIEW',fixtureCount:0,rows:[],issues:['No lunar classification fixtures supplied.'],limitations:['No classification comparison performed.']};
 if(!metadata?.ayanamsa||!metadata?.ayanamsaModel||!metadata?.referenceSource||!metadata?.referenceFrame||!metadata?.epoch)issues.push('Ayanamsa, ayanamsa model, reference source, frame and epoch are required.');
 const seen=new Set(),rows=[];
 for(let i=0;i<fixtures.length;i++){
  const f=fixtures[i],id=f?.id??String(i),row={id};
  if(seen.has(id)){row.status='INVALID';issues.push('Duplicate fixture ID: '+id+'.');rows.push(row);continue;}seen.add(id);
  if(!f||!Number.isFinite(f.referenceSiderealMoonLongitude)||!Number.isFinite(f.engineSiderealMoonLongitude)||f.referenceSiderealMoonLongitude<0||f.referenceSiderealMoonLongitude>=360||f.engineSiderealMoonLongitude<0||f.engineSiderealMoonLongitude>=360||!f.referenceSourceRecord||!f.engineCalculationId){row.status='INVALID';issues.push('Fixture '+id+' lacks valid longitudes or traceable calculation references.');rows.push(row);continue;}
  const expected=classifySiderealLongitude(f.referenceSiderealMoonLongitude),engine=classifySiderealLongitude(f.engineSiderealMoonLongitude);
  const reported=f.engineClassification;
  const fields=['signIndex','nakshatraIndex','pada','navamsaSignIndex'];
  if(!reported||fields.some(k=>!Number.isInteger(reported[k]))){row.status='REVIEW';issues.push('Fixture '+id+' lacks complete engine classification fields.');rows.push(row);continue;}
  row.referenceClassification=expected;row.recomputedEngineClassification=engine;
  row.engineSelfConsistent=fields.every(k=>reported[k]===engine[k]);
  row.referenceAgreement=fields.every(k=>reported[k]===expected[k]);
  row.status=!row.engineSelfConsistent?'FAIL':row.referenceAgreement?'PASS':'MISMATCH';
  if(!row.engineSelfConsistent)issues.push('Fixture '+id+' engine classification does not match its own sidereal longitude.');
  else if(!row.referenceAgreement)issues.push('Fixture '+id+' differs from reference-derived sign/nakshatra/pada/navamsa classification.');
  rows.push(row);
 }
 const failed=rows.some(r=>r.status==='INVALID'||r.status==='FAIL'||r.status==='MISMATCH');
 const incomplete=issues.length>0||rows.some(r=>r.status==='REVIEW');
 return {status:failed?'FAIL':incomplete?'REVIEW':'PASS',fixtureCount:rows.length,metadata:metadata??null,rows,issues,limitations:['Classification agreement is sensitive to the selected ayanamsa and its exact definition.','This checks discrete sign, nakshatra, pada and navamsa assignment only; it does not certify the underlying ephemeris or ayanamsa.','Boundary-focused fixtures must be supplied from independently sourced longitudes.']};
}
module.exports={classifySiderealLongitude,validateLunarClassificationEvidence};
