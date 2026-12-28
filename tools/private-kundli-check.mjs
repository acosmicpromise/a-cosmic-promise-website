/**
 * Private local Kundli comparison runner.
 * Personal input/reference/report files must remain outside Git and public CI.
 * Reference longitudes are absolute sidereal degrees in [0, 360).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateKundli } from '@tattvasphere/tattva-astro-core';
import dashaHierarchy from './dasha-hierarchy-integrity.cjs';
import birthDataMethod from './birth-data-method-evidence.cjs';
import timeValidation from './private-kundli-time-validation.cjs';
import wallTimeValidation from './local-wall-time-validation.cjs';
import navamsaValidation from './parashari-navamsa-validation.cjs';
const { validateDashaHierarchy } = dashaHierarchy;

const privateDir = path.join(homedir(), '.acosmic-promise');
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inputPath = path.resolve(process.argv[2] ?? path.join(privateDir, 'private-kundli-input.json'));
const outputPath = path.resolve(process.argv[3] ?? path.join(privateDir, 'private-kundli-report.json'));
function isInside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
}
if (isInside(repoRoot, inputPath) || isInside(repoRoot, outputPath)) {
  throw new Error('Privacy guard: private input and report paths must be outside the Git repository.');
}
await mkdir(path.dirname(outputPath), { recursive: true });
const input = JSON.parse(await readFile(inputPath, 'utf8'));
const { birthInput, options = {}, reference, toleranceArcMinutes = 1 } = input;

function requireValue(ok, message) { if (!ok) throw new Error(message); }
requireValue(birthInput && reference, 'Input must contain birthInput and reference objects.');
const date = birthInput.dateOfBirth;
const civilDate = typeof date === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) : null;
requireValue(!!civilDate, 'dateOfBirth must use YYYY-MM-DD format.');
if (civilDate) {
  const [year, month, day] = civilDate.slice(1).map(Number);
  const check = new Date(0);
  check.setUTCHours(0, 0, 0, 0);
  check.setUTCFullYear(year, month - 1, day);
  requireValue(year >= 1 && check.getUTCFullYear() === year && check.getUTCMonth() + 1 === month && check.getUTCDate() === day, 'dateOfBirth must be a real calendar date in YYYY-MM-DD format.');
}
requireValue(/^\d{2}:\d{2}(:\d{2})?$/.test(birthInput.timeOfBirth ?? ''), 'timeOfBirth must be local wall-clock HH:MM or HH:MM:SS.');
const timeParts = birthInput.timeOfBirth.split(':').map(Number);
requireValue(timeParts[0] <= 23 && timeParts[1] <= 59 && (timeParts[2] ?? 0) <= 59, 'timeOfBirth contains an invalid clock time.');
const secondsTruncated = (timeParts[2] ?? 0) !== 0;
requireValue(!secondsTruncated, 'Birth-time seconds are not supported by the current astrology engine; supply HH:MM or HH:MM:00 rather than silently truncating non-zero seconds.');
requireValue(Number.isFinite(birthInput.latitude) && birthInput.latitude >= -90 && birthInput.latitude <= 90, 'latitude must be between -90 and 90.');
requireValue(Number.isFinite(birthInput.longitude) && birthInput.longitude >= -180 && birthInput.longitude <= 180, 'longitude must be between -180 and 180.');
requireValue(typeof birthInput.timezone === 'string' && birthInput.timezone.length > 0, 'timezone must be an IANA timezone such as Asia/Kolkata.');
try { new Intl.DateTimeFormat('en-US', { timeZone: birthInput.timezone }).format(new Date(0)); } catch { throw new Error('timezone must be a valid IANA timezone.'); }
const wallTimeResolution = wallTimeValidation.localWallTimeCandidates({date,time:birthInput.timeOfBirth,timezone:birthInput.timezone});
requireValue(wallTimeResolution.status === 'VALID', 'Birth local time must resolve to exactly one UTC instant; got ' + wallTimeResolution.status + '. ' + wallTimeResolution.reason);
const resolvedBirthUtc = wallTimeResolution.candidates[0];
const dateAtUtcMidnight = new Date(date + 'T00:00:00.000Z');
const [birthHour, birthMinute] = birthInput.timeOfBirth.split(':').map(Number);
const engineWallMs = dateAtUtcMidnight.getTime() + birthHour * 3600000 + birthMinute * 60000;
const engineLocalParts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
  timeZone: birthInput.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
}).formatToParts(new Date(engineWallMs)).filter(part => part.type !== 'literal').map(part => [part.type, Number(part.value)]));
const engineOffsetMs = Date.UTC(engineLocalParts.year, engineLocalParts.month - 1, engineLocalParts.day,
  engineLocalParts.hour, engineLocalParts.minute, engineLocalParts.second) - engineWallMs;
const engineResolvedBirthUtc = new Date(engineWallMs - engineOffsetMs).toISOString();
requireValue(engineResolvedBirthUtc === resolvedBirthUtc,
  'Engine timezone conversion does not agree with unique wall-time resolution; refusing an unverified chart instant.');
requireValue(Number.isFinite(toleranceArcMinutes) && toleranceArcMinutes > 0 && toleranceArcMinutes <= 60, 'toleranceArcMinutes must be >0 and <=60.');
requireValue(timeValidation.isTimezoneAwareIsoTimestamp(options.asOf), 'options.asOf must be an explicit ISO timestamp with timezone for reproducible Dasha evaluation.');

const chart = generateKundli({ ...birthInput, dateOfBirth: new Date(date + 'T00:00:00.000Z') }, options);
const tolerance = toleranceArcMinutes / 60;
const angularDifference = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const rows = [];
const issues = [];
const RASHIS = ['Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];
const NAKSHATRAS = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
function expectedFromLongitude(lon) {
  const normalized = ((lon % 360) + 360) % 360;
  const signIndex = Math.floor(normalized / 30);
  const nakshatraIndex = Math.floor(normalized / (360 / 27));
  const pada = Math.floor((normalized - nakshatraIndex * (360 / 27)) / (360 / 108)) + 1;
  const navamsaIndex = navamsaValidation.navamsaIndex(normalized);
  return { sign: RASHIS[signIndex], nakshatra: NAKSHATRAS[nakshatraIndex], pada, navamsaSign: RASHIS[navamsaIndex] };
}

const requiredBodies = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const seen = new Set();
const addIssue = (level, message) => issues.push({ level, message });

function comparePoint(name, actual, expected, isLagna = false) {
  const row = { point: name, engineLongitude: actual.longitude ?? actual.siderealLon };
  const longitude = row.engineLongitude;
  if (!Number.isFinite(longitude) || longitude < 0 || longitude >= 360) {
    row.invariantStatus = 'FAIL';
    addIssue('FAIL', name + ' longitude is non-finite or outside [0,360).');
  }
  if (!expected || typeof expected.longitude !== 'number') {
    row.referenceStatus = 'NOT SUPPLIED';
    addIssue('REVIEW', name + ' has no reference longitude.');
  } else {
    const difference = angularDifference(longitude, expected.longitude);
    row.referenceLongitude = expected.longitude;
    row.differenceArcMinutes = Number((difference * 60).toFixed(3));
    row.toleranceArcMinutes = toleranceArcMinutes;
    row.referenceStatus = difference <= tolerance ? 'PASS' : 'MISMATCH';
    if (row.referenceStatus === 'MISMATCH') addIssue('FAIL', name + ' longitude differs from reference by ' + row.differenceArcMinutes + ' arcminutes.');
  }
  if (!isLagna && Number.isFinite(longitude) && Number.isFinite(chart.lagna.longitude)) {
    const planetSign = Math.floor((((longitude % 360) + 360) % 360) / 30);
    const ascSign = Math.floor((((chart.lagna.longitude % 360) + 360) % 360) / 30);
    const expectedHouse = ((planetSign - ascSign + 12) % 12) + 1;
    if (actual.house !== expectedHouse) addIssue('FAIL', name + ' house does not agree with whole-sign mapping.');
  }
  const fields = isLagna ? ['sign'] : ['sign','house','navamsaSign','retrograde','nakshatra','pada'];
  for (const field of fields) {
    row[field] = actual[field];
    if (expected?.[field] === undefined) {
      row[field + 'ReferenceStatus'] = 'NOT SUPPLIED';
      addIssue('REVIEW', name + ' reference ' + field + ' was not supplied.');
    } else {
      const same = actual[field] === expected[field];
      row[field + 'ReferenceStatus'] = same ? 'PASS' : 'MISMATCH';
      if (!same) addIssue('FAIL', name + ' ' + field + ' differs from reference.');
    }
  }
  if (Number.isFinite(longitude)) {
    const independentlyExpectedD9 = expectedFromLongitude(longitude).navamsaSign;
    const actualD9 = isLagna ? chart.navamsaLagna?.sign : actual.navamsaSign;
    row.independentNavamsaSign = independentlyExpectedD9;
    row.navamsaInvariantStatus = actualD9 === independentlyExpectedD9 ? 'PASS' : 'MISMATCH';
    if (actualD9 !== independentlyExpectedD9) {
      addIssue('FAIL', name + ' D9 Navamsa sign does not agree with independent Parashari longitude mapping.');
    }
  }
  rows.push(row);
}

comparePoint('Lagna', chart.lagna, reference.Lagna, true);
for (const planet of chart.planets) {
  if (seen.has(planet.name)) addIssue('FAIL', 'Duplicate body: ' + planet.name);
  seen.add(planet.name);
  comparePoint(planet.name, planet, reference[planet.name]);
}
for (const body of requiredBodies) if (!seen.has(body)) addIssue('FAIL', 'Missing body: ' + body);

// In this engine's documented mean-node model, both node positions are retrograde
// and must remain exactly opposite. A future true-node profile needs its own rule.
const rahu = chart.planets.find(p => p.name === 'Rahu');
const ketu = chart.planets.find(p => p.name === 'Ketu');
if (rahu && ketu) {
  const nodeSeparation = angularDifference(rahu.siderealLon, ketu.siderealLon);
  const oppositeError = Math.abs(nodeSeparation - 180);
  if (oppositeError > 1e-7) addIssue('FAIL', 'Rahu and Ketu are not exactly opposite in the selected engine node model.');
  if (rahu.retrograde !== true || ketu.retrograde !== true) addIssue('FAIL', 'Mean-node motion flags must mark both Rahu and Ketu retrograde.');
  const expectedKetu = ((rahu.siderealLon + 180) % 360 + 360) % 360;
  if (angularDifference(expectedKetu, ketu.siderealLon) > 1e-7) addIssue('FAIL', 'Ketu longitude does not equal Rahu plus 180 degrees.');
}

const expectedNavamsaLagna = expectedFromLongitude(chart.lagna.longitude).navamsaSign;
if (chart.navamsaLagna?.sign !== expectedNavamsaLagna) addIssue('FAIL', 'Navamsa Ascendant does not agree with the D9 longitude division.');

// Dasha timeline must be chronological and internally contiguous.
const entries = chart.dashaTimeline?.entries ?? [];
if (!entries.length) addIssue('REVIEW', 'Dasha timeline is missing or empty.');
for (let i = 0; i < entries.length; i++) {
  const start = new Date(entries[i].startDate).getTime();
  const end = new Date(entries[i].endDate).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) addIssue('FAIL', 'Invalid Dasha interval at index ' + i + '.');
  if (i && Math.abs(start - new Date(entries[i-1].endDate).getTime()) > 86400000) addIssue('REVIEW', 'Dasha timeline has a gap or overlap exceeding one day at index ' + i + '.');
}
const dashaHierarchyResult = validateDashaHierarchy(entries);
for (const message of dashaHierarchyResult.issues) addIssue('REVIEW', message);
const status = issues.some(x => x.level === 'FAIL') ? 'FAIL' : issues.some(x => x.level === 'REVIEW') ? 'REVIEW' : 'PASS';
const generatedAt = new Date().toISOString();
const birthDataAndMethod = birthDataMethod.buildBirthDataMethodEvidence({birthInput, options:{...options,ayanamsa:options.ayanamsa??'lahiri'}, engine:chart.engine, generatedAt});
const report = {
  status,
  generatedAt,
  birthDataAndMethod,
  wallTimeResolution,
  resolvedBirthUtc,
  engineResolvedBirthUtc,
  engine: chart.engine,
  configuration: { ayanamsa: options.ayanamsa ?? 'lahiri', asOf: options.asOf, houseSystem: chart.engine.houseSystem, toleranceArcMinutes, referenceSource: reference.source ?? 'Not specified', nodeConvention: 'Engine mean-node output; Rahu and Ketu both flagged retrograde' },
  checks: { requiredBodies, foundBodies: [...seen], nodeSeparationDegrees: rahu && ketu ? angularDifference(rahu.siderealLon, ketu.siderealLon) : null, dashaEntries: entries.length, dashaHierarchy: dashaHierarchyResult },
  issues,
  lagna: chart.lagna,
  navamsaLagna: chart.navamsaLagna,
  moonSign: chart.moonSign,
  sunSign: chart.sunSign,
  planetaryComparisons: rows,
  dasha: { atBirth: chart.dashaAtBirth, current: chart.currentDasha, timeline: chart.dashaTimeline },
  yogas: chart.yogas,
  doshas: chart.doshas,
  shadbala: chart.shadbala,
  releaseEligible: status === 'PASS',
  limitations: [
    'PASS requires every supplied reference field to match and all implemented invariants to pass.',
    'An incomplete reference produces REVIEW, never PASS.',
    'Independent-source provenance and calculation settings must be recorded before release.',
    'Tradition-dependent yogas, aspects, dignity and interpretation require a separately versioned rule profile.',
    'Maandi is not included in the standard KundliResult and requires separate validation.',
    'This runner does not itself prove astrological interpretation or replace qualified review of rule conventions.'
  ]
};
await writeFile(outputPath, JSON.stringify(report, null, 2), { mode: 0o600 });
console.log('Private report status: ' + status);
console.log('Report written to ' + outputPath);
for (const issue of issues) console.log(issue.level + ': ' + issue.message);
process.exitCode = status === 'FAIL' ? 1 : 0;
