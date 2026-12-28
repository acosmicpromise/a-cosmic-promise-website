/**
 * Long-form customer horoscope report planner.
 * Produces a chapter manifest and evidence requirements, not fabricated
 * horoscope prose or a client-ready PDF.
 */
const MODULE_ALIASES={
 'rasi-d1':'d1',
 'navamsa-d9':'d9',
 'vimshottari-dasha':'dasha',
 'house-and-lord-analysis':'d1'
};
const CHAPTERS=[
 ['executive-overview','Executive Overview',['birth-data-and-method','rasi-d1','navamsa-d9','cross-chart-consistency','life-area-synthesis']],
 ['birth-chart','Birth Chart and Planetary Map',['rasi-d1','planetaryProfiles','aspects','cross-chart-consistency']],
 ['lagna-and-personality','Ascendant and Foundational Themes',['d1','planetaryConditions']],
 ['houses-1-12','Twelve-House Analysis',['d1','house-and-lord-analysis','aspects']],
 ['nine-grahas','Nine-Graha Analysis',['planetaryProfiles','planetaryConditions','avasthas']],
 ['navamsa-analysis','Navamsa and D9 Analysis',['d9','planetaryConditions','cross-chart-consistency']],
 ['yoga-analysis','Yoga Formation and Cancellations',['yogas']],
 ['dosha-analysis','Dosha Formation and Cancellations',['doshas']],
 ['vimshottari-dasha','Vimshottari Dasha Timeline',['vimshottari-dasha','dasha']],
 ['shadbala-analysis','Shadbala and Planetary Strength',['shadbala']],
 ['ashtakavarga-analysis','Ashtakavarga',['ashtakavarga']],
 ['career-and-purpose','Career, Work and Purpose',['d1','d9','dasha']],
 ['wealth-and-assets','Wealth, Income and Assets',['d1','d9','dasha','ashtakavarga']],
 ['relationships','Relationships and Marriage',['d1','d9','dasha']],
 ['health-and-wellbeing','Health and Wellbeing: Traditional Indications',['d1','d9','dasha']],
 ['education-and-creativity','Education, Children and Creativity',['d1','d9','dasha']],
 ['home-and-property','Home, Property and Relocation',['d1','d9','dasha']],
 ['timing-and-periods','Timing, Periods and Transit Context',['dasha']],
 ['methodology','Methodology, Limitations and Evidence Appendix',['birth-data-and-method']]
].map(([id,title,requiredModules])=>({id,title,requiredModules}));
function planHoroscopeReport({evidenceGraph,claims=[],brand={name:'A COSMIC PROMISE',website:'acosmicpromise.com'}}){
 if(!evidenceGraph||!Array.isArray(evidenceGraph.modules)||!['PASS','REVIEW','FAIL'].includes(evidenceGraph.status)) throw new TypeError('Integrated evidence graph with a valid overall status is required');
 const statusByModule=new Map(evidenceGraph.modules.map(m=>[m.module,m.status]));
 const resolveModule=name=>{
  const canonical=MODULE_ALIASES[name]||name;
  if(statusByModule.has(canonical)) return {name:canonical,status:statusByModule.get(canonical)};
  if(statusByModule.has(name)) return {name,status:statusByModule.get(name)};
  return {name:canonical,status:'MISSING'};
 };
 const chapters=CHAPTERS.map(ch=>{
  const resolved=ch.requiredModules.map(resolveModule);
  const missing=resolved.filter(x=>x.status==='MISSING').map(x=>x.name);
  const held=resolved.filter(x=>x.status!=='MISSING'&&x.status!=='PASS').map(x=>x.name);
  const moduleNames=new Set(resolved.map(x=>x.name));
  const chapterClaims=claims.filter(c=>c&&Array.isArray(c.evidenceRefs)&&c.evidenceRefs.some(e=>moduleNames.has(e.module)));
  return {...ch,resolvedModules:resolved, status:missing.length||held.length?'REVIEW':'READY_FOR_DRAFT',missingModules:missing,heldModules:held,claimIds:chapterClaims.map(c=>c.id)};
 });
 return {brand,reportType:'LONG_FORM_HOROSCOPE',status:evidenceGraph.status==='FAIL'?'FAIL':evidenceGraph.status==='REVIEW'||chapters.some(c=>c.status==='REVIEW')?'REVIEW':'READY_FOR_DRAFT',chapterCount:chapters.length,chapters,rendering:{watermarkEveryPage:true,footerEveryPage:true,founderSignature:'WITHHELD_UNTIL_FINAL_RELEASE_PASS',pdfGenerated:false},limitations:['Chapter readiness does not certify the underlying astrology','No narrative text is generated','Unapproved claims must not be inserted into customer prose','Pagination and final PDF quality require a separate rendering review']};
}
module.exports={CHAPTERS,planHoroscopeReport};
