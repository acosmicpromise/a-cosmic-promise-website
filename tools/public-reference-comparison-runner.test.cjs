const test=require('node:test');
const assert=require('node:assert/strict');
const {runPublicReferenceComparison}=require('./public-reference-comparison-runner.cjs');
const pack={
 schemaVersion:1,datasetId:'public-epoch-demo',
 metadata:{provider:'JPL Horizons',model:'synthetic-test',version:'1',referenceFrame:'ICRF',equinox:'J2000',timeScale:'UTC',center:'500@399',correctionMode:'geometric',retrievedAt:'2026-12-26T00:00:00Z'},
 fixtures:[{id:'mars-epoch-001',utc:'2026-01-01T00:00:00Z',body:'Mars',referenceLongitudeDeg:180,referenceLatitudeDeg:0,referenceFrame:'ICRF',equinox:'J2000',timeScale:'UTC',center:'500@399',correctionMode:'geometric',sourceUrl:'https://example.org/synthetic',retrievedAt:'2026-12-26T00:00:00Z',rawResponseSha256:'a'.repeat(64)}]
};
const core={Body:{Mars:'mars'},sunTropicalElongation:()=>0,moonTropicalEcliptic:()=>({lon:0,lat:0}),planetTropicalEcliptic:()=>({lon:180,lat:0})};
test('runs public fixture validation, core sampling and comparison as one pipeline',()=>{
 const result=runPublicReferenceComparison({pack,core});
 assert.equal(result.comparisonPerformed,true);
 assert.equal(result.engineSampleCount,1);
 assert.equal(result.status,'PASS');
});
test('withholds comparison for invalid public fixture pack',()=>{
 const result=runPublicReferenceComparison({pack:{...pack,fixtures:[]},core});
 assert.equal(result.comparisonPerformed,false);
 assert.equal(result.status,'FAIL');
});
test('propagates numerical comparison failure',()=>{
 const badCore={...core,planetTropicalEcliptic:()=>({lon:180.1,lat:0})};
 const result=runPublicReferenceComparison({pack,core:badCore,maximumLongitudeDifferenceArcsec:1});
 assert.equal(result.comparisonPerformed,true);
 assert.equal(result.status,'FAIL');
});
