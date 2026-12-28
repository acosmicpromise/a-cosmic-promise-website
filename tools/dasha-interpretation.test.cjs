const test=require('node:test');
const assert=require('node:assert/strict');
const {assessDashaPeriod,assessDashaTimeline}=require('./dasha-interpretation.cjs');
const ruleProfile={id:'dasha-evidence-demo-v1',source:'Test fixture only'};
const base={period:{lord:'Sun',start:'2026-01-01',end:'2027-01-01',type:'MAHADASHA'},planetaryProfiles:[{name:'Sun',sign:'Sagittarius'}],houseEvidence:[{lord:'Sun',house:11}],conditionDossier:[{planet:'Sun',dignity:'NEUTRAL'}],aspectEvidence:[],ruleProfile};
test('assembles evidence without generating predictions',()=>{
 const x=assessDashaPeriod(base);
 assert.equal(x.status,'EVIDENCE_READY');
 assert.equal(x.interpretationStatus,'NOT_CONFIGURED');
 assert.equal(x.eventPredictionStatus,'NOT_GENERATED');
});
test('missing evidence forces review',()=>{
 const x=assessDashaPeriod({...base,conditionDossier:[]});
 assert.equal(x.status,'REVIEW');
 assert.ok(x.missingEvidence.includes('planetary condition dossier'));
});
test('timeline requires supplied periods and never recalculates dates',()=>{
 const x=assessDashaTimeline({periods:[base.period],ruleProfile});
 assert.equal(x.timelineCalculation,'NOT_PERFORMED');
 assert.equal(x.periods[0].status,'REVIEW');
});
test('rejects invalid lords and missing source profile',()=>{
 assert.throws(()=>assessDashaPeriod({...base,period:{...base.period,lord:'Pluto'}}),/period lord/);
 assert.throws(()=>assessDashaPeriod({...base,ruleProfile:{}}),/source-backed/);
});
