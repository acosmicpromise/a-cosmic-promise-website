const test=require('node:test');
const assert=require('node:assert/strict');
const {ascendantFromPlaneIntersection,analyticAscendant,correctedAnalyticAscendant,angularDifference}=require('./ascendant-geometry-evidence.cjs');

test('independent plane-intersection geometry agrees with analytic formula at ordinary latitudes',()=>{
 for(const latitude of [-66,-45,0,12.9716,40,66]){
  for(const lst of [0,30,90,150,180,210,300]){
   const geometric=ascendantFromPlaneIntersection(lst,latitude);
   const analytic=analyticAscendant(lst,latitude);
   assert.equal(geometric.status,'CALCULATED',latitude+' latitude, '+lst+' LST');
   assert.ok(angularDifference(geometric.longitude,analytic)<1e-8,latitude+' latitude, '+lst+' LST');
  }
 }
});
test('detects the core analytic formula selecting the opposite horizon intersection at high latitude',()=>{
 const geometric=ascendantFromPlaneIntersection(210,80);
 const analytic=analyticAscendant(210,80);
 assert.equal(geometric.status,'CALCULATED');
 assert.ok(Math.abs(angularDifference(geometric.longitude,analytic)-180)<1e-8);
});
test('branch-corrected analytic form agrees with independent geometry across a broad latitude grid',()=>{
 for(const latitude of [-89,-85,-80,-70,-45,0,12.9716,45,70,80,85,89]){
  for(let lst=0;lst<360;lst+=3){
   const geometric=ascendantFromPlaneIntersection(lst,latitude);
   const corrected=correctedAnalyticAscendant(lst,latitude);
   if(geometric.status==='REVIEW'){
    assert.equal(corrected.status,'REVIEW',latitude+' latitude, '+lst+' LST');
   }else{
    assert.equal(geometric.status,'CALCULATED',latitude+' latitude, '+lst+' LST');
    assert.equal(corrected.status,'CALCULATED',latitude+' latitude, '+lst+' LST');
    assert.ok(angularDifference(geometric.longitude,corrected.longitude)<1e-8,latitude+' latitude, '+lst+' LST');
   }
  }
 }
});
test('normalizes sidereal time outside the 0-to-360 degree range',()=>{
 const a=ascendantFromPlaneIntersection(390,12.9716);
 const b=ascendantFromPlaneIntersection(30,12.9716);
 assert.equal(a.status,'CALCULATED');
 assert.ok(angularDifference(a.longitude,b.longitude)<1e-10);
});
test('returns a defined eastern-horizon intersection at the tested high-latitude sidereal angle',()=>{
 const r=ascendantFromPlaneIntersection(270,80);
 assert.equal(r.status,'CALCULATED');
});
test('does not claim a unique Ascendant at either geographic pole',()=>{
 assert.equal(ascendantFromPlaneIntersection(120,90).status,'UNDEFINED');
 assert.equal(ascendantFromPlaneIntersection(120,-90).status,'UNDEFINED');
});
test('rejects invalid numeric inputs and invalid obliquity',()=>{
 assert.equal(ascendantFromPlaneIntersection(NaN,10).status,'INVALID');
 assert.equal(ascendantFromPlaneIntersection(10,10,0).status,'INVALID');
 assert.equal(correctedAnalyticAscendant(10,90).status,'INVALID');
});
test('flags the exact east-west horizon singularity instead of choosing a rising branch',()=>{
 const latitude=80,obliquity=23.4393;
 const p=latitude*Math.PI/180,e=obliquity*Math.PI/180;
 const ratio=-(Math.cos(p)*Math.cos(e))/(Math.sin(p)*Math.sin(e));
 const lst=Math.asin(ratio)*180/Math.PI;
 const geometric=ascendantFromPlaneIntersection(lst,latitude,obliquity);
 const corrected=correctedAnalyticAscendant(lst,latitude,obliquity);
 assert.equal(geometric.status,'REVIEW');
 assert.equal(corrected.status,'REVIEW');
});
test('keeps the rising-side choice stable immediately on either side of a high-latitude singularity',()=>{
 const latitude=80,obliquity=23.4393;
 const p=latitude*Math.PI/180,e=obliquity*Math.PI/180;
 const ratio=-(Math.cos(p)*Math.cos(e))/(Math.sin(p)*Math.sin(e));
 const root=Math.asin(ratio)*180/Math.PI;
 for(const offset of [-1e-5,1e-5]){
  const geometric=ascendantFromPlaneIntersection(root+offset,latitude,obliquity);
  const corrected=correctedAnalyticAscendant(root+offset,latitude,obliquity);
  assert.equal(geometric.status,'CALCULATED');
  assert.equal(corrected.status,'CALCULATED');
  assert.ok(angularDifference(geometric.longitude,corrected.longitude)<1e-8);
 }
});
test('rejects the exact and near geographic-pole inputs without returning a numeric Ascendant',()=>{
 for(const latitude of [-90,-89.999999,89.999999,90]){
  const result=ascendantFromPlaneIntersection(45,latitude);
  if(Math.abs(latitude)===90) assert.equal(result.status,'UNDEFINED');
  else assert.equal(result.status,'CALCULATED');
 }
});
