const test=require('node:test');
const assert=require('node:assert/strict');
const {classifySignDignity,assessPlanetCondition}=require('./planetary-condition.cjs');
test('classifies the configured exaltation and debilitation signs',()=>{
 assert.equal(classifySignDignity('Sun','Aries').dignity,'EXALTED');
 assert.equal(classifySignDignity('Sun','Libra').dignity,'DEBILITATED');
 assert.equal(classifySignDignity('Jupiter','Cancer').dignity,'EXALTED');
 assert.equal(classifySignDignity('Saturn','Aries').dignity,'DEBILITATED');
});
test('recognizes own signs while prioritizing exaltation where tables overlap',()=>{
 assert.equal(classifySignDignity('Mars','Scorpio').dignity,'OWN_SIGN');
 assert.equal(classifySignDignity('Mercury','Virgo').dignity,'EXALTED');
});
test('does not fabricate node dignity or unconfigured condition scores',()=>{
 assert.equal(classifySignDignity('Rahu','Capricorn').status,'NOT_ASSESSED');
 const x=assessPlanetCondition({name:'Venus',sign:'Pisces',retrograde:false});
 assert.equal(x.signDignity.dignity,'EXALTED');
 assert.equal(x.combustion.status,'NOT_ASSESSED');
 assert.equal(x.moolatrikona.status,'NOT_ASSESSED');
 assert.equal(x.friendship.status,'NOT_ASSESSED');
});
