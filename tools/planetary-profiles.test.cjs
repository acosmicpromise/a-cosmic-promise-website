const test=require('node:test');
const assert=require('node:assert/strict');
const {derivePlanetProfile}=require('./planetary-profiles.cjs');
test('derives sign, whole-sign house, nakshatra, pada and navamsa from longitude',()=>{
 const p=derivePlanetProfile({name:'Moon',longitude:210+24+8/60+23/3600,ascendantLongitude:180+20+34/60+9/3600,retrograde:false});
 assert.equal(p.sign,'Scorpio');
 assert.equal(p.house,2);
 assert.equal(p.nakshatra,'Jyeshtha');
 assert.equal(p.pada,3);
 assert.equal(p.navamsaSign,'Aquarius');\n assert.equal(p.ascendantSign,'Libra');\n assert.equal(p.navamsaAscendantSign,'Aquarius');
});
test('does not guess motion state and rejects invalid longitudes',()=>{
 assert.throws(()=>derivePlanetProfile({name:'Mars',longitude:40,ascendantLongitude:180}),/Retrograde/);
 assert.throws(()=>derivePlanetProfile({name:'Mars',longitude:360,ascendantLongitude:180,retrograde:false}),/longitude/);
});
test('navamsa changes at exact subdivision boundary',()=>{
 const a=derivePlanetProfile({name:'X',longitude:0,ascendantLongitude:0,retrograde:false});
 const b=derivePlanetProfile({name:'X',longitude:30/9,ascendantLongitude:0,retrograde:false});
 assert.equal(a.navamsaSign,'Aries');
 assert.equal(b.navamsaSign,'Taurus');
});
