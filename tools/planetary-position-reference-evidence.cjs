const ALLOWED_BODIES=new Set(['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
const norm=x=>((x%360)+360)%360;
const longitudeDifference=(a,b)=>{const d=Math.abs(norm(a)-norm(b));return Math.min(d,360-d);};
const isUtcInstant=value=>{if(typeof value!=='string')return false;const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?Z$/.exec(value);if(!m)return false;const d=new Date(value);return Number.isFinite(d.getTime())&&d.getUTCFullYear()===Number(m[1])&&d.getUTCMonth()+1===Number(m[2])&&d.getUTCDate()===Number(m[3])&&d.getUTCHours()===Number(m[4])&&d.getUTCMinutes()===Number(m[5])&&d.getUTCSeconds()===Number(m[6]);};
const isSha256=value=>typeof value==='string'&&/^[a-f0-9]{64}$/i.test(value);
function validatePlanetaryPositionEvidence({fixtures,metadata,maximumLongitudeDifferenceArcsec=60,maximumLatitudeDifferenceArcsec=60}={}){
 const issues=[];
 if(!Array.isArray(fixtures)||fixtures.length===0)return {status:'REVIEW',fixtureCount:0,rows:[],issues:['No independent planetary-position reference fixtures supplied.'],limitations:['No numerical comparison has been performed.']};
 const required=['provider','model','version','apiVersion','targetId','targetCenter','referenceFrame','referencePlane','equinox','timeScale','center','correctionMode','frameTransformation','timeConversion','retrievedAt','sourceUrl','rawResponseSha256'];
 if(metadata?.provider!=='JPL Horizons')issues.push('Reference provider must be JPL Horizons.');
 for(const key of required)if(!metadata?.[key])issues.push('Missing metadata: '+key+'.');
 if(metadata?.referenceFrame!=='true-ecliptic-of-date')issues.push('Reference coordinates must be normalized to true ecliptic of date.');
 if(metadata?.correctionMode!=='LT-no-stellar-aberration')issues.push('Correction convention must be light-time corrected without stellar aberration.');
 if(metadata?.center!=='500@399')issues.push('Reference centre must be geocentric Earth centre 500@399.');
 if(!isUtcInstant(metadata?.retrievedAt))issues.push('Metadata retrieval time must be a valid UTC instant ending in Z.');
 if(!isSha256(metadata?.rawResponseSha256))issues.push('Metadata raw-response SHA-256 must be 64 hexadecimal characters.');
 if(!Number.isFinite(maximumLongitudeDifferenceArcsec)||maximumLongitudeDifferenceArcsec<=0||!Number.isFinite(maximumLatitudeDifferenceArcsec)||maximumLatitudeDifferenceArcsec<=0)issues.push('Angular tolerances must be positive finite arcseconds.');
 const seen=new Set(),rows=[];
 for(let i=0;i<fixtures.length;i++){
  const f=fixtures[i],id=f?.id??String(i),row={id};
  if(seen.has(id)){row.status='INVALID';row.issue='Duplicate fixture ID.';issues.push('Duplicate fixture ID: '+id+'.');rows.push(row);continue;}seen.add(id);
  const isSun=f?.body==='Sun';
  const latitudeValid=isSun?f.referenceLatitudeDeg===null&&f.engineLatitudeDeg===null:Number.isFinite(f?.referenceLatitudeDeg)&&Number.isFinite(f?.engineLatitudeDeg)&&Math.abs(f.referenceLatitudeDeg)<=90&&Math.abs(f.engineLatitudeDeg)<=90;
  const valid=f&&ALLOWED_BODIES.has(f.body)&&isUtcInstant(f.utc)&&Number.isFinite(f.referenceLongitudeDeg)&&Number.isFinite(f.engineLongitudeDeg)&&latitudeValid&&f.referenceLongitudeDeg>=0&&f.referenceLongitudeDeg<360&&f.engineLongitudeDeg>=0&&f.engineLongitudeDeg<360;
  if(!valid){row.status='INVALID';issues.push('Fixture '+id+' is invalid.');rows.push(row);continue;}
  const conventionFields=['targetId','targetCenter','referenceFrame','referencePlane','equinox','timeScale','center','correctionMode','frameTransformation','timeConversion'];
  const mismatched=conventionFields.filter(k=>!f[k]||f[k]!==metadata?.[k]);
  if(mismatched.length){row.status='REVIEW';issues.push('Fixture '+id+' has incompatible or incomplete conventions: '+mismatched.join(', ')+'.');rows.push(row);continue;}
  if(!f.sourceUrl||!isUtcInstant(f.retrievedAt)||!isSha256(f.rawResponseSha256)){row.status='REVIEW';issues.push('Fixture '+id+' lacks a valid source URL, UTC retrieval time or 64-character raw-response SHA-256 digest.');rows.push(row);continue;}
  const lon=longitudeDifference(f.referenceLongitudeDeg,f.engineLongitudeDeg)*3600;
  const lat=isSun?null:Math.abs(f.referenceLatitudeDeg-f.engineLatitudeDeg)*3600;
  row.longitudeDifferenceArcsec=Number(lon.toFixed(4));row.latitudeDifferenceArcsec=lat===null?null:Number(lat.toFixed(4));row.latitudeComparison=isSun?'NOT_AVAILABLE_FROM_CORE':'COMPARED';
  row.status=lon<=maximumLongitudeDifferenceArcsec&&(lat===null||lat<=maximumLatitudeDifferenceArcsec)?'PASS':'MISMATCH';
  if(row.status==='MISMATCH')issues.push('Fixture '+id+' exceeds angular tolerance.');
  rows.push(row);
 }
 const failed=rows.some(r=>r.status==='INVALID'||r.status==='MISMATCH'),incomplete=issues.length>0||rows.some(r=>r.status==='REVIEW');
 return {status:failed?'FAIL':incomplete?'REVIEW':'PASS',fixtureCount:rows.length,metadata:metadata??null,maximumLongitudeDifferenceArcsec,maximumLatitudeDifferenceArcsec,rows,issues,limitations:['This validator checks supplied fixtures; it does not retrieve or authenticate JPL Horizons responses.','A syntactically valid SHA-256 digest is provenance metadata only; this validator does not recompute it against retained raw response bytes.','The declared coordinate-frame, time-scale, target-centre and correction transformations require independent implementation review.','Passing this test does not validate ayanamsha, Ascendant, divisional charts, houses, nakshatra boundaries or astrological interpretation.']};
}
module.exports={validatePlanetaryPositionEvidence,longitudeDifference};
