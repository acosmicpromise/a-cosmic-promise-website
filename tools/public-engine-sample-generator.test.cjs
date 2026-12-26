const test=require('node:test');
const assert=require('node:assert/strict');
const {generatePublicEngineSamples}=require('./public-engine-sample-generator.cjs');
const fixtures=[
 {id:'sun-epoch-1',body:'Sun',utc:'2026-01-01T00:00:00Z'},
 {id:'moon-epoch-1',body:'Moon',utc:'2026-01-01T00:00:00Z'},
 {id:'mars-epoch-1',body:'Mars',utc:'2026-01-01T00:00:00Z'}
];
const core={
 Body:{Mars:'mars'},
 sunTropicalElongation:()=>361,
 moonTropicalEcliptic:()=>({lon:42,lat:1.5}),
 planetTropicalEcliptic:()=>({lon:180,lat:-0.5})
};
test('generates one exact UTC engine sample per public fixture',()=>{
 const result=generatePublicEngineSamples({fixtures,core});
 assert.deepEqual(result,[
  {id:'sun-epoch-1',body:'Sun',utc:fixtures[0].utc,engineLongitudeDeg:1,engineLatitudeDeg:null},
  {id:'moon-epoch-1',body:'Moon',utc:fixtures[1].utc,engineLongitudeDeg:42,engineLatitudeDeg:1.5},
  {id:'mars-epoch-1',body:'Mars',utc:fixtures[2].utc,engineLongitudeDeg:180,engineLatitudeDeg:-0.5}
 ]);
});
test('rejects unsupported body, duplicate IDs and non-UTC timestamps',()=>{
 assert.throws(()=>generatePublicEngineSamples({fixtures:[{id:'bad',body:'Earth',utc:fixtures[0].utc}],core}),/Invalid public fixture/);
 assert.throws(()=>generatePublicEngineSamples({fixtures:[fixtures[0],fixtures[0]],core}),/Invalid public fixture/);
 assert.throws(()=>generatePublicEngineSamples({fixtures:[{...fixtures[0],utc:'2026-01-01T00:00:00+00:00'}],core}),/Invalid public fixture/);
});
test('rejects missing exports and invalid engine coordinates',()=>{
 assert.throws(()=>generatePublicEngineSamples({fixtures,core:{}}),/Core export missing/);
 const bad={...core,sunTropicalElongation:()=>NaN};
 assert.throws(()=>generatePublicEngineSamples({fixtures:[fixtures[0]],core:bad}),/invalid coordinates/);
});

test('accepts valid fractional UTC seconds',()=>{
 const result=generatePublicEngineSamples({fixtures:[{id:'fractional-sun',body:'Sun',utc:'2026-01-01T00:00:00.123Z'}],core});
 assert.equal(result[0].utc,'2026-01-01T00:00:00.123Z');
});
