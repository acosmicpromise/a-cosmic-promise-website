const test=require('node:test');
const assert=require('node:assert/strict');
const {compareD1D9WithPlanetaryProfiles}=require('./cross-chart-consistency.cjs');
const d1={ascendant:{sign:'Libra',signIndex:6},planets:[{name:'Saturn',sign:'Capricorn',house:4}]};
const d9={ascendant:{sign:'Aquarius',signIndex:10},planets:[{name:'Saturn',navamsaSign:'Taurus',house:4}]};
const profiles=[{name:'Saturn',sign:'Capricorn',navamsaSign:'Taurus',house:4,ascendantSign:'Libra',navamsaAscendantSign:'Aquarius'}];
test('passes when D1 and D9 agree with longitude-derived profiles',()=>{
 const x=compareD1D9WithPlanetaryProfiles({d1,d9,planetaryProfiles:profiles});
 assert.equal(x.status,'PASS');
});
test('fails when D1 sign, D9 sign or D1 house disagrees',()=>{
 const x=compareD1D9WithPlanetaryProfiles({d1:{planets:[{name:'Saturn',sign:'Aquarius',house:5}]},d9:{planets:[{name:'Saturn',navamsaSign:'Leo'}]},planetaryProfiles:profiles});
 assert.equal(x.status,'FAIL');
 assert.equal(x.comparisons[0].mismatches.length,3);
});
test('fails when a planet is missing from one input',()=>{
 const x=compareD1D9WithPlanetaryProfiles({d1,d9:{planets:[]},planetaryProfiles:profiles});
 assert.equal(x.status,'FAIL');
});
test('rejects missing arrays',()=>{
 assert.throws(()=>compareD1D9WithPlanetaryProfiles({}),/required/);
});

test('rejects duplicate planet rows rather than silently taking the last one',()=>{
 assert.throws(()=>compareD1D9WithPlanetaryProfiles({d1:{planets:[...d1.planets,...d1.planets]},d9,planetaryProfiles:profiles}),/duplicate planet/);
});
test('fails when longitude-derived comparison fields are incomplete',()=>{
 const x=compareD1D9WithPlanetaryProfiles({d1,d9,planetaryProfiles:[{name:'Saturn',sign:'Capricorn',navamsaSign:'Taurus',house:4}]});
 assert.equal(x.status,'FAIL');
 assert.match(x.comparisons[0].mismatches[0],/missing required/);
});

test('fails when the D9 house does not follow its Navamsa sign and ascendant',()=>{
 const x=compareD1D9WithPlanetaryProfiles({d1,d9:{ascendant:d9.ascendant,planets:[{name:'Saturn',navamsaSign:'Taurus',house:5}]},planetaryProfiles:profiles});
 assert.equal(x.status,'FAIL');
 assert.match(x.comparisons[0].mismatches[0],/D9 whole-sign house/);
});

test('fails when D1 or D9 ascendant differs from longitude-derived ascendant evidence',()=>{
 const x=compareD1D9WithPlanetaryProfiles({d1:{...d1,ascendant:{sign:'Virgo',signIndex:5}},d9,planetaryProfiles:profiles});
 assert.equal(x.status,'FAIL');
 assert.match(x.issues[0],/D1 ascendant sign/);
});
