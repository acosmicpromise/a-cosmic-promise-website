const test=require('node:test');
const assert=require('node:assert/strict');
const {angularSeparation,assessCombustion}=require('./combustion.cjs');
const profile={id:'approved-demo-profile-v1',thresholds:{Moon:12,Mercury:14,Venus:10,Mars:17,Jupiter:11,Saturn:15},retrogradeThresholds:{Mercury:12,Venus:8},source:'TEST FIXTURE ONLY'};
test('angular separation handles wraparound at 0/360',()=>{
 assert.equal(angularSeparation(359,1),2);
 assert.equal(angularSeparation(10,350),20);
});
test('requires an explicit profile and applies retrograde-specific threshold when supplied',()=>{
 const missing=assessCombustion({planet:'Mercury',longitude:10,sunLongitude:0,retrograde:false});
 assert.equal(missing.status,'NOT_ASSESSED');
 const direct=assessCombustion({planet:'Mercury',longitude:13,sunLongitude:0,retrograde:false,profile});
 const retro=assessCombustion({planet:'Mercury',longitude:13,sunLongitude:0,retrograde:true,profile});
 assert.equal(direct.status,'COMBUST');
 assert.equal(direct.thresholdDegrees,14);
 assert.equal(retro.status,'NOT_COMBUST');
 assert.equal(retro.thresholdDegrees,12);
});
test('Sun is not applicable and invalid inputs are rejected',()=>{
 assert.equal(assessCombustion({planet:'Sun',longitude:0,sunLongitude:0,retrograde:false}).status,'NOT_APPLICABLE');
 assert.throws(()=>angularSeparation(-1,2),RangeError);
 assert.throws(()=>assessCombustion({planet:'Mars',longitude:1,sunLongitude:0,retrograde:false,profile:{id:'bad',thresholds:{Mars:0}}}),RangeError);
});
