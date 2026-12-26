const test=require('node:test');
const assert=require('node:assert/strict');
const {assembleCustomerReport}=require('./customer-report-assembler.cjs');
const plan={status:'READY_FOR_DRAFT',chapters:[{id:'birth-chart',title:'Birth Chart',status:'READY_FOR_DRAFT'}]};
test('assembles approved report chapter content and chart into branded HTML',()=>{
 const x=assembleCustomerReport({reportPlan:plan,chapters:[{id:'birth-chart',paragraphs:['Verified sample text.']}],charts:[{title:'D1',placements:{Libra:['Sun']}}]});
 assert.equal(x.chapterCount,1);
 assert.equal(x.chartCount,1);
 assert.match(x.html,/Verified sample text/);
 assert.match(x.html,/D1/);
 assert.match(x.html,/A COSMIC PROMISE/);
 assert.equal(x.pdfGenerated,false);
});
test('holds unapproved claims and marks report REVIEW',()=>{
 const x=assembleCustomerReport({reportPlan:plan,chapters:[],claims:[{id:'claim-x',status:'REVIEW',text:'Do not publish'}]});
 assert.equal(x.reportStatus,'REVIEW');
 assert.deepEqual(x.heldClaimIds,['claim-x']);
 assert.doesNotMatch(x.html,/Do not publish/);
});
test('requires report plan and chapter content',()=>{
 assert.throws(()=>assembleCustomerReport({}),/report plan/);
 assert.throws(()=>assembleCustomerReport({reportPlan:plan}),/Chapter content/);
});
test('does not include founder signature unless release gate passes',()=>{
 const x=assembleCustomerReport({reportPlan:plan,chapters:[],releaseGateStatus:'REVIEW',founderSignature:'Signed'});
 assert.match(x.html,/signature withheld/);
});
