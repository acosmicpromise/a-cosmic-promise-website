const TOP_KEYS=new Set(['schemaVersion','datasetId','metadata','fixtures']);
const META_KEYS=new Set(['provider','model','version','apiVersion','targetId','targetCenter','referenceFrame','referencePlane','equinox','timeScale','center','correctionMode','frameTransformation','timeConversion','retrievedAt','sourceUrl','rawResponseSha256']);
const FIXTURE_KEYS=new Set(['id','utc','body','targetId','targetCenter','referenceLongitudeDeg','referenceLatitudeDeg','referenceFrame','referencePlane','equinox','timeScale','center','correctionMode','frameTransformation','timeConversion','sourceUrl','retrievedAt','rawResponseSha256']);
const BODIES=new Set(['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
const ID=/^[a-z0-9][a-z0-9._-]{2,79}$/;
const SHA=/^[a-f0-9]{64}$/i;
const ISO_UTC=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/;
function hasOnlyKeys(value,allowed){return value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>allowed.has(k));}
function validIso(value){if(typeof value!=='string'||!ISO_UTC.test(value))return false;const m=/^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.(\\d{1,9}))?Z$/.exec(value);if(!m)return false;const d=new Date(value);return Number.isFinite(d.getTime())&&d.getUTCFullYear()===Number(m[1])&&d.getUTCMonth()+1===Number(m[2])&&d.getUTCDate()===Number(m[3])&&d.getUTCHours()===Number(m[4])&&d.getUTCMinutes()===Number(m[5])&&d.getUTCSeconds()===Number(m[6]);}
function validUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname.length>0;}catch{return false;}}
function validatePublicReferenceFixturePack(pack){
 const issues=[],add=(where,message)=>issues.push(where+': '+message);
 if(!pack||typeof pack!=='object'||Array.isArray(pack))return {status:'FAIL',fixtureCount:0,issues:['Pack must be a JSON object.'],limitations:['Structural validation does not authenticate source data.']};
 if(!hasOnlyKeys(pack,TOP_KEYS))add('pack','Unexpected top-level field or invalid object.');
 if(pack.schemaVersion!==1)add('pack','schemaVersion must be 1.');
 if(typeof pack.datasetId!=='string'||!ID.test(pack.datasetId))add('pack','datasetId must be a neutral lowercase identifier.');
 const m=pack.metadata;
 if(!hasOnlyKeys(m,META_KEYS))add('metadata','Unexpected metadata field or invalid metadata object.');
 if(m?.provider!=='JPL Horizons')add('metadata','provider must be JPL Horizons.');
 const required=['model','version','apiVersion','targetId','targetCenter','referenceFrame','referencePlane','equinox','timeScale','center','correctionMode','frameTransformation','timeConversion'];
 for(const k of required)if(typeof m?.[k]!=='string'||!m[k].trim()||m[k].length>160)add('metadata','Missing or invalid '+k+'.');
 if(m?.referenceFrame!=='true-ecliptic-of-date')add('metadata','referenceFrame must identify the normalized true ecliptic-of-date frame.');
 if(m?.correctionMode!=='LT-no-stellar-aberration')add('metadata','correctionMode must identify LT with stellar aberration disabled.');
 if(m?.center!=='500@399')add('metadata','center must be geocentric Earth centre 500@399.');
 if(!validIso(m?.retrievedAt))add('metadata','retrievedAt must be an ISO-8601 UTC timestamp ending in Z.');
 if(!validUrl(m?.sourceUrl))add('metadata','sourceUrl must be an HTTPS URL.');
 if(!SHA.test(m?.rawResponseSha256??''))add('metadata','rawResponseSha256 must be a 64-character hexadecimal SHA-256 digest.');
 if(!Array.isArray(pack.fixtures)||pack.fixtures.length===0)add('fixtures','At least one public, non-identifying fixture is required.');
 const seen=new Set();
 for(let i=0;i<(Array.isArray(pack.fixtures)?pack.fixtures.length:0);i++){
  const f=pack.fixtures[i],w='fixtures['+i+']';
  if(!hasOnlyKeys(f,FIXTURE_KEYS)){add(w,'Unexpected field or invalid fixture object; free-text fields are not accepted.');continue;}
  if(typeof f.id!=='string'||!ID.test(f.id))add(w,'id must be a neutral lowercase identifier.');
  else if(seen.has(f.id))add(w,'duplicate fixture id.');else seen.add(f.id);
  if(!BODIES.has(f.body))add(w,'unsupported solar-system body.');
  if(!validIso(f.utc))add(w,'utc must be an ISO-8601 UTC timestamp ending in Z.');
  if(typeof f.targetId!=='string'||f.targetId!==m?.targetId)add(w,'targetId missing or differs from dataset metadata.');
  if(typeof f.targetCenter!=='string'||f.targetCenter!==m?.targetCenter)add(w,'targetCenter missing or differs from dataset metadata.');
  if(!Number.isFinite(f.referenceLongitudeDeg)||f.referenceLongitudeDeg<0||f.referenceLongitudeDeg>=360)add(w,'referenceLongitudeDeg must be in [0,360).');
  if(f.body==='Sun'?f.referenceLatitudeDeg!==null:(!Number.isFinite(f.referenceLatitudeDeg)||Math.abs(f.referenceLatitudeDeg)>90))add(w,'referenceLatitudeDeg must be null for Sun and numeric in [-90,90] for other bodies.');
  for(const k of ['referenceFrame','referencePlane','equinox','timeScale','center','correctionMode','frameTransformation','timeConversion'])if(typeof f[k]!=='string'||f[k]!==m?.[k])add(w,'missing or mismatched '+k+'.');
  if(!validUrl(f.sourceUrl))add(w,'sourceUrl must be an HTTPS URL.');
  if(!validIso(f.retrievedAt))add(w,'retrievedAt must be an ISO-8601 UTC timestamp ending in Z.');
  if(!SHA.test(f.rawResponseSha256??''))add(w,'rawResponseSha256 must be a 64-character hexadecimal SHA-256 digest.');
 }
 return {status:issues.length?'FAIL':'PASS',fixtureCount:Array.isArray(pack.fixtures)?pack.fixtures.length:0,datasetId:typeof pack.datasetId==='string'?pack.datasetId:undefined,issues,limitations:['This allow-list validates structure and provenance fields only; it does not authenticate source URLs, verify hashes against retained source bytes, or prove the source values are correct.','The declared frame/time transformations require independent implementation review and cannot be established by labels alone.','No customer names, birth data, coordinates, identifiers or chart outputs are accepted in this public fixture schema.']};
}
module.exports={validatePublicReferenceFixturePack};
