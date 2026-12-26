const test=require('node:test');
const assert=require('node:assert/strict');
const {evaluateInterpretiveClaim}=require('./interpretive-claims.cjs');
const ruleProfile={id:'interpretation-demo-v1',source:'Test fixture only'};
const base={id:'claim-1',topic:'career',text:'Illustrative claim only',rule:{id:'rule-1',evaluate:()=>true},ruleProfile,evidence:[{id:'d1-sun-h3',module:'d1'}]};
test('claim with evidence but no astrologer approval remains REVIEW',()=>{
 assert.equal(evaluateInterpretiveClaim(base).status,'REVIEW');
});
test('approved evidence-backed claim is marked APPROVED',()=>{
 assert.equal(evaluateInterpretiveClaim({...base,review:'APPROVED'}).status,'APPROVED');
});
test('unsupported claim is not presented as fact',()=>{
 assert.equal(evaluateInterpretiveClaim({...base,rule:{id:'rule-2',evaluate:()=>false},review:'APPROVED'}).status,'NOT_SUPPORTED');
});
test('missing evidence forces review',()=>{
 assert.equal(evaluateInterpretiveClaim({...base,evidence:[]}).status,'REVIEW');
});
