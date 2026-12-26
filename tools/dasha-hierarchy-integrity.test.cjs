const test=require('node:test');
const assert=require('node:assert/strict');
const {validateDashaHierarchy}=require('./dasha-hierarchy-integrity.cjs');
const day=86400000;
function periods(start,count,span=day){
 return Array.from({length:count},(_,i)=>({
  lord:'P'+i,
  startDate:new Date(start+i*span).toISOString(),
  endDate:new Date(start+(i+1)*span).toISOString(),
  isCurrent:i===2
 }));
}
function validTimeline(){
 const start=Date.parse('2020-01-01T00:00:00Z');
 const mahadashas=periods(start,9,9*day);
 for(const md of mahadashas){
  md.antardashas=periods(Date.parse(md.startDate),9,day);
  md.antardashas.forEach(ad=>{ad.isCurrent=md.isCurrent&&ad.isCurrent;});
  const active=md.antardashas[2];
  if(md.isCurrent) active.pratyantardashas=periods(Date.parse(active.startDate),9,day/9);
 }
 return mahadashas;
}
test('accepts complete nested Mahadasha, Antardasha and current Pratyantardasha sequences',()=>{
 const x=validateDashaHierarchy(validTimeline());
 assert.equal(x.status,'PASS');
 assert.equal(x.mahadashaCount,9);
});
test('holds missing or incomplete Antardasha hierarchy',()=>{
 const timeline=validTimeline();
 timeline[3].antardashas=timeline[3].antardashas.slice(0,8);
 const x=validateDashaHierarchy(timeline);
 assert.equal(x.status,'REVIEW');
 assert.ok(x.issues.some(s=>s.includes('exactly nine periods')));
});
test('holds nested gaps, overlaps and periods outside their parent',()=>{
 const timeline=validTimeline();
 timeline[2].antardashas[4].startDate='2020-01-01T00:00:00.000Z';
 const x=validateDashaHierarchy(timeline);
 assert.equal(x.status,'REVIEW');
 assert.ok(x.issues.length>0);
});
test('requires one current child under the current parent only',()=>{
 const timeline=validTimeline();
 timeline[2].antardashas.forEach(x=>x.isCurrent=false);
 const x=validateDashaHierarchy(timeline);
 assert.equal(x.status,'REVIEW');
 assert.ok(x.issues.some(s=>s.includes('exactly one current Antardasha')));
});
test('rejects invalid dates and invalid boundary tolerance',()=>{
 const timeline=validTimeline();
 timeline[0].startDate='not-a-date';
 assert.throws(()=>validateDashaHierarchy(timeline),/valid date/);
 assert.throws(()=>validateDashaHierarchy(validTimeline(),{maxBoundaryDifferenceMs:-1}),/non-negative/);
});
