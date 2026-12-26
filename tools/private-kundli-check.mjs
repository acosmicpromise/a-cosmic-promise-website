/**
 * Private local Kundli comparison runner.
 *
 * Run locally only. Keep input.json and report.json outside Git.
 * Required local input shape:
 * {
 *   "birthInput": {
 *     "dateOfBirth": "YYYY-MM-DD",
 *     "timeOfBirth": "HH:MM:SS",
 *     "latitude": 0,
 *     "longitude": 0,
 *     "timezone": "Area/City"
 *   },
 *   "options": { "ayanamsa": "lahiri", "asOf": "YYYY-MM-DDT00:00:00.000Z" },
 *   "toleranceArcMinutes": 1,
 *   "reference": {
 *     "Lagna": { "longitude": 0 },
 *     "Sun": { "longitude": 0, "nakshatra": "", "pada": 1 }
 *   }
 * }
 *
 * Longitudes are absolute sidereal degrees (0..360), not degrees within sign.
 * This file intentionally contains no personal birth data or reference chart.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { generateKundli } from '@tattvasphere/tattva-astro-core';

const inputPath = process.argv[2] ?? './private-kundli-input.json';
const outputPath = process.argv[3] ?? './private-kundli-report.json';
const input = JSON.parse(await readFile(inputPath, 'utf8'));

const { birthInput, options = {}, reference, toleranceArcMinutes = 1 } = input;
if (!birthInput || !reference) {
  throw new Error('Input must contain birthInput and reference objects.');
}
const date = birthInput.dateOfBirth;
if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) {
  throw new Error('dateOfBirth must be YYYY-MM-DD.');
}

const chart = generateKundli(
  {
    ...birthInput,
    dateOfBirth: new Date(date + 'T00:00:00.000Z'),
  },
  options
);

const tolerance = toleranceArcMinutes / 60;
const angularDifference = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};
const rows = [];
const compare = (name, actualLongitude, expected) => {
  if (!expected || typeof expected.longitude !== 'number') {
    rows.push({ point: name, status: 'NOT SUPPLIED', actualLongitude });
    return;
  }
  const difference = angularDifference(actualLongitude, expected.longitude);
  rows.push({
    point: name,
    referenceLongitude: expected.longitude,
    engineLongitude: actualLongitude,
    differenceArcMinutes: Number((difference * 60).toFixed(3)),
    toleranceArcMinutes,
    status: difference <= tolerance ? 'PASS' : 'MISMATCH',
  });
};

compare('Lagna', chart.lagna.longitude, reference.Lagna);
for (const planet of chart.planets) {
  const expected = reference[planet.name];
  compare(planet.name, planet.siderealLon, expected);
  const row = rows[rows.length - 1];
  row.sign = planet.sign;
  row.nakshatra = planet.nakshatra;
  row.pada = planet.pada;
  row.navamsaSign = planet.navamsaSign;
  row.house = planet.house;
  row.retrograde = planet.retrograde;
  if (expected?.nakshatra && expected.nakshatra !== planet.nakshatra) row.nakshatraStatus = 'MISMATCH';
  if (expected?.pada && expected.pada !== planet.pada) row.padaStatus = 'MISMATCH';
}

const report = {
  generatedAt: new Date().toISOString(),
  engine: chart.engine,
  configuration: {
    ayanamsa: options.ayanamsa ?? 'lahiri',
    houseSystem: chart.engine.houseSystem,
    toleranceArcMinutes,
  },
  lagna: chart.lagna,
  navamsaLagna: chart.navamsaLagna,
  moonSign: chart.moonSign,
  sunSign: chart.sunSign,
  planetaryComparisons: rows,
  dasha: {
    atBirth: chart.dashaAtBirth,
    current: chart.currentDasha,
    timeline: chart.dashaTimeline,
  },
  yogas: chart.yogas,
  doshas: chart.doshas,
  shadbala: chart.shadbala,
  limitations: [
    'This report compares only reference fields supplied in the private input file.',
    'Tradition-dependent rules require separate human review.',
    'Maandi is not part of the standard KundliResult and requires a separate calculation.',
    'A PASS means numerical agreement within the configured tolerance, not universal astrological validation.',
  ],
};
await writeFile(outputPath, JSON.stringify(report, null, 2), { mode: 0o600 });
console.log(`Private report written to ${outputPath}`);
console.log(rows.map(r => `${r.point}: ${r.status ?? r.nakshatraStatus ?? 'REVIEW'}`).join('\n'));
