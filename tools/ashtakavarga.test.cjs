const test=require('node:test');
const assert=require('node:assert/strict');
const {BAV_BODIES,assembleAshtakavarga}=require('./ashtakavarga.cjs');
const profile={id:'ashtakavarga-method-v1',version:'1.0.0',status:'APPROVED',source:'Reviewed traditional rule specification'};
const rows=Object.fromEntries(BAV_BODIES.map((b,i)=>[b,{values:Array(12).fill(i%5+1),ruleProfile:profile.id,ruleVersion:profile.version,evidenceId:'bav-'+b,calculationSource:'Validated BAV calculator'}]));
test('assembles seven BAV rows and twelve Sarvashtakavarga totals',()=>{
 const x=assembleAshtakavarga({bhinnashtakavarga:rows,profile});
 assert.equal(x.status,'PASS');
 assert.equal(x.sarvashtakavarga.length,12);
 assert.equal(x.totalBindus,x.bhinnashtakavarga.reduce((s,r)=>s+r.total,0));
});
test('incomplete rows remain REVIEW and are not fabricated',()=>{
 const x=assembleAshtakavarga({bhinnashtakavarga:{Sun:Array(12).fill(1)},profile});
 assert.equal(x.status,'REVIEW');
 assert.equal(x.sarvashtakavarga,null);
});
test('invalid bindu values and missing source profile are rejected or reviewed',()=>{
 const bad={...rows,Sun:{...rows.Sun,values:[...rows.Sun.values.slice(0,11),9]}};
 assert.equal(assembleAshtakavarga({bhinnashtakavarga:bad,profile}).status,'REVIEW');
 assert.throws(()=>assembleAshtakavarga({bhinnashtakavarga:rows,profile:{}}),/approved/);
});

test('unverified BAV provenance blocks Sarvashtakavarga totals',()=>{
 const bad={...rows,Sun:{...rows.Sun,ruleVersion:'other'}};
 const x=assembleAshtakavarga({bhinnashtakavarga:bad,profile});
 assert.equal(x.status,'REVIEW');
 assert.equal(x.totalBindus,null);
 assert.equal(x.sarvashtakavarga,null);
});
