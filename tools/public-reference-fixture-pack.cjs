const TOP_KEYS=new Set(['schemaVersion','datasetId','metadata','fixtures']);
const META_KEYS=new Set(['provider','model','version','referenceFrame','equinox','timeScale','center','correctionMode','retrievedAt','sourceUrl','rawResponseSha256']);
const FIXTURE_KEYS=new Set(['id','utc','body','referenceLongitudeDeg','referenceLatitudeDeg','referenceFrame','equinox','timeScale','center','correctionMode','sourceUrl','retrievedAt','rawResponseSha256']);
const BODIES=new Set(['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
const ID=/^[a-z0-9][a-z0-9._-]{2,79}$/;
const SHA=/^[a-f0-9]{64}$/i;
const ISO_UTC=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/;
function hasOnlyKeys(value,allowed){return value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>allowed.has(k));}
function validIso(value){return typeof value==='string'&&ISO_UTC.test(value)&&Number.isFinite(Date.parse(value));}
function validUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname.length>0;}catch{return false;}}
function validatePublicReferenceFixturePack(pack){
 const issues=[];
 const add=(where,message)=>issues.push(where+': '+message);
 if(!pack||typeof pack!=='object'||Array.isArray(pack))return {status:'FAIL',fixtureCount:0,issues:['Pack must be a JSON object.'],limitations:['Structural validation does not authenticate source data or prove the fixture contains no personal information.']};
 if(!hasOnlyKeys(pack,TOP_KEYS))add('pack','Unexpected top-level field or invalid object; only schemaVersion, datasetId, metadata and fixtures are allowed.');
 if(pack.schemaVersion!==1)add('pack','schemaVersion must be 1.');
 if(typeof pack.datasetId!=='string'||!ID.test(pack.datasetId))add('pack','datasetId must be a neutral lowercase identifier (3–80 characters).');
 const m=pack.metadata;
 if(!hasOnlyKeys(m,META_KEYS))add('metadata','Unexpected metadata field or invalid metadata object.');
 if(m?.provider!=='JPL Horizons')add('metadata','provider must be JPL Horizons for this pack type.');
 for(const k of ['model','version','referenceFrame','equinox','timeScale','center','correctionMode'])if(typeof m?.[k]!=='string'||!m[k].trim()||m[k].length>100)add('metadata','Missing or invalid '+k+'.');
 if(!validIso(m?.retrievedAt))add('metadata','retrievedAt must be an ISO-8601 UTC timestamp ending in Z.');
 if(m?.sourceUrl&&!validUrl(m.sourceUrl))add('metadata','sourceUrl must be an HTTPS URL.');
 if(m?.rawResponseSha256&&!SHA.test(m.rawResponseSha256))add('metadata','rawResponseSha256 must be a 64-character hexadecimal SHA-256 digest.');
 if(!Array.isArray(pack.fixtures)||pack.fixtures.length===0)add('fixtures','At least one public, non-identifying fixture is required.');
 const seen=new Set();
 for(let i=0;i<(Array.isArray(pack.fixtures)?pack.fixtures.length:0);i++){
  const f=pack.fixtures[i],where='fixtures['+i+']';
  if(!hasOnlyKeys(f,FIXTURE_KEYS)){add(where,'Unexpected field or invalid fixture object; personal or free-text fields are not accepted.');continue;}
  if(typeof f.id!=='string'||!ID.test(f.id))add(where,'id must be a neutral lowercase identifier.');
  else if(seen.has(f.id))add(where,'duplicate fixture id.');
  else seen.add(f.id);
  if(!BODIES.has(f.body))add(where,'unsupported solar-system body.');
  if(!validIso(f.utc))add(where,'utc must be an ISO-8601 UTC timestamp ending in Z.');
  if(!Number.isFinite(f.referenceLongitudeDeg)||f.referenceLongitudeDeg<0||f.referenceLongitudeDeg>=360)add(where,'referenceLongitudeDeg must be in [0,360).');
  if(f.body==='Sun'?(f.referenceLatitudeDeg!==null):( !Number.isFinite(f.referenceLatitudeDeg)||Math.abs(f.referenceLatitudeDeg)>90))add(where,'referenceLatitudeDeg must be null for Sun and numeric in [-90,90] for other bodies.');
  for(const k of ['referenceFrame','equinox','timeScale','center','correctionMode'])if(typeof f[k]!=='string'||f[k]!==m?.[k])add(where,'missing or mismatched '+k+'.');
  if(!validUrl(f.sourceUrl))add(where,'sourceUrl must be an HTTPS URL.');
  if(!validIso(f.retrievedAt))add(where,'retrievedAt must be an ISO-8601 UTC timestamp ending in Z.');
  if(!SHA.test(f.rawResponseSha256??''))add(where,'rawResponseSha256 must be a 64-character hexadecimal SHA-256 digest.');
 }
 return {status:issues.length?'FAIL':'PASS',fixtureCount:Array.isArray(pack.fixtures)?pack.fixtures.length:0,datasetId:typeof pack.datasetId==='string'?pack.datasetId:undefined,issues,limitations:['This allow-list validates structure and provenance fields only; it does not authenticate source URLs, verify hashes against retained source bytes, or prove the source values are correct.','No names, birth dates, birth times, birth coordinates, customer identifiers, chart outputs, or arbitrary free-text fields are part of this schema.','A valid pack must still be reviewed for source licensing and accidental personal information in external files or Git history.','This pack is for public non-identifying JPL Horizons planetary-position samples, not private birth-chart records or other reference domains.']};
}
module.exports={validatePublicReferenceFixturePack};
