const crypto=require('node:crypto');
const RECORD_KEYS=new Set(['fixtureId','requestUrl','retrievedAt','apiVersion','targetId','center','fixtureUtc','requestedEpoch','requestedEpochTimeScale','timeConversionMethod','responseSha256']);
const ISO=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?Z$/;
const SHA=/^[a-f0-9]{64}$/i;
function validUtc(value){if(typeof value!=='string')return false;const m=ISO.exec(value);if(!m)return false;const d=new Date(value);return Number.isFinite(d.getTime())&&d.getUTCFullYear()===+m[1]&&d.getUTCMonth()+1===+m[2]&&d.getUTCDate()===+m[3]&&d.getUTCHours()===+m[4]&&d.getUTCMinutes()===+m[5]&&d.getUTCSeconds()===+m[6];}
function verifyPublicReferenceCaptureRecords({pack,captureRecords,rawResponses}={}){
 const issues=[];
 if(!pack||!Array.isArray(pack.fixtures)||!pack.fixtures.length)return {status:'FAIL',verifiedCount:0,issues:['A non-empty fixture pack is required.']};
 if(!Array.isArray(captureRecords)||captureRecords.length!==pack.fixtures.length)return {status:'REVIEW',verifiedCount:0,issues:['Exactly one capture record per fixture is required.']};
 if(!rawResponses||typeof rawResponses!=='object'||Array.isArray(rawResponses))return {status:'REVIEW',verifiedCount:0,issues:['Exact retained raw response bytes are required.']};
 const fixtureById=new Map(pack.fixtures.map(f=>[f.id,f]));
 const seen=new Set();let verifiedCount=0;
 for(let i=0;i<captureRecords.length;i++){
  const r=captureRecords[i],where='captureRecords['+i+']';
  if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).some(k=>!RECORD_KEYS.has(k))){issues.push(where+': invalid record shape or unexpected field.');continue;}
  if(typeof r.fixtureId!=='string'||seen.has(r.fixtureId)){issues.push(where+': missing or duplicate fixtureId.');continue;}
  seen.add(r.fixtureId);
  const f=fixtureById.get(r.fixtureId);
  if(!f){issues.push(where+': fixtureId does not exist in pack.');continue;}
  let url;
  try{url=new URL(r.requestUrl);}catch{issues.push(r.fixtureId+': requestUrl is invalid.');continue;}
  if(url.protocol!=='https:'||url.hostname!=='ssd-api.jpl.nasa.gov'||url.pathname!=='/api/horizons.api')issues.push(r.fixtureId+': requestUrl must target the official JPL Horizons API endpoint.');
  const param=(name)=>(url.searchParams.get(name)||'').replace(/^['"]|['"]$/g,'');
  if(param('COMMAND')!==r.targetId||r.targetId!==f.targetId)issues.push(r.fixtureId+': request target does not match fixture targetId.');
  if(param('format')!=='json'||param('EPHEM_TYPE')!=='VECTORS'||param('VEC_TABLE')!=='2'||param('VEC_CORR')!=='LT'||param('REF_SYSTEM')!=='ICRF'||param('REF_PLANE')!=='ECLIPTIC'||param('OUT_UNITS')!=='AU-D'||param('CSV_FORMAT')!=='YES')issues.push(r.fixtureId+': request is missing required explicit vector settings or has incompatible candidate settings.');
  if(param('TIME_TYPE')!==r.requestedEpochTimeScale)issues.push(r.fixtureId+': request time type does not match capture record.');
  if(param('CENTER')!==r.center||r.center!==f.center)issues.push(r.fixtureId+': request centre does not match fixture centre.');
  if(param('TLIST')!==r.requestedEpoch)issues.push(r.fixtureId+': requestedEpoch does not match the exact TLIST parameter.');
  if(!['TDB','UT'].includes(r.requestedEpochTimeScale))issues.push(r.fixtureId+': requestedEpochTimeScale must be TDB or UT.');
  if(!validUtc(r.fixtureUtc)||r.fixtureUtc!==f.utc)issues.push(r.fixtureId+': fixtureUtc does not match the fixture UTC instant.');
  if(typeof r.timeConversionMethod!=='string'||!r.timeConversionMethod.trim()||r.timeConversionMethod.length>200)issues.push(r.fixtureId+': explicit timeConversionMethod is required.');
  if(r.apiVersion!==pack.metadata?.apiVersion)issues.push(r.fixtureId+': API version does not match pack metadata.');
  if(!validUtc(r.retrievedAt)||r.retrievedAt!==f.retrievedAt)issues.push(r.fixtureId+': retrieval timestamp does not match fixture.');
  if(!SHA.test(r.responseSha256||'')||r.responseSha256.toLowerCase()!==f.rawResponseSha256.toLowerCase())issues.push(r.fixtureId+': capture digest does not match fixture digest.');
  const bytes=rawResponses[r.fixtureId];
  if(!Buffer.isBuffer(bytes)&&!(bytes instanceof Uint8Array))issues.push(r.fixtureId+': exact raw response bytes are missing.');
  else if(crypto.createHash('sha256').update(bytes).digest('hex')!==r.responseSha256.toLowerCase())issues.push(r.fixtureId+': raw response bytes do not match capture record digest.');
  else if(r.responseSha256.toLowerCase()===f.rawResponseSha256.toLowerCase())verifiedCount++;
 }
 for(const f of pack.fixtures)if(!seen.has(f.id))issues.push(f.id+': capture record is missing.');
 for(const id of Object.keys(rawResponses))if(!fixtureById.has(id))issues.push(id+': raw response does not correspond to a fixture.');
 return {status:issues.length?'FAIL':'PASS',verifiedCount,fixtureCount:pack.fixtures.length,issues,limitations:['This verifier binds request URL target, centre and exact TLIST token to fixture metadata and checks exact response bytes.','The caller must independently establish that the recorded time conversion is scientifically correct and that Horizons response headers confirm the requested solution, frame and correction mode.','A passing capture record does not prove astronomical accuracy or authenticate the transport endpoint.']};
}
module.exports={verifyPublicReferenceCaptureRecords};
