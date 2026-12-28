const test=require('node:test');
const assert=require('node:assert/strict');
const {validateStationEvidence}=require('./retrograde-station-evidence.cjs');
const metadata={body:'Mars',provider:'JPL Horizons',version:'2026',frame:'geocentric ecliptic',timeScale:'UTC'};
const samples=()=>[
{id:'before',utc:'2026-01-01T00:00:00Z',longitude:100,referenceSpeedDegPerDay:0.2,engineSpeedDegPerDay:0.201,sourceRecord:'r1',calculationId:'c1'},
{id:'station',utc:'2026-01-02T00:00:00Z',longitude:100.01,referenceSpeedDegPerDay:0.001,engineSpeedDegPerDay:0.002,sourceRecord:'r2',calculationId:'c2'},
{id:'after',utc:'2026-01-03T00:00:00Z',longitude:100.01,referenceSpeedDegPerDay:-0.2,engineSpeedDegPerDay:-0.201,sourceRecord:'r3',calculationId:'c3'}];
test('direction reversal with near-zero station sample passes',()=>assert.equal(validateStationEvidence({fixtures:samples(),metadata}).status,'PASS'));
test('missing before or after sample remains REVIEW',()=>assert.equal(validateStationEvidence({fixtures:samples().slice(1),metadata}).status,'REVIEW'));
test('reported speed mismatch fails',()=>{const f=samples();f[0].engineSpeedDegPerDay=2;assert.equal(validateStationEvidence({fixtures:f,metadata}).status,'FAIL');});
test('no direction reversal remains REVIEW',()=>{const f=samples();f[2].referenceSpeedDegPerDay=0.1;f[2].engineSpeedDegPerDay=0.1;assert.equal(validateStationEvidence({fixtures:f,metadata}).status,'REVIEW');});
test('missing source record fails',()=>{const f=samples();delete f[1].sourceRecord;assert.equal(validateStationEvidence({fixtures:f,metadata}).status,'FAIL');});
test('missing metadata remains REVIEW',()=>assert.equal(validateStationEvidence({fixtures:samples(),metadata:{}}).status,'REVIEW'));
