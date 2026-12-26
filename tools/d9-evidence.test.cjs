const test=require('node:test');
const assert=require('node:assert/strict');
const {buildD9Evidence}=require('./d9-evidence.cjs');
test('builds D9 houses, lords, occupants and aspects from Navamsa signs',()=>{
 const x=buildD9Evidence({navamsaAscendantSign:'Aquarius',planets:[
  {name:'Saturn',navamsaSign:'Capricorn'},{name:'Jupiter',navamsaSign:'Cancer'},
  {name:'Mars',navamsaSign:'Taurus'},{name:'Rahu',navamsaSign:'Capricorn'}
 ]});
 assert.equal(x.houses[0].lord,'Saturn');
 assert.equal(x.houses[11].sign,'Capricorn');
 assert.deepEqual(x.houses[11].occupants,['Saturn','Rahu']);
 assert.deepEqual(x.planets.find(p=>p.name==='Saturn').aspectsCast.map(a=>a.targetHouse),[3,7,12]);
 assert.equal(x.chart,'D9');
});
test('rejects unknown signs and duplicate planets',()=>{
 assert.throws(()=>buildD9Evidence({navamsaAscendantSign:'Atlantis',planets:[]}),/Unknown/);
 assert.throws(()=>buildD9Evidence({navamsaAscendantSign:'Aquarius',planets:[{name:'Mars',navamsaSign:'Aries'},{name:'Mars',navamsaSign:'Leo'}]}),/unique/);
});
