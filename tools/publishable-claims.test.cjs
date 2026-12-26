const test=require('node:test');
const assert=require('node:assert/strict');
const {selectPublishableClaims}=require('./publishable-claims.cjs');
const approved={id:'a',chapterId:'career',status:'APPROVED',reviewStatus:'APPROVED',evidenceRefs:[{id:'e1',module:'d1'}]};
test('only approved evidence-linked claims are eligible',()=>{
 const x=selectPublishableClaims({claims:[approved,{id:'b',chapterId:'career',status:'REVIEW'}],chapterId:'career'});
 assert.equal(x.eligible.length,1);
 assert.equal(x.held.length,1);
 assert.equal(x.releaseStatus,'REVIEW');
});
test('filters claims by chapter',()=>{
 const x=selectPublishableClaims({claims:[approved],chapterId:'wealth'});
 assert.equal(x.eligible.length,0);
});
test('rejects missing evidence even if claim says approved',()=>{
 const x=selectPublishableClaims({claims:[{...approved,evidenceRefs:[]}]});
 assert.equal(x.eligible.length,0);
 assert.equal(x.releaseStatus,'REVIEW');
});
