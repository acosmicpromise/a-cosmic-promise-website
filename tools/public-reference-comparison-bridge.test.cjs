const test=require('node:test');
const assert=require('node:assert/strict');
const {comparePublicReferencePack}=require('./public-reference-comparison-bridge.cjs');
const metadata={provider:'JPL Horizons',model:'JPL planetary ephemeris',version:'DE441',referenceFrame:'ICRF',equinox:'J2000',timeScale:'TDB',center:'500@399',correctionMode:'NONE',retrievedAt:'2026-12-26T00:00:00Z'};
const fixture={id:'mars-epoch-2026',body:'Mars',utc:'2026-01-01T00:00:00Z',referenceLongitudeDeg:120.1,referenceLatitudeDeg:1.2,referenceFrame:'ICRF',equinox:'J2000',timeScale:'TDB',center:'500@399',correctionMode:'NONE',sourceUrl:'https://ssd.jpl.nasa.gov/api/horizons.api',retrievedAt:'2026-12-26T00:00:00Z',rawResponseSha256:'a'.repeat(64)};
const pack={schemaVersion:1,datasetId:'public-epoch-2026',metadata,fixtures:[fixture]};
const engine={id:fixture.id,body:'Mars',utc:fixture.utc,engineLongitudeDeg:120.1001,engineLatitudeDeg:1.2001};
test('exactly matched public fixture compares against engine sample',()=>{const r=comparePublicReferencePack({pack,engineSamples:[engine]});assert.equal(r.status,'PASS');assert.equal(r.comparisonPerformed,true);assert.equal(r.rows[0].id,fixture.id);});
test('missing engine sample withholds comparison',()=>{const r=comparePublicReferencePack({pack,engineSamples:[]});assert.equal(r.status,'REVIEW');assert.equal(r.comparisonPerformed,false);});
test('body mismatch withholds comparison',()=>assert.equal(comparePublicReferencePack({pack,engineSamples:[{...engine,body:'Venus'}]}).status,'REVIEW'));
test('timestamp mismatch withholds comparison',()=>assert.equal(comparePublicReferencePack({pack,engineSamples:[{...engine,utc:'2026-01-01T00:00:01Z'}]}).status,'REVIEW'));
test('duplicate engine sample IDs withhold comparison',()=>assert.equal(comparePublicReferencePack({pack,engineSamples:[engine,engine]}).status,'REVIEW'));
test('unexpected engine sample fields are rejected',()=>assert.equal(comparePublicReferencePack({pack,engineSamples:[{...engine,latitude:12.9}]}).status,'REVIEW'));
test('invalid public pack fails before comparison',()=>assert.equal(comparePublicReferencePack({pack:{...pack,customerName:'Example'},engineSamples:[engine]}).comparisonPerformed,false));
test('numerical mismatch fails through planetary evidence validator',()=>assert.equal(comparePublicReferencePack({pack,engineSamples:[{...engine,engineLongitudeDeg:121}]}).status,'FAIL'));
test('extra engine samples withhold comparison',()=>assert.equal(comparePublicReferencePack({pack,engineSamples:[engine,{...engine,id:'extra'}]}).status,'REVIEW'));

test('Sun comparison accepts null latitude from both reference and engine sample',()=>{
 const sunFixture={...fixture,id:'sun-epoch-2026',body:'Sun',referenceLongitudeDeg:280.1,referenceLatitudeDeg:null};
 const sunPack={...pack,fixtures:[sunFixture]};
 const sunEngine={id:sunFixture.id,body:'Sun',utc:sunFixture.utc,engineLongitudeDeg:280.1001,engineLatitudeDeg:null};
 const r=comparePublicReferencePack({pack:sunPack,engineSamples:[sunEngine]});
 assert.equal(r.status,'PASS');
 assert.equal(r.comparisonPerformed,true);
 assert.equal(r.rows[0].latitudeDifferenceArcsec,0);
});
