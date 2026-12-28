const test=require('node:test');
const assert=require('node:assert/strict');
const {validatePdfPreflight}=require('./pdf-preflight.cjs');
const page=n=>({pageNumber:n,watermark:'VISIBLE',footer:'VISIBLE',pageNumberVisible:true,textClipped:false,tableClipped:false,watermarkCollision:false,fontsEmbedded:true,visualReview:'PASS'});
test('all inspected pages pass with required branding and layout checks',()=>{
 const x=validatePdfPreflight({pages:[page(1),page(2)],releaseGateStatus:'PASS',expectedPageCount:2});
 assert.equal(x.status,'PASS');
 assert.equal(x.pageCount,2);
});
test('missing watermark or unverified clipping holds PDF',()=>{
 const p={...page(1),watermark:'MISSING',tableClipped:null};
 const x=validatePdfPreflight({pages:[p],releaseGateStatus:'PASS'});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.issues.some(s=>s.includes('watermark')));
});
test('signature is prohibited before release gate PASS',()=>{
 const x=validatePdfPreflight({pages:[page(1)],releaseGateStatus:'REVIEW',signatureIncluded:true});
 assert.equal(x.status,'REVIEW');
 assert.equal(x.signatureAllowed,false);
});
test('page sequence and expected count are validated',()=>{
 const x=validatePdfPreflight({pages:[page(2)],releaseGateStatus:'PASS',expectedPageCount:2});
 assert.equal(x.status,'REVIEW');
});
test('requires rendered page inspection records',()=>{
 assert.throws(()=>validatePdfPreflight({pages:[],releaseGateStatus:'PASS'}),/inspection records/);
});
