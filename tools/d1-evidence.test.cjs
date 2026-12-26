const test=require('node:test');
const assert=require('node:assert/strict');
const {buildD1Evidence}=require('./d1-evidence.cjs');
test('builds auditable D1 house lord, occupant and aspect facts',()=>{
 const x=buildD1Evidence({ascendantSign:'Libra',planets:[
  {name:'Saturn',sign:'Capricorn'},{name:'Jupiter',sign:'Cancer'},
  {name:'Mars',sign:'Taurus'},{name:'Rahu',sign:'Capricorn'},{name:'Ketu',sign:'Cancer'}
 ]});
 assert.equal(x.houses[0].lord,'Venus');
 assert.equal(x.houses[3].lord,'Saturn');
 assert.equal(x.houses[3].lordPlacement.house,4);
 assert.deepEqual(x.houses[3].occupants,['Saturn','Rahu']);
 assert.deepEqual(x.planets.find(p=>p.name==='Saturn').aspectsCast.map(a=>a.targetHouse),[6,10,1]);
 assert.deepEqual(x.houses[0].received.map(a=>a.planet),['Saturn']);
 assert.equal(x.ruleProfile,'parashari-classical-v1');
});
test('refuses unknown signs and duplicate planets',()=>{
 assert.throws(()=>buildD1Evidence({ascendantSign:'Libra',planets:[{name:'X',sign:'Atlantis'}]}),/Unknown/);
 assert.throws(()=>buildD1Evidence({ascendantSign:'Libra',planets:[{name:'Mars',sign:'Taurus'},{name:'Mars',sign:'Aries'}]}),/unique/);
});
