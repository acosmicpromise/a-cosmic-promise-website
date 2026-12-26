const test=require('node:test');
const assert=require('node:assert/strict');
const {CHAPTERS,planHoroscopeReport}=require('./report-planner.cjs');
const {MODULES,buildIntegratedEvidence}=require('./integrated-evidence.cjs');
test('plans all major chapters and holds sections whose evidence is genuinely absent',()=>{
 const modules=Object.fromEntries(MODULES.map(module=>[module,{status:'PASS',evidenceRefs:['fixture:'+module]}]));
 delete modules['life-area-synthesis'];
 const graph=buildIntegratedEvidence({modules,profile:{id:'planner-integration-v1',source:'Test fixture only'}});
 const x=planHoroscopeReport({evidenceGraph:graph});
 assert.equal(x.chapterCount,19);
 assert.equal(x.status,'REVIEW');
 assert.equal(x.rendering.watermarkEveryPage,true);
 assert.equal(x.rendering.pdfGenerated,false);
 assert.ok(!x.chapters.some(c=>c.missingModules.includes('birth-data-and-method')));
 assert.ok(x.chapters.some(c=>c.missingModules.includes('life-area-synthesis')));
 assert.ok(!x.chapters.some(c=>c.missingModules.includes('house-and-lord-analysis')));
});
test('missing or held evidence holds relevant chapters',()=>{
 const x=planHoroscopeReport({evidenceGraph:{status:'REVIEW',modules:[{module:'d1',status:'PASS'}]}});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.chapters.some(c=>c.status==='REVIEW'));
});
test('signature remains withheld before final release',()=>{
 const x=planHoroscopeReport({evidenceGraph:{status:'REVIEW',modules:[]}});
 assert.equal(x.rendering.founderSignature,'WITHHELD_UNTIL_FINAL_RELEASE_PASS');
});
test('requires integrated evidence graph with an overall status',()=>{
 assert.throws(()=>planHoroscopeReport({}),/evidence graph/);
 assert.throws(()=>planHoroscopeReport({evidenceGraph:{modules:[]}}),/overall status/);
});

test('resolves D1, D9 and Vimshottari aliases against integrated evidence modules',()=>{
 const modules=Object.fromEntries(MODULES.map(module=>[module,{status:'PASS',evidenceRefs:['fixture:'+module]}]));
 delete modules['life-area-synthesis'];
 const graph=buildIntegratedEvidence({modules,profile:{id:'integration-fixture-v1',source:'Test fixture only'}});
 const x=planHoroscopeReport({evidenceGraph:graph});
 const birth=x.chapters.find(c=>c.id==='birth-chart');
 const dasha=x.chapters.find(c=>c.id==='vimshottari-dasha');
 assert.equal(birth.resolvedModules.find(m=>m.name==='d1').status,'PASS');
 const houses=x.chapters.find(c=>c.id==='houses-1-12');
 assert.equal(houses.resolvedModules.find(m=>m.name==='d1').status,'PASS');
 assert.ok(!houses.missingModules.includes('house-and-lord-analysis'));
 assert.equal(dasha.resolvedModules.find(m=>m.name==='dasha').status,'PASS');
 assert.ok(!birth.missingModules.includes('rasi-d1'));
 assert.ok(!dasha.missingModules.includes('vimshottari-dasha'));
 assert.ok(!x.chapters.some(c=>c.missingModules.includes('birth-data-and-method')));
 assert.ok(x.chapters.some(c=>c.missingModules.includes('life-area-synthesis')));
});

test('propagates a failed upstream evidence graph to report release status',()=>{
 const modules=Object.fromEntries(MODULES.map(module=>[module,{status:'PASS',evidenceRefs:['fixture:'+module]}]));
 const graph=buildIntegratedEvidence({modules,profile:{id:'planner-fail-fixture-v1',source:'Test fixture only'}});
 const failed={...graph,status:'FAIL'};
 const x=planHoroscopeReport({evidenceGraph:failed});
 assert.equal(x.status,'FAIL');
});
