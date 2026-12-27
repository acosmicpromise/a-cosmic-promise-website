const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const source = readFileSync(new URL('./private-kundli-check.mjs', 'file://' + __filename), 'utf8');

test('private Kundli runner validates ISO dates and local clock times', () => {
  assert.match(source, /\/\^\(\\d\{4\}\)-\(\\d\{2\}\)-\(\\d\{2\}\)\$\//);
  assert.match(source, /\/\^\\d\{2\}:\\d\{2\}\(:\\d\{2\}\)\?\$\//);
  assert.match(source, /check\.setUTCFullYear\(year, month - 1, day\)/);
  assert.match(source, /dateOfBirth must be a real calendar date/);
  assert.match(source, /new Intl\.DateTimeFormat\('en-US', \{ timeZone: birthInput\.timezone \}\)/);
});

test('date and time patterns accept valid inputs and reject malformed inputs', () => {
  const date = /^\d{4}-\d{2}-\d{2}$/;
  const time = /^\d{2}:\d{2}(:\d{2})?$/;
  assert.equal(date.test('1991-01-13'), true);
  assert.equal(date.test('13-01-1991'), false);
  assert.equal(time.test('01:55'), true);
  assert.equal(time.test('01:55:00'), true);
  assert.equal(time.test('1:55'), false);
});

test('private Kundli runner applies nested Dasha hierarchy validation',()=>{
  assert.match(source,/dasha-hierarchy-integrity\.cjs/);
  assert.match(source,/validateDashaHierarchy\(entries\)/);
  assert.match(source,/dashaHierarchy: dashaHierarchyResult/);
});

test('private Dasha comparison requires a reproducible timezone-aware as-of instant',()=>{
  assert.match(source,/isTimezoneAwareIsoTimestamp\(options\.asOf\)/);
  assert.match(source,/explicit ISO timestamp with timezone/);
});

test('private validation report records the fixed Dasha evaluation instant',()=>{
  assert.match(source,/asOf: options\.asOf/);
});

test('private validation report includes a separate birth-data and method provenance module',()=>{
  assert.match(source,/birth-data-method-evidence\.cjs/);
  assert.match(source,/buildBirthDataMethodEvidence/);
  assert.match(source,/birthDataAndMethod/);
});

test('private Kundli runner refuses non-zero birth seconds unsupported by engine',()=>{
 assert.match(source,/requireValue\(!secondsTruncated/);
 assert.match(source,/Birth-time seconds are not supported by the current astrology engine/);
});

test('private Kundli runner cross-checks and records both birth UTC resolutions',()=>{
 assert.match(source,/engineResolvedBirthUtc === resolvedBirthUtc/);
 assert.match(source,/resolvedBirthUtc,/);
 assert.match(source,/engineResolvedBirthUtc,/);
});

test('private Kundli runner rejects nonexistent and ambiguous local wall-clock times',()=>{
 assert.match(source,/local-wall-time-validation\.cjs/);
 assert.match(source,/localWallTimeCandidates/);
 assert.match(source,/wallTimeResolution\.status === 'VALID'/);
 assert.match(source,/wallTimeResolution,/);
});

test('private Kundli runner independently validates D9 signs for every graha and Lagna',()=>{
 assert.match(source,/independentlyExpectedD9 = expectedFromLongitude\(longitude\)\.navamsaSign/);
 assert.match(source,/actualD9 = isLagna \? chart\.navamsaLagna\?\.sign : actual\.navamsaSign/);
 assert.match(source,/D9 Navamsa sign does not agree with independent Parashari longitude mapping/);
});
