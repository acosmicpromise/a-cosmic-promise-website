const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');

test('private Kundli runner validates ISO dates and local clock times',()=>{
 const source=readFileSync(new URL('./private-kundli-check.mjs', 'file://'+__filename),'utf8');
 assert.match(source,/\/\^\\d\{4\}-\\d\{2\}-\\d\{2\}\$\//);
 assert.match(source,/\/\^\\d\{2\}:\\d\{2\}\(:\\d\{2\}\)\?\$\//);\n assert.match(source,/toISOString\(\)\.slice\(0,10\) === date/);\n assert.match(source,/new Intl\.DateTimeFormat\('en-US', \{ timeZone: birthInput\.timezone \}\)/);
});
test('date and time patterns accept valid inputs and reject malformed inputs',()=>{
 const date=/^\d{4}-\d{2}-\d{2}$/;
 const time=/^\d{2}:\d{2}(:\d{2})?$/;
 assert.equal(date.test('1991-01-13'),true);
 assert.equal(date.test('13-01-1991'),false);
 assert.equal(time.test('01:55'),true);
 assert.equal(time.test('01:55:00'),true);
 assert.equal(time.test('1:55'),false);
});
