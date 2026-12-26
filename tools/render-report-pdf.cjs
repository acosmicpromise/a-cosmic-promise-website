#!/usr/bin/env node
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const {assembleCustomerReport}=require('./customer-report-assembler.cjs');
const {REQUIRED_SECTIONS}=require('./report-coverage.cjs');
async function main(){
 const out=process.argv[2]||'/tmp/a-cosmic-promise-sample.pdf';
 const modules=[...new Set(REQUIRED_SECTIONS)].map(module=>({module,status:'PASS'}));
 const reportPlan={status:'READY_FOR_DRAFT',chapters:[{id:'birth-chart',title:'Birth Chart Overview',status:'READY_FOR_DRAFT'},{id:'methodology',title:'Methodology and Limitations',status:'READY_FOR_DRAFT'}]};
 const logoPath=process.env.ACP_LOGO_PATH;
 if(!logoPath) throw new Error('ACP_LOGO_PATH must be set to the official brand mark');
 const logoExtension=logoPath?path.extname(logoPath).slice(1).toLowerCase():'';
 const logoMime=logoExtension==='jpg'||logoExtension==='jpeg'?'jpeg':logoExtension==='svg'?'svg+xml':logoExtension;
 if(logoPath&&!['png','jpeg','webp','svg+xml'].includes(logoMime)) throw new Error('ACP_LOGO_PATH must point to a PNG, JPEG, WebP or SVG image');
 const logoDataUri=logoPath?`data:image/${logoMime};base64,${fs.readFileSync(logoPath).toString('base64')}`:undefined;
 const report=assembleCustomerReport({
  reportPlan,
  chapters:[
   {id:'birth-chart',assessmentStatus:'ASSESSED',paragraphs:['Illustrative rendering fixture only. This is not a real customer horoscope or a verified astrological interpretation.'],tableRows:[['Graha','Illustrative status'],['Sun','Fixture only'],['Moon','Fixture only']]},
   {id:'methodology',assessmentStatus:'NOT_ASSESSED',paragraphs:['This sample validates typography, page flow, chart placement and branding only. No birth chart calculation or independent ephemeris comparison is represented.']}
  ],
  charts:[{title:'Illustrative D1 Chart',placements:{Libra:['Sun'],Scorpio:['Moon'],Cancer:[{name:'Jupiter',retrograde:true}]}}],
  metadata:{Report:'Automated rendering fixture',Status:'NOT FOR CUSTOMER USE',Brand:'A COSMIC PROMISE'},
  brand:{name:'A COSMIC PROMISE',website:'acosmicpromise.com',...(logoDataUri?{logoDataUri}:{})},
  releaseGateStatus:'REVIEW'
 });
 fs.mkdirSync(path.dirname(out),{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:1600},deviceScaleFactor:1});
  await page.setContent(report.html,{waitUntil:'networkidle'});
  const logoState=await page.locator('.cover-logo').evaluate(img=>({complete:img.complete,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight}));
  if(!logoState.complete||logoState.naturalWidth<1||logoState.naturalHeight<1) throw new Error('Official cover logo did not load in Chromium');
  await page.emulateMedia({media:'print'});
  await page.pdf({path:out,format:'A4',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false});
  const title=await page.title();
  const pageCount=Number(execFileSync('pdfinfo',[out],{encoding:'utf8'}).match(/Pages:\s+(\d+)/)?.[1]||0);
  const bytes=fs.readFileSync(out);
  if(bytes.subarray(0,5).toString()!=='%PDF-') throw new Error('Output does not have a PDF signature');
  if(!pageCount) throw new Error('PDF page count could not be verified');
  if(!title.includes('Personal Horoscope Report')) throw new Error('Unexpected PDF document title');
  const screenshot=out.replace(/\.pdf$/,'-first-page.png');
  await page.screenshot({path:screenshot,fullPage:false});
  process.stdout.write(JSON.stringify({pdf:out,bytes:bytes.length,pages:pageCount,title,screenshot,customerData:false,releaseStatus:report.reportStatus})+'\n');
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exit(1)});
