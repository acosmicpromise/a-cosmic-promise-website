const test=require('node:test');
const assert=require('node:assert/strict');
const {validatePlanetaryPositionEvidence,longitudeDifference}=require('./planetary-position-reference-evidence.cjs');
const metadata={provider:'JPL Horizons',model:'synthetic adapter test only',version:'DE441',apiVersion:'1.3',targetId:'499',targetCenter:'Mars centre',referenceFrame:'true-ecliptic-of-date',referencePlane:'ECLIPTIC transformed from J2000',equinox:'date',timeScale:'UTC instant mapped to TDB',center:'500@399',correctionMode:'LT-no-stellar-aberration',frameTransformation:'reviewed transform fixture label',timeConversion:'UTC-to-TDB conversion fixture label',retrievedAt:'2026-12-26T00:00:00Z',sourceUrl:'https://ssd.jpl.nasa.gov/api/horizons.api',rawResponseSha256:'b'.repeat(64)};
const good={id:'mars-2026',body:'Mars',utc:'2026-01-01T00:00:00Z',referenceLongitudeDeg:120.1,engineLongitudeDeg:120.1001,referenceLatitudeDeg:1.2,engineLatitudeDeg:1.2001,targetId:metadata.targetId,targetCenter:metadata.targetCenter,referenceFrame:metadata.referenceFrame,referencePlane:metadata.referencePlane,equinox:metadata.equinox,timeScale:metadata.timeScale,center:metadata.center,correctionMode:metadata.correctionMode,frameTransformation:metadata.frameTransformation,timeConversion:metadata.timeConversion,sourceUrl:metadata.sourceUrl,retrievedAt:metadata.retrievedAt,rawResponseSha256:'a'.repeat(64)};
test('wrap-safe longitude difference',()=>assert.ok(Math.abs(longitudeDifference(359.9,0.1)-0.2)<1e-10));
test('empty fixture set remains REVIEW',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[],metadata}).status,'REVIEW'));
test('fully traceable convention-matched fixture passes',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[good],metadata,maximumLongitudeDifferenceArcsec:60,maximumLatitudeDifferenceArcsec:60}).status,'PASS'));
test('longitude mismatch fails',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,engineLongitudeDeg:121}],metadata}).status,'FAIL'));
test('latitude mismatch fails independently',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,engineLatitudeDeg:2}],metadata}).status,'FAIL'));
test('coordinate convention mismatch remains REVIEW',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,timeScale:'UTC'}],metadata}).status,'REVIEW'));
test('missing source response digest remains REVIEW',()=>{const {rawResponseSha256,...f}=good;assert.equal(validatePlanetaryPositionEvidence({fixtures:[f],metadata}).status,'REVIEW');});
test('unsupported body is invalid',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,body:'Chiron'}],metadata}).status,'FAIL'));
test('duplicate fixture IDs are invalid',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[good,good],metadata}).status,'FAIL'));
test('invalid metadata provider remains REVIEW',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[good],metadata:{...metadata,provider:'unknown'}}).status,'REVIEW'));
test('geometric correction cannot be accepted as a match to the engine',()=>assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,correctionMode:'NONE'}],metadata:{...metadata,correctionMode:'NONE'}}).status,'REVIEW'));
test('missing frame transformation remains REVIEW',()=>{const {frameTransformation,...m}=metadata;const {frameTransformation:ignored,...f}=good;assert.equal(validatePlanetaryPositionEvidence({fixtures:[f],metadata:m}).status,'REVIEW');});
test('Sun longitude comparison never invents a latitude value',()=>{const sun={...good,body:'Sun',referenceLatitudeDeg:null,engineLatitudeDeg:null,targetId:'10',targetCenter:'Sun centre'};const m={...metadata,targetId:'10',targetCenter:'Sun centre'};const r=validatePlanetaryPositionEvidence({fixtures:[sun],metadata:m});assert.equal(r.status,'PASS');assert.equal(r.rows[0].latitudeDifferenceArcsec,null);assert.equal(r.rows[0].latitudeComparison,'NOT_AVAILABLE_FROM_CORE');});

test('fixture UTC timestamp must use the same strict Z form as the sample generator',()=>{
 assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,utc:'2026-01-01T05:30:00+05:30'}],metadata}).status,'FAIL');
});
test('invalid calendar date is rejected even when timestamp shape looks valid',()=>{
 assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,utc:'2026-02-30T00:00:00Z'}],metadata}).status,'FAIL');
});
test('fixture retrieval timestamp must be valid UTC',()=>{
 assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,retrievedAt:'2026-12-26T05:30:00+05:30'}],metadata}).status,'REVIEW');
});
test('malformed fixture digest remains REVIEW',()=>{
 assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,rawResponseSha256:'not-a-sha256'}],metadata}).status,'REVIEW');
});
test('malformed metadata digest remains REVIEW',()=>{
 assert.equal(validatePlanetaryPositionEvidence({fixtures:[good],metadata:{...metadata,rawResponseSha256:'abc'}}).status,'REVIEW');
});

test('metadata retrieval timestamp must be valid UTC',()=>{
 assert.equal(validatePlanetaryPositionEvidence({fixtures:[good],metadata:{...metadata,retrievedAt:'2026-02-30T00:00:00Z'}}).status,'REVIEW');
});
test('valid fractional-second UTC timestamps remain accepted',()=>{
 assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,utc:'2026-01-01T00:00:00.123456Z'}],metadata}).status,'PASS');
});
test('valid leap-day UTC timestamps remain accepted',()=>{
 assert.equal(validatePlanetaryPositionEvidence({fixtures:[{...good,utc:'2024-02-29T00:00:00Z'}],metadata}).status,'PASS');
});
