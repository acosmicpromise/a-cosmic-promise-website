const test=require('node:test');
const assert=require('node:assert/strict');
const {ascendantFromPlaneIntersection,analyticAscendant,angularDifference}=require('./ascendant-geometry-evidence.cjs');

test('independent plane-intersection geometry agrees with analytic formula across ordinary and high latitudes',()=>{
 for(const latitude of [-66,-45,0,12.9716,40,66,80]){
  for(const lst of [0,30,90,150,180,210,300]){
   const geometric=ascendantFromPlaneIntersection(lst,latitude);
   const analytic=analyticAscendant(lst,latitude);
   assert.equal(geometric.status,'CALCULATED',latitude+' latitude, '+lst+' LST');
   assert.ok(angularDifference(geometric.longitude,analytic)<1e-8,latitude+' latitude, '+lst+' LST');
  }
 }
});
test('normalizes sidereal time outside the 0-to-360 degree range',()=>{
 const a=ascendantFromPlaneIntersection(390,12.9716);
 const b=ascendantFromPlaneIntersection(30,12.9716);
 assert.equal(a.status,'CALCULATED');
 assert.ok(angularDifference(a.longitude,b.longitude)<1e-10);
});
test('flags the polar-region configuration where east/west branch selection is singular',()=>{
 const r=ascendantFromPlaneIntersection(270,80);
 assert.equal(r.status,'REVIEW');
});
test('does not claim a unique Ascendant at either geographic pole',()=>{
 assert.equal(ascendantFromPlaneIntersection(120,90).status,'UNDEFINED');
 assert.equal(ascendantFromPlaneIntersection(120,-90).status,'UNDEFINED');
});
test('rejects invalid numeric inputs and invalid obliquity',()=>{
 assert.equal(ascendantFromPlaneIntersection(NaN,10).status,'INVALID');
 assert.equal(ascendantFromPlaneIntersection(10,10,0).status,'INVALID');
});
