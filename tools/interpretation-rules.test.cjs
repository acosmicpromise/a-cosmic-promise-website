const test=require('node:test');
const assert=require('node:assert/strict');
const r=require('./interpretation-rules.cjs');
test('Libra rising maps signs to whole-sign houses',()=>{
 assert.equal(r.houseForSign(6,6),1);
 assert.equal(r.houseForSign(7,6),2);
 assert.equal(r.houseForSign(9,6),4);
 assert.equal(r.houseForSign(3,6),10);
});
test('house lords follow the configured classical sign-lord table',()=>{
 assert.equal(r.lordOfHouse(1,6),'Venus');
 assert.equal(r.lordOfHouse(4,6),'Saturn');
 assert.equal(r.lordOfHouse(10,6),'Moon');
});
test('Parashari special aspects map correctly from 4th house',()=>{
 assert.deepEqual(r.aspectsFromHouse('Saturn',4).map(x=>x.targetHouse),[6,10,1]);
 assert.deepEqual(r.aspectsFromHouse('Jupiter',10).map(x=>x.targetHouse),[2,4,6]);
 assert.deepEqual(r.aspectsFromHouse('Mars',8).map(x=>x.targetHouse),[11,2,3]);
});
test('nodes have no aspects in default profile',()=>{
 assert.deepEqual(r.aspectsFromHouse('Rahu',4),[]);
 assert.deepEqual(r.aspectsFromHouse('Ketu',10),[]);
});
test('invalid house and sign inputs are rejected',()=>{
 assert.throws(()=>r.houseForSign(12,0),RangeError);
 assert.throws(()=>r.aspectsFromHouse('Saturn',0),RangeError);
});

test('every configured graha aspect offset is preserved for all twelve source houses',()=>{
 for(const [planet,offsets] of Object.entries(r.ASPECT_OFFSETS)){
  for(let sourceHouse=1;sourceHouse<=12;sourceHouse++){
   const actual=r.aspectsFromHouse(planet,sourceHouse);
   assert.deepEqual(actual.map(x=>x.targetHouse),offsets.map(offset=>((sourceHouse+offset-2)%12+12)%12+1));
   assert.ok(actual.every(x=>x.ruleProfile==='parashari-classical-v1'));
  }
 }
});
test('wraparound aspects land in houses 1 and 12 correctly',()=>{
 assert.deepEqual(r.aspectsFromHouse('Saturn',4).map(x=>x.targetHouse),[6,10,1]);
 assert.deepEqual(r.aspectsFromHouse('Mars',5).map(x=>x.targetHouse),[8,11,12]);
});
