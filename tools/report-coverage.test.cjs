const test=require('node:test');
const assert=require('node:assert/strict');
const {REQUIRED_SECTIONS,assessReportCoverage}=require('./report-coverage.cjs');
const complete=REQUIRED_SECTIONS.map(id=>({id,assessmentStatus:'ASSESSED',evidenceRefs:['fixture:'+id]}));
test('complete evidence-backed report coverage passes',()=>{
 const x=assessReportCoverage({sections:complete});
 assert.equal(x.status,'PASS');
 assert.equal(x.assessedCount,REQUIRED_SECTIONS.length);
});
test('missing or unassessed report sections remain REVIEW',()=>{
 const x=assessReportCoverage({sections:complete.filter(s=>s.id!=='ashtakavarga').map(s=>s.id==='yogas'?{...s,assessmentStatus:'NOT_ASSESSED'}:s)});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.missingSections.includes('ashtakavarga'));
 assert.ok(x.reviewSections.includes('yogas'));
});
test('missing evidence references cannot pass',()=>{
 const x=assessReportCoverage({sections:complete.map(s=>s.id==='rasi-d1'?{...s,evidenceRefs:[]}:s)});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.issues.some(s=>s.includes('rasi-d1')));
});

test('functional nature is required report coverage',()=>{
 assert.ok(REQUIRED_SECTIONS.includes('functional-nature'));
 const x=assessReportCoverage({sections:complete.filter(s=>s.id!=='functional-nature')});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.missingSections.includes('functional-nature'));
});
