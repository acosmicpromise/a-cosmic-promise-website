const {renderReportHtml}=require('./report-html-renderer.cjs');
const {renderSouthIndianChart}=require('./south-indian-chart-html.cjs');
const {selectPublishableClaims}=require('./publishable-claims.cjs');
/**
 * Assemble an evidence-gated customer report HTML document.
 * Only supplied chapter text and approved claims are included. This function
 * never writes a PDF or invents horoscope interpretation.
 */
function assembleCustomerReport({reportPlan,chapters,claims=[],charts=[],metadata={},releaseGateStatus='REVIEW',brand,founderSignature=''}){
 if(!reportPlan||!Array.isArray(reportPlan.chapters)) throw new TypeError('A report plan is required');
 if(!Array.isArray(chapters)) throw new TypeError('Chapter content array is required');
 const contentById=new Map(chapters.map(c=>[c.id,c]));
 const planned=reportPlan.chapters.map(plan=>{
  const supplied=contentById.get(plan.id);
  const status=plan.status==='READY_FOR_DRAFT'&&supplied?supplied.assessmentStatus||'ASSESSED':'NOT_ASSESSED';
  const approved=selectPublishableClaims({claims,chapterId:plan.id});
  const paragraphs=[...(supplied&&Array.isArray(supplied.paragraphs)?supplied.paragraphs:[]),...approved.eligible.map(c=>c.text)];
  return {title:plan.title,assessmentStatus:status,paragraphs,bullets:supplied?.bullets||[],tableRows:supplied?.tableRows||[]};
 });
 const html=renderReportHtml({title:'Personal Horoscope Report',subtitle:'Where the Stars Meet Your Destiny.',metadata,chapters:planned,brand,releaseGateStatus,signatureText:founderSignature});
 const chartHtml=charts.map(chart=>renderSouthIndianChart(chart)).join('');
 const withCharts=chartHtml?html.replace('<section class="closing">',chartHtml+'<section class="closing">'):html;
 const heldClaims=claims.filter(c=>c.status!=='APPROVED'||c.reviewStatus!=='APPROVED'||!Array.isArray(c.evidenceRefs)||!c.evidenceRefs.length).map(c=>c.id||'unidentified');
 return {html:withCharts,chapterCount:planned.length,chartCount:charts.length,heldClaimIds:heldClaims,reportStatus:reportPlan.status==='READY_FOR_DRAFT'&&heldClaims.length===0?'READY_FOR_DRAFT':'REVIEW',pdfGenerated:false,releaseGateStatus,limitations:['This is an HTML assembly step only','Report text must be supplied and reviewed; no horoscope narrative is generated','Charts must be populated from validated placements','PDF generation and page-by-page visual inspection remain separate release steps']};
}
module.exports={assembleCustomerReport};
