const test=require('node:test');
const assert=require('node:assert/strict');
const {isTimezoneAwareIsoTimestamp}=require('./private-kundli-time-validation.cjs');

test('accepts explicit UTC and offset-aware ISO timestamps',()=>{
 assert.equal(isTimezoneAwareIsoTimestamp('2026-12-26T12:00:00Z'),true);
 assert.equal(isTimezoneAwareIsoTimestamp('2026-12-26T12:00:00+05:30'),true);
 assert.equal(isTimezoneAwareIsoTimestamp('2026-12-26T12:00:00.123-04:00'),true);
});
test('rejects missing offsets, malformed times and invalid calendar dates',()=>{
 for(const value of ['2026-12-26T12:00:00','2026-12-26','2026-02-30T12:00:00Z','2026-12-26T25:00:00Z','not-a-date',null,42]){
  assert.equal(isTimezoneAwareIsoTimestamp(value),false,String(value));
 }
});
test('private Kundli runner uses the tested timestamp validator',()=>{
 const fs=require('node:fs');
 const source=fs.readFileSync(require.resolve('./private-kundli-check.mjs'),'utf8');
 assert.match(source,/private-kundli-time-validation\.cjs/);
 assert.match(source,/isTimezoneAwareIsoTimestamp\(options\.asOf\)/);
});
