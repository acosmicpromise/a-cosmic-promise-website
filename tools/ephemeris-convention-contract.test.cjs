const test=require('node:test');
const assert=require('node:assert/strict');
const {validateCoreComparisonConvention}=require('./ephemeris-convention-contract.cjs');
const common={referenceFrame:'ECT_TRUE_ECLIPTIC_OF_DATE',origin:'EARTH_GEOCENTER',timeArgument:'UTC_INSTANT_TO_ASTRONOMY_ENGINE_UT_TT_MODEL',timeScaleMapping:'UTC_TO_ENGINE_UT_TT_MODEL_DOCUMENTED'};
test('planet contract requires light time and forbids aberration',()=>{
 const reference={...common,quantity:'GEOCENTRIC_PLANET_POSITION',lightTimeCorrection:'APPLIED',aberrationCorrection:'NOT_APPLIED'};
 assert.equal(validateCoreComparisonConvention({body:'Mars',reference}).status,'PASS');
 assert.equal(validateCoreComparisonConvention({body:'Mars',reference:{...reference,lightTimeCorrection:'NOT_APPLIED'}}).status,'REVIEW');
 assert.equal(validateCoreComparisonConvention({body:'Mars',reference:{...reference,aberrationCorrection:'APPLIED'}}).status,'REVIEW');
});
test('Sun contract is apparent longitude-only and distinct from generic vector',()=>{
 const reference={...common,quantity:'APPARENT_GEOCENTRIC_SUN_LONGITUDE',lightTimeCorrection:'SUN_POSITION_MODEL',aberrationCorrection:'SUN_POSITION_MODEL',latitudeAvailable:false};
 assert.equal(validateCoreComparisonConvention({body:'Sun',reference}).status,'PASS');
 assert.equal(validateCoreComparisonConvention({body:'Sun',reference:{...reference,latitudeAvailable:true}}).status,'REVIEW');
});
test('Moon contract is separate from GeoVector planetary path',()=>{
 const reference={...common,quantity:'GEOCENTRIC_MOON_POSITION',lunarModel:'EXPLICITLY_DOCUMENTED',lightTimeCorrection:'NOT_APPLICABLE_TO_GEOMOON_PATH'};
 assert.equal(validateCoreComparisonConvention({body:'Moon',reference}).status,'PASS');
 assert.equal(validateCoreComparisonConvention({body:'Moon',reference:{...reference,lightTimeCorrection:'APPLIED'}}).status,'REVIEW');
});
test('missing conventions and unsupported bodies fail closed to REVIEW',()=>{
 assert.equal(validateCoreComparisonConvention({body:'Mars'}).status,'REVIEW');
 assert.equal(validateCoreComparisonConvention({body:'Earth',reference:common}).status,'REVIEW');
});

test('time-scale mapping is required and must use the documented mapping',()=>{
 const reference={...common,quantity:'GEOCENTRIC_PLANET_POSITION',lightTimeCorrection:'APPLIED',aberrationCorrection:'NOT_APPLIED'};
 assert.equal(validateCoreComparisonConvention({body:'Mars',reference}).status,'PASS');
 assert.equal(validateCoreComparisonConvention({body:'Mars',reference:{...reference,timeScaleMapping:''}}).status,'REVIEW');
 assert.equal(validateCoreComparisonConvention({body:'Mars',reference:{...reference,timeScaleMapping:'UTC_EQUALS_TDB'}}).status,'REVIEW');
});
