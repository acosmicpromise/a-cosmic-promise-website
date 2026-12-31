function splitCsvLine(line) {
  const fields = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (ch === ',' && !quoted) {
      fields.push(field.trim());
      field = '';
    } else {
      field += ch;
    }
  }

  if (quoted) throw new Error('Unterminated quoted CSV field.');
  fields.push(field.trim());
  return fields;
}

function isStrictNumber(value) {
  return typeof value === 'string' &&
    /^[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?$/.test(value);
}

function parseHorizonsVectorCsv({
  ephemerisText,
  headerText,
  expectedTargetId,
  expectedCenter,
  expectedJulianDate
} = {}) {
  const issues = [];
  if (typeof ephemerisText !== 'string' || !ephemerisText.trim()) {
    return { status: 'FAIL', rows: [], issues: ['A non-empty ephemeris text block is required.'] };
  }
  if (typeof headerText !== 'string' || !headerText.trim()) {
    return { status: 'REVIEW', rows: [], issues: ['The report header is required to validate target and centre.'] };
  }
  if (typeof expectedTargetId !== 'string' || !expectedTargetId.trim()) {
    issues.push('An explicit expected target ID is required.');
  }
  if (typeof expectedCenter !== 'string' || !expectedCenter.trim()) {
    issues.push('An explicit expected centre ID is required.');
  }

  const target = headerText.match(/^\\s*Target body name\\s*:\\s*.*?\\(([-+]?\\d+)\\)\\s*$/im);
  const center = headerText.match(/^\\s*Center body name\\s*:\\s*.*?\\(([-+]?\\d+)\\)\\s*$/im);
  if (!target) issues.push('Target body numeric ID was not found in the report header.');
  else if (expectedTargetId && target[1] !== expectedTargetId) issues.push('Returned target ID does not match the expected target ID.');
  if (!center) issues.push('Centre body numeric ID was not found in the report header.');
  else if (expectedCenter && center[1] !== expectedCenter) issues.push('Centre body ID does not match the expected centre ID.');
  if (issues.length) return { status: 'REVIEW', rows: [], issues };

  const lines = ephemerisText.split(/\\r?\\n/).map(x => x.trim()).filter(Boolean);
  if (lines.length !== 1) {
    return { status: 'REVIEW', rows: [], issues: ['Exactly one vector epoch row is required for this capture parser. Multi-row series are not accepted.'] };
  }

  let fields;
  try {
    fields = splitCsvLine(lines[0]);
  } catch (error) {
    return { status: 'FAIL', rows: [], issues: [error.message] };
  }

  if (fields.length === 9 && fields[8] === '') fields.pop();
  if (fields.length !== 8) {
    return { status: 'FAIL', rows: [], issues: ['VEC_TABLE=2 CSV row must contain JD, calendar date, X, Y, Z, VX, VY, VZ (an optional trailing empty field is allowed).'] };
  }
  if (!isStrictNumber(fields[0]) || !fields.slice(2).every(isStrictNumber)) {
    return { status: 'FAIL', rows: [], issues: ['Julian date and all six Cartesian state-vector components must be present numeric tokens; blank fields are not treated as zero.'] };
  }

  const jd = Number(fields[0]);
  const values = fields.slice(2).map(Number);
  if (!Number.isFinite(jd) || jd <= 0 || values.some(value => !Number.isFinite(value))) {
    return { status: 'FAIL', rows: [], issues: ['Julian date must be positive and the Julian date and six vector components must be finite.'] };
  }
  if (typeof fields[1] !== 'string' || !fields[1].trim()) {
    return { status: 'FAIL', rows: [], issues: ['Calendar date field is missing.'] };
  }
  if (expectedJulianDate !== undefined) {
    if (!Number.isFinite(expectedJulianDate) || expectedJulianDate <= 0) {
      return { status: 'FAIL', rows: [], issues: ['expectedJulianDate must be a positive finite number when supplied.'] };
    }
    if (Math.abs(jd - expectedJulianDate) > 1e-8) {
      return { status: 'REVIEW', rows: [], issues: ['Returned Julian date does not match the requested epoch within 1e-8 day.'] };
    }
  }

  return {
    status: 'PASS',
    rows: [{
      julianDate: jd,
      calendarDate: fields[1],
      position: { x: values[0], y: values[1], z: values[2] },
      velocity: { x: values[3], y: values[4], z: values[5] }
    }],
    targetId: target[1],
    centerId: center[1],
    units: { position: 'AU', velocity: 'AU/day' },
    limitations: [
      'The parser validates one CSV state-vector row and numeric finiteness; it does not independently validate the ephemeris solution, coordinate frame, correction convention, or UTC/TDB conversion.',
      'The caller must bind the expected target, centre, Julian date, request settings and exact raw-response digest to a separately verified capture record.',
      'No coordinate transformation or astronomical accuracy certification is performed.'
    ]
  };
}

module.exports = { parseHorizonsVectorCsv, splitCsvLine };
