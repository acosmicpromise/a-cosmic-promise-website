const test=require('node:test');
const assert=require('node:assert/strict');
const {renderReportHtml,escapeHtml}=require('./report-html-renderer.cjs');

test('renders print-ready branded report with repeating header and footer',()=>{
 const html=renderReportHtml({title:'Sample Horoscope',chapters:[{title:'Birth Chart',paragraphs:['Evidence-based sample.']}]});
 assert.match(html,/@page\{size:A4/);
 assert.match(html,/class="running-header"/);
 assert.match(html,/class="running-footer"/);
 assert.match(html,/acosmicpromise\.com/);
});
test('escapes untrusted report text and metadata',()=>{
 const html=renderReportHtml({title:'<script>alert(1)</script>',metadata:{Name:'A & B'},chapters:[{title:'<img src=x>',paragraphs:['<script>']}]});
 assert.doesNotMatch(html,/<script>alert/);
 assert.match(html,/&lt;script&gt;/);
 assert.match(html,/A &amp; B/);
});
test('withholds signature unless release gate passes and signature is supplied',()=>{
 const held=renderReportHtml({chapters:[{title:'Chapter'}],releaseGateStatus:'REVIEW',signatureText:'Approved'});
 assert.match(held,/signature withheld/);
 const pass=renderReportHtml({chapters:[{title:'Chapter'}],releaseGateStatus:'PASS',signatureText:'Approved'});
 assert.match(pass,/T R BALAJI/);
});
test('renders chapter tables and unassessed disclosure',()=>{
 const html=renderReportHtml({chapters:[{title:'D1',assessmentStatus:'NOT_ASSESSED',tableRows:[['Planet','Sign'],['Sun','Leo']]}]});
 assert.match(html,/NOT_ASSESSED/);
 assert.match(html,/<table>/);
});
test('accepts a safe embedded brand logo and rejects unsafe logo sources',()=>{
 const safe='data:image/png;base64,iVBORw0KGgo=';
 const html=renderReportHtml({brand:{name:'A Cosmic Promise',logoDataUri:safe},chapters:[{title:'Chapter'}]});
 assert.match(html,/class="brand-logo"/);
 assert.ok(html.includes(safe));
 const unsafe=renderReportHtml({brand:{logoDataUri:'https://example.com/logo.png'},chapters:[{title:'Chapter'}]});
 assert.doesNotMatch(unsafe,/class="brand-logo"/);
});
test('accepts the official embedded SVG brand mark for cover and repeating header',()=>{
 const svg='data:image/svg+xml;base64,PHN2Zy8+';
 const html=renderReportHtml({brand:{name:'A Cosmic Promise',logoDataUri:svg},chapters:[{title:'Chapter'}]});
 assert.equal((html.match(/data:image\\/svg\\+xml;base64/g)||[]).length,2);
 assert.match(html,/class="cover-logo"/);
 assert.match(html,/class="brand-logo"/);
});
test('does not render an intrusive diagonal watermark',()=>{
 const html=renderReportHtml({chapters:[{title:'Chapter'}]});
 assert.doesNotMatch(html,/class="watermark"/);
 assert.doesNotMatch(html,/rotate\(-28deg\)/);
});
test('requires chapters and escapes HTML entities',()=>{
 assert.throws(()=>renderReportHtml({chapters:[]}),/chapter/);
 assert.equal(escapeHtml('A&B'), 'A&amp;B');
});

test('places the official brand mark prominently on the cover as well as in the repeating header',()=>{
 const safe='data:image/png;base64,iVBORw0KGgo=';
 const html=renderReportHtml({brand:{name:'A Cosmic Promise',logoDataUri:safe},chapters:[{title:'Chapter'}]});
 assert.match(html,/class="cover-brand"/);
 assert.match(html,/class="cover-logo"/);
 assert.match(html,/class="brand-logo"/);
 assert.match(html,/\.cover-logo\{width:42mm;height:42mm/);
 assert.doesNotMatch(html,/<section class="cover">1<p/);
});
