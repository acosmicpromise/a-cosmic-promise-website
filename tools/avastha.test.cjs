const test=require('node:test');
const assert=require('node:assert/strict');
const {assessAvastha}=require('./avastha.cjs');
const profile={id:'avastha-fixture-v1',source:'Test fixture only'};
test('evaluates configured source-backed state rules',()=>{
 const x=assessAvastha({planet:'Moon',longitude:45,ruleProfile:profile,rules:[{id:'demo-rule',classify:()=> 'BALADI_DEMO'}]});
 assert.equal(x.status,'ASSESSED');
 assert.equal(x.states[0].state,'BALADI_DEMO');
});
test('does not infer avastha without rules',()=>{
 assert.equal(assessAvastha({planet:'Moon',longitude:45,ruleProfile:profile,rules:[]}).status,'NOT_ASSESSED');
});
test('conflicting supplied classifications are flagged',()=>{
 const x=assessAvastha({planet:'Mars',longitude:180,ruleProfile:profile,rules:[{id:'a',classify:()=> 'A'},{id:'b',classify:()=> 'B'}]});
 assert.equal(x.conflictStatus,'REVIEW');
});
test('rejects missing source and invalid longitude',()=>{
 assert.throws(()=>assessAvastha({planet:'Sun',longitude:360,ruleProfile:profile}),/Longitude/);
 assert.throws(()=>assessAvastha({planet:'Sun',longitude:20,ruleProfile:{}}),/source-backed/);
});
