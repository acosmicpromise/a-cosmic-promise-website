const test=require('node:test');
const assert=require('node:assert/strict');
const {evaluateYoga,evaluateRegistry}=require('./yoga-rules.cjs');
const profile={id:'reviewed-yoga-demo-v1',source:'Test fixture only'};
const planets=[{name:'Jupiter',house:10},{name:'Moon',house:2}],houses=[{house:1},{house:2}];
test('evaluates explicit reviewed yoga conditions with evidence references',()=>{
 const x=evaluateYoga({id:'demo-gaja',name:'Demo Gaja Kesari',profile,planets,houses,condition:({planets})=>planets.some(p=>p.name==='Jupiter')});
 assert.equal(x.status,'PRESENT');
 assert.equal(x.cancellationStatus,'NOT_ASSESSED');
});
test('does not assess a yoga without an executable reviewed condition',()=>{
 assert.equal(evaluateYoga({id:'x',name:'Unconfigured',profile,planets,houses}).status,'NOT_ASSESSED');
});
test('registry evaluates each supplied definition and rejects malformed conditions',()=>{
 const x=evaluateRegistry({registry:[{id:'a',name:'A',profile,condition:()=>false}],planets,houses});
 assert.equal(x[0].status,'ABSENT');
 assert.throws(()=>evaluateYoga({id:'x',name:'X',profile,planets,houses,condition:()=> 'yes'}),/boolean/);
});
