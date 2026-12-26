const test=require('node:test');
const assert=require('node:assert/strict');
const {validatePublicReferenceFixturePack}=require('./public-reference-fixture-pack.cjs');
const metadata={provider:'JPL Horizons',model:'JPL planetary ephemeris',version:'DE441',referenceFrame:'ICRF',equinox:'J2000',timeScale:'TDB',center:'500@399',correctionMode:'NONE',retrievedAt:'2026-12-26T00:00:00Z'};
const fixture={id:'mars-epoch-2026',body:'Mars',utc:'2026-01-01T00:00:00Z',referenceLongitudeDeg:120.1,referenceLatitudeDeg:1.2,referenceFrame:'ICRF',equinox:'J2000',timeScale:'TDB',center:'500@399',correctionMode:'NONE',sourceUrl:'https://ssd.jpl.nasa.gov/api/horizons.api',retrievedAt:'2026-12-26T00:00:00Z',rawResponseSha256:'a'.repeat(64)};
const pack={schemaVersion:1,datasetId:'public-epoch-2026',metadata,fixtures:[fixture]};
test('valid public non-identifying planetary fixture pack passes',()=>assert.equal(validatePublicReferenceFixturePack(pack).status,'PASS'));
test('empty pack fails closed',()=>assert.equal(validatePublicReferenceFixturePack({}).status,'FAIL'));
test('unexpected personal field is rejected at top level',()=>assert.equal(validatePublicReferenceFixturePack({...pack,birthDate:'1991-01-13'}).status,'FAIL'));
test('unexpected personal field is rejected in fixture',()=>assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[{...fixture,latitude:12.9}]}).status,'FAIL'));
test('free-text customer name field is rejected',()=>assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[{...fixture,customerName:'Example'}]}).status,'FAIL'));
test('duplicate IDs are rejected',()=>assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[fixture,fixture]}).status,'FAIL'));
test('non-HTTPS source is rejected',()=>assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[{...fixture,sourceUrl:'http://example.com'}]}).status,'FAIL'));
test('invalid digest is rejected',()=>assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[{...fixture,rawResponseSha256:'bad'}]}).status,'FAIL'));
test('mismatched time convention is rejected',()=>assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[{...fixture,timeScale:'UTC'}]}).status,'FAIL'));
test('invalid body and out-of-range longitude are rejected',()=>assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[{...fixture,body:'Chiron',referenceLongitudeDeg:360}]}).status,'FAIL'));

test('Sun fixture explicitly represents unavailable latitude as null',()=>{
 const sun={...fixture,id:'sun-epoch-2026',body:'Sun',referenceLatitudeDeg:null};
 assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[sun]}).status,'PASS');
});
test('Sun fixture rejects invented numeric latitude',()=>{
 const sun={...fixture,id:'sun-epoch-2026',body:'Sun',referenceLatitudeDeg:0};
 assert.equal(validatePublicReferenceFixturePack({...pack,fixtures:[sun]}).status,'FAIL');
});
