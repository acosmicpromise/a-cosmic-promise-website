const test=require('node:test');
const assert=require('node:assert/strict');
const {buildBirthDataMethodEvidence}=require('./birth-data-method-evidence.cjs');
const input={dateOfBirth:'1991-01-13',timeOfBirth:'01:55:00',latitude:12.9716,longitude:77.5946,timezone:'Asia/Kolkata'};
const options={ayanamsa:'lahiri',asOf:'2026-12-26T12:00:00+05:30'};
const engine={name:'fixture-engine',version:'1.0.0',houseSystem:'whole-sign'};
const generatedAt='2026-12-26T06:30:00.000Z';
test('passes only when birth input, calculation settings and engine provenance are complete',()=>{
 const x=buildBirthDataMethodEvidence({birthInput:input,options,engine,generatedAt});
 assert.equal(x.module,'birth-data-and-method');
 assert.equal(x.status,'PASS');
 assert.deepEqual(x.evidenceRefs,['private-input-record','engine-metadata','calculation-configuration']);
 assert.equal(x.birthInput.timezone,'Asia/Kolkata');
});
test('holds missing or malformed provenance for review',()=>{
 const x=buildBirthDataMethodEvidence({birthInput:{...input,timezone:'Not/AZone'},options:{ayanamsa:'lahiri'},engine:null,generatedAt:'invalid'});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.issues.some(s=>s.includes('timezone')));
 assert.ok(x.issues.some(s=>s.includes('engine')));
 assert.deepEqual(x.evidenceRefs,[]);
});
test('does not describe provenance completeness as astronomy validation',()=>{
 const x=buildBirthDataMethodEvidence({birthInput:input,options,engine,generatedAt});
 assert.ok(x.limitations.some(s=>s.includes('does not certify astronomical accuracy')));
});

test('rejects unsupported ayanamsa labels instead of passing provenance',()=>{
 for(const ayanamsa of ['made-up','lahiri-approx','',null]){
  const x=buildBirthDataMethodEvidence({birthInput:input,options:{...options,ayanamsa},engine,generatedAt});
  assert.equal(x.status,'REVIEW',String(ayanamsa));
  assert.ok(x.issues.some(s=>s.includes('unsupported')));
  assert.deepEqual(x.evidenceRefs,[]);
 }
});
