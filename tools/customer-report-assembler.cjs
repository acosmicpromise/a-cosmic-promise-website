const {renderReportHtml}=require('./report-html-renderer.cjs');
const {renderSouthIndianChart}=require('./south-indian-chart-html.cjs');
const {selectPublishableClaims}=require('./publishable-claims.cjs');
/**
 * Assemble an evidence-gated customer report HTML document.
 * Only supplied chapter text and approved, contradiction-cleared claims are included.
 */
function assembleCustomerReport({reportPlan,chapters,claims=[],charts=[],metadata={},releaseGateStatus='REVIEW',brand,founderSignature='',contradictionReview}){
 if(!reportPlan||!Array.isArray(reportPlan.chapters)) throw new TypeError('A report plan is required');
 if(!Array.isArray(chapters)) throw new TypeError('Chapter content array is required');
 const contentById=new Map();
 const inputIssues=[];
 for(const chapter of chapters){
  if(!chapter||typeof chapter.id!=='string'||!chapter.id.trim()||contentById.has(chapter.id)){
   inputIssues.push('Chapter entries must have unique, non-empty string ids.');
   continue;
  }
  contentById.set(chapter.id,chapter);
 }
 const chapterReadiness=reportPlan.chapters.map(plan=>{
  const supplied=contentById.get(plan.id);
  const refs=Array.isArray(supplied?.evidenceRefs)?supplied.evidenceRefs.filter(x=>typeof x==='string'?x.trim().length>0:!!x&&typeof x==='object'&&typeof x.id==='string'&&x.id.trim().length>0):[];
  const ready=!!supplied&&plan.status==='READY_FOR_DRAFT'&&supplied.assessmentStatus==='ASSESSED'&&refs.length>0;
  return {chapterId:plan.id,status:ready?'PASS':'REVIEW',reason:ready?null:!supplied?'Chapter content is missing.':plan.status!=='READY_FOR_DRAFT'?'Report plan has not cleared its evidence requirements.':supplied.assessmentStatus!=='ASSESSED'?'Chapter is not explicitly assessed.':'Chapter has no traceable evidence references.'};
 });
 const planned=reportPlan.chapters.map(plan=>{
  const supplied=contentById.get(plan.id);
  const status=plan.status==='READY_FOR_DRAFT'&&supplied?supplied.assessmentStatus||'NOT_ASSESSED':'NOT_ASSESSED';
  const approved=selectPublishableClaims({claims,chapterId:plan.id,contradictionReview});
  const paragraphs=[...(supplied&&Array.isArray(supplied.paragraphs)?supplied.paragraphs:[]),...approved.eligible.map(c=>c.text)];
  return {title:plan.title,assessmentStatus:status,paragraphs,bullets:supplied?.bullets||[],tableRows:supplied?.tableRows||[]};
 });
 const heldClaims=claims.filter(c=>c.status!=='APPROVED'||c.reviewStatus!=='APPROVED'||!Array.isArray(c.evidenceRefs)||!c.evidenceRefs.length||!contradictionReview||contradictionReview.status!=='PASS'||typeof contradictionReview.evidenceRef!=='string'||!contradictionReview.evidenceRef.trim()).map(c=>c.id||'unidentified');
 const reportReady=reportPlan.status==='READY_FOR_DRAFT'&&chapterReadiness.every(x=>x.status==='PASS')&&heldClaims.length===0&&contradictionReview?.status==='PASS'&&typeof contradictionReview.evidenceRef==='string'&&contradictionReview.evidenceRef.trim().length>0&&inputIssues.length===0;
 const effectiveReleaseGateStatus=reportReady&&releaseGateStatus==='PASS'?'PASS':'REVIEW';
 const html=renderReportHtml({title:'Personal Horoscope Report',subtitle:'Where the Stars Meet Your Destiny.',metadata,chapters:planned,brand,releaseGateStatus:effectiveReleaseGateStatus,signatureText:founderSignature});
 const chartHtml=charts.map(chart=>renderSouthIndianChart(chart)).join('');
 const withCharts=chartHtml?html.replace('<section class="closing">',chartHtml+'<section class="closing">'):html;
 return {html:withCharts,chapterCount:planned.length,chartCount:charts.length,heldClaimIds:heldClaims,chapterReadiness,inputIssues,reportStatus:reportReady?'READY_FOR_DRAFT':'REVIEW',pdfGenerated:false,releaseGateStatus:effectiveReleaseGateStatus,limitations:['This is an HTML assembly step only','Claims are withheld unless a passing evidence-backed contradiction review covers the supplied claim set','Report text must be supplied and reviewed; no horoscope narrative is generated','PDF generation and page-by-page visual inspection remain separate release steps']};
}
module.exports={assembleCustomerReport};
