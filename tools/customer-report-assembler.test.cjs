const test=require('node:test');
const assert=require('node:assert/strict');
const {assembleCustomerReport}=require('./customer-report-assembler.cjs');
const plan={status:'READY_FOR_DRAFT',chapters:[{id:'birth-chart',title:'Birth Chart',status:'READY_FOR_DRAFT'}]};
const contradictionReview={status:'PASS',evidenceRef:'contradiction-review-1'};
test('assembles supplied chapter content and chart into branded HTML',()=>{
 const x=assembleCustomerReport({reportPlan:plan,chapters:[{id:'birth-chart',paragraphs:['Verified sample text.']}],charts:[{title:'D1',placements:{Libra:['Sun']}}],contradictionReview});
 assert.equal(x.chapterCount,1); assert.equal(x.chartCount,1); assert.match(x.html,/Verified sample text/); assert.match(x.html,/D1/); assert.match(x.html,/A COSMIC PROMISE/); assert.equal(x.pdfGenerated,false);
});
test('holds unapproved claims and marks report REVIEW',()=>{
 const x=assembleCustomerReport({reportPlan:plan,chapters:[],claims:[{id:'claim-x',status:'REVIEW',text:'Do not publish'}],contradictionReview});
 assert.equal(x.reportStatus,'REVIEW'); assert.deepEqual(x.heldClaimIds,['claim-x']); assert.doesNotMatch(x.html,/Do not publish/);
});
test('holds even approved claims without a passing contradiction review',()=>{
 const claim={id:'claim-y',chapterId:'birth-chart',status:'APPROVED',reviewStatus:'APPROVED',evidenceRefs:[{id:'e1',module:'d1'}],text:'Held pending contradiction review.'};
 const x=assembleCustomerReport({reportPlan:plan,chapters:[],claims:[claim]});
 assert.equal(x.reportStatus,'REVIEW'); assert.deepEqual(x.heldClaimIds,['claim-y']); assert.doesNotMatch(x.html,/Held pending/);
});
test('includes approved claims only after contradiction review passes',()=>{
 const claim={id:'claim-z',chapterId:'birth-chart',status:'APPROVED',reviewStatus:'APPROVED',evidenceRefs:[{id:'e1',module:'d1'}],text:'Cleared sample claim.'};
 const x=assembleCustomerReport({reportPlan:plan,chapters:[],claims:[claim],contradictionReview});
 assert.equal(x.reportStatus,'READY_FOR_DRAFT'); assert.match(x.html,/Cleared sample claim/);
});
test('requires report plan and chapter content',()=>{
 assert.throws(()=>assembleCustomerReport({}),/report plan/); assert.throws(()=>assembleCustomerReport({reportPlan:plan}),/Chapter content/);
});
test('does not include founder signature unless release gate passes',()=>{
 const x=assembleCustomerReport({reportPlan:plan,chapters:[],releaseGateStatus:'REVIEW',founderSignature:'Signed',contradictionReview});
 assert.match(x.html,/signature withheld/);
});
