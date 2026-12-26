const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'render-report-pdf.cjs'),'utf8');
test('PDF renderer uses Chromium print-to-PDF and keeps fixture clearly non-customer',()=>{
 assert.match(source,/chromium\.launch/);
 assert.match(source,/page\.pdf/);
 assert.match(source,/NOT FOR CUSTOMER USE/);
 assert.match(source,/customerData:false/);
 assert.ok(source.includes("logoExtension==='svg'?'svg+xml'"));
 assert.match(source,/ACP_LOGO_PATH must be set to the official brand mark/);
 assert.match(source,/naturalWidth<1/);
 assert.match(source,/Official cover logo did not load in Chromium/);
});
test('PDF renderer verifies PDF signature and page count',()=>{
 assert.match(source,/\%PDF-/);
 assert.match(source,/pdfinfo/);
 assert.match(source,/Pages:/);
});
