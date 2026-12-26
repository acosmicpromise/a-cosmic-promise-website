const test=require('node:test');
const assert=require('node:assert/strict');
const {localWallTimeCandidates}=require('./local-wall-time-validation.cjs');

test('resolves an ordinary Indian local birth time to exactly one UTC instant',()=>{
 const r=localWallTimeCandidates({date:'1991-01-13',time:'01:55',timezone:'Asia/Kolkata'});
 assert.equal(r.status,'VALID');
 assert.deepEqual(r.candidates,['1991-01-12T20:25:00.000Z']);
});
test('rejects a nonexistent wall time in the New York spring-forward gap',()=>{
 const r=localWallTimeCandidates({date:'1997-04-06',time:'02:15',timezone:'America/New_York'});
 assert.equal(r.status,'NONEXISTENT');
 assert.equal(r.candidates.length,0);
});
test('flags an ambiguous wall time in the New York autumn clock rollback',()=>{
 const r=localWallTimeCandidates({date:'1997-10-26',time:'01:30',timezone:'America/New_York'});
 assert.equal(r.status,'AMBIGUOUS');
 assert.equal(r.candidates.length,2);
 assert.deepEqual(r.candidates,['1997-10-26T05:30:00.000Z','1997-10-26T06:30:00.000Z']);
});
test('rejects malformed date, clock time and timezone',()=>{
 for(const input of [
  {date:'1991-02-30',time:'12:00',timezone:'Asia/Kolkata'},
  {date:'1991-01-13',time:'24:00',timezone:'Asia/Kolkata'},
  {date:'1991-01-13',time:'01:55',timezone:'Mars/Olympus'}
 ]) assert.equal(localWallTimeCandidates(input).status,'INVALID');
});
