const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {validatePublicReferenceFixturePack}=require('./public-reference-fixture-pack.cjs');
const {verifyPublicReferenceFixtureHashes}=require('./verify-public-reference-fixture-hashes.cjs');
const {verifyPublicReferenceCaptureRecords}=require('./verify-public-reference-capture-records.cjs');
const {generatePublicEngineSamples}=require('./public-engine-sample-generator.cjs');
const {comparePublicReferencePack}=require('./public-reference-comparison-bridge.cjs');
function runPublicReferenceComparison({pack,core,rawResponses,captureRecords,maximumLongitudeDifferenceArcsec=60,maximumLatitudeDifferenceArcsec=60}={}){
 const packCheck=validatePublicReferenceFixturePack(pack);
 if(packCheck.status!=='PASS')return {status:'FAIL',comparisonPerformed:false,issues:packCheck.issues};
 const hashes=verifyPublicReferenceFixtureHashes(pack,rawResponses);
 if(hashes.status!=='PASS'){
  const onlyMissing=rawResponses==null||(hashes.issues.length>0&&hashes.issues.every(issue=>issue.endsWith('raw response bytes were not supplied.')));
  return {status:onlyMissing?'REVIEW':'FAIL',comparisonPerformed:false,hashVerificationStatus:'FAIL',verifiedRawResponseCount:hashes.verifiedCount,issues:hashes.issues,limitations:hashes.limitations};
 }
 const provenance=verifyPublicReferenceCaptureRecords({pack,captureRecords,rawResponses});
 if(provenance.status!=='PASS')return {status:provenance.status==='REVIEW'?'REVIEW':'FAIL',comparisonPerformed:false,hashVerificationStatus:'PASS',verifiedRawResponseCount:hashes.verifiedCount,captureProvenanceStatus:provenance.status,issues:provenance.issues,limitations:provenance.limitations};
 const engineSamples=generatePublicEngineSamples({fixtures:pack.fixtures,core});
 const result=comparePublicReferencePack({pack,engineSamples,maximumLongitudeDifferenceArcsec,maximumLatitudeDifferenceArcsec});
 return {...result,engineSampleCount:engineSamples.length,hashVerificationStatus:'PASS',verifiedRawResponseCount:hashes.verifiedCount,captureProvenanceStatus:'PASS'};
}
async function runPublicReferenceComparisonFiles({inputPath,corePath,rawResponses,captureRecords,outputPath,maximumLongitudeDifferenceArcsec=60,maximumLatitudeDifferenceArcsec=60}={}){
 if(typeof inputPath!=='string'||!inputPath||typeof corePath!=='string'||!corePath)throw new TypeError('Explicit public fixture and built core paths are required');
 const input=path.resolve(inputPath),coreFile=path.resolve(corePath);
 const pack=JSON.parse(fs.readFileSync(input,'utf8'));
 const core=await import(pathToFileURL(coreFile).href);
 const result=runPublicReferenceComparison({pack,core,rawResponses,captureRecords,maximumLongitudeDifferenceArcsec,maximumLatitudeDifferenceArcsec});
 if(outputPath){
  const out=path.resolve(outputPath);
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out,JSON.stringify(result,null,2)+'\\n',{mode:0o600});
 }
 return result;
}
module.exports={runPublicReferenceComparison,runPublicReferenceComparisonFiles};
