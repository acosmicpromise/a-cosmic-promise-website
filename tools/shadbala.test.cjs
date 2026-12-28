const test=require('node:test');
const assert=require('node:assert/strict');
const {COMPONENTS,assembleShadbala}=require('./shadbala.cjs');
const profile={id:'shadbala-method-v1',version:'1.0.0',status:'APPROVED',source:'Reviewed calculation specification',unit:'virupa'};
const complete=Object.fromEntries(COMPONENTS.map((name,i)=>[name,{status:'PASS',value:i+1,source:'Reviewed calculation output',method:'Validated component calculator',methodProfile:profile.id,methodVersion:profile.version,unit:profile.unit,evidenceId:'evidence-'+i}]));
test('assembles total only when all six components carry evidence',()=>{
 const x=assembleShadbala({planet:'Jupiter',components:complete,profile});
 assert.equal(x.status,'PASS');
 assert.equal(x.total,21);
 assert.equal(x.components.length,6);
});
test('missing or unsupported components block total',()=>{
 const c={...complete}; delete c['Drik Bala'];
 const x=assembleShadbala({planet:'Saturn',components:c,profile});
 assert.equal(x.status,'REVIEW');
 assert.equal(x.total,null);
 assert.equal(x.components[5].status,'NOT_ASSESSED');
});
test('rejects untraceable component values and missing method profile',()=>{
 const c={...complete,'Kala Bala':{status:'PASS',value:5}};
 assert.equal(assembleShadbala({planet:'Sun',components:c,profile}).status,'REVIEW');
 assert.throws(()=>assembleShadbala({planet:'Sun',components:complete,profile:{}}),/profile/);
});

test('blocks a total when component units conflict with the method profile',()=>{
 const c={...complete,'Dig Bala':{...complete['Dig Bala'],unit:'different-unit'}};
 const x=assembleShadbala({planet:'Mars',components:c,profile});
 assert.equal(x.status,'REVIEW');
 assert.equal(x.total,null);
 assert.equal(x.components[1].status,'REVIEW');
});
