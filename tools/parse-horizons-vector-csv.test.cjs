const test=require('node:test');
const assert=require('node:assert/strict');
const {parseHorizonsVectorCsv}=require('./parse-horizons-vector-csv.cjs');
const header='Target body name: Mars (499)\nCenter body name: Earth (399)\n';
const row='2460000.500000000, A.D. 2023-Feb-25 00:00:00.0000, 1.0, 2.0, 3.0, 0.01, 0.02, 0.03,';
const args={headerText:header,ephemerisText:row,expectedTargetId:'499',expectedCenter:'399',expectedJulianDate:2460000.5};
test('parses one VEC_TABLE=2 CSV state vector row',()=>{
 const out=parseHorizonsVectorCsv(args);
 assert.equal(out.status,'PASS');
 assert.deepEqual(out.rows[0].position,{x:1,y:2,z:3});
 assert.deepEqual(out.rows[0].velocity,{x:0.01,y:0.02,z:0.03});
 assert.equal(out.rows[0].julianDate,2460000.5);
 assert.equal(out.units.velocity,'AU/day');
});
test('rejects target ID mismatch',()=>assert.equal(parseHorizonsVectorCsv({...args,expectedTargetId:'599'}).status,'REVIEW'));
test('rejects centre ID mismatch',()=>assert.equal(parseHorizonsVectorCsv({...args,expectedCenter:'10'}).status,'REVIEW'));
test('rejects malformed column count',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:'2460000.5, date, 1, 2'}).status,'FAIL'));
test('rejects non-finite vector components',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace('1.0','NaN')}).status,'FAIL'));
test('rejects requested epoch mismatch',()=>assert.equal(parseHorizonsVectorCsv({...args,expectedJulianDate:2460001.5}).status,'REVIEW'));
test('rejects multiple epoch rows for single-epoch capture',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row+'\n'+row}).status,'REVIEW'));
test('allows a row without optional trailing comma',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace(/,$/,'')}).status,'PASS'));
test('requires target and centre IDs in report header',()=>assert.equal(parseHorizonsVectorCsv({...args,headerText:'Target body name: Mars'}).status,'REVIEW'));

test('rejects blank numeric columns instead of coercing them to zero',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace(', 2.0,', ', ,')}).status,'FAIL'));
test('rejects a blank Julian date',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace(/^2460000.500000000/, '')}).status,'FAIL'));
test('rejects a non-positive Julian date',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace(/^2460000.500000000/, '0')}).status,'FAIL'));

test('rejects whitespace-only vector components',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace(', 2.0,', ',   ,')}).status,'FAIL'));
test('rejects non-numeric vector tokens',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace(', 2.0,', ', nope,')}).status,'FAIL'));
test('rejects zero Julian date',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace(/^2460000.500000000/, '0')}).status,'FAIL'));
test('rejects negative Julian date',()=>assert.equal(parseHorizonsVectorCsv({...args,ephemerisText:row.replace(/^2460000.500000000/, '-1')}).status,'FAIL'));
test('rejects a non-positive expected Julian date',()=>assert.equal(parseHorizonsVectorCsv({...args,expectedJulianDate:0}).status,'FAIL'));
