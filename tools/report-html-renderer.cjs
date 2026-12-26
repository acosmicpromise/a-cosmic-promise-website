/**
 * Dependency-free, print-ready HTML horoscope report renderer.
 * Output is HTML intended for browser Print -> Save as PDF. It does not claim
 * to create or inspect a PDF; that requires a real browser/rendering pass.
 */
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safeArray=value=>Array.isArray(value)?value:[];
function renderReportHtml({title='Personal Horoscope Report',subtitle='',metadata={},chapters=[],brand={name:'A COSMIC PROMISE',website:'acosmicpromise.com'},releaseGateStatus='REVIEW',founder='T R BALAJI',signatureText=''}){
 if(!Array.isArray(chapters)||!chapters.length) throw new TypeError('At least one report chapter is required');
 const chapterHtml=chapters.map((chapter,index)=>{
  const heading=escapeHtml(chapter.title||'Untitled Chapter');
  const content=safeArray(chapter.paragraphs).map(p=>'<p>'+escapeHtml(p)+'</p>').join('');
  const bullets=safeArray(chapter.bullets).length?'<ul>'+chapter.bullets.map(x=>'<li>'+escapeHtml(x)+'</li>').join('')+'</ul>':'';
  const rows=safeArray(chapter.tableRows);
  const table=rows.length?'<table><tbody>'+rows.map(row=>'<tr>'+safeArray(row).map(cell=>'<td>'+escapeHtml(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'';
  const disclosure=chapter.assessmentStatus&&chapter.assessmentStatus!=='ASSESSED'?'<p class="notice">Assessment status: '+escapeHtml(chapter.assessmentStatus)+'. This section is not presented as a verified conclusion.</p>':'';
  return '<section class="chapter" id="chapter-'+(index+1)+'"><p class="eyebrow">CHAPTER '+String(index+1).padStart(2,'0')+'</p><h2>'+heading+'</h2>'+disclosure+content+bullets+table+'</section>';
 }).join('');
 const meta=Object.entries(metadata).map(([k,v])=>'<div class="meta"><span>'+escapeHtml(k)+'</span><strong>'+escapeHtml(v)+'</strong></div>').join('');
 const signature=releaseGateStatus==='PASS'&&signatureText?'<section class="signature"><p>'+escapeHtml(signatureText)+'</p><strong>'+escapeHtml(founder)+'</strong><span>Founder &amp; Astrologer</span></section>':'<p class="notice">Founder signature withheld: final release approval has not been confirmed.</p>';
 const brandName=escapeHtml(brand.name||'A COSMIC PROMISE'),website=escapeHtml(brand.website||'acosmicpromise.com');
 const logoSource=typeof brand.logoDataUri==='string'&&brand.logoDataUri.startsWith('data:image/')&&/^data:image\/(?:png|jpeg|webp|svg\\+xml);base64,[A-Za-z0-9+/]+=*$/.test(brand.logoDataUri)?brand.logoDataUri:null;
 const logo=logoSource?'<img class="brand-logo" src="'+logoSource+'" alt="'+brandName+' logo">':'';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHtml(title)+'</title><style>'+CSS+'</style></head><body><header class="running-header"><span class="header-brand">'+logo+brandName+'</span><span>PERSONAL HOROSCOPE REPORT</span></header><main><section class="cover"><div class="cover-brand">'+(logo?logo.replace('class="brand-logo"','class="cover-logo"'):'')+'</div><p class="eyebrow">CONFIDENTIAL • PERSONAL ASTROLOGY REPORT</p><h1>'+escapeHtml(title)+'</h1><p class="subtitle">'+escapeHtml(subtitle)+'</p><div class="meta-grid">'+meta+'</div><p class="brand-line">Where the Stars Meet Your Destiny.</p></section>'+chapterHtml+'<section class="closing"><h2>Methodology &amp; Release Notes</h2><p>Interpretations are limited to the evidence and rule profiles documented in this report. Items marked REVIEW or NOT_ASSESSED are not verified conclusions.</p>'+signature+'</section></main><footer class="running-footer"><span>'+brandName+' · '+website+'</span><span>Where the Stars Meet Your Destiny.</span></footer></body></html>';
}
const CSS=`
@page{size:A4;margin:22mm 18mm 22mm 18mm}
*{box-sizing:border-box}html{color:#20263a;background:#fff}body{margin:0;font:11pt/1.58 Georgia,'Times New Roman',serif}
.brand-logo{width:13mm;height:13mm;object-fit:contain;vertical-align:middle;margin-right:3mm}.cover-brand{margin-bottom:12mm;text-align:center}.cover-logo{width:42mm;height:42mm;object-fit:contain}.header-brand{display:flex;align-items:center;gap:2mm}
.running-header,.running-footer{position:fixed;left:0;right:0;display:flex;justify-content:space-between;gap:12px;color:#9a7b42;font:700 8pt Arial,sans-serif;letter-spacing:1px;text-transform:uppercase}
.running-header{top:-14mm;border-bottom:1px solid #d8c9a8;padding-bottom:5px}.running-footer{bottom:-14mm;border-top:1px solid #d8c9a8;padding-top:5px}
main{position:relative;z-index:1}.cover{min-height:235mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always;break-after:page}
.eyebrow{font:700 9pt Arial,sans-serif;letter-spacing:2px;color:#9a7b42;text-transform:uppercase}
h1,h2{font-family:Georgia,serif;color:#24203d;line-height:1.18}h1{font-size:34pt;max-width:150mm}h2{font-size:23pt;margin:0 0 12mm}
.subtitle{font-size:15pt;color:#625a76}.meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:7mm;margin:18mm 0}.meta{border-bottom:1px solid #ded6c6;padding:0 0 3mm}.meta span{display:block;color:#9a7b42;font:8pt Arial,sans-serif;text-transform:uppercase;letter-spacing:1px}.meta strong{font-size:11pt}.brand-line{font:italic 12pt Georgia;color:#9a7b42}
.chapter{page-break-before:always;break-before:page;position:relative;padding-top:14mm}.chapter h2{border-bottom:2px solid #b89a61;padding-bottom:5mm}.chapter p{margin:0 0 5mm}.chapter ul{padding-left:7mm}.chapter li{margin:0 0 3mm}
table{width:100%;border-collapse:collapse;margin:8mm 0;break-inside:avoid;font-size:9pt}td{border:1px solid #d8d1c4;padding:3mm;vertical-align:top}tr:nth-child(odd){background:#f7f5f1}
.notice{border-left:3px solid #b89a61;background:#f8f5ef;padding:4mm;font:9pt Arial,sans-serif;color:#554b3c}.closing{page-break-before:always;break-before:page;padding-top:14mm}.signature{margin-top:24mm;border-top:1px solid #b89a61;padding-top:8mm;max-width:85mm}.signature strong,.signature span{display:block}.signature span{font:9pt Arial,sans-serif;color:#756b5d}
@media screen{body{max-width:210mm;margin:20px auto;padding:22mm 18mm;box-shadow:0 2px 20px #0002}.running-header,.running-footer{position:static;margin:0 0 10mm}.running-footer{margin:10mm 0 0}}
@media print{.cover,.chapter,.closing{orphans:3;widows:3}h2{break-after:avoid}table{break-inside:avoid}}
`;
module.exports={renderReportHtml,escapeHtml};
