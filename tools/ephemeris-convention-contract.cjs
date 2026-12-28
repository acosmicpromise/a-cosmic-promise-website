const BODIES=new Set(['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
const REQUIRED_COMMON=['referenceFrame','origin','timeArgument','timeScaleMapping'];
function validateCoreComparisonConvention({body,reference}={}){
 const issues=[];
 if(!BODIES.has(body))issues.push('Unsupported body.');
 if(!reference||typeof reference!=='object'||Array.isArray(reference))return {status:'REVIEW',body,issues:['Reference convention record is missing.'],limitations:['This is a convention gate, not a numerical accuracy test.']};
 for(const key of REQUIRED_COMMON)if(typeof reference[key]!=='string'||!reference[key].trim())issues.push('Missing convention field: '+key+'.');
 if(reference.referenceFrame!=='ECT_TRUE_ECLIPTIC_OF_DATE')issues.push('Reference frame must be explicitly converted to Astronomy Engine ECT true ecliptic of date.');
 if(reference.origin!=='EARTH_GEOCENTER')issues.push('Reference origin must be Earth geocenter.');
 if(reference.timeArgument!=='UTC_INSTANT_TO_ASTRONOMY_ENGINE_UT_TT_MODEL')issues.push('Time argument mapping to Astronomy Engine UT/TT model is not established.');
 if(reference.timeScaleMapping!=='UTC_TO_ENGINE_UT_TT_MODEL_DOCUMENTED')issues.push('UTC to Astronomy Engine UT/TT time-scale mapping must be explicitly documented.');
 if(body==='Sun'){
  if(reference.quantity!=='APPARENT_GEOCENTRIC_SUN_LONGITUDE')issues.push('Sun comparison must identify the apparent geocentric Sun longitude quantity.');
  if(reference.lightTimeCorrection!=='SUN_POSITION_MODEL')issues.push('Sun must document a compatible light-time treatment; do not use a generic geometric vector.');
  if(reference.aberrationCorrection!=='SUN_POSITION_MODEL')issues.push('Sun apparent correction semantics must be explicitly documented.');
  if(reference.latitudeAvailable!==false)issues.push('Core Sun wrapper exposes longitude only; reference latitude must remain unavailable for this comparison.');
 }else if(body==='Moon'){
  if(reference.quantity!=='GEOCENTRIC_MOON_POSITION')issues.push('Moon requires a distinct geocentric lunar-position comparison contract.');
  if(reference.lunarModel!=='EXPLICITLY_DOCUMENTED')issues.push('Moon reference model equivalence is not documented.');
  if(reference.lightTimeCorrection!=='NOT_APPLICABLE_TO_GEOMOON_PATH')issues.push('Moon GeoMoon path must not be mislabeled as the planetary GeoVector light-time path.');
 }else{
  if(reference.quantity!=='GEOCENTRIC_PLANET_POSITION')issues.push('Planet comparison must be geocentric.');
  if(reference.lightTimeCorrection!=='APPLIED')issues.push('GeoVector always applies light-time correction.');
  if(reference.aberrationCorrection!=='NOT_APPLIED')issues.push('Core calls GeoVector with aberration=false.');
 }
 const limitations=['Passing this gate only establishes that required convention declarations are present and match the documented core call path.','It does not authenticate a Horizons response, verify a coordinate transformation, compare numerical values, or certify astrological interpretation.'];
 return {status:issues.length?'REVIEW':'PASS',body,issues,limitations};
}
module.exports={validateCoreComparisonConvention};
