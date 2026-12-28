const test=require('node:test');
const assert=require('node:assert/strict');
const {assessMoolatrikona}=require('./moolatrikona.cjs');
const profile={id:'approved-mt-demo-v1',source:'TEST FIXTURE ONLY',ranges:{Sun:{sign:'Leo',start:0,end:20,includeStart:true,includeEnd:false}}};
test('uses an explicit configured degree range and boundary policy',()=>{
 assert.equal(assessMoolatrikona({planet:'Sun',sign:'Leo',degreeInSign:0,profile}).moolatrikona,true);
 assert.equal(assessMoolatrikona({planet:'Sun',sign:'Leo',degreeInSign:19.999,profile}).moolatrikona,true);
 assert.equal(assessMoolatrikona({planet:'Sun',sign:'Leo',degreeInSign:20,profile}).moolatrikona,false);
});
test('missing tradition ranges remain not assessed',()=>{
 assert.equal(assessMoolatrikona({planet:'Moon',sign:'Taurus',degreeInSign:10,profile}).status,'NOT_ASSESSED');
});
test('rejects malformed ranges and invalid degree',()=>{
 assert.throws(()=>assessMoolatrikona({planet:'Sun',sign:'Leo',degreeInSign:30,profile}),RangeError);
 assert.throws(()=>assessMoolatrikona({planet:'Sun',sign:'Leo',degreeInSign:10,profile:{id:'bad',ranges:{Sun:{sign:'Leo',start:22,end:10}}}}),RangeError);
});
