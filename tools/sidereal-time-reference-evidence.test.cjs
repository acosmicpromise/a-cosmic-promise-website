const test=require('node:test');
const assert=require('node:assert/strict');
const {validateSiderealReferenceEvidence,hourDifference}=require('./sidereal-time-reference-evidence.cjs');
const metadata={provider:'USNO',model:'USNO Sidereal Time service',version:'2026-12',timeScale:'UT1 input; TT model input recorded per fixture',utcUt1Assumption:'Fixture records UT1-UTC from authoritative EOP or explicitly records approximation',ttUt1Assumption:'Fixture records TT-UT1 from authoritative time-scale data'};
const good={id:'example',utc:'2026-01-01T00:00:00Z',longitudeDeg:77.5946,referenceGastHours:6.5,referenceGmstHours:6.49999,engineGastHours:6.50001,engineGmstHours:6.49999,referenceEquationOfEquinoxesSeconds:0.072,engineLocalGastHours:6.50001+77.5946/15};
test('wrap-safe sidereal hour difference',()=>{assert.ok(Math.abs(hourDifference(23.999,0.001)-0.002)<1e-10);});
test('missing reference fixtures remain REVIEW, never PASS',()=>{
 const r=validateSiderealReferenceEvidence({fixtures:[],metadata});
 assert.equal(r.status,'REVIEW');
});
test('valid multi-field fixture passes with explicit provenance',()=>{
 const r=validateSiderealReferenceEvidence({fixtures:[good],metadata,maximumDifferenceSeconds:0.5});
 assert.equal(r.status,'PASS');
 assert.equal(r.rows[0].status,'PASS');
 assert.equal(r.rows[0].equationOfEquinoxesStatus,'PASS');
 assert.equal(r.rows[0].localSiderealStatus,'PASS');
});
test('sidereal-time mismatch fails',()=>{
 const r=validateSiderealReferenceEvidence({fixtures:[{...good,engineGastHours:6.51}],metadata,maximumDifferenceSeconds:0.5});
 assert.equal(r.status,'FAIL');
});
test('equation-of-equinoxes inconsistency fails',()=>{
 const r=validateSiderealReferenceEvidence({fixtures:[{...good,referenceEquationOfEquinoxesSeconds:3}],metadata,maximumDifferenceSeconds:0.5});
 assert.equal(r.status,'FAIL');
});
test('local sidereal time must add east-positive longitude',()=>{
 const r=validateSiderealReferenceEvidence({fixtures:[{...good,engineLocalGastHours:1}],metadata,maximumDifferenceSeconds:0.5});
 assert.equal(r.status,'FAIL');
});
test('missing equation or local fields stays REVIEW',()=>{
 const {referenceGmstHours,engineGmstHours,referenceEquationOfEquinoxesSeconds,engineLocalGastHours,...partial}=good;
 const r=validateSiderealReferenceEvidence({fixtures:[partial],metadata});
 assert.equal(r.status,'REVIEW');
});
test('invalid provider provenance remains REVIEW',()=>{
 const r=validateSiderealReferenceEvidence({fixtures:[good],metadata:{...metadata,provider:'unknown'}});
 assert.equal(r.status,'REVIEW');
});

test('reference GMST is required for an independent equation-of-equinoxes check',()=>{\n const {referenceGmstHours,...partial}=good;\n const r=validateSiderealReferenceEvidence({fixtures:[partial],metadata});\n assert.equal(r.status,'REVIEW');\n});\n