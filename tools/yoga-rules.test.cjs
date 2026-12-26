const test=require('node:test');
const assert=require('node:assert/strict');
const {evaluateYoga,evaluateYogaCancellation,evaluateRegistry}=require('./yoga-rules.cjs');
const profile={id:'reviewed-yoga-demo-v1',source:'Test fixture only'};
const cancellationProfile={id:'reviewed-cancellation-demo-v1',source:'Test cancellation fixture only'};
const planets=[{name:'Jupiter',house:10},{name:'Moon',house:2}],houses=[{house:1},{house:2}];
test('evaluates explicit reviewed yoga conditions while holding unconfigured cancellation',()=>{
 const x=evaluateYoga({id:'demo-gaja',name:'Demo Gaja Kesari',profile,planets,houses,condition:({planets})=>planets.some(p=>p.name==='Jupiter')});
 assert.equal(x.status,'PRESENT');
 assert.equal(x.cancellationStatus,'NOT_ASSESSED');
});
test('evaluates cancellation only with a separately sourced reviewed condition',()=>{
 const yoga={id:'demo',status:'PRESENT'};
 const cancelled=evaluateYogaCancellation({yoga,profile:cancellationProfile,planets,houses,condition:()=>true});
 const intact=evaluateYogaCancellation({yoga,profile:cancellationProfile,planets,houses,condition:()=>false});
 assert.equal(cancelled.status,'CANCELLED');
 assert.equal(intact.status,'NOT_CANCELLED');
 assert.equal(cancelled.source,cancellationProfile.source);
});
test('does not assess cancellation when yoga formation is absent or unconfigured',()=>{
 assert.equal(evaluateYogaCancellation({yoga:{id:'demo',status:'ABSENT'},planets,houses}).status,'NOT_APPLICABLE');
 assert.equal(evaluateYogaCancellation({yoga:{id:'demo',status:'PRESENT'},profile:cancellationProfile,planets,houses}).status,'NOT_ASSESSED');
 assert.equal(evaluateYoga({id:'x',name:'Unconfigured',profile,planets,houses}).status,'NOT_ASSESSED');
});
test('registry evaluates each supplied definition and rejects malformed conditions',()=>{
 const x=evaluateRegistry({registry:[{id:'a',name:'A',profile,condition:()=>false}],planets,houses});
 assert.equal(x[0].status,'ABSENT');
 assert.throws(()=>evaluateYoga({id:'x',name:'X',profile,planets,houses,condition:()=> 'yes'}),/boolean/);
 assert.throws(()=>evaluateYogaCancellation({yoga:{id:'x',status:'PRESENT'},profile:cancellationProfile,planets,houses,condition:()=> 'yes'}),/boolean/);
});
