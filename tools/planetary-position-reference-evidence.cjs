const ALLOWED_BODIES=new Set(['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
const norm=x=>((x%360)+360)%360;
const longitudeDifference=(a,b)=>{const d=Math.abs(norm(a)-norm(b));return Math.min(d,360-d);};
function validatePlanetaryPositionEvidence({fixtures,metadata,maximumLongitudeDifferenceArcsec=60,maximumLatitudeDifferenceArcsec=60}={}){
 const issues=[];
 if(!Array.isArray(fixtures)||fixtures.length===0)return {status:'REVIEW',fixtureCount:0,rows:[],issues:['No independent planetary-position reference fixtures supplied.'],limitations:['No numerical comparison has been performed.']};
 const required=['provider','model','version','referenceFrame','equinox','timeScale','center','correctionMode','retrievedAt'];
 if(metadata?.provider!=='JPL Horizons')issues.push('Reference provider must be JPL Horizons.');
 for(const key of required)if(!metadata?.[key])issues.push('Missing metadata: '+key+'.');
 if(!Number.isFinite(maximumLongitudeDifferenceArcsec)||maximumLongitudeDifferenceArcsec<=0||!Number.isFinite(maximumLatitudeDifferenceArcsec)||maximumLatitudeDifferenceArcsec<=0)issues.push('Angular tolerances must be positive finite arcseconds.');
 const seen=new Set(),rows=[];
 for(let i=0;i<fixtures.length;i++){
  const f=fixtures[i],id=f?.id??String(i),row={id};
  if(seen.has(id)){row.status='INVALID';row.issue='Duplicate fixture ID.';issues.push('Duplicate fixture ID: '+id+'.');rows.push(row);continue;}seen.add(id);
  const isSun=f?.body==='Sun';
  const latitudeValid=isSun?f.referenceLatitudeDeg===null&&f.engineLatitudeDeg===null:Number.isFinite(f?.referenceLatitudeDeg)&&Number.isFinite(f?.engineLatitudeDeg)&&Math.abs(f.referenceLatitudeDeg)<=90&&Math.abs(f.engineLatitudeDeg)<=90;
  const valid=f&&ALLOWED_BODIES.has(f.body)&&Number.isFinite(Date.parse(f.utc))&&Number.isFinite(f.referenceLongitudeDeg)&&Number.isFinite(f.engineLongitudeDeg)&&latitudeValid&&f.referenceLongitudeDeg>=0&&f.referenceLongitudeDeg<360&&f.engineLongitudeDeg>=0&&f.engineLongitudeDeg<360;
  if(!valid){row.status='INVALID';row.issue='Fixture needs supported body, UTC, longitudes in [0,360), and valid body-specific latitudes.';issues.push('Fixture '+id+' is invalid.');rows.push(row);continue;}
  const conventionFields=['referenceFrame','equinox','timeScale','center','correctionMode'],mismatched=conventionFields.filter(k=>!f[k]||f[k]!==metadata?.[k]);
  if(mismatched.length){row.status='REVIEW';row.issue='Fixture convention metadata missing or differs from suite: '+mismatched.join(', ')+'.';issues.push('Fixture '+id+' has incompatible or incomplete coordinate/time conventions.');rows.push(row);continue;}
  if(!f.sourceUrl||!f.retrievedAt||!f.rawResponseSha256){row.status='REVIEW';row.issue='Source URL, retrieval time and raw-response SHA-256 are required.';issues.push('Fixture '+id+' lacks independently traceable source provenance.');rows.push(row);continue;}
  const lon=longitudeDifference(f.referenceLongitudeDeg,f.engineLongitudeDeg)*3600;
  const lat=isSun?null:Math.abs(f.referenceLatitudeDeg-f.engineLatitudeDeg)*3600;
  row.longitudeDifferenceArcsec=Number(lon.toFixed(4));row.latitudeDifferenceArcsec=lat===null?null:Number(lat.toFixed(4));row.latitudeComparison=isSun?'NOT_AVAILABLE_FROM_CORE':'COMPARED';
  row.status=lon<=maximumLongitudeDifferenceArcsec&&(lat===null||lat<=maximumLatitudeDifferenceArcsec)?'PASS':'MISMATCH';
  if(row.status==='MISMATCH')issues.push('Fixture '+id+' exceeds angular tolerance.');
  rows.push(row);
 }
 const failed=rows.some(r=>r.status==='INVALID'||r.status==='MISMATCH'),incomplete=issues.length>0||rows.some(r=>r.status==='REVIEW');
 return {status:failed?'FAIL':incomplete?'REVIEW':'PASS',fixtureCount:rows.length,metadata:metadata??null,maximumLongitudeDifferenceArcsec,maximumLatitudeDifferenceArcsec,rows,issues,limitations:['This validator checks supplied fixtures; it does not retrieve or authenticate JPL Horizons responses.','Coordinate-frame, time-scale, centre and correction-mode equivalence must be independently established.','Passing this test does not validate ayanamsa, divisional charts, house systems, nakshatra boundaries or astrological interpretation.']};
}
module.exports={validatePlanetaryPositionEvidence,longitudeDifference};
