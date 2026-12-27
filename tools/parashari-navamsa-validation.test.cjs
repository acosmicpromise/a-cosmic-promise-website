const test=require('node:test');
const assert=require('node:assert/strict');
const {RASHIS,NAVAMSA_SPAN,navamsaIndex,navamsaSign}=require('./parashari-navamsa-validation.cjs');

function expected(sign,segment){
 const modalityOffset=[0,8,4][sign%3];
 return (sign+modalityOffset+segment)%12;
}

test('all 108 Parashari Navamsa divisions map to the correct D9 sign',()=>{
 for(let sign=0;sign<12;sign++){
  for(let segment=0;segment<9;segment++){
   const longitude=sign*30+(segment+0.5)*NAVAMSA_SPAN;
   assert.equal(navamsaIndex(longitude),expected(sign,segment),`sign ${sign}, segment ${segment}`);
   assert.equal(navamsaSign(longitude),RASHIS[expected(sign,segment)]);
  }
 }
});

test('movable, fixed and dual signs begin Navamsa from the correct starting signs',()=>{
 for(let sign=0;sign<12;sign++){
  const start=sign*30+NAVAMSA_SPAN/2;
  assert.equal(navamsaIndex(start),expected(sign,0));
 }
 assert.equal(navamsaIndex(0.01),0); // Aries starts from Aries.
 assert.equal(navamsaIndex(30.01),9); // Taurus starts from Capricorn.
 assert.equal(navamsaIndex(60.01),6); // Gemini starts from Libra.
});

test('every internal Navamsa boundary advances to the next segment exactly',()=>{
 for(let sign=0;sign<12;sign++){
  for(let boundary=1;boundary<9;boundary++){
   const edge=sign*30+boundary*NAVAMSA_SPAN;
   assert.equal(navamsaIndex(edge-1e-8),expected(sign,boundary-1));
   assert.equal(navamsaIndex(edge),expected(sign,boundary));
   assert.equal(navamsaIndex(edge+1e-8),expected(sign,boundary));
  }
 }
});

test('sign boundaries and zodiac wrap are stable',()=>{
 for(let sign=1;sign<12;sign++){
  assert.equal(navamsaIndex(sign*30),expected(sign,0));
 }
 assert.equal(navamsaIndex(360),navamsaIndex(0));
 assert.equal(navamsaIndex(-NAVAMSA_SPAN/2),expected(11,8));
});

test('invalid non-finite longitudes are rejected',()=>{
 for(const value of [NaN,Infinity,-Infinity]) assert.throws(()=>navamsaIndex(value),/finite/);
});

test('D9 mapping does not alter the original D1 longitude or Rashi assignment',()=>{
 for(let sign=0;sign<12;sign++){
  for(let segment=0;segment<9;segment++){
   const longitude=sign*30+(segment+0.5)*NAVAMSA_SPAN;
   const d1Longitude=longitude;
   const d1Sign=Math.floor(d1Longitude/30);
   navamsaIndex(longitude);
   assert.equal(longitude,d1Longitude);
   assert.equal(Math.floor(longitude/30),d1Sign);
   assert.equal(d1Sign,sign);
  }
 }
});
