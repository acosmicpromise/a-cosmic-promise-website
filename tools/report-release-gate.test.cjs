const test=require('node:test');
const assert=require('node:assert/strict');
const {REQUIRED,evaluateReportRelease}=require('./report-release-gate.cjs');
test('incomplete report remains REVIEW and cannot carry founder signature',()=>{
 const x=evaluateReportRelease({});
 assert.equal(x.status,'REVIEW');
 assert.equal(x.releaseEligible,false);
 assert.equal(x.founderSignatureAllowed,false);
 assert.equal(x.watermarkRequired,true);
});
test('all evidence-backed gates are required for PASS',()=>{
 const evidence=Object.fromEntries(REQUIRED.map(k=>[k,{status:'PASS',evidenceRef:'evidence:'+k}]));
 const x=evaluateReportRelease(evidence);
 assert.equal(x.status,'PASS');
 assert.equal(x.founderSignatureAllowed,true);
});
test('one failed gate blocks release',()=>{
 const evidence=Object.fromEntries(REQUIRED.map(k=>[k,{status:'PASS',evidenceRef:'evidence:'+k}]));
 evidence.independentReferenceCheck={status:'FAIL',reason:'Reference mismatch'};
 const x=evaluateReportRelease(evidence);
 assert.equal(x.status,'FAIL');
 assert.equal(x.releaseEligible,false);
});

test('empty or non-string evidence references cannot pass a release gate',()=>{
 const empty=Object.fromEntries(REQUIRED.map(k=>[k,{status:'PASS',evidenceRef:'evidence:'+k}]));
 empty.d9={status:'PASS',evidenceRef:''};
 assert.equal(evaluateReportRelease(empty).status,'REVIEW');
 const malformed=Object.fromEntries(REQUIRED.map(k=>[k,{status:'PASS',evidenceRef:'evidence:'+k}]));
 malformed.d9={status:'PASS',evidenceRef:{}};
 assert.equal(evaluateReportRelease(malformed).status,'REVIEW');
});

test('unresolved contradiction review blocks customer release',()=>{
 const evidence=Object.fromEntries(REQUIRED.map(k=>[k,{status:'PASS',evidenceRef:'evidence:'+k}]));
 evidence.contradictionReview={status:'REVIEW',evidenceRef:'contradictions:unresolved'};
 const x=evaluateReportRelease(evidence);
 assert.equal(x.status,'REVIEW');
 assert.equal(x.releaseEligible,false);
 assert.equal(x.founderSignatureAllowed,false);
 assert.ok(x.blockedReasons.some(reason=>reason.startsWith('contradictionReview:')));
});
