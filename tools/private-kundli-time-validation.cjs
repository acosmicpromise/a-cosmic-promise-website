/** Validate an explicit ISO-8601 timestamp with a UTC designator or numeric offset. */
function isTimezoneAwareIsoTimestamp(value) {
  if (typeof value !== 'string') return false;
  if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?(?:Z|[+-]\\d{2}:\\d{2})$/.test(value)) return false;
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return false;
  const datePart = value.slice(0, 10);
  const date = new Date(datePart + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === datePart;
}
module.exports = { isTimezoneAwareIsoTimestamp };
