const test=require('node:test');
const assert=require('node:assert/strict');
const {buildPlanetConditionDossier}=require('./planetary-condition-dossier.cjs');
test('assembles separate condition evidence without inventing a strength score',()=>{
 const x=buildPlanetConditionDossier({
  planet:{name:'Jupiter',sign:'Cancer',house:10,longitude:106,degreeInSign:16,signIndex:3,retrograde:true},
  sunLongitude:268,ascendantSignIndex:6,
  otherPlanets:[{name:'Moon',signIndex:7}],
  profiles:{moolatrikona:{id:'mt-demo',ranges:{}},combustion:{id:'comb-demo',thresholds:{Jupiter:11}}}
 });
 assert.equal(x.signDignity.dignity,'EXALTED');
 assert.equal(x.combustion.status,'NOT_COMBUST');
 assert.equal(x.moolatrikona.status,'NOT_ASSESSED');
 assert.equal(x.avasthas.status,'NOT_ASSESSED');
 assert.equal(x.overallStrength.status,'NOT_CALCULATED');
 assert.equal(x.relationships.length,1);
});
test('rejects incomplete planet profile',()=>{
 assert.throws(()=>buildPlanetConditionDossier({planet:{name:'Mars'}}),/Complete planetary profile/);
});
