const wrap=x=>((x%360)+360)%360;
const angularDifference=(a,b)=>((b-a+540)%360)-180;
function validateStationEvidence({fixtures,metadata,maximumSpeedDifferenceDegPerDay=0.02,maximumStationSpeedDegPerDay=0.05}={}){
 const issues=[];
 if(!Array.isArray(fixtures)||fixtures.length<3)return {status:'REVIEW',fixtureCount:Array.isArray(fixtures)?fixtures.length:0,rows:[],issues:['At least three ordered samples (before, near, after station) are required.'],limitations:['No station validation performed.']};
 if(!metadata?.provider||!metadata?.version||!metadata?.frame||!metadata?.timeScale||!metadata?.body)issues.push('Provider/version, frame, time scale and body are required.');
 const rows=[],seen=new Set();
 for(let i=0;i<fixtures.length;i++){
  const f=fixtures[i],id=f?.id??String(i),row={id};
  if(seen.has(id)){row.status='INVALID';issues.push('Duplicate sample '+id+'.');rows.push(row);continue;}seen.add(id);
  if(!f||!Number.isFinite(Date.parse(f.utc))||!Number.isFinite(f.longitude)||f.longitude<0||f.longitude>=360||!Number.isFinite(f.referenceSpeedDegPerDay)||!Number.isFinite(f.engineSpeedDegPerDay)||!f.sourceRecord||!f.calculationId){row.status='INVALID';issues.push('Sample '+id+' is invalid or incomplete.');rows.push(row);continue;}
  row.speedDifference=Math.abs(f.referenceSpeedDegPerDay-f.engineSpeedDegPerDay);
  row.status=row.speedDifference>maximumSpeedDifferenceDegPerDay?'FAIL':'PASS';
  if(row.status==='FAIL')issues.push('Speed mismatch for '+id+'.');
  rows.push({...row,utc:f.utc,longitude:f.longitude,referenceSpeedDegPerDay:f.referenceSpeedDegPerDay,engineSpeedDegPerDay:f.engineSpeedDegPerDay});
 }
 const valid=rows.filter(r=>r.status==='PASS').sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc));
 let bracket=null;
 if(valid.length===fixtures.length){
  const near=valid.reduce((best,r)=>Math.abs(r.engineSpeedDegPerDay)<Math.abs(best.engineSpeedDegPerDay)?r:best,valid[0]);
  const before=valid.filter(r=>Date.parse(r.utc)<Date.parse(near.utc)).at(-1);
  const after=valid.find(r=>Date.parse(r.utc)>Date.parse(near.utc));
  if(!before||!after){issues.push('Station sample must have observations on both sides.');}
  else{
   const beforeDirect=before.engineSpeedDegPerDay>0,afterDirect=after.engineSpeedDegPerDay>0;
   bracket={before:before.id,near:near.id,after:after.id,signChange:beforeDirect!==afterDirect,nearStation:Math.abs(near.engineSpeedDegPerDay)<=maximumStationSpeedDegPerDay};
   if(!bracket.signChange||!bracket.nearStation)issues.push('Samples do not demonstrate a direction reversal with a near-zero station sample.');
   const dt=(Date.parse(after.utc)-Date.parse(before.utc))/86400000;
   const finiteRate=angularDifference(before.longitude,after.longitude)/dt;
   bracket.finiteDifferenceRateDegPerDay=finiteRate;
   if(Math.sign(finiteRate)!==Math.sign(before.engineSpeedDegPerDay)&&Math.sign(finiteRate)!==Math.sign(after.engineSpeedDegPerDay)&&Math.abs(finiteRate)>maximumStationSpeedDegPerDay)issues.push('Finite-difference trend is inconsistent with reported speeds.');
  }
 }
 const failed=rows.some(r=>r.status==='INVALID'||r.status==='FAIL');
 return {status:failed?'FAIL':issues.length?'REVIEW':'PASS',fixtureCount:rows.length,metadata:metadata??null,rows,bracket,issues,limitations:['Station timing and speed are validated only against the supplied reference samples.','Samples must be dense enough to bracket the station; a single daily difference is not a precision station-time method.','This does not validate the ephemeris model outside the sampled interval.']};
}
module.exports={validateStationEvidence,angularDifference};
