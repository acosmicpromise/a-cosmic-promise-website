const HOURS=24;
const normHours=x=>((x%HOURS)+HOURS)%HOURS;
const hourDifference=(a,b)=>{const d=Math.abs(normHours(a)-normHours(b));return Math.min(d,HOURS-d);};
function validateSiderealReferenceEvidence({fixtures,metadata,maximumDifferenceSeconds=0.5}={}){
 const issues=[];
 if(!Array.isArray(fixtures)||fixtures.length===0) return {status:'REVIEW',fixtureCount:0,issues:['No independent sidereal-time reference fixtures supplied.'],limitations:['No numerical comparison has been performed.']};
 if(!metadata||metadata.provider!=='USNO'&&metadata.provider!=='SOFA/ERFA') issues.push('Reference provider must be explicitly identified as USNO or SOFA/ERFA.');
 if(!metadata?.model||!metadata?.version) issues.push('Reference model and version are required.');
 if(!metadata?.timeScale||!metadata?.utcUt1Assumption||!metadata?.ttUt1Assumption) issues.push('UT1/TT input assumptions must be recorded.');
 if(!Number.isFinite(maximumDifferenceSeconds)||maximumDifferenceSeconds<=0) issues.push('A positive sidereal-time tolerance in seconds is required.');
 const rows=[];
 for(let i=0;i<fixtures.length;i++){
  const f=fixtures[i],row={id:f?.id??String(i)};
  if(!f||!Number.isFinite(Date.parse(f.utc))||!Number.isFinite(f.longitudeDeg)||f.longitudeDeg < -180||f.longitudeDeg>180||!Number.isFinite(f.referenceGastHours)||f.referenceGastHours<0||f.referenceGastHours>=24){
   row.status='INVALID';row.issue='Fixture needs valid UTC, longitude and reference GAST in [0,24).';issues.push('Fixture '+row.id+' is invalid.');rows.push(row);continue;
  }
  if(!Number.isFinite(f.engineGastHours)||f.engineGastHours<0||f.engineGastHours>=24){
   row.status='REVIEW';row.issue='Engine GAST result missing or outside [0,24).';issues.push('Fixture '+row.id+' has no valid engine GAST result.');rows.push(row);continue;
  }
  const seconds=hourDifference(f.engineGastHours,f.referenceGastHours)*3600;
  row.differenceSeconds=Number(seconds.toFixed(6));
  row.status=seconds<=maximumDifferenceSeconds?'PASS':'MISMATCH';
  if(row.status==='MISMATCH') issues.push('Fixture '+row.id+' exceeds sidereal-time tolerance.');
  if(!Number.isFinite(f.referenceEquationOfEquinoxesSeconds)||!Number.isFinite(f.referenceGmstHours)||!Number.isFinite(f.engineGmstHours)){
   row.equationOfEquinoxesStatus='NOT_ASSESSED';
   issues.push('Fixture '+row.id+' lacks GMST or equation-of-equinoxes data.');
  }else{
   const eqeqFromTimes=hourDifference(f.referenceGastHours,f.engineGmstHours)*3600;
   const eqeqExpected=Math.abs(f.referenceEquationOfEquinoxesSeconds);
   row.equationOfEquinoxesDifferenceSeconds=Number(Math.abs(eqeqFromTimes-eqeqExpected).toFixed(6));
   row.equationOfEquinoxesStatus=row.equationOfEquinoxesDifferenceSeconds<=maximumDifferenceSeconds?'PASS':'MISMATCH';
   if(row.equationOfEquinoxesStatus==='MISMATCH') issues.push('Fixture '+row.id+' GAST-GMST does not agree with supplied equation of equinoxes.');
  }
  if(!Number.isFinite(f.engineLocalGastHours)){
   row.localSiderealStatus='NOT_ASSESSED';issues.push('Fixture '+row.id+' lacks engine local apparent sidereal time.');
  }else{
   const expected=normHours(f.engineGastHours+f.longitudeDeg/15);
   const localSeconds=hourDifference(f.engineLocalGastHours,expected)*3600;
   row.localSiderealDifferenceSeconds=Number(localSeconds.toFixed(6));
   row.localSiderealStatus=localSeconds<=maximumDifferenceSeconds?'PASS':'MISMATCH';
   if(row.localSiderealStatus==='MISMATCH') issues.push('Fixture '+row.id+' local apparent sidereal time does not equal GAST plus east-positive longitude.');
  }
  rows.push(row);
 }
 const failed=rows.some(r=>r.status==='INVALID'||r.status==='MISMATCH'||r.equationOfEquinoxesStatus==='MISMATCH'||r.localSiderealStatus==='MISMATCH');
 const incomplete=issues.length>0||rows.some(r=>r.status==='REVIEW'||r.equationOfEquinoxesStatus==='NOT_ASSESSED'||r.localSiderealStatus==='NOT_ASSESSED');
 return {status:failed?'FAIL':incomplete?'REVIEW':'PASS',fixtureCount:rows.length,metadata:metadata??null,maximumDifferenceSeconds,rows,issues,limitations:['This module checks supplied reference records; it does not generate or authenticate them.','Reference values must include documented UT1 and TT assumptions.','Passing sidereal-time fixtures does not validate obliquity, Ascendant geometry, ayanamsa or chart interpretation.']};
}
module.exports={validateSiderealReferenceEvidence,hourDifference};
