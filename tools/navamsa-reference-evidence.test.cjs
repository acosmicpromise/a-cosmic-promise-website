const test=require('node:test');
const assert=require('node:assert/strict');
const {parashariNavamsaSignIndex,navamsaLongitude,validateNavamsaEvidence}=require('./navamsa-reference-evidence.cjs');
const metadata={scheme:'Parashari',source:'independent documented reference',version:'1',ayanamsa:'Lahiri',ayanamsaModel:'named Lahiri model'};
const fixture=(id,lon)=>({id,siderealLongitude:lon,referenceD9SignIndex:parashariNavamsaSignIndex(lon),engineD9SignIndex:parashariNavamsaSignIndex(lon),sourceRecord:'ref:'+id,calculationId:'calc:'+id});
test('movable signs begin Navamsa from the same sign',()=>{for(const sign of [0,3,6,9])for(let n=0;n<9;n++)assert.equal(parashariNavamsaSignIndex(sign*30+(n+0.5)*(30/9)),(sign+n)%12);});
test('fixed signs begin Navamsa from the ninth sign',()=>{for(const sign of [1,4,7,10])for(let n=0;n<9;n++)assert.equal(parashariNavamsaSignIndex(sign*30+(n+0.5)*(30/9)),(sign+8+n)%12);});
test('dual signs begin Navamsa from the fifth sign',()=>{for(const sign of [2,5,8,11])for(let n=0;n<9;n++)assert.equal(parashariNavamsaSignIndex(sign*30+n*(30/9)),(sign+4+n)%12);});
test('longitude wraps at 360 degrees',()=>assert.equal(parashariNavamsaSignIndex(360),parashariNavamsaSignIndex(0)));
test('Navamsa longitude preserves within-segment progression',()=>{assert.equal(navamsaLongitude(0),0);assert.equal(navamsaLongitude(1),9);assert.equal(navamsaLongitude(30),270);assert.ok(Math.abs(navamsaLongitude(30+30/9+0.000001)-300)<0.00002);});
test('matching D9 reference and engine records pass',()=>assert.equal(validateNavamsaEvidence({fixtures:[fixture('d9-1',123.4)],metadata}).status,'PASS'));
test('engine mapping mismatch fails',()=>{const f=fixture('bad',123.4);f.engineD9SignIndex=(f.engineD9SignIndex+1)%12;assert.equal(validateNavamsaEvidence({fixtures:[f],metadata}).status,'FAIL');});
test('independent reference mismatch fails',()=>{const f=fixture('ref-bad',123.4);f.referenceD9SignIndex=(f.referenceD9SignIndex+1)%12;assert.equal(validateNavamsaEvidence({fixtures:[f],metadata}).status,'FAIL');});
test('missing reference provenance is invalid',()=>{const f=fixture('missing',10);delete f.sourceRecord;assert.equal(validateNavamsaEvidence({fixtures:[f],metadata}).status,'FAIL');});
test('missing fixtures remain REVIEW',()=>assert.equal(validateNavamsaEvidence({fixtures:[],metadata}).status,'REVIEW'));
test('wrong scheme remains REVIEW',()=>assert.equal(validateNavamsaEvidence({fixtures:[fixture('wrong',9)],metadata:{...metadata,scheme:'unknown'}}).status,'REVIEW'));

test('all 108 Parashari Navamsa segments map to the complete D9 sign sequence',()=>{
 for(let sign=0;sign<12;sign++){
  const offset=[0,8,4][sign%3];
  for(let segment=0;segment<9;segment++){
   const midpoint=sign*30+(segment+0.5)*(30/9);
   assert.equal(parashariNavamsaSignIndex(midpoint),(sign+offset+segment)%12,'sign '+sign+', segment '+segment);
  }
 }
});
test('Navamsa exact boundaries advance to the next segment',()=>{
 for(let sign=0;sign<12;sign++){
  const offset=[0,8,4][sign%3];
  for(let boundary=0;boundary<9;boundary++){
   const lon=sign*30+boundary*(30/9);
   assert.equal(parashariNavamsaSignIndex(lon),(sign+offset+boundary)%12,'sign '+sign+', boundary '+boundary);
  }
 }
});
test('Navamsa segment boundaries remain stable at small floating-point offsets',()=>{
 const epsilon=1e-8;
 for(let sign=0;sign<12;sign++){
  const offset=[0,8,4][sign%3];
  for(let boundary=1;boundary<9;boundary++){
   const lon=sign*30+boundary*(30/9);
   assert.equal(parashariNavamsaSignIndex(lon-epsilon),(sign+offset+boundary-1)%12,'below boundary, sign '+sign+', boundary '+boundary);
   assert.equal(parashariNavamsaSignIndex(lon+epsilon),(sign+offset+boundary)%12,'above boundary, sign '+sign+', boundary '+boundary);
  }
 }
});
test('D9 mapping is invariant under full-zodiac rotations',()=>{
 for(let lon=0;lon<360;lon+=0.137){
  assert.equal(parashariNavamsaSignIndex(lon),parashariNavamsaSignIndex(lon+360));
  assert.equal(parashariNavamsaSignIndex(lon),parashariNavamsaSignIndex(lon-720));
 }
});
