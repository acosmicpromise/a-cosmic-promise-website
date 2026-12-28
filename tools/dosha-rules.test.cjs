const test=require('node:test');
const assert=require('node:assert/strict');
const {evaluateDosha}=require('./dosha-rules.cjs');
const profile={id:'reviewed-dosha-demo-v1',source:'Test fixture only'};
const planets=[{name:'Mars',house:7}],houses=[{house:7}];
test('evaluates formation and cancellation as separate statuses',()=>{
 const x=evaluateDosha({id:'demo-manglik',name:'Demo Manglik',profile,planets,houses,formation:()=>true,cancellation:()=>true});
 assert.equal(x.status,'PRESENT');
 assert.equal(x.cancellationStatus,'CANCELLED');
 assert.equal(x.severity,'NOT_ASSESSED');
});
test('unconfigured formation remains not assessed',()=>{
 const x=evaluateDosha({id:'x',name:'X',profile,planets,houses});
 assert.equal(x.status,'NOT_ASSESSED');
});
test('invalid cancellation output is rejected',()=>{
 assert.throws(()=>evaluateDosha({id:'x',name:'X',profile,planets,houses,formation:()=>true,cancellation:()=>1}),/boolean/);
});
