const test=require('node:test');
const assert=require('node:assert/strict');
const {selectPublishableClaims}=require('./publishable-claims.cjs');
const approved={id:'a',chapterId:'career',status:'APPROVED',reviewStatus:'APPROVED',evidenceRefs:[{id:'e1',module:'d1'}]};
const passed={status:'PASS',evidenceRef:'contradiction-review-1'};
test('only approved evidence-linked claims pass after contradiction review',()=>{
 const x=selectPublishableClaims({claims:[approved,{id:'b',chapterId:'career',status:'REVIEW'}],chapterId:'career',contradictionReview:passed});
 assert.equal(x.eligible.length,1); assert.equal(x.held.length,1); assert.equal(x.releaseStatus,'REVIEW');
});
test('filters claims by chapter',()=>{
 const x=selectPublishableClaims({claims:[approved],chapterId:'wealth',contradictionReview:passed});
 assert.equal(x.eligible.length,0);
});
test('rejects missing evidence even if claim says approved',()=>{
 const x=selectPublishableClaims({claims:[{...approved,evidenceRefs:[]}],contradictionReview:passed});
 assert.equal(x.eligible.length,0); assert.equal(x.releaseStatus,'REVIEW');
});
test('holds approved claims when contradiction review is missing, unresolved, or unreferenced',()=>{
 for(const contradictionReview of [undefined,{status:'REVIEW',evidenceRef:'x'},{status:'PASS',evidenceRef:''}]){
  const x=selectPublishableClaims({claims:[approved],contradictionReview});
  assert.equal(x.eligible.length,0); assert.equal(x.releaseStatus,'REVIEW');
 }
});
