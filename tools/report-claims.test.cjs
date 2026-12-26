const test=require('node:test');
const assert=require('node:assert/strict');
const {buildD1Evidence}=require('./d1-evidence.cjs');
const {buildReportClaims}=require('./report-claims.cjs');
test('creates stable, evidence-linked factual claims without inventing interpretations',()=>{
 const evidence=buildD1Evidence({ascendantSign:'Libra',planets:[
  {name:'Saturn',sign:'Capricorn'},{name:'Jupiter',sign:'Cancer'},{name:'Mars',sign:'Taurus'}
 ]});
 const result=buildReportClaims(evidence);
 assert.equal(result.schemaVersion,'report-claims-v1');
 assert.ok(result.claims.length>12);
 assert.ok(result.claims.every(c=>c.id&&c.evidence.ruleProfile&&c.evidence.ruleId));
 assert.ok(result.claims.every(c=>c.interpretation.status==='NOT_CONFIGURED'&&c.interpretation.text===null));
 assert.ok(result.claims.some(c=>c.kind==='HOUSE_ASPECT_RECEIVED'&&c.evidence.facts.planet==='Saturn'&&c.evidence.facts.house===1));
});
test('rejects incomplete or unknown evidence',()=>{
 assert.throws(()=>buildReportClaims({}),/complete D1 evidence/);
});
