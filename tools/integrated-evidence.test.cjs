const test=require('node:test');
const assert=require('node:assert/strict');
const {MODULES,buildIntegratedEvidence}=require('./integrated-evidence.cjs');
const profile={id:'integrated-demo-v1',source:'Test fixture only'};
const complete=Object.fromEntries(MODULES.map(m=>[m,{status:'PASS',evidenceRefs:['fixture:'+m],methodProfile:m+'-v1'}]));
test('integrates all evidence modules when each has PASS and evidence',()=>{
 const x=buildIntegratedEvidence({modules:complete,profile});
 assert.equal(x.status,'PASS');
 assert.equal(x.modules.length,MODULES.length);
 assert.equal(x.narrativeGeneration,'NOT_PERFORMED');
});
test('missing and review modules hold synthesis for review',()=>{
 const modules={...complete,d9:{status:'REVIEW',evidenceRefs:[]}};
 const x=buildIntegratedEvidence({modules,profile});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.reviewModules.includes('d9'));
});
test('a failed upstream module propagates FAIL',()=>{
 const x=buildIntegratedEvidence({modules:{...complete,d1:{status:'FAIL',evidenceRefs:['bad']}},profile});
 assert.equal(x.status,'FAIL');
});
test('requires source-backed synthesis profile',()=>{
 assert.throws(()=>buildIntegratedEvidence({modules:complete,profile:{}}),/source-backed/);
});

test('birth-data-and-method is a first-class integrated evidence module',()=>{
 assert.ok(MODULES.includes('birth-data-and-method'));
 const modules={...complete,'birth-data-and-method':{status:'REVIEW',evidenceRefs:[]}};
 const x=buildIntegratedEvidence({modules,profile});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.reviewModules.includes('birth-data-and-method'));
});

test('life-area-synthesis is a first-class integrated evidence module',()=>{
 assert.ok(MODULES.includes('life-area-synthesis'));
 const modules={...complete,'life-area-synthesis':{status:'REVIEW',evidenceRefs:[]}};
 const x=buildIntegratedEvidence({modules,profile});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.reviewModules.includes('life-area-synthesis'));
});

test('functionalNature is a first-class integrated evidence module',()=>{
 assert.ok(MODULES.includes('functionalNature'));
 const modules={...complete,functionalNature:{status:'REVIEW',evidenceRefs:[]}};
 const x=buildIntegratedEvidence({modules,profile});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.reviewModules.includes('functionalNature'));
});

test('claim-contradictions is a first-class integrated evidence module',()=>{
 assert.ok(MODULES.includes('claim-contradictions'));
 const modules={...complete,'claim-contradictions':{status:'REVIEW',evidenceRefs:[]}};
 const x=buildIntegratedEvidence({modules,profile});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.reviewModules.includes('claim-contradictions'));
});

test('cross-chart-consistency is a first-class integrated evidence module',()=>{
 assert.ok(MODULES.includes('cross-chart-consistency'));
 const modules={...complete,'cross-chart-consistency':{status:'FAIL',evidenceRefs:['cross-chart:failed']}};
 const x=buildIntegratedEvidence({modules,profile});
 assert.equal(x.status,'FAIL');
 assert.ok(x.reviewModules.includes('cross-chart-consistency'));
});
