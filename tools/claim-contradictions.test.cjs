const test=require('node:test');
const assert=require('node:assert/strict');
const {evaluateClaimContradictions}=require('./claim-contradictions.cjs');
const base={topic:'career',conflictKey:'career-growth',ruleProfile:'reviewed-demo-v1',status:'APPROVED',reviewStatus:'APPROVED',evidenceRefs:[{id:'d1-1',module:'d1'}]};
test('surfaces opposing approved claims under the same explicit conflict key',()=>{
 const result=evaluateClaimContradictions({claims:[{...base,id:'a',position:'SUPPORTS'},{...base,id:'b',position:'CHALLENGES',evidenceRefs:[{id:'d9-2',module:'d9'}]}]});
 assert.equal(result.status,'REVIEW');
 assert.equal(result.contradictions.length,1);
 assert.deepEqual(result.contradictions[0].claimIds,['a','b']);
 assert.equal(result.contradictions[0].resolution,'NOT_PERFORMED');
});
test('does not infer contradictions from prose or unrelated conflict keys',()=>{
 const result=evaluateClaimContradictions({claims:[{...base,id:'a',text:'good',position:'SUPPORTS'},{...base,id:'b',text:'bad',position:'CHALLENGES',conflictKey:'other'}]});
 assert.equal(result.status,'PASS');
 assert.equal(result.contradictions.length,0);
});
test('unapproved or untraceable claims cannot trigger a contradiction finding',()=>{
 const result=evaluateClaimContradictions({claims:[{...base,id:'a',position:'SUPPORTS'},{...base,id:'b',position:'CHALLENGES',reviewStatus:'NOT_REVIEWED'}]});
 assert.equal(result.status,'PASS');
 assert.equal(result.eligibleClaimCount,1);
 assert.equal(result.heldClaimCount,1);
});
test('rejects malformed claim collections',()=>assert.throws(()=>evaluateClaimContradictions({claims:null}),/array/));
