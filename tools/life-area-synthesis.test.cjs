const test=require('node:test');
const assert=require('node:assert/strict');
const {AREAS,buildLifeAreaSynthesis}=require('./life-area-synthesis.cjs');
function claimsFor(area){
 const required=AREAS.find(a=>a.id===area).requiredModules;
 return [{id:area+'-claim',topic:area,text:'Traditionally interpreted indication for '+area+'.',status:'APPROVED',reviewStatus:'APPROVED',ruleId:'fixture-rule-v1',ruleProfile:'fixture-profile-v1',source:'Fixture source',evidenceRefs:required.map(module=>({id:area+'-'+module,module}))}];
}
test('assesses life areas only when approved claims cover every required evidence module',()=>{
 const claims=AREAS.flatMap(a=>claimsFor(a.id));
 const x=buildLifeAreaSynthesis({claims});
 assert.equal(x.status,'PASS');
 assert.equal(x.areas.length,6);
 assert.ok(x.areas.every(a=>a.status==='ASSESSED'));
 assert.equal(x.narrativeGeneration,'NOT_PERFORMED');
});
test('holds life areas with missing modules or unapproved claims',()=>{
 const claims=AREAS.flatMap(a=>claimsFor(a.id));
 claims[0]={...claims[0],status:'REVIEW'};
 const wealth=claims.find(c=>c.topic==='wealth');
 wealth.evidenceRefs=wealth.evidenceRefs.filter(e=>e.module!=='ashtakavarga');
 const x=buildLifeAreaSynthesis({claims});
 assert.equal(x.status,'REVIEW');
 assert.equal(x.areas.find(a=>a.id==='career').status,'NOT_ASSESSED');
 assert.ok(x.areas.find(a=>a.id==='wealth').missingModules.includes('ashtakavarga'));
});
test('requires claim rule profile, source and evidence references',()=>{
 const x=buildLifeAreaSynthesis({claims:[{id:'x',topic:'career',text:'Claim',status:'APPROVED',reviewStatus:'APPROVED'}]});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.issues.some(s=>s.includes('career')));
});
test('requires an array of claims',()=>{
 assert.throws(()=>buildLifeAreaSynthesis({claims:{}}),/array/);
});
