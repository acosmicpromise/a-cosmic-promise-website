const test=require('node:test');
const assert=require('node:assert/strict');
const {CHAPTERS,planHoroscopeReport}=require('./report-planner.cjs');
test('plans a long-form report with all major chapters',()=>{
 const modules=[...new Set(CHAPTERS.flatMap(c=>c.requiredModules))].map(module=>({module,status:'PASS'}));
 const x=planHoroscopeReport({evidenceGraph:{modules}});
 assert.equal(x.chapterCount,19);
 assert.equal(x.status,'READY_FOR_DRAFT');
 assert.equal(x.rendering.watermarkEveryPage,true);
 assert.equal(x.rendering.pdfGenerated,false);
});
test('missing or held evidence holds relevant chapters',()=>{
 const x=planHoroscopeReport({evidenceGraph:{modules:[{module:'d1',status:'PASS'}]}});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.chapters.some(c=>c.status==='REVIEW'));
});
test('signature remains withheld before final release',()=>{
 const x=planHoroscopeReport({evidenceGraph:{modules:[]}});
 assert.equal(x.rendering.founderSignature,'WITHHELD_UNTIL_FINAL_RELEASE_PASS');
});
test('requires integrated evidence graph',()=>{
 assert.throws(()=>planHoroscopeReport({}),/evidence graph/);
});
