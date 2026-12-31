const crypto=require('node:crypto');

const EXPECTED_SOURCE='NASA/JPL Horizons API';
const REQUIRED_API_VERSION='1.3';

function parseHorizonsVectorResponse({rawBytes,expectedApiVersion=REQUIRED_API_VERSION,expectedSource=EXPECTED_SOURCE}={}){
 const issues=[];
 if(!Buffer.isBuffer(rawBytes)&&!(rawBytes instanceof Uint8Array)){
  return {status:'FAIL',issues:['Exact raw JSON response bytes must be supplied as a Buffer or Uint8Array.']};
 }
 const bytes=Buffer.from(rawBytes);
 const responseSha256=crypto.createHash('sha256').update(bytes).digest('hex');
 let payload;
 try{payload=JSON.parse(bytes.toString('utf8'));}
 catch{return {status:'FAIL',responseSha256,issues:['Raw response bytes are not valid UTF-8 JSON.']};}
 if(!payload||typeof payload!=='object'||Array.isArray(payload)){
  return {status:'FAIL',responseSha256,issues:['JSON response must be an object.']};
 }
 if(payload.error!==undefined){
  const message=typeof payload.error==='string'?payload.error:'Horizons returned an error field.';
  return {status:'FAIL',responseSha256,signature:payload.signature??null,issues:[message]};
 }
 const signature=payload.signature;
 if(!signature||typeof signature!=='object'||Array.isArray(signature)){
  issues.push('JSON response is missing its signature object.');
 }else{
  if(signature.source!==expectedSource)issues.push('JSON signature source does not match the expected NASA/JPL Horizons API source.');
  if(signature.version!==expectedApiVersion)issues.push('JSON signature version does not match the pinned expected API version.');
 }
 if(typeof payload.result!=='string'||!payload.result.trim()){
  issues.push('JSON response is missing a non-empty textual result field.');
 }
 if(issues.length)return {status:'FAIL',responseSha256,signature:signature??null,issues};
 const resultText=payload.result;
 const startTokens=resultText.match(/\$\$SOE/g)||[];
 const endTokens=resultText.match(/\$\$EOE/g)||[];
 if(startTokens.length!==1||endTokens.length!==1){
  return {status:'REVIEW',responseSha256,signature:{source:signature.source,version:signature.version},issues:['Expected exactly one $$SOE and one $$EOE marker in the Horizons result; no vector rows were extracted.'],limitations:['The result text is retained verbatim. No attempt is made to infer missing ephemeris rows or conventions.']};
 }
 const start=resultText.indexOf('$$SOE'),end=resultText.indexOf('$$EOE');
 if(end<=start)return {status:'FAIL',responseSha256,signature,issues:['Horizons $$EOE marker occurs before $$SOE.']};
 const headerText=resultText.slice(0,start);
 const ephemerisText=resultText.slice(start+'$$SOE'.length,end);
 const trailingText=resultText.slice(end+'$$EOE'.length);
 const headerLabels=['Target body name','Center body name','Center-site name','Output units','Output format','Reference frame','Coordinate system','Time scale','Vector table','Aberration correction','Center geodetic','Center pole/equ'];
 const headerFields={};
 for(const label of headerLabels){
  const escaped=label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const match=headerText.match(new RegExp('^\\s*'+escaped+'\\s*:\\s*(.*?)\\s*$','im'));
  headerFields[label]=match?match[1]:null;
 }
 return {
  status:'PASS',
  responseSha256,
  signature:{source:signature.source,version:signature.version},
  resultText,
  headerText,
  headerFields,
  ephemerisText,
  trailingText,
  rowCount:ephemerisText.split(/\r?\n/).filter(line=>line.trim().length>0).length,
  limitations:[
   'The exact raw response digest is computed before JSON parsing; parsed text is not a substitute for retained original bytes.',
   'The Horizons API result field is a textual report. Header fields are extracted only when their literal labels are present; null means not found, not a default.',
   'This parser does not prove that request parameters were honored, that the selected target/centre is scientifically appropriate, or that time/frame transformations are correct.',
   'A passing parse is not an astronomical accuracy certification.'
  ]
 };
}
module.exports={parseHorizonsVectorResponse,REQUIRED_API_VERSION,EXPECTED_SOURCE};
